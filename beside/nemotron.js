/* BESIDE: the Nemotron test, run once on the person's own notes (the owner, 19 December 2026, after a trial on made-up bullets:
   "yes make the Nemotron test command", then "Go the route when I used qwen"). One command, "Tags: Test Nemotron on my tagged
   bullets and copy the counts": Nemotron 3.5 Bolt E4B is downloaded once (about 5 GB, ground/nemotron.js), each tagged
   bullet's tag is hidden in turn, and both Nemotron and the way Auto-fill tells a tag today say which tag it is, each having
   learned from the other four fifths (core/tagtrial.js). Today's way counts only where it is sure enough to offer a tag, as
   Auto-fill does; Nemotron may answer with a tag or None.
   Reads only: nothing is written to the graph and nothing is suggested. The report holds counts only (no words, no names of tags
   or pages); it goes to the clipboard, or to a file where the clipboard cannot be reached. The model's files are taken off the
   Mac again once a run is through and its counts are out; a run that stops half way keeps them, so the next does not download
   them again. On the owner's Mac (0.103.0) a run of 121 bullets stood still after the last: an answer or the removal that never
   came back. So each answer has 3 minutes, and the removal one; a run that stops half way still gives the counts of the bullets
   answered by then. Whenever the model is left on the Mac, the last notice says so and names the command that deletes it,
   "Tags: Delete the Nemotron model from this Mac" (the owner, 19 December 2026: "make sure I get option to delete after").
   Run again the same day in another way (the owner, after its counts: today's tags "awful", wrong and missing obvious ones,
   "I need something fast", then "yes build the test"): the tags and examples read once for each round and kept, so each bullet
   costs only its own words; Nemotron's sureness counted, as if it offered a tag only when that sure; tags of two to four
   bullets asked too (core/tagtrial.js). */
