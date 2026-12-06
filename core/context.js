/* Reading a bullet in the light of the notes around it (the owner, 6 December 2026: "understand the node within the context of
   other nodes", and "yes build both"). What its neighbours hold under one of its empty properties is proposed for it, each with
   how the neighbour stands to it; core/score.js weighs these beside the other rules, and learns from the person's notes which
   kinds of neighbour to trust for what. No Logseq here.

     propose(ctx)   ctx: { props: the bullet's empty properties [{ ident, type, range }], choices: ident -> [choice], tagIndex,
                    near: [{ relation, id, held: ident -> [{ value, name? }] }], page: { id, day, tags, title }, agree: ident ->
                    relation -> { agree, total } (ground/read.js context) }
                    -> [{ ident, value, label, how: 'near-' + the relation most of its holders have, f }], one for each property and value, f saying which relations
                    held it (f.rel: relation -> how many), how many neighbours held another value there (f.against), and how
                    often that kind of neighbour agreed before (f.share, f.counted: the best kind's).
   A date property is also proposed the journal day of the page the bullet is on (relation 'journal'); a property that takes
   a node, the page the bullet is on where the page's tags fit its range (relation 'on page'). */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const T = node ? require('./tags.js') : root.PluginDoor.tags;
const Days = node ? require('./days.js') : root.PluginDoor.days;
const RELATIONS = ['parent', 'ancestor', 'sibling', 'page', 'linked', 'co-linked', 'journal', 'on page'];
const keyOf = value => typeof value === 'object' ? JSON.stringify(value) : String(value);

function propose(ctx) {
  const { props = [], near = [], page = null, agree = new Map(), tagIndex = new Map() } = ctx || {}, out = [];
  const shareOf = (ident, relation) => { const one = (agree instanceof Map ? agree.get(ident) : agree[ident])?.[relation === 'ancestor' ? 'parent' : relation === 'co-linked' ? 'linked' : relation]; return one && one.total > 0 ? one : null; };
  for (const prop of props) {
    const byValue = new Map(), held = [];
    const give = (relation, one) => {
      const key = keyOf(one.value), at = byValue.get(key) || byValue.set(key, { value: one.value, label: one.name || label(prop, one.value), rel: {} }).get(key);
      at.rel[relation] = (at.rel[relation] || 0) + 1;
    };
    for (const n of near) for (const one of n.held.get(prop.ident) || []) { give(n.relation, one); held.push(n.relation); }
    if (prop.type === 'date' && page?.day) give('journal', { value: page.day });
    if (prop.type === 'node' && page?.id && (prop.range || []).length && (page.tags || []).some(tag => { const up = T.above(tag, tagIndex); return prop.range.some(id => up.has(id)); })) give('on page', { value: page.id, name: page.title || '' });
    const total = held.length;
    for (const one of byValue.values()) {
      const holders = Object.entries(one.rel).filter(([r]) => r !== 'journal' && r !== 'on page').reduce((n, [, c]) => n + c, 0);
      let share = 0, counted = 0;
      for (const relation of Object.keys(one.rel)) { const s = shareOf(prop.ident, relation); if (s && s.agree / s.total >= share) { share = s.agree / s.total; counted = s.total; } }
      const most = RELATIONS.filter(r => one.rel[r]).sort((a, b) => one.rel[b] - one.rel[a])[0];   // said by the kind of neighbour most of them are
      out.push({ ident: prop.ident, value: one.value, label: one.label, how: 'near-' + most, f: { rel: one.rel, holders, against: total - holders, share, counted } });
    }
  }
  return out;
}
function label(prop, value) {
  if (prop.type === 'date' && Number.isFinite(value)) return Days.short(value);
  return String(value);
}
const api = { RELATIONS, propose };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).context = api;
})(typeof window !== 'undefined' ? window : globalThis);
