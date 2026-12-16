/* BESIDE: the ways of telling a bullet's tag, compared on the person's own notes. One command, "Tags: Compare the ways of telling
   a bullet's tag on my notes and copy the counts" (the owner, 16 December 2026: "create a set of different approaches and
   statistical methods to associate meaning with tags, then test them over a large sample size, then we will compare results").
   It takes the newest 3,000 bullets that carry a tag of the person's (ground/read.js tagWayNotes), hides each one's tag in turn,
   and asks every way in core/tagways.js which tag it is, each having learned from the other four fifths of the bullets. Tags
   with fewer than five such bullets are left out (there is too little to learn them from), with their bullets.
   Reads only: nothing is written to the graph, nothing is kept, nothing is suggested. The report holds counts and the ways' plain
   names only (no words, no names of tags or pages); it goes to the clipboard, or to a file where the clipboard cannot be reached.
   It runs in pieces, giving Logseq the screen between them, so the window stays usable while it works. */
(function () {
const G = window.PluginDoor, W = G.tagWays;
const KEY = 'tagways', MOST = 3000, LEAST = 5;
let running = false;
G.part({
  key: 'tagways', title: 'Tag ways test', about: 'Compares ways of telling a bullet\'s tag on your own tagged bullets: each bullet\'s tag is hidden in turn and every way guesses it. Counts only, copied to paste to a language model (command palette). Nothing is written.',
  start() {
    const run = async () => {
      if (running) { G.say('Tag ways test: it is running already.', 'info', false, KEY); return; }
      running = true;
      const began = Date.now();
      try {
        G.say('Tag ways test: reading your tagged bullets… Nothing is written.', 'info', true, KEY);
        const [all, tagIndex, known, seen] = await Promise.all([G.read.tagWayNotes(MOST), G.read.tags(), G.read.schema(), G.read.kindSeen().catch(() => ({ plain: [] }))]);
        // Each bullet is learned under one of its tags: the one most bullets have, among those no other of its tags stands under.
        const count = new Map(); for (const n of all) for (const t of n.tags) count.set(t, (count.get(t) || 0) + 1);
        const above = id => G.tags.above(id, tagIndex);
        const notes = [];
        for (const n of all) {
          const kept = n.tags.filter(t => (count.get(t) || 0) >= LEAST);
          if (!kept.length) continue;
          const lowest = kept.filter(t => !kept.some(o => o !== t && above(o).has(t)));
          const tag = lowest.sort((a, b) => count.get(b) - count.get(a))[0];
          notes.push({ ...n, tag, tags: kept, up: n.up.filter(t => (count.get(t) || 0) >= LEAST) });
        }
        const inPlay = [...new Set(notes.map(n => n.tag))];
        if (inPlay.length < 2) { G.say(`Tag ways test: it needs two tags with ${LEAST} bullets or more each, and found ${inPlay.length}. Nothing was written.`, 'info', false, KEY); return; }
        const tags = inPlay.map(id => ({ key: id, title: tagIndex.get(id)?.title || '', parents: tagIndex.get(id)?.parents || [] }));
        const facts = { byTag: known.byTag, props: known.props, plain: seen.plain || [] };
        const pause = () => new Promise(done => setTimeout(done, 0));
        const results = await W.bench(notes, { tags, facts, pause, progress: (f, folds) => G.say(`Tag ways test: part ${f + 1} of ${folds}, ${notes.length} bullets… Nothing is written.`, 'info', true, KEY) });
        const index = tags.map(t => t.key), near = (a, b) => above(index[a]).has(index[b]) || above(index[b]).has(index[a]);
        const counts = W.tally(results, [...W.WAYS.map(w => w.key), W.ALL_TOGETHER.key], { near });
        const left = all.length - notes.length, linked = notes.filter(n => n.links.length).length, under = notes.filter(n => n.up.length).length, several = notes.filter(n => n.tags.length > 1).length;
        const text = W.report(counts, { title: 'Ways of telling a bullet’s tag, on my notes', version: G.touch.ownVersion() || '?', when: new Date().toISOString().slice(0, 10),
          seconds: Math.round((Date.now() - began) / 1000), tags: tags.length,
          lines: [`Tagged bullets read: ${all.length} (the newest ${MOST} at most); left out with tags of fewer than ${LEAST}: ${left}.`, `Of those tested: ${linked} link a page, ${under} stand under a tagged bullet, ${several} carry two tags or more (either counts as right).`] });
        const best = counts[W.ALL_TOGETHER.key].all, short = `${notes.length} bullets, ${tags.length} tags: all ways together put ${Math.round(100 * best.right / best.notes)}% right first.`;
        if (await G.touch.copy(text)) { G.say(`Tag ways test: ${short} The counts are on the clipboard; paste them to a language model.`, 'success', false, KEY); return; }
        const saved = await G.touch.save(`nodus-tag-ways-${new Date().toISOString().slice(0, 10)}.md`, text, '');
        G.say(saved ? `Tag ways test: ${short} The clipboard could not be reached. Saved ${saved.path}` : `Tag ways test: ${short} The clipboard could not be reached, and the counts were not saved.`, saved ? 'success' : 'warning', false, KEY);
      } catch (error) { console.error('Logseq Plugin: the tag ways test could not be run', error?.name); G.say('The tag ways test could not be run. Nothing was written.', 'error', false, KEY); }
      finally { running = false; }
    };
    G.touch.command('lk-tagways', 'Tags: Compare the ways of telling a bullet’s tag on my notes and copy the counts', run);
  },
});
})();
