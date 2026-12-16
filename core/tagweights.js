/* The tag an untagged bullet's words read like, learned from the person's own tagged bullets ("Learned weights": of eleven ways
   compared on their notes it named the right tag first for 74 in 100 and was sure enough of 59 in 100 to say it alone, keeping
   to 9 right in 10; the way Auto-fill had, 27 and 12. The owner, 16 December 2026, asked whether Auto-fill should suggest tags
   this way, only where it is right 9 times in 10: "yes build it").
   Each word, and each piece of three to five letters of a word, gets a weight for each tag, learned by going through the
   bullets fifteen times and nudging the weights toward the bullet's own tag each time (softmax regression). How sure it may be
   before it speaks is learned from the same bullets: each fifth is told by weights learned on the other four, and the line is
   the least sureness at which 9 in 10 of what was at least that sure were right. No Logseq here.

   build(notes, { pause, seed, least, sure })   (a promise) -> model | null
       notes: [{ text, tags: [tag id] }], text as it reads (a link by its name), without the bullet's own tags. A tag with fewer
       than `least` (5) bullets is not learned (nor its bullets); with fewer than two tags left, null. A bullet of several tags is
       learned under the one with most bullets, and any of them counts as right. pause(): awaited between pieces of work, so
       Logseq keeps the screen.
       model: { tags: [tag id], line (Infinity where nothing was ever sure enough), notes, ... }
   tell(model, text) -> { tag, sure, second, sureEnough, words } | null
       tag: the likeliest tag; sure: its share, 0 to 1; second: the next; sureEnough: sure reaches the line; words: up to three
       of the text's words that point to the tag more than to any other, as written (lower case). null where no word of the text was ever seen.
   knows(model, tag) -> whether the tag was learned. */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;

