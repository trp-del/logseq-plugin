/* GROUND: Nemotron 3.5 Bolt E4B on this Mac, for the Nemotron test (beside/nemotron.js; the owner, 19 December 2026: "yes make
   the Nemotron test command", then "Go the route when I used qwen": downloaded once and run inside Logseq on the graphics chip,
   as the writing model was up to 0.80.0, not through another app).
   The copy made for browsers by RASMUS on Hugging Face (text only, 4-bit weights and half-size numbers, checked by its maker
   against NVIDIA's own weights: references/decided.md), at a fixed revision. Its files are downloaded once into this Mac's
   storage for the plugin (the browser's Cache Storage), each checked against the SHA-256 Hugging Face publishes for it as it
   comes in; a file that does not match is thrown away. It is run by Transformers.js 4.2.0 and onnxruntime-web, downloaded
   with it from npm (through jsDelivr) and checked the same way against the SHA-256 of the files this was tried with (not
   shipped in the release: GitHub's secret scan takes names of models in the library for a key). It runs in a worker of its
   own, on the graphics chip only: the copy needs a chip that can do half-size numbers, as Apple's can. Once downloaded,
   nothing else is fetched: the library is handed the files from the store, and any other fetch it tries is refused. Nothing
   of a note leaves this computer.
     nemotron.bytes()                 the size of the download, in bytes
     nemotron.kept()                  (a promise) whether every file is here and checked
     nemotron.download(progress)      (a promise) the files not yet here, downloaded and checked; progress(got, total) in bytes
     nemotron.load()                  (a promise) { ms } once the model is ready on the graphics chip; throws an Error whose
                                      `cannot` says why it cannot run on this Mac ('gpu' or 'f16')
     nemotron.fix(head)               (a promise) { ms, pieces }: the part of the question that stays the same read once and kept
     nemotron.ask(tail, choices)      (a promise) { said, sure, ms }: its answer to the kept part and then `tail`, which can only be
                                      one of `choices`, and how sure it was of it (0 to 1)
     nemotron.stop()                  the worker ended and its memory given back
     nemotron.remove()                (a promise) the downloaded files taken off this Mac
     nemotron.has()                   (a promise) whether any of them is on this Mac, checked or not
   Faster than in 0.104.2, where each answer took 3.5 s on the owner's Mac (the owner, 19 December 2026: "I need something fast",
   then "yes build the test"): the tags and their examples, the same for every bullet, are read once and what the model made of
   them kept; each bullet then costs only its own words. And the model is asked for its scores of the last word-piece only
   (the library asks for every one's: a table of 262,144 numbers for each word-piece of the question, thrown away). The answer
   is walked one word-piece at a time through the choices: at each step only the pieces that go on with one, and how sure it
   is is the product of each step's share among those (a word-piece that is the only way on costs nothing and is read with the
   next). Tried on this computer's processor: the same answers and the same sureness as reading the whole question, three times
   faster with 219 pieces kept. */
