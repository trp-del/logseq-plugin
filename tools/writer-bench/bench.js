/* The writing model bench (the owner, 13 December 2026: "write a test set to test on this machine locally and test the speed").
   Runs the plugin's own worker (ground/writer.js, handed out as G.writing.bench) on made-up bullets (bullets.json), one model
   after the other, as the plugin does in Logseq: the same files, the same way chosen (graphics chip, half-size numbers where it
   can), the same question (core/writer.js ask) and the same way of choosing among the values the words name. Times each step and
   counts the right choices. Results: on the page, as window.benchResult, and by "Copy results" as JSON. Counts and times only. */
(async function () {
  const G = window.PluginDoor, W = G.writer, B = G.writing.bench, $ = id => document.getElementById(id);
  const log = line => { $('log').textContent += line + '\n'; $('log').scrollTop = 1e9; console.log(line); };
  const at = file => new URL(file, location.href).href;
  const data = await (await fetch('bullets.json')).json();
  const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };
  const p90 = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.ceil(s.length * .9) - 1)] : 0; };
  async function gpuInfo() {
    if (!navigator.gpu) return { webgpu: false };
    try { const a = await navigator.gpu.requestAdapter(); return a ? { webgpu: true, halfSize: a.features.has('shader-f16'), vendor: a.info?.vendor || '', architecture: a.info?.architecture || '', maxBufferMB: Math.round(a.limits.maxBufferSize / 1e6) } : { webgpu: true, adapter: false }; } catch (error) { return { webgpu: true, error: String(error) }; }
  }
  function open(spec, on) {
    const work = new Worker(URL.createObjectURL(new Blob([`(${B.worker.toString()})()`], { type: 'text/javascript' })));
    let next = 0; const waiting = new Map(), events = { gpuFailed: null, downloaded: 0 };
    work.onmessage = ({ data }) => {
      if (data.gpuFailed) { events.gpuFailed = data.gpuFailed; log(`  the graphics chip could not run it: ${data.gpuFailed}`); return; }
      if (data.progress) { const p = data.progress; if (p.got === p.size || p.got - (events[p.file] || 0) > 1e8) { events[p.file] = p.got; log(`  downloading ${p.file}: ${Math.round(p.got / 1e6)} of ${Math.round(p.size / 1e6)} MB`); } return; }
      const one = waiting.get(data.id); if (!one) return; waiting.delete(data.id);
      if (data.error) one.no(new Error(data.error)); else one.ok({ result: data.result, timing: data.timing, way: data.way });
    };
    work.onerror = e => { for (const one of waiting.values()) one.no(new Error(e.message || 'the worker stopped')); waiting.clear(); };
    work.postMessage({ start: { ...spec, others: [], ort: at('../../vendor/ort.wasm.min.js'), ortGpu: at('../../vendor/ort.webgpu.min.js'), wasm: at('../../vendor/'), writer: at('../../core/writer.js'), noGpu: false, force: on ? { kind: on } : null } });
    const ask = message => new Promise((ok, no) => { const id = ++next; waiting.set(id, { ok, no }); work.postMessage({ id, ...message }); });
    return { ask, events, end: () => work.terminate() };
  }
  async function bench(key, on, n) {
    const spec = B.specs[key], w = open(spec, on), out = { model: spec.short };
    try {
      const st = (await w.ask({ state: true })).result;
      out.way = st.kind;
      if (st.cannot) { out.cannot = 'needs a graphics chip that can do half-size numbers'; log(`${spec.short}: cannot run here (${out.cannot})`); return out; }
      let t = performance.now();
      if (!(st.n === st.all) && !st.cpu) { log(`${spec.short}: downloading (once; kept by this page)…`); await w.ask({ get: true }); out.downloadSeconds = Math.round((performance.now() - t) / 100) / 10; }
      log(`${spec.short}: loading…`);
      t = performance.now(); await w.ask({ warm: true }); out.loadSeconds = Math.round((performance.now() - t) / 100) / 10;
      log(`  loaded in ${out.loadSeconds} s, on the ${out.way === 'cpu' ? 'processor' : 'graphics chip'} (${out.way})`);
      const walls = [], reads = [], writes = [], tokens = [], wrong = []; let right = 0, choices = 0, firstMs = null;
      for (const [i, b] of data.bullets.slice(0, n).entries()) {
        t = performance.now();
        const { result: said, timing } = await w.ask({ fill: { prompt: W.ask({ text: b.text, today: data.today, props: b.props }, spec.family), keys: W.keys(b.props) } });
        const ms = Math.round(performance.now() - t);
        if (i === 0) firstMs = ms; else walls.push(ms);
        reads.push(timing.read); writes.push(timing.write); tokens.push(timing.tokens);
        for (const p of b.props) if (p.values.length > 1) { choices++; if ((said?.[p.title] ?? '') === b.truth[p.title]) right++; else wrong.push(`${b.text} | ${p.title}: said "${said?.[p.title] ?? ''}", right "${b.truth[p.title]}"`); }
        log(`  ${i + 1}/${n}  ${ms} ms  (read ${timing.read} ms for ${timing.tokens} pieces, chose in ${timing.write} ms, ${timing.passes} passes)`);
      }
      Object.assign(out, { bullets: n, firstBulletMs: firstMs, medianMs: median(walls), p90Ms: p90(walls), slowestMs: Math.max(0, ...walls), medianReadMs: median(reads), medianChooseMs: median(writes), medianPieces: median(tokens), right, choices, wrong, gpuFailed: w.events.gpuFailed });
      log(`${spec.short}: ${right} of ${choices} right; a bullet takes ${out.medianMs} ms (median), ${out.p90Ms} ms (9 in 10 faster), the first ${firstMs} ms`);
    } catch (error) { out.error = String(error.message || error); log(`${spec.short}: failed: ${out.error}`); }
    finally { w.end(); }
    return out;
  }
  function table(r) {
    const row = (m, f) => `<td>${m.cannot ? 'cannot run here' : m.error ? 'failed' : f(m)}</td>`;
    const lines = [['Runs on', m => m.way === 'cpu' ? 'processor' : 'graphics chip'], ['Download (first time)', m => m.downloadSeconds != null ? m.downloadSeconds + ' s' : 'kept'], ['Load', m => m.loadSeconds + ' s'], ['First bullet', m => m.firstBulletMs + ' ms'], ['A bullet (median)', m => m.medianMs + ' ms'], ['9 in 10 bullets under', m => m.p90Ms + ' ms'], ['Right choices', m => `${m.right} of ${m.choices}`]];
    $('table').innerHTML = `<table><tr><th></th>${r.models.map(m => `<th>${m.model}</th>`).join('')}</tr>${lines.map(([name, f]) => `<tr><td>${name}</td>${r.models.map(m => row(m, f)).join('')}</tr>`).join('')}</table>`;
  }
  async function start() {
    $('start').disabled = true; $('copy').disabled = true; $('log').textContent = ''; $('table').innerHTML = '';
    const on = $('on').value, n = Math.max(1, Math.min(56, +$('n').value || 56));
    const r = { when: new Date().toISOString(), browser: navigator.userAgent, cores: navigator.hardwareConcurrency, memoryGB: navigator.deviceMemory || null, gpu: await gpuInfo(), runOn: on || 'as the plugin', models: [] };
    log(`graphics chip: ${JSON.stringify(r.gpu)}`);
    for (const key of ['qwen3', 'minicpm5']) if ($(key).checked) { r.models.push(await bench(key, on, n)); table(r); }
    window.benchResult = r; $('copy').disabled = false; $('start').disabled = false; log('done');
  }
  $('start').onclick = start;
  $('copy').onclick = () => navigator.clipboard.writeText(JSON.stringify(window.benchResult, null, 1)).then(() => log('results copied'));
  const q = new URLSearchParams(location.search);   // ?auto&models=qwen3,minicpm5&on=cpu&n=10: starts at once (tools/writer-bench/run.js)
  if (q.has('models')) for (const key of ['qwen3', 'minicpm5']) $(key).checked = q.get('models').split(',').includes(key);
  if (q.get('on')) $('on').value = q.get('on');
  if (q.get('n')) $('n').value = q.get('n');
  if (q.has('auto')) start();
})();
