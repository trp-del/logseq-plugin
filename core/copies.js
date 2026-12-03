/* Copies kept before a delete for good, and what bringing one back would do. No Logseq here (ground/backup.js reads and writes).
   A copy: { v: 1, id, at, what, title, pages: [page], links: [link], names: { uuid: name } }
     what     'tag' (a tag deleted, or merged into another), 'recycle' (pages deleted for good from Logseq's Recycle), 'today'
              (every bullet of today's journal deleted; the page itself stays)
     page     { uuid, title, kind: 'tag' | 'page' | 'journal', day, keep, props: [prop], tags: [uuid], bullets: [bullet] };
              keep: the page itself is not deleted, only its bullets (today's journal)
     bullet   { uuid, words, collapsed, props: [prop], tags: [uuid], kids: [bullet] }, in the outline's order
     prop     { ident, many, values: [{ ref: uuid } | { text } | { raw }] }: ref, a node, a day, a tag or one of Logseq's own
              choices; text, a value in words or a number (a value bullet of its own, made again when written); raw, a
              checkbox, a time, an icon
     link     { uuid, words, points: [{ ident, to }] }: a node outside the copy that pointed at what was deleted, in its words
              (written [[uuid]]) or by a tag (ident 'block/tags') or a property's value
     names    the name of everything the words point at, and of what goes (a bullet's name is its words)
   What Logseq 2.0.2 does to the words of a node that pointed at something deleted for good (tried, 3 December 2026): [[x]]
   becomes x's name and #[[x]] becomes #name, as plain words; ((x)) stays as it is, and points again once x is back with its
   uuid. A page sent to the Recycle has those words rewritten already then, so a copy taken at Delete for good finds none.
     DAYS                       how long a copy is kept: 30 days
     unlinked(words, names, bare)   the words as Logseq rewrites them once what [[x]] points at has gone: x's name in its
                                place; bare: #[[x]] loses its # as well (words written for a restore, where #name would make
                                a tag of that name)
     linked(words)              the uuids the words point at, [[x]] and ((x)) alike
     count(copy)                { pages, bullets }: the pages that go (not today's journal) and the bullets, at any depth
     title(copy)                what a copy is, said in a line: The tag “Bills”; “Trip” from the Recycle; 3 pages from the Recycle
     expired(list, now)         the ids of the copies older than DAYS
     plan(copy, facts)          what a restore would do, decided before anything is written; the restore does exactly this.
                                facts: { here: [uuid] that stand in the graph now, among those the copy names; named:
                                { name in lower case: uuid } of pages now standing under a name the copy's pages had; nodes:
                                { uuid: { words, tags: [uuid], held: { ident: [uuid or value] } } } of the linked nodes still
                                there }. Answers { steps, back, not }: steps in four rounds (pages and bullets; their values
                                and tags; what pointed at them; the words that point ahead), back: what comes back, counted,
                                not: what cannot, counted. Nothing standing is written over: a page whose uuid stands is the
                                page (a restore cut short goes on from there), a name another page has now keeps that page
                                and leaves this one out, a node holding another value where one is taken keeps it, words
                                changed since the delete are left as they are.
     said(copy, plan)           { words, note }: the question before a restore; for pages from the Recycle it says they come
                                back as pages, not into the Recycle
     done(plan, failed)         the line said after it: what came back, and what did not */
