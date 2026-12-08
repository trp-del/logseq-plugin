/* Whether the tags and properties hang together (the owner, 7 December 2026: "i need help with organizing and tidying
   ontology and properties and whether there is coherence"; asked which, all four). Ontology's To tidy lists what these find,
   each line with the one press that mends it (tend/ontology.js). No Logseq here.
     tagDoubles({ tags, pairs, vec, cosine, alike, notes })  [{ keep, go, why }]: two tags that may be one (core/same.js: written the same,
                         one letter apart, one the plural of the other, shortened, alike in meaning), never on one bullet
                         together and neither above the other. keep, go: { id, title, uuid, holders: Set of node ids }; keep
                         the one more bullets stand under. vec(id): the meaning of a tag's name, where known; alike: [[tag
                         id, tag id]] two tags whose bullets read alike (mutual), why 'bullets'; notes: [{ tags, unit }] the
                         bullets as the meaning model reads them: two tags whose bullets are about different things are not
                         offered, however alike their names (usedApart)
     mutual(places)      { alike: [[tag id, tag id]], places }: of what misplaced found, two tags whose bullets each read like
                         the other's are taken out of places as alike: two names for one kind more likely than one under the other
     propDoubles({ props, held })  [{ keep, go, why }]: two properties of one type whose names say the same once the words
                         that only say the type are set aside ("Due date" and "Due"), never filled on one bullet together.
                         props: ident -> { ident, title, uuid, type, hidden }; held: ident -> [node id]. keep, go: { id:
                         ident, title, uuid, holders }
     misplaced({ tags, notes })  [{ tag, to, n, of }]: a tag of at least 5 notes, half or more of which (n of of) read more
                         like the notes of a tag outside its branch than like those of its parent and the tags beside it
                         (and of the tags under those); a tag at the top, more than like its own; to: the deepest such tag at least 2 in 5 of them read
                         like (or a tag above it). notes: [{ id, tags: [tag id], unit: unit vector }] (core/regions.js R.notes)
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
const LEAST = 5, HALF = 0.5, SOME = 0.4, MARGIN = 0.02, MOST = 0.9, KIND = 0.8, PER_TAG = 80;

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
// Two tags whose bullets each read like the other's (misplaced both ways): not one under the other, but maybe one tag
function mutual(places) {
  const by = new Map((places || []).map(one => [`${one.tag} ${one.to}`, one])), alike = [], seen = new Set();
  for (const one of places || []) if (by.has(`${one.to} ${one.tag}`) && !seen.has(one.to)) { alike.push([one.tag, one.to]); seen.add(one.tag); }
  const twin = new Set(alike.flat());
  return { alike, places: (places || []).filter(one => !twin.has(one.tag)) };
}
/* Whether two tags are used for different things (the owner, 8 December 2026: "yes build the spelled-alike check", after a
   trial on made-up tags in which the meaning of what two tags are used on told one from two for 20 of 24 pairs, and the names
   alone could not: "Contact" and "Contract"). The middle of each tag's own bullets, as the meaning model reads them; two tags are
   used apart where their middles are less alike than USED_ALIKE of all the pairs of tags in the graph are, so it holds for
   either meaning model. Not known (never apart) where either tag has fewer than TWO bullets read, or the graph fewer than
   ENOUGH such tags to compare with. */
