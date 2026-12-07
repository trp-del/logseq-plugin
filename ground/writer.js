/* The writing model, on this Mac (the owner, 7 December 2026: "build 4": a small model that reads a whole sentence, such as
   "paid half the rent to Sam with Venmo yesterday", and fills the properties it names at once). Qwen3 0.6B (Apache 2.0),
   8-bit, picked in Auto-fill's settings: downloaded once from Hugging Face (about 620 MB, a fixed revision, each file checked
   against its SHA-256), kept in this Mac's storage for the plugin (IndexedDB), and run in a worker of its own, ended two minutes
   after its last use so its memory (about a gigabyte while it runs) goes back. Only the model's files are fetched: nothing of
   a note leaves this computer. It reads only the properties nothing else filled, and chooses only among the values the words
   name (core/writer.js candidates); it starts in a pause while the bullet is written in (write/formalise.js readWhole). In the
   test Logseq (one thread; a page of Logseq cannot run more) a bullet took 19 seconds before 0.63.0 and 2 to 9 after: the
   values decided at the first word-piece where they part, the opening of the question kept, the model loaded while writing.
   The plugin leads it through the properties one at a time (core/writer.js keys): it writes each name and the model only its
   value, a few words at most. What it says is offered only where the bullet's words bear it out (core/writer.js read).
     writing.on()           whether it is picked
     writing.fill(facts)    { title: what it said } for the bullet, or null (not picked, not downloaded); facts as core/writer.js
                            ask takes them
     writing.kept()         how many of its files are on this Mac (0 to 2); writing.download(); writing.check() (says too what it did since Logseq started: writing.since(), writing.offered(n)); writing.button()
     writing.stop()         its worker ended */
