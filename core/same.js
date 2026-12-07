/* Values that may be the same thing under two names (the owner, 7 December 2026: "build 3"): under one property, two pages
   held as values whose names say the same, "AmEx card" and "American Express", "Northwnd Bank" and "Northwind Bank". Ontology's
   To tidy lists them, and one press makes them one (tend/ontology.js). No Logseq here.
   Two names are taken as the same where, once their case, marks and words like "card" or "account" are set aside:
     spelled    they read the same, or one letter apart (six letters or more), or one is the plural of the other ("Bill" and
                "Bills", "Category" and "Categories"; added for tags, 7 December 2026)
     shortened  one is a single word made of the first letters of each of the other's words, in order ("Amex", "BofA")
     meaning    their names mean nearly the same to the meaning model (a cosine of at least MEANING; vectors given)
   Never two values one bullet holds together under the property: those are two things.
     pairs(values, { vec, cosine, apart, words })   values: [{ id, title, holders: Set of node ids }] of one property; vec(id): the meaning
                         of a value's name, where known -> [{ keep, go, why }]: keep the one more bullets hold (else the longer
                         name), go the other; at most one pair a value, the surest first; apart(a, b): false where two may not be one
                         (core/coherence.js: a tag above the other); words(title): a name's words, where "card" or
                         "account" say something (a tag "Bank" is not a tag "Bank Account") */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const MEANING = 0.9;
const PLAIN = new Set(['card', 'cards', 'account', 'acct', 'inc', 'llc', 'ltd', 'co', 'corp', 'company', 'the', 'my', 'our']);
const words = title => String(title || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').split(/[^a-z0-9]+/).filter(w => w && !PLAIN.has(w));
// one letter added, missing, wrong or two swapped
function oneApart(a, b) {
  if (a === b) return false;
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) { const diff = [...a].map((ch, i) => ch !== b[i] ? i : -1).filter(i => i >= 0); return diff.length === 1 || diff.length === 2 && diff[1] === diff[0] + 1 && a[diff[0]] === b[diff[1]] && a[diff[1]] === b[diff[0]]; }
  const [s, l] = a.length < b.length ? [a, b] : [b, a];
  for (let i = 0; i < l.length; i++) if (l.slice(0, i) + l.slice(i + 1) === s) return true;
  return false;
}
// a word as one of it: "bills" -> "bill", "categories" -> "category", "boxes" -> "box"; short words and "-ss" stay
const one = w => w.length < 4 || /ss$/.test(w) ? w : /ies$/.test(w) ? w.slice(0, -3) + 'y' : /(x|ch|sh|ss)es$/.test(w) ? w.slice(0, -2) : /s$/.test(w) ? w.slice(0, -1) : w;
// "amex" from ["american", "express"]: each word gives its first letter or more, in order, and every word gives some
function shortOf(short, list) {
  if (list.length < 2 || short.length < 2 || short.length > 8) return false;
  const go = (i, w) => { if (w === list.length) return i === short.length; for (let n = 1; n <= list[w].length && i + n <= short.length; n++) { if (short.slice(i, i + n) !== list[w].slice(0, n)) break; if (go(i + n, w + 1)) return true; } return false; };
  return go(0, 0);
}
function why(a, b, opts) {
  const split = opts.words || words, wa = split(a.title), wb = split(b.title), ja = wa.join(' '), jb = wb.join(' ');
  if (!ja || !jb) return null;
  if (ja === jb || ja.replace(/ /g, '') === jb.replace(/ /g, '')) return 'spelled';
  if (wa.map(one).join(' ') === wb.map(one).join(' ')) return 'spelled';
  if (ja.replace(/ /g, '').length >= 6 && oneApart(ja.replace(/ /g, ''), jb.replace(/ /g, ''))) return 'spelled';
  if (wa.length === 1 && shortOf(wa[0], wb) || wb.length === 1 && shortOf(wb[0], wa)) return 'shortened';
  const va = opts.vec?.(a.id), vb = opts.vec?.(b.id);
  if (va && vb && opts.cosine && opts.cosine(va, vb) >= MEANING) return 'meaning';
  return null;
}
const RANK = { spelled: 0, shortened: 1, meaning: 2 };
function pairs(values, opts = {}) {
  const list = (values || []).filter(v => v && v.title), found = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if ([...(a.holders || [])].some(h => b.holders?.has(h))) continue;   // held together: two things
    if (opts.apart && !opts.apart(a, b)) continue;
    const w = why(a, b, opts);
    if (!w) continue;
    const na = a.holders?.size || 0, nb = b.holders?.size || 0, keepA = na > nb || na === nb && a.title.length >= b.title.length;
    found.push({ keep: keepA ? a : b, go: keepA ? b : a, why: w });
  }
  found.sort((x, y) => RANK[x.why] - RANK[y.why]);
  const used = new Set(), out = [];
  for (const one of found) { if (used.has(one.keep.id) || used.has(one.go.id)) continue; used.add(one.keep.id); used.add(one.go.id); out.push(one); }
  return out;
}
const api = { pairs, words, oneApart, shortOf, one, MEANING };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).same = api;
})(typeof window !== 'undefined' ? window : globalThis);
