/* Ways of telling which tag a note belongs to, from what the person's tagged notes say, each measured the same way (the owner,
   16 December 2026: "create a set of different approaches and statistical methods to associate meaning with tags, then test
   them over a large sample size, then we will compare results", and "the notes should be a mix of short, medium, long").
   No Logseq here and nothing downloaded: run on public notes (tools/tagways-bench.js), and once on the person's own notes by a
   command released in 0.83.0 only, which copied counts alone and was taken out again in 0.84.0 once they had pasted them. It
   stands among the tools, out of the plugin, until a way of it is chosen for Auto-fill.

   A note:  { text, tag, tags?: [tag], links?: [id], linkedTags?: { id: [tag] }, up?: [tag] (the tags of the note above it), page?: id,
            day?: 0..6, hour?: 0..23 }
            tag: any key (a tag's id), the one it is learned under; tags: all of its own, any of which is right; text: the words as
            they read (a link by its name), without its own tags
   A way:   { key, name, train(notes, tags) -> model, rank(model, note) -> { scores: Float64Array (one per tag, higher likelier),
            conf } | null (nothing to say) }; tags: [{ key, title }] in a fixed order, scores in that order.
   WAYS     the ways, in the order they were proposed to the owner, then the two to measure against (today's, the commonest tag)
   bench(notes, { tags, folds, ways, seed, stack, pause, facts })   (a promise) each note's tag hidden in turn (folds: trained on the
            other folds), every way asked: [{ tag, truth, band, by: way key -> { top, second, conf } }]. stack: All together learns from
            the others (true by default). pause(): awaited between pieces of work, so Logseq stays free to draw. facts: { byTag,
            props, plain } for today's way, as Auto-fill has them (tags: [{ key, title, parents: [key] }])
   tally(results, ways, { sure, near })   counts per way and band: right first, right in two, and, at the line where nine in ten of what
            it says are right (drawn on one half of the notes, counted on the other, and the other way round), how many it tags
            right, wrong, and leaves alone; near(a, b): a tag above or under the right one, counted apart. Counts only: never a word or
            a tag's name.
   report(counts, about)   the counts as a page of text (markdown tables), to paste to a language model. */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const Kind = () => node ? require('../core/extract.js') : root.PluginDoor.extract;

