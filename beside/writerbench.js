/* BESIDE: the writing models timed on this Mac, from the command palette: "Auto-fill: Time the writing models on this Mac and
   copy the results" (the owner, 14 December 2026: "yes add the command", to time MiniCPM5 2B on another Mac, an M5, from a
   release, without the repository). Its command stands with the Auto-fill test's (beside/filltest.js), so it adds no switch.
   Each model, Qwen3 then MiniCPM5 2B, reads the 56 made-up bullets of core/benchset.js the plugin's own way (ground/writer.js
   bench); what is not downloaded is downloaded first and let go afterwards, so the setup stays as it was. The results are the
   same as tools/writer-bench's results.json: counts and times, and the made-up bullets it chose wrong; nothing of the person's
   notes is read. They go to the clipboard, or to a file where the clipboard cannot be reached. Nothing is written to the graph. */
(function () {
const G = window.PluginDoor, KEY = 'writerbench';
let running = false;
const sec = ms => `${(ms / 1000).toFixed(1)} s`;
async function writerBench() {
  if (running) { G.say('Timing the writing models: it is running already.', 'info', false, KEY); return; }
  if (G.writing.bench.busy()) { G.say('A writing model is downloading. Time them once it is done.', 'info', false, KEY); return; }
  running = true;
  const tell = text => G.say(`Timing the writing models: ${text}`, 'info', true, KEY);
  try {
    tell('Qwen3 first, then MiniCPM5 2B. About five minutes, longer where they need downloading. Leave the Mac alone till it says done. Nothing is written.');
    const facts = await G.touch.facts().catch(() => ({}));
    const r = { when: new Date().toISOString(), in: 'Logseq', logseq: facts.app || '?', plugin: facts.version || '?', browser: navigator.userAgent, cores: navigator.hardwareConcurrency, memoryGB: navigator.deviceMemory || null, gpu: await G.writing.bench.gpu(), runOn: 'as the plugin', models: [] };
    for (const key of G.writing.bench.KEYS) {
      r.models.push(await G.writing.bench.run(key, { tell: e => {
        if (e.step === 'download') tell(e.size ? `downloading ${e.model}, ${Math.round(e.got / 1e6)} of ${Math.round(e.size / 1e6)} MB… It is removed again afterwards.` : `downloading ${e.model}… It is removed again afterwards.`);
        else if (e.step === 'load') tell(`getting ${e.model} ready…`);
        else if (e.step === 'bullet' && (e.i === 1 || e.i % 8 === 0)) tell(`${e.model}, bullet ${e.i} of ${e.n}… Leave the Mac alone till it says done.`);
      } }));
    }
    const line = m => m.cannot ? `${m.model} cannot run on this Mac` : m.error ? `${m.model} failed (the results say why)` : `${m.model}: a bullet in ${sec(m.medianMs)}, ${m.right} of ${m.choices} right`;
    const short = `Done. ${r.models.map(line).join('. ')}.`, text = JSON.stringify(r, null, 1);
    if (await G.touch.copy(text)) { G.say(`Timing the writing models: ${short} The results are on the clipboard; paste them to a language model.`, 'success', false, KEY); return; }
    const saved = await G.touch.save(`logseq-plugin-writing-models-${new Date().toISOString().slice(0, 10)}.json`, text, '');
    G.say(saved ? `Timing the writing models: ${short} The clipboard could not be reached. Saved ${saved.path}` : `Timing the writing models: ${short} The clipboard could not be reached, and the results were not saved.`, saved ? 'success' : 'warning', false, KEY);
  } catch (error) { console.error('Logseq Plugin: the writing models could not be timed', error?.message); G.say('The writing models could not be timed. The console says why. Nothing was written.', 'error', false, KEY); }
  finally { running = false; }
}
G.writerBench = writerBench;
})();
