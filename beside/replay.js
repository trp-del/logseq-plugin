/* BESIDE: three ideas for filling a bullet's properties, replayed on the person's own notes, once. One command, "Auto-fill: Test
   three ideas for filling on my notes and copy the counts" (the owner, 16 December 2026: "Yes, test them"; released to be run
   once and taken out again, as the origin count was in 0.93.0 and 0.95.0). It takes the newest 3,000 bullets that carry a tag of
   the person's (ground/read.js replayNotes) and answers each from the ones made before it (core/replay.js).
   Reads only: nothing is written to the graph, nothing is kept, nothing is suggested. The report holds counts only (no words, no
   names of tags, properties or pages); it goes to the clipboard, or to a file where the clipboard cannot be reached. */
(function () {
const G = window.PluginDoor, KEY = 'replay', MOST = 3000;
let running = false;
G.part({
  key: 'replay', title: 'Replay of three ideas', about: 'Goes through your tagged bullets in the order you wrote them and counts how often three ideas would have filled their properties rightly: reading the words, copying from around the bullet, telling first whether a property is filled. Counts only, copied for you to paste back. Nothing is written.',
  start() {
    const run = async () => {
      if (running) { G.say('Replay: it is running already.', 'info', false, KEY); return; }
      running = true;
      const began = Date.now();
      try {
        G.say('Replay: reading your tagged bullets… Nothing is written.', 'info', true, KEY);
        const { notes, names } = await G.read.replayNotes(MOST), pause = () => new Promise(done => setTimeout(done, 0));
        const counts = G.replay.tally(await G.replay.replay(notes, names, { pause })), n = counts.sizes.all;
        if (!n) { G.say('Replay: none of your tagged bullets holds a value. Nothing was written.', 'info', false, KEY); return; }
        const text = G.replay.report(counts, { title: 'Three ideas for filling, replayed on my notes', lines: [
          `Plugin ${G.touch.ownVersion() || '?'}, ${new Date().toISOString().slice(0, 10)}, in ${Math.round((Date.now() - began) / 100) / 10} seconds. Tagged bullets: ${notes.length} (the newest ${MOST} at most).`] });
        const short = `${n} filled properties on ${notes.length} tagged bullets.`;
        if (await G.touch.copy(text)) { G.say(`Replay: ${short} The counts are on the clipboard, ready to paste.`, 'success', false, KEY); return; }
        const saved = await G.touch.save(`nodus-replay-${new Date().toISOString().slice(0, 10)}.md`, text, '');
        G.say(saved ? `Replay: ${short} The clipboard could not be reached. Saved ${saved.path}` : `Replay: ${short} The clipboard could not be reached, and the counts were not saved.`, saved ? 'success' : 'warning', false, KEY);
      } catch (error) { console.error('Logseq Plugin: the replay could not be run', error?.name); G.say('The replay could not be run. Nothing was written.', 'error', false, KEY); }
      finally { running = false; }
    };
    G.touch.command('lk-replay', 'Auto-fill: Test three ideas for filling on my notes and copy the counts', run);
  },
});
})();
