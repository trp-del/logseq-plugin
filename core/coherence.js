/* Whether the tags and properties hang together (the owner, 7 December 2026: "i need help with organizing and tidying
   ontology and properties and whether there is coherence"; asked which, all four). Ontology's To tidy lists what these find,
   each line with the one press that mends it (tend/ontology.js). No Logseq here.
     tagDoubles({ tags, pairs })  [{ keep, go, why }]: two tags that may be one (core/same.js: written the same,
                         one letter apart, one the plural of the other, shortened), never on one bullet
                         together and neither above the other. keep, go: { id, title, uuid, holders: Set of node ids }; keep
                         the one more bullets stand under.
     propDoubles({ props, held })  [{ keep, go, why }]: two properties of one type whose names say the same once the words
                         that only say the type are set aside ("Due date" and "Due"), never filled on one bullet together.
                         props: ident -> { ident, title, uuid, type, hidden }; held: ident -> [node id]. keep, go: { id:
                         ident, title, uuid, holders }
     across(a, b, tags)  whether two tags stand under different tops of the person's tree (branches(id, tags) those tops)
     taught({ tags, noPairs, noMoves })  what the lines said no to keep from being offered (below)
     placement({ tags, byTag, pairs, held })  [{ way, ident, from: [tag id], to: tag id, n?, of? }]:
                         'up'   every child tag of a tag (two at least) gives the property and the tag does not: given once on
                                the tag, the children have it through it
                         'down' a tag gives a property that only the notes of one tag under it fill: at least 5 filled, 9 in
                                10 of them under that one, none the tag's own (n of of)
     misfits({ tags, pairs, props, values, texts, isDay })  [{ way: 'range', ident, range: [tag id], untagged: [value],
                         other: [value] }]: the pages held under a property whose values must have a tag, that have no tag
                         (untagged) or another (other); [{ way: 'kind', ident, kind: 'number' | 'date', n, of }]: a text
                         property whose values are mostly amounts or days (8 in 10 of at least 5). values: ident -> [{ id,
                         uuid, title, holders }] (ground/read.js valuePages); texts: ident -> [text]; isDay(text) */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const same = node ? require('./same.js') : root.PluginDoor.same;
const tagsCore = node ? require('./tags.js') : root.PluginDoor.tags;
const LEAST = 5, MOST = 0.9, KIND = 0.8;

function ownNodes(tags, pairs) {
  const own = new Map();
  for (const [tag, n] of pairs || []) { if (!tags.has(tag)) continue; (own.get(tag) || own.set(tag, new Set()).get(tag)).add(n); }
  return own;
}
function nodesUnder(id, tags, own) { const all = new Set(); for (const one of tagsCore.under(id, tags)) for (const n of own.get(one) || []) all.add(n); return all; }

/* The person's own top split (the owner, 7 December 2026, "yes build 1", of: never suggest a merge or a move across your
   top-level split; that split is a decision already made): a tag's branches are the tags at the top, with tags under them,
   that it stands under (itself, where it is one). Two tags each under such a top, and no top in common, are across: never
   offered as one, and neither moved under the other's branch. A tag at the top with nothing under it is not placed yet, so
   it is across from nothing. */
function branches(id, tags) {
  const out = new Set();
  for (const t of tagsCore.above(id, tags)) { const tag = tags.get(t); if (tag && !(tag.parents || []).some(p => tags.has(p)) && [...tags.values()].some(k => (k.parents || []).includes(t))) out.add(t); }
  return out;
}
function across(a, b, tags) {
  const x = branches(a, tags), y = branches(b, tags);
  if (!x.size || !y.size) return false;
  for (const t of x) if (y.has(t)) return false;
  return true;
}
/* What a Not this teaches (the owner, 7 December 2026, "yes build 2"): two tags said not to be one keep the tags they stand
   under apart, so two others under those same two are not offered as one either; a tag said not to go under a tag keeps the
   tags beside it from going there, or under any tag below it. Only where it says something of the two sides: tags beside
   each other, or at the top, teach only themselves (the line said no to stays away by itself).
     taught({ tags, noPairs: [[tag id, tag id]], noMoves: [[tag id, to id]] })  { twin(a, b), move(tag, to) }: true where it
                         is kept from being offered */
