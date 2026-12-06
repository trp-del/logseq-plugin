/* Where a tag sits among the tags: the path from it up to the top. No Logseq here.
   path(id, tags) answers [tag, its parent, the parent's parent, …]; tags: id -> { id, title, uuid, parents: [id] }.
   A tag under several parents follows the first by name; a loop among parents ends the path where it would repeat.
   parent(tag, tags) answers the one tag it is shown under (the first parent by name), null at the top: every place that
   moves a tag by where it stands asks this (Move up a level, a merge, a page's place)
   above(id, tags) answers the ids of the tag and of every tag above it, by every parent.
   tree(tags)          the tags as an outline: [{ tag, depth }], tops by name, each tag's children under it by name
   under(id, tags)     the ids of a tag and of every tag below it
   folds(list, shut)   an outline [{ depth, name }] with some of its tags folded (shut(name)): for each line { kids, shut,
                       hidden }: whether lines stand under it, whether it is folded, whether a fold above hides it
   found(list, hit)    an outline [{ depth, name }] narrowed to the names hit(name) takes: for each line 'hit', 'path' (a tag
                       one of them sits under, kept so it is seen in its place) or '' (left out)
   holds(name, words)  whether a name holds every word typed (lower case): its letters, its words' first letters, or one slip
   suggester(tags, named)       the same read once for many names: answers title -> tag id or 0
   suggest(title, tags, named)  the tag a new page of that name most likely is, by the names of the pages that have tags; 0 for none
   counts(tags, pairs) tag id -> how many nodes hold it or a tag below it; pairs: [[tag id, node id]]
   filled(tags, pairs, byTag, held)  ident -> { on: [tag id], filled, of }: the tags that give each property (byTag: tag id ->
                       [ident]), the one with the most nodes first; of: the nodes of those tags (and of the tags below them), summed
                       over the tags; filled: how many of them hold something under it (held: ident -> [node id]). A property
                       no tag gives: on [], of 0, filled the nodes that hold it.
   usage(tags, pairs, held)  (tag id, ident) -> { n, of }: of the nodes of a tag and of the tags below it, how many (of), and
                       how many hold something under the property (n); worked out when first asked, then kept
   seldom({ n, of })   whether a property is seldom filled on a tag: in fewer than 1 in 10 of at least 10 of its nodes (the
                       owner agreed, 6 December 2026, "ok agree": the count of empty properties leaves those out, and the
                       Ontology page says which they are)
   tidy({ tags, pairs, byTag, props, held })   what the Ontology page's To tidy lists (the owner agreed, 6 December 2026, "ok
                       agree"): [{ kind, items: [{ what: 'tag' | 'prop', id, title, uuid, on?: tag, n, of }] }], each kind
                       only where it has items: 'empty' tags no note holds, nor one of the tags under them (only the topmost
                       of such a branch); 'once' tags one note holds; 'seldom' a property seldom filled on a tag that gives it
                       (n of of); 'never' a property no node holds a value under. props: ident -> { ident, title, uuid,
                       hidden }
   step(id, tags, out) one step in or out for a tag, as Tab and Shift-Tab do in any outline, worked out from the tags and never
                       from what is drawn: in, under the tag just above it at its own level; out, under the tag its own
                       sits under. Answers the id of the tag it goes under, 0 for the top, null where there is nowhere to go
   going(things, nodes) the question before tags or properties are deleted, counting what truly goes. things: [{ kind: 'tag'
                       or 'property', title, nodes, kids, bullets }]: nodes, how many hold it (a tag: itself, not the tags
                       below it; a property: a value under it); kids, a tag's child tags that are not deleted with it;
                       bullets, the bullets written on its page. Where Undo would not bring it all back, the question says a copy
                       is kept (ground/backup.js keeps one before a tag goes). nodes: how many nodes together, where the caller counted a
                       node once that holds two of them. Answers { words, note, yes, whole }; whole: an Undo brings back
                       all that went: a tag with nothing going with it, and always a property, whose values and tags come
                       back with it (ground/write.js dropProperty, F220 of the rundown, 28 November 2026) */