// ---------------------------------------------------------------- reading a note
const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’]*/gu;
const light = w => w.length >= 5 ? w.replace(/(?:ing|ed|(?<!s)s)$/u, '') : w;
// A note's words, lower case and lightly stemmed; a number is one word, '#', whatever its figures.
function words(text) {
  return (String(text || '').toLowerCase().match(WORD) || []).map(w => /^\p{N}/u.test(w) ? '#' : light(w.replace(/['’]s$/u, '')));
}
const uniq = list => [...new Set(list)];
// How long a note is, as the owner asked them mixed: short (8 words or fewer), medium (9 to 40), long (more).
function band(text) { const n = String(text || '').split(/\s+/).filter(Boolean).length; return n <= 8 ? 'short' : n <= 40 ? 'medium' : 'long'; }
const BANDS = ['short', 'medium', 'long'];
// The best two of a row of scores, and by how much the first leads.
function best(scores) {
  let a = -1, b = -1;
  for (let i = 0; i < scores.length; i++) { if (a < 0 || scores[i] > scores[a]) { b = a; a = i; } else if (b < 0 || scores[i] > scores[b]) b = i; }
  return { top: a, second: b, lead: b >= 0 ? scores[a] - scores[b] : Infinity };
}
// Log scores to shares that add up to one.
function shares(logs) {
  let most = -Infinity; for (const v of logs) if (v > most) most = v;
  const out = new Float64Array(logs.length); let sum = 0;
  for (let i = 0; i < logs.length; i++) { out[i] = Math.exp(logs[i] - most); sum += out[i]; }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}
// A seeded order, so two runs on the same notes give the same counts.
function random(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function gauss(rand) { const u = rand() || 1e-12, v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// ---------------------------------------------------------------- 1. word counts (naive Bayes)
// Which tag's notes use these words most often: each word counted once a note, a little added to every count (ALPHA) so a word a
// tag never used does not rule it out.
const ALPHA = .3;
const wordCounts = {
  key: 'counts', name: 'Word counts',
  train(notes, tags) {
    const T = tags.length, at = new Map(tags.map((t, i) => [t.key, i])), by = new Map(), total = new Float64Array(T), size = new Float64Array(T);
    for (const n of notes) {
      const t = at.get(n.tag); size[t]++;
      for (const w of uniq(words(n.text))) { let row = by.get(w); if (!row) by.set(w, row = new Float64Array(T)); row[t]++; total[t]++; }
    }
    const V = by.size, prior = Float64Array.from(size, s => Math.log((s + 1) / (notes.length + T))), norm = Float64Array.from(total, s => Math.log(s + ALPHA * V));
    return { T, by, prior, norm };
  },
  rank(m, note) {
    const scores = Float64Array.from(m.prior);
    let known = 0;
    for (const w of uniq(words(note.text))) { const row = m.by.get(w); if (!row) continue; known++; for (let t = 0; t < m.T; t++) scores[t] += Math.log(row[t] + ALPHA); }
    if (!known) return null;
    for (let t = 0; t < m.T; t++) scores[t] -= known * m.norm[t];
    const p = shares(scores);
    return { scores, conf: p[best(scores).top] };
  },
};

// ---------------------------------------------------------------- 2. the most similar old notes (the plugin's look-alike engine)
// The notes nearest by their words, a rare word weighing more; each votes for its tag with the square of its likeness. This is
// how Auto-fill finds values like last time (core/read-engine.js), here asked for the tag.
const Engine = () => node ? require('../core/read-engine.js') : root.PluginDoor.readEngine;
const similar = {
  key: 'similar', name: 'Rare words count more',
  train(notes, tags) {
    const E = Engine(), at = new Map(tags.map((t, i) => [t.key, i]));
    const index = E.buildIndex(notes.map((n, i) => ({ id: i, tag: at.get(n.tag), tokens: E.tokensOf(n.text, [], [], E.DEFAULT_LIMITS) })));
    return { T: tags.length, index, E };
  },
  rank(m, note) {
    const near = m.E.neighbours(m.index, m.E.tokensOf(note.text, [], [], m.E.DEFAULT_LIMITS), { k: 10 });
    if (!near.length) return null;
    const scores = new Float64Array(m.T); let sum = 0;
    for (const { entry, sim } of near) { scores[entry.tag] += sim * sim; sum += sim * sim; }
    const { top } = best(scores);
    return { scores, conf: (sum ? scores[top] / sum : 0) * near[0].sim };
  },
};

// ---------------------------------------------------------------- 3. word pieces (letters three to five at a time)
// Each word cut into its runs of three, four and five letters (" elec", "elect", "lectr"…), so a shortened word or a slip still
// shares most of its pieces; rare pieces weigh more. A tag is the average of its notes; the note goes to the tag it points most
// alike (cosine).
function pieces(text) {
  const out = new Map();
  for (const w of String(text || '').toLowerCase().match(WORD) || []) {
    const s = ` ${w} `;
    for (let n = 3; n <= 5; n++) for (let i = 0; i + n <= s.length; i++) { const g = s.slice(i, i + n); out.set(g, (out.get(g) || 0) + 1); }
  }
  return out;
}
function weighed(counts, idf, unknown) {
  const v = new Map(); let sum = 0;
  for (const [g, c] of counts) { const w = (1 + Math.log(c)) * (idf.get(g) ?? unknown); if (!w) continue; v.set(g, w); sum += w * w; }
  const len = Math.sqrt(sum) || 1;
  for (const [g, w] of v) v.set(g, w / len);
  return v;
}
const wordPieces = {
  key: 'pieces', name: 'Word pieces',
  train(notes, tags) {
    const T = tags.length, at = new Map(tags.map((t, i) => [t.key, i])), bags = notes.map(n => pieces(n.text)), df = new Map();
    for (const bag of bags) for (const g of bag.keys()) df.set(g, (df.get(g) || 0) + 1);
    const idf = new Map(); for (const [g, d] of df) if (d >= 2) idf.set(g, Math.log(notes.length / d));
    const sums = Array.from({ length: T }, () => new Map());
    bags.forEach((bag, i) => { const sum = sums[at.get(notes[i].tag)]; for (const [g, w] of weighed(bag, idf, 0)) sum.set(g, (sum.get(g) || 0) + w); });
    const centres = sums.map(sum => { let len = 0; for (const w of sum.values()) len += w * w; len = Math.sqrt(len) || 1; for (const [g, w] of sum) sum.set(g, w / len); return sum; });
    return { T, idf, centres };
  },
  rank(m, note) {
    const v = weighed(pieces(note.text), m.idf, 0);
    if (!v.size) return null;
    const scores = new Float64Array(m.T);
    for (let t = 0; t < m.T; t++) { const c = m.centres[t]; let dot = 0; for (const [g, w] of v) { const x = c.get(g); if (x) dot += w * x; } scores[t] = dot; }
    return { scores, conf: best(scores).lead };
  },
};

// ---------------------------------------------------------------- 4. shares the most text (each tag's letters, as compression reads them)
// Each tag learns how its notes run, letter by letter: after "ele", how often "c" comes. A note goes to the tag whose notes
// foretell its letters best, which is what a compressor does with the text it has seen (the fewer bits it needs to say the note,
// the more the note shares with it). Witten-Bell: what a longer run has not seen is said by the shorter one, by how many
// different letters followed it. Runs of up to four letters before the one foretold.
const ORDER = 5, LETTERS = 64, READ = 600;
const flat = text => String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
const shared = {
  key: 'shared', name: 'Shares the most text',
  train(notes, tags) {
    const T = tags.length, at = new Map(tags.map((t, i) => [t.key, i])), grams = new Map(), size = new Float64Array(T);
    for (const n of notes) {
      const t = at.get(n.tag), s = ' ' + flat(n.text).slice(0, 2 * READ); size[t]++;
      for (let i = 1; i < s.length; i++) for (let k = 1; k <= ORDER && i - k + 1 >= 0; k++) {
        const g = s.slice(i - k + 1, i + 1); let row = grams.get(g);
        if (!row) grams.set(g, row = new Map());
        row.set(t, (row.get(t) || 0) + 1);
      }
    }
    // Each run before a letter: per tag, how often it was followed by anything, and by how many different letters.
    const ctx = new Map();
    for (const [g, row] of grams) {
      const h = g.slice(0, -1); let c = ctx.get(h);
      if (!c) ctx.set(h, c = new Map());
      for (const [t, n] of row) { const was = c.get(t) || [0, 0]; was[0] += n; was[1]++; c.set(t, was); }
    }
    const pack = map => { const out = []; for (const [t, v] of map) out.push(t, ...(Array.isArray(v) ? v : [v])); return out; };
    const g2 = new Map(), c2 = new Map();
    for (const [g, row] of grams) g2.set(g, pack(row));
    for (const [h, row] of ctx) c2.set(h, pack(row));
    return { T, grams: g2, ctx: c2, prior: Float64Array.from(size, s => Math.log((s + 1) / (notes.length + T))) };
  },
  rank(m, note) {
    const s = ' ' + flat(note.text).slice(0, READ);
    if (s.length < 3) return null;
    const T = m.T, logs = Float64Array.from(m.prior), p = new Float64Array(T), here = new Float64Array(T);
    for (let i = 1; i < s.length; i++) {
      p.fill(1 / LETTERS);
      for (let k = 1; k <= ORDER && i - k + 1 >= 0; k++) {
        const h = s.slice(i - k + 1, i), c = m.ctx.get(h);
        if (!c) break;
        const g = m.grams.get(h + s[i]);
        if (g) for (let j = 0; j < g.length; j += 2) here[g[j]] = g[j + 1];
        for (let j = 0; j < c.length; j += 3) { const t = c[j], seen = c[j + 1], kinds = c[j + 2]; p[t] = (here[t] + kinds * p[t]) / (seen + kinds); }
        if (g) for (let j = 0; j < g.length; j += 2) here[g[j]] = 0;
      }
      for (let t = 0; t < T; t++) logs[t] += Math.log(p[t]);
    }
    // the lead in bits a letter, so a long note's lead is not larger only for its length
    const { lead } = best(logs);
    return { scores: logs, conf: lead / s.length };
  },
};

// ---------------------------------------------------------------- 5. telling words
// A word tells a tag where most of the notes that hold it are that tag's (six in ten at least, two notes at least). Only telling
// words count; a note with none is left alone.
const telling = {
  key: 'telling', name: 'Telling words',
  train(notes, tags) {
    const T = tags.length, at = new Map(tags.map((t, i) => [t.key, i])), by = new Map();
    for (const n of notes) { const t = at.get(n.tag); for (const w of uniq(words(n.text))) { let row = by.get(w); if (!row) by.set(w, row = new Float64Array(T + 1)); row[t]++; row[T]++; } }
    const tells = new Map();
    for (const [w, row] of by) {
      if (row[T] < 2 || w === '#') continue;
      for (let t = 0; t < T; t++) if (row[t] >= 2 && row[t] / row[T] >= .6) { tells.set(w, [t, (row[t] / row[T]) * Math.log(1 + row[t])]); break; }
    }
    return { T, tells };
  },
  rank(m, note) {
    const scores = new Float64Array(m.T); let any = false;
    for (const w of uniq(words(note.text))) { const told = m.tells.get(w); if (told) { scores[told[0]] += told[1]; any = true; } }
    if (!any) return null;
    return { scores, conf: best(scores).lead };
  },
};

// ---------------------------------------------------------------- 6. words that go together (latent meaning, from the notes alone)
// Words that keep the same company are taken as near in meaning ("invoice" and "bill" both come with "due", "paid", "amount"):
// the notes' words are folded into a few hundred directions that carry most of what tells notes apart (a truncated singular
// value decomposition of the word-and-note table, found by random projection), and notes are compared there. The nearest ten
// vote as in 2.
const DIMS = 128;
function orthonormal(cols, rows, k) {   // columns of a rows×k matrix (column j at j*rows) made orthonormal, in place
  for (let j = 0; j < k; j++) {
    const a = cols.subarray(j * rows, (j + 1) * rows);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < j; i++) {
      const b = cols.subarray(i * rows, (i + 1) * rows); let dot = 0;
      for (let r = 0; r < rows; r++) dot += a[r] * b[r];
      for (let r = 0; r < rows; r++) a[r] -= dot * b[r];
    }
    let len = 0; for (let r = 0; r < rows; r++) len += a[r] * a[r];
    len = Math.sqrt(len) || 1; for (let r = 0; r < rows; r++) a[r] /= len;
  }
}
function jacobi(A, n) {   // eigenvectors of a symmetric n×n matrix (row-major), by rotation; answers { values, vectors (column j at j*n) }
  const V = new Float64Array(n * n); for (let i = 0; i < n; i++) V[i * n + i] = 1;
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i * n + j] * A[i * n + j];
    if (off < 1e-18) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      const apq = A[p * n + q]; if (Math.abs(apq) < 1e-15) continue;
      const theta = (A[q * n + q] - A[p * n + p]) / (2 * apq), t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = A[k * n + p], akq = A[k * n + q]; A[k * n + p] = c * akp - s * akq; A[k * n + q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p * n + k], aqk = A[q * n + k]; A[p * n + k] = c * apk - s * aqk; A[q * n + k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k * n + p], vkq = V[k * n + q]; V[k * n + p] = c * vkp - s * vkq; V[k * n + q] = s * vkp + c * vkq; }
    }
  }
  const values = Float64Array.from({ length: n }, (_, i) => A[i * n + i]), vectors = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) vectors[j * n + i] = V[i * n + j];
  return { values, vectors };
}
const together = {
  key: 'together', name: 'Words that go together',
  train(notes, tags, opts = {}) {
    const rand = random(opts.seed || 11), at = new Map(tags.map((t, i) => [t.key, i])), N = notes.length;
    const bags = notes.map(n => { const c = new Map(); for (const w of words(n.text)) if (w !== '#') c.set(w, (c.get(w) || 0) + 1); return c; });
    const df = new Map(); for (const b of bags) for (const w of b.keys()) df.set(w, (df.get(w) || 0) + 1);
    const vocab = new Map(); for (const [w, d] of df) if (d >= 2 && d <= N / 2) vocab.set(w, vocab.size);
    const M = vocab.size, idf = new Float64Array(M); for (const [w, j] of vocab) idf[j] = Math.log(N / df.get(w));
    const rowOf = bag => { const idx = [], val = []; let len = 0; for (const [w, c] of bag) { const j = vocab.get(w); if (j == null) continue; const v = (1 + Math.log(c)) * idf[j]; idx.push(j); val.push(v); len += v * v; } len = Math.sqrt(len) || 1; return { idx, val: val.map(v => v / len) }; };
    const X = bags.map(rowOf), k = Math.max(2, Math.min(DIMS, Math.floor(N / 4), M - 1)), l = k + 10;
    if (M < 3 || N < 8) return { T: tags.length, vocab, idf, V: null, k: 0, docs: [], tags: [] };
    // Y = X Ω, then twice Y = X (Xᵀ Y), each time made orthonormal: the directions X stretches most.
    const Y = new Float64Array(N * l), Z = new Float64Array(M * l);
    const XtimesM = (from, to) => { to.fill(0); for (let i = 0; i < N; i++) { const { idx, val } = X[i]; for (let c = 0; c < l; c++) { let s = 0; const base = c * M; for (let e = 0; e < idx.length; e++) s += val[e] * from[base + idx[e]]; to[c * N + i] = s; } } };
    const XtTimes = (from, to) => { to.fill(0); for (let i = 0; i < N; i++) { const { idx, val } = X[i]; for (let c = 0; c < l; c++) { const y = from[c * N + i]; if (!y) continue; const base = c * M; for (let e = 0; e < idx.length; e++) to[base + idx[e]] += val[e] * y; } } };
    for (let i = 0; i < Z.length; i++) Z[i] = gauss(rand);
    XtimesM(Z, Y); orthonormal(Y, N, l);
    for (let it = 0; it < 2; it++) { XtTimes(Y, Z); orthonormal(Z, M, l); XtimesM(Z, Y); orthonormal(Y, N, l); }
    // B = Qᵀ X (l×M); its right singular vectors from the eigenvectors of B Bᵀ.
    XtTimes(Y, Z);   // Z column c = Xᵀ q_c, i.e. row c of B
    const BBt = new Float64Array(l * l);
    for (let a = 0; a < l; a++) for (let b = a; b < l; b++) { let s = 0; const A = a * M, B = b * M; for (let j = 0; j < M; j++) s += Z[A + j] * Z[B + j]; BBt[a * l + b] = BBt[b * l + a] = s; }
    const { values, vectors } = jacobi(BBt, l), order = [...values.keys()].sort((a, b) => values[b] - values[a]).slice(0, k);
    const V = new Float64Array(M * k);   // column d: Bᵀ u_d / σ_d
    order.forEach((e, d) => { const sigma = Math.sqrt(Math.max(values[e], 1e-12)); for (let j = 0; j < M; j++) { let s = 0; for (let c = 0; c < l; c++) s += Z[c * M + j] * vectors[e * l + c]; V[d * M + j] = s / sigma; } });
    const model = { T: tags.length, vocab, idf, V, k, M };
    model.docs = X.map(row => project(model, row)); model.tags = notes.map(n => at.get(n.tag));
    return model;
  },
  rank(m, note) {
    if (!m.V) return null;
    const bag = new Map(); for (const w of words(note.text)) if (w !== '#') bag.set(w, (bag.get(w) || 0) + 1);
    const idx = [], val = []; let len = 0;
    for (const [w, c] of bag) { const j = m.vocab.get(w); if (j == null) continue; const v = (1 + Math.log(c)) * m.idf[j]; idx.push(j); val.push(v); len += v * v; }
    if (!idx.length) return null;
    const z = project(m, { idx, val: val.map(v => v / Math.sqrt(len)) }), near = [];
    for (let i = 0; i < m.docs.length; i++) { const d = m.docs[i]; let s = 0; for (let e = 0; e < m.k; e++) s += z[e] * d[e]; near.push([s, i]); }
    near.sort((a, b) => b[0] - a[0]);
    const scores = new Float64Array(m.T); let sum = 0;
    for (const [s, i] of near.slice(0, 10)) if (s > 0) { scores[m.tags[i]] += s * s; sum += s * s; }
    if (!sum) return null;
    const { top } = best(scores);
    return { scores, conf: scores[top] / sum * Math.max(near[0][0], 0) };
  },
};
function project(m, { idx, val }) {
  const z = new Float64Array(m.k);
  for (let d = 0; d < m.k; d++) { let s = 0; const base = d * m.M; for (let e = 0; e < idx.length; e++) s += val[e] * m.V[base + idx[e]]; z[d] = s; }
  let len = 0; for (const x of z) len += x * x; len = Math.sqrt(len) || 1;
  for (let d = 0; d < m.k; d++) z[d] /= len;
  return z;
}

