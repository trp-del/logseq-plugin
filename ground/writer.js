/* The writing model, on this Mac (the owner, 7 December 2026: "build 4": a small model that reads a whole sentence, such as
   "paid half the rent to Sam with Venmo yesterday", and fills the properties it names at once). Qwen3 0.6B (Apache 2.0),
   picked in Auto-fill's settings, run on the graphics chip where there is one (since 0.64.0; MODELS below), else on the
   processor: downloaded once from Hugging Face (about 570 MB for Apple's chips, a fixed revision, each file checked
   against its SHA-256), kept in this Mac's storage for the plugin (IndexedDB), and run in a worker of its own, ended two minutes
   after its last use so its memory (about a gigabyte while it runs) goes back. Only the model's files are fetched: nothing of
   a note leaves this computer. It reads only the properties nothing else filled, and chooses only among the values the words
   name (core/writer.js candidates); it starts in a pause while the bullet is written in (write/formalise.js readWhole). In the
   test Logseq (one thread; a page of Logseq cannot run more) a bullet took 19 seconds before 0.63.0 and 2 to 9 after: the
   values decided at the first word-piece where they part, the opening of the question kept, the model loaded while writing.
   The plugin leads it through the properties one at a time (core/writer.js keys): it writes each name and the model only its
   value, a few words at most. What it says is offered only where the bullet's words bear it out (core/writer.js read).
   A second choice, MiniCPM5 2B (the owner, 13 December 2026; MINICPM below), is run the same way, on the graphics chip only.
     writing.on()           whether one is picked (Qwen3 or MiniCPM5 2B); writing.name() its short name
     writing.fill(facts)    { title: what it said } for the bullet, or null (not picked, not downloaded); facts as core/writer.js
                            ask takes them
     writing.kept()         how many of its files are on this Mac; writing.state() and writing.ready(state) whether all are; writing.download(); writing.check() (says too what it did since Logseq started: writing.since(), writing.offered(n)); writing.button()
     writing.stop()         its worker ended */