(function (root) {
const DAYS = 30, DAY = 86400000;
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const LINK = new RegExp(`\\[\\[(${UUID})\\]\\]`, 'gi'), ANY = new RegExp(`(?:\\[\\[|\\(\\()(${UUID})(?:\\]\\]|\\)\\))`, 'gi');
const HASHED = new RegExp(`(#?)\\[\\[(${UUID})\\]\\]`, 'gi');
// bare: a #[[x]] loses its # too, so words written through Logseq's API make no tag of the name (core/copies.js plan)
const unlinked = (words, names, bare = false) => String(words ?? '').replace(HASHED, (all, hash, u) => { const name = names[u.toLowerCase()]; return name == null ? all : (bare ? '' : hash) + name; });
const linked = words => [...String(words ?? '').matchAll(ANY)].map(m => m[1].toLowerCase());
const n = (count, one, many = one + 's') => `${count} ${count === 1 ? one : many}`;
function walk(bullets, fn, parent = '') { let before = ''; for (const b of bullets || []) { fn(b, parent, before); walk(b.kids, fn, b.uuid); before = b.uuid; } }
function count(copy) {
  let bullets = 0;
  for (const page of copy.pages || []) walk(page.bullets, () => { bullets++; });
  return { pages: (copy.pages || []).filter(page => !page.keep).length, bullets };
}
function title(copy) {
  const pages = copy.pages || [], one = pages.length === 1 ? pages[0].title : '';
  if (copy.what === 'tag') return one ? `The tag “${one}”` : `${pages.length} tags`;
  if (copy.what === 'today') return `The bullets of ${one || 'a journal'}`;
  return one ? `“${one}” from the Recycle` : `${pages.length} pages from the Recycle`;
}
const expired = (list, now) => (list || []).filter(one => !(now - Number(one.at) <= DAYS * DAY)).map(one => one.id);
function plan(copy, facts) {
  const here = new Set(facts.here || []), named = facts.named || {}, nodes = facts.nodes || {}, made = new Set(), left = new Set();
  const can = u => here.has(u) || made.has(u);
  const rounds = [[], [], [], []], back = { pages: 0, bullets: 0, tags: 0, values: 0, words: 0 }, not = { names: [], lost: 0, nodes: 0, held: 0, changed: 0 };
  const gone = new Set(), order = new Map();
  for (const page of copy.pages || []) {
    if (!page.keep) gone.add(page.uuid);
    walk(page.bullets, b => { gone.add(b.uuid); order.set(b.uuid, order.size); });
  }
  const items = [];   // what this restore makes: [page or bullet, its page]
  for (const page of copy.pages || []) {
    if (page.keep) { if (!here.has(page.uuid)) { rounds[0].push({ do: 'day', page: page.uuid, day: page.day }); made.add(page.uuid); } }
    else if (!here.has(page.uuid)) {
      const other = named[String(page.title).toLowerCase()];
      if (other && other !== page.uuid) { not.names.push(page.title); left.add(page.uuid); walk(page.bullets, b => left.add(b.uuid)); continue; }
      rounds[0].push({ do: 'page', page: page.uuid, title: page.title, kind: page.kind, day: page.day }); made.add(page.uuid); back.pages++; items.push(page);
    }
    walk(page.bullets, (b, parent, before) => {
      if (here.has(b.uuid)) return;
      // after: the bullet before it, which stands or is made just before; none, then first under its parent (last on the page)
      rounds[0].push({ do: 'bullet', uuid: b.uuid, page: page.uuid, parent, after: before, words: b.words, collapsed: !!b.collapsed });
      made.add(b.uuid); back.bullets++; items.push(b);
    });
  }
  // the words of what is made: a link to what neither stands nor comes back reads as Logseq would have written it (its name);
  // a link to a bullet made later in this restore is written once that bullet stands (round four)
  const names = copy.names || {};
  for (const step of rounds[0]) {
    if (step.do !== 'bullet') continue;
    const missing = {}, ahead = {};
    for (const u of linked(step.words)) { if (!can(u) && names[u] != null) missing[u] = names[u]; else if (order.has(u) && order.get(u) > order.get(step.uuid) && made.has(u)) ahead[u] = names[u] ?? ''; }
    step.words = unlinked(step.words, missing, true);
    if (Object.keys(ahead).length) { rounds[3].push({ do: 'words', uuid: step.uuid, words: step.words }); step.words = unlinked(step.words, ahead, true); }
  }
  for (const item of items) {
    const props = (item.props || []).map(prop => ({ ...prop, values: prop.values.filter(v => { const ok = !v.ref || can(v.ref); if (!ok) not.lost++; return ok; }) })).filter(prop => prop.values.length);
    const tags = (item.tags || []).filter(u => { const ok = can(u); if (!ok) not.lost++; return ok; });
    if (props.length || tags.length) rounds[1].push({ do: 'values', uuid: item.uuid, props, tags });
  }
  for (const link of copy.links || []) {
    if (gone.has(link.uuid)) continue;
    const node = nodes[link.uuid];
    if (!node) { not.nodes++; continue; }
    for (const point of link.points || []) {
      if (!can(point.to) || left.has(point.to)) continue;
      if (point.ident === 'block/tags') { if (!(node.tags || []).includes(point.to)) { rounds[2].push({ do: 'tag', uuid: link.uuid, to: point.to }); back.tags++; } continue; }
      const held = (node.held || {})[point.ident] || [];
      if (held.includes(point.to)) continue;
      if (point.many || !held.length) { rounds[2].push({ do: 'value', uuid: link.uuid, ident: point.ident, to: point.to, many: !!point.many }); back.values++; }
      else not.held++;
    }
    const goneNames = {}; for (const u of linked(link.words)) if (gone.has(u) && !left.has(u) && names[u] != null) goneNames[u] = names[u];
    if (!Object.keys(goneNames).length) continue;
    const rewritten = unlinked(link.words, goneNames);
    if (rewritten === link.words || node.words === link.words) continue;
    if (node.words === rewritten) { rounds[2].push({ do: 'relink', uuid: link.uuid, words: link.words }); back.words++; }
    else not.changed++;
  }
  return { steps: rounds.flat(), back, not };
}
function said(copy, p) {
  const { back, not } = p, comes = [];
  if (back.pages) comes.push(copy.what === 'tag' ? n(back.pages, 'tag') : n(back.pages, 'page'));
  if (back.bullets) comes.push(n(back.bullets, 'bullet'));
  if (back.tags) comes.push(`the tag put back on ${n(back.tags, 'node')}`);
  if (back.values) comes.push(n(back.values, 'value', 'values') + ' pointing at it again');
  if (back.words) comes.push(n(back.words, 'link') + ' in words');
  const nots = [];
  if (not.names.length) nots.push(`${not.names.map(one => `“${one}”`).join(', ')}: another page has that name now`);
  if (not.held) nots.push(`${n(not.held, 'node')} now ${not.held === 1 ? 'holds' : 'hold'} another value there, kept`);
  if (not.changed) nots.push(`${n(not.changed, 'bullet')} changed since, left as ${not.changed === 1 ? 'it is' : 'they are'}`);
  if (not.nodes) nots.push(`${n(not.nodes, 'node')} that pointed at it ${not.nodes === 1 ? 'is' : 'are'} gone`);
  if (not.lost) nots.push(`${n(not.lost, 'value')} pointing at what is gone`);
  const words = p.steps.length ? `Bring back ${title(copy).replace(/^The /, 'the ')}?` : 'There is nothing to bring back.';
  // pages deleted from the Recycle come back as pages, not into the Recycle (the owner, 3 December 2026): said before it is done
  const where = copy.what === 'recycle' && back.pages ? `${back.pages === 1 ? 'It comes' : 'They come'} back as ${back.pages === 1 ? 'a page' : 'pages'}, not into the Recycle.` : '';
  const note = [comes.length ? `Comes back: ${comes.join(', ')}.` : (p.steps.length ? '' : 'All of it stands in the graph already.'), where, nots.length ? `Not brought back: ${nots.join('; ')}.` : ''].filter(Boolean).join(' ');
  return { words, note };
}
function done(p, failed) {
  const { back } = p, came = [back.pages ? n(back.pages, 'page') : '', back.bullets ? n(back.bullets, 'bullet') : ''].filter(Boolean).join(' and ');
  if (!failed.length) return `Brought back${came ? ` ${came}` : ''}${back.tags + back.values + back.words ? ', and what pointed at it' : ''}.`;
  return `${failed.length} of ${p.steps.length} steps could not be written; the rest came back. Restore again to try what is missing.`;
}
const api = { DAYS, unlinked, linked, count, title, expired, plan, said, done };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).copies = api;
})(typeof window !== 'undefined' ? window : globalThis);
