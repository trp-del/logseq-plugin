/* Ways of filling a tagged bullet's properties from its words and from the person's other bullets, none of them a language model,
   measured each on its own (the owner, 16 December 2026: "create proposals that don't use LLM", then "Compare all seprately first
   to see, then, if needed, we can combine them to complement each other"). Pure: no Logseq here.

   A note: { text, tag, held: { property: value or [values] }, kinds?: { property: kind }, at }. A tag's properties are those any
   of its notes holds. Values are compared in lower case, without the marks around them; where a property holds several, the
   first is learned from and any of them counts as right. kind: 'node', 'choice', 'number', 'date', 'yes/no' or 'text'.

   The ways (each learns from notes, then answers for one note and one property: { value, sure } or null for nothing):
     words     Words point to the value: for each tag and property, each word and piece of a word learns how far it points to each
               value the property held, or to none (core/tagweights.js, as the tags are learned since 0.85.0).
     place     Where in the sentence a value sits: each run of one to six words is weighed by the words just before and after it,
               its own words and its shape, as learned from the runs that were the value in the tag's earlier notes.
     together  Values that go together: what this property held in earlier notes that held the same value under another property
               (an account and the company it pays). It needs another property filled: here, the note's own.
     twin      The nearest earlier note of the same tag, by the rare words they share; its value is copied.
     usual     The value the property holds most often in the tag's notes, as sure as it is common.
     corrections  Learns as the person goes: the notes in the order they were written, each answered with what was learned
               before it, then learned from (as if the person had put the right value, or dropped a wrong one).
   bench(notes, opts) answers every note and property of the tag with each way, each note by what was learned from the others
   (five folds; corrections in the order written). tally(rows) counts them. */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const TW = node ? require('../core/tagweights.js') : root.PluginDoor.tagWeights;

