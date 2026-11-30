/* NODE: derived relations of a list, one step further. A list on a page (Employer of: the people who work at City of Hope) has
   nodes; other nodes, the happenings, contain one of them under a property (Ordered by, Consulted by). Each such property is a
   derived relation of the list, a tab in the list's tab row after the kinds:
       All 3 · Doctor 2 · Clinician 1 ⟶ ƒ 11 ▸ · Ordered 11 · ● Performed 6 +
   Left of the arrow the list's own kind tabs choose the nodes to start from. The ƒ is a count of the relations that could be
   viewed (not kept yet); a press opens them, with a line to find one. A relation viewed from it stands at the row's end with a
   dot (it is new) and a + (keep it); a kept one is a tab like any, right-click to remove it. A derived tab swaps the list's
   rows for the nodes that contain its nodes, each saying under it the node it came through, and a line under the tabs says how
   the relation comes about. Decided in core/through.js; this reads, keeps what is kept (this computer, lk.derived) and draws.
   Off until a tag is named in the setting "Happenings root tag": every tag under it is a happening. With none named nothing is
   read or drawn and a page is as it was.
     G.followed.add(made, node)           the page's lists, each property list given .derived where something is found
     G.followed.view(state, list)         what the tab row shows for a list now: { loose, kept, fresh, open, rows, how } or null
     G.followed.tabs(dv), how(dv)         the markup the head puts in its tab row, and under it (ground/node CSS: node/view.js)
     G.followed.act(state, event, box)    a press or right-click on the ƒ, a derived tab or a +; true when taken */