const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’]*/gu;
const light = w => w.length >= 5 ? w.replace(/(?:ing|ed|(?<!s)s)$/u, '') : w;
// The words of a text, each with the form it is learned under (lower case, lightly stemmed; a number is '#').
function wordsIn(text) {
  return (String(text || '').match(WORD) || []).map(raw => { const low = raw.toLowerCase(); return { raw, form: /^\p{N}/u.test(low) ? '#' : light(low.replace(/['’]s$/u, '')) }; });
}
// What a text is learned by: its words, each once, and the pieces of three to five letters of each word with its edges marked.
function features(text) {
  const out = new Set(), list = wordsIn(text);
  for (const w of list) {
    out.add('w' + w.form);
    const s = ` ${w.raw.toLowerCase()} `;
    for (let n = 3; n <= 5; n++) for (let i = 0; i + n <= s.length; i++) out.add('g' + s.slice(i, i + n));
  }
  return { list: [...out], words: list };
}
// Work given back to the screen every 12 ms (pause: the caller's, awaited then).
const clock = () => (typeof performance !== 'undefined' ? performance : Date).now();
function pacer(pause) { let since = clock(); return async () => { if (pause && clock() - since > 12) { await pause(); since = clock(); } }; }
function random(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// Words too small to say why: never shown as the words that point to a tag (they are learned all the same).
const JOINING = new Set('a an the and or but nor of to for in on at by with from into onto about over under via per is was are were be been being am it its this that these those my our your their his her i we you they he she me us them him so as if then than not no yes up out off re vs too also just very can could will would should may might must do does did done has have had get got all any some what when where which who why how there here'.split(' '));
const EPOCHS = 15, RATE = 8, L2 = 1e-6, LEAST = 5, SURE = .9;   // the settings that did best on the public notes (tools/tagways.js)
const MOST_WEIGHTS = 6e6;   // at most so many weights (24 MB): past it, the pieces met in one bullet only are left out
/* The weights for these notes: notes [{ list: [feature], y }], T tags. Feature-major (a feature's weights for each tag side by
   side). A feature not in `index` is not learned, but counts in the bullet's length, as it does when a new bullet is told. */
async function train(rows, T, index, { seed = 13, pause } = {}) {
  const V = index.size, W = new Float32Array(V * T), b = new Float64Array(T), p = new Float64Array(T), rand = random(seed), give = pacer(pause);
  const xs = [];
  for (const r of rows) { const idx = r.list.map(f => index.get(f)).filter(i => i != null); xs.push({ idx: Int32Array.from(idx), scale: 1 / Math.sqrt(r.list.length || 1) }); if ((xs.length & 63) === 0) await give(); }
  const order = [...rows.keys()];
  let step = 0;
  for (let e = 0; e < EPOCHS; e++) {
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (let k = 0; k < order.length; k++) {
      const i = order[k], { idx, scale } = xs[i], rate = RATE / (1 + step++ / rows.length);
      for (let t = 0; t < T; t++) p[t] = b[t];
      for (const f of idx) { const base = f * T; for (let t = 0; t < T; t++) p[t] += W[base + t] * scale; }
      let most = -Infinity; for (let t = 0; t < T; t++) if (p[t] > most) most = p[t];
      let sum = 0; for (let t = 0; t < T; t++) { p[t] = Math.exp(p[t] - most); sum += p[t]; }
      for (let t = 0; t < T; t++) {
        const g = p[t] / sum - (t === rows[i].y ? 1 : 0); if (Math.abs(g) < 1e-4) continue;
        b[t] -= rate * g * .1;
        for (const f of idx) { const at = f * T + t; W[at] -= rate * (g * scale + L2 * W[at]); }
      }
      if ((k & 7) === 7) await give();
    }
    await give();
  }
  return { T, W, b, index };
}
// Each tag's share for a text's features (null where none was learned), and the index of each learned feature that is a word.
function shares(m, list) {
  const idx = list.map(f => m.index.get(f)).filter(i => i != null);
  if (!idx.length) return null;
  const scale = 1 / Math.sqrt(list.length), s = Float64Array.from(m.b);
  for (const f of idx) { const base = f * m.T; for (let t = 0; t < m.T; t++) s[t] += m.W[base + t] * scale; }
  let most = -Infinity; for (const v of s) if (v > most) most = v;
  let sum = 0; for (let t = 0; t < m.T; t++) { s[t] = Math.exp(s[t] - most); sum += s[t]; }
  for (let t = 0; t < m.T; t++) s[t] /= sum;
  return s;
}
const firstTwo = s => { let a = -1, b = -1; for (let t = 0; t < s.length; t++) { if (a < 0 || s[t] > s[a]) { b = a; a = t; } else if (b < 0 || s[t] > s[b]) b = t; } return [a, b]; };
// The least sureness at which `sure` of what is at least that sure is right, over ten answers at least; notes as sure as each
// other are all said or all left. Infinity where none is.
function line(told, sure = SURE) {
  const sorted = told.slice().sort((a, b) => b.sure - a.sure);
  let right = 0, at = Infinity;
  sorted.forEach((x, i) => { right += x.right ? 1 : 0; if (i >= 9 && right / (i + 1) >= sure && (i === sorted.length - 1 || sorted[i + 1].sure < x.sure)) at = x.sure; });
  return at;
}
// The features learned: every one, unless that makes too many weights; then those met in two bullets at least.
async function indexOf(rows, T, give) {
  const seen = new Map();
  for (let i = 0; i < rows.length; i++) { for (const f of rows[i].list) seen.set(f, (seen.get(f) || 0) + 1); if ((i & 63) === 63 && give) await give(); }
  let keep = [...seen.keys()];
  if (keep.length * T > MOST_WEIGHTS) keep = keep.filter(f => seen.get(f) > 1 || f[0] === 'w');
  if (keep.length * T > MOST_WEIGHTS) keep = keep.filter(f => seen.get(f) > 1);
  if (keep.length * T > MOST_WEIGHTS) keep = keep.sort((x, y) => seen.get(y) - seen.get(x)).slice(0, Math.floor(MOST_WEIGHTS / T));
  return new Map(keep.map((f, i) => [f, i]));
}
async function build(notes, { pause, seed = 7, least = LEAST, sure = SURE, folds = 5 } = {}) {
  const count = new Map(), give = pacer(pause);
  for (const n of notes) for (const t of new Set(n.tags || [])) count.set(t, (count.get(t) || 0) + 1);
  const tags = [...count.keys()].filter(t => count.get(t) >= least), at = new Map(tags.map((t, i) => [t, i]));
  if (tags.length < 2) return null;
  // each bullet learned under its tag with the most bullets; any of its learned tags counts as right
  const rows = [];
  for (const n of notes) {
    const own = [...new Set(n.tags || [])].filter(t => at.has(t)).sort((x, y) => count.get(y) - count.get(x)), list = own.length ? features(n.text).list : [];
    if (list.length) rows.push({ list, y: at.get(own[0]), truth: new Set(own.map(t => at.get(t))) });
    if ((rows.length & 63) === 0) await give();
  }
  if (new Set(rows.map(r => r.y)).size < 2) return null;
  const T = tags.length, rand = random(seed);
  // each tag's bullets dealt round the folds in a shuffled order, so each fold has some of each
  const fold = new Int32Array(rows.length), byTag = new Map();
  rows.forEach((r, i) => (byTag.get(r.y) || byTag.set(r.y, []).get(r.y)).push(i));
  let deal = 0;
  for (const list of byTag.values()) { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } for (const i of list) fold[i] = deal++ % folds; }
  const told = [];
  for (let f = 0; f < folds; f++) {
    const learn = rows.filter((_, i) => fold[i] !== f), m = await train(learn, T, await indexOf(learn, T, give), { seed: seed + f, pause });
    for (let i = 0; i < rows.length; i++) {
      if (fold[i] !== f) continue;
      const s = shares(m, rows[i].list); if (s) { const [top] = firstTwo(s); told.push({ sure: s[top], right: rows[i].truth.has(top) }); }
      if ((i & 63) === 63) await give();
    }
  }
  const m = await train(rows, T, await indexOf(rows, T, give), { seed, pause });
  return { ...m, tags, line: line(told, sure), notes: rows.length, tried: told.length, at };
}
function tell(m, text) {
  if (!m) return null;
  const { list, words } = features(text), s = shares(m, list);
  if (!s) return null;
  const [top, second] = firstTwo(s);
  // the words that point to the tag most: a word's weight for it over its weight for the other tag it points to most, so a word
  // two tags share says nothing
  const lean = new Map();
  for (const w of words) {
    const i = m.index.get('w' + w.form); if (i == null || lean.has(w.form)) continue;
    let rival = -Infinity; for (let t = 0; t < m.T; t++) if (t !== top && m.W[i * m.T + t] > rival) rival = m.W[i * m.T + t];
    lean.set(w.form, { raw: w.raw, by: m.W[i * m.T + top] - rival });
  }
  const pointing = [...lean.values()].filter(x => x.by > 0 && x.raw.length > 2 && !JOINING.has(x.raw.toLowerCase())).sort((a, b) => b.by - a.by).slice(0, 3).map(x => x.raw.toLowerCase());
  return { tag: m.tags[top], sure: s[top], second: second >= 0 ? m.tags[second] : null, sureEnough: s[top] >= m.line, words: pointing };
}
const knows = (m, tag) => !!m && m.at.has(tag);
// For the comparison of ways (tools/tagways.js): weights learned on notes [{ text, tag }] for tags [key] in that order, all of them
// learned; and each tag's share for a text, in that order (null where no word of it was learned).
async function learn(notes, keys, opts = {}) {
  const at = new Map(keys.map((k, i) => [k, i])), rows = notes.map(n => ({ list: features(n.text).list, y: at.get(n.tag) }));
  return train(rows, keys.length, await indexOf(rows, keys.length), opts);
}
const scores = (m, text) => shares(m, features(text).list);

const api = { build, tell, knows, features, line, learn, scores, LEAST, SURE };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).tagWeights = api;
})(typeof window !== 'undefined' ? window : globalThis);
