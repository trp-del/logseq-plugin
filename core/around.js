/* What a tagged bullet's empty properties may hold, read from its words and from what stands around it (the owner, 16 December
   2026: "Yes, build it", of the two ideas that did best on their notes: together right first for 38 in 100 values, 50 in 100
   without the text properties, against 15 for the nearest earlier bullet; README, Three ideas for filling). Only for pages,
   numbers and dates, and only to be offered: nothing here writes. No Logseq here.

   A note (ground/read.js around): { uuid, words, held: { prop: [{ key, name }] }, kinds: { prop: kind }, under: { prop: tag }, given: [prop],
     at (when it was made, a time), day (its journal day, or 0), made (the day it was made), links, up, upLinks, sides: { prop: [key] } }
   words: its own words, the links in them taken out; links, upLinks: the pages it and the bullet it is under link that may be
   the property's value (a day for a date, a page of the kind the property takes); up: what the bullet it is under holds there;
   sides: what the bullets beside it, made before it, hold there, the latest first. names: { prop: [{ key, name, made }] }: the
   pages a property may hold. A key is "#id" for a page, "d20261204" for a day, "number:45.1" for a number.

   Six places are looked in (PLACES). Each is trusted by how often its first answer was right on the person's own bullets, for
   that tag and property, leaning on the same kind of property while there is little to go by (as if LEAN answers more had gone
   that way), and half and half before anything is known; places that agree make a value surer.
     reads(note, kind, names)  what the words alone say: days, amounts, or names (one letter off at most), the likeliest first
     learn(notes, names, { pause, refused }) -> what to trust. The bullets are gone through as they were made, each read as it
                               stood then. refused(uuid, prop, key): whether the person left that value (×), which counts as wrong
     offers(learned, note, names) -> [{ prop, kind, key, sure, place }] for its empty properties, in the tag's order. One page,
                               number or day that the words or a link gave goes to one property only, the surest (two properties
                               would both be offered the one amount in "paid $21"), and to none where the bullet holds it already.
                               A value less than FLOOR sure is not offered: a place wrong that often would only be in the way. */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const X = node ? require('./extract.js') : root.PluginDoor.extract;

