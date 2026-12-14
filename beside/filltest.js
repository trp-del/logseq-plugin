/* BESIDE: the test of Auto-fill on the person's own notes. One command, "Auto-fill: Test on my own notes and copy the counts",
   in the command palette (the owner, 5 December 2026, of the figures given for the sentence reader: "are you just basing these
   numbers off a test made for it?" and then "build the test first").
   It takes the bullets that carry a tag of the person's and hold a value under one of their properties, the newest 500, and
   reads each as if its properties were still empty (ground/read.js formalising, blank): once as Auto-fill reads today, with
   the sentence reader, and once by the plainer rules alone, as up to 0.42.4. What each would have written or suggested is held
   against what the person put there (core/filltest.js). A value the plugin remembers writing itself (lk.formalise-written,
   lk.sure-written, kept on this Mac) is left out: it would only be the plugin agreeing with itself.
   It also learns how sure to be (core/score.js, since 0.48.0): every rule proposes, each proposal is held against what the person
   put there, and the weights learned are judged as a third column on bullets they were not learned from. They are kept on this
   Mac (lk.autofill-learned, numbers only) and used by Auto-fill only where they did better than the rules alone.
   Reads only: nothing is written to the graph, and no suggestion is made or kept. The report holds counts only (no words, no
   values, no names of properties, tags or pages), so nothing in it needs to be read before it is shared; it goes to the
   clipboard, or to a file where the clipboard cannot be reached. Nothing of a bullet goes to the console. */