(function () {
const G = window.PluginDoor, here = document.currentScript?.src || '';
const REV = '79346d370dfae34801d26993fda9ae2372900fd0', HUB = `https://huggingface.co/onnx-community/Qwen3-0.6B-ONNX/resolve/${REV}/`;
/* Three ways to run it, one chosen on each Mac (the owner, 7 December 2026: "yes try the graphics chip"): on the graphics chip
   (WebGPU, Logseq's own Chromium has it) with weights of 4 bits and numbers of half size where the chip can do those (shader-f16,
   as Apple's chips can), or of full size where it cannot; else on the processor, 8 bits, as before 0.64.0. One copy of the model
   is downloaded, for the way chosen; where the graphics chip fails, the processor's way is taken from then on. */
const TOKENIZER = { name: 'tokenizer.json', url: HUB + 'tokenizer.json', size: 9117040, sha256: 'e7a95fce95bf5b0946d0ddb3f9d7caa030b7e850bbe92b0edb26bcf563e9f3d5', tokenizer: true };
const MODELS = {
  gpu16: { name: 'model_q4f16.onnx', url: HUB + 'onnx/model_q4f16.onnx', size: 569789750, sha256: '9e33a5911974174761d0dfdcc0bec975d9c45af0eae5e9eb647b8ba9442a8f91', ep: 'webgpu', dtype: 'float16' },
  gpu: { name: 'model_q4.onnx', url: HUB + 'onnx/model_q4.onnx', size: 919096585, sha256: 'd43d836fc5e240df9013733ccd214972c5d21bd9ec47e574e4f1e359cf90aed0', ep: 'webgpu', dtype: 'float32' },
  cpu: { name: 'model_quantized.onnx', url: HUB + 'onnx/model_quantized.onnx', size: 617687575, sha256: 'ccf8734e59fdf7475b2dc0c117005e267a3a08342c1d951e0a79f0bce57bf62a', ep: 'wasm', dtype: 'float32' },
};
const QWEN = { name: 'qwen3', short: 'Qwen3', family: 'qwen', layers: 28, heads: 8, dim: 128, positions: true, eos: [151645, 151643], models: MODELS, tokenizer: TOKENIZER, gpuOff: 'lk.writer-gpu-failed' };
/* The second choice (the owner, 13 December 2026: "yes add the 2B as a second choice"): MiniCPM5 2B (OpenBMB, Apache 2.0), the
   only model tried that chose clearly better than Qwen3 (97 of 99 choices to Qwen3's 90 on made-up bullets, this very copy;
   references/decided.md), at four times the size and about three times the time. A copy made for browsers by another
   (Mike0021 on Hugging Face, a fixed revision, every file checked against its SHA-256): weights of 4 bits and numbers of half
   size, in seven pieces, so it runs only on a graphics chip that can do those (as Apple's chips can); there is no copy for the
   processor, so where the chip cannot run it, it does not run (Qwen3 still can). Its answer has only the last word-piece's scores. */
const CPM_REV = '04a6c49fcba3a65a0351c92644c3a7e9d4343059', CPM_HUB = `https://huggingface.co/Mike0021/MiniCPM5-2B-ONNX/resolve/${CPM_REV}/`;
const piece = (name, size, sha256) => ({ name, url: CPM_HUB + 'onnx/' + name, size, sha256 });
const MINICPM = { name: 'minicpm5-2b', short: 'MiniCPM5 2B', family: 'cpm', layers: 42, heads: 2, dim: 128, positions: false, eos: [1, 130073], gpuOff: 'lk.writer-gpu-failed.minicpm5',
  tokenizer: { name: 'tokenizer.json', url: CPM_HUB + 'tokenizer.json', size: 9894271, sha256: '3e065a558a034185fe299917b398685c1facd0169a9eea1e629eb30c171fed81', tokenizer: true },
  models: { gpu16: { ...piece('model_q4f16.onnx', 318519, 'd83a86b8ae2566b5bdde23fae366f94a35383f3aefdf3300f138e6dde4ad9d57'), ep: 'webgpu', dtype: 'float16', data: [
    piece('model_q4f16.onnx_data', 265703424, '57ad7c0aef4bdb7ea57ae34f5f2327b88de701c65b52a45b5dc94ff9af1bb985'),
    piece('model_q4f16.onnx_data_1', 265420800, '19e766345e32a1f1162ab1d418583d94643c01c5ea89b4160c1e68afeca5cfe4'),
    piece('model_q4f16.onnx_data_2', 265420800, 'a83508febe793e70a5c2ce13d7fe029ee5116f33d69863c75a17343caf72ca56'),
    piece('model_q4f16.onnx_data_3', 265420800, '5d5e46728e6101139e5e8527a0d192a5552393d74f6075f7ffee28fd5881ef0b'),
    piece('model_q4f16.onnx_data_4', 237109248, '62fe730b14bc33fce8fafa4797b43579abc9b366ec30fb966ba9daad8243be5a'),
    piece('model_q4f16.onnx_data_5', 267386880, '87c6ba0cd37a3bbbbcba46f33a4adf44214ad9d06854e6cd49e67a03769c1df1'),
    piece('model_q4f16.onnx_data_6', 267386880, '1b054f4046373d1a4f8c4a70421472e4f6b8fc419151e6911ffe33f8614bb77c')] } } };
// where the graphics chip failed on this Mac, for each model (its gpuOff): why (kept, so the processor is used from then on, or for
// MiniCPM5 2B, nothing)
const OFF = 'Off', ON = 'Qwen3 0.6B: reads whole sentences, downloaded once (about 620 MB)', BIG = 'MiniCPM5 2B: chooses better, about three times slower, needs the graphics chip (about 1.8 GB)', CHOICES = [OFF, BIG, ON];
// MiniCPM5 2B is the first choice, listed first and picked by the Download press (the owner, 14 December 2026: "make MiniCPM5 2B
// the first choice", after it read a bullet in 0.43 s on their M5); the words of each choice stay as they were, as they are what
// Logseq keeps for whoever picked one.
const SPECS = { [ON]: QWEN, [BIG]: MINICPM };
const picked = () => SPECS[G.setting('writingModel')] || null;
const DOWNLOADING = spec => `Downloading ${spec.short}, the writing model that reads whole sentences. Once only; it is kept on this Mac.`;
function worker() {
  let spec = null, session = null, cut = null, timing = null, passes = 0, way = null, run = null, cleared = false, forgot = false;   // way: chosen for this Mac; run: what the session runs
  const CANNOT = 'it needs a graphics chip that can do half-size numbers, and this one cannot';
  /* The way to run it on this Mac (MODELS): the graphics chip where Logseq gives one (half-size numbers where it can do them),
     unless it failed here before (spec.noGpu); else the processor. Its engine (onnxruntime's WebGPU build, or its plain one)
     is loaded once the way is known: both are named ort, so only one is ever loaded in a worker. */
  async function choose() {
    if (way) return way;
    let kind = 'cpu';
    if (spec.force) kind = spec.force.kind;   // for a check by hand: localStorage 'lk.writer-force' = { kind, ep? }
    else if (!spec.noGpu && self.navigator?.gpu) { try { const a = await navigator.gpu.requestAdapter(); if (a) kind = a.features.has('shader-f16') ? 'gpu16' : 'gpu'; } catch (error) { kind = 'cpu'; } }
    if (!spec.models[kind]) { way = { kind, cannot: true }; return way; }   // MiniCPM5 2B where the chip cannot do half-size numbers
    importScripts(kind === 'cpu' ? spec.ort : spec.ortGpu);
    ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = spec.wasm;
    way = { kind, ...spec.models[kind], ...(spec.force?.ep ? { ep: spec.force.ep } : {}) };
    return way;
  }
  const files = () => way.cannot ? [] : [spec.models[way.kind], ...(spec.models[way.kind].data || []), spec.tokenizer];   // the model, its weights' pieces where they are apart, its words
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
    postMessage({ progress: { file: f.name, got: 0, size: f.size, all: files().reduce((n, one) => n + one.size, 0) } });
    const r = await fetch(f.url);
    if (!r.ok) throw new Error(`${f.name}: ${r.status}`);
    const all = new Uint8Array(f.size), reader = r.body.getReader();
    let got = 0, told = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (got + value.length > f.size) throw new Error(`${f.name}: larger than it should be`);
      all.set(value, got); got += value.length;
      if (got - told > 4e6 || got === f.size) { told = got; postMessage({ progress: { file: f.name, got, size: f.size, all: files().reduce((n, one) => n + one.size, 0) } }); }
    }
    if (got !== f.size) throw new Error(`${f.name}: ${got} bytes of ${f.size}`);
    if (hex(await crypto.subtle.digest('SHA-256', all)) !== f.sha256) throw new Error(`${f.name}: not the file it should be`);
    const keep = f.tokenizer ? self.PluginDoor.writer.compact(JSON.parse(new TextDecoder().decode(all))) : all.buffer;
    await inStore('files', 'readwrite', s => s.put(keep, keyOf(f)));
    return keep;
  }
  /* On the graphics chip the keys and values it keeps stay there between steps (only the scores of the next piece come back).
     Where it fails to start there, the processor's way is taken (if its copy is here) and the main side keeps why. */
  async function load() {
    if (session) return;
    await choose();
    if (way.cannot) throw new Error(CANNOT);
    run = way;
    if (way.ep === 'webgpu' && spec.models.cpu && !(await inStore('files', 'readonly', s => s.count(keyOf(way)))) && (await state()).cpu) run = { kind: 'cpu', ...spec.models.cpu };   // the chip's copy not downloaded yet: the processor's, meanwhile
    const [model, tok, ...data] = await Promise.all([file(run), file(spec.tokenizer), ...(run.data || []).map(file)]), of = run.name;
    const apart = run.data ? { externalData: run.data.map((d, i) => ({ path: d.name, data: new Uint8Array(data[i]) })) } : {};   // the weights' pieces, by the names the model calls them
    if (run.ep === 'webgpu') {
      try {
        const kept = Object.fromEntries(Array.from({ length: spec.layers }, (_, i) => [[`present.${i}.key`, 'gpu-buffer'], [`present.${i}.value`, 'gpu-buffer']]).flat());
        session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['webgpu'], preferredOutputLocation: kept, ...apart });
      } catch (error) {
        postMessage({ gpuFailed: String(error?.message || error) });
        if (!spec.models.cpu) throw new Error(`the graphics chip could not run it: ${error?.message || error}`);
        way = run = { kind: 'cpu', ...spec.models.cpu };
        if (!(await inStore('files', 'readonly', s => s.count(keyOf(way))))) throw new Error('the graphics chip could not run it, and the copy for the processor is not downloaded');
      }
    }
    if (!session) session = await ort.InferenceSession.create(new Uint8Array(of === run.name ? model : await file(run)), { executionProviders: ['wasm'], ...(of === run.name ? apart : {}) });
    cut = self.PluginDoor.writer.cutter(tok, spec.family);
  }
  const empty = () => new ort.Tensor(run.dtype, run.dtype === 'float16' ? new Uint16Array(0) : new Float32Array(0), [1, spec.heads, 0, spec.dim]);
  // a half-size number (as onnxruntime gives them, 16 bits each) as a full one
  const half = h => { const e = (h >> 10) & 31, m = h & 1023, v = e === 0 ? m * 2 ** -24 : e === 31 ? (m ? NaN : Infinity) : (1 + m / 1024) * 2 ** (e - 15); return h & 32768 ? -v : v; };
  // One step: the ids fed after what was fed before (its keys and values kept); answers the scores of the next id.
  async function feed(st, ids) {
    const n = ids.length, total = st.pos + n, I = a => new ort.Tensor('int64', BigInt64Array.from(a, BigInt), [1, a.length]);
    const at = spec.positions ? { position_ids: new ort.Tensor('int64', BigInt64Array.from({ length: n }, (_, k) => BigInt(st.pos + k)), [1, n]) } : {};   // MiniCPM5's copy finds them from the mask
    const r = await session.run({ input_ids: I(ids), attention_mask: new ort.Tensor('int64', new BigInt64Array(total).fill(1n), [1, total]), ...at, ...st.past });
    const was = st.past;
    st.past = {};
    for (let i = 0; i < spec.layers; i++) { st.past[`past_key_values.${i}.key`] = r[`present.${i}.key`]; st.past[`past_key_values.${i}.value`] = r[`present.${i}.value`]; }
    for (const t of Object.values(was)) if (t.location === 'gpu-buffer' && !opening?.held.has(t)) t.dispose();   // what the chip kept for the step before, unless the opening holds it
    st.pos = total; passes++;
    const V = r.logits.dims[2], last = r.logits.dims[1] - 1, row = r.logits.data.subarray(last * V, (last + 1) * V);   // the last piece's scores (all MiniCPM5's copy gives)
    return row instanceof Uint16Array ? Float32Array.from(row, half) : Float32Array.from(row);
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
      const st = { past: {}, pos: 0 }, before = opening;
      for (let i = 0; i < spec.layers; i++) for (const kv of ['key', 'value']) st.past[`past_key_values.${i}.${kv}`] = empty();
      opening = null;
      await feed(st, W.encode(head, cut));
      opening = { head, cut: at, past: st.past, pos: st.pos, held: new Set(Object.values(st.past)) };
      for (const t of before?.held || []) if (t.location === 'gpu-buffer') t.dispose();   // yesterday's opening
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
    for (const t of Object.values(st.past)) if (t.location === 'gpu-buffer' && !opening.held.has(t)) t.dispose();
    timing = { load: loaded ? Math.round(t1 - t0) : 0, read: Math.round(t2 - t1), tokens, write: Math.round(performance.now() - t2), passes, way: run.kind };
    // the graphics chip did its work: the processor's copy (618 MB), downloaded before 0.64.0, is let go once
    if (run.ep === 'webgpu' && !cleared && !spec.bench && spec.models.cpu) { cleared = true; inStore('files', 'readwrite', s => s.delete(keyOf(spec.models.cpu))).catch(() => {}); }
    // the other writing model's files, once this one has read a bullet: only one is kept on this Mac (picked again, it downloads again)
    if (!forgot && !spec.bench) { forgot = true; inStore('files', 'readwrite', s => { const r = s.openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return; if (spec.others.some(o => String(c.key).startsWith(o + ' '))) c.delete(); c.continue(); }; return r; }).catch(() => {}); }
    return said;
  }
  const have = () => choose().then(() => inStore('files', 'readonly', s => files().map(f => s.count(keyOf(f))))).then(n => n.filter(Boolean).length);
  // the way chosen, how many of its files are here, and whether the processor's copy is (it runs meanwhile, where the chip's is not)
  const state = async () => {
    const n = await have(), all = files().length;
    if (way.cannot) return { kind: way.kind, n: 0, all: 0, cpu: false, cannot: true };
    const cpu = way.kind === 'cpu' ? n === all : !!spec.models.cpu && !!(await inStore('files', 'readonly', s => s.count(keyOf(spec.models.cpu)))) && n >= 1;
    return { kind: way.kind, n, all, cpu };
  };
  let turn = Promise.resolve();
  onmessage = ({ data }) => {
    if (data.start) { spec = data.start; importScripts(spec.writer); return; }
    // a reading that fails on the graphics chip: said once (the processor is used from then on), and read again on the processor
    const onChip = async () => {
      try { return await fill(data.fill); }
      catch (error) {
        if (run?.ep !== 'webgpu' || !spec.models.cpu) throw error;
        postMessage({ gpuFailed: String(error?.message || error) });
        session = null; opening = null; way = { kind: 'cpu', ...spec.models.cpu };
        if (!(await inStore('files', 'readonly', s => s.count(keyOf(way))))) throw error;
        return fill(data.fill);
      }
    };
    // for a bench (writing.bench.run): which of this way's files are here, and later only those it downloaded itself let go
    const present = () => choose().then(() => inStore('files', 'readonly', s => files().map(f => s.count(keyOf(f))))).then(n => files().filter((f, i) => n[i]).map(f => f.name));
    const drop = () => choose().then(() => inStore('files', 'readwrite', s => { for (const f of files()) if (data.drop.includes(f.name)) s.delete(keyOf(f)); })).then(() => true);
    const job = data.have ? have : data.state ? state : data.present ? present : data.drop ? drop : data.get ? () => choose().then(() => { if (way.cannot) throw new Error(CANNOT); return Promise.all(files().map(file)); }).then(() => { if (run && run.kind !== way.kind) { session = null; opening = null; } return true; }) : data.warm ? () => state().then(st => ((st.all && st.n === st.all) || st.cpu) && load()).then(() => !!session) : onChip;
    turn = turn.then(job).then(result => postMessage({ id: data.id, result, timing, way: way?.kind }), error => postMessage({ id: data.id, error: String(error?.message || error), way: way?.kind }));
  };
}
let work = null, workSpec = null, idle = null, next = 0, fetching = null, failed = false, lastTiming = null, lastWay = null;
const waiting = new Map(), IDLE = 2 * 60000;
// The worker runs the model picked (Qwen3 unless MiniCPM5 2B is): picked again, the other one's worker ends and a new one starts.
function started() {
  const spec = picked() || QWEN;
  if (work && workSpec !== spec) stop();
  if (work) return work;
  workSpec = spec;
  work = new Worker(URL.createObjectURL(new Blob([`(${worker.toString()})()`], { type: 'text/javascript' })));
  const at = file => new URL(file, here).href;
  work.postMessage({ start: { ...spec, others: Object.values(SPECS).filter(o => o !== spec).map(o => o.name), ort: at('../vendor/ort.wasm.min.js'), ortGpu: at('../vendor/ort.webgpu.min.js'), wasm: at('../vendor/'), writer: at('../core/writer.js'), noGpu: !!G.touch.kept(spec.gpuOff).get(), force: G.touch.kept('lk.writer-force').get() } });   // its words are cut there (core/writer.js; read() is not used in the worker)
  let said = false;
  const got = new Map(), mb = n => Math.round(n / 1e6);
  work.onmessage = ({ data }) => {
    if (data.gpuFailed) { console.warn(`Logseq Plugin: ${spec.short} could not run on the graphics chip; ${spec.models.cpu ? 'the processor is used from now on' : 'it is not used on this Mac from now on'}:`, data.gpuFailed); G.touch.kept(spec.gpuOff).set({ why: data.gpuFailed, at: Date.now() }); return; }
    if (data.way) lastWay = data.way;
    if (data.progress) {
      const ALL = data.progress.all;
      if (!said) { said = true; G.say(DOWNLOADING(spec), 'info', true, 'writer'); }
      got.set(data.progress.file, data.progress.got);
      const done = [...got.values()].reduce((sum, n) => sum + n, 0);
      G.touch.progress(DOWNLOADING(spec), done / ALL, done >= ALL ? `All ${mb(ALL)} MB in; getting it ready…` : `${mb(done)} of ${mb(ALL)} MB`);
      return;
    }
    const one = waiting.get(data.id); if (!one) return;
    waiting.delete(data.id);
    if (data.error) one.no(new Error(data.error)); else { if (data.timing) lastTiming = data.timing; one.ok(data.result); }
    if (said && !waiting.size) { said = false; G.touch.progress(DOWNLOADING(spec), null); G.say.kept.delete(DOWNLOADING(spec)); G.say(data.error ? `${spec.short} could not be downloaded. The console says why.` : `${spec.short} is downloaded: bullets you leave are now also read whole, and what it finds waits after their words.`, data.error ? 'warning' : 'success', false, 'writer'); }
  };
  work.onerror = event => { for (const one of waiting.values()) one.no(new Error(event.message || 'the worker stopped')); waiting.clear(); stop(); };
  return work;
}
function stop() { if (work) work.terminate(); work = null; workSpec = null; clearTimeout(idle); }
function ask(message) {
  clearTimeout(idle);
  const id = ++next;
  return new Promise((ok, no) => { waiting.set(id, { ok, no }); started().postMessage({ id, ...message }); })
    .finally(() => { clearTimeout(idle); idle = setTimeout(() => { if (!waiting.size) stop(); }, IDLE); });
}
const on = () => !!picked() && !failed;
const kept = () => ask({ have: true });
const state = () => ask({ state: true });   // { kind: 'gpu16' | 'gpu' | 'cpu', n: its files here, all: how many it has, cpu: the processor's copy here, cannot: it cannot run here }
const WHERE = { gpu16: 'on the graphics chip', gpu: 'on the graphics chip', cpu: 'on the processor' };
const mbOf = (spec, kind) => { const m = spec.models[kind] || Object.values(spec.models)[0]; return Math.round([m, ...(m.data || []), spec.tokenizer].reduce((n, f) => n + f.size, 0) / 1e6); };
const ready = st => st.all > 0 && st.n === st.all;
// Loaded ahead, while a bullet it may read is written in (write/formalise.js): only where it is picked and downloaded.
const warm = () => { if (on() && !fetching) ask({ warm: true }).catch(error => console.error('Logseq Plugin: the writing model could not be loaded', error?.message)); };
const download = () => fetching ||= ask({ get: true }).then(() => { failed = false; return true; }).finally(() => { fetching = null; });
// The bullet read whole: only once the files are here (it never downloads on its own while a bullet is left).
/* What it did since Logseq started, for the command that says whether it is downloaded (the owner, 7 December 2026: "how do I
   measure it is even running?"): counts and times only, never words. */
