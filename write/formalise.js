/* WRITING: formalising a bullet, from its plain words (core/extract.js decides; the owner, 2 December 2026: "formalizes the bullet
   into a unit for databases").
   As a bullet is left (choice C, the owner: "if I see a mistake I can go back"): what its words say plainly (an amount with $, a
   day, a labelled number, a node's exact name, a clear yes or no, a choice named) is written into its empty properties, and a
   faint "filled 3" after its words fades. What is less sure (a name read with a slip, a value from last time, an amount without
   $, a value read by meaning: core/meaning.js) is not written: it waits after the bullet's words as a temporary suggestion, dashed, faint and with a ?, kept on this Mac
   and not in the graph, until a press fills it, its × leaves it, or 30 days pass. Off until "Auto-fill: fill as I leave a
   bullet" is switched on.
   Each suggestion is a press the keys reach too (the owner, 3 December 2026: "don't change behavior of Tab"): Tab and Shift-Tab
   come to it in the window's own order where no bullet is selected (where one is, Tab stays Logseq's, which indents it);
   Enter or Space fills it, Delete or Backspace leaves it, Left and Right go along the bullet's suggestions, Escape goes back
   to the bullet, selected. After a fill or a leave the keys stay on the next suggestion of that bullet.
   The command "Auto-fill this bullet" lists all of it in a menu under the bullet's line (above it where the window has no
   room below), each line filling one; filling from it waits on "Fill properties from the menu".
   Safe by these rules: only empty properties, read again right before each write; only a bullet whose words were changed, and
   never while it is being written in; once per bullet and property (a value taken away is not written again, as Sure values,
   kept in lk.formalise-written); nothing where the words changed since they were read. Each value is a step of Logseq's Undo.
   Values show on the screen and never go to the console. */
