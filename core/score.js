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
                         what the other taught).
     labelOf(bullet, c)  1, 0 or null: whether one proposal is a value the person put there (what learning is told)
     relearn(bullets)    learn() again, and whether what it learned does better than the rules alone (used then only) */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const HOWS = ['label', 'id', 'email', 'name', 'money', 'number', 'date', 'cue', 'choice', 'habit', 'meaning', 'last'];
const KINDS = ['page', 'number', 'day', 'yes or no', 'choice', 'words'];
const RELATIONS = ['parent', 'ancestor', 'sibling', 'page', 'linked', 'co-linked', 'journal', 'on page'];   // core/context.js
const NAMES = ['bias', ...HOWS.map(h => 'by ' + h), 'by another rule', ...KINDS.map(k => 'kind ' + k), 'first', 'written by the old rule', 'rules agreeing',
  'rival values', 'other properties offered it', 'spelled with a slip', 'a number without its currency', 'waits', 'a sure habit', 'times held before', 'meaning score', 'from the words',
  'the plain rules gave it', 'the plain rules alone gave it', 'the plain rules would take it',
  ...RELATIONS.map(r => 'near: ' + r), 'neighbours holding it', 'neighbours holding another', 'how often such a neighbour agreed', 'notes that was counted on',
  // core/frames.js FEATURES, in its order: kept here as names, so a model's numbers stay readable
  'grammar: the words stand in a part of the sentence', 'grammar: how often that part held this property', 'grammar: notes that was counted on',
  'grammar: the verb is denied', 'grammar: a pronoun stands where this would go', 'grammar: a note with no verb'];
const GRAMMAR = 6;   // the last six: c.g, from core/frames.js weigh()
// OFFER_LEAST: the line for offering is never drawn under this, however few notes it is drawn from (in a run of 6 December
// 2026 on 26 proposals it fell to 16 in 100).
const WRITE = .98, OFFER = .7, LEAST = 10, OFFER_LEAST = .5;

const kindOf = (prop, choices) => choices && choices.has(prop.ident) ? 'choice' : ({ node: 'page', number: 'number', date: 'day', checkbox: 'yes or no', default: 'words' })[prop?.type] || 'words';
const keyOf = v => `${v.ident}\u0000${typeof v.value === 'object' ? JSON.stringify(v.value) : String(v.value)}`;

/* proposed: the sentence reader's rules', each with how; more.plain: the plainer rules' (as up to 0.42.4), more.plainToday what
   those would give; more.near: core/context.js's. A value proposed by the neighbours alone carries their label and no stretch
   of the words. */