// ---------------------------------------------------------------- 7. links and place, no words
// The pages a note links (people, places, projects), the page it is on, the tags of the note above it: each votes for the tags
// of the other notes that share it, a page shared by few notes counting more.
const place = {
  key: 'place', name: 'Links and place',
  train(notes, tags) {
    const T = tags.length, at = new Map(tags.map((t, i) => [t.key, i])), by = new Map();
    const add = (key, t) => { let row = by.get(key); if (!row) by.set(key, row = new Float64Array(T + 1)); row[t]++; row[T]++; };
    for (const n of notes) { const t = at.get(n.tag); for (const key of marks(n)) add(key, t); }
    return { T, by, N: notes.length };
  },
  rank(m, note) {
    const scores = new Float64Array(m.T); let any = false;
    for (const key of marks(note)) {
      const row = m.by.get(key); if (!row) continue;
      const weight = Math.log(1 + m.N / row[m.T]);
      for (let t = 0; t < m.T; t++) if (row[t]) { scores[t] += weight * row[t] / row[m.T]; any = true; }
    }
    if (!any) return null;
    const { top } = best(scores); let sum = 0; for (const s of scores) sum += s;
    return { scores, conf: scores[top] / sum * Math.min(1, scores[top]) };
  },
};
function marks(n) { return uniq([...(n.links || []).map(l => 'l:' + l), ...(n.page != null ? ['p:' + n.page] : []), ...(n.up || []).map(t => 'u:' + t)]); }