const PLACES = ['read', 'link', 'side', 'day', 'up', 'upLink'], OFFERED = new Set(['node', 'number', 'date']), LEAN = 3, FLOOR = 1 / 3;
const number = w => /^\$?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(w) ? String(Number(w.replace(/[$,]/g, ''))) : w;
const tokens = text => String(text ?? '').toLowerCase().replace(/[“”"'’`]/g, '').split(/\s+/).map(w => number(w.replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}]+$/gu, ''))).filter(Boolean);
const clean = text => tokens(text).join(' ');
const uniq = list => [...new Set(list)];
// Whether the words (as tokens) hold the name: as it is, or (five letters or more) one slip away, split or run together.
function says(t, name) {
  const n = tokens(name), whole = n.join('');
  if (!whole) return false;
  if (` ${t.join(' ')} `.includes(` ${n.join(' ')} `)) return true;
  if (whole.length < 5 || /^[\d.]+$/.test(whole)) return false;
  for (let i = 0; i < t.length; i++) for (let k = Math.max(1, n.length - 1); k <= n.length + 1 && i + k <= t.length; k++) if (X.slips(t.slice(i, i + k).join(''), whole) < 2) return true;
  return false;
}
// Amounts: one with its $ before a bare number, and none that is part of a day or a time. Names: the longest first.
function reads(n, kind, names) {
  if (kind === 'date') return uniq(X.dates(n.words, n.day || n.made).map(d => `d${d.value}`));
  if (kind === 'number') {
    let rest = String(n.words); const out = X.money(rest).map(m => `number:${clean(m.value)}`);
    for (const d of X.dates(rest, n.day || n.made).sort((a, b) => b.at - a.at)) rest = rest.slice(0, d.at) + ' ' + rest.slice(d.end);
    for (const w of rest.split(/\s+/)) { const bare = w.replace(/^[($]+|[.,;:!?)]+$/g, ''); if (/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(bare)) out.push(`number:${clean(bare)}`); }
    return uniq(out);
  }
  const t = tokens(n.words);
  return t.length ? uniq(names.filter(one => says(t, one.name)).sort((a, b) => b.name.length - a.name.length).map(one => one.key)) : [];
}
const named = (used, names, n, p) => [...(names[p] || []).filter(one => one.made < n.at), ...(used.get(p)?.values() || [])];
const find = (n, p, kind, names) => ({ read: reads(n, kind, names), link: n.links[p] || [], side: uniq(n.sides[p] || []), day: kind === 'date' && n.day ? [`d${n.day}`] : [], up: n.up[p] || [], upLink: n.upLinks[p] || [] });

// What each property may hold by each place. A name that stands only inside a longer name the words say ("Water" in "Harbor
// Water") is not said by them, whichever of the properties the longer one is for.
function findAll(n, used, names) {
  const props = n.given.filter(p => OFFERED.has(n.kinds[p])), lists = new Map(props.map(p => [p, n.kinds[p] === 'node' ? named(used, names, n, p) : []]));
  const all = new Map(props.map(p => [p, find(n, p, n.kinds[p], lists.get(p))])), said = new Map();   // said: key -> its name, as tokens, among the names read
  for (const p of props) if (n.kinds[p] === 'node') { const read = new Set(all.get(p).read); for (const one of lists.get(p)) if (read.has(one.key)) said.set(one.key, tokens(one.name).join(' ')); }
  if (said.size > 1) {
    const whole = ` ${tokens(n.words).join(' ')} `, alone = key => {
      const own = said.get(key); let rest = whole;
      for (const other of said.values()) if (other.length > own.length && ` ${other} `.includes(` ${own} `)) rest = rest.split(` ${other} `).join(' | ');
      return rest === whole || rest.includes(` ${own} `);
    };
    for (const p of props) if (n.kinds[p] === 'node') all.get(p).read = all.get(p).read.filter(alone);
  }
  return all;
}

async function learn(notes, names = {}, { pause, refused = () => false } = {}) {
  const trust = new Map(), used = new Map();
  let since = Date.now();
  for (const n of [...notes].sort((a, b) => a.at - b.at)) {
    if (pause && Date.now() - since > 12) { await pause(); since = Date.now(); }
    const held = [];
    for (const [p, found] of findAll(n, used, names)) {
      const kind = n.kinds[p], truths = new Set((n.held[p] || []).map(v => v.key));
      for (const place of PLACES) {
        const first = found[place][0];
        if (first === undefined || !truths.size && !refused(n.uuid, p, first)) continue;   // left empty says nothing of the value, unless it was offered and refused
        for (const key of [`${place}|${kind}`, `${place}|${n.under[p]}|${p}`]) { const g = trust.get(key) || trust.set(key, { right: 0, n: 0 }).get(key); g.n++; if (truths.has(first)) g.right++; }
      }
      if (kind === 'node') held.push(p);
    }
    for (const p of held) for (const v of n.held[p] || []) (used.get(p) || used.set(p, new Map()).get(p)).set(v.key, { key: v.key, name: v.name });
  }
  return { trust, used };
}
function offers(learned, n, names = {}) {
  const { trust, used } = learned, none = { right: 0, n: 0 }, out = [];
  for (const [p, found] of findAll(n, used, names)) {
    if (n.held[p]?.length) continue;
    const kind = n.kinds[p], score = new Map();
    for (const place of PLACES) {
      const k = trust.get(`${place}|${kind}`) || none, own = trust.get(`${place}|${n.under[p]}|${p}`) || none, sure = (own.right + LEAN * (k.right + 1) / (k.n + 2)) / (own.n + LEAN);
      found[place].slice(0, 3).forEach((key, i) => { const s = sure / (i + 1), was = score.get(key); if (!was) score.set(key, { sure: s, place, best: s, places: [place] }); else { was.sure = 1 - (1 - was.sure) * (1 - s); was.places.push(place); if (s > was.best) { was.best = s; was.place = place; } } });
    }
    out.push({ prop: p, kind, list: [...score].map(([key, one]) => ({ key, ...one })).sort((a, b) => b.sure - a.sure) });
  }
  const taken = new Set(Object.values(n.held).flat().map(v => v.key)), said = one => one.places.every(place => place === 'read' || place === 'link'), got = new Map();
  for (let left = out.filter(one => one.list.length); left.length;) {
    left.sort((a, b) => b.list[0].sure - a.list[0].sure);
    const one = left[0], top = one.list[0];
    if (said(top) && taken.has(top.key)) one.list.shift();
    else { if (top.sure >= FLOOR) { got.set(one.prop, { prop: one.prop, kind: one.kind, key: top.key, sure: top.sure, place: top.place }); taken.add(top.key); } left.shift(); }
    left = left.filter(x => x.list.length);
  }
  return out.map(one => got.get(one.prop)).filter(Boolean);
}

const api = { PLACES, OFFERED, reads, learn, offers, clean, tokens };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).around = api;
})(typeof window !== 'undefined' ? window : globalThis);
