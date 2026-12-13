/* The meaning model, run on this computer (core/embed.js says what it is; the owner, 6 December 2026: "yes build 1 and 3").
   G.sense.ready() loads it when first asked, once: onnxruntime-web (vendor/ort.wasm.min.js, its WebAssembly beside it) and the
   model (vendor/minilm.onnx, 23 MB) from the plugin's own folder. Nothing is fetched from the network.
     sense.ready()          whether it could be loaded (false where this window cannot run it: Auto-fill reads without it)
     sense.vectors(texts)   one vector of length 1 for each text, or null where it is not there; each text read once, kept
                            for the session (the last 4000)
   The better model, for suggesting a tag (the owner, 6 December 2026: "you can add download based on the model in the
   research"): EmbeddingGemma 300M, 4-bit, picked in Auto-fill's settings. Downloaded once from Hugging Face (about 215 MB, a
   fixed revision, each file checked against its SHA-256), kept in this Mac's storage for the plugin (IndexedDB), and run in a
   worker of its own, which is ended after five minutes unused so its memory goes back. Only the model's files are fetched:
   nothing of a note leaves this computer. What it makes of a note is kept on this Mac under a hash of the words, so a note is
   read once, not each session. On the owner's kind of notes it was not measured; on 25 kinds of short requests (banking77,
   5 notes a kind) it put 95 in 100 under their own kind where the built-in model put 80 (6 December 2026).
     sense.forTags()        { name, ready(), vectors(texts) }: the model picked for tags (falls back to the built-in one where the
                            better one cannot be had this session)
     sense.check()          says whether it is downloaded; picked and not in yet, downloads it */
