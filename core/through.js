/* Derived relations of a list: what else contains the list's nodes, one step further. No Logseq here.
   A list on a page (Employer of: the people who work at City of Hope) has nodes. Other nodes, the happenings (the tags under the
   root the person named), contain one of those nodes under a property ("Ordered by", "Consulted by"). Each such property is a
   derived relation of the list: its tab shows those nodes in place of the list's own, each saying the node it came through.
     holders   [[holder id, property ident, member id]]   a node containing a member of the list under a property
     members   [id]                                        the list's nodes in play (the kind tab in force narrows them)
     tagsOf    Map: node id -> [tag id]                    the tags the holders carry
     happen    Set of tag ids                              the tags that count as happenings (the named root and every tag under it)
     ranges    Map: property ident -> [tag id]             the tags a property's values must have; none: a generic property
     titles    Map: property ident -> its name
     skip      Set of node ids                             never listed (the page itself, the list's own rows)
   candidates({ holders, members, tagsOf, happen, ranges, titles, skip, first, few })
                         [{ ident, title, n, inside, pairs }]: the relations that find something, most nodes first, then by name;
                         n the nodes found; inside the members they contain; pairs [[node, member]]. Few relations: all stand. Past `limit` (12), those no
                         happening contains go, then generic ones (no range); past `few` (6), those finding one node. Happenings, then specific ones, first. first: idents (kept, last
                         viewed) put before the rest, in that order; keep: idents the single-node cut does not take away.
   restrict(list, ok, { first, keep, few })   the same relations for the members ok(member) takes only, counted again (none left: gone)
   rowsFor(candidate)    [{ id, under: [{ member }] }]: each node found once, with the members it contains, in the order seen
   The kept relations are a list of { key, ident }: key the list's, ident the relation's.
   clean(rules)  kept(rules, key)  keep(rules, key, ident)  drop(rules, key, ident)   (each answers a new list) */
(function (root) {
// The cuts and the order, from the relations found: a relation finding one node is left out where more than `few` remain
// (unless it is kept); kept ones (and `first`) stand first, in that order, then the most nodes, then the name.
function settle(list, { first = [], keep = [], few = 6, limit = 12 } = {}) {
  const kept = new Set(keep), ok = one => kept.has(one.ident);
  let out = list.filter(one => one.n);
  // Few relations: all of them stand. Past `limit`, what no happening contains goes, then the generic properties; past `few`, those finding one node.
  if (out.length > limit) out = out.filter(one => one.happening || ok(one));
  if (out.length > limit) out = out.filter(one => !one.generic || ok(one));
  if (out.length > few) out = out.filter(one => one.n > 1 || ok(one));
  const rank = ident => { const at = first.indexOf(ident); return at < 0 ? Infinity : at; };
  return out.sort((a, b) => rank(a.ident) - rank(b.ident) || (b.happening ? 1 : 0) - (a.happening ? 1 : 0) || (a.generic ? 1 : 0) - (b.generic ? 1 : 0) || b.n - a.n || a.title.localeCompare(b.title) || a.ident.localeCompare(b.ident));
}
function candidates({ holders = [], members = [], tagsOf = new Map(), happen = new Set(), ranges = new Map(), titles = new Map(), skip = new Set(), first = [], keep = [], few = 6, limit = 12 }) {
  const inPlay = new Set(members), by = new Map();
  for (const [holder, ident, member] of holders) {
    if (!inPlay.has(member) || skip.has(holder)) continue;
    if (!by.has(ident)) by.set(ident, { ident, title: titles.get(ident) || ident, seen: new Set(), nodes: new Set(), inside: new Set(), pairs: [], happening: false, generic: !(ranges.get(ident) || []).length });
    const one = by.get(ident);
    if ((tagsOf.get(holder) || []).some(tag => happen.has(tag))) one.happening = true;
    const pair = holder + ',' + member;
    if (!one.seen.has(pair)) { one.seen.add(pair); one.pairs.push([holder, member]); }
    one.nodes.add(holder); one.inside.add(member);
  }
  return settle([...by.values()].map(one => ({ ident: one.ident, title: one.title, n: one.nodes.size, inside: [...one.inside], pairs: one.pairs, happening: one.happening, generic: one.generic })), { first, keep, few, limit });
}
// The same relations for some of the members only (a kind tab on the list): what they contain, counted again, the cuts again.
function restrict(list, ok, options) {
  return settle((list || []).map(one => {
    const pairs = one.pairs.filter(([, member]) => ok(member));
    return { ...one, pairs, n: new Set(pairs.map(([holder]) => holder)).size, inside: [...new Set(pairs.map(([, member]) => member))] };
  }), options);
}
function rowsFor(candidate) {
  const out = new Map();
  for (const [holder, member] of candidate?.pairs || []) {
    if (!out.has(holder)) out.set(holder, { id: holder, under: [] });
    out.get(holder).under.push({ member });
  }
  return [...out.values()];
}
const clean = rules => (Array.isArray(rules) ? rules : []).filter(one => one && typeof one.key === 'string' && one.key && typeof one.ident === 'string' && one.ident).map(one => ({ key: one.key, ident: one.ident }));
const kept = (rules, key) => clean(rules).filter(one => one.key === key).map(one => one.ident);
const drop = (rules, key, ident) => clean(rules).filter(one => !(one.key === key && one.ident === ident));
const keep = (rules, key, ident) => [...drop(rules, key, ident), { key, ident }];
// Normalize either second step to [result, route, intermediate]. Preserve
// existing incoming identifiers so kept tabs survive the upgrade.
function routes({ first, outward, members, incoming, outgoing, titles, ranges, tagsOf, happen, skip }) {
  const active = new Set(members), holders = [], labels = new Map(), constraints = new Map(), via = new Map();
  function add(id, prop, mid, forward) {
    if (!active.has(mid) || skip.has(id) || id === mid) return;
    const name = titles.get(prop) || prop;
    const ident = !outward && !forward ? prop : JSON.stringify([outward, first, forward, prop]);
    const same = first === prop && outward !== forward;
    const label = same ? (outward ? 'Same ' : 'Together in ') + name
      : forward ? name + ' via ' + (titles.get(first) || first) : name;
    labels.set(ident, label);
    constraints.set(ident, ranges.get(prop));
    via.set(ident, forward ? name + ' on' : name);
    holders.push([id, ident, mid]);
  }
  for (const [id, prop, mid] of incoming) add(id, prop, mid, false);
  for (const [mid, prop, id] of outgoing) add(id, prop, mid, true);
  return candidates({ holders, members, tagsOf, happen, ranges: constraints, titles: labels, skip,
    few: Infinity, limit: Infinity }).map(c => ({ ...c, via: via.get(c.ident), literal: outward || c.ident.startsWith('[') }));
}
const api = { routes, candidates, restrict, settle, rowsFor, clean, kept, keep, drop };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).through = api;
})(typeof window !== 'undefined' ? window : globalThis);