(function (root) {
// The one tag a tag is shown under: of several parents, the first by name; null at the top.
const parentOf = (tag, tags) => (tag?.parents || []).map(id => tags.get(id)).filter(Boolean).sort((a, b) => a.title.localeCompare(b.title))[0] || null;
function path(id, tags) {
  const out = [], seen = new Set();
  for (let at = tags.get(id); at && !seen.has(at.id); ) {
    out.push(at); seen.add(at.id);
    at = parentOf(at, tags);
  }
  return out;
}
// A tag and every tag above it, by every parent.
function above(id, tags) {
  const out = new Set(), todo = [id];
  while (todo.length) { const at = todo.pop(), tag = tags.get(at); if (!tag || out.has(at)) continue; out.add(at); todo.push(...tag.parents); }
  return out;
}
function tree(tags) {
  const kids = new Map(), tops = [];
  for (const tag of tags.values()) { const parent = parentOf(tag, tags); if (parent) { if (!kids.has(parent.id)) kids.set(parent.id, []); kids.get(parent.id).push(tag); } else tops.push(tag); }
  const out = [], seen = new Set(), byName = (a, b) => a.title.localeCompare(b.title);
  const walk = (tag, depth) => { if (seen.has(tag.id)) return; seen.add(tag.id); out.push({ tag, depth }); for (const kid of (kids.get(tag.id) || []).sort(byName)) walk(kid, depth + 1); };
  for (const tag of tops.sort(byName)) walk(tag, 0);
  for (const tag of [...tags.values()].sort(byName)) walk(tag, 0);   // tags caught in a loop of parents have no top: they stand at the top
  return out;
}
function under(id, tags) {
  const out = new Set([id]);
  for (let grew = true; grew; ) { grew = false; for (const tag of tags.values()) if (!out.has(tag.id) && tag.parents.some(parent => out.has(parent))) { out.add(tag.id); grew = true; } }
  return out;
}
// The nodes that hold each tag itself (pairs of a tag and a node), and the nodes under a tag: its own and those of every tag below it, each once.
function ownNodes(tags, pairs) { const own = new Map(); for (const [tag, node] of pairs) { if (!tags.has(tag)) continue; if (!own.has(tag)) own.set(tag, new Set()); own.get(tag).add(node); } return own; }
function nodesUnder(id, tags, own) { const all = new Set(); for (const one of under(id, tags)) for (const node of own.get(one) || []) all.add(node); return all; }
// How many nodes stand under each tag: its own and those of every tag below it, a node counted once.
function counts(tags, pairs) {
  const own = ownNodes(tags, pairs);
  const out = new Map();
  for (const id of tags.keys()) out.set(id, nodesUnder(id, tags, own).size);
  return out;
}
// How filled each property is on the tags that give it, as Ontology's table of properties says it ("2 of 6").
function filled(tags, pairs, byTag, held) {
  const own = ownNodes(tags, pairs);
  const nodesOf = new Map(), nodes = id => { if (!nodesOf.has(id)) nodesOf.set(id, nodesUnder(id, tags, own)); return nodesOf.get(id); };
  const out = new Map();
  for (const [ident, ids] of held) out.set(ident, { on: [], filled: new Set(ids).size, of: 0 });
  const given = new Map();
  for (const [tag, idents] of byTag) if (tags.has(tag)) for (const ident of idents) { if (!given.has(ident)) given.set(ident, []); given.get(ident).push(tag); }
  for (const [ident, on] of given) {
    const holding = new Set(held.get(ident) || []);
    on.sort((a, b) => nodes(b).size - nodes(a).size || tags.get(a).title.localeCompare(tags.get(b).title));
    let n = 0, of = 0;
    for (const tag of on) { const all = nodes(tag); of += all.size; for (const node of all) if (holding.has(node)) n++; }
    out.set(ident, { on, filled: n, of });
  }
  return out;
}
function usage(tags, pairs, held) {
  const own = ownNodes(tags, pairs), nodes = new Map(), holding = new Map(), kept = new Map();
  return (tag, ident) => {
    const key = tag + ' ' + ident;
    if (kept.has(key)) return kept.get(key);
    if (!nodes.has(tag)) nodes.set(tag, nodesUnder(tag, tags, own));
    if (!holding.has(ident)) holding.set(ident, new Set(held.get(ident) || []));
    const all = nodes.get(tag), has = holding.get(ident);
    let n = 0;
    for (const node of all) if (has.has(node)) n++;
    const out = { n, of: all.size };
    kept.set(key, out);
    return out;
  };
}
const SELDOM_LEAST = 10, SELDOM_SHARE = .1;
const seldom = one => !!one && one.of >= SELDOM_LEAST && one.n / one.of < SELDOM_SHARE, seldom_ = seldom;
function tidy({ tags, pairs, byTag, props, held }) {
  const own = ownNodes(tags, pairs), total = id => nodesUnder(id, tags, own).size, rate = usage(tags, pairs, held), byName = (a, b) => a.title.localeCompare(b.title);
  const out = [], add = (kind, items) => { if (items.length) out.push({ kind, items: items.sort(byName) }); };
  const all = [...tags.values()], size = new Map(all.map(tag => [tag.id, total(tag.id)]));
  add('empty', all.filter(tag => !size.get(tag.id) && !(tag.parents || []).some(up => tags.has(up) && !size.get(up))).map(tag => ({ what: 'tag', id: tag.id, title: tag.title, uuid: tag.uuid })));
  add('once', all.filter(tag => size.get(tag.id) === 1).map(tag => ({ what: 'tag', id: tag.id, title: tag.title, uuid: tag.uuid })));
  const seldom = [], never = [...props.values()].filter(prop => !prop.hidden && !new Set(held.get(prop.ident) || []).size), none = new Set(never.map(prop => prop.ident));
  for (const [tag, idents] of byTag) if (tags.has(tag)) for (const ident of idents) {
    const prop = props.get(ident), r = rate(tag, ident);
    if (prop && !prop.hidden && !none.has(ident) && seldom_(r)) seldom.push({ what: 'prop', title: prop.title, uuid: prop.uuid, ident, on: tags.get(tag), n: r.n, of: r.of });
  }
  add('seldom', seldom);
  add('never', never.map(prop => ({ what: 'prop', title: prop.title, uuid: prop.uuid, ident: prop.ident })));
  return out;
}
function folds(list, shut) {
  let cut = Infinity;   // the depth of the fold the lines below stand under
  return list.map((line, i) => {
    const depth = line.depth || 0, kids = (list[i + 1]?.depth || 0) > depth;
    if (depth <= cut) cut = Infinity;
    const hidden = depth > cut, folded = kids && !!shut(line.name);
    if (!hidden && folded) cut = depth;
    return { kids, shut: folded, hidden };
  });
}
function found(list, hit) {
  const out = list.map(line => hit(line.name) ? 'hit' : '');
  let level = 0;   // walking up from the end: a line less deep than the last one kept is what that one sits under
  for (let i = list.length - 1; i >= 0; i--) {
    const depth = list[i].depth || 0;
    if (!out[i] && depth < level) out[i] = 'path';
    if (out[i]) level = depth;
  }
  return out;
}
function step(id, tags, out) {
  const list = tree(tags), at = list.findIndex(row => row.tag.id === id);
  if (at < 0) return null;
  const depth = list[at].depth;
  // The nearest tag above in the outline at a depth: the one beside it (its own depth), the one its own sits under (two less).
  const up = want => { for (let i = at - 1; i >= 0; i--) { if (list[i].depth === want) return list[i].tag.id; if (list[i].depth < want) return null; } return null; };
  if (!out) return up(depth);
  if (!depth) return null;
  return depth > 1 ? up(depth - 2) ?? 0 : 0;
}
function going(things, nodes = things.reduce((n, one) => n + (one.nodes || 0), 0)) {
  const kind = things[0]?.kind === 'property' ? 'property' : 'tag', one = things.length === 1, sum = name => things.reduce((n, thing) => n + (thing[name] || 0), 0);
  // A property comes back whole with Undo, its values and the tags that gave it with it (ground/write.js dropProperty, F220).
  const kids = kind === 'tag' ? sum('kids') : 0, bullets = sum('bullets'), whole = kind === 'property' || (!nodes && !kids && !bullets);
  const it = one ? 'it' : 'them', its = one ? 'its' : 'their', said = [];
  if (kind === 'tag') {
    if (nodes) said.push(`${nodes} ${nodes === 1 ? 'node holds' : 'nodes hold'} ${it}. ${one ? 'It is' : 'They are'} taken off ${nodes === 1 ? 'that node' : 'every one of them'}.`);
    if (kids) said.push(`${one ? 'Its' : 'Their'} ${kids === 1 ? 'child tag stays' : `${kids} child tags stay`}, without ${it} as ${kids === 1 ? 'its parent' : 'their parent'}.`);
  } else said.push(nodes ? `${nodes} ${nodes === 1 ? 'node holds' : 'nodes hold'} a value under ${it}. ${nodes === 1 && one ? 'That value is' : 'Those values are'} deleted with ${it}.` : `No node holds a value under ${it}.`);
  if (bullets) said.push(`The ${bullets === 1 ? 'bullet written on' : `${bullets} bullets written on`} ${its} ${one ? 'page' : 'pages'} ${bullets === 1 ? 'is' : 'are'} deleted with ${it}.`);
  if (whole && kind === 'tag') said.push(`No node holds ${it}, ${one ? 'it has' : 'they have'} no child tags and nothing is written on ${its} ${one ? 'page' : 'pages'}.`);
  const name = one ? `the ${kind} “${things[0].title}”` : `${things.length} ${kind === 'tag' ? 'tags' : 'properties'}`;
  return { words: `Delete ${name}?${whole ? '' : ' A copy is kept for 30 days.'}`, note: said.join(' '), yes: one ? `Delete the ${kind}` : `Delete ${name}`, whole };
}
/* Whether a name holds every word typed. A word is held where its letters stand anywhere in the name; or where they are the
   first letters of the name's words in turn ("cl" for Cover Letter); or, from four letters, where one of the name's words
   starts with them but for one slip: a letter wrong, missing, too many, or two changed about ("compny", "comapny"). */
function slip(a, b) {   // whether a and b differ by one slip at most
  if (a === b) return true;
  const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false;
  let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
function holds(name, words) {
  const text = String(name || '').toLowerCase(), parts = text.split(/[^\p{L}\p{N}]+/u).filter(Boolean), firsts = parts.map(part => part[0]).join('');
  return words.every(word => text.includes(word)
    || (word.length >= 2 && parts.length >= 2 && firsts.startsWith(word))
    || (word.length >= 4 && parts.some(part => [-1, 0, 1].some(more => part.length >= word.length + more && slip(part.slice(0, word.length + more), word)))));
}
/* The tag a new page most likely is, from its name alone, or 0 where nothing says. tags: id -> { title }; named: the pages that
   have tags, [{ title, tags: [id] }]. A tag whose own name stands in the page's name counts most ("Hilton Hotel": Hotel); then
   each word the name shares with pages of a tag, by how much that word is that tag's own (of the pages holding the word, the
   share that have the tag: "Dr. Lee" beside two doctors named "Dr. …"). A word of one or two letters counts only where two
   pages of the tag hold it. One tag must stand clear of the rest, or none is said. */
function suggester(tags, named) {   // read once for many names: word -> { all: pages holding it, by: tag id -> pages of the tag holding it }
  const wordsOf = text => String(text || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean), held = new Map();
  for (const page of named) for (const word of new Set(wordsOf(page.title))) {
    if (!held.has(word)) held.set(word, { all: 0, by: new Map() });
    const at = held.get(word); at.all++; for (const id of page.tags) at.by.set(id, (at.by.get(id) || 0) + 1);
  }
  const names = [...tags].map(([id, tag]) => [id, wordsOf(tag.title)]).filter(([, name]) => name.length);
  return title => {
    const mine = [...new Set(wordsOf(title))]; if (!mine.length) return 0;
    const score = new Map(), add = (id, by) => score.set(id, (score.get(id) || 0) + by);
    for (const [id, name] of names) if (name.every(word => mine.includes(word))) add(id, 2);
    for (const word of mine) { const at = held.get(word); if (at) for (const [id, count] of at.by) if (tags.has(id) && (word.length >= 3 || count >= 2)) add(id, count / at.all); }
    const best = [...score].sort((a, b) => b[1] - a[1]);
    return best.length && best[0][1] >= 1 && (best.length < 2 || best[0][1] > best[1][1]) ? best[0][0] : 0;
  };
}
const suggest = (title, tags, named) => suggester(tags, named)(title);
const api = { path, parent: parentOf, above, tree, under, folds, found, counts, filled, usage, seldom, tidy, step, going, holds, suggest, suggester };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).tags = api;
})(typeof window !== 'undefined' ? window : globalThis);
