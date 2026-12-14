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
/* Reading a bullet is two steps: gather (what the graph says of it) and decide (what its words say for its properties), so
   that the test on the person's own notes (beside/filltest.js) can gather once and decide twice. as.blank: gathered as if
   no property held a value yet. as.plain: decided by the plainer rules alone, as before the sentence reader (0.42.4). */
async function gather(uuid, as = {}) {
  const facts = await G.read.formalising(uuid, !!as.blank);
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
/* as.today: what the rules alone give (the test's first column). as.plain: the plainer rules alone. as.candidates: the
   proposals are answered too (the test). as.record: what was proposed is kept on this Mac, to learn from what the person
   does with the bullet (a bullet left, or Auto-fill's menu). */
async function decide(gathered, as = {}) {
  /* The sentence reader (core/reader.js) reads a link as the page it is, and the part the words give it. Its grammar library
     is loaded here, the first time a bullet is read. Without it a linked name is read as that name written plainly, as before. */
  const ids = gathered.ids, reader = !as.plain && (await G.grammar().catch(() => false)) && G.reader.ready();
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
     (core/score.js; the Auto-fill test learns it, and Auto-fill learns again from what the person does with what it gives)
     chooses, where it did better than the rules alone. */
  let cands = null;
  const model = as.plain || as.today ? null : learned();
  if (!as.plain && (as.candidates || model || as.record)) {
    const more = { ...(last.size ? { last } : {}) }, open = facts.props.filter(p => !facts.held.has(p.ident));
    const proposed = G.extract.extract({ ...facts, today, ...more, propose: true });
    const plain = reader ? plainly(gathered.facts, ids) : null;
    const ctx = open.length ? await G.read.context(facts.id, open, facts.choices, [...ids.values()]).catch(error => { console.error('Logseq Plugin: the notes around a bullet could not be read', error?.message); return null; }) : null;
    const sense = open.length ? await understood(gathered.facts, ids, ctx, open, !!reader).catch(error => { console.error('Logseq Plugin: Auto-fill could not read by meaning', error?.message); return null; }) : null;
    const near = ctx ? G.context.propose({ props: open, near: ctx.near, page: ctx.page, agree: ctx.agree, tagIndex: facts.tagIndex, like: sense?.like }) : [];
    cands = G.score.candidates(proposed, got, facts.props, facts.choices, { near, alike: sense?.alike || [], ...(plain ? { plain: G.extract.extract({ ...plain, today, ...more, propose: true }), plainToday: G.extract.extract({ ...plain, today, ...more }) } : {}) });
    if (sense?.frame) for (const c of cands) c.g = G.frames.weigh(c.atIn === 'reader' ? { ...c, at: sense.toPlain(c.at), end: sense.toPlain(c.end, true) } : c, sense.frame, sense.stats);
    if (as.record) seen(gathered.facts.uuid, cands, open);
  }
  if (model) got = G.score.choose(model, cands, facts.props);
  /* Like last time, by meaning (ground/likewise.js; the owner, 7 December 2026: "build 1"): a property nothing above fills is
     offered the value it held on the earlier bullets of the tag most like this one, where the person's own bullets show such
     an offer is right nine times in ten. A suggestion only. The test reads it apart (likewise below). */
  if (!as.plain && !as.today) { got = [...got, ...(await which(gathered, got))]; got = [...got, ...(await likewise(gathered, got))]; }
  // A mail address is a node of the graph: offered only where one by that name is there (none is made here).
  const mail = v => facts.names.find(n => n.name.toLowerCase() === String(v.value).toLowerCase());
  got = got.filter(v => v.how !== 'email' || mail(v)).map(v => v.how === 'email' ? { ...v, value: mail(v).id } : v);
  // How each is written, decided once, so a waiting suggestion can be written later without reading the schema again.
  got = got.map(v => { const p = prop(facts, v.ident); return { ...v, title: p.title, kind: p.type === 'date' ? 'day' : p.type === 'node' || facts.choices.has(v.ident) ? 'ref' : p.type === 'number' ? 'number' : 'text' }; });
  return { facts, got, ...(as.candidates ? { cands } : {}) };
}
/* Which property a value is for where two could take it (ground/likewise.js which; the owner, 7 December 2026: "build 2"):
   an amount, a day or a page the words name that the rules left with none, for want of a word saying which. A suggestion. */
async function which(gathered, got, as = {}) {
  if (!G.on('formaliseWhich')) return [];
  const loose = G.extract.loose({ ...gathered.facts, links: gathered.ids, today: G.days.number(new Date()) }, got);
  if (!loose.length) return [];
  return G.likewise.which(gathered.facts, onPlain(gathered.facts, gathered.ids).text, loose, { wait: !!as.wait })
    .catch(error => { console.error('Logseq Plugin: Auto-fill could not read which property a value is for', error?.message); return []; });
}
/* The bullet read whole by the writing model (ground/writer.js; the owner, 7 December 2026: "build 4"), for the properties
   nothing else filled or suggested: what it says is offered only where the words bear it out (core/writer.js read). Slow (about
   ten seconds), so it is read after the bullet is left, and what it finds joins the bullet's suggestions when it comes. */
async function whole(gathered, taken) {
  const facts = gathered.facts, done = new Set([...facts.held, ...taken.map(v => v.ident)]), linked = new Set(gathered.ids.values());
  const { text } = onPlain(facts, gathered.ids), today = facts.day || G.days.number(new Date());
  const fits = (n, prop) => (n.tags || []).some(tag => { const up = G.tags.above(tag, facts.tagIndex); return (prop.range || []).some(id => up.has(id)); });
  const props = facts.props.filter(p => !done.has(p.ident) && !p.hidden && p.type !== 'checkbox').map(p => {
    if (facts.choices.has(p.ident)) return { ident: p.ident, title: p.title, kind: 'page', options: facts.choices.get(p.ident).map(c => ({ value: c.raw, label: c.text })) };
    if (p.type === 'node') return (p.range || []).length ? { ident: p.ident, title: p.title, kind: 'page', options: facts.names.filter(n => fits(n, p)).map(n => ({ value: n.id, label: n.name, linked: linked.has(n.id) })) } : null;
    return p.type === 'number' || p.type === 'date' ? { ident: p.ident, title: p.title, kind: p.type } : null;   // a property of free words is left to the rules: tried, 7 December 2026, it put "60 dollars" under Installment
  }).filter(p => p && (!p.options || p.options.length));
  // asked only what it could be given and still be offered (core/writer.js candidates): none, and it is not asked at all
  const asked = props.length ? G.writer.candidates({ text, today, props }) : [];
  if (!asked.length) return [];
  const said = await G.writing.fill({ text, today, props: asked });
  if (!said) return [];
  const used = new Set(taken.map(v => String(v.value)));   // a value another property took already is not offered again
  const read = G.writer.read(said, { text, today, props }), twice = new Set(read.map(v => String(v.value)).filter((v, i, all) => all.indexOf(v) !== i));
  const found = read.filter(v => !used.has(String(v.value)) && !twice.has(String(v.value)));   // one value given to two properties (Due and Paid on): which is meant is not known, so neither
  G.writing.offered(found.length);
  return found.map(v => {
    const p = prop(facts, v.ident);
    return { ...v, how: 'writer', title: p.title, label: p.type === 'date' ? G.days.short(v.value) : v.label, kind: p.type === 'date' ? 'day' : p.type === 'node' || facts.choices.has(v.ident) ? 'ref' : p.type === 'number' ? 'number' : 'text' };
  });
}
async function likewise(gathered, got, as = {}) {
  if (!G.on('formaliseLikewise')) return [];
  const facts = { ...gathered.facts, held: new Set([...gathered.facts.held, ...got.map(v => v.ident)]) };
  return G.likewise.of(facts, onPlain(gathered.facts, gathered.ids).text, { wait: !!as.wait })
    .catch(error => { console.error('Logseq Plugin: Auto-fill could not read values like last time', error?.message); return []; });
}
/* What the bullet means, beside what its words say (the owner, 6 December 2026: "yes build 1 and 3"):
   - by meaning (ground/sense.js, the small model on this Mac): how alike the bullet is to each neighbour (like, for
     core/context.js) and the values of the person's notes most alike it (alike);
   - by grammar (core/frames.js): the bullet's sentence, its event and parts (frame), and what the person's notes of these tags
     say each part holds (stats), the bullet itself left out.
   The bullet is read as its words are written, a link by the name it links (its stretches in the reader's words are moved
   onto these words by toPlain). Either is left out where it cannot be loaded. */
const parsed = new Map();
const frameOf = (text, lex) => {
  const key = String(text ?? '').slice(0, 600);
  if (!parsed.has(key)) { if (parsed.size >= 4000) parsed.delete(parsed.keys().next().value); parsed.set(key, G.frames.parse(key, window.nlp, lex)); }
  return parsed.get(key);
};
async function understood(facts, ids, ctx, open, reader) {
  const { text, toPlain } = onPlain(facts, ids);
  const pool = (await G.read.notesOf(facts.tags, facts.props, facts.choices)).filter(n => n.id !== facts.id);
  const out = { like: new Map(), alike: [], frame: null, stats: null, toPlain };
  if (await G.sense.ready()) {
    const near = ctx?.near || [], [self, ...rest] = await G.sense.vectors([text, ...near.map(n => n.text), ...pool.map(n => n.text)]);
    if (self) {
      near.forEach((n, i) => { if (rest[i]) out.like.set(n.id, Math.max(out.like.get(n.id) || 0, G.embed.cosine(self, rest[i]))); });
      out.alike = G.context.alike({ props: open, self, pool: pool.map((n, i) => ({ ...n, vec: rest[near.length + i] })), cosine: G.embed.cosine });
    }
  }
  const lex = reader && typeof window.nlp === 'function' ? await G.grammar.frames() : null;
  if (lex) {
    out.frame = frameOf(text, lex);
    out.stats = G.frames.learn(pool.map(n => ({ frame: frameOf(n.text, lex), held: n.held, tags: n.tags, text: n.text })));
  }
  return out;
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
// The scorer's weights, kept on this Mac by the Auto-fill test, or learned again since (numbers only); used only where they
// did better than the rules alone.
const LEARNED = 'lk.autofill-learned', SEEN = 'lk.autofill-seen', PRESSES = 'lk.autofill-presses', TESTED = 'lk.autofill-tested';
function learned() { const m = G.touch.kept(LEARNED).get(); return m && m.v === 3 && m.used && Array.isArray(m.w) && m.w.length === G.score.NAMES.length ? m : null; }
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
/* Learning again, from the Auto-fill test's bullets (kept by the test) and the bullets left since: each value proposed then is
   held against what the bullet holds now (core/filltest.js labelOf) and what the person pressed. A value the plugin wrote and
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
        const p = press.get(`${uuid}|${c.ident}|${valueKey(c.value)}`), y = G.fillTest.labelOf(bullet, c);
        labels.push(p && p.y === 0 ? 0 : y ?? (p ? p.y : null));
        weights.push(p ? p.w || 1 : y === 1 && wrote.get(`${uuid}|${c.ident}`) ? .5 : 1);
      }
      bullets.push({ cands: S.unpack(one.cands), labels, weights });
    }
    const got = S.relearn(bullets);
    if (got) G.touch.kept(LEARNED).set({ ...got.model, at: Date.now() });
  } finally { relearning = false; }
}
async function proposals(uuid) { const gathered = await gather(uuid); return gathered && { ...(await decide(gathered, { record: true })), gathered }; }
const prop = (facts, ident) => facts.props.find(p => p.ident === ident) || { ident, title: ident, type: 'default' };
const shown = v => v.how === 'money' ? (Number.isInteger(v.value) ? String(v.value) : v.value.toFixed(2)) : v.label;
/* A bullet with none of the person's tags has no properties to fill. Where its words read like one tag's nodes (core/extract.js
   kind: the nodes it links and the amount it names fit that tag's properties, and no other tag's as well), the tag is offered
   after its words as a suggestion, dashed and with a ?, as a less sure value is. Pressed, the bullet gets the tag and its
   properties are filled from the same words. Never put on by itself.
   By meaning too (the owner, 6 December 2026: "go ahead and build the embedding tag suggestions"; ground/kinds.js, switched
   by "Suggest tags by meaning"): where the words fit no tag's properties, the tag whose notes the bullet is nearest in meaning
   (the few nearest of each tag's notes) is offered, where it leads the next as far as nine offers in ten were right on the
   person's own notes; where no one tag does, two are offered side by side, where nine pairs in ten held the right one (the
   owner: "could it propose 2 tags", "yes build it"); taking one puts that tag on, and the other goes with the bullet's new
   suggestions. Where the two ways name different tags, nothing is offered: a gap is better than a wrong answer. Answers the
   tags to offer, none to two. */
async function guess(uuid, as = {}) {
  const at = await G.read.node(uuid), text = at ? await G.read.typed(uuid) : null;
  if (!at || text == null || String(text).trim().length < 6) return as.untagged ? null : [];
  const [tagIndex, known, pairs] = await Promise.all([G.read.tags(), G.read.schema(), G.read.tagPairs()]);
  /* as.untagged (the Auto-fill test, beside/filltest.js): a bullet that has tags is read as if it had none, what its own words
     taught its tags left out (core/extract.js kind, leave), and the tag found is answered as { tag id } or null. */
  const own = pairs.filter(([tag, node]) => node === at.id && tagIndex.has(tag)).map(([tag]) => tag);
  if (own.length && !as.untagged) return [];
  const uuids = G.words.linked(text);
  const ids = (await Promise.all(uuids.map(async one => (await G.read.node(one))?.id))).filter(Boolean);
  const linked = ids.map(id => ({ id, tags: pairs.filter(([, node]) => node === id).map(([tag]) => tag) }));
  // What the notes written before say too: the words of the bullets of each tag, and the tags of the bullets that link the same nodes.
  const [{ seen, plain }, linkedBy] = await Promise.all([G.read.kindSeen().catch(() => ({ seen: null, plain: [] })), G.read.linkedBy(ids, at.id).catch(() => new Map())]);
  const found = G.extract.kind({ text, linked, tagIndex, props: known.props, byTag: known.byTag, seen, plain, linkedBy, ...(as.untagged ? { leave: { text, tags: own } } : {}) });
  const meant = G.on('formaliseTags') ? await G.kinds.tagOf(at.id, (await G.read.wordsOf([at.id])).get(at.id) || text, { wait: !!as.untagged }).catch(error => { console.error('Logseq Plugin: the tag by meaning could not be read', error?.message); return null; }) : null;
  /* By meaning, one tag or two (core/regions.js pick, also). With the tag by its words: that one, where meaning names it too
     (alone or as one of its two) or names nothing; where meaning names other tags, nothing. */
  const meantTags = meant ? [meant, ...(meant.also ? [meant.also] : [])] : [];
  /* Where the two name different tags, nothing (0.75.2 offered the meaning's tag then, and was taken back: the owner, 13 December
     2026, "I found embeddinggemma not useful and overly tagging"). */
  const chosen = found ? (!meantTags.length || meantTags.some(m => m.tag === found.tag) ? [found] : []) : meantTags;
  const byWords = chosen[0] === found;
  const tags = chosen.map(one => tagIndex.get(one.tag)).filter(Boolean);
  if (as.untagged) return { tag: tags.length === 1 ? tags[0].id : null, two: tags.length === 2 ? tags.map(t => t.id) : null, own, words: found?.tag ?? null, meaning: meant && !meant.also ? meant.tag : null, meaningTwo: meant?.also ? meantTags.map(m => m.tag) : null };
  return tags.map((tag, i) => byWords ? { ident: '#tag', value: String(tag.uuid), label: tag.title, how: 'kind', title: 'Tag', kind: 'tag', ...(found.words.length ? { rests: found.words } : {}) }
    : { ident: '#tag', value: String(tag.uuid), label: tag.title, how: tags.length > 1 ? 'meant-two' : 'meant', title: 'Tag', kind: 'tag', times: chosen[i].n, ...(tags.length > 1 ? { other: tags[1 - i].title } : {}) });
}
const NEAR = { parent: 'the note it is under', ancestor: 'a note above it', sibling: 'the notes beside it', page: 'other notes on this page', linked: 'the page it links', 'co-linked': 'other notes about the same page', journal: 'the journal day', 'on page': 'the page it is on' };
const from = (facts, v) => v.said ? v.said : String(v.how).startsWith('near-') ? `as ${NEAR[v.how.slice(5)] || 'the notes around it'}` : v.how === 'alike' ? 'as the notes most like it' : v.how === 'likewise' ? 'as the bullets most like it' : v.how === 'writer' ? 'read whole by the writing model' : v.how === 'which' ? `“${facts.text.slice(v.at, v.end)}”, under the property the bullets most like it hold` : v.how === 'habit' ? `held there ${v.times === 1 ? 'once' : `${v.times} times`} before` : v.how === 'last' ? 'last time' : v.how === 'meaning' ? `by meaning: “${(v.rests || []).join(' ')}”` : v.spelled ? `spelled “${v.spelled}”` : `“${facts.text.slice(v.at, v.end)}”`;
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
  key: 'formalise', title: 'Auto-fill', about: 'Fills a bullet\'s empty properties from its plain words (an amount, a day, a name). The command lists them; filling as you leave a bullet is a setting of its own.',
  settings: [
    { key: 'formaliseAutoOn', type: 'boolean', default: true, title: 'Fill as I leave a bullet', description: 'What your words say plainly is written when you leave the bullet. What is less sure waits after the words as a suggestion, its value underlined with dashes: a press fills it, its × leaves it. A value just written has an arrow after it for a quarter of a minute that takes it back (Cmd-Z does too). While you write, the same stands under the words a second after you stop typing: a click accepts one, Option-Return accepts them all, and you write on. Suggestions are kept on this Mac, not in the graph, for 30 days.' },
    { key: 'formaliseFillOn', type: 'boolean', default: false, title: 'Fill from the menu', description: 'A line of the Auto-fill menu fills that empty property of the bullet, and the last line fills them all.' },
    { key: 'formaliseLikewiseOn', type: 'boolean', default: true, title: 'Suggest values like last time', description: 'An empty property is offered the value your earlier bullets of the same tag that read most like this one held, dashed after the words: which card, which account, who it is for. Offered only where your own notes show such a suggestion is right nine times in ten. Read on this Mac, with the model for suggesting tags.' },
    { key: 'formaliseWhichOn', type: 'boolean', default: true, title: 'Choose between two properties by meaning', description: 'A day, an amount or a page your words name that two empty properties could each take (Due or Paid, Amount or Fee) is offered under the one your bullets most like this one hold. Offered only where your own notes show it right nine times in ten.' },
    { key: 'writingModel', type: 'enum', enumPicker: 'select', enumChoices: G.writing.CHOICES, default: G.writing.OFF, button: { word: 'Download', state: G.writing.button, run: G.writing.pick }, title: 'Writing model', description: 'The writing model reads each bullet you leave whole, as a sentence ("paid half the rent to Sam with Venmo yesterday"), and offers what it finds for the properties nothing else filled, dashed after the words; only what the words bear out. It is asked only to choose among the values your words name, and only for a bullet that has some; it starts reading when you pause, so what it finds often comes while you write and is ready when you leave. Downloaded once from Hugging Face and kept on this Mac; nothing of your notes is sent; it lets go of its memory two minutes after. MiniCPM5 2B (about 1.8 GB) chooses best where a bullet names two amounts, two days or two people (97 times in 99 on made-up bullets, to Qwen3’s 88): under half a second a bullet on an M5, about one and a half on a smaller Mac, and about 2 GB of memory while it reads. It runs only on a graphics chip that can do half-size numbers, as Apple’s chips can. Qwen3 0.6B (about 570 MB) is quicker and smaller, and runs on any Mac, on the processor where the graphics chip cannot. Download picks MiniCPM5 2B where it can run, Qwen3 where it cannot. Only the one picked is kept.' },
    { key: 'formaliseTagsOn', type: 'boolean', default: true, title: 'Suggest tags by meaning', description: 'A bullet you leave with no tag is offered the tag whose notes it reads most like, after its words, dashed: a press puts it on, its × leaves it. Offered only where your own notes show such a suggestion is right nine times in ten; otherwise nothing. Read on this Mac.' },
    { key: 'meaningModel', type: 'enum', enumPicker: 'select', enumChoices: G.sense.CHOICES, default: G.sense.BUILT_IN, button: { word: 'Download', state: G.sense.button, run: G.sense.pickBetter }, title: 'Model for suggesting tags', description: 'Built in: comes with the plugin and is quick. EmbeddingGemma: picks the right tag more often, but is downloaded once from Hugging Face (about 215 MB, kept on this Mac; nothing of your notes is sent) and takes about ten times as long a note. It runs only while it is needed and lets go of its memory after five minutes. Once picked, it downloads at once, with a bar; the command “Auto-fill: is EmbeddingGemma downloaded?” tells whether it is in.' }],
  start(base) {
    const written = G.touch.keptParts('lk.formalise-written', 2000), waiting = G.touch.keptParts('lk.formalise-pending', 500), left = G.touch.keptParts('lk.formalise-dismissed', 2000), filled = new Map(), busy = new Set(), taking = new Set(), drawn = new Set();   // drawn: bullets that show suggestions, so they are taken away once none wait
    let stopped = false;
    base.onStop(() => { stopped = true; for (const el of G.host().querySelectorAll('.lk-pending, .lk-filled, .lk-fill-undo')) el.remove(); });
    base.style('formalise', CSS + G.touch.HELD_PROPERTIES);
    const live = () => { const now = Date.now(), out = new Map(); for (const uuid of waiting.keys()) { const one = waiting.get(uuid); if (!one || now - one.at > DAYS30 || !one.items?.length) waiting.drop(uuid); else out.set(uuid, one); } return out; };
    let pending = live();
    /* The writing model's reading of a bullet, kept by its words (a link read as its name, so a name made a link as the bullet
       is left is the same words): begun in a pause while the bullet is written in, it is often done by the time it is left
       (the owner, 7 December 2026: "try making the writing model faster"). One reading at a time; the last 20 kept. */
    const reads = new Map();
    let reading = false;
    function readWhole(uuid, gathered, taken) {
      const key = `${uuid}|${onPlain(gathered.facts, gathered.ids).text}`;
      if (!reads.has(key)) {
        if (reads.size >= 20) reads.delete(reads.keys().next().value);
        reads.set(key, whole(gathered, taken).catch(error => { reads.delete(key); throw error; }));
      }
      return reads.get(key);
    }
    const readSoon = (uuid, gathered, taken) => {
      if (reading || !G.writing.on()) return null;
      reading = true;
      return readWhole(uuid, gathered, taken).finally(() => { reading = false; });
    };
    const save = (uuid, items) => { if (items.length) waiting.set(uuid, { at: pending.get(uuid)?.at || Date.now(), items }); else waiting.drop(uuid); pending = live(); draw(); };
    async function accept(uuid, i) {
      const items = [...(pending.get(uuid)?.items || [])], v = items[i];
      if (!v) return;
      items.splice(i, 1); save(uuid, v.kind === 'tag' ? items.filter(other => other.kind !== 'tag') : items);   // one of two tags taken: the other goes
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
      const why = v => `Not written yet${v.how === 'kind' ? (v.rests?.length ? `: your earlier ${v.label} notes say “${v.rests.join('”, “')}” too` : ': its words fit this tag’s properties') : v.how === 'meant' ? `: it reads most like your ${v.label} notes${v.times ? ` (of ${v.times})` : ''}` : v.how === 'meant-two' ? `: it reads like your ${v.label} notes and your ${v.other} notes, about as much; take the one that fits` : v.how === 'habit' ? `: held there ${v.times === 1 ? 'once' : `${v.times} times`} before` : v.how === 'last' ? ': from last time' : v.how === 'writer' ? ': read from the whole sentence by the writing model, and found in its words' : v.how === 'which' ? ': it could go under another property too; the bullets most like this one hold this one' : v.how === 'likewise' ? `: the bullets most like this one held it${v.times ? ` (${v.times} of yours hold it)` : ''}` : v.how === 'meaning' ? `: read by meaning from “${(v.rests || []).join(' ')}”` : v.spelled ? `: spelled “${v.spelled}”` : v.said ? `: read from ${v.said}, and not plainly enough to write unasked` : ''}`;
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
      if (!G.on('formaliseAuto')) return;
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
        // read whole by the writing model, where it is picked: what it finds joins the suggestions when it comes
        if (G.writing.on()) readWhole(uuid, found.gathered, [...got, ...still]).then(async items => {
          if (!items.length || (await G.read.typed(uuid)) !== found.facts.kept) return;
          const now = pending.get(uuid)?.items || [], add = [];
          for (const v of items) if (!now.some(o => o.ident === v.ident) && !written.get(`${uuid}|${v.ident}`) && !left.get(`${uuid}|${v.ident}|${v.value}`) && !(await G.read.under(uuid, v.ident)).held.length) add.push({ ident: v.ident, value: v.value, label: v.label, how: v.how, title: v.title, kind: v.kind });
          if (add.length) save(uuid, [...(pending.get(uuid)?.items || []), ...add]);
        }).catch(error => console.error('Logseq Plugin: the writing model could not read the bullet just left', error?.message));
      } catch (error) { console.error('Logseq Plugin: formalise could not read or fill the bullet just left', error?.message); }
      finally { busy.delete(uuid); }
    };
    /* While a bullet is written in (the owner, 7 December 2026: "waiting till I am on the next bullet gets in the way of
       fluidity", "build the show-while-typing change with Option-Return"): a second after the typing stops, what leaving the
       bullet would give it (written by itself, or offered) stands on a line under its words, dashed, read again at each pause.
       Option-Return accepts all of it there and then (the hint says "accepts all": the owner, 7 December 2026, "accepts all, not takes all"), a press on one takes that one, its × leaves it; the writing goes on, the keys
       stay in the words. Nothing is written without a press. A tag taken fills its properties from the same words, as when it
       is pressed after the words. Where two tags are offered side by side, Option-Return takes neither: one is pressed. On
       leaving, all goes on as before. The writing model reads only a bullet left (it takes ten seconds). */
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
      if (!G.on('formaliseAuto') || busy.has(uuid)) return;
      // No words, no line (the owner, 10 December 2026, of a suggestion that stayed under a bullet they had emptied): there is nothing to read.
      if (!(G.touch.writing()?.value || '').trim()) { typing = { uuid, items: [], at: Date.now() }; typingLine(uuid, []); return; }
      const at = Date.now(); typing = { ...(typing?.uuid === uuid ? typing : { uuid, items: [] }), at };
      let gathered = null, items = [];
      try {
        gathered = await gather(uuid);
        if (!gathered) items = ((await guess(uuid).catch(() => [])) || []).filter(tag => !left.get(`${uuid}|${tag.ident}|${tag.value}`));
        else {
          if (G.writing.on()) G.writing.warm();   // the writing model loaded while the bullet is written, ready by the time it is left
          const { got } = await decide(gathered);
          items = got.filter(v => !written.get(`${uuid}|${v.ident}`) && !left.get(`${uuid}|${v.ident}|${v.value}`));
        }
      } catch (error) { console.error('Logseq Plugin: Auto-fill could not read the bullet being written', error?.message); return; }
      if (typing?.uuid !== uuid || typing.at !== at || (await G.touch.writingIn()) !== uuid) return;   // typed on, or left, meanwhile
      typing.kept = gathered ? gathered.facts.kept : await G.read.typed(uuid);
      typing.items = items.map(({ ident, value, label, how, title, kind, with: beside }) => ({ ident, value, label, how, title, kind, ...(beside ? { with: beside } : {}) }));
      typingLine(uuid, typing.items);
      // the writing model reads it meanwhile, where it is picked; what it finds joins the line if the words still stand
      const kept = typing.kept;
      if (gathered) readSoon(uuid, gathered, items)?.then(found => {
        if (typing?.uuid !== uuid || typing.kept !== kept || !found.length) return;
        const add = found.filter(v => !typing.items.some(o => o.ident === v.ident) && !written.get(`${uuid}|${v.ident}`) && !left.get(`${uuid}|${v.ident}|${v.value}`));
        if (!add.length) return;
        typing.items = [...typing.items, ...add.map(({ ident, value, label, how, title, kind }) => ({ ident, value, label, how, title, kind }))];
        typingLine(uuid, typing.items);
      }).catch(error => console.error('Logseq Plugin: the writing model could not read the bullet being written', error?.message));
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
        if (tagged) {   // its properties, from the same words, as a tag pressed after the words fills them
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
    // the meaning model and the verb dictionary loaded half a minute after start, so the first bullet left does not wait for them
    const warm = setTimeout(() => { G.sense.ready(); G.grammar().then(ok => ok && G.grammar.frames()); if (G.on('formaliseTags') || G.on('formaliseLikewise') || G.on('formaliseWhich')) G.kinds.warm(); }, 30000);
    base.onStop(() => G.sense.stop());
    base.onStop(() => clearTimeout(warm));
    G.touch.command('lk-writer-model', 'Auto-fill: is the writing model downloaded and running?', () => G.writing.check());
    base.onStop(() => G.writing.stop());
    G.touch.command('lk-better-model', 'Auto-fill: is EmbeddingGemma downloaded?', () => G.sense.check());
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
G.formalise = { guess, proposals, gather, decide, likewise, which, whole, said, fill, relearn, LEARNED, SEEN, PRESSES, TESTED };
})();