const USED_ALIKE = 0.8, TWO = 2, ENOUGH = 6, COMPARED = 300;
function usedApart(tags, notes) {
  const dims = notes?.find(n => n.unit)?.unit.length || 0, sums = new Map(), count = new Map();
  for (const note of notes || []) {
    if (!note.unit || note.unit.length !== dims) continue;
    for (const tag of new Set(note.tags || [])) {
      if (!tags.has(tag)) continue;
      const sum = sums.get(tag) || sums.set(tag, new Float64Array(dims)).get(tag);
      for (let d = 0; d < dims; d++) sum[d] += note.unit[d];
      count.set(tag, (count.get(tag) || 0) + 1);
    }
  }
  const mid = new Map();
  for (const [tag, sum] of sums) { if (count.get(tag) < TWO) continue; let l = 0; for (let d = 0; d < dims; d++) l += sum[d] * sum[d]; l = Math.sqrt(l) || 1; mid.set(tag, Float64Array.from(sum, x => x / l)); }
  if (mid.size < ENOUGH) return () => false;
  const dot = (a, b) => { let x = 0; for (let d = 0; d < dims; d++) x += a[d] * b[d]; return x; };
  const some = [...mid.values()].slice(0, COMPARED), all = [];
  for (let i = 0; i < some.length; i++) for (let j = i + 1; j < some.length; j++) all.push(dot(some[i], some[j]));
  all.sort((a, b) => a - b);
  const bar = all[Math.min(all.length - 1, Math.floor(all.length * USED_ALIKE))];
  return (a, b) => mid.has(a) && mid.has(b) && dot(mid.get(a), mid.get(b)) < bar;
}
function tagDoubles({ tags, pairs, vec, cosine, alike = [], notes } = {}) {
  if (!tags?.size) return [];
  const apartInUse = usedApart(tags, notes);
  const own = ownNodes(tags, pairs), list = [...tags.values()].map(tag => ({ id: tag.id, title: tag.title, uuid: tag.uuid, holders: own.get(tag.id) || new Set(), under: nodesUnder(tag.id, tags, own) }));
  // keep the one more bullets stand under, the tags below it counted; one above the other is a branch, not a double
  const found = same.pairs(list.map(one => ({ ...one, holders: one.holders })), { vec, cosine, words: allWords, apart: (a, b) => !tagsCore.above(a.id, tags).has(b.id) && !tagsCore.above(b.id, tags).has(a.id) && !across(a.id, b.id, tags) && !apartInUse(a.id, b.id) });
  const byId = new Map(list.map(one => [one.id, one])), used = new Set(found.flatMap(one => [one.keep.id, one.go.id]));
  for (const [a, b] of alike) if (byId.has(a) && byId.has(b) && !used.has(a) && !used.has(b) && !across(a, b, tags)) { found.push({ keep: byId.get(a), go: byId.get(b), why: 'bullets' }); used.add(a); used.add(b); }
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

function misplaced({ tags, notes } = {}) {
  if (!tags?.size || !notes?.length) return [];
  const dims = notes.find(n => n.unit)?.unit.length || 0;
  if (!dims) return [];
  const sums = new Map(), count = new Map(), mine = new Map();
  for (const note of notes) {
    if (!note.unit || note.unit.length !== dims) continue;
    for (const tag of new Set(note.tags || [])) {
      if (!tags.has(tag)) continue;
      const sum = sums.get(tag) || sums.set(tag, new Float64Array(dims)).get(tag);
      for (let d = 0; d < dims; d++) sum[d] += note.unit[d];
      count.set(tag, (count.get(tag) || 0) + 1);
      (mine.get(tag) || mine.set(tag, []).get(tag)).push(note);
    }
  }
  const length2 = new Map([...sums].map(([tag, sum]) => { let l = 0; for (let d = 0; d < dims; d++) l += sum[d] * sum[d]; return [tag, l]; }));
  // how alike a note is to the middle of a tag's notes, itself left out where it is one of them
  const like = (note, tag, dot) => {
    if (!(note.tags || []).includes(tag)) return dot / (Math.sqrt(length2.get(tag)) || 1);
    if (count.get(tag) < 2) return -Infinity;
    return (dot - 1) / (Math.sqrt(Math.max(length2.get(tag) - 2 * dot + 1, 1e-9)));
  };
  const depth = id => tagsCore.path ? tagsCore.path(id, tags).length : 0;
  const out = [];
  for (const [id, list] of mine) {
    if (list.length < LEAST) continue;
    const parent = tagsCore.parent(tags.get(id), tags), home = tagsCore.under(parent ? parent.id : id, tags), above = tagsCore.above(id, tags);
    // under a tag: alike its parent and the tags beside it (and theirs), its own branch left out, as a tag always reads like
    // itself; at the top: alike its own notes
    const own = tagsCore.under(id, tags), inside = parent ? [...sums.keys()].filter(t => home.has(t) && !own.has(t)) : [id];
    const outside = [...sums.keys()].filter(t => !home.has(t) && !above.has(t) && count.get(t) >= 3 && !across(id, t, tags));   // within its own top branch
    if (!outside.length) continue;
    if (!inside.length) inside.push(id);   // nothing beside it to read like: its own notes
    const votes = new Map(), read = list.slice(0, PER_TAG);
    let n = 0;
    for (const note of read) {
      const dot = tag => { const s = sums.get(tag); let x = 0; for (let d = 0; d < dims; d++) x += s[d] * note.unit[d]; return x; };
      let best = -Infinity; for (const t of inside) best = Math.max(best, like(note, t, dot(t)));
      let far = -Infinity, to = 0; for (const t of outside) { const v = like(note, t, dot(t)); if (v > far) { far = v; to = t; } }
      if (far > best + MARGIN) { n++; for (const t of tagsCore.above(to, tags)) if (!home.has(t) && !above.has(t)) votes.set(t, (votes.get(t) || 0) + 1); }
    }
    if (n < read.length * HALF || n < 3) continue;
    const enough = [...votes].filter(([, v]) => v >= read.length * SOME && v >= 3).sort((a, b) => depth(b[0]) - depth(a[0]) || b[1] - a[1]);
    if (enough.length) out.push({ tag: id, to: enough[0][0], n, of: read.length });
  }
  return out.sort((a, b) => b.n / b.of - a.n / a.of);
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

const api = { usedApart, tagDoubles, propDoubles, misplaced, mutual, placement, misfits, stripped, AMOUNT, branches, across, taught };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).coherence = api;
})(typeof window !== 'undefined' ? window : globalThis);