(function () {
const G = window.PluginDoor, here = document.currentScript?.src || '';
const REV = '79346d370dfae34801d26993fda9ae2372900fd0', HUB = `https://huggingface.co/onnx-community/Qwen3-0.6B-ONNX/resolve/${REV}/`;
const QWEN = {
  name: 'qwen3', layers: 28, heads: 8, dim: 128, eos: [151645, 151643],
  files: [
    { name: 'model_quantized.onnx', url: HUB + 'onnx/model_quantized.onnx', size: 617687575, sha256: 'ccf8734e59fdf7475b2dc0c117005e267a3a08342c1d951e0a79f0bce57bf62a' },
    { name: 'tokenizer.json', url: HUB + 'tokenizer.json', size: 9117040, sha256: 'e7a95fce95bf5b0946d0ddb3f9d7caa030b7e850bbe92b0edb26bcf563e9f3d5', tokenizer: true }],
};
const OFF = 'Off', ON = 'Qwen3 0.6B: reads whole sentences, downloaded once (about 620 MB)', CHOICES = [OFF, ON];
const DOWNLOADING = 'Downloading Qwen3, the writing model that reads whole sentences. Once only; it is kept on this Mac.';
function worker() {
  let spec = null, session = null, cut = null, timing = null, passes = 0;
  const open = () => new Promise((ok, no) => { const r = indexedDB.open('logseq-plugin-sense', 1); r.onupgradeneeded = () => { r.result.createObjectStore('files'); r.result.createObjectStore('vectors'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  async function inStore(store, mode, fn) {
    const db = await open();
    try { return await new Promise((ok, no) => { const t = db.transaction(store, mode), got = fn(t.objectStore(store)); t.oncomplete = () => ok(Array.isArray(got) ? got.map(r => r.result) : got?.result); t.onerror = t.onabort = () => no(t.error); }); }
    finally { db.close(); }
  }
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  const keyOf = f => `${spec.name} ${f.name} ${f.sha256}`;
  async function file(f) {
    const had = await inStore('files', 'readonly', s => s.get(keyOf(f)));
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
      if (got - told > 4e6 || got === f.size) { told = got; postMessage({ progress: { file: f.name, got, size: f.size } }); }
    }
    if (got !== f.size) throw new Error(`${f.name}: ${got} bytes of ${f.size}`);
    if (hex(await crypto.subtle.digest('SHA-256', all)) !== f.sha256) throw new Error(`${f.name}: not the file it should be`);
    const keep = f.tokenizer ? self.PluginDoor.writer.compact(JSON.parse(new TextDecoder().decode(all))) : all.buffer;
    await inStore('files', 'readwrite', s => s.put(keep, keyOf(f)));
    return keep;
  }
  async function load() {
    if (session) return;
    const [model, tok] = await Promise.all(spec.files.map(file));
    session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'] });
    cut = self.PluginDoor.writer.cutter(tok);
  }
  // One step: the ids fed after what was fed before (its keys and values kept); answers the scores of the next id.
  async function feed(st, ids) {
    const n = ids.length, total = st.pos + n, I = a => new ort.Tensor('int64', BigInt64Array.from(a, BigInt), [1, a.length]);
    const r = await session.run({ input_ids: I(ids), attention_mask: new ort.Tensor('int64', new BigInt64Array(total).fill(1n), [1, total]), position_ids: new ort.Tensor('int64', BigInt64Array.from({ length: n }, (_, k) => BigInt(st.pos + k)), [1, n]), ...st.past });
    st.past = {};
    for (let i = 0; i < spec.layers; i++) { st.past[`past_key_values.${i}.key`] = r[`present.${i}.key`]; st.past[`past_key_values.${i}.value`] = r[`present.${i}.value`]; }
    st.pos = total; passes++;
    const V = r.logits.dims[2];
    return r.logits.data.subarray((n - 1) * V, n * V);
  }
  const best = lg => { let b = 0; for (let v = 1; v < lg.length; v++) if (lg[v] > lg[b]) b = v; return b; };
  /* The opening of the question is the same for every bullet of a day (its rules and today, up to the bullet's own words): read
     once and kept while the worker lives, each bullet read on from there (core/writer.js opening says where). */
  let opening = null;
  async function begin(prompt) {
    const W = self.PluginDoor.writer;
    let at = W.opening(prompt);
    if (at && opening?.cut !== at) {   // the cut holds only where the two parts are cut as the whole is: checked once a day
      const whole = W.encode(prompt, cut), parts = [...W.encode(prompt.slice(0, at), cut), ...W.encode(prompt.slice(at), cut)];
      if (whole.length !== parts.length || whole.some((id, i) => id !== parts[i])) at = prompt.indexOf('<|im_start|>', 1) + '<|im_start|>'.length;
    }
    const head = prompt.slice(0, at);
    if (opening?.head !== head) {
      const st = { past: {}, pos: 0 };
      for (let i = 0; i < spec.layers; i++) for (const kv of ['key', 'value']) st.past[`past_key_values.${i}.${kv}`] = new ort.Tensor('float32', new Float32Array(0), [1, spec.heads, 0, spec.dim]);
      await feed(st, W.encode(head, cut));
      opening = { head, cut: at, past: st.past, pos: st.pos };
    }
    return { st: { past: { ...opening.past }, pos: opening.pos }, rest: W.encode(prompt.slice(at), cut) };
  }
  let quotes = null;   // the ids whose piece starts with a closing quote: the value ends there
  /* Each value chosen among those it may be (core/writer.js candidates), a word-piece at a time: where only one way goes on,
     its pieces are fed without asking, so the model is asked only where the values part, and once whether there is one at all
     (a closing quote at once: none). What is fed waits to go in with the next question, in one step. */
  async function fill({ prompt, keys }) {
    const t0 = performance.now(), loaded = !session;
    await load();
    const W = self.PluginDoor.writer, t1 = performance.now(), said = {};
    passes = 0;
    quotes ||= new Set(cut.pieces.map((p, id) => typeof p === 'string' && p.startsWith('"') ? id : -1).filter(id => id >= 0));
    const { st, rest } = await begin(prompt);
    let lg = await feed(st, rest), tokens = rest.length, pending = [];
    const t2 = performance.now();
    for (const [i, key] of keys.entries()) {
      pending.push(...W.encode(`${i ? (keys[i - 1].quoted ? '",\n' : ',\n') : ''}  ${JSON.stringify(key.title)}: ${key.quoted ? '"' : ''}`, cut));
      const ask = async () => { if (pending.length) { lg = await feed(st, pending); pending = []; } return lg; };
      if (key.values) {
        const ways = key.values.map(v => W.encode(v, cut)).filter(w => w.length), out = [];
        let open = ways, k = 0, none = true;
        for (;;) {
          const here = open.filter(w => w.length > k), ends = open.some(w => w.length === k), next = new Set(here.map(w => w[k]));
          if (!next.size) break;
          let pick;
          if (next.size === 1 && !ends && !none) pick = [...next][0];   // one way on: fed, not asked
          else {
            const g = await ask();
            let top = -Infinity; if (ends || none) for (const q of quotes) if (g[q] > top) top = g[q];
            pick = null; let score = top;
            for (const id of next) if (g[id] > score) { score = g[id]; pick = id; }
            if (pick === null) break;   // a closing quote is likelier: the value ends here, or there is none
          }
          none = false; out.push(pick); pending.push(pick); open = here.filter(w => w[k] === pick); k++;
        }
        said[key.title] = W.decode(out, cut).trim();
        continue;
      }
      // a property with no values given: written freely, as before (16 pieces at most)
      const out = [];
      let next = best(await ask());
      for (let k = 0; k < 16; k++) {
        if (spec.eos.includes(next)) break;
        const piece = W.decode([next], cut), stop = key.quoted ? piece.indexOf('"') : piece.search(/[,}\n]/);
        if (stop >= 0) { out.push(piece.slice(0, stop)); break; }
        out.push(piece); next = best(await feed(st, [next]));
      }
      said[key.title] = out.join('').trim();
    }
    timing = { load: loaded ? Math.round(t1 - t0) : 0, read: Math.round(t2 - t1), tokens, write: Math.round(performance.now() - t2), passes };
    return said;
  }
  const have = () => inStore('files', 'readonly', s => spec.files.map(f => s.count(keyOf(f)))).then(n => n.filter(Boolean).length);
  let turn = Promise.resolve();
  onmessage = ({ data }) => {
    if (data.start) { spec = data.start; importScripts(spec.ort, spec.writer); ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = spec.wasm; return; }
    const job = data.have ? have : data.get ? () => Promise.all(spec.files.map(file)).then(() => true) : data.warm ? () => have().then(n => n === spec.files.length && load()).then(() => !!session) : () => fill(data.fill);
    turn = turn.then(job).then(result => postMessage({ id: data.id, result, timing }), error => postMessage({ id: data.id, error: String(error?.message || error) }));
  };
}
let work = null, idle = null, next = 0, fetching = null, failed = false, lastTiming = null;
const waiting = new Map(), IDLE = 2 * 60000, PARTS = QWEN.files.length;
function started() {
  if (work) return work;
  work = new Worker(URL.createObjectURL(new Blob([`(${worker.toString()})()`], { type: 'text/javascript' })));
  const at = file => new URL(file, here).href;
  work.postMessage({ start: { ...QWEN, ort: at('../vendor/ort.wasm.min.js'), wasm: at('../vendor/'), writer: at('../core/writer.js') } });   // its words are cut there (core/writer.js; read() is not used in the worker)
  let said = false;
  const got = new Map(), ALL = QWEN.files.reduce((sum, f) => sum + f.size, 0), mb = n => Math.round(n / 1e6);
  work.onmessage = ({ data }) => {
    if (data.progress) {
      if (!said) { said = true; G.say(DOWNLOADING, 'info', true, 'writer'); }
      got.set(data.progress.file, data.progress.got);
      const done = [...got.values()].reduce((sum, n) => sum + n, 0);
      G.touch.progress(DOWNLOADING, done / ALL, done >= ALL ? `All ${mb(ALL)} MB in; getting it ready…` : `${mb(done)} of ${mb(ALL)} MB`);
      return;
    }
    const one = waiting.get(data.id); if (!one) return;
    waiting.delete(data.id);
    if (data.error) one.no(new Error(data.error)); else { if (data.timing) lastTiming = data.timing; one.ok(data.result); }
    if (said && !waiting.size) { said = false; G.touch.progress(DOWNLOADING, null); G.say.kept.delete(DOWNLOADING); G.say(data.error ? 'Qwen3 could not be downloaded. The console says why.' : 'Qwen3 is downloaded: bullets you leave are now also read whole, and what it finds waits after their words.', data.error ? 'warning' : 'success', false, 'writer'); }
  };
  work.onerror = event => { for (const one of waiting.values()) one.no(new Error(event.message || 'the worker stopped')); waiting.clear(); stop(); };
  return work;
}
function stop() { if (work) work.terminate(); work = null; clearTimeout(idle); }
function ask(message) {
  clearTimeout(idle);
  const id = ++next;
  return new Promise((ok, no) => { waiting.set(id, { ok, no }); started().postMessage({ id, ...message }); })
    .finally(() => { clearTimeout(idle); idle = setTimeout(() => { if (!waiting.size) stop(); }, IDLE); });
}
const on = () => G.setting('writingModel') === ON && !failed;
const kept = () => ask({ have: true });
// Loaded ahead, while a bullet it may read is written in (write/formalise.js): only where it is picked and downloaded.
const warm = () => { if (on() && !fetching) ask({ warm: true }).catch(error => console.error('Logseq Plugin: the writing model could not be loaded', error?.message)); };
const download = () => fetching ||= ask({ get: true }).then(() => { failed = false; return true; }).finally(() => { fetching = null; });
// The bullet read whole: only once the files are here (it never downloads on its own while a bullet is left).
/* What it did since Logseq started, for the command that says whether it is downloaded (the owner, 7 December 2026: "how do I
   measure it is even running?"): counts and times only, never words. */
const done = { reads: 0, ms: 0, offered: 0, failed: 0, last: 0 };
async function fill(facts) {
  if (!on() || fetching || await kept() !== PARTS) return null;
  const from = Date.now();
  try { const said = await ask({ fill: { prompt: G.writer.ask(facts), keys: G.writer.keys(facts.props) } }); done.reads++; done.ms += Date.now() - from; done.last = Date.now(); return said; }
  catch (error) { done.failed++; console.error('Logseq Plugin: the writing model could not read a bullet', error?.message); return null; }
}
const offered = n => { done.offered += n; };
const ago = ms => ms < 90000 ? 'just now' : ms < 5400000 ? `${Math.round(ms / 60000)} minutes ago` : `${Math.round(ms / 3600000)} hours ago`;
function since() {
  if (!done.reads) return `It has not read a bullet since Logseq started${done.failed ? ` (${done.failed} ${done.failed === 1 ? 'try' : 'tries'} failed; the console says why)` : ''}. It reads a bullet a few seconds after you leave it, and only one with a tag that has a property nothing else filled: a page, a choice, an amount or a day.`;
  return `Since Logseq started it read ${done.reads} ${done.reads === 1 ? 'bullet' : 'bullets'}, about ${Math.round(done.ms / done.reads / 1000)} seconds each, the last ${ago(Date.now() - done.last)}, and offered ${done.offered} ${done.offered === 1 ? 'value' : 'values'}${done.failed ? `; ${done.failed} failed (the console says why)` : ''}.`;
}
async function check() {
  const picked = G.setting('writingModel') === ON;
  let n;
  try { n = await kept(); } catch (error) { console.error('Logseq Plugin: whether Qwen3 is downloaded could not be read', error?.message); G.say('Whether Qwen3 is downloaded could not be read here. The console says why.', 'warning'); return; }
  if (n === PARTS) { G.say(picked ? `Qwen3 is downloaded (about 620 MB, kept on this Mac) and switched on. ${since()}` : 'Qwen3 is downloaded (about 620 MB, kept on this Mac), but switched off: pick it under “Writing model” in Auto-fill’s settings.', 'success'); return; }
  if (!picked) { G.say('Qwen3 is not downloaded. Pick it under “Writing model” in Auto-fill’s settings and it downloads at once, with a bar.'); return; }
  return download().catch(error => console.error('Logseq Plugin: Qwen3 could not be downloaded', error?.message));
}
async function button() {
  if (fetching) return { word: 'Downloading…', done: true, busy: true };
  try { return await kept() === PARTS ? { word: 'Downloaded', done: true } : { word: 'Download' }; } catch (error) { return { word: 'Download' }; }
}
async function pick() {
  if (G.setting('writingModel') !== ON) await G.touch.keep({ writingModel: ON });
  await new Promise(r => setTimeout(r, 300));
  return fetching || check();
}
logseq.onSettingsChanged?.((now, before) => { if (now?.writingModel === ON && before?.writingModel !== ON) check(); if (now?.writingModel !== ON && before?.writingModel === ON) stop(); });
G.writing = { timing: () => lastTiming, warm, on, fill, offered, since, kept, download, check, button, pick, stop, CHOICES, OFF, ON };
})();