// ---------------------------------------------------------------- 8. shape
// What the note looks like, not what it says: how long, whether it holds an amount, a number, a day, a question, a web link, an
// address, names written with capitals, "I" or "you", how many pages it links; and the day and hour it was written where known.
const MONTH = /\b(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sep(t|tember)?|oct(ober)?|nov(ember)?|dec(ember)?|monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|tomorrow|yesterday|tonight|next week|last week)\b|\b\d{1,2}\/\d{1,2}\b|\b\d{4}-\d{2}-\d{2}\b/i;
function shape(n) {
  const text = String(n.text || ''), caps = (text.match(/(?<=\S\s+)\p{Lu}\p{Ll}+/gu) || []).length, links = (n.links || []).length;
  const out = ['b:' + band(text), 'm:' + /[$€£]\s?\d|\b\d+\.\d{2}\b/.test(text), 'n:' + /\d/.test(text), 'd:' + MONTH.test(text), 'q:' + /\?/.test(text),
    'w:' + /https?:\/\/|www\./i.test(text), 'e:' + /\S+@\S+\.\w+/.test(text), 'c:' + (caps ? caps > 2 ? 3 : 1 : 0), 'i:' + /\b(i|my|me|i'm|i've)\b/i.test(text),
    'y:' + /\b(you|your)\b/i.test(text), 'x:' + /!/.test(text), 'l:' + (links ? links > 2 ? 3 : links : 0)];
  if (n.day != null) out.push('wd:' + n.day);
  if (n.hour != null) out.push('h:' + Math.floor(n.hour / 3));
  return out;
}
const shapeWay = {
  key: 'shape', name: 'Shape',
  train(notes, tags) {
    const T = tags.length, at = new Map(tags.map((t, i) => [t.key, i])), by = new Map(), size = new Float64Array(T);
    for (const n of notes) { const t = at.get(n.tag); size[t]++; for (const f of shape(n)) { let row = by.get(f); if (!row) by.set(f, row = new Float64Array(T)); row[t]++; } }
    return { T, by, size, prior: Float64Array.from(size, s => Math.log((s + 1) / (notes.length + T))) };
  },
  rank(m, note) {
    const scores = Float64Array.from(m.prior);
    for (const f of shape(note)) { const row = m.by.get(f); for (let t = 0; t < m.T; t++) scores[t] += Math.log(((row ? row[t] : 0) + 1) / (m.size[t] + 2)); }
    const p = shares(scores);
    return { scores, conf: p[best(scores).top] };
  },
};

