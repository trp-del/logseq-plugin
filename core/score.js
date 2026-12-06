/* How sure Auto-fill is, learned from the person's own notes (the owner, 6 December 2026: "ok", to what stands under every
   new way of filling: the rules propose, a scorer learned from their notes weighs each proposal, and a resolver chooses, in
   place of the first rule to answer taking the property and a yes or no written by hand for what is written unasked).
   No Logseq here. Nothing of the graph is kept: a model is the names of the features below and a number for each.

     candidates(proposed, today, props, choices)   core/extract.js's answers with facts.propose, one for each property and value:
                         the rules that gave it joined. today: what extract answers as it always has, so "the rule that answered
                         first would have taken this" is one of the things weighed.
     features(c)         the numbers for one candidate, in the order of NAMES
     fit(rows, as)       rows [{ x, y }] (y 1: the person put that value there; 0: they did not) -> weights, by logistic regression
     chance(model, c)    0..1: how likely c is right
     lines(scored)       scored [{ p, y }] -> { write, offer }: the least chance at which what was so sure was right 98 times in
                         100 (written unasked), and 70 in 100 (offered). write is null where too few were that sure to tell.
     choose(model, cands, props)   what Auto-fill gives: the likeliest first, one value for a property (several for one that holds
                         several), never two answers from one stretch of the words; each { ...c, p, auto } at or over model.offer.
     learn(bullets, as)  bullets [{ cands, labels }] (labels[i]: y for cands[i], or null where it cannot be told) -> a model,
                         with its lines drawn from chances it gave notes it had not learned from (two halves, each judged by
                         what the other taught). */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const HOWS = ['label', 'id', 'email', 'name', 'money', 'number', 'date', 'cue', 'choice', 'habit', 'meaning', 'last'];
const KINDS = ['page', 'number', 'day', 'yes or no', 'choice', 'words'];
const NAMES = ['bias', ...HOWS.map(h => 'by ' + h), 'by another rule', ...KINDS.map(k => 'kind ' + k), 'first', 'written by the old rule', 'rules agreeing',
  'rival values', 'other properties offered it', 'spelled with a slip', 'a number without its currency', 'waits', 'a sure habit', 'times held before', 'meaning score', 'from the words'];
const WRITE = .98, OFFER = .7, LEAST = 10;

const kindOf = (prop, choices) => choices && choices.has(prop.ident) ? 'choice' : ({ node: 'page', number: 'number', date: 'day', checkbox: 'yes or no', default: 'words' })[prop?.type] || 'words';
const keyOf = v => `${v.ident}\u0000${typeof v.value === 'object' ? JSON.stringify(v.value) : String(v.value)}`;

