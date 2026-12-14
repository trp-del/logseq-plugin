/* The writing model bench (the owner, 13 December 2026: "write a test set to test on this machine locally and test the speed").
   Runs the plugin's own bench (ground/writer.js, handed out as G.writing.bench) on made-up bullets (core/benchset.js), one model
   after the other, as the plugin does in Logseq: the same files, the same way chosen (graphics chip, half-size numbers where it
   can), the same question (core/writer.js ask) and the same way of choosing among the values the words name. Times each step and
   counts the right choices. Results: on the page, as window.benchResult, and by "Copy results" as JSON. Counts and times only. */
(async function () {
  const G = window.PluginDoor, B = G.writing.bench, $ = id => document.getElementById(id);
  const log = line => { $('log').textContent += line + '\n'; $('log').scrollTop = 1e9; console.log(line); };
  // the plugin's own bench (ground/writer.js bench.run, on core/benchset.js), its steps written out as it goes
  const tell = e => {
    if (e.step === 'download') { if (!e.size) log(`${e.model}: downloading (once; kept by this page)…`); else if (e.got >= e.size || e.got % 1e8 < 2e7) log(`  downloading: ${Math.round(e.got / 1e6)} of ${Math.round(e.size / 1e6)} MB`); }
    else if (e.step === 'load') log(`${e.model}: loading…`);
    else if (e.step === 'bullet') log(`  ${e.i}/${e.n}  ${e.ms} ms  (read ${e.timing.read} ms for ${e.timing.tokens} pieces, chose in ${e.timing.write} ms, ${e.timing.passes} passes)`);
    else if (e.step === 'done') log(`${e.model}: ${e.result.right} of ${e.result.choices} right; a bullet takes ${e.result.medianMs} ms (median), ${e.result.p90Ms} ms (9 in 10 faster), the first ${e.result.firstBulletMs} ms; loaded in ${e.result.loadSeconds} s on the ${e.result.way === 'cpu' ? 'processor' : 'graphics chip'} (${e.result.way})`);
    else if (e.step === 'cannot') log(`${e.model}: cannot run here (needs a graphics chip that can do half-size numbers)`);
    else if (e.step === 'failed') log(`${e.model}: failed: ${e.error}`);
  };
  function table(r) {
    const row = (m, f) => `<td>${m.cannot ? 'cannot run here' : m.error ? 'failed' : f(m)}</td>`;
    const lines = [['Runs on', m => m.way === 'cpu' ? 'processor' : 'graphics chip'], ['Download (first time)', m => m.downloadSeconds != null ? m.downloadSeconds + ' s' : 'kept'], ['Load', m => m.loadSeconds + ' s'], ['First bullet', m => m.firstBulletMs + ' ms'], ['A bullet (median)', m => m.medianMs + ' ms'], ['9 in 10 bullets under', m => m.p90Ms + ' ms'], ['Right choices', m => `${m.right} of ${m.choices}`]];
    $('table').innerHTML = `<table><tr><th></th>${r.models.map(m => `<th>${m.model}</th>`).join('')}</tr>${lines.map(([name, f]) => `<tr><td>${name}</td>${r.models.map(m => row(m, f)).join('')}</tr>`).join('')}</table>`;
  }
  async function start() {
    $('start').disabled = true; $('copy').disabled = true; $('log').textContent = ''; $('table').innerHTML = '';
    const on = $('on').value, n = Math.max(1, Math.min(56, +$('n').value || 56));
    const r = { when: new Date().toISOString(), browser: navigator.userAgent, cores: navigator.hardwareConcurrency, memoryGB: navigator.deviceMemory || null, gpu: await B.gpu(), runOn: on || 'as the plugin', models: [] };
    log(`graphics chip: ${JSON.stringify(r.gpu)}`);
    for (const key of ['qwen3', 'minicpm5']) if ($(key).checked) { r.models.push(await B.run(key, { n, on, keep: true, tell })); table(r); }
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
