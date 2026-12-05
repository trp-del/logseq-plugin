/* BESIDE: the test of Auto-fill on the person's own notes. One command, "Auto-fill: Test on my own notes and copy the counts",
   in the command palette (the owner, 5 December 2026, of the figures given for the sentence reader: "are you just basing these
   numbers off a test made for it?" and then "build the test first").
   It takes the bullets that carry a tag of the person's and hold a value under one of their properties, the newest 500, and
   reads each as if its properties were still empty (ground/read.js formalising, blank): once as Auto-fill reads today, with
   the sentence reader, and once by the plainer rules alone, as up to 0.42.4. What each would have written or suggested is held
   against what the person put there (core/filltest.js). A value the plugin remembers writing itself (lk.formalise-written,
   lk.sure-written, kept on this Mac) is left out: it would only be the plugin agreeing with itself.
   Reads only: nothing is written to the graph, and no suggestion is made or kept. The report holds counts only (no words, no
   values, no names of properties, tags or pages), so nothing in it needs to be read before it is shared; it goes to the
   clipboard, or to a file where the clipboard cannot be reached. Nothing of a bullet goes to the console. */
(function () {
const G = window.PluginDoor, T = G.fillTest;
const KEY = 'filltest', MOST = 500;
let running = false;
G.part({
  key: 'filltest', title: 'Auto-fill test', about: 'Tests Auto-fill on the bullets you filled yourself: it reads each as if its properties were empty and counts how often it would have been right. Counts only, copied to paste to a language model (command palette). Nothing is written.',
  start() {
    const run = async () => {
      if (running) { G.say('Auto-fill test: it is running already.', 'info', false, KEY); return; }
      running = true;
      const began = Date.now();
      try {
        G.say('Auto-fill test: finding the bullets you filled…', 'info', true, KEY);
        const all = await G.read.filledBullets(), list = all.slice(0, MOST);
        if (!list.length) { G.say('Auto-fill test: no bullet with a tag of yours holds a property yet, so there is nothing to test.', 'info', false, KEY); return; }
        const grammar = !!(await G.grammar().catch(() => false)) && G.reader.ready();
        const wrote = [G.touch.keptParts('lk.formalise-written', 2000), G.touch.keptParts('lk.sure-written', 2000)];
        const reader = T.Tally(), plain = T.Tally(), only = { onlyA: 0, onlyB: 0 }, today = G.days.number(new Date());
        let checked = 0, unread = 0, values = 0, skipped = 0, other = 0;
        for (const [i, one] of list.entries()) {
          if (i % 10 === 0) G.say(`Auto-fill test: reading bullet ${i + 1} of ${list.length}… Nothing is written.`, 'info', true, KEY);
          try {
            const gathered = await G.formalise.gather(one.uuid, { blank: true });
            if (!gathered) { unread++; continue; }
            const { facts, ids } = gathered, real = await G.read.heldAs(facts.id, facts.props, facts.choices);
            const skip = new Set([...real.held.keys()].filter(ident => wrote.some(kept => kept.get(`${one.uuid}|${ident}`) != null)));
            const bullet = { props: facts.props, choices: facts.choices, truth: real.held, skip, text: facts.text, linked: new Set(ids.values()), page: real.page, day: facts.day,
              daysSaid: G.extract.dates(String(facts.text), facts.day || today).map(found => found.value) };
            const a = T.judge(bullet, (await G.formalise.decide(gathered)).got), b = T.judge(bullet, (await G.formalise.decide(gathered, { plain: true })).got);
            reader.add(a); plain.add(b);
            const d = T.differ(a, b); only.onlyA += d.onlyA; only.onlyB += d.onlyB;
            checked++; skipped += skip.size; other += real.other; values += real.held.size - skip.size;
          } catch (error) { unread++; console.error('Logseq Plugin: the Auto-fill test could not read a bullet; it is counted as not read', error?.name); }
        }
        const counts = reader.counts(), text = T.report({ version: (await G.touch.facts().catch(() => ({}))).version || '?', when: new Date().toISOString().slice(0, 10), found: all.length, checked, unread, values, skipped, other, grammar,
          seconds: Math.round((Date.now() - began) / 1000), modes: [{ title: 'Sentence reader', counts }, { title: 'Plain rules alone', counts: plain.counts() }], only });
        const short = `${checked} bullets, ${values} properties you filled: ${counts.all.writtenRight} would have been written right, ${counts.all.writtenWrong} wrong; ${counts.all.suggestedRight} suggested right, ${counts.all.suggestedWrong} wrong.`;
        if (await G.touch.copy(text)) { G.say(`Auto-fill test: ${short} The counts are on the clipboard; paste them to a language model.`, 'success', false, KEY); return; }
        const saved = await G.touch.save(`logseq-plugin-autofill-test-${new Date().toISOString().slice(0, 10)}.md`, text, '');
        G.say(saved ? `Auto-fill test: ${short} The clipboard could not be reached. Saved ${saved.path}` : `Auto-fill test: ${short} The clipboard could not be reached, and the counts were not saved.`, saved ? 'success' : 'warning', false, KEY);
      } catch (error) { console.error('Logseq Plugin: the Auto-fill test could not be run', error?.name); G.say('The Auto-fill test could not be run. Nothing was written.', 'error', false, KEY); }
      finally { running = false; }
    };
    G.touch.command('lk-filltest', 'Auto-fill: Test on my own notes and copy the counts', run);
  },
});
})();