function candidates(proposed, today, props, choices, more = {}) {
  const byKey = new Map(), taken = new Set((today || []).map(keyOf)), autos = new Set((today || []).filter(v => v.auto).map(keyOf)), plainTaken = new Set((more.plainToday || []).map(keyOf));
  const take = (v, from) => {
    const key = keyOf(v), had = byKey.get(key);
    if (!had) { byKey.set(key, { ...v, ...(v.at != null ? { atIn: from } : {}), hows: new Set(from === 'plain' ? [] : [v.how]), from: new Set([from]), f: { ...(v.f || {}), rel: { ...(v.f?.rel || {}) } } }); return; }
    if (from !== 'plain') had.hows.add(v.how);
    had.from.add(from);
    for (const [name, n] of Object.entries(v.f || {})) {
      if (name === 'rel') { for (const [r, c] of Object.entries(n)) had.f.rel[r] = (had.f.rel[r] || 0) + c; continue; }
      had.f[name] = typeof n === 'number' ? Math.max(had.f[name] || 0, n) : !!(had.f[name] || n);
    }
    if (had.at == null && v.at != null) Object.assign(had, { at: v.at, end: v.end, label: v.label, how: v.how, atIn: from });
  };
  for (const v of proposed || []) take(v, 'reader');
  for (const v of more.plain || []) take(v, 'plain');
  for (const v of more.near || []) take(v, 'near');
  const list = [...byKey.values()], kinds = new Map((props || []).map(p => [p.ident, kindOf(p, choices)]));
  for (const c of list) {
    c.kind = kinds.get(c.ident) || 'words';
    c.first = taken.has(keyOf(c));
    c.oldAuto = autos.has(keyOf(c));
    c.plainFirst = plainTaken.has(keyOf(c));
    if (!c.hows.size) c.hows.add(c.how);   // given by the plain rules alone: its rule is still said
    c.rivals = new Set(list.filter(o => o.ident === c.ident && o !== c).map(keyOf)).size;
    c.spread = new Set(list.filter(o => o.ident !== c.ident && String(o.value) === String(c.value)).map(o => o.ident)).size;
  }
  // one that today's rules gave but propose did not (it should not happen): kept, so the scorer never loses what is given today
  for (const v of today || []) if (!byKey.has(keyOf(v))) list.push({ ...v, hows: new Set([v.how]), from: new Set(['reader']), f: {}, kind: kinds.get(v.ident) || 'words', first: true, oldAuto: !!v.auto, rivals: 0, spread: 0 });
  return list;
}
function features(c) {
  const f = c.f || {}, hows = c.hows || new Set([c.how]);
  return [1, ...HOWS.map(h => hows.has(h) ? 1 : 0), [...hows].some(h => !HOWS.includes(h)) ? 1 : 0, ...KINDS.map(k => c.kind === k ? 1 : 0),
    c.first ? 1 : 0, c.oldAuto ? 1 : 0, Math.log1p(Math.max(0, hows.size - 1)), Math.log1p(c.rivals || 0), Math.log1p(c.spread || 0),
    f.spelled ? 1 : 0, f.bare ? 1 : 0, f.wait ? 1 : 0, f.sure ? 1 : 0, Math.log1p(f.times || 0), Math.min(1, f.score || 0), c.at != null ? 1 : 0,
    c.from?.has('plain') ? 1 : 0, c.from?.has('plain') && !c.from.has('reader') ? 1 : 0, c.plainFirst ? 1 : 0,
    ...RELATIONS.map(r => Math.log1p(f.rel?.[r] || 0)), Math.log1p(f.rel ? f.holders || 0 : 0), Math.log1p(f.against || 0), f.share || 0, Math.log1p(f.counted || 0),
    ...(c.g && c.g.length === GRAMMAR ? c.g : new Array(GRAMMAR).fill(0))];
}
const sigmoid = z => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));
const dot = (w, x) => { let z = 0; for (let i = 0; i < x.length; i++) z += (w[i] || 0) * x[i]; return z; };
// Plain gradient descent on the log loss, the whole set each round, a little pull of each weight towards 0 so a feature seen
// a few times only cannot run away with it. A few thousand rows of thirty numbers: milliseconds.
// A row may weigh more than one (rows[i].w: a value taken back, which was written unasked, weighs 2).
function fit(rows, as = {}) {
  const { rounds = 400, rate = .5, pull = .01 } = as, n = rows.reduce((t, r) => t + (r.w || 1), 0), d = NAMES.length, w = new Array(d).fill(0);
  if (!n) return w;
  for (let r = 0; r < rounds; r++) {
    const g = new Array(d).fill(0);
    for (const { x, y, w: weight = 1 } of rows) { const e = (sigmoid(dot(w, x)) - y) * weight; for (let i = 0; i < d; i++) g[i] += e * x[i]; }
    for (let i = 0; i < d; i++) w[i] -= rate * (g[i] / n + (i ? pull * w[i] : 0));
  }
  return w;
}
const chance = (model, c) => sigmoid(dot(model.w, c.x || features(c)));   // c.x: its numbers, where they were kept
function lines(scored) {
  const sorted = [...scored].sort((a, b) => b.p - a.p), at = need => { let right = 0, best = null; sorted.forEach((one, i) => { right += one.y; if (sorted[i + 1]?.p !== one.p && i + 1 >= LEAST && right / (i + 1) >= need) best = one.p; }); return best; };   // only where all that were as sure are counted
  return { write: at(WRITE), offer: Math.max(OFFER_LEAST, at(OFFER) ?? OFFER_LEAST) };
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
    const { f, hows, from, kind, first, oldAuto, plainFirst, rivals, spread, x, ...rest } = c;
    out.push({ ...rest, auto, p: c.p, x: x || features(c) });
  }
  return out;
}
// b.weights[i]: how much a row weighs (a value taken back: 2), where given.
function rowsOf(bullets) { return bullets.flatMap(b => b.cands.map((c, i) => b.labels[i] == null ? null : { x: c.x || features(c), y: b.labels[i], w: b.weights?.[i] || 1 }).filter(Boolean)); }
function learn(bullets, as = {}) {
  const side = (b, i) => i % 2, halves = [bullets.filter((b, i) => side(b, i) === 0), bullets.filter((b, i) => side(b, i) === 1)], scored = [];
  // each half's chances from the weights the other half taught: what the lines are drawn from, and what compare() judges
  const held = halves.map((half, h) => { const w = fit(rowsOf(halves[1 - h]), as); return half.map(b => ({ b, w })); }).flat();
  for (const { b, w } of held) b.cands.forEach((c, i) => { if (b.labels[i] != null) scored.push({ p: sigmoid(dot(w, c.x || features(c))), y: b.labels[i] }); });
  const drawn = lines(scored);
  const rows = rowsOf(bullets);
  return { model: { v: 4, names: NAMES, w: fit(rows, as), ...drawn, rows: rows.length }, held: held.map(({ b, w }) => ({ b, model: { w, ...drawn } })), scored };
}
/* A bullet kept to learn from again later, as numbers and the values proposed (kept on this Mac only, never in a report):
   pack(cands) -> [{ ident, value, x, at, end, m: read by meaning, o: written by today's rule, t: today's rule takes it }].
   unpack(packed) -> candidates choose() and learn() read. */
