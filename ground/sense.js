/* The meaning model, run on this computer (core/embed.js says what it is; the owner, 6 December 2026: "yes build 1 and 3").
   G.sense.ready() loads it when first asked, once: onnxruntime-web (vendor/ort.wasm.min.js, its WebAssembly beside it) and the
   model (vendor/minilm.onnx, 23 MB) from the plugin's own folder. Nothing is fetched from the network.
     sense.ready()          whether it could be loaded (false where this window cannot run it: Auto-fill reads without it)
     sense.vectors(texts)   one vector of length 1 for each text, or null where it is not there; each text read once, kept
                            for the session (the last 4000) */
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
G.sense = { ready, vectors };
})();
