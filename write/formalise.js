/* WRITING: formalising a bullet, from its plain words (core/extract.js decides; the owner, 2 December 2026: "formalizes the bullet
   into a unit for databases"). The pages, the sums and the days in the words are read by the sentence reader (core/reader.js,
   since 0.43.0), which knows the part each plays; how a value is written, and when, is as before.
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
   While a bullet is written in, what leaving it would give stands on a line under its words (since 0.62.0; start(), "While a
   bullet is written in"): Option-Return takes it all, and the keys stay in the words.
   The command "Auto-fill this bullet" lists all of it in a menu under the bullet's line (above it where the window has no
   room below), each line filling one; filling from it waits on "Fill from the menu".
   Safe by these rules: only empty properties, read again right before each write; only a bullet whose words were changed, and
   never while it is being written in; once per bullet and property (a value taken away is not written again, as Sure values,
   kept in lk.formalise-written); nothing where the words changed since they were read. Each value is a step of Logseq's Undo.
   Values show on the screen and never go to the console. */
(function () {
const G = window.PluginDoor;
const HISTORY = ['checkbox', 'node'];   // history never offers an amount
const DAYS30 = 30 * 86400000;
// Reading a bullet is two steps: gather (what the graph says of it) and decide (what its words say for its properties).
async function gather(uuid) {
  const facts = await G.read.formalising(uuid);
  if (!facts) return null;
  /* A name the words link is read as that name (since 0.34.0): with "Names become links" a name written plainly is a link by
     the time the bullet is read, and a node linked by hand says as much as one named. Only the nodes a property may take
     (facts.names) are read so; the words as the graph keeps them stay in facts.kept, for the check before a write. */
  facts.kept = facts.text;
  const linked = G.words.linked(facts.text);
  const ids = linked.length ? new Map((await Promise.all(linked.map(async one => [String(one).toLowerCase(), (await G.read.node(one))?.id]))).filter(([, id]) => id)) : new Map();
  return { facts, ids };
}
// The words as the plainer rules read them (as up to 0.42.4): a link read as the name it links, written plainly.
function plainly(facts, ids) {
  const out = { ...facts, rulesOnly: true };
  if (ids.size && facts.names.length) {
    const byId = new Map(facts.names.map(n => [n.id, n.name]));
    out.text = String(facts.text).replace(/\[\[([0-9a-f-]{36})\]\]/gi, (whole, one) => byId.get(ids.get(one.toLowerCase())) || whole);
  }
  return out;
}
/* as.record: what was proposed is kept on this Mac, to learn from what the person does with the bullet (a bullet left, or
   Auto-fill's menu). */
async function decide(gathered, as = {}) {
  /* The sentence reader (core/reader.js) reads a link as the page it is, and the part the words give it. Its grammar library
     is loaded here, the first time a bullet is read. Without it a linked name is read as that name written plainly, as before. */
  const ids = gathered.ids, reader = (await G.grammar().catch(() => false)) && G.reader.ready();
  const facts = reader ? { ...gathered.facts, links: ids } : plainly(gathered.facts, ids);
  const today = G.days.number(new Date());
  let got = G.extract.extract({ ...facts, today }), last = new Map();
  const named = got.find(v => v.how === 'name');
  if (named) {
    const open = facts.props.filter(p => !facts.held.has(p.ident) && (HISTORY.includes(p.type) || facts.choices.has(p.ident)) && !got.some(v => v.ident === p.ident)).map(p => p.ident);
    last = open.length ? await G.read.lastLike(facts.id, facts.tags, named.ident, named.value, open) : new Map();
    if (last.size) got = G.extract.extract({ ...facts, today, last });
  }
  /* Every rule proposes, the notes around the bullet too (core/context.js), and what was learned from the person's notes
     (core/score.js: learned again from what the person does with what Auto-fill gives) chooses, where it did better than the
     rules alone. */
  let cands = null;
  const model = learned();
  if (model || as.record) {
    const more = { ...(last.size ? { last } : {}) }, open = facts.props.filter(p => !facts.held.has(p.ident));
    const proposed = G.extract.extract({ ...facts, today, ...more, propose: true });
    const plain = reader ? plainly(gathered.facts, ids) : null;
    const ctx = open.length ? await G.read.context(facts.id, open, facts.choices, [...ids.values()]).catch(error => { console.error('Logseq Plugin: the notes around a bullet could not be read', error?.message); return null; }) : null;
    const grammar = open.length && reader ? await grammarOf(gathered.facts, ids).catch(error => { console.error('Auto-fill grammar failed', error?.message); return null; }) : null;
    const near = ctx ? G.context.propose({ props: open, near: ctx.near, page: ctx.page, agree: ctx.agree, tagIndex: facts.tagIndex }) : [];
    cands = G.score.candidates(proposed, got, facts.props, facts.choices, { near, ...(plain ? { plain: G.extract.extract({ ...plain, today, ...more, propose: true }), plainToday: G.extract.extract({ ...plain, today, ...more }) } : {}) });
    if (grammar?.frame) for (const c of cands) c.g = G.frames.weigh(c.atIn === 'reader' ? { ...c, at: grammar.toPlain(c.at), end: grammar.toPlain(c.end, true) } : c, grammar.frame, grammar.stats);
    if (as.record) seen(gathered.facts.uuid, cands, open);
  }
  if (model) got = G.score.choose(model, cands, facts.props);
  // A mail address is a node of the graph: offered only where one by that name is there (none is made here).
  const mail = v => facts.names.find(n => n.name.toLowerCase() === String(v.value).toLowerCase());
  got = got.filter(v => v.how !== 'email' || mail(v)).map(v => v.how === 'email' ? { ...v, value: mail(v).id } : v);
  // How each is written, decided once, so a waiting suggestion can be written later without reading the schema again.
  got = got.map(v => { const p = prop(facts, v.ident); return { ...v, title: p.title, kind: p.type === 'date' ? 'day' : p.type === 'node' || facts.choices.has(v.ident) ? 'ref' : p.type === 'number' ? 'number' : 'text' }; });
  return { facts, got };
}
const parsed = new Map();
const frameOf = (text, lex) => {
  const key = String(text ?? '').slice(0, 600);
  if (!parsed.has(key)) { if (parsed.size >= 4000) parsed.delete(parsed.keys().next().value); parsed.set(key, G.frames.parse(key, window.nlp, lex)); }
  return parsed.get(key);
};
async function grammarOf(facts, ids) {
  const lex = await G.grammar.frames();
  if (!lex) return null;
  const { text, toPlain } = onPlain(facts, ids);
  const pool = (await G.read.notesOf(facts.tags, facts.props, facts.choices)).filter(n => n.id !== facts.id);
  const stats = G.frames.learn(pool.map(n => ({ frame: frameOf(n.text, lex), held: n.held, tags: n.tags, text: n.text })));
  return { frame: frameOf(text, lex), stats, toPlain };
}

// The words with each link written as the name it links, and where a place in the words as kept falls in them.
function onPlain(facts, ids) {
  const byId = new Map(facts.names.map(n => [n.id, n.name])), moves = [];
  let shift = 0;
  const text = String(facts.text).replace(/\[\[([0-9a-f-]{36})\]\]/gi, (whole, one, at) => {
    const name = byId.get(ids.get(one.toLowerCase())) ?? whole;
    moves.push({ at, end: at + whole.length, to: at + shift, toEnd: at + shift + name.length });
    shift += name.length - whole.length;
    return name;
  });
  const toPlain = (i, isEnd = false) => {
    if (i == null) return i;
    let by = 0;
    for (const m of moves) {
      if (i <= m.at) break;
      if (i < m.end) return isEnd ? m.toEnd : m.to;
      by = m.toEnd - m.end;
    }
    return i + by;
  };
  return { text, toPlain };
}
/* The scorer's weights, learned on this Mac (numbers only); used only where they did better than the rules alone. TESTED: the
   bullets the Auto-fill test kept to learn from, up to 0.80.0 (the test was taken out in 0.81.0, the owner, 16 December 2026:
   "Cut 1, 2, 5, 10, 13"); still learned from where a Mac holds them. */
const LEARNED = 'lk.autofill-local-learned', SEEN = 'lk.autofill-local-seen', PRESSES = 'lk.autofill-presses', TESTED = 'lk.autofill-local-tested';
function learned() { const m = G.touch.kept(LEARNED).get(); return m && m.v === 4 && m.used && Array.isArray(m.w) && m.w.length === G.score.NAMES.length ? m : null; }
/* What was proposed for a bullet, kept on this Mac (its last 300 bullets), to be held later against what the person put there.
   A property no longer open (filled since, by a press or by hand) keeps what was proposed for it before. */
const valueKey = value => typeof value === 'object' ? JSON.stringify(value) : String(value);
function seen(uuid, cands, open) {
  const keep = G.touch.keptParts(SEEN, 300), before = keep.get(uuid), now = new Set(open.map(p => p.ident));
  const kept = (before?.cands || []).filter(c => !now.has(c.ident));
  const props = [...new Map([...(before?.props || []), ...open.map(p => ({ ident: p.ident, type: p.type }))].map(p => [p.ident, p])).values()];
  keep.set(uuid, { at: Date.now(), props, cands: [...kept, ...G.score.pack(cands)] });
}
// What the person did with a value given (1: took it; 0: left it, or took back one written unasked, which weighs 2).
function pressed(uuid, v, y, weight = 1) {
  if (!v || v.ident === '#tag') return;
  G.touch.keptParts(PRESSES, 2000).set(`${uuid}|${v.ident}|${valueKey(v.value)}`, { y, w: weight, at: Date.now() });
  if (++presses >= 10) { presses = 0; soon(); }
}
let presses = 0, timer = null, relearning = false;
const soon = (ms = 5000) => { clearTimeout(timer); timer = setTimeout(() => relearn().catch(error => console.error('Logseq Plugin: Auto-fill could not learn again', error?.message)), ms); };
/* Learning again, from the bullets left since (and those the Auto-fill test kept, where there are): each value proposed then
   is held against what the bullet holds now (core/score.js labelOf) and what the person pressed. A value the plugin wrote and
   nobody touched counts, weighing half: it may be only unseen. Kept, and used, only where it does better than the rules alone. */
async function relearn() {
  if (relearning) return;
  relearning = true;
  try {
    const S = G.score, bullets = (G.touch.kept(TESTED).get() || []).map(b => ({ cands: S.unpack(b.cands), labels: b.labels }));
    const keep = G.touch.keptParts(SEEN, 300), press = G.touch.keptParts(PRESSES, 2000), wrote = G.touch.keptParts('lk.formalise-written', 2000), picks = await G.read.choices();
    for (const uuid of keep.keys()) {
      const one = keep.get(uuid), at = one && await G.read.node(uuid);
      if (!at || !one.cands?.length) continue;
      const real = await G.read.heldAs(at.id, one.props, picks), bullet = { props: one.props, choices: picks, truth: real.held, skip: new Set() };
      const labels = [], weights = [];
      for (const c of one.cands) {
        const p = press.get(`${uuid}|${c.ident}|${valueKey(c.value)}`), y = G.score.labelOf(bullet, c);
        labels.push(p && p.y === 0 ? 0 : y ?? (p ? p.y : null));
        weights.push(p ? p.w || 1 : y === 1 && wrote.get(`${uuid}|${c.ident}`) ? .5 : 1);
      }
      bullets.push({ cands: S.unpack(one.cands), labels, weights });
    }
    const got = S.relearn(bullets);
    if (got) G.touch.kept(LEARNED).set({ ...got.model, at: Date.now() });
  } finally { relearning = false; }
}
async function proposals(uuid) { const gathered = await gather(uuid); return gathered && decide(gathered, { record: true }); }
const prop = (facts, ident) => facts.props.find(p => p.ident === ident) || { ident, title: ident, type: 'default' };
const shown = v => v.how === 'money' ? (Number.isInteger(v.value) ? String(v.value) : v.value.toFixed(2)) : v.label;
/* The tag a bullet's words read like, learned from the person's own tagged bullets (core/tagweights.js, "Learned weights": on
   the owner's notes it named the right tag first for 74 in 100 and was sure enough of 59 in 100 keeping to 9 right in 10, where
   the rules below did 27 and 12; the owner, 16 December 2026: "yes build it"). Learned in the background, in pieces so the
   screen stays free: a little after Auto-fill starts, then again when asked once ten minutes have passed, and only where which
   bullets hold which tags has changed. A tag with fewer than five bullets is not learned. Until it is learned, or where the
   graph has too few tagged bullets to learn from, no tag is offered. */
const TW = G.tagWeights, AGAIN = 600000, MOST_LESSONS = 3000;
const taught = { model: null, sign: '', at: 0, busy: null, graph: 0 };   // graph: counts the graphs opened, so a lesson begun in one is not kept in another
function teach(now = false) {
  if (taught.busy) return taught.busy;
  if (!now && Date.now() - taught.at < AGAIN) return Promise.resolve(taught.model);
  const graph = taught.graph, busy = (async () => {
    try {
      const got = await G.read.tagLessons(MOST_LESSONS, taught.sign), model = got.notes ? await TW.build(got.notes, { pause: () => new Promise(done => setTimeout(done, 0)) }) : taught.model;
      if (graph === taught.graph) Object.assign(taught, { model, sign: got.sign });
    } catch (error) { console.error('Logseq Plugin: Auto-fill could not learn the tags from your bullets', error?.message); }
    finally { if (graph === taught.graph) taught.at = Date.now(); if (taught.busy === busy) taught.busy = null; }
    return taught.model;
  })();
  taught.busy = busy;
  return busy;
}
/* A bullet with none of the person's tags has no properties to fill. The tag its words read like is offered after its words as
   a suggestion, dashed, as a less sure value is, where the learned weights are sure enough of it to be right 9 times in 10;
   pressed, the bullet gets the tag and its properties are filled from the same words. A tag is only offered, never written
   unasked. The rules that told the tag before 0.87.0 (the tag's name in the words, linked nodes fitting a tag's properties,
   words that keep coming with a tag; core/extract.js kind) were taken out: "I don't like the old ways tag system" (the owner,
   16 December 2026, told that 0.85.0 still offered their tag where the learned weights agreed). It has a switch of its own,
   "Suggest a tag", apart from "Fill as I leave a bullet": either works without the other; a tag pressed fills its properties
   only where filling as a bullet is left is on. */
async function guess(uuid) {
  if (!G.on('formaliseTag')) return [];   // a switch of its own (the owner, 16 December 2026: "yes give tags their own switch")
  const at = await G.read.node(uuid), text = at ? await G.read.typed(uuid) : null;
  if (!at || text == null || String(text).trim().length < 6) return [];
  const model = taught.model; teach();   // learned again in the background once it is ten minutes old
  if (!model) return [];
  const [tagIndex, pairs] = await Promise.all([G.read.tags(), G.read.tagPairs()]);
  if (pairs.some(([tag, node]) => node === at.id && tagIndex.has(tag))) return [];
  const told = TW.tell(model, (await G.read.plainWords([text]))[0]), tag = told?.sureEnough && tagIndex.get(told.tag);
  return tag ? [{ ident: '#tag', value: String(tag.uuid), label: tag.title, how: 'learned', title: 'Tag', kind: 'tag', ...(told.words.length ? { rests: told.words } : {}) }] : [];
}
const NEAR = { parent: 'the note it is under', ancestor: 'a note above it', sibling: 'the notes beside it', page: 'other notes on this page', linked: 'the page it links', 'co-linked': 'other notes about the same page', journal: 'the journal day', 'on page': 'the page it is on' };
const from = (facts, v) => v.said ? v.said : String(v.how).startsWith('near-') ? `as ${NEAR[v.how.slice(5)] || 'the notes around it'}` : v.how === 'habit' ? `held there ${v.times === 1 ? 'once' : `${v.times} times`} before` : v.how === 'last' ? 'last time' : v.how === 'meaning' ? `by meaning: “${(v.rests || []).join(' ')}”` : v.spelled ? `spelled “${v.spelled}”` : `“${facts.text.slice(v.at, v.end)}”`;
function said({ facts, got }) {
  if (!got.length) return 'Auto-fill: nothing in these words fills an empty property. Nothing was written.';
  return `Auto-fill (preview, nothing written):\n${got.map(v => `${v.title}: ${shown(v)}  (from ${from(facts, v)})`).join('\n')}`;
}
// One value written, as its property takes it; answers the steps of Undo it made (0: it was left, filled meanwhile).
async function one(uuid, v) {
  if (v.kind === 'tag') { await G.write.tag(uuid, v.value); return 1; }
  // Only into an empty property; the second name for a property that holds several ("Met Ben and Chloe") goes beside the first.
  const held = (await G.read.under(uuid, v.ident)).held;
  if (held.length && !(v.with && !held.includes(v.value) && held.every(id => v.with.includes(id)))) return 0;
  if (v.kind === 'day') return G.write.setDay(uuid, v.ident, v.value);
  if (v.kind === 'ref') { await G.write.setNode(uuid, v.ident, v.value); return 1; }
  await G.write.setText(uuid, v.ident, v.kind === 'number' ? Number(v.value) : v.value);
  return 1;
}
async function fill(uuid, facts, chosen) {
  if (!G.on('formaliseFill')) { G.say('Auto-fill: filling is off, so nothing was written. Switch on “Fill from the menu” in Preferences.', 'warning'); return 0; }
  if ((await G.read.typed(uuid)) !== (facts.kept ?? facts.text)) { G.say('Auto-fill: the bullet’s words changed since they were read. Nothing was written; run it again.', 'warning'); return 0; }
  let steps = 0, left = 0;
  const writes = (async () => { for (const v of chosen) { const made = await one(uuid, v); if (made) { steps += made; console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}) on bullet ${uuid}; it was empty`); } else left++; } return steps; })();
  try { await G.undo.after(uuid, writes); }
  catch (error) { console.error('Logseq Plugin: formalise could not write a value', error?.message); G.say(`Auto-fill: a value was refused. ${steps ? 'What was written stays; Undo takes it back.' : 'Nothing was written.'}`, 'warning'); return steps; }
  const n = chosen.length - left;
  // filled as chosen: no notice, the values stand under the bullet (the owner, 6 December 2026); only what was left is said
  if (left) G.say(`Auto-fill: ${n} ${n === 1 ? 'property' : 'properties'} filled; ${left} left as ${left === 1 ? 'it was' : 'they were'}, filled meanwhile. Undo takes back what was filled.`);
  return steps;
}
const CSS = `
/* A suggestion reads as the property it would be, its name and its value, a shade under what is written; the dashed line under
   the value alone says it is not written yet (the owner, 4 December 2026: "just underline the value, not label", "no need for ?").
   No box. Its × comes under the pointer or the keys. */
.lk-pending { display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: 2px 16px; margin-left: 12px; vertical-align: baseline; user-select: none; }
.lk-pend { display: inline-flex; align-items: baseline; gap: 4px; border-radius: var(--lk-corner); cursor: pointer; white-space: nowrap; outline: none; }
.lk-pend:focus-visible { background: var(--lk-wash); box-shadow: 0 0 0 3px var(--lk-wash); }   /* the keys' place takes the wash, never a ring, as every press of the plugin's */
.lk-pend-name { font-family: var(--lk-prop-face); font-size: var(--lk-prop-size, 12px); color: var(--lk-quiet); }
.lk-pend-value { font-size: var(--lk-line-size); color: var(--lk-quiet); text-decoration: underline dashed var(--lk-line); text-decoration-thickness: 1px; text-underline-offset: 4px; }
.lk-pend:is(:hover, :focus-visible) .lk-pend-value { color: var(--lk-text); text-decoration-color: var(--lk-quiet); }
.lk-pend-x { opacity: 0; transition: opacity var(--lk-fade-show); color: var(--lk-quiet); font-size: var(--lk-small); padding: 0 2px; }
.lk-pend:is(:hover, :focus-visible) .lk-pend-x { opacity: 1; }
/* What was just written is a property like the others. For a quarter of a minute a small arrow after its value takes it back;
   a value Logseq hides on the bullet is shown for that while as a property is, in full ink, with the same arrow. */
.lk-fill-undo { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; padding: 0; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-text); opacity: .5; cursor: pointer; transition: opacity 1.6s ease; }
.lk-fill-undo svg { width: 13px; height: 13px; }
.lk-fill-undo:is(:hover, :focus-visible) { opacity: 1; background: var(--lk-wash); outline: none; transition: none; }
.lk-fill-undo.lk-gone { opacity: 0; }
.lk-filled { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px 12px; margin-left: 12px; user-select: none; transition: opacity 1.6s ease; }
.lk-filled.lk-filled-row { display: flex; margin-left: 0; overflow: hidden; interpolate-size: allow-keywords; transition: opacity 1.6s ease, height .3s ease 1.3s, margin-bottom .3s ease 1.3s; }
.lk-filled.lk-filled-row.lk-gone { height: 0; margin-bottom: var(--lk-foot-end, 0px) !important; }   /* as it fades its line closes, so the bullets under it glide up instead of jumping when it is taken away */
.lk-fill { display: inline-flex; align-items: center; gap: 4px; min-height: 24px; white-space: nowrap; }
.lk-fill-value { font-size: var(--lk-line-size); color: var(--lk-text); }
.lk-fill .lk-fill-undo { margin-left: -2px; }
.lk-filled.lk-gone { opacity: 0; }
/* While the bullet is written in: the same suggestions on a line under its words, and the key that takes them, without a box. */
.lk-typing { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 16px; padding: 0 0 2px; user-select: none; animation: lk-typing-in .3s ease; }
.lk-typing-key { font-size: var(--lk-small); color: var(--lk-off, var(--lk-quiet)); }
@keyframes lk-typing-in { from { opacity: 0; } }`;
G.part({
  key: 'formalise', title: 'Auto-fill', about: 'Fills a bullet\'s empty properties from its plain words (an amount, a day, a name), and suggests a tag for a bullet with none. The command lists them; filling as you leave a bullet is a setting of its own.',
  settings: [
    { key: 'formaliseTagOn', type: 'boolean', default: true, title: 'Suggest a tag', description: 'A bullet with no tag is offered one of your tags after its words, learned from your own tagged bullets, only where it is sure enough to be right 9 times in 10. A tag needs five bullets first. It is only offered, never put on by itself.' },
    { key: 'formaliseAutoOn', type: 'boolean', default: true, title: 'Fill as I leave a bullet', description: 'What your words say plainly is written when you leave the bullet. What is less sure waits after the words as a suggestion, its value underlined with dashes: a press fills it, its × leaves it. A value just written has an arrow after it for a quarter of a minute that takes it back (Cmd-Z does too). While you write, the same stands under the words a second after you stop typing: a click accepts one, Option-Return accepts them all, and you write on. Suggestions are kept on this Mac, not in the graph, for 30 days.' },
    { key: 'formaliseFillOn', type: 'boolean', default: false, title: 'Fill from the menu', description: 'A line of the Auto-fill menu fills that empty property of the bullet, and the last line fills them all.' },
  ],
  start(base) {
    const written = G.touch.keptParts('lk.formalise-written', 2000), waiting = G.touch.keptParts('lk.formalise-local-pending', 500), left = G.touch.keptParts('lk.formalise-dismissed', 2000), filled = new Map(), busy = new Set(), taking = new Set(), drawn = new Set();   // drawn: bullets that show suggestions, so they are taken away once none wait
    let stopped = false;
    base.onStop(() => { stopped = true; for (const el of G.host().querySelectorAll('.lk-pending, .lk-filled, .lk-fill-undo')) el.remove(); });
    // The tags learned from the bullets a little after Auto-fill starts, so they are ready by the first bullet; another graph's
    // are let go of when another graph is opened, and that graph's learned anew.
    const firstLesson = setTimeout(() => { if (!stopped && G.on('formaliseTag')) teach(); }, 8000);
    base.onStop(() => clearTimeout(firstLesson));
    base.onStop(G.touch.graphChanged(() => { Object.assign(taught, { model: null, sign: '', at: 0, busy: null, graph: taught.graph + 1 }); if (!stopped && G.on('formaliseTag')) setTimeout(() => teach(), 8000); }));
    base.style('formalise', CSS + G.touch.HELD_PROPERTIES);
    // A tag the rules offered before 0.87.0 and still waiting is let go of (the owner: "I don't like the old ways tag system").
    // With "Suggest a tag" off, a tag already waiting under a bullet is not shown (kept, as long as nothing else of that bullet is
    // pressed meanwhile, for the switch turned back on).
    let tagOn = G.on('formaliseTag');
    const live = () => { const now = Date.now(), out = new Map(); for (const uuid of waiting.keys()) { let one = waiting.get(uuid); if (one?.items?.some(v => v.how === 'kind')) { one = { ...one, items: one.items.filter(v => v.how !== 'kind') }; waiting.set(uuid, one); } if (!one || now - one.at > DAYS30 || !one.items?.length) waiting.drop(uuid); else if (!tagOn) { const items = one.items.filter(v => v.kind !== 'tag'); if (items.length) out.set(uuid, { ...one, items }); } else out.set(uuid, one); } return out; };
    let pending = live();
    const save = (uuid, items) => { if (items.length) waiting.set(uuid, { at: pending.get(uuid)?.at || Date.now(), items }); else waiting.drop(uuid); pending = live(); draw(); };
    async function accept(uuid, i) {
      const items = [...(pending.get(uuid)?.items || [])], v = items[i];
      if (!v) return;
      items.splice(i, 1); save(uuid, items);
      taking.add(`${uuid}|${v.ident}`);   // a bullet left meanwhile does not offer it again while it is written
      try {
        const made = await G.undo.after(uuid, one(uuid, v));
        if (made) { written.set(`${uuid}|${v.ident}`, true); pressed(uuid, v, 1); console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}, confirmed) on bullet ${uuid}`); }
        if (made && v.kind === 'tag') { G.read.forget(); await onLeft(uuid); return; }   // tagged: its properties are filled from the same words
        else G.say(`Auto-fill: ${v.title} was filled meanwhile, so it was left as it is.`);
      } catch (error) { console.error('Logseq Plugin: formalise could not write a value', error?.message); G.say('Auto-fill: the value was refused. Nothing was written.', 'warning'); }
      finally { taking.delete(`${uuid}|${v.ident}`); }
    }
    function leave(uuid, i) {
      const items = [...(pending.get(uuid)?.items || [])], v = items[i];
      if (!v) return;
      left.set(`${uuid}|${v.ident}|${v.value}`, true);
      pressed(uuid, v, 0);
      items.splice(i, 1); save(uuid, items);
    }
    let keysOn = null;   // { uuid, i }: the suggestion the keys go back to once the bullet's suggestions are drawn again
    function chips(uuid, items) {
      const doc = G.host(), el = doc.createElement('span');
      el.className = 'lk-pending'; el.dataset.key = JSON.stringify(items);
      const why = v => `Not written yet${v.how === 'learned' ? (v.rests?.length ? `: your earlier ${v.label} notes say “${v.rests.join('”, “')}” too` : `: worded like your earlier ${v.label} notes`) : v.how === 'habit' ? `: held there ${v.times === 1 ? 'once' : `${v.times} times`} before` : v.how === 'last' ? ': from last time' : v.how === 'meaning' ? `: read by meaning from “${(v.rests || []).join(' ')}”` : v.spelled ? `: spelled “${v.spelled}”` : v.said ? `: read from ${v.said}, and not plainly enough to write unasked` : ''}`;
      el.innerHTML = items.map((v, i) => `<span class="lk-pend" data-i="${i}" tabindex="0" role="button" aria-label="${G.esc(`${v.title}: ${shown(v)}. ${why(v)}. Enter fills it, Delete leaves it.`)}" title="${G.esc(why(v))}. Click or Enter to fill it; × or Delete to leave it."><span class="lk-pend-name">${G.esc(v.title)}:</span><span class="lk-pend-value">${G.esc(shown(v))}</span><span class="lk-pend-x" data-x="${i}" aria-hidden="true">×</span></span>`).join('');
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
        else if (event.key === 'Escape') { chip.blur(); G.touch.glide.select(uuid); }
        else return;
        stop(event);   // the key was the suggestion's: Logseq's own ears do not hear it
      }, true);
      return el;
    }
    function draw() {
      if (stopped) return;
      if (G.on('formaliseTag') !== tagOn) { tagOn = !tagOn; pending = live(); }
      for (const spot of G.touch.bulletSpots([...pending.keys(), ...filled.keys(), ...drawn])) {
        const items = pending.get(spot.uuid)?.items || [];
        if (!items.length) { spot.at?.remove(); drawn.delete(spot.uuid); }
        else if (spot.at?.dataset.key !== JSON.stringify(items)) {
          spot.at?.remove(); const el = chips(spot.uuid, items); spot.put(el); drawn.add(spot.uuid);
          if (keysOn?.uuid === spot.uuid) { const all = el.querySelectorAll('[data-i]'); all[Math.min(keysOn.i, all.length - 1)]?.focus({ preventScroll: true }); keysOn = null; }
        }
        if (!items.length && keysOn?.uuid === spot.uuid) keysOn = null;
        /* What was just filled (the owner, 4 December 2026: "I thought auto-filled should just appear", "keep undo next"): the
           value stands among the bullet's properties as Logseq draws it, and for a quarter of a minute a small arrow after it
           takes that one value back. A value Logseq does not draw there (a property hidden by default) is shown for that while
           as a property is, in full ink, with the same arrow, on a line under the others. Drawn again where Logseq draws the
           bullet anew. */
        const told = filled.get(spot.uuid);
        if (told && (Date.now() > told.until || !told.items.length)) { filled.delete(spot.uuid); spot.note?.remove(); for (const mark of spot.marks) mark.remove(); }
        else if (told) {
          const going = Date.now() > told.until - 1600, late = Date.now() - told.since > 1200, drawnAt = new Map(spot.values.map(one => [one.name, one])), loose = [];
          for (const v of told.items) {
            const at = drawnAt.get(v.title), pill = at?.el;   // in the line, or as a row under it (a property of words): after its value either way
            if (pill) {
              let way = [...pill.children].find(el => el.classList.contains('lk-fill-undo'));
              if (!way) pill.append(way = undo(spot.uuid, v));
              const left = at.left == null ? '' : at.left + 'px';
              if (way.style.getPropertyValue('--lk-undo-left') !== left) { if (left) way.style.setProperty('--lk-undo-left', left); else way.style.removeProperty('--lk-undo-left'); }
            }
            else if (v.hidden || late) loose.push(v);   // not drawn among the properties: hidden there, or (a moment on) drawn some other way
          }
          for (const mark of spot.marks) { if (!told.items.some(v => v.ident === mark.dataset.ident)) mark.remove(); else mark.classList.toggle('lk-gone', going); }
          const key = JSON.stringify(loose.map(v => v.ident));
          if (!loose.length) spot.note?.remove();
          else if (spot.note?.dataset.key !== key) {
            spot.note?.remove();
            const note = G.host().createElement('span'); note.className = 'lk-filled'; note.dataset.key = key;
            for (const v of loose) {
              const one = G.host().createElement('span'); one.className = 'lk-fill';
              one.innerHTML = `<span class="lk-pend-name">${G.esc(v.title)}:</span><span class="lk-fill-value">${G.esc(v.shown)}</span>`;
              one.append(undo(spot.uuid, v)); note.append(one);
            }
            const stop = event => { event.preventDefault(); event.stopPropagation(); };
            for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click']) note.addEventListener(type, stop);   // a press on the words is not Logseq's to open the bullet with
            if (going) note.classList.add('lk-gone');
            if (spot.under(note)) note.classList.add('lk-filled-row');
          } else spot.note.classList.toggle('lk-gone', going);
        }
      }
    }
    // The small arrow after a value just filled: a press takes that one value back.
    const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6h5a3 3 0 0 1 0 6H6M5 6l2.5-2.5M5 6l2.5 2.5"/></svg>';
    function undo(uuid, v) {
      const button = G.host().createElement('button'), words = `Take ${v.title} back${v.hidden ? ' (a property hidden on the bullet)' : ''}`;
      button.type = 'button'; button.className = 'lk-fill-undo'; button.dataset.ident = v.ident; button.title = words; button.setAttribute('aria-label', words); button.tabIndex = -1; button.innerHTML = ARROW;
      const stop = event => { event.preventDefault(); event.stopPropagation(); };
      for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) button.addEventListener(type, stop);   // the bullet keeps the keys, and Logseq's own press does not open the value
      button.addEventListener('click', event => { stop(event); back(uuid, v); });
      return button;
    }
    // One filled value taken back from its ×: the property is emptied, and it is not filled again from these words.
    async function back(uuid, v) {
      const told = filled.get(uuid); if (!told || !v) return;
      told.items = told.items.filter(one => one !== v); draw();
      pressed(uuid, v, 0, 2);
      try { await G.undo.after(uuid, Promise.resolve(G.write.clear(uuid, v.ident)).then(() => 1)); }
      catch (error) { console.error('Logseq Plugin: formalise could not take a value back', error?.message); G.say(`Auto-fill: ${v.title} could not be taken back.`, 'warning'); }
    }
    const TOLD = 15000;
    const tell = (uuid, items) => { filled.set(uuid, { items, since: Date.now(), until: Date.now() + TOLD }); for (const ms of [300, 1300, TOLD - 1500, TOLD + 200]) setTimeout(draw, ms); };
    base.onStop(G.touch.watch(draw));
    const onLeft = async uuid => {
      if (!G.on('formaliseAuto') && !G.on('formaliseTag')) return;
      for (let i = 0; i < 50 && busy.has(uuid); i++) await new Promise(r => setTimeout(r, 100));   // values being taken while it was written in: done first
      if (busy.has(uuid)) return;
      busy.add(uuid);
      try {
        await new Promise(r => setTimeout(r, 500));   // Sure values first, from the links
        if ((await G.touch.writingIn()) === uuid) return;   // gone back in: read again when it is next left
        // Read again where the words changed while they were read (a name made a link meanwhile, write/link.js): three times at most.
        let found = null;
        for (let tries = 0; tries < 3; tries++) {
          found = await proposals(uuid);
          if (!found) {   // no tag of the person's: the tag its words read like is offered, where one stands alone
            let tags = await guess(uuid).catch(() => []) || [];
            if (!tags.length) { await new Promise(r => setTimeout(r, 900)); if ((await G.touch.writingIn()) === uuid) return; tags = await guess(uuid).catch(() => []) || []; }   // a name made a link meanwhile (write/link.js)
            save(uuid, taking.has(`${uuid}|#tag`) ? [] : tags.filter(tag => !left.get(`${uuid}|${tag.ident}|${tag.value}`))); return;
          }
          if (!G.on('formaliseAuto')) return;   // a tag only: "Fill as I leave a bullet" is off
          if ((await G.touch.writingIn()) === uuid) return;
          if ((await G.read.typed(uuid)) === found.facts.kept) break;
          found = null; await new Promise(r => setTimeout(r, 700));
        }
        if (!found) return;
        const { facts, got } = found, put = [];
        let n = 0;
        const sure = got.filter(v => v.auto && !written.get(`${uuid}|${v.ident}`)), reveal = sure.length > 1 ? G.touch.holdProperties(uuid) : null;   // shown whole, once, when the last is in (touch.holdProperties)
        try {
          for (const v of sure) {
            const made = await G.undo.after(uuid, one(uuid, v));
            if (made) { n++; put.push({ ident: v.ident, value: v.value, title: v.title, shown: shown(v), hidden: !!prop(facts, v.ident).hidden }); written.set(`${uuid}|${v.ident}`, true); console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}) on leaving bullet ${uuid}; it was empty`); }
          }
        } finally { await reveal?.(); }
        const done = new Set(got.filter(v => v.auto).map(v => v.ident));
        const wait = got.filter(v => !v.auto && !done.has(v.ident) && !written.get(`${uuid}|${v.ident}`) && !left.get(`${uuid}|${v.ident}|${v.value}`))
          .map(({ ident, value, label, how, spelled, rests, title, kind, times, said, with: beside, other }) => ({ ident, value, label, how, title, kind, ...(spelled ? { spelled } : {}), ...(rests ? { rests } : {}), ...(times ? { times } : {}), ...(said ? { said } : {}), ...(beside ? { with: beside } : {}), ...(other ? { other } : {}) }));
        const still = [];   // a property filled meanwhile (by a press, or by hand) waits no more
        for (const v of wait) if (!taking.has(`${uuid}|${v.ident}`) && !(await G.read.under(uuid, v.ident)).held.length) still.push(v);
        if (n) tell(uuid, put);
        save(uuid, still);
      } catch (error) { console.error('Logseq Plugin: formalise could not read or fill the bullet just left', error?.message); }
      finally { busy.delete(uuid); }
    };
    /* While a bullet is written in (the owner, 7 December 2026: "waiting till I am on the next bullet gets in the way of
       fluidity", "build the show-while-typing change with Option-Return"): a second after the typing stops, what leaving the
       bullet would give it (written by itself, or offered) stands on a line under its words, dashed, read again at each pause.
       Option-Return accepts all of it there and then (the hint says "accepts all": the owner, 7 December 2026, "accepts all, not takes all"), a press on one takes that one, its × leaves it; the writing goes on, the keys
       stay in the words. Nothing is written without a press. A tag taken fills its properties from the same words, as when it
       is pressed after the words. Where two tags are offered side by side, Option-Return takes neither: one is pressed. On
       leaving, all goes on as before. */
    let typing = null;   // { uuid, kept, items, at }: what stands under the words of the bullet being written in
    const KEYS = /Mac/i.test(navigator.platform || navigator.userAgent) ? '⌥↩' : 'Alt-Enter';
    function typingLine(uuid, items) {
      const line = G.touch.writingLine(uuid);
      if (!line) return;
      const key = JSON.stringify(items.map(v => [v.ident, v.value]));
      if (line.at?.dataset.key === key) return;
      line.at?.remove();
      if (!items.length) return;
      const el = G.host().createElement('div');
      el.className = 'lk-typing'; el.dataset.key = key;
      const many = items.filter(v => v.kind !== 'tag' || items.filter(o => o.kind === 'tag').length < 2).length;
      el.innerHTML = items.map((v, i) => `<span class="lk-pend" data-i="${i}" role="button" title="Not written yet. Click to fill it; × leaves it."><span class="lk-pend-name">${G.esc(v.title)}:</span><span class="lk-pend-value">${G.esc(shown(v))}</span><span class="lk-pend-x" data-x="${i}" aria-hidden="true">×</span></span>`).join('') + (many ? `<span class="lk-typing-key">${KEYS} ${many > 1 ? 'accepts all' : 'accepts it'}</span>` : '');
      const stop = event => { event.preventDefault(); event.stopPropagation(); };
      for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) el.addEventListener(type, stop, true);   // the words keep the keys
      el.addEventListener('click', event => {
        stop(event);
        const x = event.target.closest('[data-x]'), chip = event.target.closest('[data-i]'), now = typing?.uuid === uuid ? typing : null;
        if (!now) return;
        if (x) { const v = now.items[Number(x.dataset.x)]; if (v) { left.set(`${uuid}|${v.ident}|${v.value}`, true); pressed(uuid, v, 0); now.items = now.items.filter(o => o !== v); typingLine(uuid, now.items); } }
        else if (chip) take(uuid, [now.items[Number(chip.dataset.i)]].filter(Boolean));
      }, true);
      line.put(el);
    }
    async function preview(uuid) {
      if ((!G.on('formaliseAuto') && !G.on('formaliseTag')) || busy.has(uuid)) return;
      // No words, no line (the owner, 10 December 2026, of a suggestion that stayed under a bullet they had emptied): there is nothing to read.
      if (!(G.touch.writing()?.value || '').trim()) { typing = { uuid, items: [], at: Date.now() }; typingLine(uuid, []); return; }
      const at = Date.now(); typing = { ...(typing?.uuid === uuid ? typing : { uuid, items: [] }), at };
      let gathered = null, items = [];
      try {
        gathered = await gather(uuid);
        if (!gathered) items = ((await guess(uuid).catch(() => [])) || []).filter(tag => !left.get(`${uuid}|${tag.ident}|${tag.value}`));
        else if (G.on('formaliseAuto')) {
          const { got } = await decide(gathered);
          items = got.filter(v => !written.get(`${uuid}|${v.ident}`) && !left.get(`${uuid}|${v.ident}|${v.value}`));
        }
      } catch (error) { console.error('Logseq Plugin: Auto-fill could not read the bullet being written', error?.message); return; }
      if (typing?.uuid !== uuid || typing.at !== at || (await G.touch.writingIn()) !== uuid) return;   // typed on, or left, meanwhile
      typing.kept = gathered ? gathered.facts.kept : await G.read.typed(uuid);
      typing.items = items.map(({ ident, value, label, how, title, kind, with: beside }) => ({ ident, value, label, how, title, kind, ...(beside ? { with: beside } : {}) }));
      typingLine(uuid, typing.items);
    }
    // Values taken while the bullet is written in: a step of Undo each; a tag taken first, then its properties from the same words.
    async function take(uuid, chosen) {
      if (!chosen.length || busy.has(uuid)) return;
      const now = typing;
      if ((await G.read.typed(uuid)) !== now?.kept) { await preview(uuid); return; }   // the words changed since: read again first
      busy.add(uuid);
      let tagged = false;
      try {
        for (const v of [...chosen].sort((a, b) => (b.kind === 'tag') - (a.kind === 'tag'))) {
          taking.add(`${uuid}|${v.ident}`);
          try {
            const made = await G.undo.after(uuid, one(uuid, v));
            if (made) { written.set(`${uuid}|${v.ident}`, true); pressed(uuid, v, 1); if (v.kind === 'tag') tagged = true; console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}, taken while writing) on bullet ${uuid}`); }
          } finally { taking.delete(`${uuid}|${v.ident}`); }
        }
        if (tagged && G.on('formaliseAuto')) {   // its properties, from the same words, as a tag pressed after the words fills them
          G.read.forget();
          const found = await proposals(uuid);
          for (const v of found?.got || []) if (!written.get(`${uuid}|${v.ident}`) && !left.get(`${uuid}|${v.ident}|${v.value}`) && !(await G.read.under(uuid, v.ident)).held.length) {
            const made = await G.undo.after(uuid, one(uuid, v));
            if (made) { written.set(`${uuid}|${v.ident}`, true); pressed(uuid, v, 1); }
          }
        }
        const done = new Set(chosen.map(v => v.ident));
        if (pending.has(uuid)) save(uuid, pending.get(uuid).items.filter(v => !done.has(v.ident) && !(tagged && v.kind === 'tag')));
      } catch (error) { console.error('Logseq Plugin: formalise could not write a value', error?.message); G.say('Auto-fill: a value was refused. What was written stays; Undo takes it back.', 'warning'); }
      finally { busy.delete(uuid); }
      if (typing?.uuid === uuid) { typing.items = []; typingLine(uuid, []); preview(uuid); }
    }
    /* The line goes with the writing (the owner, 10 December 2026: "Esc does not clear"): as the bullet is left, by Escape, by
       Return into the next bullet or by a press elsewhere, every such line is taken out of the page here. Before, it was asked
       for through the bullet being written in, which by then is none, so nothing was taken away and the line stood on. */
    const noLines = () => { for (const el of G.host().querySelectorAll('.lk-typing')) el.remove(); };
    base.onStop(G.touch.paused(uuid => {
      if (!uuid) { typing = null; noLines(); return; }
      if (typing && typing.uuid !== uuid) { typing = null; noLines(); }
      preview(uuid);
    }));
    base.onStop(G.touch.key('alt+enter', () => {
      const now = typing;
      if (!now?.items.length || G.touch.busy() || !G.touch.writingLine(now.uuid)) return false;   // only in the words of the bullet the line stands under
      const tags = now.items.filter(v => v.kind === 'tag'), chosen = tags.length > 1 ? now.items.filter(v => v.kind !== 'tag') : now.items;
      if (!chosen.length) return false;
      take(now.uuid, chosen);
    }));
    base.onStop(noLines);
    base.onStop(G.touch.left(onLeft));
    soon(60000);   // learning again from what was done with the bullets left before, a minute after start
    base.onStop(() => clearTimeout(timer));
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
    G.formalise.pending = () => Object.fromEntries(pending);   // the suggestions waiting, for tools/virtual/formalise-auto.js
  },
});
G.formalise = { guess, teach, taught, proposals, said, fill, relearn, SEEN, PRESSES };
})();
