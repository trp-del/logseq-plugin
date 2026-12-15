/* GROUND: a copy kept before anything is deleted for good, and the way back from it (the owner, 2 and 3 December 2026).
   Deleted for good, in Logseq 2.0.2: a page deleted from the Recycle; a tag (deleted, or merged into another), whose page goes
   with the bullets written on it, and which is taken off every node; the bullets of today's journal. Before any of these the
   pages are copied (core/copies.js says what a copy holds) into the plugin's own storage on this computer (logseq.FileStorage:
   ~/.logseq/storages/nodus), never anywhere else, read back and compared; where that fails nothing is deleted.
   Not copied: the files of pictures and other assets (only the bullets that show them), Logseq's own history of Undo.
     backup.keep(uuids, what)   a copy of these pages ('tag', 'recycle' or 'today': then only the bullets of the page), kept
                                and read back. Answers its id; throws (plainly) where it could not be kept
     backup.cover(uuid, what)   asked by the delete itself (ground/write.js), so no way round it is left: a copy kept a moment
                                ago that holds this page stands; else one is kept now, of this page alone. covered(uuid) after
                                the delete, so a later delete of the same page is copied afresh
     backup.list()              this graph's copies, newest first: [{ id, at, what, title, pages, bullets, restored }]; copies
                                older than 30 days are deleted on the way
     backup.ask(id)             what a restore would do, read afresh: { copy, plan, words, note } (core/copies.js plan, said)
     backup.restore(id)         does what ask answered, step by step; a step Logseq refuses is said and the rest goes on, and
                                a second restore takes up what is missing. Answers { said, failed }
     backup.forget(id)          the copy deleted */