const done = { reads: 0, ms: 0, offered: 0, failed: 0, last: 0 };
async function fill(facts) {
  if (!on() || fetching) return null;
  const st = await state();
  if (!ready(st) && !st.cpu) return null;
  const from = Date.now();
  try { const said = await ask({ fill: { prompt: G.writer.ask(facts, (picked() || QWEN).family), keys: G.writer.keys(facts.props) } }); done.reads++; done.ms += Date.now() - from; done.last = Date.now(); return said; }
  catch (error) { done.failed++; console.error('Logseq Plugin: the writing model could not read a bullet', error?.message); return null; }
}
const offered = n => { done.offered += n; };
const ago = ms => ms < 90000 ? 'just now' : ms < 5400000 ? `${Math.round(ms / 60000)} minutes ago` : `${Math.round(ms / 3600000)} hours ago`;
function since() {
  if (!done.reads) return `It has not read a bullet since Logseq started${done.failed ? ` (${done.failed} ${done.failed === 1 ? 'try' : 'tries'} failed; the console says why)` : ''}. It reads a bullet a few seconds after you leave it, and only one with a tag that has a property nothing else filled: a page, a choice, an amount or a day.`;
  return `Since Logseq started it read ${done.reads} ${done.reads === 1 ? 'bullet' : 'bullets'}, about ${Math.round(done.ms / done.reads / 1000)} seconds each, the last ${ago(Date.now() - done.last)}, and offered ${done.offered} ${done.offered === 1 ? 'value' : 'values'}${done.failed ? `; ${done.failed} failed (the console says why)` : ''}.`;
}
async function check() {
  const spec = picked(), name = spec?.short || 'The writing model';
  if (!spec) { G.say('No writing model is picked. Pick one under “Writing model” in Auto-fill’s settings and it downloads at once, with a bar.'); return; }
  let st;
  try { st = await state(); } catch (error) { console.error(`Logseq Plugin: whether ${name} is downloaded could not be read`, error?.message); G.say(`Whether ${name} is downloaded could not be read here. The console says why.`, 'warning'); return; }
  const failedHere = G.touch.kept(spec.gpuOff).get(), runs = lastTiming?.way || st.kind;
  if (st.cannot) { G.say(`${name} cannot run on this Mac: it needs a graphics chip that can do half-size numbers${failedHere ? ', and the chip here could not run it' : ''}. Qwen3 runs here: pick it under “Writing model” in Auto-fill’s settings.`, 'warning'); return; }
  const how = `It runs ${WHERE[runs]}${failedHere ? ' (the graphics chip could not run it on this Mac)' : ''}.`;
  if (ready(st)) { G.say(`${name} is downloaded (about ${mbOf(spec, st.kind)} MB, kept on this Mac) and switched on. ${how} ${since()}`, 'success'); return; }
  if (st.cpu) { G.say(`${name} runs on the processor for now. Its copy for the graphics chip, which is faster, is not downloaded yet: press Download beside “Writing model” in Auto-fill’s settings (about ${mbOf(spec, st.kind)} MB; the copy for the processor is then let go). ${since()}`); return; }
  return download().catch(error => console.error(`Logseq Plugin: ${name} could not be downloaded`, error?.message));
}
async function button() {
  if (fetching) return { word: 'Downloading…', done: true, busy: true };
  if (!picked()) return { word: 'Download' };
  try { const st = await state(); return st.cannot ? { word: 'Cannot run here', done: true } : ready(st) ? { word: 'Downloaded', done: true } : { word: 'Download' }; } catch (error) { return { word: 'Download' }; }
}
// MiniCPM5 2B can run here: a graphics chip that can do half-size numbers, and it has not failed on it before
const canBig = async () => !G.touch.kept(MINICPM.gpuOff).get() && !!(await gpuInfo()).halfSize;
async function pick() {
  if (!picked()) await G.touch.keep({ writingModel: await canBig() ? BIG : ON });   // the press with nothing picked picks MiniCPM5 2B, or Qwen3 where it cannot run
  await new Promise(r => setTimeout(r, 300));
  if (fetching) return fetching;
  const st = await state().catch(() => null);
  if (st && !ready(st) && st.cpu) return download().catch(error => console.error(`Logseq Plugin: ${picked().short} could not be downloaded`, error?.message));   // the press asks for the chip's copy
  return check();
}
// a model picked: the other one's worker ends, and the new one is checked (downloaded at once, with a bar, if it is not here).
// What was picked before is remembered here: Logseq hands over the new settings as both now and before (seen 13 December 2026),
// so picking a model had not started its download, nor had Off let go of its memory.
let pickedLast = G.setting('writingModel');
logseq.onSettingsChanged?.(now => { const was = pickedLast; pickedLast = now?.writingModel; if (pickedLast === was) return; stop(); if (SPECS[pickedLast]) check(); });
/* The bench: each model timed on this Mac on the made-up bullets of core/benchset.js, the plugin's own way (the same files, the
   way chosen, the question, the choosing), in a worker of its own (the owner, 13 December 2026: "write a test set to test on
   this machine locally and test the speed"; 14 December 2026, "yes add the command": run from a release, beside/writerbench.js;
   also the page tools/writer-bench). The model picked is stopped first. It downloads what is not here and lets go afterwards
   only what it downloaded itself; it lets go of no other copy while it runs (spec.bench), so the person's setup stays as it
   was (keep: what it downloads stays, for tools/writer-bench, whose own copies are kept by that page). tell(event) hears each step: { model, step: 'download' | 'load' | 'bullet' | 'done' | 'cannot' | 'failed', ... }.
   Counts and times only come back, and the wrong choices of the made-up bullets. */
