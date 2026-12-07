/* The properties a tag's bullets keep saying in words (the owner, 7 December 2026: "build 5"): where most of a tag's bullets
   write an amount, a day, or a page of one kind, and the tag has no property to hold it, that property is suggested, with how
   many of its bullets say it. Ontology's To tidy lists them, and one press adds it to the tag (an existing property of that name
   and kind where there is one); Auto-fill then fills it from the words of the bullets left. No Logseq here.
     wants({ tags, notes, byTag, props, today })   tags: core/tags.js's index (id -> { id, title, uuid, parents }); notes:
                         [{ id, text, tags: [tag id], links: [tag id of each page the words link] }]; byTag: tag id -> [ident];
                         props: ident -> { title, type, range }. Answers [{ tag, title, type, range, n, of, ident? }]: ident
                         where a property of the person's of that name and kind is there to add
   At least LEAST bullets of the tag; an amount in half of them at least, a day or pages of one kind in two in five. */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const X = node ? require('./extract.js') : root.PluginDoor.extract, T = node ? require('./tags.js') : root.PluginDoor.tags;
const LEAST = 10, MONEY = 0.5, OTHER = 0.4;
// The word before an amount or a day that names it, where most of them say the same ("fee $5", "due Dec 20").
const NAMES = { money: { cost: 'Cost', costs: 'Cost', price: 'Price', fee: 'Fee', total: 'Total', refund: 'Refund', tip: 'Tip', rent: 'Rent', deposit: 'Deposit', budget: 'Budget' }, date: { due: 'Due', deadline: 'Deadline', paid: 'Paid on', starts: 'Starts', ends: 'Ends', until: 'Until' } };
const before = (text, at) => (String(text).slice(Math.max(0, at - 30), at).toLowerCase().match(/[a-z]+/g) || []).pop() || '';
function named(found, kind, fallback) {
  const count = new Map();
  for (const [text, at] of found) { const w = NAMES[kind][before(text, at)]; if (w) count.set(w, (count.get(w) || 0) + 1); }
  const [best] = [...count].sort((a, b) => b[1] - a[1]);
  return best && best[1] * 2 > found.length ? best[0] : fallback;
}
function wants({ tags = new Map(), notes = [], byTag = new Map(), props = new Map(), today = 0 } = {}) {
  const out = [], byTitle = new Map([...props].map(([ident, p]) => [`${String(p.title).toLowerCase()} ${p.type}`, ident]));
  for (const tag of tags.values()) {
    const mine = notes.filter(n => (n.tags || []).includes(tag.id)), of = mine.length;
    if (of < LEAST) continue;
    const up = T.above(tag.id, tags), have = [...up].flatMap(id => byTag.get(id) || []).map(ident => props.get(ident)).filter(Boolean);
    const add = (title, type, range, n) => { const ident = byTitle.get(`${title.toLowerCase()} ${type}`); out.push({ tag, title, type, range, n, of, ...(ident && !have.some(p => p === props.get(ident)) ? { ident } : {}) }); };
    if (!have.some(p => p.type === 'number')) {
      const found = mine.map(n => [n.text, X.money(n.text).find(m => !m.bare)]).filter(([, m]) => m).map(([text, m]) => [text, m.at]);
      if (found.length >= of * MONEY) add(named(found, 'money', 'Amount'), 'number', [], found.length);
    }
    if (!have.some(p => p.type === 'date' || p.type === 'datetime')) {   // a day and a time holds the day too (the owner, 7 December 2026: "saying date is on #email when I already have date and time property")
      const found = mine.map(n => [n.text, X.dates(n.text, today)[0]]).filter(([, d]) => d).map(([text, d]) => [text, d.at]);
      if (found.length >= of * OTHER) add(named(found, 'date', 'Date'), 'date', [], found.length);
    }
    // pages of one kind the words link, where no property of the tag takes that kind
    const kinds = new Map();
    for (const n of mine) for (const k of new Set(n.links || [])) kinds.set(k, (kinds.get(k) || 0) + 1);
    for (const [k, n] of kinds) {
      const kind = tags.get(k);
      if (!kind || up.has(k) || n < of * OTHER) continue;
      const kindUp = T.above(k, tags);
      if (have.some(p => p.type === 'node' && (!(p.range || []).length || p.range.some(r => kindUp.has(r))))) continue;
      add(kind.title, 'node', [k], n);
    }
  }
  return out.sort((a, b) => b.n / b.of - a.n / a.of || a.tag.title.localeCompare(b.tag.title));
}
const api = { wants, LEAST };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).wants = api;
})(typeof window !== 'undefined' ? window : globalThis);