function candidates(proposed, today, props, choices) {
  const byKey = new Map(), taken = new Set((today || []).map(keyOf)), autos = new Set((today || []).filter(v => v.auto).map(keyOf));
  for (const v of proposed || []) {
    const key = keyOf(v), had = byKey.get(key);
    if (!had) { byKey.set(key, { ...v, hows: new Set([v.how]), f: { ...(v.f || {}) } }); continue; }
    had.hows.add(v.how);
    for (const [name, n] of Object.entries(v.f || {})) had.f[name] = typeof n === 'number' ? Math.max(had.f[name] || 0, n) : !!(had.f[name] || n);
    if (had.at == null && v.at != null) Object.assign(had, { at: v.at, end: v.end });
  }
  const list = [...byKey.values()], kinds = new Map((props || []).map(p => [p.ident, kindOf(p, choices)]));
  for (const c of list) {
    c.kind = kinds.get(c.ident) || 'words';
    c.first = taken.has(keyOf(c));
    c.oldAuto = autos.has(keyOf(c));
    c.rivals = new Set(list.filter(o => o.ident === c.ident && o !== c).map(keyOf)).size;
    c.spread = new Set(list.filter(o => o.ident !== c.ident && String(o.value) === String(c.value)).map(o => o.ident)).size;
  }
  // one that today's rules gave but propose did not (it should not happen): kept, so the scorer never loses what is given today
  for (const v of today || []) if (!byKey.has(keyOf(v))) list.push({ ...v, hows: new Set([v.how]), f: {}, kind: kinds.get(v.ident) || 'words', first: true, oldAuto: !!v.auto, rivals: 0, spread: 0 });
  return list;
}
function features(c) {
  const f = c.f || {}, hows = c.hows || new Set([c.how]);
  return [1, ...HOWS.map(h => hows.has(h) ? 1 : 0), [...hows].some(h => !HOWS.includes(h)) ? 1 : 0, ...KINDS.map(k => c.kind === k ? 1 : 0),
    c.first ? 1 : 0, c.oldAuto ? 1 : 0, Math.log1p(Math.max(0, hows.size - 1)), Math.log1p(c.rivals || 0), Math.log1p(c.spread || 0),
    f.spelled ? 1 : 0, f.bare ? 1 : 0, f.wait ? 1 : 0, f.sure ? 1 : 0, Math.log1p(f.times || 0), Math.min(1, f.score || 0), c.at != null ? 1 : 0];
}
const sigmoid = z => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));
const dot = (w, x) => { let z = 0; for (let i = 0; i < x.length; i++) z += (w[i] || 0) * x[i]; return z; };
// Plain gradient descent on the log loss, the whole set each round, a little pull of each weight towards 0 so a feature seen
// a few times only cannot run away with it. A few thousand rows of thirty numbers: milliseconds.
function fit(rows, as = {}) {
  const { rounds = 400, rate = .5, pull = .01 } = as, n = rows.length, d = NAMES.length, w = new Array(d).fill(0);
  if (!n) return w;
  for (let r = 0; r < rounds; r++) {
    const g = new Array(d).fill(0);
    for (const { x, y } of rows) { const e = sigmoid(dot(w, x)) - y; for (let i = 0; i < d; i++) g[i] += e * x[i]; }
    for (let i = 0; i < d; i++) w[i] -= rate * (g[i] / n + (i ? pull * w[i] : 0));
  }
  return w;
}
const chance = (model, c) => sigmoid(dot(model.w, features(c)));
function lines(scored) {
  const sorted = [...scored].sort((a, b) => b.p - a.p), at = need => { let right = 0, best = null; sorted.forEach((one, i) => { right += one.y; if (sorted[i + 1]?.p !== one.p && i + 1 >= LEAST && right / (i + 1) >= need) best = one.p; }); return best; };   // only where all that were as sure are counted
  return { write: at(WRITE), offer: at(OFFER) ?? .5 };
}
// Whether one stretch of the words overlaps another.
const overlaps = (a, b) => a.at != null && b.at != null && a.at < b.end && b.at < a.end;
function choose(model, cands, props) {
  const many = new Set((props || []).filter(p => p.many).map(p => p.ident)), out = [];
  const scored = (cands || []).map(c => ({ ...c, p: chance(model, c) })).sort((a, b) => b.p - a.p);
  for (const c of scored) {
    if (c.p < model.offer) break;
    if (out.some(o => o.ident === c.ident && !many.has(c.ident))) continue;
    if (out.some(o => overlaps(o, c) && !(o.ident === c.ident))) continue;
    /* Written unasked where the chance reaches the line drawn from the person's notes; where too few notes were that sure to
       draw it, where today's rule writes it. What is read by meaning is never written unasked (it is offered: as before). */
    const auto = !c.hows?.has('meaning') && (model.write != null ? c.p >= model.write : !!c.oldAuto);
    const { f, hows, kind, first, oldAuto, rivals, spread, ...rest } = c;
    out.push({ ...rest, auto });
  }
  return out;
}
function rowsOf(bullets) { return bullets.flatMap(b => b.cands.map((c, i) => b.labels[i] == null ? null : { x: features(c), y: b.labels[i] }).filter(Boolean)); }
function learn(bullets, as = {}) {
  const halves = [bullets.filter((b, i) => i % 2 === 0), bullets.filter((b, i) => i % 2 === 1)], scored = [];
  // each half's chances from the weights the other half taught: what the lines are drawn from, and what the test judges
  const held = halves.map((half, h) => { const w = fit(rowsOf(halves[1 - h]), as); return half.map(b => ({ b, w })); }).flat();
  for (const { b, w } of held) b.cands.forEach((c, i) => { if (b.labels[i] != null) scored.push({ p: sigmoid(dot(w, features(c))), y: b.labels[i] }); });
  const drawn = lines(scored), rows = rowsOf(bullets);
  return { model: { v: 1, names: NAMES, w: fit(rows, as), ...drawn, rows: rows.length }, held: held.map(({ b, w }) => ({ b, model: { w, ...drawn } })), scored };
}
// How often what was so sure was right, in bands of the chance: the person sees whether "80 in 100" was right 80 times in 100.
function bands(scored) {
  const edges = [0, .5, .7, .9, .98, 1.0001];
  return edges.slice(0, -1).map((low, i) => { const in_ = scored.filter(s => s.p >= low && s.p < edges[i + 1]); return { from: low, to: Math.min(1, edges[i + 1]), n: in_.length, right: in_.filter(s => s.y).length }; });
}
const api = { NAMES, HOWS, candidates, features, fit, chance, lines, choose, learn, bands };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).score = api;
})(typeof window !== 'undefined' ? window : globalThis);
