/* What a list of Relations can follow one step further: the happenings that name the list's nodes in a role. No Logseq here.
   A list on a page (Employer of: the people who work at City of Hope) holds nodes. Other nodes, the happenings (the tags under
   the root the person named), hold one of those nodes under a property: "Ordered by", "Consulted by". Following the list lists
   those happenings under the page, each with the role and the node it names.
     holders   [[holder id, property ident, member id]]   what holds a member of the list under a property
     tagsOf    Map: node id -> [tag id]                    the tags the holders carry
     happen    Set of tag ids                              the tags that count as happenings (the named root and every tag under it)
     titles    Map: property ident -> its name
     skip      Set of node ids                             never listed (the page itself, the members, the list's own rows)
   offer(...)            { roles: [{ ident, title, n }], total } or null: the roles that name members, the most first, n the
                         happenings each holds; total, the happenings together, each counted once; null where there is none
   rows(..., chosen)     [{ id, under: [{ ident, label, member }] }]: each happening once, with the roles it names a member in
                         (chosen: the idents followed; none given, all); the roles in the order offer gives them
   clean(rules)          the rules, made safe
   rule(rules, key)      the roles followed for a list key (null: not followed; [] : all roles)
   follow(rules, key, roles)   rules with the key followed under those roles (a copy); unfollow(rules, key)  without it
   A rule is { key, roles: [ident] }, kept as a list; a record that is not one is let go. */
(function (root) {
function holding({ holders = [], tagsOf = new Map(), happen = new Set(), skip = new Set() }) {
  const out = [];
  for (const [holder, ident, member] of holders) {
    if (skip.has(holder)) continue;
    if (!(tagsOf.get(holder) || []).some(tag => happen.has(tag))) continue;
    out.push([holder, ident, member]);
  }
  return out;
}
function offer(input) {
  const by = new Map(), all = new Set(), titles = input.titles || new Map();
  for (const [holder, ident] of holding(input)) { if (!by.has(ident)) by.set(ident, new Set()); by.get(ident).add(holder); all.add(holder); }
  if (!all.size) return null;
  const roles = [...by].map(([ident, set]) => ({ ident, title: titles.get(ident) || ident, n: set.size })).sort((a, b) => b.n - a.n || a.title.localeCompare(b.title) || a.ident.localeCompare(b.ident));
  return { roles, total: all.size };
}
function rows(input, chosen) {
  const want = Array.isArray(chosen) && chosen.length ? new Set(chosen) : null, order = new Map(), out = new Map();
  (offer(input)?.roles || []).forEach((role, i) => order.set(role.ident, i));
  for (const [holder, ident, member] of holding(input)) {
    if (want && !want.has(ident)) continue;
    if (!out.has(holder)) out.set(holder, { id: holder, under: [] });
    const under = out.get(holder).under;
    if (!under.some(one => one.ident === ident && one.member === member)) under.push({ ident, label: (input.titles || new Map()).get(ident) || ident, member });
  }
  for (const one of out.values()) one.under.sort((a, b) => order.get(a.ident) - order.get(b.ident) || a.member - b.member);
  return [...out.values()];
}
const clean = rules => (Array.isArray(rules) ? rules : []).filter(one => one && typeof one.key === 'string' && one.key && Array.isArray(one.roles)).map(one => ({ key: one.key, roles: one.roles.filter(role => typeof role === 'string') }));
const rule = (rules, key) => { const one = clean(rules).find(r => r.key === key); return one ? one.roles : null; };
const unfollow = (rules, key) => clean(rules).filter(one => one.key !== key);
const follow = (rules, key, roles = []) => [...unfollow(rules, key), { key, roles: [...new Set(roles)] }];
const api = { offer, rows, rule, follow, unfollow, clean };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).through = api;
})(typeof window !== 'undefined' ? window : globalThis);