(function () {
const G = window.PluginDoor;
const HISTORY = ['checkbox', 'node'];   // history never offers an amount
const DAYS30 = 30 * 86400000;
async function proposals(uuid) {
  const facts = await G.read.formalising(uuid);
  if (!facts) return null;
  /* A name the words link is read as that name (since 0.34.0): with "Names become links" a name written plainly is a link by
     the time the bullet is read, and a node linked by hand says as much as one named. Only the nodes a property may take
     (facts.names) are read so; the words as the graph keeps them stay in facts.kept, for the check before a write. */
  facts.kept = facts.text;
  const linked = [...new Set([...String(facts.text).matchAll(/\[\[([0-9a-f-]{36})\]\]/gi)].map(found => found[1].toLowerCase()))];
  if (linked.length && facts.names.length) {
    const ids = new Map((await Promise.all(linked.map(async one => [one, (await G.read.node(one))?.id]))).filter(([, id]) => id)), byId = new Map(facts.names.map(n => [n.id, n.name]));
    facts.text = String(facts.text).replace(/\[\[([0-9a-f-]{36})\]\]/gi, (whole, one) => byId.get(ids.get(one.toLowerCase())) || whole);
  }
  const today = G.days.number(new Date());
  let got = G.extract.extract({ ...facts, today });
  const named = got.find(v => v.how === 'name');
  if (named) {
    const open = facts.props.filter(p => !facts.held.has(p.ident) && (HISTORY.includes(p.type) || facts.choices.has(p.ident)) && !got.some(v => v.ident === p.ident)).map(p => p.ident);
    const last = open.length ? await G.read.lastLike(facts.id, facts.tags, named.ident, named.value, open) : new Map();
    if (last.size) got = G.extract.extract({ ...facts, today, last });
  }
  // A mail address is a node of the graph: offered only where one by that name is there (none is made here).
  const mail = v => facts.names.find(n => n.name.toLowerCase() === String(v.value).toLowerCase());
  got = got.filter(v => v.how !== 'email' || mail(v)).map(v => v.how === 'email' ? { ...v, value: mail(v).id } : v);
  // How each is written, decided once, so a waiting suggestion can be written later without reading the schema again.
  got = got.map(v => { const p = prop(facts, v.ident); return { ...v, title: p.title, kind: p.type === 'date' ? 'day' : p.type === 'node' || facts.choices.has(v.ident) ? 'ref' : p.type === 'number' ? 'number' : 'text' }; });
  return { facts, got };
}
const prop = (facts, ident) => facts.props.find(p => p.ident === ident) || { ident, title: ident, type: 'default' };
const shown = v => v.how === 'money' ? (Number.isInteger(v.value) ? String(v.value) : v.value.toFixed(2)) : v.label;
/* A bullet with none of the person's tags has no properties to fill. Where its words read like one tag's nodes (core/extract.js
   kind: the nodes it links and the amount it names fit that tag's properties, and no other tag's as well), the tag is offered
   after its words as a suggestion, dashed and with a ?, as a less sure value is. Pressed, the bullet gets the tag and its
   properties are filled from the same words. Never put on by itself. */
async function guess(uuid) {
  const at = await G.read.node(uuid), text = at ? await G.read.typed(uuid) : null;
  if (!at || text == null || String(text).trim().length < 6) return null;
  const [tagIndex, known, pairs] = await Promise.all([G.read.tags(), G.read.schema(), G.read.tagPairs()]);
  if (pairs.some(([tag, node]) => node === at.id && tagIndex.has(tag))) return null;
  const uuids = [...new Set([...String(text).matchAll(/\[\[([0-9a-f-]{36})\]\]/gi)].map(found => found[1].toLowerCase()))];
  const ids = (await Promise.all(uuids.map(async one => (await G.read.node(one))?.id))).filter(Boolean);
  const linked = ids.map(id => ({ id, tags: pairs.filter(([, node]) => node === id).map(([tag]) => tag) }));
  // What the notes written before say too: the words of the bullets of each tag, and the tags of the bullets that link the same nodes.
  const [{ seen, plain }, linkedBy] = await Promise.all([G.read.kindSeen().catch(() => ({ seen: null, plain: [] })), G.read.linkedBy(ids, at.id).catch(() => new Map())]);
  const found = G.extract.kind({ text, linked, tagIndex, props: known.props, byTag: known.byTag, seen, plain, linkedBy }), tag = found && tagIndex.get(found.tag);
  return tag ? { ident: '#tag', value: String(tag.uuid), label: tag.title, how: 'kind', title: 'Tag', kind: 'tag', ...(found.words.length ? { rests: found.words } : {}) } : null;
}
const from = (facts, v) => v.how === 'habit' ? `held there ${v.times === 1 ? 'once' : `${v.times} times`} before` : v.how === 'last' ? 'last time' : v.how === 'meaning' ? `by meaning: “${(v.rests || []).join(' ')}”` : v.spelled ? `spelled “${v.spelled}”` : `“${facts.text.slice(v.at, v.end)}”`;
function said({ facts, got }) {
  if (!got.length) return 'Auto-fill: nothing in these words fills an empty property. Nothing was written.';
  return `Auto-fill (preview, nothing written):\n${got.map(v => `${v.title}: ${shown(v)}  (from ${from(facts, v)})`).join('\n')}`;
}
// One value written, as its property takes it; answers the steps of Undo it made (0: it was left, filled meanwhile).
async function one(uuid, v) {
  if (v.kind === 'tag') { await G.write.tag(uuid, v.value); return 1; }
  if ((await G.read.under(uuid, v.ident)).held.length) return 0;
  if (v.kind === 'day') return G.write.setDay(uuid, v.ident, v.value);
  if (v.kind === 'ref') { await G.write.setNode(uuid, v.ident, v.value); return 1; }
  await G.write.setText(uuid, v.ident, v.kind === 'number' ? Number(v.value) : v.value);
  return 1;
}
async function fill(uuid, facts, chosen) {
  if (!G.on('formaliseFill')) { G.say('Auto-fill: filling is off, so nothing was written. Switch on “Fill properties from the menu” in Preferences.', 'warning'); return 0; }
  if ((await G.read.typed(uuid)) !== (facts.kept ?? facts.text)) { G.say('Auto-fill: the bullet’s words changed since they were read. Nothing was written; run it again.', 'warning'); return 0; }
  let steps = 0, left = 0;
  const writes = (async () => { for (const v of chosen) { const made = await one(uuid, v); if (made) { steps += made; console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}) on bullet ${uuid}; it was empty`); } else left++; } return steps; })();
  try { await G.undo.after(uuid, writes); }
  catch (error) { console.error('Logseq Plugin: formalise could not write a value', error?.message); G.say(`Auto-fill: a value was refused. ${steps ? 'What was written stays; Undo takes it back.' : 'Nothing was written.'}`, 'warning'); return steps; }
  const n = chosen.length - left;
  G.say(`Auto-fill: ${n} ${n === 1 ? 'property' : 'properties'} filled${left ? `; ${left} left as they were, filled meanwhile` : ''}. Undo takes ${n === 1 ? 'it' : 'them'} back.`);
  return steps;
}
const CSS = `
.lk-pending { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-left: 6px; vertical-align: baseline; font-size: var(--lk-small); line-height: 18px; user-select: none; }
.lk-pend { display: inline-flex; align-items: center; gap: 4px; height: 20px; box-sizing: border-box; padding: 0 6px; border: 1px dashed var(--lk-line); border-radius: var(--lk-corner); color: var(--lk-off); cursor: pointer; white-space: nowrap; }
.lk-pend:is(:hover, :focus-visible) { color: var(--lk-quiet); background: var(--lk-wash); outline: none; }   /* the keys' place takes the wash, never a ring, as every press of the plugin's */
.lk-pend-name { font-family: var(--lk-prop-face); }
.lk-pend-x { opacity: 0; transition: opacity var(--lk-fade-show); padding: 0 2px; }
.lk-pend:is(:hover, :focus-visible) .lk-pend-x { opacity: 1; }
.lk-filled { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-left: 6px; color: var(--lk-off); font-size: var(--lk-small); line-height: 18px; user-select: none; transition: opacity 1.6s ease; }
.lk-fill { display: inline-flex; align-items: center; gap: 4px; height: 20px; box-sizing: border-box; padding: 0 6px; border: 1px solid var(--lk-hair); border-radius: var(--lk-corner); white-space: nowrap; }
.lk-fill-hid { font-style: italic; opacity: .8; }
.lk-fill .lk-pend-x { opacity: .55; cursor: pointer; }
.lk-fill .lk-pend-x:hover { opacity: 1; color: var(--lk-quiet); }
.lk-filled.lk-gone { opacity: 0; }`;
G.part({
  key: 'formalise', title: 'Auto-fill properties', about: 'Fills a bullet\'s empty properties from its plain words (an amount, a day, a name). The command lists them; filling as you leave a bullet is a setting of its own.',
  settings: [
    { key: 'formaliseAutoOn', type: 'boolean', default: true, title: 'Fill properties as I leave a bullet', description: 'On unless switched off (since 0.34.0). As you leave a bullet you wrote in, what its words say plainly is written into its empty properties (Cmd-Z takes each back), and what is less sure waits after its words as a temporary suggestion: a press fills it, its × leaves it. What was filled is said after the bullet for a quarter of a minute, a hidden property’s value too, each with a × that takes it back. Suggestions are kept on this Mac, not in the graph, for 30 days.' },
    { key: 'formaliseFillOn', type: 'boolean', default: false, title: 'Fill properties from the menu', description: 'Off unless switched on. With it on, a line of the Auto-fill menu fills that empty property of the bullet, and the last line fills them all.' }],
  start(base) {
    const written = G.touch.keptParts('lk.formalise-written', 2000), waiting = G.touch.keptParts('lk.formalise-pending', 500), left = G.touch.keptParts('lk.formalise-dismissed', 2000), filled = new Map(), busy = new Set(), taking = new Set(), drawn = new Set();   // drawn: bullets that show suggestions, so they are taken away once none wait
    let stopped = false;
    base.onStop(() => { stopped = true; for (const el of G.host().querySelectorAll('.lk-pending, .lk-filled')) el.remove(); });
    base.style('formalise', CSS);
    const live = () => { const now = Date.now(), out = new Map(); for (const uuid of waiting.keys()) { const one = waiting.get(uuid); if (!one || now - one.at > DAYS30 || !one.items?.length) waiting.drop(uuid); else out.set(uuid, one); } return out; };
    let pending = live();
    const save = (uuid, items) => { if (items.length) waiting.set(uuid, { at: pending.get(uuid)?.at || Date.now(), items }); else waiting.drop(uuid); pending = live(); draw(); };
    async function accept(uuid, i) {
      const items = [...(pending.get(uuid)?.items || [])], v = items[i];
      if (!v) return;
      items.splice(i, 1); save(uuid, items);
      taking.add(`${uuid}|${v.ident}`);   // a bullet left meanwhile does not offer it again while it is written
      try {
        const made = await G.undo.after(uuid, one(uuid, v));
        if (made) { written.set(`${uuid}|${v.ident}`, true); console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}, confirmed) on bullet ${uuid}`); }
        if (made && v.kind === 'tag') { G.read.forget(); await onLeft(uuid); return; }   // tagged: its properties are filled from the same words
        else G.say(`Auto-fill: ${v.title} was filled meanwhile, so it was left as it is.`);
      } catch (error) { console.error('Logseq Plugin: formalise could not write a value', error?.message); G.say('Auto-fill: the value was refused. Nothing was written.', 'warning'); }
      finally { taking.delete(`${uuid}|${v.ident}`); }
    }
    function leave(uuid, i) {
      const items = [...(pending.get(uuid)?.items || [])], v = items[i];
      if (!v) return;
      left.set(`${uuid}|${v.ident}|${v.value}`, true);
      items.splice(i, 1); save(uuid, items);
    }
    let keysOn = null;   // { uuid, i }: the suggestion the keys go back to once the bullet's suggestions are drawn again
    function chips(uuid, items) {
      const doc = G.host(), el = doc.createElement('span');
      el.className = 'lk-pending'; el.dataset.key = JSON.stringify(items);
      const why = v => `Not written yet${v.how === 'kind' ? (v.rests?.length ? `: your earlier ${v.label} notes say “${v.rests.join('”, “')}” too` : ': its words fit this tag’s properties') : v.how === 'habit' ? `: held there ${v.times === 1 ? 'once' : `${v.times} times`} before` : v.how === 'last' ? ': from last time' : v.how === 'meaning' ? `: read by meaning from “${(v.rests || []).join(' ')}”` : v.spelled ? `: spelled “${v.spelled}”` : ''}`;
      el.innerHTML = items.map((v, i) => `<span class="lk-pend" data-i="${i}" tabindex="0" role="button" aria-label="${G.esc(`${v.title}: ${shown(v)}? ${why(v)}. Enter fills it, Delete leaves it.`)}" title="${G.esc(why(v))}. Click or Enter to fill it; × or Delete to leave it."><span class="lk-pend-name">${G.esc(v.title)}</span><span>${G.esc(shown(v))}?</span><span class="lk-pend-x" data-x="${i}" aria-hidden="true">×</span></span>`).join('');
      const stop = event => { event.preventDefault(); event.stopPropagation(); };
      for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) el.addEventListener(type, stop, true);   // Logseq's own press would open the bullet (and a press gives no focus, so no wash stays)
      el.addEventListener('click', event => { stop(event); const x = event.target.closest('[data-x]'), chip = event.target.closest('[data-i]'); if (x) leave(uuid, Number(x.dataset.x)); else if (chip) accept(uuid, Number(chip.dataset.i)); }, true);
      el.addEventListener('keydown', event => {
        const chip = event.target.closest?.('[data-i]');
        if (!chip || event.key === 'Tab' || event.metaKey || event.ctrlKey || event.altKey) return;   // Tab and Shift-Tab go on as the window takes them
        const i = Number(chip.dataset.i), all = [...el.querySelectorAll('[data-i]')];
        if (event.key === 'Enter' || event.key === ' ') { keysOn = { uuid, i }; accept(uuid, i); }
        else if (event.key === 'Delete' || event.key === 'Backspace') { keysOn = { uuid, i }; leave(uuid, i); }
        else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') all[i + (event.key === 'ArrowRight' ? 1 : -1)]?.focus();
        else if (event.key === 'Escape') { chip.blur(); G.touch.editor.select(uuid); }
        else return;
        stop(event);   // the key was the suggestion's: Logseq's own ears do not hear it
      }, true);
      return el;
    }
    function draw() {
      if (stopped) return;
      for (const spot of G.touch.bulletSpots([...pending.keys(), ...filled.keys(), ...drawn])) {
        const items = pending.get(spot.uuid)?.items || [];
        if (!items.length) { spot.at?.remove(); drawn.delete(spot.uuid); }
        else if (spot.at?.dataset.key !== JSON.stringify(items)) {
          spot.at?.remove(); const el = chips(spot.uuid, items); spot.put(el); drawn.add(spot.uuid);
          if (keysOn?.uuid === spot.uuid) { const all = el.querySelectorAll('[data-i]'); all[Math.min(keysOn.i, all.length - 1)]?.focus({ preventScroll: true }); keysOn = null; }
        }
        if (!items.length && keysOn?.uuid === spot.uuid) keysOn = null;
        /* What was just filled, said after the bullet's words: each property with its value, so a value Logseq hides on the
           bullet (a property hidden by default) is seen too (the owner, 4 December 2026: "I have not seen it occur once"). It
           stays a quarter of a minute, drawn again where Logseq draws the bullet anew; a × takes that one value back. */
        const told = filled.get(spot.uuid);
        if (told && Date.now() > told.until) { filled.delete(spot.uuid); spot.note?.remove(); }
        else if (told && !told.items.length) { filled.delete(spot.uuid); spot.note?.remove(); }
        else if (told && spot.note?.dataset.key !== told.key) {
          spot.note?.remove();
          const note = G.host().createElement('span'); note.className = 'lk-filled'; note.dataset.key = told.key;
          note.innerHTML = '<span>filled</span>' + told.items.map((v, i) => `<span class="lk-fill" title="${G.esc(`Filled from your words${v.hidden ? '. This property is hidden on the bullet' : ''}. × takes it back.`)}"><span class="lk-pend-name">${G.esc(v.title)}</span><span>${G.esc(v.shown)}</span>${v.hidden ? '<span class="lk-fill-hid">hidden</span>' : ''}<span class="lk-pend-x" data-x="${i}" role="button" aria-label="${G.esc(`Take ${v.title} back`)}">×</span></span>`).join('');
          const stop = event => { event.preventDefault(); event.stopPropagation(); };
          for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) note.addEventListener(type, stop, true);
          note.addEventListener('click', event => { stop(event); const x = event.target.closest('[data-x]'); if (x) back(spot.uuid, told.items[Number(x.dataset.x)]); }, true);
          if (Date.now() > told.until - 1600) note.classList.add('lk-gone');
          spot.put(note);
        }
      }
    }
    // One filled value taken back from its ×: the property is emptied, and it is not filled again from these words.
    async function back(uuid, v) {
      const told = filled.get(uuid); if (!told || !v) return;
      told.items = told.items.filter(one => one !== v); told.key = JSON.stringify(told.items.map(one => one.ident)); draw();
      try { await G.undo.after(uuid, Promise.resolve(G.write.clear(uuid, v.ident)).then(() => 1)); }
      catch (error) { console.error('Logseq Plugin: formalise could not take a value back', error?.message); G.say(`Auto-fill: ${v.title} could not be taken back.`, 'warning'); }
    }
    const TOLD = 15000;
    const tell = (uuid, items) => { filled.set(uuid, { items, key: JSON.stringify(items.map(one => one.ident)), until: Date.now() + TOLD }); setTimeout(draw, TOLD - 1500); setTimeout(draw, TOLD + 200); };
    base.onStop(G.touch.watch(draw));
    const onLeft = async uuid => {
      if (!G.on('formaliseAuto') || busy.has(uuid)) return;
      busy.add(uuid);
      try {
        await new Promise(r => setTimeout(r, 500));   // Sure values first, from the links
        if ((await G.touch.writingIn()) === uuid) return;   // gone back in: read again when it is next left
        // Read again where the words changed while they were read (a name made a link meanwhile, write/link.js): three times at most.
        let found = null;
        for (let tries = 0; tries < 3; tries++) {
          found = await proposals(uuid);
          if (!found) {   // no tag of the person's: the tag its words read like is offered, where one stands alone
            let tag = await guess(uuid).catch(() => null);
            if (!tag) { await new Promise(r => setTimeout(r, 900)); if ((await G.touch.writingIn()) === uuid) return; tag = await guess(uuid).catch(() => null); }   // a name made a link meanwhile (write/link.js)
            save(uuid, tag && !left.get(`${uuid}|${tag.ident}|${tag.value}`) && !taking.has(`${uuid}|${tag.ident}`) ? [tag] : []); return;
          }
          if ((await G.touch.writingIn()) === uuid) return;
          if ((await G.read.typed(uuid)) === found.facts.kept) break;
          found = null; await new Promise(r => setTimeout(r, 700));
        }
        if (!found) return;
        const { facts, got } = found, put = [];
        let n = 0;
        for (const v of got.filter(v => v.auto && !written.get(`${uuid}|${v.ident}`))) {
          const made = await G.undo.after(uuid, one(uuid, v));
          if (made) { n++; put.push({ ident: v.ident, title: v.title, shown: shown(v), hidden: !!prop(facts, v.ident).hidden }); written.set(`${uuid}|${v.ident}`, true); console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}) on leaving bullet ${uuid}; it was empty`); }
        }
        const done = new Set(got.filter(v => v.auto).map(v => v.ident));
        const wait = got.filter(v => !v.auto && !done.has(v.ident) && !written.get(`${uuid}|${v.ident}`) && !left.get(`${uuid}|${v.ident}|${v.value}`))
          .map(({ ident, value, label, how, spelled, rests, title, kind, times }) => ({ ident, value, label, how, title, kind, ...(spelled ? { spelled } : {}), ...(rests ? { rests } : {}), ...(times ? { times } : {}) }));
        const still = [];   // a property filled meanwhile (by a press, or by hand) waits no more
        for (const v of wait) if (!taking.has(`${uuid}|${v.ident}`) && !(await G.read.under(uuid, v.ident)).held.length) still.push(v);
        if (n) tell(uuid, put);
        save(uuid, still);
      } catch (error) { console.error('Logseq Plugin: formalise could not read or fill the bullet just left', error?.message); }
      finally { busy.delete(uuid); }
    };
    base.onStop(G.touch.left(onLeft));
    G.touch.command('lk-formalise', 'Auto-fill this bullet’s properties', async () => {
      const [uuid] = G.touch.actingBlocks();
      if (!uuid) { G.say('Auto-fill: write in a bullet or select one first.', 'warning'); return; }
      let found;
      try { found = await proposals(uuid); }
      catch (error) { console.error('Logseq Plugin: formalise could not read the bullet', error?.message); G.say('Auto-fill: the bullet could not be read. Nothing was written.', 'warning'); return; }
      if (!found) { G.say('Auto-fill: this bullet has no tag of yours, so there are no properties to fill.'); return; }
      if (!found.got.length) { G.say(said(found)); return; }
      const on = G.on('formaliseFill'), { facts, got } = found;
      const items = [{ group: on ? 'Auto-fill: nothing is written until you choose' : 'Auto-fill (filling is off in settings): a preview' },
        ...got.map(v => ({ word: `${v.title}: ${shown(v)}`, value: from(facts, v), take: () => fill(uuid, facts, [v]) }))];
      if (got.length > 1) items.push({ gap: true }, { word: `Fill all ${got.length}`, take: () => fill(uuid, facts, got) });
      // Under the bullet's line, never over it; where the bullet is not on screen, near the window's top as before
      const doc = G.host(), win = doc.defaultView, keys = doc.activeElement || doc.body, box = G.touch.bulletBox(uuid);
      G.menu(box ? { box, from: keys } : { x: Math.round(win.innerWidth / 2 - 180), y: 96, from: keys }, items);
    });
    G.formalise.pending = () => Object.fromEntries(pending);
  },
});
G.formalise = { proposals, said, fill };
})();