const NONE = '∅';
// an amount reads as its number ("$45.10" is 45.1), whichever way it is written
const number = w => /^\$?\d{1,3}(?:,\d{3})*(?:\.\d+)?$|^\$?\d+(?:\.\d+)?$/.test(w) ? String(Number(w.replace(/[$,]/g, ''))) : w;
const clean = v => String(v ?? '').toLowerCase().replace(/[“”"'’`]/g, '').replace(/^[\s.,;:!?()]+|[\s.,;:!?()]+$/g, '').replace(/\s+/g, ' ').split(' ').map(number).join(' ');
const tokens = text => String(text || '').split(/\s+/).map(raw => ({ raw, low: clean(raw) })).filter(t => t.low);
const light = w => w.length >= 5 ? w.replace(/(?:ing|ed|(?<!s)s)$/, '') : w;
const wordSet = text => new Set(tokens(text).map(t => light(t.low)));
const propsOf = notes => { const out = new Map(); for (const n of notes) { const s = out.get(n.tag) || out.set(n.tag, new Set()).get(n.tag); for (const p of Object.keys(n.held)) s.add(p); } return out; };
const all = (n, p) => (Array.isArray(n.held[p]) ? n.held[p] : n.held[p] != null ? [n.held[p]] : []).map(clean).filter(Boolean);
const held = (n, p) => all(n, p)[0] ?? NONE;
// Work given back to the screen every 12 ms where a pause is handed (the plugin's, so Logseq stays usable while it works).
const pacer = pause => { let since = Date.now(); return async () => { if (pause && Date.now() - since > 12) { await pause(); since = Date.now(); } }; };

// ---- words: one learned model per tag and property (classes: the values held, and none)
const words = {
  key: 'words', name: 'Words point to the value',
  async train(notes, { pause } = {}) {
    const models = new Map();
    for (const [tag, props] of propsOf(notes)) {
      const mine = notes.filter(n => n.tag === tag);
      for (const p of props) {
        const rows = mine.map(n => ({ text: n.text, tag: held(n, p) })), keys = [...new Set(rows.map(r => r.tag))];
        if (keys.length < 2) { models.set(`${tag}|${p}`, { only: keys[0] }); continue; }
        models.set(`${tag}|${p}`, { keys, m: await TW.learn(rows, keys, { pause }) });
      }
    }
    return models;
  },
  answer(models, n, p) {
    const one = models.get(`${n.tag}|${p}`);
    if (!one) return null;
    if (one.only) return one.only === NONE ? null : { value: one.only, sure: .5 };
    const s = TW.scores(one.m, n.text);
    if (!s) return null;
    let top = 0; for (let i = 1; i < s.length; i++) if (s[i] > s[top]) top = i;
    return one.keys[top] === NONE ? null : { value: one.keys[top], sure: s[top] };
  },
};

// ---- place: runs of words weighed by what stands around them
const MOST_RUN = 6;
function runs(text) {
  const t = tokens(text), out = [];
  for (let i = 0; i < t.length; i++) for (let j = i; j < Math.min(t.length, i + MOST_RUN); j++) {
    const own = t.slice(i, j + 1), value = own.map(x => x.low).join(' ');
    const shape = own.map(x => /^\d/.test(x.low) ? 'd' : /^[A-Z]/.test(x.raw) ? 'C' : 'a').join('');
    const f = [`b1:${t[i - 1]?.low ?? '^'}`, `b2:${t[i - 2]?.low ?? '^'} ${t[i - 1]?.low ?? '^'}`, `a1:${t[j + 1]?.low ?? '$'}`, `a2:${t[j + 1]?.low ?? '$'} ${t[j + 2]?.low ?? '$'}`,
      `n:${own.length}`, `s:${shape}`, `f:${own[0].low}`, `l:${own[own.length - 1].low}`, ...own.map(x => `w:${light(x.low)}`), ...(own.some(x => /\d/.test(x.low)) ? ['digit'] : []), 'bias'];
    out.push({ value, f });
  }
  return out;
}
const sig = z => 1 / (1 + Math.exp(-z));
const place = {
  key: 'place', name: 'Where in the sentence',
  async train(notes, { seed = 3, pause } = {}) {
    const models = new Map(), give = pacer(pause); let r = seed;
    const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (const [tag, props] of propsOf(notes)) {
      const mine = notes.filter(n => n.tag === tag).map(n => ({ n, runs: runs(n.text) }));
      for (const p of props) {
        const data = [];
        for (const { n, runs: list } of mine) {
          const truth = held(n, p);
          const pos = list.filter(x => x.value === truth), neg = list.filter(x => x.value !== truth);
          for (const x of pos) data.push({ f: x.f, y: 1 });
          for (let k = 0; k < Math.min(neg.length, 25); k++) data.push({ f: neg[Math.floor(rand() * neg.length)].f, y: 0 });
        }
        if (!data.some(d => d.y)) continue;
        const w = new Map(), rate = .3;
        for (let epoch = 0; epoch < 8; epoch++) {
          for (let i = data.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [data[i], data[j]] = [data[j], data[i]]; }
          for (const d of data) {
            await give();
            let z = 0; for (const f of d.f) z += w.get(f) || 0;
            const g = (d.y - sig(z)) * rate * (d.y ? 3 : 1);
            for (const f of d.f) w.set(f, (w.get(f) || 0) + g);
          }
        }
        models.set(`${tag}|${p}`, w);
      }
    }
    return models;
  },
  answer(models, n, p) {
    const w = models.get(`${n.tag}|${p}`);
    if (!w) return null;
    let best = null;
    for (const x of runs(n.text)) { let z = 0; for (const f of x.f) z += w.get(f) || 0; if (!best || z > best.z) best = { value: x.value, z }; }
    return best && sig(best.z) >= .5 ? { value: best.value, sure: sig(best.z) } : null;
  },
};

// ---- together: what this property held beside the same value of another
const together = {
  key: 'together', name: 'Values that go together',
  // for each value a note holds under one property, what it held under each other property of its tag (none counted too)
  async train(notes) {
    const counts = new Map(), props = propsOf(notes);   // `${tag}|${q}=${v}` -> Map(p -> Map(value -> n))
    for (const n of notes) for (const q of Object.keys(n.held)) {
      const key = `${n.tag}|${q}=${held(n, q)}`, by = counts.get(key) || counts.set(key, new Map()).get(key);
      for (const p of props.get(n.tag)) if (p !== q) { const c = by.get(p) || by.set(p, new Map()).get(p); const v = held(n, p); c.set(v, (c.get(v) || 0) + 1); }
    }
    return { counts };
  },
  answer(model, n, p) {
    let best = null;
    for (const q of Object.keys(n.held)) {
      if (q === p) continue;
      const c = model.counts.get(`${n.tag}|${q}=${held(n, q)}`)?.get(p);
      if (!c) continue;
      let total = 0, top = null; for (const [v, k] of c) { total += k; if (!top || k > top[1]) top = [v, k]; }
      if (total < 2 || top[0] === NONE) continue;
      const sure = top[1] / (total + 1);
      if (!best || sure > best.sure) best = { value: top[0], sure };
    }
    return best;
  },
};
// ---- twin: the nearest earlier note of the tag, by the rare words shared
const twin = {
  key: 'twin', name: 'The nearest twin',
  async train(notes) {
    const df = new Map(), byTag = new Map();
    for (const n of notes) { const s = wordSet(n.text); for (const w of s) df.set(w, (df.get(w) || 0) + 1); (byTag.get(n.tag) || byTag.set(n.tag, []).get(n.tag)).push({ n, s }); }
    const N = notes.length, idf = w => Math.log((N + 1) / ((df.get(w) || 0) + 1));
    for (const list of byTag.values()) for (const one of list) { let q = 0; for (const w of one.s) q += idf(w) ** 2; one.norm = Math.sqrt(q) || 1; }
    return { byTag, idf };
  },
  answer(model, n, p) {
    const list = model.byTag.get(n.tag);
    if (!list) return null;
    const s = wordSet(n.text); let q = 0; for (const w of s) q += model.idf(w) ** 2; const norm = Math.sqrt(q) || 1;
    let best = null;
    for (const one of list) {
      let dot = 0; for (const w of s) if (one.s.has(w)) dot += model.idf(w) ** 2;
      const sim = dot / (norm * one.norm);
      if (sim > 0 && (!best || sim > best.sim)) best = { sim, one };
    }
    if (!best) return null;
    const v = held(best.one.n, p);
    return v === NONE ? null : { value: v, sure: best.sim };
  },
};

// ---- usual: the commonest value of the property in the tag
const usual = {
  key: 'usual', name: 'The usual value',
  async train(notes) {
    const out = new Map(), props = propsOf(notes);
    for (const [tag, list] of props) {
      const mine = notes.filter(n => n.tag === tag);
      for (const p of list) {
        const c = new Map(); for (const n of mine) { const v = held(n, p); if (v !== NONE) c.set(v, (c.get(v) || 0) + 1); }
        let top = null; for (const [v, k] of c) if (!top || k > top[1]) top = [v, k];
        if (top) out.set(`${tag}|${p}`, { value: top[0], sure: top[1] / (mine.length + 1) });
      }
    }
    return out;
  },
  answer: (model, n, p) => model.get(`${n.tag}|${p}`) || null,
};

// ---- corrections: an online learner, each note answered before it is learned from
const corrections = {
  key: 'corrections', name: 'Learns from corrections', online: true,
  start() { return { w: new Map(), seen: new Map() }; },   // w: `${tag}|${p}` -> Map(value -> Map(feature -> weight))
  answer(model, n, p) {
    const by = model.w.get(`${n.tag}|${p}`);
    if (!by) return null;
    const f = TW.features(n.text).list;
    let best = null, total = 0; const z = [];
    for (const [v, w] of by) { let s = 0; for (const x of f) s += w.get(x) || 0; z.push([v, s]); }
    const top = Math.max(...z.map(([, s]) => s));
    for (const [, s] of z) total += Math.exp(s - top);
    for (const [v, s] of z) { const share = Math.exp(s - top) / total; if (!best || share > best.sure) best = { value: v, sure: share }; }
    return best && best.value !== NONE ? best : null;
  },
  learn(model, n, props) {
    const f = TW.features(n.text).list;
    for (const p of props) {
      const key = `${n.tag}|${p}`, by = model.w.get(key) || model.w.set(key, new Map([[NONE, new Map()]])).get(key), truth = held(n, p);
      if (!by.has(truth)) by.set(truth, new Map());
      // the weights move toward the right value and away from what was put first, if it was wrong
      let first = null, firstScore = -Infinity;
      for (const [v, w] of by) { let s = 0; for (const x of f) s += w.get(x) || 0; if (s > firstScore) { firstScore = s; first = v; } }
      if (first === truth) continue;
      const up = by.get(truth), down = by.get(first);
      for (const x of f) { up.set(x, (up.get(x) || 0) + 1); down.set(x, (down.get(x) || 0) - 1); }
    }
  },
};

const WAYS = [words, place, together, twin, usual, corrections];
const BANDS = ['short', 'medium', 'long'], KINDS = ['node', 'choice', 'number', 'date', 'yes/no', 'text'];
const band = text => { const k = tokens(text).length; return k <= 8 ? 'short' : k <= 40 ? 'medium' : 'long'; };

/* Every note answered for every property of its tag, by each way: rows [{ band, prop, truth, inWords, by: { key: { value, sure } | null } }].
   The folds: notes dealt round five folds by their order; a note is answered by what was learned from the other four. */
async function bench(notes, { ways = WAYS, folds = 5, clock, pause, progress } = {}) {
  const props = propsOf(notes), rows = notes.map((n, i) => ({ i, n })), out = [], give = pacer(pause);
  const answers = new Map();   // `${i}|${p}` -> { key: answer }
  const put = (i, p, key, a) => { const k = `${i}|${p}`; (answers.get(k) || answers.set(k, {}).get(k))[key] = a; };
  for (const [k, way] of ways.entries()) {
    const t0 = Date.now();
    progress?.(k, ways.length);
    if (way.online) {
      const model = way.start();
      for (const { i, n } of [...rows].sort((a, b) => a.n.at - b.n.at)) {
        const list = [...props.get(n.tag)];
        for (const p of list) put(i, p, way.key, way.answer(model, n, p));
        way.learn(model, n, list);
        await give();
      }
    } else for (let f = 0; f < folds; f++) {
      const learnFrom = rows.filter(r => r.i % folds !== f).map(r => r.n), ask = rows.filter(r => r.i % folds === f);
      const model = await way.train(learnFrom, { pause });
      for (const { i, n } of ask) { for (const p of props.get(n.tag)) put(i, p, way.key, way.answer(model, n, p)); await give(); }
    }
    clock?.(way.key, Date.now() - t0);
  }
  for (const { i, n } of rows) for (const p of props.get(n.tag)) {
    const truth = held(n, p), truths = all(n, p), said = ' ' + tokens(n.text).map(t => t.low).join(' ') + ' ';
    out.push({ band: band(n.text), kind: n.kinds?.[p] || 'text', prop: p, truth, truths, inWords: truths.some(v => said.includes(' ' + v + ' ')), half: i % 2, by: answers.get(`${i}|${p}`) || {} });
  }
  return out;
}

/* Counts for each way, overall and by length: of the properties that hold a value, how many were answered right, wrong, or left;
   how many empty ones it filled; and, at the sureness above which 9 in 10 of its answers were right (drawn on one half of the
   notes, counted on the other), how many it would fill by itself, and how many of those wrong. */
function tally(rows, keys) {
  const out = {};
  for (const key of keys) {
    // the line, from the even half; counted on the odd half and the other way round, then added
    const lineOf = list => { const a = list.map(r => r.by[key]).map((x, j) => x && { sure: x.sure, ok: (list[j].truths || [list[j].truth]).includes(x.value) }).filter(Boolean).sort((x, y) => y.sure - x.sure);
      let right = 0, best = Infinity; a.forEach((x, j) => { if (x.ok) right++; if (j + 1 >= 10 && right / (j + 1) >= .9) best = x.sure; }); return best; };
    const lines = [lineOf(rows.filter(r => r.half === 0)), lineOf(rows.filter(r => r.half === 1))];
    const one = {};
    for (const b of ['all', ...BANDS, ...KINDS.map(k => 'kind:' + k)]) {
      const list = rows.filter(r => b === 'all' || r.band === b || 'kind:' + r.kind === b);
      const c = { values: 0, empty: 0, right: 0, wrong: 0, left: 0, filledEmpty: 0, sureRight: 0, sureWrong: 0, sureEmpty: 0, inWords: 0, rightInWords: 0, rightNotInWords: 0 };
      for (const r of list) {
        const a = r.by[key], sure = a && a.sure >= lines[1 - r.half];
        if (r.truth === NONE) { c.empty++; if (a) c.filledEmpty++; if (sure) c.sureEmpty++; continue; }
        c.values++; if (r.inWords) c.inWords++;
        if (!a) c.left++;
        else if ((r.truths || [r.truth]).includes(a.value)) { c.right++; if (r.inWords) c.rightInWords++; else c.rightNotInWords++; if (sure) c.sureRight++; }
        else { c.wrong++; if (sure) c.sureWrong++; }
      }
      one[b] = c;
    }
    out[key] = one;
  }
  return out;
}

/* The counts as Markdown, to paste to a language model: the ways' plain names and numbers only (no words, no names). */
function report(t, { title, lines = [] } = {}) {
  const pct = (a, b) => b ? `${Math.round(100 * a / b)}%` : '–';
  const out = [`# ${title}`, '', ...lines, ''];
  const first = t[WAYS[0].key].all;
  out.push(`Properties holding a value: ${first.values} (${pct(first.inWords, first.values)} of them with the value in the bullet's words); properties left empty: ${first.empty}.`, '');
  out.push('Out of the properties holding a value: right, wrong, left empty. Filled where nothing belonged: out of the empty ones. Sure: what each way would fill by itself, at the sureness above which 9 in 10 were right.', '');
  out.push('| Way | Right | Wrong | Left | Filled where empty | Sure right | Sure wrong | Right, value in the words | Right, value not in the words |', '|---|---|---|---|---|---|---|---|---|');
  for (const w of WAYS) { const c = t[w.key].all; out.push(`| ${w.name} | ${pct(c.right, c.values)} | ${pct(c.wrong, c.values)} | ${pct(c.left, c.values)} | ${pct(c.filledEmpty, c.empty)} | ${pct(c.sureRight, c.values)} | ${pct(c.sureWrong, c.values)} | ${pct(c.rightInWords, c.inWords)} | ${pct(c.rightNotInWords, c.values - c.inWords)} |`); }
  const groups = [...BANDS, ...KINDS.map(k => 'kind:' + k)].filter(g => t[WAYS[0].key][g].values);
  out.push('', 'Right, by the bullet\'s length (short: 8 words or fewer, long: over 40) and by the kind of property (how many values in brackets):', '');
  out.push(`| Way | ${groups.map(g => `${g.replace('kind:', '')} (${t[WAYS[0].key][g].values})`).join(' | ')} |`, `|---|${groups.map(() => '---').join('|')}|`);
  for (const w of WAYS) out.push(`| ${w.name} | ${groups.map(g => pct(t[w.key][g].right, t[w.key][g].values)).join(' | ')} |`);
  out.push('', 'Values that go together is asked with the bullet\'s other values given, as if they were filled. Learns from corrections answers each bullet before learning from it, in the order written; the others learn from four fifths of the bullets and answer the fifth, five times round.');
  return out.join('\n');
}

const api = { WAYS, BANDS, KINDS, bench, tally, report, runs, clean, NONE };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).fillWays = api;
})(typeof window !== 'undefined' ? window : globalThis);