(function () {
const G = window.PluginDoor, E = G.embed, here = document.currentScript?.src || '';
const at = file => new URL('../vendor/' + file, here).href;
let asked = null, session = null, vocab = null;
const script = src => new Promise((done, fail) => { const s = document.createElement('script'); s.src = src; s.onload = done; s.onerror = fail; document.body.appendChild(s); });
const ready = () => asked ||= (async () => {
  try {
    const t = performance.now();
    if (!window.ort) await script(at('ort.wasm.min.js'));
    const ort = window.ort;
    ort.env.wasm.numThreads = 1;   // no SharedArrayBuffer in Logseq's plugin frame
    ort.env.wasm.wasmPaths = at('');
    const [model, words] = await Promise.all([fetch(at('minilm.onnx')).then(r => r.arrayBuffer()), fetch(at('minilm-vocab.txt')).then(r => r.text())]);
    vocab = E.vocab(words);
    session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'] });
    console.info(`Logseq Plugin: the meaning model is loaded (${Math.round(performance.now() - t)} ms)`);
    return true;
  } catch (error) { console.error('Logseq Plugin: the meaning model could not be loaded; Auto-fill reads without it', error?.message); return false; }
})();
const kept = new Map(), MOST = 4000;
let queue = Promise.resolve();
// One text at a time, in turn: the model is not run twice at once.
function one(text) {
  const run = queue.then(async () => {
    const ort = window.ort, { ids, mask } = E.encode(text, vocab), n = ids.length, big = a => new ort.Tensor('int64', BigInt64Array.from(a, BigInt), [1, n]);
    const out = await session.run({ input_ids: big(ids), attention_mask: big(mask), token_type_ids: big(ids.map(() => 0)) }), h = out[session.outputNames[0]];
    return E.pool(h.data, mask, h.dims[2]);
  });
  queue = run.catch(() => null);
  return run;
}
async function vectors(texts) {
  if (!(await ready())) return texts.map(() => null);
  return Promise.all(texts.map(async text => {
    const key = String(text ?? '').slice(0, 2000);
    if (!key.trim()) return null;
    if (!kept.has(key)) { if (kept.size >= MOST) kept.delete(kept.keys().next().value); kept.set(key, one(key).catch(() => null)); }
    return kept.get(key);
  }));
}

// ——— The better model, downloaded and run in a worker ———
const REV = '5090578d9565bb06545b4552f76e6bc2c93e4a66', HUB = `https://huggingface.co/onnx-community/embeddinggemma-300m-ONNX/resolve/${REV}/`;
const GEMMA = {
  name: 'gemma', prefix: 'task: classification | query: ', most: 256,
  files: [
    { name: 'model_q4.onnx', url: HUB + 'onnx/model_q4.onnx', size: 519322, sha256: 'ad1dfee81a70f7944b9b9d1cc6e48075b832881cf33fab2f2b248be78f3f0043' },
    { name: 'model_q4.onnx_data', url: HUB + 'onnx/model_q4.onnx_data', size: 196725760, sha256: '599962c3143b040de2dd05e5975be3e9091dd067cacc6a8f7186e3203bab9e02' },
    { name: 'tokenizer.json', url: HUB + 'tokenizer.json', size: 20323312, sha256: '4dda02faaf32bc91031dc8c88457ac272b00c1016cc679757d1c441b248b9c47', tokenizer: true }],
};
const DOWNLOADING = 'Downloading EmbeddingGemma, the better model for suggesting tags. Once only; it is kept on this Mac.';
const BETTER = 'EmbeddingGemma: better, downloaded once (about 215 MB)', BUILT_IN = 'Built in: small and quick (23 MB)';
/* The worker's own code (made into a file of its own when it starts). It keeps the downloaded files and the vectors in the
   plugin's IndexedDB (logseq-plugin-sense), loads the model only when a text is not read yet, and answers one message at a time:
   { id, texts } -> { id, vectors } (or { id, error }); while downloading it sends { progress: { file, got, size } }. */
function worker() {
  let spec = null, session = null, cut = null;
  const open = () => new Promise((ok, no) => { const r = indexedDB.open('logseq-plugin-sense', 1); r.onupgradeneeded = () => { r.result.createObjectStore('files'); r.result.createObjectStore('vectors'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  async function inStore(store, mode, fn) {
    const db = await open();
    try { return await new Promise((ok, no) => { const t = db.transaction(store, mode), got = fn(t.objectStore(store)); t.oncomplete = () => ok(Array.isArray(got) ? got.map(r => r.result) : got?.result); t.onerror = t.onabort = () => no(t.error); }); }
    finally { db.close(); }
  }
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  async function file(f) {
    const key = `${spec.name} ${f.name} ${f.sha256}`, had = await inStore('files', 'readonly', s => s.get(key));
    if (had) return had;
    postMessage({ progress: { file: f.name, got: 0, size: f.size } });
    const r = await fetch(f.url);
    if (!r.ok) throw new Error(`${f.name}: ${r.status}`);
    const all = new Uint8Array(f.size), reader = r.body.getReader();
    let got = 0, told = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (got + value.length > f.size) throw new Error(`${f.name}: larger than it should be`);
      all.set(value, got); got += value.length;
      if (got - told > 2e6 || got === f.size) { told = got; postMessage({ progress: { file: f.name, got, size: f.size } }); }   // every 2 MB: the bar moves smoothly
    }
    if (got !== f.size) throw new Error(`${f.name}: ${got} bytes of ${f.size}`);
    if (hex(await crypto.subtle.digest('SHA-256', all)) !== f.sha256) throw new Error(`${f.name}: not the file it should be`);
    const keep = f.tokenizer ? self.PluginDoor.embed.compact(JSON.parse(new TextDecoder().decode(all))) : all.buffer;
    await inStore('files', 'readwrite', s => s.put(keep, key));
    return keep;
  }
  async function load() {
    if (session) return;
    const [model, data, tok] = await Promise.all(spec.files.map(file));   // each fetched once, ever
    session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'], externalData: [{ path: spec.files[1].name, data: new Uint8Array(data) }] });
    cut = self.PluginDoor.embed.merger(tok);
  }
  async function read(texts) {
    const keys = await Promise.all(texts.map(async t => `${spec.name} ${hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))}`));
    const had = await inStore('vectors', 'readonly', s => keys.map(k => s.get(k)));
    const missing = texts.map((t, i) => had[i] ? -1 : i).filter(i => i >= 0);
    if (missing.length) {
      await load();
      const made = [];
      for (const i of missing) {
        const ids = self.PluginDoor.embed.bpe(spec.prefix + texts[i], cut, spec.most), n = ids.length, big = a => new ort.Tensor('int64', BigInt64Array.from(a, BigInt), [1, n]);
        const out = await session.run({ input_ids: big(ids), attention_mask: big(ids.map(() => 1)) });
        had[i] = Float32Array.from(out.sentence_embedding.data); made.push(i);
      }
      await inStore('vectors', 'readwrite', s => { for (const i of made) s.put(had[i], keys[i]); });
    }
    return had;
  }
  // how many of the model's files are kept here already, without fetching any (count reads no file into memory)
  const have = () => inStore('files', 'readonly', s => spec.files.map(f => s.count(`${spec.name} ${f.name} ${f.sha256}`))).then(n => n.filter(Boolean).length);
  let turn = Promise.resolve();
  onmessage = ({ data }) => {
    if (data.start) { spec = data.start; importScripts(spec.ort, spec.embed); ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = spec.wasm; return; }
    const job = data.have ? have : data.get ? () => Promise.all(spec.files.map(file)).then(() => true) : () => read(data.texts);
    turn = turn.then(job).then(result => postMessage({ id: data.id, result }), error => postMessage({ id: data.id, error: String(error?.message || error) }));
  };
}
let work = null, idle = null, failed = false, next = 0;
const waiting = new Map(), IDLE = 5 * 60000;
function started() {
  if (work) return work;
  work = new Worker(URL.createObjectURL(new Blob([`(${worker.toString()})()`], { type: 'text/javascript' })));
  work.postMessage({ start: { ...GEMMA, ort: at('ort.wasm.min.js'), wasm: at(''), embed: new URL('../core/embed.js', here).href } });
  /* While it downloads, the message at the bottom stays, with a bar that fills and how many MB are in (the owner, 6 December
     2026: "add a progress bar for the download"); once all is in, the message says it is ready. */
  let said = false;
  const got = new Map(), ALL = GEMMA.files.reduce((sum, f) => sum + f.size, 0), mb = n => Math.round(n / 1e6);
  work.onmessage = ({ data }) => {
    if (data.progress) {
      if (!said) { said = true; G.say(DOWNLOADING, 'info', true, 'sense'); }
      got.set(data.progress.file, data.progress.got);
      const done = [...got.values()].reduce((sum, n) => sum + n, 0);
      G.touch.progress(DOWNLOADING, done / ALL, done >= ALL ? `All ${mb(ALL)} MB in; getting it ready…` : `${mb(done)} of ${mb(ALL)} MB`);
      return;
    }
    const one = waiting.get(data.id); if (!one) return;
    waiting.delete(data.id);
    if (data.error) one.no(new Error(data.error)); else one.ok(data.result);
    if (said && !waiting.size) { said = false; G.touch.progress(DOWNLOADING, null); G.say.kept.delete(DOWNLOADING); G.say(data.error ? 'EmbeddingGemma could not be downloaded.' : 'EmbeddingGemma is downloaded and ready: tags are now suggested with it.', data.error ? 'warning' : 'success', false, 'sense'); }
  };
  work.onerror = event => { for (const one of waiting.values()) one.no(new Error(event.message || 'the worker stopped')); waiting.clear(); stop(); };
  return work;
}
function stop() { if (work) work.terminate(); work = null; clearTimeout(idle); }
function better(texts) { return ask({ texts }); }
function ask(message) {
  clearTimeout(idle);
  const id = ++next;
  return new Promise((ok, no) => { waiting.set(id, { ok, no }); started().postMessage({ id, ...message }); })
    .finally(() => { clearTimeout(idle); idle = setTimeout(() => { if (!waiting.size) stop(); }, IDLE); });
}
const keptBetter = new Map();
async function betterVectors(texts) {
  const keys = texts.map(t => String(t ?? '').slice(0, 2000)), want = [...new Set(keys.filter(k => k.trim() && !keptBetter.has(k)))];
  if (want.length) {
    const got = await better(want);
    want.forEach((k, i) => { if (keptBetter.size >= MOST) keptBetter.delete(keptBetter.keys().next().value); keptBetter.set(k, got[i]); });
  }
  return keys.map(k => keptBetter.get(k) || null);
}
const builtIn = { name: 'minilm', ready, vectors };
const gemma = { name: 'gemma', ready: async () => !failed, vectors: async texts => {
  try { return await betterVectors(texts); }
  catch (error) {
    failed = true; stop(); G.touch.progress(DOWNLOADING, null); G.say.kept.delete(DOWNLOADING);
    console.error('Logseq Plugin: EmbeddingGemma could not be used', error?.message);
    G.say('EmbeddingGemma could not be downloaded or run, so tags are suggested with the built-in model this session. The console says why.', 'warning', false, 'sense');
    return builtIn.vectors(texts);
  } } };
/* Whether it is downloaded, and the download started at once (the owner, 6 December 2026: "it doesn't show up. how do i check
   if it was already downloaded"): before, it began only once tags were read half a minute after start, and said nothing where
   it was in already. Picking it in the settings starts it, with its bar; the command says which it is.
     sense.betterKept()     how many of its 3 files are on this Mac (0 to 3), none fetched
     sense.download()       fetches what is missing (its bar shows while it comes): true once all are in */
const PARTS = GEMMA.files.length;
const betterKept = () => ask({ have: true });
let fetching = null;
const download = () => fetching ||= ask({ get: true }).then(() => { failed = false; return true; }).finally(() => { fetching = null; });
async function check() {
  const picked = G.setting('meaningModel') === BETTER;
  let kept;
  try { kept = await betterKept(); }
  catch (error) { console.error('Logseq Plugin: whether EmbeddingGemma is downloaded could not be read', error?.message); G.say('Whether EmbeddingGemma is downloaded could not be read here. The console says why.', 'warning'); return; }
  if (kept === PARTS) { G.say(picked ? 'EmbeddingGemma is downloaded (about 215 MB, kept on this Mac) and suggests your tags.' : 'EmbeddingGemma is downloaded (about 215 MB, kept on this Mac), but the built-in model suggests your tags: pick EmbeddingGemma under “Model for suggesting tags” in Auto-fill’s settings to use it.', 'success'); return; }
  if (!picked) { G.say('EmbeddingGemma is not downloaded. Pick it under “Model for suggesting tags” in Auto-fill’s settings and it downloads at once, with a bar.'); return; }
  return download().then(() => G.on('formaliseTags') && G.kinds?.warm(), error => console.error('Logseq Plugin: EmbeddingGemma could not be downloaded', error?.message));   // its bar and its last word are said as it comes
}
/* The button beside the choice in the settings: Download, Downloading… while it comes, Downloaded once all is in. Pressed,
   EmbeddingGemma is picked too (what it is downloaded for), which starts the download as picking it does. */
async function button() {
  if (fetching) return { word: 'Downloading…', done: true, busy: true };
  try { return await betterKept() === PARTS ? { word: 'Downloaded', done: true } : { word: 'Download' }; }
  catch (error) { return { word: 'Download' }; }
}
async function pickBetter() {
  if (G.setting('meaningModel') !== BETTER) await G.touch.keep({ meaningModel: BETTER });   // the change heard below begins it
  await new Promise(r => setTimeout(r, 300));
  return fetching || check();
}
// picked in the plugin's settings or in Logseq's own: said at once whether it is in, and the download begun if not
logseq.onSettingsChanged?.((now, before) => { if (now?.meaningModel === BETTER && before?.meaningModel !== BETTER) check(); });
/* Back to the built-in model, once, where EmbeddingGemma was picked (the owner, 13 December 2026: "I found embeddinggemma not
   useful and overly tagging", then "back to the small model"). It stays in the menu, and its download is kept, so picking it
   again takes it up at once; this is done only once on each Mac. */
const BACK = 'lk.meaning-back-to-built-in';
setTimeout(() => { try { if (localStorage.getItem(BACK)) return; localStorage.setItem(BACK, '1'); if (G.setting('meaningModel') === BETTER) G.touch.keep({ meaningModel: BUILT_IN }); } catch (error) { console.error('Logseq Plugin: the tag model could not be set back', error?.message); } }, 5000);
const forTags = () => G.setting('meaningModel') === BETTER && !failed ? gemma : builtIn;
G.sense = { ready, vectors, forTags, stop, betterKept, download, check, button, pickBetter, CHOICES: [BUILT_IN, BETTER], BUILT_IN, BETTER };
})();
