/* NODE: a list followed one step further. A list on a page (Employer of: the people who work at City of Hope) holds nodes; the
   happenings that name those nodes in a role (Consulted by, Ordered by) stand in a list of their own, "Through Employer of",
   above it, each row saying the role and the node. Decided in core/through.js; this reads, keeps what is followed and draws the menu.
   Off until a tag is named in the setting "Happenings root tag": every tag under it is a happening. With none named, nothing
   here reads, offers or draws, and a page is as it was.
   A list's ⋯ offers "Follow what they took part in" only where happenings really name its nodes; the roles to follow are then
   asked (all, or one). What is followed is kept on this computer, for the list's property on every page (lk.through).
     G.followed.add(made, node)           the page's lists with each followed list's own list put above it, and each property's list
                                          given .offer { roles, total } where something could be followed; the lists as they were on any failure
     G.followed.items(state, box, at)     the lines a list's menu adds: Follow, or Roles included… and Stop following
     G.followed.clear()                   every list let go (a check begins from none) */
(function () {
const G = window.PluginDoor, T = G.through;
const CAP = 300;   // the nodes of a list asked about: a list longer than this offers from its first ones
const store = G.touch.kept('lk.through', []);
let rules = null;
const kept = { get() { if (rules == null) rules = T.clean(store.get()); return rules; }, set(next) { rules = next; store.set(next); } };
const rootName = () => String(G.setting('throughRoot') || '').trim().toLowerCase();
const on = () => G.on('through') && !!rootName();
async function add(made, node) {
  if (!on()) return made;
  try {
    const [tags, pairs, schema] = await Promise.all([G.read.tags(), G.read.tagPairs(), G.read.schema()]);
    const root = [...tags.values()].find(tag => tag.title.toLowerCase() === rootName());
    if (!root) return made;
    const happen = G.tags.under(root.id, tags), tagsOf = new Map(), titles = new Map([...schema.props].map(([ident, prop]) => [ident, prop.title]));
    for (const [tag, id] of pairs) { if (!tagsOf.has(id)) tagsOf.set(id, []); tagsOf.get(id).push(tag); }
    const named = G.listview.named(), followed = kept.get(), out = [];
    const read = await Promise.all(made.map(async list => {
      if (list.kind !== 'property' || !list.rows.length) return null;
      const members = list.rows.map(row => row.id).slice(0, CAP);
      return { members, holders: await G.read.holdersOfMany(members) };
    }));
    for (let i = 0; i < made.length; i++) {
      const list = made[i], got = read[i];
      if (!got) { out.push(list); continue; }
      const input = { holders: got.holders, tagsOf, happen, titles, skip: new Set([node.id, ...got.members, ...list.rows.map(row => row.id)]) };
      const offer = T.offer(input), roles = T.rule(followed, list.key);
      const source = offer ? { ...list, offer } : list;
      if (offer && roles) {
        const rows = T.rows(input, roles), byId = new Map(list.rows.map(row => [row.id, row])), nodes = await G.read.describe(rows.map(row => row.id));
        const links = rows.map(row => nodes.get(row.id) && ({ prop: { ident: `through:${list.key}`, title: 'through' }, node: { ...nodes.get(row.id), under: row.under.map(one => ({ label: one.label, uuid: byId.get(one.member)?.uuid, words: byId.get(one.member)?.words || '' })).filter(one => one.uuid) } })).filter(Boolean);
        const [made1] = G.lists.lists({ links, own: node.day || 0 });
        if (made1) out.push({ ...made1, key: `through:${list.key}`, kind: 'through', name: `Through ${G.reads.back(list.prop.title, named)}`, prop: null, source: list.key, offer });
      }
      out.push(source);
    }
    return out;
  } catch (error) { console.error('Logseq Plugin: a list could not be followed', error); return made; }
}
const said = n => `${n} ${n === 1 ? 'happening' : 'happenings'}`;
function items(state, box, at) {
  const list = box.lkList, again = () => state.again();
  if (!on()) return [];
  if (list.kind === 'property' && list.offer && T.rule(kept.get(), list.key) == null) {
    const { roles, total } = list.offer, follow = chosen => { kept.set(T.follow(kept.get(), list.key, chosen)); again(); };
    return [{ gap: true }, { word: 'Follow what they took part in', take: () => G.menu(at, [{ group: `${said(total)} name them in a role` },
      { word: 'In every role', value: String(total), take: () => follow([]) },
      ...roles.map(role => ({ word: role.title, face: 'prop', value: String(role.n), take: () => follow([role.ident]) }))]) }];
  }
  if (list.kind === 'through') {
    const key = list.source, now = T.rule(kept.get(), key) || [], all = list.offer.roles, has = ident => !now.length || now.includes(ident);
    const toggle = ident => {
      const next = has(ident) ? (now.length ? now : all.map(role => role.ident)).filter(one => one !== ident) : [...now, ident];
      kept.set(next.length ? T.follow(kept.get(), key, next.length === all.length ? [] : next) : T.unfollow(kept.get(), key)); again();
    };
    return [{ gap: true }, { word: 'Roles included…', take: () => G.menu(at, [{ group: 'Roles followed. A press ticks or unticks one' }, ...all.map(role => ({ word: role.title, face: 'prop', value: String(role.n), on: has(role.ident), take: () => toggle(role.ident) }))]) },
      { word: 'Stop following', take: () => { kept.set(T.unfollow(kept.get(), key)); again(); } }];
  }
  return [];
}
G.followed = { add, items, clear: () => kept.set([]) };
G.part({ key: 'through', title: 'Through lists', about: 'A list on a page can be followed one step further: the happenings that name its nodes in a role stand in a list above it. Off until a happenings root tag is named in settings.',
  settings: [{ key: 'throughRoot', type: 'string', default: '', title: 'Happenings root tag', description: 'The tag whose tags are the things that happen (for example Occurent). A list whose nodes are named in a role by such nodes then offers Follow what they took part in in its ⋯ menu. Empty: nothing is offered. A change takes effect after the plugin is reloaded.' }],
  start() {} });
})();
