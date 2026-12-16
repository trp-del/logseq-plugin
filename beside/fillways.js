/* BESIDE: the ways of filling a bullet's properties, compared on the person's own notes, once. One command, "Auto-fill: Compare
   the ways of filling properties on my notes and copy the counts" (the owner, 16 December 2026: "create proposals that don't use
   LLM", then "Compare all seprately first to see, then, if needed, we can combine them to complement each other"; released to be
   run once and taken out again, as the comparison of ways of telling a tag was in 0.83.0 and 0.84.0).
   It takes the newest 3,000 bullets that carry a tag of the person's (ground/read.js fillWayNotes), and for each property its tags
   give it, asks every way in core/fillways.js what the bullet holds there, each having learned from the other bullets. Tags with
   fewer than five such bullets are left out, with their bullets.
   Reads only: nothing is written to the graph, nothing is kept, nothing is suggested. The report holds counts and the ways' plain
   names only (no words, no names of tags, properties or pages); it goes to the clipboard, or to a file where the clipboard cannot
   be reached. It works in pieces, giving Logseq the screen between them, so the window stays usable. */
(function () {
const G = window.PluginDoor, F = G.fillWays;
const KEY = 'fillways', MOST = 3000, LEAST = 5;
let running = false;
G.part({
  key: 'fillways', title: 'Fill ways test', about: 'Compares six ways of filling a bullet\'s properties on your own tagged bullets, none of them a language model: each bullet\'s values are hidden in turn and every way guesses them. Counts only, copied to paste to a language model. Nothing is written.',
  start() {
    const run = async () => {
      if (running) { G.say('Fill ways test: it is running already.', 'info', false, KEY); return; }
      running = true;
      const began = Date.now();
      try {
        G.say('Fill ways test: reading your tagged bullets… Nothing is written.', 'info', true, KEY);
        const all = await G.read.fillWayNotes(MOST);
        // Each bullet is counted under one of its tags: the one most bullets have.
        const count = new Map(); for (const n of all) for (const t of n.tags) count.set(t, (count.get(t) || 0) + 1);
        const notes = all.map((n, i) => ({ ...n, tag: [...n.tags].sort((a, b) => count.get(b) - count.get(a))[0], at: all.length - i })).filter(n => count.get(n.tag) >= LEAST).sort((a, b) => a.at - b.at);
        const tags = new Set(notes.map(n => n.tag)), values = notes.reduce((k, n) => k + Object.keys(n.held).length, 0);
        if (!values) { G.say(`Fill ways test: none of your tags with ${LEAST} bullets or more has a bullet holding a value. Nothing was written.`, 'info', false, KEY); return; }
        const pause = () => new Promise(done => setTimeout(done, 0));
        const rows = await F.bench(notes, { pause, progress: (k, n) => G.say(`Fill ways test: way ${k + 1} of ${n}, ${notes.length} bullets… Nothing is written.`, 'info', true, KEY) });
        const counts = F.tally(rows, F.WAYS.map(w => w.key)), props = new Set(rows.map(r => `${r.prop}`)).size;
        const text = F.report(counts, { title: 'Ways of filling a bullet’s properties, on my notes', lines: [
          `Plugin ${G.touch.ownVersion() || '?'}, ${new Date().toISOString().slice(0, 10)}, in ${Math.round((Date.now() - began) / 1000)} seconds.`,
          `Tagged bullets read: ${all.length} (the newest ${MOST} at most); tested: ${notes.length}, under ${tags.size} tags of ${LEAST} bullets or more, with ${props} properties between them.`] });
        const best = Math.max(...F.WAYS.map(w => counts[w.key].all.right)), short = `${notes.length} bullets: the best way put ${Math.round(100 * best / counts[F.WAYS[0].key].all.values)}% of values right.`;
        if (await G.touch.copy(text)) { G.say(`Fill ways test: ${short} The counts are on the clipboard; paste them to a language model.`, 'success', false, KEY); return; }
        const saved = await G.touch.save(`nodus-fill-ways-${new Date().toISOString().slice(0, 10)}.md`, text, '');
        G.say(saved ? `Fill ways test: ${short} The clipboard could not be reached. Saved ${saved.path}` : `Fill ways test: ${short} The clipboard could not be reached, and the counts were not saved.`, saved ? 'success' : 'warning', false, KEY);
      } catch (error) { console.error('Logseq Plugin: the fill ways test could not be run', error?.name); G.say('The fill ways test could not be run. Nothing was written.', 'error', false, KEY); }
      finally { running = false; }
    };
    G.touch.command('lk-fillways', 'Auto-fill: Compare the ways of filling properties on my notes and copy the counts', run);
  },
});
})();