// ---------------------------------------------------------------- 10. learned weights (a line drawn between tags, by logistic regression)
// Words and word pieces each get a weight for each tag, learned by going through the notes a few times and nudging the weights
// toward the right tag every time a note is read (softmax regression). Pieces share a fixed number of places (hashed).
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function features(text, bits) {
  const mask = (1 << bits) - 1, out = new Map();
  for (const w of uniq(words(text))) out.set(hash('w' + w) & mask, 1);
  for (const g of pieces(text).keys()) out.set(hash('g' + g) & mask, 1);
  const idx = Int32Array.from(out.keys()), scale = 1 / Math.sqrt(idx.length || 1);
  return { idx, scale };
}
const learned = {
  key: 'learned', name: 'Learned weights',
  train(notes, tags, opts = {}) {
    const T = tags.length, bits = T > 60 ? 16 : 18, D = 1 << bits, W = new Float32Array(T * D), b = new Float64Array(T);
    const at = new Map(tags.map((t, i) => [t.key, i])), xs = notes.map(n => features(n.text, bits)), ys = notes.map(n => at.get(n.tag));
    const rand = random(opts.seed || 13), order = [...notes.keys()], p = new Float64Array(T), EPOCHS = 15, L2 = 1e-6, RATE = 8;   // the best of seven settings tried on three samples
    let step = 0;
    for (let e = 0; e < EPOCHS; e++) {
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      for (const i of order) {
        const { idx, scale } = xs[i], rate = RATE / (1 + step++ / notes.length);
        let most = -Infinity;
        for (let t = 0; t < T; t++) { let s = b[t]; const base = t * D; for (const f of idx) s += W[base + f] * scale; p[t] = s; if (s > most) most = s; }
        let sum = 0; for (let t = 0; t < T; t++) { p[t] = Math.exp(p[t] - most); sum += p[t]; }
        for (let t = 0; t < T; t++) {
          const g = p[t] / sum - (t === ys[i] ? 1 : 0); if (Math.abs(g) < 1e-4) continue;
          const base = t * D; b[t] -= rate * g * .1;
          for (const f of idx) W[base + f] -= rate * (g * scale + L2 * W[base + f]);
        }
      }
    }
    return { T, D, bits, W, b };
  },
  rank(m, note) {
    const { idx, scale } = features(note.text, m.bits);
    if (!idx.length) return null;
    const scores = new Float64Array(m.T);
    for (let t = 0; t < m.T; t++) { let s = m.b[t]; const base = t * m.D; for (const f of idx) s += m.W[base + f] * scale; scores[t] = s; }
    const p = shares(scores);
    return { scores, conf: p[best(scores).top] };
  },
};

