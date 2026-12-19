/* BESIDE: the Nemotron test, run once on the person's own notes (the owner, 19 December 2026, after a trial on made-up bullets:
   "yes make the Nemotron test command", then "Go the route when I used qwen"). One command, "Tags: Test Nemotron on my tagged
   bullets and copy the counts": Nemotron 3.5 Bolt E4B is downloaded once (about 5 GB, ground/nemotron.js), each tagged
   bullet's tag is hidden in turn, and both Nemotron and the way Auto-fill tells a tag today say which tag it is, each having
   learned from the other four fifths (core/tagtrial.js). Today's way counts only where it is sure enough to offer a tag, as
   Auto-fill does; Nemotron may answer with a tag or None.
   Reads only: nothing is written to the graph and nothing is suggested. The report holds counts only (no words, no names of tags
   or pages); it goes to the clipboard, or to a file where the clipboard cannot be reached. The model's files are taken off the
   Mac again once a run is through; a run that stops half way keeps them, so the next does not download them again. */
(function () {
const G = window.PluginDoor, T = G.tagTrial, TW = G.tagWeights, N = G.nemotron;
const KEY = 'nemotron', GB = bytes => (bytes / 1e9).toFixed(1);
let running = false;
const say = (words, status = 'info', stays = false) => G.say(`Nemotron test: ${words}`, status, stays, KEY);
const CANNOT = {
  gpu: 'Logseq gives it no graphics chip on this Mac, and it runs only on one.',
  f16: 'this Mac’s graphics chip cannot do the half-size numbers this copy of the model needs.',
};
async function run() {
  if (running) { say('it is running already.'); return; }
  running = true;
  const began = Date.now(), lines = [];
  try {
    say('reading your tagged bullets… Nothing is written.', 'info', true);
    const [{ notes: lessons }, tagIndex] = await Promise.all([G.read.tagLessons(3000), G.read.tags()]);
    const { notes, tags } = T.prepare(lessons || []);
    if (!tags.length) { say(`it needs two tags with ${T.LEAST} bullets or more each, and found fewer. Nothing was written.`); return; }
    if (!(await N.kept())) {
      const t = Date.now();
      say(`downloading the model, ${GB(N.bytes())} GB, once… Each file is checked as it comes in.`, 'info', true);
      await N.download((got, total) => say(`downloading the model, ${GB(total)} GB: ${Math.floor(100 * got / total)}%. Each file is checked as it comes in.`, 'info', true));
      lines.push(`The model was downloaded and checked in ${Math.round((Date.now() - t) / 1000)} s.`);
    }
    say('getting the model ready on the graphics chip…', 'info', true);
    const { ms } = await N.load();
    lines.push(`The model was ready on the graphics chip in ${Math.round(ms / 1000)} s.`);
    const fold = T.folds(notes), rows = [], pause = () => new Promise(done => setTimeout(done, 0));
    for (let f = 0; f < 5; f++) {
      const learn = notes.filter((_, i) => fold[i] !== f), asked = notes.filter((_, i) => fold[i] === f);
      const weights = await TW.build(learn.map(n => ({ text: n.text, tags: [...n.truth] })), { pause });
      const shown = T.examples(learn, tags), inPlay = tags.filter(t => shown.get(t).length);
      const names = inPlay.map(t => tagIndex.get(t)?.title || ''), question = text => T.question(names, inPlay.map(t => shown.get(t)), text);
      for (const n of asked) {
        say(`bullet ${rows.length + 1} of ${notes.length}… Nothing is written.`, 'info', true);
        const told = weights && TW.tell(weights, n.text), today = !told?.sureEnough ? 'none' : n.truth.has(told.tag) ? 'right' : 'wrong';
        const answer = await N.ask(question(n.text), T.choices(names)), at = T.reply(answer.said, names);
        rows.push({ words: n.text.split(/\s+/).filter(Boolean).length, today, model: at < 0 ? 'none' : n.truth.has(inPlay[at]) ? 'right' : 'wrong', ms: answer.ms });
      }
    }
    const counts = T.tally(rows), a = counts.all;
    const text = T.report(counts, { version: G.touch.ownVersion() || '?', when: new Date().toISOString().slice(0, 10), read: (lessons || []).length, tags: tags.length,
      lines: [...lines, `The whole run took ${Math.round((Date.now() - began) / 1000)} s.`] });
    N.stop(); await N.remove().catch(() => {});
    const short = `${a.notes} bullets. Nemotron right ${a.model.right}, wrong ${a.model.wrong}, nothing ${a.model.none}; today's way right ${a.today.right}, wrong ${a.today.wrong}, nothing ${a.today.none}. The model was taken off this Mac again.`;
    if (await G.touch.copy(text)) { say(`${short} The counts are on the clipboard: paste them to me.`, 'success', true); return; }
    const saved = await G.touch.save(`nodus-nemotron-test-${new Date().toISOString().slice(0, 10)}.md`, text, '');
    say(saved ? `${short} The clipboard could not be reached; the counts are saved in ${saved.path}` : `${short} The clipboard could not be reached, and the counts were not saved.`, saved ? 'success' : 'warning', true);
  } catch (error) {
    console.error('Logseq Plugin: the Nemotron test could not be run', error?.message);
    N.stop();
    if (error?.cannot) say(`it cannot run here: ${CANNOT[error.cannot] || error.message}. Nothing was written.`, 'warning', true);
    else if (/checksum/.test(error?.message)) say('a downloaded file did not match the one published, and was thrown away. Run the test again to download it again. Nothing was written.', 'error', true);
    else if (/download/i.test(error?.message) || error instanceof TypeError) say('the model could not be downloaded: check the connection, then run the test again; what came in already is kept. Nothing was written.', 'error', true);
    else say(`it stopped: ${String(error?.message || error).slice(0, 160)}. Nothing was written.`, 'error', true);
  } finally { running = false; }
}
G.part({
  key: 'nemotron', title: 'Nemotron test',
  about: 'Tests Nemotron, a language model, at telling your bullets’ tags, against the way Auto-fill tells them today: run once from the command palette. It downloads the model (about 5 GB) and takes it off again after. Counts only, copied to paste back. Nothing is written.',
  start() { G.touch.command('lk-nemotron', 'Tags: Test Nemotron on my tagged bullets and copy the counts', run); },
});
})();
