/* Values like last time (the owner, 7 December 2026: "how can we use a model to help with properties?", then "build 1"): an
   empty property of a bullet is offered the value it held on the person's earlier bullets of the same tag that read most like
   this one, by meaning: a property the words never name (which card, which account, who it is for) is filled as it was the
   times before. The vectors are the ones made for tags by meaning (ground/kinds.js: every bullet of each tag, read by the model
   picked for tags, kept), so nothing is read twice.
   For each property, each of the tag's bullets is labelled by what it holds there (a bullet that leaves it empty is labelled
   empty), and core/regions.js decides as it does for tags: a value is as near as the three nearest bullets holding it, and it
   is offered only where it leads the next (empty among them) by as much as nine offers in ten were right on the person's own
   bullets, each read as if it were not there; where the nearest is empty, nothing is offered. Where the bullets are too few
   to learn that, nothing either. What is learned is kept until the bullets grow or shrink by a fiftieth or ten minutes pass;
   it is learned in the background, so a bullet left never waits for it (the Auto-fill test waits). Only ever a suggestion:
   it waits after the bullet's words, dashed, for a press. A day is never offered so (it is new each time).
     likewise.which(…)      which of two properties a value is for (below)
     likewise.of(facts, text, { wait })   [{ ident, value, label, how: 'likewise', times, like }]: facts as ground/read.js
                            formalising gives them, text the bullet's words (a link by its name); its empty properties only */
(function () {
const G = window.PluginDoor, R = G.regions;
const EMPTY = '∅', learned = new Map();   // `${tags} ${ident}` -> { n, at, bar: Promise | value, done }
const heldBy = new WeakMap();   // the notes of the last build -> Map(key -> Promise<Map id -> held>)
const keyOf = value => `${typeof value} ${value}`;
const labelOf = (prop, one) => one.name || (typeof one.value === 'boolean' ? (one.value ? 'Yes' : 'No') : String(one.value));
function heldOf(notes, ids, props, picks) {
  const all = heldBy.get(notes) || heldBy.set(notes, new Map()).get(notes), key = `${ids.length} ${ids[0]} ${props.map(p => p.ident).sort().join(',')}`;
  if (!all.has(key)) all.set(key, G.read.heldMany(ids, props, picks));
  return all.get(key);
}
// The bar a value must clear for one property: learned in the background, after a pause, so leaving a bullet never waits on it.
function barOf(key, regions, wait) {
  const had = learned.get(key), n = regions.notes.length;
  if (had && (Date.now() - had.at < 600000 && Math.abs(n - had.n) <= had.n / 50 || !had.done)) return had.done || wait ? had.bar : null;
  const one = { n, at: Date.now(), done: false, bar: null };
  one.bar = new Promise(ok => setTimeout(() => ok(R.calibrate(regions, { quiet: EMPTY })), wait ? 0 : 50)).then(bar => { one.done = true; one.bar = bar; return bar; });
  learned.set(key, one);
  return wait ? one.bar : had?.done ? had.bar : null;
}
// The bullets of the bullet's tags with their vectors and what each holds, and the bullet's own vector; null where not ready.
async function prepare(facts, text, wait) {
  if (!String(text ?? '').trim() || !facts.tags?.length) return null;
  const built = await G.kinds.built({ wait });
  if (!built?.R) return null;
  const mine = new Set(facts.tags), notes = built.R.notes.filter(n => n.id !== facts.id && n.tags.some(t => mine.has(t)));
  if (notes.length < 8) return null;
  const held = await heldOf(built.R.notes, notes.map(n => n.id), facts.props, facts.choices);
  const [self] = await built.model.vectors([text]);
  return self ? { built, mine, notes, held, self } : null;
}
async function of(facts, text, opts = {}) {
  const wait = !!opts.wait, open = facts.props.filter(p => !facts.held.has(p.ident) && p.type !== 'date' && (facts.choices.has(p.ident) || ['node', 'checkbox', 'default', 'number'].includes(p.type)));
  if (!open.length) return [];
  const ready = await prepare(facts, text, wait);
  if (!ready) return [];
  const { built, mine, notes, held, self } = ready, out = [];
  for (const prop of open) {
    // the bullets of the tags that hold this property at all: a bullet of another tag of the bullet's says nothing of it
    const holding = new Set(notes.filter(n => held.get(n.id)?.held.get(prop.ident)?.length).flatMap(n => n.tags.filter(t => mine.has(t))));
    if (!holding.size) continue;
    const values = new Map(), labelled = [];
    for (const n of notes) {
      if (!n.tags.some(t => holding.has(t))) continue;
      const got = held.get(n.id)?.held.get(prop.ident) || [];
      for (const one of got) if (!values.has(keyOf(one.value))) values.set(keyOf(one.value), { value: one.value, label: labelOf(prop, one) });
      labelled.push({ id: n.id, vec: n.vec, tags: got.length ? got.map(one => keyOf(one.value)) : [EMPTY] });
    }
    const regions = R.regions(labelled), bar = await barOf(`${built.model.name} ${[...holding].sort().join(',')} ${prop.ident}`, regions, wait);
    if (!bar || !Number.isFinite(bar.lead)) continue;
    const got = R.pick(self, regions, { lead: bar.lead });
    if (!got || got.tag === EMPTY || !values.has(got.tag)) continue;
    out.push({ ident: prop.ident, ...values.get(got.tag), how: 'likewise', times: got.n, like: got.like });
  }
  return out;
}
/* Which property a value is for, where two or more empty ones could take it (the owner, 7 December 2026: "build 2";
   core/extract.js loose finds them): the bullets of the tag that hold one of those properties are labelled by which they hold,
   and the one the bullets most like this one hold is offered, where it leads the other as far as nine offers in ten were right
   on the person's own bullets ("due" bills and "paid" bills read differently). A suggestion only.
     likewise.which(facts, text, loose, { wait })  [{ ident, value, label, how: 'which', kind, others: [ident], times, like }] */
async function which(facts, text, loose, opts = {}) {
  if (!loose?.length) return [];
  const wait = !!opts.wait, ready = await prepare(facts, text, wait);
  if (!ready) return [];
  const { built, mine, notes, held, self } = ready, out = [], taken = new Set();
  for (const one of loose) {
    const can = one.props.filter(ident => !taken.has(ident)), labelled = [];
    if (can.length < 2) continue;
    for (const n of notes) { const has = can.filter(ident => held.get(n.id)?.held.get(ident)?.length); if (has.length) labelled.push({ id: n.id, vec: n.vec, tags: has }); }
    const regions = R.regions(labelled), bar = await barOf(`${built.model.name} ${[...mine].sort().join(',')} which ${[...can].sort().join(',')}`, regions, wait);
    if (!bar || !Number.isFinite(bar.lead)) continue;
    const got = R.pick(self, regions, { lead: bar.lead });
    if (!got) continue;
    taken.add(got.tag);
    out.push({ ident: got.tag, value: one.value, label: one.label, at: one.at, end: one.end, how: 'which', kind: one.kind, others: can.filter(ident => ident !== got.tag), times: got.n, like: got.like });
  }
  return out;
}
G.likewise = { of, which };
})();