(function () {
const G = window.PluginDoor, T = G.fillTest;
const KEY = 'filltest', MOST = 500, HALVINGS = 10, WHOLE = 30;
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
        const blankTally = () => ({ right: 0, near: 0, wrong: 0, none: 0, twoRight: 0, twoWrong: 0 }), tagIndex = await G.read.tags();
        const tagged = { read: 0, ...blankTally(), ways: { words: blankTally(), meaning: blankTally() }, model: G.on('formaliseTags') ? G.sense.forTags().name : null };
        // values like last time (ground/likewise.js), read apart: offered where today's reading leaves the property empty
        const like = { on: G.on('formaliseLikewise'), offered: 0, right: 0, wrong: 0, unknown: 0, bullets: 0 };
        // which of two properties a value is for (ground/likewise.js which), read apart the same way
        const which = { on: G.on('formaliseWhich'), offered: 0, right: 0, wrong: 0, unknown: 0, bullets: 0 };
        const tallyApart = (into, list) => { if (list.length) into.bullets++; for (const v of list) { into.offered++; const y = T.labelOf(bulletNow, v); if (y === 1) into.right++; else if (y === 0) into.wrong++; else into.unknown++; } };
        let bulletNow = null;
        // the writing model (ground/writer.js), where picked and downloaded: slow, so only the first WHOLE bullets
        const writer = { on: G.writing.on() && G.writing.ready(await G.writing.state().catch(() => ({}))), name: G.writing.name(), offered: 0, right: 0, wrong: 0, unknown: 0, bullets: 0, read: 0 };
        const learning = [];   // each bullet's proposals and whether each is a value the person put there: in memory only, for this run
        for (const [i, one] of list.entries()) {
          if (i % 10 === 0) G.say(`Auto-fill test: reading bullet ${i + 1} of ${list.length}… Nothing is written.`, 'info', true, KEY);
          try {
            const gathered = await G.formalise.gather(one.uuid, { blank: true });
            if (!gathered) { unread++; continue; }
            const { facts, ids } = gathered, real = await G.read.heldAs(facts.id, facts.props, facts.choices);
            const skip = new Set([...real.held.keys()].filter(ident => wrote.some(kept => kept.get(`${one.uuid}|${ident}`) != null)));
            const bullet = { props: facts.props, choices: facts.choices, truth: real.held, skip, text: facts.text, linked: new Set(ids.values()), page: real.page, day: facts.day,
              daysSaid: G.extract.dates(String(facts.text), facts.day || today).map(found => found.value) };
            const asToday = await G.formalise.decide(gathered, { today: true, candidates: true });
            if (asToday.cands) learning.push({ bullet, cands: asToday.cands, labels: asToday.cands.map(v => T.labelOf(bullet, v)) });
            bulletNow = bullet;
            const chosen = which.on ? (await G.formalise.which(gathered, asToday.got, { wait: true })).filter(v => !skip.has(v.ident)) : [];
            tallyApart(which, chosen);
            if (writer.on && writer.read < WHOLE) { writer.read++; G.say(`Auto-fill test: the writing model reads bullet ${writer.read} of ${Math.min(WHOLE, list.length)}… Nothing is written.`, 'info', true, KEY); tallyApart(writer, (await G.formalise.whole(gathered, [...asToday.got, ...chosen])).filter(v => !skip.has(v.ident))); }
            if (like.on) tallyApart(like, (await G.formalise.likewise(gathered, [...asToday.got, ...chosen], { wait: true })).filter(v => !skip.has(v.ident)));
            const a = T.judge(bullet, asToday.got), b = T.judge(bullet, (await G.formalise.decide(gathered, { plain: true })).got);
            reader.add(a); plain.add(b);
            const d = T.differ(a, b); only.onlyA += d.onlyA; only.onlyB += d.onlyB;
            // The tag it would suggest, read as if it had none (write/formalise.js guess): its own, one above or under it, another, or none.
            const guessed = await G.formalise.guess(one.uuid, { untagged: true }).catch(() => null);
            if (guessed?.own.length) {
              tagged.read++;
              const up = id => G.tags.above(id, tagIndex);
              const count = (into, tag) => { if (tag == null) into.none++; else if (guessed.own.includes(tag)) into.right++; else if (guessed.own.some(own => up(own).has(tag) || up(tag).has(own))) into.near++; else into.wrong++; };
              count(tagged, guessed.tag); count(tagged.ways.words, guessed.words); count(tagged.ways.meaning, guessed.meaning);   // as offered, and each way alone
              // two offered side by side (by meaning, where no one tag was sure enough): its own among them, or not
              const pair = (into, two) => { if (!two) return; into.none--; if (two.some(tag => guessed.own.includes(tag))) into.twoRight++; else into.twoWrong++; };
              pair(tagged, guessed.two); pair(tagged.ways.meaning, guessed.meaningTwo);
            }
            checked++; skipped += skip.size; other += real.other; values += real.held.size - skip.size;
          } catch (error) { unread++; console.error('Logseq Plugin: the Auto-fill test could not read a bullet; it is counted as not read', error?.name); }
        }
        /* What a scorer learns from these bullets (core/score.js), judged on each half by what the other half taught. Kept on this
           Mac, and used by Auto-fill from now on, only where it offered more right values than the rules alone without writing
           more wrong ones; otherwise what was kept before is let go, so Auto-fill goes back to the rules alone. */
        const S = G.score, mode = T.Tally();
        let learned = null;
        if (learning.some(one => one.labels.some(y => y != null))) {
          const { model, held, scored } = S.learn(learning);
          // kept to learn from again with what is done with the bullets left from now on (write/formalise.js relearn): numbers and the values proposed, on this Mac only
          G.touch.kept(G.formalise.TESTED).set(learning.map(b => ({ cands: S.pack(b.cands), labels: b.labels })));
          for (const { b, model: half } of held) mode.add(T.judge(b.bullet, S.choose(half, b.cands, b.bullet.props)));
          const m = mode.counts().all, t = reader.counts().all, right = c => c.writtenRight + c.suggestedRight;
          const used = right(m) > right(t) && m.writtenWrong <= t.writtenWrong || right(m) === right(t) && m.writtenWrong + m.suggestedWrong < t.writtenWrong + t.suggestedWrong && m.writtenWrong <= t.writtenWrong;
          G.touch.kept(G.formalise.LEARNED).set({ ...model, used, at: Date.now() });
          // how often each kind of neighbour held the value the person put there (core/context.js): counts only
          const near = Object.fromEntries(S.RELATIONS.map(r => [r, { n: 0, right: 0 }]));
          for (const b of learning) b.cands.forEach((c, i) => { if (b.labels[i] == null) return; for (const r of Object.keys(c.f?.rel || {})) if (near[r]) { near[r].n++; near[r].right += b.labels[i]; } });
          learned = { title: 'Learned', used, rows: model.rows, write: model.write, offer: model.offer, bands: S.bands(scored), near, parts: partsOf(S, learning) };
        }
        const counts = reader.counts(), text = T.report({ version: (await G.touch.facts().catch(() => ({}))).version || '?', when: new Date().toISOString().slice(0, 10), found: all.length, checked, unread, values, skipped, other, grammar,
          seconds: Math.round((Date.now() - began) / 1000), modes: [{ title: 'Sentence reader', counts }, { title: 'Plain rules alone', counts: plain.counts() }, ...(learned ? [{ title: 'Learned', counts: mode.counts() }] : [])], only, learned, tagged, like, which, writer });
        const short = `${checked} bullets, ${values} properties you filled: ${counts.all.writtenRight} would have been written right, ${counts.all.writtenWrong} wrong; ${counts.all.suggestedRight} suggested right, ${counts.all.suggestedWrong} wrong.${learned ? learned.used ? ' Auto-fill now uses what it learned from them.' : ' What it learned did no better, so Auto-fill keeps its rules.' : ''}`;
        if (await G.touch.copy(text)) { G.say(`Auto-fill test: ${short} The counts are on the clipboard; paste them to a language model.`, 'success', false, KEY); return; }
        const saved = await G.touch.save(`logseq-plugin-autofill-test-${new Date().toISOString().slice(0, 10)}.md`, text, '');
        G.say(saved ? `Auto-fill test: ${short} The clipboard could not be reached. Saved ${saved.path}` : `Auto-fill test: ${short} The clipboard could not be reached, and the counts were not saved.`, saved ? 'success' : 'warning', false, KEY);
      } catch (error) { console.error('Logseq Plugin: the Auto-fill test could not be run', error?.name); G.say('The Auto-fill test could not be run. Nothing was written.', 'error', false, KEY); }
      finally { running = false; }
    };
    /* What each reading adds (core/score.js without): the scorer learned again with one reading left out, on ten halvings of the
       bullets (the same ten for each), each half judged by what the other taught, as the column Learned. Counts only. */
    const partsOf = (S, learning) => {
      G.say('Auto-fill test: weighing what each way of reading adds… Nothing is written.', 'info', true, KEY);
      const splits = S.halvings(learning.length, HALVINGS);
      const run = set => splits.map(split => {
        const tally = T.Tally();
        for (const { b, model } of S.learn(set, { split, heldOnly: true }).held) tally.add(T.judge(b.bullet, S.choose(model, b.cands, b.bullet.props)));
        const c = tally.counts().all;
        return { right: c.writtenRight + c.suggestedRight, writtenWrong: c.writtenWrong, suggestedWrong: c.suggestedWrong };
      });
      const all = run(learning);
      return { halvings: splits.length, all, without: Object.fromEntries(Object.keys(S.PARTS).map(part => [part, run(S.without(learning, part))])) };
    };
    G.touch.command('lk-filltest', 'Auto-fill: Test on my own notes and copy the counts', run);
    // the writing models timed on this Mac (beside/writerbench.js): its command stands here so it adds no switch of its own
    G.touch.command('lk-writerbench', 'Auto-fill: Time the writing models on this Mac and copy the results', () => G.writerBench());
  },
});
})();