const round = n => Math.round(n * 1000) / 1000;
const pack = cands => cands.map(c => ({ ident: c.ident, value: c.value, x: (c.x || features(c)).map(round), ...(c.at != null ? { at: c.at, end: c.end } : {}), ...(c.hows?.has('meaning') ? { m: 1 } : {}), ...(c.oldAuto ? { o: 1 } : {}), ...(c.first ? { t: 1 } : {}) }));
const unpack = packed => (packed || []).filter(c => Array.isArray(c.x) && c.x.length === NAMES.length).map(c => ({ ident: c.ident, value: c.value, x: c.x, at: c.at, end: c.end, hows: new Set(c.m ? ['meaning'] : []), oldAuto: !!c.o, first: !!c.t }));
/* Today's rules against weights learned, on bullets whose proposals are known right or wrong (labels), each property judged
   once: what would be written (or, where nothing would, offered) is right where every value of it is right, wrong where one
   is wrong; a property with no known value is not judged. -> { today: counts, learned: counts }, counts { writtenRight,
   writtenWrong, offeredRight, offeredWrong }. A model that gives more right without writing more wrong does better
   (better()). */
function judgeOne(given, b, counts) {
  const label = new Map(b.cands.map((c, i) => [keyOf(c), b.labels[i]]));
  for (const ident of new Set(given.map(v => v.ident))) {
    const all = given.filter(v => v.ident === ident), written = all.some(v => v.auto), read = written ? all.filter(v => v.auto) : all, ys = read.map(v => label.get(keyOf(v)));
    if (ys.some(y => y == null)) continue;
    const right = ys.every(y => y === 1);
    counts[(written ? 'written' : 'offered') + (right ? 'Right' : 'Wrong')]++;
  }
}
const zero = () => ({ writtenRight: 0, writtenWrong: 0, offeredRight: 0, offeredWrong: 0 });
function compare(held) {
  const today = zero(), learned = zero();
  for (const { b, model } of held) {
    judgeOne(b.cands.filter(c => c.first).map(c => ({ ident: c.ident, value: c.value, auto: !!c.oldAuto })), b, today);
    judgeOne(choose(model, b.cands, []), b, learned);
  }
  return { today, learned };
}
const right = c => c.writtenRight + (c.suggestedRight ?? c.offeredRight);
const wrongWritten = c => c.writtenWrong;
const wrong = c => c.writtenWrong + (c.suggestedWrong ?? c.offeredWrong);
const better = (learned, today) => (right(learned) > right(today) && wrongWritten(learned) <= wrongWritten(today)) || (right(learned) === right(today) && wrongWritten(learned) <= wrongWritten(today) && wrong(learned) < wrong(today));
// Learning again from all that is known (the bullets left since, with what the person did, and any the Auto-fill test kept): the
// model, and whether it does better than today's rules on bullets it did not learn from.
function relearn(bullets, as = {}) {
  const usable = bullets.filter(b => b.labels.some(y => y != null));
  if (usable.length < 4) return null;
  const { model, held } = learn(usable, as), { today, learned } = compare(held);
  return { model: { ...model, used: better(learned, today) }, today, learned };
}
/* What one proposal would have been, held against what the person put there, to learn from: 1 where it is a value they put
   under that property, 0 where they put other values there or put this one under another property, null where it cannot be
   told (a property left empty, one the plugin wrote itself, or of a type Auto-fill never fills). bullet: { props, choices,
   truth: ident -> [{ value }], skip: Set(ident) }. */
const FILLS = ['node', 'number', 'date', 'checkbox', 'default'];
const flat = v => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const same = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-9 : typeof a === 'boolean' || typeof b === 'boolean' ? a === b : flat(a) === flat(b);
function labelOf(b, v) {
  const truth = b.truth || new Map(), skip = b.skip || new Set(), prop = (b.props || []).find(p => p.ident === v.ident);
  if (skip.has(v.ident) || !prop || !(b.choices?.has(prop.ident) || FILLS.includes(prop.type))) return null;
  const mine = truth.get(v.ident);
  if (mine && mine.length) return mine.some(m => same(m.value, v.value)) ? 1 : 0;
  return [...truth].some(([ident, values]) => ident !== v.ident && !skip.has(ident) && values.some(m => same(m.value, v.value))) ? 0 : null;
}
const api = { NAMES, HOWS, candidates, features, fit, chance, lines, choose, learn, labelOf, pack, unpack, compare, better, relearn, OFFER_LEAST };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).score = api;
})(typeof window !== 'undefined' ? window : globalThis);