// ---------------------------------------------------------------- today's way, to measure against (core/extract.js kind)
// The plugin's own reading of an untagged bullet's tag, given the same notes: telling words (two notes at least, a fifth of the
// tag's, six in ten of the word's), the tag's name said in the words, and pages linked; it answers only where it is sure enough.
const today = {
  key: 'today', name: "Today's way",
  train(notes, tags, opts = {}) {
    const at = new Map(tags.map((t, i) => [t.key, i])), seen = new Map();
    const tagIndex = new Map(tags.map((t, i) => [i, { id: i, title: t.title || String(t.key), parents: (t.parents || []).map(k => at.get(k)).filter(p => p != null) }]));
    for (const n of notes) { const t = at.get(n.tag); (seen.get(t) || seen.set(t, []).get(t)).push(String(n.text)); }
    const linkedBy = new Map(); for (const n of notes) for (const l of n.links || []) { const by = linkedBy.get(l) || linkedBy.set(l, new Map()).get(l), t = at.get(n.tag); by.set(t, (by.get(t) || 0) + 1); }
    // the properties each tag gives (facts.byTag, by the tag's key), so a linked page that fits one counts as Auto-fill counts it
    const f = opts.facts || {}, byTag = new Map(); for (const [k, idents] of f.byTag || []) if (at.has(k)) byTag.set(at.get(k), idents);
    const props = new Map([...(f.props || new Map())].map(([ident, p]) => [ident, { ...p, range: (p.range || []).map(k => at.get(k)).filter(i => i != null) }]));
    return { T: tags.length, seen, tagIndex, linkedBy, byTag, props, plain: f.plain || [], at };
  },
  rank(m, note) {
    const linked = (note.links || []).map(id => ({ id, tags: ((note.linkedTags || {})[id] || []).map(k => m.at.get(k)).filter(i => i != null) }));
    const found = Kind().kind({ text: note.text, linked, tagIndex: m.tagIndex, props: m.props, byTag: m.byTag, seen: m.seen, plain: m.plain, linkedBy: m.linkedBy });
    if (!found) return null;
    const scores = new Float64Array(m.T).fill(-1); scores[found.tag] = found.score;
    return { scores, conf: found.score, only: true };
  },
};
// The commonest tag, every time: what a way must beat to have learned anything.
const commonest = {
  key: 'commonest', name: 'Commonest tag',
  train(notes, tags) { const at = new Map(tags.map((t, i) => [t.key, i])), size = new Float64Array(tags.length); for (const n of notes) size[at.get(n.tag)]++; return { size }; },
  rank(m) { return { scores: Float64Array.from(m.size), conf: 0 }; },
};