(function () {
const G = window.PluginDoor, T = G.tagTrial, TW = G.tagWeights, N = G.nemotron;
const KEY = 'nemotron', GB = bytes => (bytes / 1e9).toFixed(1);
let running = false;
const DELETE = 'Tags: Delete the Nemotron model from this Mac';
// where some of the model is still on this Mac: words that say so and how to delete it; '' where none is
const left = async () => (await N.has().catch(() => false)) ? ` The model is still on this Mac (about 5 GB); to delete it, run "${DELETE}" from the command palette.` : '';
// the longest an answer, and the model's removal, may take, and the wait for Logseq to be in front to copy the counts (G.nemotronTest.limits, for the real check to make them short)
const limits = { answer: 180000, remove: 60000, front: 600000 };
G.nemotronTest = { limits };
// a promise given up on after `ms`: it throws an Error that says `late`
const within = (promise, ms, what) => Promise.race([promise, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error(what), { late: what })), ms))]);
const say = (words, status = 'info', stays = false) => G.say(`Nemotron test: ${words}`, status, stays, KEY);
const CANNOT = {
  gpu: 'Logseq gives it no graphics chip on this Mac, and it runs only on one.',
  f16: 'this Mac’s graphics chip cannot do the half-size numbers this copy of the model needs.',
};
async function run() {
  if (running) { say('it is running already.'); return; }
  running = true;
  const began = Date.now(), lines = [], rows = [], fixed = [];
  let lessons = [], tags = [], notes = [];
  try {
    say('reading your tagged bullets… Nothing is written.', 'info', true);
    const [read, tagIndex] = await Promise.all([G.read.tagLessons(3000), G.read.tags()]);
    lessons = read?.notes || []; ({ notes, tags } = T.prepare(lessons));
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
    const fold = T.folds(notes), pause = () => new Promise(done => setTimeout(done, 0));
    for (let f = 0; f < 5; f++) {
      const learn = notes.filter((_, i) => fold[i] !== f), asked = notes.filter((_, i) => fold[i] === f);
      const weights = await TW.build(learn.map(n => ({ text: n.text, tags: [...n.truth] })), { pause });
      const shown = T.examples(learn, tags), inPlay = tags.filter(t => shown.get(t).length);
      const names = inPlay.map(t => tagIndex.get(t)?.title || ''), late = `Nemotron gave no answer within ${Math.round(limits.answer / 60000)} minutes at bullet ${rows.length + 1}`;
      // the tags and their examples read once for the round; in use, once
      const read = await within(N.fix(T.head(names, inPlay.map(t => shown.get(t)))), limits.answer, late);
      fixed.push(read);
      for (const n of asked) {
        say(`bullet ${rows.length + 1} of ${notes.length}… Nothing is written.`, 'info', true);
        const told = weights && TW.tell(weights, n.text), today = !told?.sureEnough ? 'none' : n.truth.has(told.tag) ? 'right' : 'wrong';
        const answer = await within(N.ask(T.tail(n.text), T.choices(names)), limits.answer, `Nemotron gave no answer within ${Math.round(limits.answer / 60000)} minutes at bullet ${rows.length + 1}`), at = T.reply(answer.said, names);
        rows.push({ words: n.text.split(/\s+/).filter(Boolean).length, today, model: at < 0 ? 'none' : n.truth.has(inPlay[at]) ? 'right' : 'wrong', sure: answer.sure, small: n.small, ms: answer.ms });
      }
    }
    if (fixed.length) lines.push(`The tags and their examples (${Math.max(...fixed.map(f => f.pieces))} word-pieces at most) were read in ${(Math.max(...fixed.map(f => f.ms)) / 1000).toFixed(1)} s at most, once for each of the five rounds; in use they would be read once.`);
    say('counting…', 'info', true);
    N.stop();
    const short = await give(rows, lessons, tags, [...lines, `The whole run took ${Math.round((Date.now() - began) / 1000)} s.`]);
    // the counts are out; then the model off the Mac, given up on after a minute rather than left standing
    say(`${short.words} Taking the model off this Mac…`, 'info', true);
    const gone = await within(N.remove(), limits.remove, 'removal').then(() => true, () => false);
    N.stop();
    say(`${short.words} ${gone ? 'The model was taken off this Mac again.' : `The model could not be taken off this Mac: run "${DELETE}" from the command palette to try once more.`} ${short.where}`, short.status, true);
  } catch (error) {
    console.error('Logseq Plugin: the Nemotron test could not be run', error?.message);
    N.stop();
    const stays = await left();
    if (rows.length) {
      // what was answered before it stopped still counts; the model stays, so a run again does not download it
      const why = error?.late || String(error?.message || error).slice(0, 160);
      const short = await give(rows, lessons, tags, [...lines, `The run stopped after ${rows.length} of ${notes.length} bullets: ${why}.`]);
      say(`it stopped after ${rows.length} of ${notes.length} bullets (${why}). ${short.words} ${short.where}${stays}`, short.status === 'success' ? 'warning' : short.status, true);
    } else if (error?.late) say(`${error.late}. Nothing was written; run the test again (the model stays on this Mac, so it is not downloaded again).${stays}`, 'error', true);
    else if (error?.cannot) say(`it cannot run here: ${CANNOT[error.cannot] || error.message}. Nothing was written.${stays}`, 'warning', true);
    else if (/checksum/.test(error?.message)) say(`a downloaded file did not match the one published, and was thrown away. Run the test again to download it again. Nothing was written.${stays}`, 'error', true);
    else if (/download/i.test(error?.message) || error instanceof TypeError) say(`the model could not be downloaded: check the connection, then run the test again; what came in already is kept. Nothing was written.${stays}`, 'error', true);
    else say(`it stopped: ${String(error?.message || error).slice(0, 160)}. Nothing was written.${stays}`, 'error', true);
  } finally { running = false; }
}
// The counts, to the clipboard or else to a file: { words (the counts in short), where (where they went), status }.
// The command that deletes the model, whenever: the files taken off, or told why not.
async function remove() {
  if (running) { say('it is running: delete the model once it is done.'); return; }
  if (!(await N.has().catch(() => false))) { say('nothing of the model is on this Mac.', 'success'); return; }
  say('deleting the model from this Mac…', 'info', true);
  const gone = await within(N.remove(), limits.remove, 'removal').then(() => true, () => false);
  N.stop();
  say(gone ? 'the model was deleted from this Mac (about 5 GB freed).' : 'the model could not be deleted. Quit Logseq and open it again, then run this once more.', gone ? 'success' : 'error', true);
}
async function give(rows, lessons, tags, lines) {
  const counts = T.tally(rows), a = counts.all;
  const text = T.report(counts, { version: G.touch.ownVersion() || '?', when: new Date().toISOString().slice(0, 10), read: lessons.length, tags: tags.length, lines });
  const words = `${a.notes} bullets. Nemotron right ${a.model.right}, wrong ${a.model.wrong}, nothing ${a.model.none}; today's way right ${a.today.right}, wrong ${a.today.wrong}, nothing ${a.today.none}.`;
  const copied = () => within(G.touch.copy(text), 10000, 'clipboard').catch(() => false);
  if (await copied()) return { words, where: 'The counts are on the clipboard: paste them to me.', status: 'success' };
  /* On the owner's Mac (0.104.1) a run stood at "counting…": the clipboard takes words only while Logseq is in front, and after a
     long run left alone it was not, so the folder window opened unseen behind another app. So the run first waits for Logseq to
     be in front again, and says so; only then is the folder window opened, and said first. */
  say(`${words} Click anywhere in Logseq to copy the counts.`, 'info', true);
  if (await G.touch.front(limits.front) && await copied()) return { words, where: 'The counts are on the clipboard: paste them to me.', status: 'success' };
  say(`${words} The clipboard could not be reached: choose a folder for the counts in the window that opens.`, 'info', true);
  const saved = await G.touch.save(`nodus-nemotron-test-${new Date().toISOString().slice(0, 10)}.md`, text, '').catch(() => null);
  return saved ? { words, where: `The clipboard could not be reached; the counts are saved in ${saved.path}`, status: 'success' } : { words, where: 'The clipboard could not be reached, and the counts were not saved.', status: 'warning' };
}
G.part({
  key: 'nemotron', title: 'Nemotron test',
  about: 'Tests Nemotron, a language model, at telling your bullets’ tags, against the way Auto-fill tells them today: run once from the command palette. It downloads the model (about 5 GB) and takes it off again after; “Tags: Delete the Nemotron model from this Mac” deletes it whenever. Counts only, copied to paste back. Nothing is written.',
  start() { G.touch.command('lk-nemotron', 'Tags: Test Nemotron on my tagged bullets and copy the counts', run); G.touch.command('lk-nemotron-delete', DELETE, remove); },
});
})();