(function () {
const G = window.PluginDoor, C = G.copies;
const { UUID, isId, among, amongUuids } = G.read;   // the pattern of an id and the two ways a query names many, as the reading ground has them
const q = async query => { const rows = await logseq.DB.datascriptQuery(query); return Array.isArray(rows) ? rows : []; };
const plain = (words, then = '') => Object.assign(new Error(words), { plain: true, then });
const low = u => String(u).toLowerCase();
// What a copy keeps of the properties: the person's own, and those of Logseq's a person sets.
const KEEP = new Set(['logseq.property/status', 'logseq.property/priority', 'logseq.property/deadline', 'logseq.property/scheduled', 'logseq.property/heading', 'logseq.property/icon',
  'logseq.property/description', 'logseq.property.class/extends', 'logseq.property.class/properties', 'logseq.property.node/display-type', 'logseq.property.code/lang', 'logseq.property/order-list-type']);
const kept = ident => /^user\.property\//.test(ident) || KEEP.has(ident) || ident.startsWith('logseq.property.asset/');
const RAW = new Set(['checkbox', 'datetime', 'raw-number', 'string', 'map', 'keyword', 'coll', 'json']);
const PAGES = new Set(['logseq.class/Page', 'logseq.class/Tag', 'logseq.class/Journal', 'logseq.class/Property', 'logseq.class/Whiteboard']);
const EXTENDS = 'logseq.property.class/extends';

// One copy, or one list of copies, written at a time.
let chain = Promise.resolve();
const serial = fn => { const run = chain.then(fn); chain = run.catch(() => {}); return run; };
const store = () => logseq.FileStorage;
async function key() {
  // Names can collide. Never guess which graph owns an old name-based file.
  const [[id] = []] = await q('[:find ?id :where [?e :db/ident :logseq.kv/local-graph-uuid] [?e :kv/value ?id]]');
  if (!UUID.test(id)) throw plain('the local graph id could not be read');
  return '@' + id; // @ cannot occur in an older sanitized key
}
const PENDING = k => `pending-backup-${k}.json`;
const INDEX = k => `backups-${k}.json`, FILE = (k, id) => `backup-${k}-${id}.json`;
async function put(name, text) {
  await store().setItem(name, text);
  if ((await store().getItem(name)) !== text) throw plain('the copy read back was not the copy written');
}
// Logseq's storage throws on a file it has not got ("file not existed"), where none is an empty list
const got = async name => (await store().hasItem(name)) ? store().getItem(name) : null;
// Only one save runs at a time. Stage the next index before writing the copy.
// If interrupted, publish it only when the full copy reached storage.
async function index(k) {
  const pending = await got(PENDING(k));
  if (pending != null) {
    // A torn staging write precedes any change to the real index.
    let staged;
    try { staged = JSON.parse(pending); } catch { /* use the existing index */ }
    const rows = staged?.rows, id = rows?.[0]?.id;
    const text = id && await got(FILE(k,id));
    if (text && text.length === staged.size && JSON.parse(text).id === id) {
      await put(INDEX(k), JSON.stringify(rows));
    }
    await store().removeItem(PENDING(k));
  }
  const text = await got(INDEX(k));
  if (text == null || text === '') return [];
  const list = JSON.parse(text);   // a list that does not read is never written over: the copies it names stay on disk
  if (!Array.isArray(list)) throw plain('the list of copies could not be read');
  return list;
}

async function schema() {
  const [types, many] = await Promise.all([q('[:find ?i ?t :where [?p :logseq.property/type ?t] [?p :db/ident ?i]]'), q('[:find ?i :where [?p :db/cardinality :db.cardinality/many] [?p :db/ident ?i]]')]);
  const several = new Set(many.map(([i]) => String(i).replace(/^:/, '')));
  return new Map(types.map(([i, t]) => { const ident = String(i).replace(/^:/, ''); return [ident, { type: String(t).replace(/^:/, ''), many: several.has(ident) }]; }));
}
// Every fact of these entities: id -> attribute -> [values]; Logseq's own block/ attributes come without their namespace.
async function facts(ids) {
  const by = new Map();
  if (!ids.length) return by;
  for (const [e, a, v] of await q(`[:find ?e ?a ?v :where ${among('?e', ids)} [?e ?a ?v]]`)) {
    const of = by.get(e) || new Map(); by.set(e, of); const name = String(a); of.set(name, [...(of.get(name) || []), v]);
  }
  return by;
}
const first = (by, e, a) => by.get(e)?.get(a)?.[0];

async function snap(uuids, what) {
  const want = [...new Set(uuids.map(low))].filter(u => UUID.test(u));
  if (!want.length) throw plain('no page was named to be copied');
  const found = await q(`[:find ?p ?u :where ${amongUuids('?u', want)} [?p :block/uuid ?u]]`);
  if (found.length !== want.length) throw plain('a page to be deleted could not be read');
  const pageIds = found.map(([p]) => p);
  const blocks = (await q(`[:find ?b :where ${among('?p', pageIds)} [?b :block/page ?p]]`)).map(([b]) => b);
  const [props, by] = await Promise.all([schema(), facts([...pageIds, ...blocks])]);
  // what the values and tags point at: their uuid, and whether a value is words of its own (made again when written)
  const targets = new Set();
  for (const of of by.values()) for (const [a, vs] of of) { if (a === 'tags' || (a.startsWith(':') && kept(a.slice(1)) && !RAW.has(props.get(a.slice(1))?.type))) for (const v of vs) if (isId(v) && !by.has(v)) targets.add(v); }
  const outer = await facts([...targets]), info = id => by.get(id) || outer.get(id);
  const uuidOf = id => { const u = info(id)?.get('uuid')?.[0]; return u ? low(u) : ''; };
  const identOf = id => String(info(id)?.get('ident')?.[0] || '').replace(/^:/, '');
  const isValue = id => !!info(id)?.get(':logseq.property/created-from-property');
  const valueOf = (v, type) => {
    if (RAW.has(type) || !isId(v)) return { raw: v };
    const of = info(v); if (!of) return null;
    if (isValue(v) && !of.get('ident') && !of.get('closed-value-property')) { const val = of.get(':logseq.property/value')?.[0]; return { text: val ?? String(of.get('title')?.[0] ?? '') }; }
    return uuidOf(v) ? { ref: uuidOf(v) } : null;
  };
  const propsOf = id => {
    const out = [];
    for (const [a, vs] of by.get(id) || []) {
      if (!a.startsWith(':')) continue;
      const ident = a.slice(1), prop = props.get(ident);
      if (!prop || !kept(ident)) continue;
      const values = vs.map(v => valueOf(v, prop.type)).filter(Boolean);
      if (values.length) out.push({ ident, many: prop.many, values });
    }
    return out;
  };
  const tagsOf = id => (by.get(id)?.get('tags') || []).filter(t => !PAGES.has(identOf(t))).map(uuidOf).filter(Boolean);
  // the outline: each bullet under its parent, in Logseq's order; a value's own bullet is a value, and a table's view no bullet
  const kids = new Map();
  let unkept = 0;
  for (const b of blocks) {
    if (isValue(b) || by.get(b)?.get(':logseq.property/view-for')) continue;
    const parent = first(by, b, 'parent');
    if (isValue(parent)) { unkept++; continue; }
    kids.set(parent, [...(kids.get(parent) || []), b]);
  }
  const ordered = id => (kids.get(id) || []).sort((a, b) => { const x = String(first(by, a, 'order') ?? ''), y = String(first(by, b, 'order') ?? ''); return x < y ? -1 : x > y ? 1 : 0; });
  const bullet = id => ({ uuid: uuidOf(id), words: String(first(by, id, 'title') ?? ''), collapsed: first(by, id, 'collapsed?') === true, props: propsOf(id), tags: tagsOf(id), kids: ordered(id).map(bullet) });
  const keep = what === 'today';
  const pages = pageIds.map(p => {
    const isTag = (by.get(p)?.get('tags') || []).some(t => identOf(t) === 'logseq.class/Tag'), day = first(by, p, 'journal-day') || 0;
    return { uuid: uuidOf(p), title: String(first(by, p, 'title') ?? ''), kind: isTag ? 'tag' : day ? 'journal' : 'page', day, keep, props: keep ? [] : propsOf(p), tags: keep ? [] : tagsOf(p), bullets: ordered(p).map(bullet) };
  });
  // what pointed at it from outside: by a link in its words, a tag, a value (Logseq keeps all of these among a node's refs)
  const goneIds = [...(keep ? [] : pageIds), ...blocks], gone = new Set(goneIds);
  const outside = goneIds.length ? [...new Set((await q(`[:find ?b :where ${among('?x', goneIds)} [?b :block/refs ?x]]`)).map(([b]) => b))].filter(b => !gone.has(b)) : [];
  const near = await facts(outside), links = [];
  for (const [b, of] of near) {
    const points = [];
    for (const [a, vs] of of) {
      const ident = a === 'tags' ? 'block/tags' : a.startsWith(':') ? a.slice(1) : '';
      if (!ident || (ident !== 'block/tags' && !props.has(ident))) continue;
      for (const v of vs) if (gone.has(v)) points.push({ ident, to: uuidOf(v), many: ident === 'block/tags' || !!props.get(ident)?.many });
    }
    links.push({ uuid: low(of.get('uuid')?.[0] || ''), words: String(of.get('title')?.[0] ?? ''), points });
  }
  // the names of what words point at, so a link to what will not come back reads as Logseq would have written it
  const names = {};
  for (const page of pages) names[page.uuid] = page.title;
  const walk = list => { for (const one of list) { names[one.uuid] = one.words; walk(one.kids); } };
  for (const page of pages) walk(page.bullets);
  const asked = new Set();
  const words = list => { for (const one of list) { for (const u of C.linked(one.words)) if (!(u in names)) asked.add(u); words(one.kids || []); } };
  for (const page of pages) words(page.bullets);
  words(links);
  if (asked.size) for (const [u, t] of await q(`[:find ?u ?t :where ${amongUuids('?u', [...asked])} [?e :block/uuid ?u] [?e :block/title ?t]]`)) names[low(u)] = String(t);
  const at = Date.now();
  return { v: 1, id: `${at.toString(36)}-${Math.random().toString(36).slice(2, 8)}`, at, what, pages, links, names, unkept };
}

const covered = new Map();   // page uuid -> { id, at }: a copy just kept that holds it
const FRESH = 2 * 60 * 1000;
function keep(uuids, what) {
  return serial(async () => {
    const k = await key(), copy = await snap(uuids, what);
    if (k !== await key()) throw plain('the graph changed');
    const list = await index(k), row = { id: copy.id, at: copy.at, what, title: C.title(copy), ...C.count(copy) };
    const rows = [row, ...list], text = JSON.stringify(copy);
    await put(PENDING(k), JSON.stringify({ rows, size: text.length }));
    await put(FILE(k, copy.id), text);
    await put(INDEX(k), JSON.stringify(rows));
    await store().removeItem(PENDING(k));
    if (k !== await key()) throw plain('the graph changed');
    for (const page of copy.pages) covered.set(page.uuid, { graph:k, id: copy.id, at: Date.now() });
    return copy.id;
  }).catch(error => {
    console.error('Logseq Plugin: a copy before a delete could not be kept', error);
    throw plain(`a copy could not be kept first (${error?.plain ? error.message : 'the plugin’s storage did not take it'})`, 'Nothing was deleted.');
  });
}
async function cover(uuid, what) {
  const was = covered.get(low(uuid));
  if (was && was.graph === await key() && Date.now() - was.at < FRESH) return was.id;
  return keep([uuid], what);
}
const used = uuid => { covered.delete(low(uuid)); };

function list() {
  return serial(async () => {
    const k = await key(), all = await index(k), old = new Set(C.expired(all, Date.now()));
    if (old.size) {
      for (const id of old) await store().removeItem(FILE(k, id)).catch(error => console.warn('Logseq Plugin: an old copy could not be deleted', error));
      await put(INDEX(k), JSON.stringify(all.filter(one => !old.has(one.id))));
    }
    return all.filter(one => !old.has(one.id)).sort((a, b) => b.at - a.at);
  });
}
async function read(id) {
  const k = await key(), text = await got(FILE(k, String(id)));
  if (!text) throw plain('that copy is no longer kept');
  return JSON.parse(text);
}
function forget(id) {
  return serial(async () => {
    const k = await key(), all = await index(k);
    await put(INDEX(k), JSON.stringify(all.filter(one => one.id !== id)));
    await store().removeItem(FILE(k, id));
  });
}

// What stands in the graph now, of what the copy names (core/copies.js plan, facts).
async function standing(copy) {
  const all = new Set();
  const add = u => { if (UUID.test(String(u || ''))) all.add(low(u)); };
  const walk = list => { for (const one of list) { add(one.uuid); one.tags?.forEach(add); for (const prop of one.props || []) for (const v of prop.values) add(v.ref); walk(one.kids || []); } };
  for (const page of copy.pages) { add(page.uuid); page.tags.forEach(add); for (const prop of page.props) for (const v of prop.values) add(v.ref); walk(page.bullets); }
  for (const link of copy.links) { add(link.uuid); for (const point of link.points) add(point.to); }
  const here = all.size ? (await q(`[:find ?u :where ${amongUuids('?u', [...all])} [?e :block/uuid ?u]]`)).map(([u]) => low(u)) : [];
  const names = copy.pages.filter(page => !page.keep).map(page => JSON.stringify(String(page.title).toLowerCase()));
  const named = {};
  if (names.length) for (const [n, u] of await q(`[:find ?n ?u :where [(ground [${names.join(' ')}]) [?n ...]] [?p :block/name ?n] [?p :block/uuid ?u]]`)) named[String(n)] = low(u);
  const linkIds = copy.links.map(link => link.uuid).filter(u => here.includes(u)), nodes = {};
  if (linkIds.length) {
    const [titles, held] = await Promise.all([q(`[:find ?u ?t :where ${amongUuids('?u', linkIds)} [?e :block/uuid ?u] [?e :block/title ?t]]`),
      q(`[:find ?u ?a ?tu :where ${amongUuids('?u', linkIds)} [?e :block/uuid ?u] [?e ?a ?t] [?t :block/uuid ?tu]]`)]);
    for (const u of linkIds) nodes[u] = { words: '', tags: [], held: {} };
    for (const [u, t] of titles) nodes[low(u)].words = String(t);
    for (const [u, a, tu] of held) {
      const node = nodes[low(u)], name = String(a);
      if (name === 'tags') node.tags.push(low(tu));
      else if (name.startsWith(':')) (node.held[name.slice(1)] ||= []).push(low(tu));
    }
    // a value that is not a node (a number, a checkbox) is held all the same
    for (const [u, a] of await q(`[:find ?u ?a :where ${amongUuids('?u', linkIds)} [?e :block/uuid ?u] [?e ?a _]]`)) { const name = String(a); if (name.startsWith(':')) nodes[low(u)].held[name.slice(1)] ||= ['(a value)']; }
  }
  return { here, named, nodes };
}
async function ask(id) {
  const copy = await read(id), plan = C.plan(copy, await standing(copy));
  return { copy, plan, ...C.said(copy, plan) };
}
async function ids(uuids) {
  const list = [...new Set(uuids)].filter(u => UUID.test(u));
  return new Map(list.length ? (await q(`[:find ?u ?e :where ${amongUuids('?u', list)} [?e :block/uuid ?u]]`)).map(([u, e]) => [low(u), e]) : []);
}
/* Words as Logseq's API takes them. Written through it, #[[uuid]] makes a new tag named by the uuid rather than pointing at the
   tag (tried in Logseq 2.0.2, 3 December 2026, on insertBlock, appendBlockInPage and updateBlock alike; [[uuid]] and ((uuid))
   point as they should): so a tag is written by its name, #[[Name]], which Logseq keeps as #[[uuid]] of that very tag. Where
   the name cannot be written so (none, or one holding ]]), the link is written without its #: no tag is made, and the node
   is given the tag itself where the copy says it held it. */
async function writable(words) {
  const tags = [...String(words).matchAll(/#\[\[([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\]\]/gi)].map(m => low(m[1]));
  if (!tags.length) return words;
  const names = new Map((await q(`[:find ?u ?t :where ${amongUuids('?u', tags)} [?e :block/uuid ?u] [?e :block/title ?t]]`)).map(([u, t]) => [low(u), String(t)]));
  return String(words).replace(/#\[\[([0-9a-f-]{36})\]\]/gi, (all, u) => { const name = names.get(low(u)); return name && !/\]\]|\[\[/.test(name) ? `#[[${name}]]` : `[[${u}]]`; });
}
const madeAs = (made, uuid, what) => { if (low(made?.uuid || '') !== uuid) throw plain(`${what} did not come back under its own id`); };
async function restore(id) {
  const { copy, plan } = await ask(id), E = logseq.Editor, failed = [], broken = new Set(), shut = [];
  // what was not made breaks what stands on it: a page's bullets, a bullet's children, values and tags of a node not made
  const makes = one => one.do === 'day' || one.do === 'page' ? one.page : one.do === 'bullet' ? one.uuid : '';
  const step = async (one, fn) => { try { await fn(); } catch (error) { failed.push(one); console.error('Logseq Plugin: a step of a restore was refused', one, error); if (makes(one)) broken.add(makes(one)); } };
  let lookup = null;
  for (const one of plan.steps) {
    const on = makes(one) ? [one.page, one.parent, one.after].filter(u => u !== makes(one)) : [one.uuid, one.to];
    if (on.some(u => u && broken.has(u))) { failed.push(one); if (makes(one)) broken.add(makes(one)); continue; }
    if (one.do === 'day') await step(one, async () => { madeAs({ uuid: await G.write.day(one.day) }, one.page, 'the journal'); });
    else if (one.do === 'page') await step(one, async () => {
      if (one.kind === 'journal') madeAs({ uuid: await G.write.day(one.day) }, one.page, `“${one.title}”`);
      /* A tag made as the person's own (user.class/…), as G.touch.makeTag does: createTag made one that belonged to the plugin
         (plugin.class/…), which Ontology, To tidy and every list of tags left out (found in the review of 8 December 2026). */
      else if (one.kind === 'tag') madeAs(await E.createPage(one.title, {}, { customUUID: one.page, redirect: false, class: true }), one.page, `“${one.title}”`);
      else madeAs(await E.createPage(one.title, {}, { customUUID: one.page, redirect: false }), one.page, `“${one.title}”`);
    });
    else if (one.do === 'bullet') await step(one, async () => {
      const words = await writable(one.words);
      const made = !one.parent && !one.after ? await E.appendBlockInPage(one.page, words, { customUUID: one.uuid })
        : await E.insertBlock(one.after || one.parent, words, { sibling: !!one.after, customUUID: one.uuid });
      madeAs(made, one.uuid, 'a bullet');
      if (one.collapsed) shut.push(one.uuid);
    });
    else {
      if (!lookup) {   // every node a value or a tag points at, by its number in the graph, once all that was deleted stands again
        for (const uuid of shut) await E.setBlockCollapsed(uuid, true).catch(error => console.warn('Logseq Plugin: a bullet could not be folded again', error));
        const wanted = plan.steps.flatMap(s => [s.to, ...(s.props || []).flatMap(p => p.values.map(v => v.ref))]).filter(Boolean);
        lookup = await ids(wanted);
      }
      if (one.do === 'values') await step(one, async () => {
        for (const tag of one.tags) await E.addBlockTag(one.uuid, tag);
        for (const prop of one.props) {
          if (prop.ident === EXTENDS) { for (const v of prop.values) await E.addTagExtends(one.uuid, v.ref); continue; }
          const refs = prop.values.some(v => v.ref), vals = prop.values.map(v => v.ref ? lookup.get(v.ref) : 'text' in v ? v.text : v.raw).filter(v => v !== undefined);
          if (!vals.length) continue;
          await E.upsertBlockProperty(one.uuid, prop.ident, prop.many ? vals : vals[0], { ...(prop.many ? { reset: true } : {}), ...(refs ? { entityId: true } : {}) });
        }
      });
      else if (one.do === 'tag') await step(one, () => E.addBlockTag(one.uuid, one.to));
      else if (one.do === 'value') await step(one, () => one.ident === EXTENDS ? E.addTagExtends(one.uuid, one.to) : E.upsertBlockProperty(one.uuid, one.ident, one.many ? [lookup.get(one.to)] : lookup.get(one.to), { entityId: true }));
      else if (one.do === 'relink' || one.do === 'words') await step(one, async () => E.updateBlock(one.uuid, await writable(one.words)));
    }
  }
  if (!lookup) for (const uuid of shut) await E.setBlockCollapsed(uuid, true).catch(error => console.warn('Logseq Plugin: a bullet could not be folded again', error));
  // a tag made again stands under Logseq's Root Tag as well as under its own parents: taken from there, as a moved tag is
  for (const page of copy.pages) if (page.kind === 'tag' && page.props.some(p => p.ident === EXTENDS) && plan.steps.some(s => s.do === 'page' && s.page === page.uuid && !broken.has(page.uuid))) await G.write.tagBack(page.uuid).catch(error => console.warn('Logseq Plugin: a tag brought back stayed under Root Tag', error));
  G.read.forget();
  await serial(async () => { const k = await key(), all = await index(k); await put(INDEX(k), JSON.stringify(all.map(one => one.id === id ? { ...one, restored: Date.now() } : one))); }).catch(error => console.warn('Logseq Plugin: a copy could not be marked brought back', error));
  return { said: C.done(plan, failed), failed };
}
G.backup = { keep, cover, used, list, ask, restore, forget };
})();