(function () {
const G = window.PluginDoor, T = G.through;
const CAP = 300, MOST = 30;   // the list's nodes asked about, and the relations kept of what they contain
const store = G.touch.kept('lk.derived', []);
let rules = null;
const kept = { get() { if (rules == null) rules = T.clean(store.get()); return rules; }, set(next) { rules = next; store.set(next); } };
const rootName = () => String(G.setting('throughRoot') || '').trim().toLowerCase();
const on = () => G.on('through') && !!rootName();
const icon = (name, size = 14) => G.touch.icon(name, size);
async function add(made, node) {
  if (!on()) return made;
  try {
    const [tags, pairs, schema] = await Promise.all([G.read.tags(), G.read.tagPairs(), G.read.schema()]);
    const root = [...tags.values()].find(tag => tag.title.toLowerCase() === rootName());
    if (!root) return made;
    const happen = G.tags.under(root.id, tags), tagsOf = new Map(), titles = new Map(), ranges = new Map();
    for (const [tag, id] of pairs) { if (!tagsOf.has(id)) tagsOf.set(id, []); tagsOf.get(id).push(tag); }
    for (const [ident, prop] of schema.props) { titles.set(ident, prop.title); ranges.set(ident, prop.range || []); }
    for (const list of made) {
      if (list.kind !== 'property' || list.rows.length < 2) continue;   // a list of one node has no tabs to put them in
      const members = list.rows.slice(0, CAP).map(row => row.id), skip = new Set([node.id, ...list.rows.map(row => row.id)]);
      const holders = await G.read.holdersOfMany(members);
      const cands = T.candidates({ holders, members, tagsOf, happen, ranges, titles, skip, few: Infinity }).slice(0, MOST);
      if (!cands.length) continue;
      const nodes = await G.read.describe([...new Set(cands.flatMap(one => one.pairs.map(([holder]) => holder)))]);
      list.derived = { cands, nodes, members: new Map(list.rows.map(row => [row.id, { uuid: row.uuid, words: row.words, tag: row.tag || '' }])), srcProp: list.prop?.title || '', pageTag: node.tag || '' };
    }
  } catch (error) { console.error('Logseq Plugin: derived relations could not be read', error); }
  return made;
}
const back = title => G.reads.back(title, G.listview.named());
/* What the tab row shows for a list now. The kind tab in force narrows the nodes the relations are asked of; the kept ones lead;
   the one being looked at (state.view.derived) is a kept tab or, if not kept, the new one. */
function view(state, list) {
  const d = list.derived;
  if (!d || !on()) return null;
  const key = list.key, now = state.view.kinds.get(key) || '', held = T.kept(kept.get(), key);
  const ok = !now || now === '@new' ? () => true : member => (d.members.get(member)?.tag || '@none') === now;
  const all = T.restrict(d.cands, ok, { first: held, keep: held, few: 6 }), byIdent = new Map(all.map(one => [one.ident, one]));
  const keptTabs = held.map(ident => byIdent.get(ident) || (() => { const was = d.cands.find(one => one.ident === ident); return was && { ident, title: was.title, n: 0, inside: [], pairs: [] }; })()).filter(Boolean);
  const loose = all.filter(one => !held.includes(one.ident));
  let open = state.view.derived.get(key) || null;
  const at = open && byIdent.get(open);
  if (open && !at) open = null;
  const fresh = at && !held.includes(open) ? at : null;
  let rows = null, how = null;
  if (at) {
    const links = T.rowsFor(at).map(one => {
      const row = d.nodes.get(one.id);
      return row && { prop: { ident: `derived:${at.ident}`, title: at.title }, node: { ...row, under: one.under.map(u => ({ label: at.title, uuid: d.members.get(u.member)?.uuid, words: d.members.get(u.member)?.words || '' })).filter(u => u.uuid) } };
    }).filter(Boolean);
    const [shaped] = G.lists.lists({ links, own: state.view.own || 0 });
    rows = (shaped?.rows || []).map(row => ({ ...row, held: {}, where: [] }));
    const kinds = rows.map(row => row.tag), middle = now && !now.startsWith('@') ? [now] : at.inside.map(member => d.members.get(member)?.tag).filter(Boolean);
    how = T.how({ found: kinds, prop: at.title, middle, srcProp: d.srcProp, pageTag: d.pageTag });
  }
  if (!keptTabs.length && !loose.length) return null;
  return { key, loose, kept: keptTabs, fresh, open, rows, how };
}
const arrow = '<svg viewBox="0 0 28 12" width="22" height="10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h24M21 2l4 4-4 4"/></svg>';
function tabs(dv) {
  const out = [`<span class="lk-darrow" aria-hidden="true">${arrow}</span>`];
  out.push(dv.loose.length ? `<button type="button" class="lk-fx" data-fx="1" title="Derived relations to look at" aria-label="${dv.loose.length} derived relations to look at"><span class="lk-ff">ƒ</span><span class="lk-n">${dv.loose.length}</span><span class="lk-car">▸</span></button>` : '<span class="lk-fx lk-fx-none" aria-hidden="true"><span class="lk-ff">ƒ</span></span>');
  for (const one of dv.kept) out.push(`<button type="button" class="lk-tab lk-dtab${dv.open === one.ident ? ' on' : ''}" data-derived="${G.esc(one.ident)}" aria-pressed="${dv.open === one.ident}"${one.n ? '' : ' data-none="1"'}>${G.esc(back(one.title))} <span class="lk-n">${one.n}</span></button>`);
  if (dv.fresh) out.push(`<span class="lk-dnew"><button type="button" class="lk-tab lk-dtab on" data-derived="${G.esc(dv.fresh.ident)}" aria-pressed="true"><span class="lk-ddot" title="Not kept yet"></span>${G.esc(back(dv.fresh.title))} <span class="lk-n">${dv.fresh.n}</span></button><button type="button" class="lk-dkeep" data-dkeep="${G.esc(dv.fresh.ident)}" title="Keep ${G.esc(back(dv.fresh.title))} as a tab" aria-label="Keep ${G.esc(back(dv.fresh.title))} as a tab">${icon('plus', 12)}</button></span>`);
  return out;
}
const how = dv => dv?.how ? `<span class="lk-how">${dv.how.map(one => `<span class="lk-hw-${one.t}">${G.esc(one.w)}</span>`).join('')}</span>` : '';
function act(state, event, box) {
  const target = event.target, list = box.lkList, key = list.key;
  const press = event.type === 'click' || (event.type === 'keydown' && (event.key === 'Enter' || event.key === ' '));
  const tab = target.closest('[data-derived]'), fx = target.closest('[data-fx]'), keep = target.closest('[data-dkeep]');
  if (!tab && !fx && !keep) return false;
  const dv = view(state, list);
  if (!dv) return false;
  if (event.type === 'contextmenu') {
    if (!tab) return false;
    const ident = tab.dataset.derived, one = dv.kept.find(k => k.ident === ident);
    event.preventDefault();
    if (one) G.menu({ x: event.clientX, y: event.clientY, from: tab }, [{ word: `Remove ${back(one.title)} from the row`, goes: true, take: () => { kept.set(T.drop(kept.get(), key, ident)); if (state.view.derived.get(key) === ident) state.view.derived.delete(key); state.redraw(); } }]);
    return true;
  }
  if (!press) return false;
  event.preventDefault();
  if (keep) { kept.set(T.keep(kept.get(), key, keep.dataset.dkeep)); state.redraw(); return true; }
  if (fx) {
    G.menu(fx, [{ group: 'Look at a derived relation' }, ...dv.loose.map(one => ({ word: back(one.title), face: 'prop', value: String(one.n), on: dv.open === one.ident, take: () => { state.view.derived.set(key, one.ident); state.redraw(); } }))], { find: 'Find a relation' });
    return true;
  }
  const ident = tab.dataset.derived;
  if (dv.open === ident) state.view.derived.delete(key); else state.view.derived.set(key, ident);
  state.redraw();
  return true;
}
G.followed = { add, view, tabs, how, act, clear: () => kept.set([]) };
G.part({ key: 'through', title: 'Derived relations', about: 'A list on a page gets derived relations in its tab row: what contains its nodes one step further (Ordered by, Consulted by), to look at and to keep. Off until a happenings root tag is named in settings.',
  settings: [{ key: 'throughRoot', type: 'string', default: '', title: 'Happenings root tag', description: 'The tag whose tags are the things that happen (for example Occurent). A list whose nodes are contained in a property by such nodes then offers them as derived relations in its tab row. Empty: nothing is offered. A change takes effect after the plugin is reloaded.' }],
  start() {} });
})();