function taught({ tags, noPairs = [], noMoves = [] } = {}) {
  const ups = id => (tags.get(id)?.parents || []).filter(p => tags.has(p)), key = (a, b) => a < b ? `${a} ${b}` : `${b} ${a}`;
  const pairs = new Set(), moves = new Set();
  for (const [a, b] of noPairs) { pairs.add(key(a, b)); const x = ups(a), y = ups(b); if (x.some(p => y.includes(p))) continue; for (const p of x) for (const q of y) pairs.add(key(p, q)); }
  for (const [tag, to] of noMoves) { moves.add(`${tag} ${to}`); for (const p of ups(tag)) moves.add(`${p} ${to}`); }
  return {
    twin: (a, b) => pairs.has(key(a, b)) || ups(a).some(p => ups(b).some(q => p !== q && pairs.has(key(p, q)))),
    move: (tag, to) => [...tagsCore.above(to, tags)].some(t => moves.has(`${tag} ${t}`) || ups(tag).some(p => moves.has(`${p} ${t}`))),
  };
}
// A name's words, every one kept: for tags and properties "Bank" and "Bank Account" are two things
const allWords = title => String(title || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').split(/[^a-z0-9]+/).filter(Boolean);
function tagDoubles({ tags, pairs } = {}) {
  if (!tags?.size) return [];
  const own = ownNodes(tags, pairs), list = [...tags.values()].map(tag => ({ id: tag.id, title: tag.title, uuid: tag.uuid, holders: own.get(tag.id) || new Set(), under: nodesUnder(tag.id, tags, own) }));
  // keep the one more bullets stand under, the tags below it counted; one above the other is a branch, not a double
  const found = same.pairs(list.map(one => ({ ...one, holders: one.holders })), { words: allWords, apart: (a, b) => !tagsCore.above(a.id, tags).has(b.id) && !tagsCore.above(b.id, tags).has(a.id) && !across(a.id, b.id, tags) });
  const byId = new Map(list.map(one => [one.id, one]));
  return found.map(({ keep, go, why }) => { const k = byId.get(keep.id), g = byId.get(go.id); return k.under.size >= g.under.size ? { keep: k, go: g, why } : { keep: g, go: k, why }; });
}

// Words that only say what kind a property is, set aside before two names are compared.
const TYPE_WORDS = { date: ['date', 'day', 'on', 'when'], datetime: ['date', 'day', 'time', 'on', 'when', 'at'], number: ['amount', 'number', 'no', 'num', 'count', 'total', 'value', 'sum'], node: ['name', 'page', 'who'], url: ['url', 'link', 'site', 'website'] };
function stripped(title, type) {
  const drop = new Set(TYPE_WORDS[type] || []), kept = String(title || '').split(/\s+/).filter(w => w && !drop.has(w.toLowerCase().replace(/[^a-z]/g, '')));
  return kept.length ? kept.join(' ') : String(title || '');
}
function propDoubles({ props, held } = {}) {
  const byType = new Map();
  for (const prop of props?.values?.() || []) {
    if (prop.hidden) continue;
    const one = { id: prop.ident, title: stripped(prop.title, prop.type), real: prop.title, uuid: prop.uuid, holders: new Set(held?.get(prop.ident) || []) };
    (byType.get(prop.type) || byType.set(prop.type, []).get(prop.type)).push(one);
  }
  const out = [];
  for (const list of byType.values()) for (const { keep, go, why } of same.pairs(list, { words: allWords })) out.push({ keep: { ...keep, title: keep.real }, go: { ...go, title: go.real }, why });
  return out;
}

function placement({ tags, byTag, pairs, held } = {}) {
  if (!tags?.size) return [];
  const gives = id => new Set(byTag?.get(id) || []), kids = new Map();
  for (const tag of tags.values()) for (const p of tag.parents || []) (kids.get(p) || kids.set(p, []).get(p)).push(tag.id);
  const givenAbove = (id, ident) => [...tagsCore.above(id, tags)].some(t => gives(t).has(ident));
  const out = [];
  for (const [p, list] of kids) {
    if (list.length < 2 || !tags.has(p)) continue;
    const shared = [...gives(list[0])].filter(ident => list.every(k => gives(k).has(ident)) && !givenAbove(p, ident));
    for (const ident of shared) out.push({ way: 'up', ident, from: list, to: p });
  }
  const own = ownNodes(tags, pairs), filled = new Map([...(held || [])].map(([ident, ids]) => [ident, new Set(ids)]));
  for (const [p, list] of kids) {
    if (!tags.has(p)) continue;
    for (const ident of gives(p)) {
      const by = filled.get(ident);
      if (!by) continue;
      if ([...(own.get(p) || [])].some(n => by.has(n))) continue;
      const all = [...nodesUnder(p, tags, own)].filter(n => by.has(n));
      if (all.length < LEAST) continue;
      for (const k of list) {
        const n = [...nodesUnder(k, tags, own)].filter(x => by.has(x)).length;
        if (n >= all.length * MOST) { out.push({ way: 'down', ident, from: [p], to: k, n, of: all.length }); break; }
      }
    }
  }
  return out;
}

const AMOUNT = /^\s*[-+−]?\s*[$€£¥]?\s*\d[\d,.' ]*\s*(k|m|bn|%|[$€£¥]|usd|eur|gbp|chf|jpy|cad|aud)?\s*$/i;
function misfits({ tags, pairs, props, values, texts, isDay } = {}) {
  const out = [], tagsOf = new Map();
  for (const [t, n] of pairs || []) (tagsOf.get(n) || tagsOf.set(n, []).get(n)).push(t);
  for (const prop of props?.values?.() || []) {
    if (prop.hidden) continue;
    if (prop.type === 'node' && prop.range?.length) {
      const fits = new Set(prop.range.flatMap(r => [...tagsCore.under(r, tags)])), untagged = [], other = [];
      for (const v of values?.get(prop.ident) || []) { const on = tagsOf.get(v.id) || []; if (on.some(t => fits.has(t))) continue; (on.length ? other : untagged).push(v); }
      if (untagged.length || other.length) out.push({ way: 'range', ident: prop.ident, range: prop.range, untagged, other });
    }
    if (prop.type === 'default') {
      const said = (texts?.get(prop.ident) || []).map(t => String(t).trim()).filter(Boolean);
      if (said.length < LEAST) continue;
      const amounts = said.filter(t => AMOUNT.test(t)).length, days = isDay ? said.filter(t => !AMOUNT.test(t) && isDay(t)).length : 0;
      if (amounts >= said.length * KIND) out.push({ way: 'kind', ident: prop.ident, kind: 'number', n: amounts, of: said.length });
      else if (days >= said.length * KIND) out.push({ way: 'kind', ident: prop.ident, kind: 'date', n: days, of: said.length });
    }
  }
  return out;
}

const api = { tagDoubles, propDoubles, placement, misfits, stripped, AMOUNT, branches, across, taught };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).coherence = api;
})(typeof window !== 'undefined' ? window : globalThis);