// ---------------------------------------------------------------- 9. all together
// A judge that learns, from notes the other ways had not seen, which of them to trust and how much: for each tag a way puts in its
// first three, where it put it and how sure it was; a logistic regression over those says how likely the tag is right.
const STACK_FROM = ['counts', 'similar', 'pieces', 'shared', 'telling', 'together', 'place', 'shape', 'learned', 'today'];
function stackRow(by, keys, t) {
  const x = [1];
  for (const k of keys) {
    const r = by[k];
    if (!r) { x.push(0, 0, 0, 0, 1); continue; }
    const at = r.list.indexOf(t);
    x.push(at === 0 ? 1 : 0, at === 1 ? 1 : 0, at === 2 ? 1 : 0, at === 0 ? r.conf : 0, 0);
  }
  return x;
}
function fitLogistic(rows, ys, { rounds = 300, l2 = 1e-3 } = {}) {
  const d = rows[0]?.length || 1, w = new Float64Array(d), g = new Float64Array(d), m = new Float64Array(d), v = new Float64Array(d);
  for (let it = 1; it <= rounds; it++) {   // Adam on the whole set
    g.fill(0);
    for (let i = 0; i < rows.length; i++) { const x = rows[i]; let z = 0; for (let j = 0; j < d; j++) z += w[j] * x[j]; const p = 1 / (1 + Math.exp(-z)); for (let j = 0; j < d; j++) g[j] += (p - ys[i]) * x[j]; }
    for (let j = 0; j < d; j++) { const gj = g[j] / rows.length + l2 * w[j]; m[j] = .9 * m[j] + .1 * gj; v[j] = .999 * v[j] + .001 * gj * gj; w[j] -= .05 * (m[j] / (1 - .9 ** it)) / (Math.sqrt(v[j] / (1 - .999 ** it)) + 1e-8); }
  }
  return w;
}
function stackList(r) {   // a way's first three tags, best first, and how sure it was
  if (!r) return null;
  const order = [...r.scores.keys()].sort((a, b) => r.scores[b] - r.scores[a]).slice(0, r.only ? 1 : 3);
  return { list: order, conf: r.conf };
}

// ---------------------------------------------------------------- the bench
const WAYS = [wordCounts, similar, wordPieces, shared, telling, together, place, shapeWay, learned, today, commonest];
const ALL_TOGETHER = { key: 'together9', name: 'All together' };

function foldsOf(notes, folds, rand) {   // each tag's notes dealt round the folds in a shuffled order, so every fold has some of each
  const by = new Map(); notes.forEach((n, i) => (by.get(n.tag) || by.set(n.tag, []).get(n.tag)).push(i));
  const out = new Int32Array(notes.length);
  let deal = 0;
  for (const list of by.values()) { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } for (const i of list) out[i] = deal++ % folds; }
  return out;
}
async function ask(ways, train, test, tags, opts) {   // test notes' answers from ways trained on train: [{ key -> rank }]
  const out = test.map(() => ({}));
  for (const way of ways) {
    const t0 = Date.now(), model = way.train(train, tags, opts);
    if (opts.pause) await opts.pause();
    for (let i = 0; i < test.length; i++) { out[i][way.key] = way.rank(model, test[i]); if (opts.pause && i % 200 === 199) await opts.pause(); }
    if (opts.clock) opts.clock(way.key, Date.now() - t0);
  }
  return out;
}
async function bench(notes, { tags, folds = 5, ways = WAYS, seed = 7, stack = true, clock, pause, facts, progress } = {}) {
  const rand = random(seed), fold = foldsOf(notes, folds, rand), at = new Map(tags.map((t, i) => [t.key, i]));
  // A note may carry several tags (tags): any of them is right. It is learned under its first (tag).
  const results = notes.map(n => ({ tag: at.get(n.tag), truth: (n.tags || [n.tag]).map(k => at.get(k)).filter(i => i != null), band: band(n.text), by: {} }));
  const keys = STACK_FROM.filter(k => ways.some(w => w.key === k));
  for (let f = 0; f < folds; f++) {
    if (progress) progress(f, folds);
    const trainIdx = [], testIdx = [];
    notes.forEach((n, i) => (fold[i] === f ? testIdx : trainIdx).push(i));
    const train = trainIdx.map(i => notes[i]), test = testIdx.map(i => notes[i]);
    const answers = await ask(ways, train, test, tags, { seed: seed + f, clock, pause, facts });
    testIdx.forEach((i, j) => { for (const way of ways) { const r = answers[j][way.key]; results[i].by[way.key] = r ? { ...best(r.scores), conf: r.conf, ...(r.only ? { second: -1 } : {}) } : null; } });
    if (!stack) continue;
    // The judge learns on the training notes, each half answered by ways trained on the other half; then reads the test notes'
    // answers from ways trained on all the training notes.
    const half = foldsOf(train, 2, rand), rows = [], ys = [];
    for (let h = 0; h < 2; h++) {
      const a = train.filter((_, i) => half[i] !== h), b = train.filter((_, i) => half[i] === h);
      const got = await ask(ways.filter(w => keys.includes(w.key)), a, b, tags, { seed: seed + 100 + f, pause, facts });
      got.forEach((by, i) => {
        const lists = Object.fromEntries(keys.map(k => [k, stackList(by[k])])), truth = new Set((b[i].tags || [b[i].tag]).map(k => at.get(k)));
        for (const t of new Set(keys.flatMap(k => lists[k]?.list || []))) { rows.push(stackRow(lists, keys, t)); ys.push(truth.has(t) ? 1 : 0); }
      });
    }
    const w = fitLogistic(rows, ys);
    testIdx.forEach((i, j) => {
      const lists = Object.fromEntries(keys.map(k => [k, stackList(answers[j][k])])), cands = [...new Set(keys.flatMap(k => lists[k]?.list || []))];
      if (!cands.length) { results[i].by[ALL_TOGETHER.key] = null; return; }
      const scored = cands.map(t => { const x = stackRow(lists, keys, t); let z = 0; for (let d = 0; d < x.length; d++) z += w[d] * x[d]; return [t, 1 / (1 + Math.exp(-z))]; }).sort((a, b) => b[1] - a[1]);
      results[i].by[ALL_TOGETHER.key] = { top: scored[0][0], second: scored[1] ? scored[1][0] : -1, conf: scored[0][1] };
    });
  }
  return results;
}

