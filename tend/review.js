/* TENDING: the ontology reviewed by a model that follows the person's own rules (the owner, 4 December 2026: "an agent ... to
   review my ontology. it has to be primed to think exactly how the system should be").
   The rules are a page of the graph, "Ontology rules", written the first time with a draft for the person to make their own:
   the model is told to measure by that page alone and to bring nothing of its own. What it is sent is the structure only (the
   tags' outline with counts, the properties, their kinds and which tags give them): never a word of a bullet or a page; the
   page shows the exact words sent to whoever asks. Who reads it is the person's choice in Preferences: a model run on this
   computer by Ollama (nothing leaves the computer), or Claude with the person's own API key.
   The answer is a list of findings: what is off, and why by the rules. A simple mending (a tag moved, a name changed, a
   property put on a tag or taken off) is a button; nothing in the graph changes unless it is pressed, each press has its
   Undo on the line and its line in Ontology's History. Two things that are one are only told: merging is Ontology's, where it
   is looked at first. Nothing is asked of any model until Review is pressed, so the part is on from the start: it is a page and a command, no more. */
(function () {
const G = window.PluginDoor, R = G.review;
const RULES = 'Ontology rules', KEY = 'lk.review';
G.part({
  key: 'review', title: 'Ontology review', about: 'A model reads the structure of your tags and properties against the rules you wrote on the page “Ontology rules”, and lists what breaks them, each with a button that mends it. Only names and counts are sent, never your notes. Nothing is sent until you press Review.',
  settings: [
    { key: 'reviewWith', type: 'string', default: 'ollama', choices: [['ollama', 'Ollama, on this Mac'], ['claude', 'Claude']], title: 'Reviewed by', description: 'On this computer nothing leaves it. With Claude, the structure and your rules page are sent to Anthropic.' },
    { key: 'reviewOllamaModel', type: 'string', default: 'qwen3.6:27b', title: 'Local model', description: 'The name of a model you have pulled in Ollama. A larger one follows your rules more closely.' },
    { key: 'reviewOllamaUrl', type: 'string', default: 'http://localhost:11434', title: 'Ollama’s address', description: 'Where Ollama answers on this computer.' },
    { key: 'reviewClaudeKey', type: 'string', default: '', secret: true, title: 'Claude API key', description: 'From console.anthropic.com. Kept in this plugin’s settings on this computer and sent only to Anthropic.' },
    { key: 'reviewClaudeModel', type: 'string', default: 'claude-opus-5-5', title: 'Claude model', description: 'Which Claude reads it.' },
  ],
  start(base) {
    base.style('review', `
.lk-review { max-width: 46rem; margin: 0 auto; padding: 24px 16px 64px; }
.lk-review-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 0 0 6px; }
.lk-review-name { font-size: var(--lk-words-size); font-weight: 600; margin-right: auto; }
.lk-review-note { color: var(--lk-off); font-size: var(--lk-small); margin: 0 0 16px; line-height: 1.5; }
.lk-review-item { padding: 12px 0; border-top: 1px solid var(--lk-hair); transition: opacity .2s ease; }
.lk-review-item.lk-done > .lk-review-title, .lk-review-item.lk-done > .lk-review-why { opacity: .5; }
.lk-review-title { font-weight: 600; }
.lk-review-why { color: var(--lk-quiet); margin: 3px 0 8px; line-height: 1.5; }
.lk-review-acts { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: var(--lk-line-size); }
.lk-review-said { color: var(--lk-off); }
.lk-review-sent { white-space: pre-wrap; font-family: var(--lk-mono, ui-monospace, monospace); font-size: var(--lk-small); background: var(--lk-wash); border-radius: var(--lk-corner-round); padding: 12px 14px; margin: 0 0 16px; max-height: 24rem; overflow: auto; }
.lk-review-busy { display: flex; align-items: center; gap: 10px; color: var(--lk-quiet); padding: 18px 0; }
.lk-review-busy::before { content: ''; width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--lk-hair); border-top-color: var(--lk-text); animation: lk-review-turn .8s linear infinite; }
@keyframes lk-review-turn { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .lk-review-busy::before { animation: none; } }`);
    const fail = error => { console.error('Logseq Plugin: the ontology review', error); G.say(error?.plain ? error.message : `The review could not go on: ${error?.message || error}`, 'warning'); };
    const plain = words => Object.assign(new Error(words), { plain: true });
    const who = () => G.setting('reviewWith') === 'claude' ? 'claude' : 'ollama';
    const whoSays = () => who() === 'claude' ? `Claude (${G.setting('reviewClaudeModel') || 'claude-opus-5-5'})` : `${G.setting('reviewOllamaModel') || 'qwen3.6:27b'}, on this computer`;

    // What is known of the graph for a review: read once for the words sent and for checking the answer against.
    const facts = async () => {
      G.read.forget();
      const [tags, schema, pairs, holding] = await Promise.all([G.read.tags(), G.read.schema(), G.read.tagPairs(), G.read.holding()]);
      const filled = new Map(); for (const [ident, ids] of holding) filled.set(ident, new Set(ids).size);
      return { tags, props: schema.props, byTag: schema.byTag, counts: G.tags.counts(tags, pairs), filled };
    };
    /* The rules page: found by its name, made with the draft where there is none. Its bullets are the rules, as they stand. */
    const rulesPage = async make => {
      const found = (await G.read.pageNames()).find(page => page.title.toLowerCase() === RULES.toLowerCase());
      if (found || !make) return found?.uuid || '';
      const tags = await G.read.tags(), tops = [...tags.values()].filter(tag => !(tag.parents || []).some(id => tags.has(id))).map(tag => tag.title).sort();
      const uuid = await G.write.newPage(RULES);
      // A rules page that was deleted lies in Logseq's Recycle under its name, and Logseq answers with that one: it is brought back, with the rules it held.
      G.read.forget();
      if (!(await G.read.pageNames()).some(page => String(page.uuid).toLowerCase() === String(uuid).toLowerCase())) { await G.write.restore(uuid); G.read.forget(); }
      if (!(await G.read.outline(uuid, true)).some(row => String(row.words || '').trim())) {
        for (const [line, under] of R.draft(tops)) {
          const at = await G.write.addBullet(uuid, line, { page: true });
          for (const one of under) await G.write.addBullet(at, one, { under: true });
        }
      }
      G.read.forget();
      return uuid;
    };
    const rules = async () => { const uuid = await rulesPage(true); return R.rulesText(await G.read.outline(uuid, true)); };

    const ask = async (rulesText, text) => {
      if (who() === 'claude') {
        const key = String(G.setting('reviewClaudeKey') || '').trim(), model = String(G.setting('reviewClaudeModel') || '').trim() || 'claude-opus-5-5';
        if (!key) throw plain('Claude needs your API key: put it in Preferences, under Tags and properties.');
        let body;
        try { body = await G.touch.send('https://api.anthropic.com/v1/messages', { headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2026-10-21' }, data: R.claude(model, rulesText, text) }); }
        catch (error) { throw plain('Claude could not be reached. Is this computer online?'); }
        return R.claudeRead(body);
      }
      const url = (String(G.setting('reviewOllamaUrl') || '').trim() || 'http://localhost:11434').replace(/\/+$/, ''), model = String(G.setting('reviewOllamaModel') || '').trim() || 'qwen3.6:27b';
      let body;
      try { body = await G.touch.send(url + '/api/chat', { headers: { 'content-type': 'application/json' }, data: R.ollama(model, rulesText, text) }); }
      catch (error) { throw plain(`Ollama did not answer at ${url}. Is it running?`); }
      const got = R.ollamaRead(body, model);
      return got.error && !/^\s*\{/.test(String(body)) ? { error: `Ollama did not answer at ${url}. Is it running?` } : got;
    };

    /* The last review of each graph is kept on this computer, so the page opens on it: the findings, when, and by whom. */
    const keeper = () => G.touch.kept(KEY, {});
    const last = async () => { const all = keeper().get() || {}; return all[await G.read.graph().catch(() => '')] || null; };
    const keep = async record => { const all = keeper().get() || {}; all[await G.read.graph().catch(() => '')] = record; keeper().set(all); };

    /* A fix written. Answers the way back; the same change is told to Ontology's History with the same way back. */
    const mend = async fix => {
      const now = await facts(), tag = fix.tagId != null ? now.tags.get(fix.tagId) : null, prop = fix.propIdent ? now.props.get(fix.propIdent) : null;
      const gone = plain('It is no longer as it was when reviewed. Review again.');
      if (fix.kind === 'move') {
        const under = fix.underId != null ? now.tags.get(fix.underId) : null;
        if (!tag || (fix.underId != null && !under)) throw gone;
        const was = (tag.parents || []).map(id => now.tags.get(id)?.uuid).filter(Boolean);
        await G.write.moveTag(tag.uuid, under?.uuid || '', was);
        G.tending?.did(under ? [['', 'Moved '], ['tag', tag.title], ['', ' under '], ['tag', under.title], ['', ', from the review']] : [['', 'Moved '], ['tag', tag.title], ['', ' to the top, from the review']], { puts: [{ tag: tag.uuid, was, now: under ? [under.uuid] : [] }] });
        return async () => { const [first, ...more] = was; await G.write.moveTag(tag.uuid, first || '', under ? [under.uuid] : []); for (const other of more) await G.write.moveTag(tag.uuid, other, []); };
      }
      if (fix.kind === 'rename') {
        const thing = fix.what === 'tag' ? tag : prop;
        if (!thing || thing.title !== fix.name) throw gone;
        await G.write.rename(thing.uuid, fix.to);
        G.tending?.did([['', 'Renamed '], [fix.what === 'tag' ? 'tag' : 'prop', fix.name], ['', ' to '], [fix.what === 'tag' ? 'tag' : 'prop', fix.to], ['', ', from the review']], { puts: [{ rename: thing.uuid, was: fix.name, now: fix.to }] });
        return () => G.write.rename(thing.uuid, fix.name);
      }
      if (fix.kind === 'give' || fix.kind === 'take') {
        if (!tag || !prop) throw gone;
        const on = fix.kind === 'give', node = await G.read.node(prop.uuid), had = await G.read.gives(tag.uuid);
        if (!node || had.includes(node.id) === on) throw gone;
        await G.write.tagProperties(tag.uuid, on ? [...had, node.id] : had.filter(id => id !== node.id));
        G.tending?.did(on ? [['', 'Put '], ['prop', prop.title], ['', ' on '], ['tag', tag.title], ['', ', from the review']] : [['', 'Took '], ['prop', prop.title], ['', ' off '], ['tag', tag.title], ['', ', from the review']], { puts: [{ gives: tag.uuid, prop: node.id, on }] });
        return async () => { const at = await G.read.gives(tag.uuid); await G.write.tagProperties(tag.uuid, on ? at.filter(id => id !== node.id) : [...at.filter(id => id !== node.id), node.id]); };
      }
      throw gone;
    };

    let busy = false, shown = null, sent = false;   // shown: the review on the page; sent: whether the words sent are laid open
    const backs = new Map();   // finding's number -> the way back of its fix, for this sitting
    const draw = async el => {
      if (!shown) shown = await last();
      const list = shown?.findings || [], open = list.filter(one => !one.done && !one.left);
      const when = shown ? new Date(shown.when).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
      const head = busy ? 'Reading your ontology…' : !shown ? 'Not reviewed yet' : !list.length ? 'Nothing breaks your rules' : `${open.length} of ${list.length} ${list.length === 1 ? 'finding' : 'findings'} open`;
      const item = (one, i) => {
        const fix = one.fix, acts = one.done
          ? `<span class="lk-review-said">Done: ${G.esc(fix.says)}</span>${backs.has(i) ? `<button type="button" class="lk-btn lk-low" data-do="undo" data-i="${i}">Undo</button>` : ''}`
          : one.left ? `<span class="lk-review-said">Left as it is</span><button type="button" class="lk-btn lk-low" data-do="unleave" data-i="${i}">Bring back</button>`
          : `${fix && fix.kind !== 'merge' ? `<button type="button" class="lk-btn" data-do="fix" data-i="${i}">${G.esc(fix.says)}</button>` : fix ? `<span class="lk-review-said">${G.esc(fix.says)}: in Ontology, tick both and press Merge…</span><button type="button" class="lk-btn lk-low" data-do="ontology">Open Ontology</button>` : ''}<button type="button" class="lk-btn lk-low" data-do="leave" data-i="${i}">Leave it</button>`;
        return `<div class="lk-review-item${one.done || one.left ? ' lk-done' : ''}" data-i="${i}"><div class="lk-review-title">${G.esc(one.title)}</div><div class="lk-review-why">${G.esc(one.why)}</div><div class="lk-review-acts">${acts}</div></div>`;
      };
      el.innerHTML = `<div class="lk-review"><div class="lk-review-top"><span class="lk-review-name">${G.esc(head)}</span>
        <button type="button" class="lk-btn lk-low" data-do="rules">Rules page</button><button type="button" class="lk-btn lk-low" data-do="sent">${sent ? 'Hide what is sent' : 'What is sent'}</button><button type="button" class="lk-accent" data-do="review"${busy ? ' disabled' : ''}>${shown ? 'Review again' : 'Review'}</button></div>
        <div class="lk-review-note">${busy ? '' : `Read by ${G.esc(whoSays())}, by the rules on your page “${RULES}” and nothing else. Only the names of tags and properties and their counts are sent, never your notes.${shown ? ` Last reviewed ${G.esc(when)} by ${G.esc(shown.by || '')}.` : ''}`}</div>
        ${sent ? `<div class="lk-review-sent">${G.esc(sent)}</div>` : ''}
        ${busy ? `<div class="lk-review-busy">${G.esc(whoSays())} is reading the structure. This can take a minute or two.</div>` : list.map(item).join('')}</div>`;
    };
    const page = G.touch.page('lk-review', 'Ontology review', el => {
      const again = () => draw(el).catch(fail);
      const press = async event => {
        const at = event.target.closest('[data-do]'); if (!at || busy) return;
        const what = at.dataset.do, i = Number(at.dataset.i), one = shown?.findings?.[i];
        if (what === 'rules') return G.touch.open(await rulesPage(true), event.shiftKey);
        if (what === 'ontology') return void G.touch.commands().find(cmd => cmd.name === 'lk-ontology')?.run();
        if (what === 'sent') { sent = sent ? false : `${R.system(await rules())}\n\n${R.structure(await facts())}`; return again(); }
        if (what === 'review') {
          busy = true; await again();
          try {
            const now = await facts(), got = await ask(await rules(), R.structure(now));
            if (got.error) throw plain(got.error);
            const findings = R.read(got.text, now);
            if (!findings) throw plain('The model’s answer was not a list of findings. Try again, or try a larger model.');
            backs.clear(); shown = { when: Date.now(), by: whoSays(), findings }; await keep(shown);
          } finally { busy = false; await again(); }
          return;
        }
        if (!one) return;
        if (what === 'leave' || what === 'unleave') { one.left = what === 'leave'; await keep(shown); return again(); }
        if (what === 'fix') {
          at.disabled = true;
          try { backs.set(i, await mend(one.fix)); one.done = true; await keep(shown); G.read.forget(); }
          catch (error) { if (!error?.plain) { G.write.refused('The change could not be made', error); return again(); } throw error; }
          finally { await again(); }
          return;
        }
        if (what === 'undo' && backs.has(i)) {
          at.disabled = true;
          try { await backs.get(i)(); backs.delete(i); one.done = false; await keep(shown); G.read.forget(); }
          finally { await again(); }
        }
      };
      const onPress = event => { press(event).catch(fail); };
      el.addEventListener('click', onPress);
      again();
      return () => el.removeEventListener('click', onPress);
    });
    base.onStop(() => page.off?.());
    G.touch.command('lk-review', 'Ontology review: check your tags and properties against your rules', page.open);
    G.touch.command('lk-review-rules', 'Ontology review: open the rules page', () => rulesPage(true).then(uuid => G.touch.open(uuid)).catch(fail));
  },
});
})();
