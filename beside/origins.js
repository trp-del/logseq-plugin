/* BESIDE: where the values the person filled came from, counted on their own notes, once. One command, "Auto-fill: Count where my
   filled values came from and copy the counts" (the owner, 16 December 2026, from the report "Math for filling notes without
   LLMs": an origin audit, to know which way of filling can help most; released to be run once and taken out again, as the
   comparison of ways of filling was in 0.89.0 and 0.90.0).
   It takes the newest 3,000 bullets that carry a tag of the person's (ground/read.js originNotes) and puts every value they hold
   in the properties their tags give them in the first step that holds (core/origins.js).
   Reads only: nothing is written to the graph, nothing is kept, nothing is suggested. The report holds counts only (no words, no
   names of tags, properties or pages: they are "tag 1", "property 3"); it goes to the clipboard, or to a file where the clipboard
   cannot be reached. */
(function () {
const G = window.PluginDoor, KEY = 'origins', MOST = 3000;
let running = false;
G.part({
  key: 'origins', title: 'Origin count', about: 'Counts where the values you filled came from: the bullet\'s words, a page it links, its parent, a bullet beside it, the day, a value used before, or nowhere. Counts only, copied for you to paste back. Nothing is written.',
  start() {
    const run = async () => {
      if (running) { G.say('Origin count: it is running already.', 'info', false, KEY); return; }
      running = true;
      const began = Date.now();
      try {
        G.say('Origin count: reading your tagged bullets… Nothing is written.', 'info', true, KEY);
        const counts = G.origins.origins(await G.read.originNotes(MOST)), n = counts.all.values;
        if (!n) { G.say('Origin count: none of your tagged bullets holds a value. Nothing was written.', 'info', false, KEY); return; }
        const text = G.origins.report(counts, { title: 'Where my filled values came from', lines: [
          `Plugin ${G.touch.ownVersion() || '?'}, ${new Date().toISOString().slice(0, 10)}, in ${Math.round((Date.now() - began) / 100) / 10} seconds. The newest ${MOST} tagged bullets at most.`] });
        const short = `${n} values on ${counts.bullets} tagged bullets.`;
        if (await G.touch.copy(text)) { G.say(`Origin count: ${short} The counts are on the clipboard, ready to paste.`, 'success', false, KEY); return; }
        const saved = await G.touch.save(`nodus-origins-${new Date().toISOString().slice(0, 10)}.md`, text, '');
        G.say(saved ? `Origin count: ${short} The clipboard could not be reached. Saved ${saved.path}` : `Origin count: ${short} The clipboard could not be reached, and the counts were not saved.`, saved ? 'success' : 'warning', false, KEY);
      } catch (error) { console.error('Logseq Plugin: the origin count could not be run', error?.name); G.say('The origin count could not be run. Nothing was written.', 'error', false, KEY); }
      finally { running = false; }
    };
    G.touch.command('lk-origins', 'Auto-fill: Count where my filled values came from and copy the counts', run);
  },
});
})();