async function gpuInfo() {
  if (!navigator.gpu) return { webgpu: false };
  try { const a = await navigator.gpu.requestAdapter(); return a ? { webgpu: true, halfSize: a.features.has('shader-f16'), vendor: a.info?.vendor || '', architecture: a.info?.architecture || '', maxBufferMB: Math.round(a.limits.maxBufferSize / 1e6) } : { webgpu: true, adapter: false }; }
  catch (error) { return { webgpu: true, error: String(error) }; }
}
const BENCH = { qwen3: QWEN, minicpm5: MINICPM };
async function benchRun(key, { n = 56, on = '', keep = false, tell = () => {} } = {}) {
  const spec = BENCH[key], S = G.benchSet, out = { model: spec.short }, at = file => new URL(file, here).href, said = event => { try { tell({ model: spec.short, ...event }); } catch (error) {} };
  stop();
  const work = new Worker(URL.createObjectURL(new Blob([`(${worker.toString()})()`], { type: 'text/javascript' })));
  let next = 0, sawAt = 0;
  const pending = new Map(), got = new Map();
  work.onmessage = ({ data }) => {
    if (data.gpuFailed) { out.gpuFailed = data.gpuFailed; return; }
    if (data.progress) { got.set(data.progress.file, data.progress.got); const done = [...got.values()].reduce((a, b) => a + b, 0); if (done - sawAt > 2e7 || done >= data.progress.all) { sawAt = done; said({ step: 'download', got: done, size: data.progress.all }); } return; }
    const one = pending.get(data.id); if (!one) return; pending.delete(data.id);
    if (data.error) one.no(new Error(data.error)); else one.ok({ result: data.result, timing: data.timing });
  };
  work.onerror = event => { for (const one of pending.values()) one.no(new Error(event.message || 'the worker stopped')); pending.clear(); };
  const ask = message => new Promise((ok, no) => { const id = ++next; pending.set(id, { ok, no }); work.postMessage({ id, ...message }); });
  work.postMessage({ start: { ...spec, bench: true, others: [], ort: at('../vendor/ort.wasm.min.js'), ortGpu: at('../vendor/ort.webgpu.min.js'), wasm: at('../vendor/'), writer: at('../core/writer.js'), noGpu: false, force: on ? { kind: on } : null } });
  let had = null;
  try {
    const st = (await ask({ state: true })).result;
    out.way = st.kind;
    if (st.cannot) { out.cannot = 'needs a graphics chip that can do half-size numbers'; said({ step: 'cannot' }); return out; }
    had = (await ask({ present: true })).result;
    let t = performance.now();
    if (!ready(st)) { said({ step: 'download', got: 0, size: 0 }); await ask({ get: true }); out.downloadSeconds = Math.round((performance.now() - t) / 100) / 10; }
    said({ step: 'load' });
    t = performance.now(); await ask({ warm: true }); out.loadSeconds = Math.round((performance.now() - t) / 100) / 10;
    const bullets = S.BULLETS.slice(0, n), walls = [], reads = [], writes = [], pieces = [], wrong = [];
    let right = 0, choices = 0, firstMs = null;
    for (const [i, b] of bullets.entries()) {
      t = performance.now();
      const { result, timing } = await ask({ fill: { prompt: G.writer.ask({ text: b.text, today: S.TODAY, props: b.props }, spec.family), keys: G.writer.keys(b.props) } });
      const ms = Math.round(performance.now() - t), j = S.judge(b, result);
      if (i === 0) firstMs = ms; else walls.push(ms);
      reads.push(timing.read); writes.push(timing.write); pieces.push(timing.tokens);
      right += j.right; choices += j.choices; wrong.push(...j.wrong);
      said({ step: 'bullet', i: i + 1, n: bullets.length, ms, timing });
    }
    Object.assign(out, { way: out.gpuFailed ? 'cpu' : out.way, bullets: bullets.length, firstBulletMs: firstMs, medianMs: S.median(walls), p90Ms: S.p90(walls), slowestMs: Math.max(0, ...walls), medianReadMs: S.median(reads), medianChooseMs: S.median(writes), medianPieces: S.median(pieces), right, choices, wrong });
    said({ step: 'done', result: out });
  } catch (error) { out.error = String(error?.message || error); said({ step: 'failed', error: out.error }); }
  finally {
    // what it downloaded itself let go (a worker that no longer answers is not waited on past half a minute)
    const soon = message => Promise.race([ask(message), new Promise((ok, no) => setTimeout(() => no(new Error('no answer')), 30000))]);
    if (had && !out.cannot && !keep) { const mine = (await soon({ present: true }).catch(() => ({ result: [] }))).result.filter(name => !had.includes(name)); if (mine.length) out.downloadLetGo = !!(await soon({ drop: mine }).catch(() => false)); }
    work.terminate();
  }
  return out;
}
G.writing = { bench: { run: benchRun, gpu: gpuInfo, KEYS: Object.keys(BENCH), busy: () => !!fetching }, timing: () => lastTiming, state, ready, warm, on, fill, offered, since, kept, download, check, button, pick, stop, name: () => (picked() || QWEN).short, CHOICES, OFF, ON, BIG };
})();