/* Counts for each way: of the notes of each length, how many it put right first, right in its first two, and, where it may leave
   a note alone when unsure, how many it tags right and wrong at the line where nine in ten of what it says are right (sure: 0.9).
   The line is drawn on one half of the notes and counted on the other, then the other way round, so it is never fitted to the
   notes it is counted on. */
function line(items, sure) {   // the least sureness at which what is at least that sure is right `sure` of the time
  const sorted = items.filter(x => x.conf != null).sort((a, b) => b.conf - a.conf);
  let right = 0, at = Infinity;
  // a line falls only between two sureness values: notes as sure as each other are all said or all left
  sorted.forEach((x, i) => { right += x.right ? 1 : 0; if (i >= 9 && right / (i + 1) >= sure && (i === sorted.length - 1 || sorted[i + 1].conf < x.conf)) at = x.conf; });
  return at;
}
function tally(results, ways, { sure = .9, seed = 5, near = null } = {}) {
  const rand = random(seed), half = results.map(() => rand() < .5 ? 0 : 1), out = {};
  const is = (r, t) => t != null && t >= 0 && (r.truth || [r.tag]).includes(t), close = (r, t) => !!near && t != null && t >= 0 && !is(r, t) && (r.truth || [r.tag]).some(u => near(t, u));
  for (const key of ways) {
    const items = results.map((r, i) => { const a = r.by[key]; return { band: r.band, half: half[i], answered: !!a && a.top >= 0, right: !!a && is(r, a.top), near: !!a && close(r, a.top), two: !!a && (is(r, a.top) || is(r, a.second)), conf: a ? a.conf : null }; });
    const lines = [0, 1].map(h => line(items.filter(x => x.half === h && x.answered), sure));
    const row = out[key] = {};
    for (const b of ['all', ...BANDS]) {
      const of = items.filter(x => b === 'all' || x.band === b);
      const said = of.filter(x => x.answered && x.conf >= lines[1 - x.half]);
      row[b] = { notes: of.length, right: of.filter(x => x.right).length, two: of.filter(x => x.two).length, quietAlways: of.filter(x => !x.answered).length,
        sureRight: said.filter(x => x.right).length, sureWrong: said.filter(x => !x.right).length, ...(near ? { near: of.filter(x => x.near).length, sureNear: said.filter(x => x.near).length } : {}) };
    }
  }
  return out;
}

/* The counts as a page of text to paste to a language model: the ways in the order they were proposed, then today's way and the
   commonest tag; for all notes and for each length, of N: right first, right in its first two, and when it may say nothing
   (nine in ten right): tagged right, tagged wrong (near: a tag above or under the right one, counted among the wrong).
   about: { title, version, when, notes, tags, left, seconds, lines: [more lines of counts] }. Counts and plain names only. */
function report(t, about = {}) {
  const pct = (a, b) => b ? `${Math.round(100 * a / b)}%` : '–', order = [...WAYS.slice(0, 8), ALL_TOGETHER, WAYS[8], WAYS[9], WAYS[10]].filter(w => t[w.key]);
  const out = [`# ${about.title || 'Ways of telling a note’s tag'}`, ''];
  for (const line of [about.version && `Plugin ${about.version}`, about.when && `Run ${about.when}`, about.seconds != null && `${about.seconds} s`].filter(Boolean)) out.push(line);
  out.push('', ...(about.lines || []), '');
  const any = Object.values(t)[0];
  out.push(`Notes: ${any.all.notes} (short ${any.short.notes}, medium ${any.medium.notes}, long ${any.long.notes}); tags: ${about.tags ?? '?'}.`, '');
  out.push('Each note’s tag hidden in turn, each way trained on the other four fifths. "Right" = its first guess; "in two" = in its first two; "sure" = where the way may say nothing, at the line where 9 in 10 of what it says were right on the other half of the notes: tagged right / tagged wrong.', '');
  for (const b of ['all', ...BANDS]) {
    out.push(`## ${b === 'all' ? 'All notes' : b[0].toUpperCase() + b.slice(1) + ' notes'}`, '', '| Way | Right | In two | Sure: right | Sure: wrong |' + (any[b].near != null ? ' Near (above or under) |' : ''), '|---|---|---|---|---|' + (any[b].near != null ? '---|' : ''));
    for (const w of order) { const v = t[w.key][b]; out.push(`| ${w.name} | ${pct(v.right, v.notes)} | ${pct(v.two, v.notes)} | ${pct(v.sureRight, v.notes)} | ${pct(v.sureWrong, v.notes)} |` + (v.near != null ? ` ${pct(v.near, v.notes)} |` : '')); }
    out.push('');
  }
  return out.join('\n');
}

const api = { WAYS, ALL_TOGETHER, BANDS, words, band, pieces, shape, bench, tally, report, best, foldsOf };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).tagWays = api;
})(typeof window !== 'undefined' ? window : globalThis);