(function () {
const G = window.PluginDoor, here = document.currentScript?.src || '';
const REPO = 'RASMUS/NVIDIA-Nemotron-3.5-Bolt-E4B-ONNX', REV = '93f687c0d014d9da0d2a7bda9b82420841e83565', STORE = 'logseq-plugin-nemotron';
const file = (name, size, sha256) => ({ name, size, sha256, url: `https://huggingface.co/${REPO}/resolve/${REV}/${name}` });
const FILES = [
  file('config.json', 5354, 'ddd5d07fdc9c3f27fe36d020b224a3bebaebe7bce974f64ccd4542f7546dd0d2'),
  file('generation_config.json', 208, 'd4226bbe3117d2d253ba4609720ba82c6c4ce4627a9a6ae05387c78983ac03de'),
  file('tokenizer_config.json', 23725, 'b3da1b7227c5d35fd905ad13200a08be63cb346b2d1bd4f6d58878c9783d5de1'),
  file('tokenizer.json', 32169626, 'cc8d3a0ce36466ccc1278bf987df5f71db1719b9ca6b4118264f45cb627bfe0f'),
  file('onnx/embed_tokens_q4f16.onnx', 5619, 'aa48aa1806eda0ea42b79cd8eea355aebaf3b6ae3b04190bfee7ceef308603a4'),
  file('onnx/embed_tokens_q4f16.onnx_data', 2017460224, 'e61e0757295761b6bcc2695fd43e0271e23b76e81b4ad721ff64cd69064859e8'),
  file('onnx/decoder_model_merged_q4f16.onnx', 850610, 'd0229c0056f1eb7b4a0a3e928658676b4bb60efe0051364d89739034378c46dc'),
  file('onnx/decoder_model_merged_q4f16.onnx_data', 2074847232, '6f693d96528e712635e8a409a31c099c32933960fd635800260579b5499384f6'),
  file('onnx/decoder_model_merged_q4f16.onnx_data_1', 812318720, 'a67d46aaeed3bd82391e6a5e01adba43664aa52e6c8440e3526861feb809f1c2'),
];
// the library and its engine, as published on npm, at the versions this was tried with
const npm = (name, size, sha256) => ({ name, size, sha256, url: `https://cdn.jsdelivr.net/npm/${name}` });
const ORT = 'onnxruntime-web@1.26.0-dev.20260416-b7804b056c/dist/ort-wasm-simd-threaded.asyncify';
const ENGINE = {
  library: npm('@huggingface/transformers@4.2.0/dist/transformers.min.js', 558373, 'e74bd32ed4453369ebb0edcaa27f6bc6204004a949a0233cdb87b62dda8d6978'),
  mjs: npm(ORT + '.mjs', 47389, '5959c6733039619c9af710d8e1bae8d6e84402787990637be987c2b1bd6c5fa9'),
  wasm: npm(ORT + '.wasm', 23567050, 'e0c0c6d3e73d43b8a249972f8358f845b08cc16fec3c80efafdf8bed40366786'),
};
const at = path => new URL(path, new URL('../', here)).href;

// The worker's own code, run from a Blob: it holds the store, the checks and the model.
// `setup` is fixed when the worker is made (the files, the store, where the checksum code is), never taken from a message.
function worker(setup) {
  importScripts(setup.sha256);
  let tok = null, model = null, eos = [1, 106, 50];
  const checked = f => `${f.url}?checked=${f.sha256}`;
  const all = () => [...Object.values(setup.engine), ...setup.files];
  async function kept() { const store = await caches.open(setup.store); for (const f of all()) if (!(await store.match(checked(f)))) return false; return true; }
  async function download(id) {
    const store = await caches.open(setup.store), total = all().reduce((s, f) => s + f.size, 0);
    let got = 0, told = 0;
    for (const f of all()) {
      if (await store.match(checked(f))) { got += f.size; continue; }
      const response = await fetch(f.url);
      if (!response.ok || !response.body) throw new Error(`download ${response.status}`);
      const [toStore, toCheck] = response.body.tee(), hash = self.PluginDoor.sha256();
      const putting = store.put(f.url, new Response(toStore, { headers: { 'content-length': String(f.size) } }));
      const reader = toCheck.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        hash.add(value); got += value.length;
        if (got - told > total / 200) { told = got; postMessage({ id, progress: [got, total] }); }
      }
      await putting;
      if (hash.hex() !== f.sha256) { await store.delete(f.url); throw new Error('checksum'); }
      await store.put(checked(f), new Response(f.sha256));
    }
    postMessage({ id, progress: [total, total] });
  }
  async function load() {
    const t = Date.now(), store = await caches.open(setup.store);
    const local = async (f, type) => URL.createObjectURL(new Blob([await (await store.match(f.url)).arrayBuffer()], { type }));
    const T = await import(await local(setup.engine.library, 'text/javascript')), env = T.env;
    const byName = new Map(setup.files.map(f => [f.name, f.url]));
    env.allowLocalModels = false; env.allowRemoteModels = true; env.useBrowserCache = false; env.useCustomCache = true;
    // the files from the store only, whatever revision the library names in its key; anything else is refused
    env.customCache = { async match(key) { const name = String(key?.url || key).split('/resolve/')[1]?.split('/').slice(1).join('/'); const url = byName.get(name); return url ? store.match(url) : undefined; }, async put() {} };
    env.fetch = async url => { throw new Error('Nemotron: only its checked files may be read: ' + url); };
    env.backends.onnx.wasm.wasmPaths = { mjs: await local(setup.engine.mjs, 'text/javascript'), wasm: await local(setup.engine.wasm, 'application/wasm') };
    env.backends.onnx.wasm.numThreads = 1;
    // the library and the model's words first, then the chip: where there is no chip that can run it, this much was still tried
    tok = await T.AutoTokenizer.from_pretrained(setup.repo, { revision: setup.rev });
    const adapter = self.navigator.gpu ? await self.navigator.gpu.requestAdapter() : null;
    if (!adapter) throw Object.assign(new Error('no graphics chip'), { cannot: 'gpu' });
    if (!adapter.features.has('shader-f16')) throw Object.assign(new Error('no half-size numbers'), { cannot: 'f16' });
    model = await T.Gemma4ForCausalLM.from_pretrained(setup.repo, { revision: setup.rev, dtype: 'q4f16', device: 'webgpu' });
    const told = model.generation_config?.eos_token_id; if (told != null) eos = [].concat(told).map(Number);
    // the scores of the last word-piece only: the library asks for every one's (num_logits_to_keep 0)
    const session = model.sessions.decoder_model_merged, run = session.run.bind(session);
    session.run = (feeds, ...more) => { const k = feeds.num_logits_to_keep; if (k) feeds.num_logits_to_keep = new k.constructor('int64', BigInt64Array.from([1n]), []); return run(feeds, ...more); };
    self.T = T;
    return { ms: Date.now() - t };
  }
  const MARK = 'ZQXNODUSMARKQZ';
  let fixed = null;
  const enc = text => Array.from(tok.encode(text, { add_special_tokens: false }), Number);
  const ids = list => new self.T.Tensor('int64', BigInt64Array.from(list.map(BigInt)), [1, list.length]);
  const ones = n => new self.T.Tensor('int64', new BigInt64Array(n).fill(1n), [1, n]);
  // a cache's tensors on the chip given back, all but those kept
  const drop = (cache, keep) => { for (const t of Object.values(cache || {})) if (t?.location === 'gpu-buffer' && !keep?.has(t)) t.dispose(); };
  // `list` read after the `len` pieces in `cache`: the scores of the last piece, and what the model made of all of them
  async function step(list, cache, len) {
    const out = await model.forward({ input_ids: ids(list), attention_mask: ones(len + list.length), past_key_values: cache });
    const made = {};
    for (const k in out) if (k.startsWith('present')) made[k.replace('present', 'past_key_values')] = out[k]; else if (k !== 'logits' && out[k]?.location === 'gpu-buffer') out[k].dispose();
    return { logits: out.logits.slice(null, -1, null).to('float32').data, cache: new self.T.DynamicCache(made) };
  }
  async function fix({ head }) {
    const t = Date.now();
    if (fixed) { drop(fixed.cache); fixed = null; }
    const whole = tok.apply_chat_template([{ role: 'user', content: head + MARK }], { tokenize: false, add_generation_prompt: true, enable_thinking: false });
    const [before, after] = whole.split(MARK), list = enc(before), { cache } = await step(list, null, 0);
    fixed = { cache, len: list.length, after, keep: new Set(Object.values(cache)) };
    return { ms: Date.now() - t, pieces: list.length };
  }
  async function ask({ tail, choices }) {
    const t = Date.now(), ways = choices.map(enc), said = [];
    let waiting = enc(tail + fixed.after), cache = fixed.cache, len = fixed.len, logits = null, sure = 1;
    const score = k => k === 'end' ? Math.max(...eos.map(e => logits[e])) : logits[k];
    try {
      for (;;) {
        const ok = new Map();
        ways.forEach((way, i) => { if (said.every((x, j) => way[j] === x)) ok.set(said.length < way.length ? way[said.length] : 'end', i); });
        if (!ok.size) throw new Error('no choice goes on');
        let best = [...ok.keys()][0];
        if (ok.size > 1) {
          if (waiting.length) { const next = await step(waiting, cache, len); if (cache !== fixed.cache) drop(cache, fixed.keep); ({ cache, logits } = next); len += waiting.length; waiting = []; }
          const top = Math.max(...[...ok.keys()].map(score)); let total = 0;
          for (const k of ok.keys()) { total += Math.exp(score(k) - top); if (score(k) === top) best = k; }
          sure *= 1 / total;
        }
        if (best === 'end') return { said: choices[ok.get('end')], sure, ms: Date.now() - t };
        said.push(best); waiting.push(best);
      }
    } finally { if (cache !== fixed.cache) drop(cache, fixed.keep); }
  }
  self.onmessage = async ({ data }) => {
    const { id, job } = data;
    try {
      const result = job === 'kept' ? await kept() : job === 'download' ? await download(id) : job === 'load' ? await load() : job === 'fix' ? await fix(data) : job === 'ask' ? await ask(data) : job === 'remove' ? await caches.delete(setup.store) : null;
      postMessage({ id, done: true, result });
    } catch (error) { postMessage({ id, error: String(error?.message || error), cannot: error?.cannot || '' }); }
  };
}

let w = null, next = 0;
const waiting = new Map();
function start() {
  if (w) return w;
  const setup = { files: FILES, store: STORE, repo: REPO, rev: REV, sha256: at('core/checksum.js'), engine: ENGINE };
  w = new Worker(URL.createObjectURL(new Blob([`(${worker})(${JSON.stringify(setup)})`], { type: 'text/javascript' })));
  w.onmessage = ({ data }) => {
    const job = waiting.get(data.id); if (!job) return;
    if (data.progress) { job.progress?.(...data.progress); return; }
    waiting.delete(data.id);
    if (data.error != null) job.no(Object.assign(new Error(data.error), { cannot: data.cannot })); else job.ok(data.result);
  };
  w.onerror = event => { for (const job of waiting.values()) job.no(new Error(event.message || 'the worker stopped')); waiting.clear(); };
  return w;
}
function send(job, data = {}, progress) {
  return new Promise((ok, no) => { const id = ++next; waiting.set(id, { ok, no, progress }); (w || start()).postMessage({ id, job, ...data }); });
}
G.nemotron = {
  bytes: () => [...Object.values(ENGINE), ...FILES].reduce((sum, f) => sum + f.size, 0),
  kept: () => send('kept'),
  download: progress => send('download', {}, progress),
  load: () => send('load'),
  fix: head => send('fix', { head }),
  ask: (tail, choices) => send('ask', { tail, choices }),
  stop() { if (w) { w.terminate(); w = null; for (const job of waiting.values()) job.no(new Error('stopped')); waiting.clear(); } },
  async remove() { await send('remove'); G.nemotron.stop(); },
  has: () => caches.has(STORE),
};
})();
