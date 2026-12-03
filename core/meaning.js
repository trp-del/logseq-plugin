/* Auto-filling by meaning, without a model and without the network (the owner, 3 December 2026: "Auto-fill matching by meaning:
   a small sentence model or simple word statistics on this computer, no LLM, using property descriptions"). No Logseq here.
   Word statistics: each value a property can take (a page its range holds, or a set choice) is known by its name, its
   description, and the words of the earlier bullets that hold it under that property; a bullet's words that no other value
   used are weighed against each, a word counting by how few of the values share it. Words are taken to their stem ("electric"
   and "electricity" are one), and a word of three letters or more that begins a value's word counts for less ("ins" for
   insurance). Numbers, days and links are never read here.
   Quiet by these rules: a value is offered only on its own words, a word of its description or more than half the words of its
   name (earlier bullets add weight, never a reason), and only where one stands clearly above the others (MARGIN) and high enough (FLOOR);
   what rests only on a lower-case word that is a one-word name ("water" for Water) is no evidence, as the name rule has it;
   a value two empty properties could take goes to the one whose name and description the words speak of, else to none.
   What is offered is never filled unasked: it waits as a suggestion (core/extract.js how 'meaning').
     stem(word), terms(text)    a word's stem; the stems of a text's plain words, with where each stands: [{ stem, at, end, word }]
     guess({ text, props, candidates, described, seen })   text with what other values used already blanked; props: the
                                empty properties to read for; candidates: ident -> [{ value, label, oneWord }]; described:
                                { props: ident -> words, values: value -> words }; seen: ident -> { value: [words] } (history).
                                Answers [{ ident, value, label, at, end, rests: [word], score }]: at most one per property */
(function (root) {
const FLOOR = 0.3, MARGIN = 1.6, PREFIX = 0.6;
const STOP = new Set('a an the and or but of to for in on at by with w from into out over is was are were be been it its this that these those my our your their i we you they he she him her me us them so as if then than too very just now also both either any some all no not get got went go goes paid pd pay pays payment re per via about need needs want wants this week today yesterday tomorrow month year day'.split(' '));
const SUFFIXES = ['ations', 'ation', 'itions', 'ition', 'ities', 'ity', 'ances', 'ance', 'ences', 'ence', 'ments', 'ment', 'ness', 'ical', 'ings', 'ing', 'ies', 'ied', 'ers', 'er', 'ed', 'es', 'ic', 'al', 's', 'y'];
function stem(word) {
  let w = String(word).toLowerCase().replace(/'s$/, '');
  for (let again = 0; again < 2; again++) {
    const cut = SUFFIXES.find(s => w.endsWith(s) && w.length - s.length >= 4);
    if (!cut) break;
    w = w.slice(0, -cut.length);
  }
  return w;
}
const terms = text => [...String(text || '').matchAll(/[A-Za-z\u00c0-\uffff][A-Za-z\u00c0-\uffff'-]*/g)]
  .map(m => ({ word: m[0].toLowerCase(), at: m.index, end: m.index + m[0].length }))
  .filter(t => t.word.length > 1 && !STOP.has(t.word)).map(t => ({ ...t, stem: stem(t.word) }));
// A value's words, each stem with its weight: its name counts most, then its description, then each earlier bullet once (name,
// about: the stems of its name and its description). A value is offered only on its own words: a word of its description, or
// more than half the words of its name ("electric" is Electricity; "check" is not Everyday Checking). Words of earlier bullets
// add weight, never a reason (bills charged by Bright Utilities read "Electricity, October": "electric bill" does not say who charged it).
function profile(one, described, seen) {
  const out = new Map(), add = (text, weight) => { const got = new Set(); for (const t of terms(text)) if (!got.has(t.stem)) { got.add(t.stem); out.set(t.stem, (out.get(t.stem) || 0) + weight); } return got; };
  out.name = add(one.label, 3);
  out.about = add(described?.values?.[one.value], 2);
  for (const words of (seen?.[one.value] || []).slice(0, 10)) add(words, 1);
  return out;
}
const match = (q, s) => q === s ? 1 : q.length >= 3 && s.startsWith(q) ? PREFIX : 0;
// One property's values weighed against the words: [{ one, score, rests }], the best first.
function weigh(words, list, described, seen) {
  const profiles = list.map(one => ({ one, terms: profile(one, described, seen) }));
  const df = new Map(); for (const p of profiles) for (const s of p.terms.keys()) df.set(s, (df.get(s) || 0) + 1);
  const idf = s => Math.log(1 + profiles.length / (df.get(s) || profiles.length));
  return profiles.map(p => {
    let score = 0; const rests = [], named = new Set(); let about = false;
    const norm = Math.sqrt([...p.terms].reduce((n, [s, w]) => n + (w * idf(s)) ** 2, 0)) || 1;
    for (const q of words) {
      let best = 0;
      for (const [s, w] of p.terms) { const m = match(q.stem, s); if (m) { best = Math.max(best, m * w * idf(s)); if (p.terms.name.has(s)) named.add(s); if (p.terms.about.has(s)) about = true; } }
      if (best) { score += best; rests.push(q); }
    }
    // a lower-case word that is a one-word name says nothing alone ("water" for Water): the name rule reads names as written.
    // It cannot win so, but it still stands beside the others ("electric or internet": two things named, none offered).
    const plainName = p.one.oneWord && rests.length && rests.every(q => q.word === String(p.one.label).toLowerCase());
    const own = about || named.size * 2 > p.terms.name.size;
    return { one: p.one, score: plainName || !own ? 0 : score / norm, raw: score / norm, rests };
  }).sort((a, b) => b.score - a.score);
}
function guess({ text, props = [], candidates = {}, described = {}, seen = {} }) {
  const words = terms(text), out = [], claimed = new Map();
  if (!words.length) return out;
  for (const prop of props) {
    const list = candidates[prop.ident] || [];
    if (list.length < 2) continue;   // one value is no choice made by meaning
    const [first, ...rest] = weigh(words, list, described, seen[prop.ident]), second = Math.max(0, ...rest.map(one => one.raw));
    if (!first || first.score < FLOOR || second * MARGIN > first.score) continue;
    const strongest = first.rests.reduce((a, b) => (b.word.length > a.word.length ? b : a));
    const one = { ident: prop.ident, value: first.one.value, label: first.one.label, at: strongest.at, end: strongest.end, rests: first.rests.map(q => q.word), score: Math.round(first.score * 100) / 100 };
    // the same value for two empty properties: the one whose name and description the words speak of
    const other = claimed.get(String(one.value));
    if (other) {
      // only the words that are not the value's own ("bank" in Northwind Bank says nothing of Bank backed by)
      const rest = words.filter(q => !one.rests.includes(q.word));
      const speaks = ident => { const about = terms(`${(props.find(p => p.ident === ident) || {}).title || ''} ${described?.props?.[ident] || ''}`).map(t => t.stem); return rest.filter(q => about.some(s => match(q.stem, s))).length; };
      const a = speaks(other.ident), b = speaks(one.ident);
      if (a === b) { out.splice(out.indexOf(other), 1); continue; }
      if (b > a) out.splice(out.indexOf(other), 1, one);
      continue;
    }
    claimed.set(String(one.value), one); out.push(one);
  }
  return out;
}
const api = { stem, terms, guess, FLOOR, MARGIN };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).meaning = api;
})(typeof window !== 'undefined' ? window : globalThis);
