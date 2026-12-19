/* GROUND: the one way the plugin reads the graph. Nothing here draws.
     read.q(query)            a question in, rows out
     read.forget(what)        let go of what is kept; what (from touch.changed) a change of bullets' words alone keeps it all
     read.node(uuid)          { id, uuid, day } of a node by its uuid (day: the journal day, when it is one), or null; kept
                              until the graph changes
     read.opened(to)          the node a link leads to, by its uuid or a page's name: { id, uuid, title, isPage, kind }
                              (kind: 'tag' or 'property' for the page of one, else ''), or null
     read.describe(ids)       id -> the node as a line shows it: { id, uuid, words, tag, tags, day, dayFrom, minute, status, isPage, written, dates, minutes, made, changed }
                              written: the journal day it is written on; dates: { name: day } every day it holds; made, changed: times
                              tag: its kind, the first tag of the person's own (or Task) it was given (by name among those given
                              at once); tags: every one of them, [{ id, title }],
                              by name; day: its Date property (the one named
                              Date first, then one whose name says date, else the earliest; a property of a day and a time
                              counts, by its day), else the journal day it is written on; status: the id of its Status
     read.pointingAt(id, also) { links: [{ prop, node }], mentions: [node] }   what holds this node as a value, what names it
                              (in its own words, or in the words of a value it holds under one of the person's properties).
                              also(ids), when given, is asked with the ids of every node found, beside their own reading, and
                              its answer comes back as also
     read.dues(day)           [{ which, node }]   what Logseq's Scheduled and Deadline put on a journal day
     read.names(uuids)        uuid -> the node's name as plain words (kept until the graph changes)
     read.properties()        ident -> { ident, title, uuid, type }   the person's own properties
     read.statuses()          Logseq's statuses in its order: [{ id, name, title, icon }]
     read.finished(names)     the finished tasks: Map uuid -> 'done' | 'canceled' (Done, Canceled and the statuses named)
     read.tags()              id -> { id, title, uuid, parents: [id] }   the person's own tags and what each sits under
     read.tagsOf(id)          the ids of a node's own tags
     read.tagIds()            the ids of the person's tags as they are this moment (never kept)
     read.tagPairs()          [[tag id, node id]]   which node holds which of the person's tags
     read.holding()           property ident -> [node id]   the nodes that hold something under each of the person's properties
     read.relations()         [[tag id, property ident, tag id, n]]   n nodes of the first tag hold, under the property, a node of the second
     read.gives(uuid), read.rangeOf(uuid)   the ids of the properties a tag gives; of the tags a property's values must have
     read.holders(ident)      the nodes holding a value under a property: [{ id, uuid, words, tag, values: [{ raw, text }] }]
                              raw: a node's, a day's or a file's id; a time in milliseconds; a number; words; true or false.
                              A value in words that has bullets written under it says how many (under)
     read.under(uuid, ident)  what one node holds under one property, as the graph keeps it (never kept): { held: [value],
                              words: [{ id, uuid, words, under }] }, words being the values in words among them, each a
                              bullet of Logseq's own, with how many bullets it holds
     read.graph()             the open graph's name
     read.mentions(ids)       where pages are mentioned: [[page id, the name of a page one of whose bullets links it]]
     read.newPages(since)     the plain, untagged pages made since a time in milliseconds (never kept): [{ id, uuid, title }]
     read.search(words, limit, brief)  brief: for a list that says a node's words, tag and status only, no day is read, so it
                              answers sooner
     read.search(words)       Logseq's own search for the words, its order kept: [node]; before them, the page of that name
                              (in any case) and every node whose words are exactly these, read from the graph itself, so one
                              Logseq's search misses is still found. Words found in a value a node holds answer that node
     read.files(ids)          id -> the type of the file a node is ('pdf', 'png'), for those that are files
     read.fileTwin(file)      the node a file of this Mac (ground/touch.js file) already is in the graph: { uuid, title, gone }
                              (gone: it lies on a page in Logseq's Recycle), or null. Found as Logseq itself finds it before
                              it takes a file: by the checksum it keeps of every file (never kept)
     read.tagged(tagIds)      the nodes holding any of these tags: [node]
     read.values(ids)         id -> [words]   what each node holds under the person's properties, a link read by its name
     read.linksNamed(texts)   the texts with each link to a node, kept by its id, written as [[its name]]
     read.held(ids)           id -> { name: [words] }   the same, told apart by the property's name, a link read by its name
     read.where(ids)          id -> [{ uuid, words, day }]   where a bullet sits: its page (day: a journal's, else 0), then the bullet it is under
     read.withLines(ids)      which of these nodes keep lines under them (kept until the graph changes)
     read.recycled()          Logseq's Recycle, newest first: [{ uuid, words, isPage, from, at }]
     read.tasks(done, keep)   the open tasks (a status named in done counts as finished; finished ones of the statuses in keep too), each a node whose day is the day it is due (Deadline, else Scheduled), with its priority's name
     read.note(), read.notes(uuids)   the property Note, and the notes these bullets hold under it
     read.plans(ids)          Todo's projects and Now for these tasks: { projects, of, now, tag, taskOf, nowIdent }
     read.nowFinished(ids)    the uuids of the tasks ticked Now whose status is one of these
     read.shutTasks(ids)      [[id, status id]] of the tasks whose status is one of these, for counting a project's finished tasks
     read.journal(day)        the uuid of a day's journal page, or '' when the graph has none
     read.pageNamed(name)     the page of that very name, { uuid, gone } (gone: it lies in Logseq's Recycle), or null
     read.byUuids(uuids)      the nodes of these uuids, in their order: [node]
     read.recent(n)           the pages opened last, newest first: [node] (Logseq's own list of them; else the pages changed last)
     read.recentKinds()       Logseq's list of the pages opened last, in its order: [{ title, kind }] (kind: 'page', 'property'
                              or 'tag')
     read.favoriteKinds()     Logseq's Favorites, in their order, the same way
     read.tagLessons(most, was) the newest tagged bullets, as Auto-fill learns a bullet's tag from them (core/tagweights.js):
                              { sign, notes: [{ text, tags }] | null }, notes null where the sign is still `was`
     read.around(most, only)  the newest tagged bullets, or only the one of that uuid, with what stands around each: { notes, names },
                              as core/around.js takes them (what Auto-fill offers a bullet's empty properties from)
     read.plainWords(texts)   texts as they read, a link by its name and Logseq's marks taken away
     read.bulletNames()       the bullets holding one of the person's tags, by their words: [{ uuid, title }]
     read.pageNames()         every page of the person's own by name, journal days left out: [{ id, uuid, title }]
     read.allFiles()          every file in the graph: [{ id, uuid, type, title }], newest first
     read.folded(uuids)       what each folded node holds under it: uuid -> { task, done, email, image, doc, video, file, due, bare }
                              (tasks open and done at any depth, bullets tagged Email at any depth, files right under it, the
                              nearest day an open task is due; bare:
                              true where unfolding it would show nothing, no bullet under it and no property drawn under it)
     read.holdersOfMany(ids)  who holds any of those nodes under one of the person's properties, in one question: [[holder id,
                              property ident (bare), member id]]
     read.emptiesOf(uuids)    what stands empty on each of those nodes, in one go: uuid -> { given: [prop], own: [task's own],
                              hidden: [the names of the hidden properties], seldom: [prop] }; a hidden property is never in
                              given, nor one seldom filled on the node's tags (core/tags.js seldom), which is in seldom
     read.usage()             (tag id, ident) -> { n, of }: how filled each property is on each tag (core/tags.js usage)
     read.textValues()        ident -> [text]: the words held under each text property, each value once (core/coherence.js)
     read.schema()            { props: ident -> { ident, title, type, hidden, at, range: [tag id], many }, byTag: tag id -> [ident] }
                              hidden: the property is set to "Hide by default" in Logseq
                              at: where Logseq shows it, 'properties' | 'block-left' | 'block-right' | 'block-below'
     read.writing(uuid)       what a bullet's words say, as core/sure.js takes it; null for a bullet with no tag of the person's
     read.formalising(uuid)   what Auto-fill takes to read a bullet (reads only)
     read.typed(uuid)         a bullet's words as Logseq keeps them; null for a page, code or maths, and a property's value
     read.outline(uuid, isPage)  a node's bullets in their order: [{ id, uuid, depth, words, raw }], words as a person reads
                              them (a link as [[the node's name]]), raw as Logseq keeps them (a link as [[its id]])
     read.asKept(uuid, words) words read from a bullet (outline's words), perhaps changed by the person, made ready to be
                              written back to it: each link and tag the bullet holds is the link it is again, by its id
     read.chosen(asked)       what an export is asked for: { blocks: [uuid] } (the bullet a menu named, else the bullets picked,
                              else, where asked, the one being written), else { page } (the page named, or the one on screen)
     read.sheet(what, shown)  that page or those bullets as core/export.js takes them, every bullet with its facts, its names
                              read, embedded nodes and a query's rows in place; on a tag's page the nodes carrying the tag
                              too; null where there is no page. shown(uuid) answers a query's columns and row order on screen
     read.choices()           the set choices of the person's properties: ident -> [{ raw, text }], in Logseq's order
     read.reach(id)           what a tag or a property reaches, for a merge, every one of it, on a page in Logseq's Recycle too;
                              live: the nodes tagged that are not in the Recycle, which the merge's box counts and shows
                              (a merge deletes the tag, and Logseq takes it off every node; F264 of the rundown: 250 nodes on
                              a recycled page lost their tag): { tagged: [uuid] the nodes holding it as a tag,
                              named: [{ uuid, words }] bullets whose words link it, words raw as Logseq keeps them,
                              held: [{ uuid, ident, raws }] nodes holding it under one of the person's properties,
                              bullets: [uuid] the bullets on its own page, outermost only, props: [id] the properties it gives
                              its nodes, ranges: [{ uuid, ids }] the node properties whose values must hold it }
     read.forget()            lets go of what was asked once and kept (the ground calls it at every change of the graph)
     read.isId(v)             whether v is an id of the graph;  read.UUID  the shape of a uuid, to test words against
   Deleted nodes, and nodes on deleted pages, are never answered. (Logseq 2.0.2 keeps only a deleted page, with its bullets, in
   its Recycle: a deleted bullet is gone from the graph with what was under it. Tried 27 November 2026.) */
(function () {
const G = window.PluginDoor, W = G.words, D = G.days;
const q = async query => { const rows = await logseq.DB.datascriptQuery(query); return Array.isArray(rows) ? rows : []; };
const isId = v => Number.isSafeInteger(v) && v > 0;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const bare = value => String(value ?? '').replace(/^:/, '');
// Read on demand. Only property presence and link IDs cross the bridge;
// titles of individual examples are requested separately on disclosure.
async function structureRows(){
  const prop='[?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")] (not [?p :logseq.property/deleted-at])';
  const live='(not [?e :logseq.property/deleted-at])';
  const members=await q(`[:find ?e ?t ?name :where [?e :block/tags ?t] [?t :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.class")] [?t :block/title ?name] ${live} (not [?t :logseq.property/deleted-at])]`);
  const properties=await q(`[:find ?a ?name :where ${prop} [?p :block/title ?name]]`);
  const links=await q(`[:find ?e ?a ?v :where [?e ?a ?v] ${prop} [?p :logseq.property/type :node] ${live} (not [?v :logseq.property/deleted-at])]`);
  const fields=await q(`[:find ?e ?a :where [?e ?a _] ${prop} ${live}]`);
  return {members,properties,links,fields};
}
async function structurePreview(id){
  if(!isId(id))throw Error();
  const links=await q(`[:find ?key ?title ?v :where [${id} ?a ?v] [?p :db/ident ?a] [?p :logseq.property/type :node] [(namespace ?a) ?ns] [(= ?ns "user.property")] [?p :block/title ?key] [?v :block/title ?title] (not [?p :logseq.property/deleted-at]) (not [?v :logseq.property/deleted-at])]`);
  const notes=await q(`[:find ?title ?b :where [?b :block/parent ${id}] [?b :block/title ?title] (not [?b :logseq.property/created-from-property]) (not [?b :logseq.property/deleted-at])]`);
  return {links,notes:notes.map(([t])=>t).filter(Boolean)};
}
async function structureTitles(ids){
  const list=[...new Set(ids)].filter(Number.isSafeInteger).slice(0,9);
  if(!list.length)return new Map();
  return new Map(await q(`[:find ?e ?title :where [(ground [${list.join(' ')}]) [?e ...]] [?e :block/title ?title]]`));
}
const among = (variable, ids) => `[(ground [${[...new Set(ids)].filter(isId).join(' ')}]) [${variable} ...]]`;
const amongUuids = (variable, uuids) => `[(ground [${[...new Set(uuids.map(u => String(u).toLowerCase()))].filter(u => UUID.test(u)).map(u => `#uuid "${u}"`).join(' ')}]) [${variable} ...]]`;
const STAMP = 100000000000;   // an id of the graph is small; a time in milliseconds is past this
const dayOfTime = ms => D.number(new Date(ms));
const minuteOfTime = ms => { const at = new Date(ms); return at.getHours() * 60 + at.getMinutes() + 1; };   // the minute of its day a time falls on here, from 1, so that 0 says no time
const LIVE = '(not [?b :logseq.property/deleted-at]) (not-join [?b] [?b :block/page ?pg] [?pg :logseq.property/deleted-at])';
const live = variable => LIVE.split('?b').join(variable);   // the same, said of another variable
const MINE = /^user\.property\/[\w.-]+$/;
// A time as it reads: its day, then the hour and minute.
const timeText = ms => { const at = new Date(ms), two = n => String(n).padStart(2, '0'); return `${D.short(dayOfTime(ms))}, ${two(at.getHours())}:${two(at.getMinutes())}`; };

// What is asked once and kept until the graph changes (G.read.forget, called by the ground on every change that can change it).
const kept = new Map();
/* Let go of what is kept. Told by the ground what a change can have changed (touch.changed, F88): a change of bullets' words
   alone, their tags, links, parent and page as they were, changes nothing kept here (the schema, the tags, which node holds
   what, the pages' names, a node's id, which nodes have lines under them), so nothing is let go but the names read of those
   bullets; any other change, or none told, lets go of everything. */
function forget(what) {
  if (what?.words) { const named = kept.get('names by uuid'); if (named) for (const uuid of what.nodes) named.delete(uuid); return; }   // a name is a node's words
  kept.clear();
}
const once = (name, ask) => { if (!kept.has(name)) { const asked = ask(); kept.set(name, asked); asked.catch(() => kept.delete(name)); } return kept.get(name); };

const properties = () => once('properties', async () => {
  const rows = await q('[:find ?i ?t ?u ?ty ?h ?at :where [?p :block/tags :logseq.class/Property] [?p :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")] [?p :block/title ?t] [?p :block/uuid ?u] [(get-else $ ?p :logseq.property/type :default) ?ty] [(get-else $ ?p :logseq.property/hide? false) ?h] [(get-else $ ?p :logseq.property/ui-position :properties) ?at]]');
  return new Map(rows.map(([ident, title, uuid, type, hide, at]) => [bare(ident), { ident: bare(ident), title: String(title), uuid: String(uuid), type: bare(type), hidden: hide === true, at: bare(at) }]));
});
// The tags a line is named by: the person's own, and Logseq's Task. Logseq's other tags (Page, Journal, Tag) say nothing a line needs.
const lineTags = () => once('lineTags', async () => {
  const rows = await q('[:find ?t ?i ?n :where [?t :block/tags :logseq.class/Tag] [?t :db/ident ?i] [?t :block/title ?n]]');
  return new Map(rows.filter(([, ident]) => /^(user\.class\/|logseq\.class\/Task$)/.test(bare(ident))).map(([id, , name]) => [id, String(name)]));
});
const tags = () => once('tags', async () => {
  const [rows, above] = await Promise.all([
    q('[:find ?t ?i ?n ?u :where [?t :block/tags :logseq.class/Tag] [?t :db/ident ?i] [?t :block/title ?n] [?t :block/uuid ?u]]'),
    q('[:find ?t ?p :where [?t :logseq.property.class/extends ?p]]'),
  ]);
  const out = new Map(rows.filter(([, ident]) => /^user\.class\//.test(bare(ident))).map(([id, , name, uuid]) => [id, { id, title: String(name), uuid: String(uuid).toLowerCase(), parents: [] }]));
  for (const [t, parent] of above) if (out.has(t) && out.has(parent)) out.get(t).parents.push(parent);
  return out;
});
// The ids of the person's tags, asked afresh each time (never kept): how a tag made a moment ago is noticed.
const tagIds = async () => new Set((await q('[:find ?t ?i :where [?t :block/tags :logseq.class/Tag] [?t :db/ident ?i]]')).filter(([, ident]) => /^user\.class\//.test(bare(ident))).map(([id]) => id));
// The nodes that hold something under each of the person's properties: ident -> [node id], kept until the graph changes.
const holding = () => once('holding', async () => {
  const out = new Map();
  for (const [ident, b] of await q(`[:find ?i ?b :where [?p :block/tags :logseq.class/Property] [?p :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")] [?b ?i _] ${LIVE}]`)) { const key = bare(ident); if (!out.has(key)) out.set(key, []); out.get(key).push(b); }
  return out;
});
/* Which kinds of page each bullet of the person's tags links (core/wants.js): bullet id -> [tag id of each page it links], the
   person's tags only, a tag itself not counted as a page. Kept until the graph changes. */
const tagLinks = () => once('tag links', async () => {
  const mine = await tagIds(), out = new Map();
  for (const [b, k] of await q(`[:find ?b ?k :where [?b :block/tags ?bt] [?b :block/refs ?r] [?r :block/tags ?k] (not [?r :block/tags :logseq.class/Tag]) (not [?b :block/name _]) ${LIVE}]`)) if (mine.has(k)) (out.get(b) || out.set(b, []).get(b)).push(k);
  return out;
});
/* The pages held as values under each of the person's properties, with the nodes holding each (core/same.js pairs, Ontology's
   To tidy): ident -> [{ id, uuid, title, holders: Set of node ids }]. Not a tag, a property or a day. Kept until the graph changes. */
const valuePages = () => once('value pages', async () => {
  const rows = await q(`[:find ?i ?b ?v ?t ?u :where [?p :block/tags :logseq.class/Property] [?p :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")] [?b ?i ?v] [?v :block/name _] [?v :block/title ?t] [?v :block/uuid ?u] (not [?v :block/tags :logseq.class/Tag]) (not [?v :block/tags :logseq.class/Property]) (not [?v :block/journal-day _]) (not [?v :logseq.property/deleted-at]) ${LIVE}]`);
  const out = new Map();
  for (const [ident, b, v, t, u] of rows) {
    const key = bare(ident), list = out.get(key) || out.set(key, new Map()).get(key);
    const one = list.get(v) || list.set(v, { id: v, uuid: String(u).toLowerCase(), title: String(t), holders: new Set() }).get(v);
    one.holders.add(b);
  }
  return new Map([...out].map(([key, list]) => [key, [...list.values()]]));
});
// The words held under each text property (core/coherence.js misfits, values that do not fit): ident -> [text], each value
// once. Kept until the graph changes.
const textValues = () => once('text values', async () => {
  const rows = await q(`[:find ?i ?v ?t :where [?p :block/tags :logseq.class/Property] [?p :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")] [(get-else $ ?p :logseq.property/type :default) ?ty] [(= ?ty :default)] [?b ?i ?v] [?v :block/title ?t] (not [?v :block/name _]) ${LIVE}]`);
  const out = new Map();
  for (const [ident, , t] of rows) { const key = bare(ident); (out.get(key) || out.set(key, []).get(key)).push(String(t)); }
  return out;
});
// How filled each property is on each tag (core/tags.js usage): (tag id, ident) -> { n, of }, kept until the graph changes.
const usage = () => once('usage', async () => { const [tagIndex, pairs, held] = await Promise.all([tags(), tagPairs(), holding()]); return G.tags.usage(tagIndex, pairs, held); });
// Which node holds which of the person's tags: [[tag id, node id]], kept until the graph changes.
const tagPairs = () => once('tagPairs', async () => {
  const mine = await tagIds();
  return (await q(`[:find ?t ?b :where [?b :block/tags ?t] [?t :block/tags :logseq.class/Tag] ${LIVE}]`)).filter(([t]) => mine.has(t));
});
// How the person's tags are joined by their properties, from the real values: [[tag id, property ident, tag id, how many]], a
// node of the first tag holding, under the property, a node of the second. Kept until the graph changes.
const relations = () => once('relations', async () => {
  const mine = await tagIds();
  const rows = await q(`[:find ?ta ?a ?tb (count ?b) :where [?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")] [?b ?a ?v] [?b :block/tags ?ta] [?v :block/tags ?tb] ${LIVE} ${live('?v')}]`);
  return rows.filter(([a, , b]) => mine.has(a) && mine.has(b)).map(([a, ident, b, n]) => [a, bare(ident), b, Number(n) || 0]);
});
/* The nodes that hold a value under one of the person's properties, each with what it holds: [{ id, uuid, words, tag, values }],
   a value { raw, text }: raw is what is written to give another node the same value (a node's or a day's id, a number, words),
   text is how it reads. Asked afresh each time. */
async function holders(ident) {
  const prop = (await schema()).props.get(ident);
  if (!prop || !MINE.test(ident)) return [];
  const rows = await q(`[:find ?b ?v :where [?b :${ident} ?v] ${LIVE}]`);
  if (!rows.length) return [];
  // A node, a day and a file are held by their id; a time is a number of its own, never an id (Logseq keeps it so).
  const ref = ['node', 'date', 'asset'].includes(prop.type), timed = prop.type === 'datetime';
  const ids = timed || prop.type === 'checkbox' ? [] : [...new Set(rows.map(([, v]) => v).filter(isId))];
  const [nodes, titles, numbers, kids] = await Promise.all([describe(rows.map(([b]) => b)),
    ids.length ? q(`[:find ?v ?t :where ${among('?v', ids)} [?v :block/title ?t]]`) : [], ids.length ? q(`[:find ?v ?n :where ${among('?v', ids)} [?v :logseq.property/value ?n]]`) : [],
    ids.length && !ref ? q(`[:find ?v (count ?c) :where ${among('?v', ids)} [?c :block/parent ?v]]`) : []]);   // a value in words is a bullet of Logseq's own, which can hold bullets
  const title = new Map(titles.map(([v, t]) => [v, String(t)])), number = new Map(numbers), below = new Map(kids);
  const names = await G.read.names([...nodes.values()].flatMap(node => W.named(node.words)));
  const value = v => timed && typeof v === 'number' ? { raw: v, text: timeText(v) }
    : !isId(v) || prop.type === 'checkbox' ? { raw: v, text: String(v) } : ref ? { raw: v, text: title.get(v) || '' } : number.has(v) ? { raw: number.get(v), text: String(number.get(v)) }
    : { raw: title.get(v) ?? '', text: title.get(v) ?? '', ...(below.get(v) ? { under: Number(below.get(v)) } : {}) };
  const out = new Map();
  for (const [b, v] of rows) { const node = nodes.get(b); if (!node) continue; if (!out.has(b)) out.set(b, { id: b, uuid: node.uuid, words: W.plain(W.firstLine(node.words).line, names), tag: node.tag, values: [] }); out.get(b).values.push(value(v)); }
  return [...out.values()];
}
/* What one node holds under one of the person's properties, as the graph keeps it, asked afresh each time: what a write looks at
   before it changes that. held: each value as kept (the id of a node, a day, a file, a set choice or a value's own bullet; a
   time; true or false). words: the values in words among them (no set choice, no number), each with how many bullets it holds. */
async function under(uuid, ident) {
  if (!UUID.test(String(uuid || '')) || !MINE.test(String(ident))) return { held: [], words: [] };
  const held = (await q(`[:find ?v :where [?b :block/uuid #uuid "${uuid}"] [?b :${ident} ?v]]`)).map(([v]) => v), ids = held.filter(v => isId(v) && v < STAMP);
  if (!ids.length) return { held, words: [] };
  const [mine, kids] = await Promise.all([
    q(`[:find ?v ?u ?t :where ${among('?v', ids)} [?v :logseq.property/created-from-property _] [?v :block/uuid ?u] [?v :block/title ?t] (not [?v :block/closed-value-property _]) (not [?v :logseq.property/value _])]`),
    q(`[:find ?v (count ?c) :where ${among('?v', ids)} [?c :block/parent ?v]]`)]);
  const below = new Map(kids);
  return { held, words: mine.map(([id, u, t]) => ({ id, uuid: String(u).toLowerCase(), words: String(t ?? ''), under: Number(below.get(id)) || 0 })) };
}
/* Who holds a node under one of the person's properties: [[holder id, property ident, holder uuid]]. Each property is asked
   by its name, so Logseq looks the node up under it and does not go through everything the graph holds; should Logseq not
   take the question in that form, the plain one is asked. more: further clauses about ?b. */
async function holdersOf(id, more = '', all = false) {   // all: those on a page in Logseq's Recycle too
  if (!isId(id)) return [];
  const idents = [...(await properties()).keys()].filter(ident => MINE.test(ident));
  if (!idents.length) return [];
  try { return await q(`[:find ?b ?attr ?u :where (or-join [?b ?attr] ${idents.map(ident => `(and [?b :${ident} ${id}] [(ground :${ident}) ?attr])`).join(' ')}) [?b :block/uuid ?u] ${more} ${all ? '' : LIVE}]`); }
  catch (error) { return q(`[:find ?b ?attr ?u :where [?b ?attr ${id}] [?prop :db/ident ?attr] [(namespace ?attr) ?ns] [(= ?ns "user.property")] [?b :block/uuid ?u] ${more} ${all ? '' : LIVE}]`); }
}
/* Who holds any of some nodes under one of the person's properties, in one question: [[holder id, property ident, member id]]
   (the ident bare). What a list's nodes are named by: core/through.js decides which of the holders are happenings. */
// Only node-valued user properties. Bind the local endpoints before joining
// on a value so unrelated graph data never comes back to the plugin.
async function derivedEdges(ids, incoming=false) {
  const keys = [...new Set(ids)].filter(isId);
  if (!keys.length) return [];
  const bound = among(incoming ? '?v' : '?b', keys);
  const rows = await q(`[:find ?b ?a ?v :where ${bound} [?b ?a ?v] [?p :db/ident ?a]
    [?p :logseq.property/type :node] [(namespace ?a) ?ns] [(= ?ns "user.property")]
    (not [?p :logseq.property/deleted-at]) ${LIVE} ${live('?v')}]`);
  return rows.filter(([b,,v]) => b !== v && isId(v)).map(([b,a,v]) => [b,bare(a),v]);
}
async function holdersOfMany(ids) {
  const some = [...new Set(ids)].filter(isId);
  if (!some.length) return [];
  const rows = await q(`[:find ?b ?a ?v :where ${among('?v', some)} [?b ?a ?v] [?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")] ${LIVE}]`);
  return rows.map(([b, a, v]) => [b, bare(a), v]).filter(([, ident]) => MINE.test(ident));
}
const graph = async () => String((await logseq.App.getCurrentGraph())?.name || '');
// The plain pages made since a moment (a time in milliseconds), asked afresh each time: no journal day, no tag, no property,
// and none that already holds one of the person's tags.
async function newPages(since) {
  const rows = await q(`[:find ?p ?u ?t :where [?p :block/tags :logseq.class/Page] [?p :block/created-at ?c] [(> ?c ${Number(since) || 0})] [?p :block/uuid ?u] [?p :block/title ?t] (not [?p :logseq.property/deleted-at])]`);
  if (!rows.length) return [];
  const [mine, tagged] = await Promise.all([tagIds(), q(`[:find ?p ?t :where ${among('?p', rows.map(([p]) => p))} [?p :block/tags ?t]]`)]);
  const has = new Set(tagged.filter(([, t]) => mine.has(t)).map(([p]) => p));
  return rows.filter(([p]) => !has.has(p)).map(([id, uuid, title]) => ({ id, uuid: String(uuid).toLowerCase(), title: String(title) }));
}
// Where pages are mentioned: [page id, the name of a page one of whose bullets links it], for the page ids given.
async function mentions(ids) {
  if (!ids.length) return [];
  const want = new Set(ids), rows = await q(`[:find ?p ?pt :where [?p :block/tags :logseq.class/Page] [?b :block/refs ?p] [?b :block/page ?pg] [?pg :block/title ?pt] ${live('?b')}]`);
  return rows.filter(([p]) => want.has(p));
}
// The ids of the properties a tag gives its nodes, and of the tags a property's values must have, asked afresh (by uuid).
const gives = async uuid => UUID.test(String(uuid || '')) ? (await q(`[:find ?p :where [?t :block/uuid #uuid "${uuid}"] [?t :logseq.property.class/properties ?p]]`)).map(([p]) => p) : [];
const rangeOf = async uuid => UUID.test(String(uuid || '')) ? (await q(`[:find ?c :where [?p :block/uuid #uuid "${uuid}"] [?p :logseq.property/classes ?c]]`)).map(([c]) => c) : [];
const tagsOf = async id => isId(id) ? (await q(`[:find ?t :where [${id} :block/tags ?t]]`)).map(([t]) => t) : [];
const statuses = () => once('statuses', async () => {
  const rows = await q('[:find ?v ?ident ?t ?o ?icon :where [?v :block/closed-value-property ?p] [?p :db/ident :logseq.property/status] [?v :block/title ?t] [(get-else $ ?v :db/ident "") ?ident] [(get-else $ ?v :block/order "") ?o] [(get-else $ ?v :logseq.property/icon "") ?icon]]');
  return rows.map(([id, ident, title, order, icon]) => ({ id: Number(id), name: bare(ident).replace(/^logseq\.property\/status\./, ''), title: String(title || ''), order: String(order || ''), icon: icon && typeof icon === 'object' ? icon : null }))
    .sort((a, b) => (a.order < b.order ? -1 : a.order > b.order ? 1 : a.id - b.id));
});

// Kept until the graph changes, so that the page's place and its Relations, which both ask it as a page opens, ask it once.
function node(uuid) {
  if (!UUID.test(String(uuid || ''))) return Promise.resolve(null);
  const key = String(uuid).toLowerCase();
  return once(`node ${key}`, async () => {
    const [[id, day] = []] = await q(`[:find ?b ?d :where [?b :block/uuid #uuid "${key}"] [(get-else $ ?b :block/journal-day 0) ?d] ${LIVE}]`);
    return isId(id) ? { id, uuid: key, day: Number(day) || 0 } : null;
  });
}

async function opened(to) {
  const found = await logseq.Editor.getPage(String(to)).catch(() => null) || (UUID.test(String(to)) ? await logseq.Editor.getBlock(String(to)).catch(() => null) : null);
  if (!found?.id || !found.uuid) return null;
  const isPage = !!found.name && !found.page, ident = String(found.ident || '');
  return { id: found.id, uuid: String(found.uuid).toLowerCase(), isPage, title: String(found.title || found.originalName || found.name || ''), kind: !isPage ? '' : /\.class\//.test(ident) ? 'tag' : /\.property\//.test(ident) ? 'property' : '' };
}

async function describe(ids, brief = false) {   // brief: no days or times, which are most of the questions
  const unless = query => (brief ? Promise.resolve([]) : q(query));
  const list = [...new Set(ids)].filter(isId), out = new Map();
  if (!list.length) return out;
  const these = among('?b', list);
  const [titled, tagged, dated, written, status, pages, tags, ...moments] = await Promise.all([
    q(`[:find ?b ?u ?t :where ${these} [?b :block/uuid ?u] [?b :block/title ?t] ${LIVE}]`),
    q(`[:find ?b ?t ?tx :where ${these} [?b :block/tags ?t ?tx]]`),
    unless(`[:find ?b ?attr ?day ?name :where ${these} [?prop :logseq.property/type :date] [?prop :db/ident ?attr] [?prop :block/title ?name] [?b ?attr ?d] [?d :block/journal-day ?day]]`),
    unless(`[:find ?b ?day :where ${these} [?b :block/page ?p] [?p :block/journal-day ?day]]`),
    q(`[:find ?b ?s :where ${these} [?b :logseq.property/status ?s]]`),
    q(`[:find ?b :where ${these} [?b :block/name]]`),
    lineTags(),
    Promise.all([unless(`[:find ?b ?c :where ${these} [?b :block/created-at ?c]]`), unless(`[:find ?b ?u :where ${these} [?b :block/updated-at ?u]]`)]),
    unless(`[:find ?b ?attr ?v :where ${these} [(ground [:logseq.property/deadline :logseq.property/scheduled]) [?attr ...]] [?b ?attr ?v]]`).catch(() => []),
    unless(`[:find ?b ?attr ?v ?name :where ${these} [?prop :logseq.property/type :datetime] [?prop :db/ident ?attr] [?prop :block/title ?name] [?b ?attr ?v]]`).catch(() => []),
  ]);
  const times = moments[0], dueRows = moments[1];
  /* A property that holds a day and a time is a date too, by the day its time falls on here (the owner's picture, 4 December
     2026: a list's Date offered only the journal day while every node held "Date & Time"; only properties of the kind Date
     were read). Its minute of that day goes with it, so that two of one day stand in the order of their hours (the owner,
     4 December 2026: "order by hour within the same day"). */
  for (const [b, attr, v, name] of moments[2] || []) if (typeof v === 'number' && v > STAMP) dated.push([b, attr, dayOfTime(v), name, minuteOfTime(v)]);
  const tagOf = new Map(), tagsOn = new Map();
  /* Its kind is the tag it was given first (the change that wrote it, ?tx), by name among those given at once: a tag put on it
     later stands after its kind and never takes the kind's place (F168: "Budget  Income" on one row, "Bill payment  Budget" on
     the next, after Budget was put on both). */
  const first = new Map();
  for (const [b, t, tx] of tagged) { const name = tags.get(t); if (!name) continue; const had = first.get(b); if (!had || tx < had.tx || (tx === had.tx && name < had.name)) first.set(b, { tx, name }); if (!tagsOn.has(b)) tagsOn.set(b, []); tagsOn.get(b).push({ id: t, title: name }); }
  for (const [b, one] of first) tagOf.set(b, one.name);
  for (const all of tagsOn.values()) all.sort((a, z) => (a.title < z.title ? -1 : a.title > z.title ? 1 : a.id - z.id));
  const dayOf = new Map();
  for (const [b, attr, day, name, minute] of dated) {
    if (!/^user\.property\//.test(bare(attr))) continue;
    const said = String(name).trim().toLowerCase(), rank = said === 'date' ? 0 : /\bdate\b/.test(said) ? .5 : 1, had = dayOf.get(b);   // the property named Date first, then one whose name says date (Date & Time), then any other day it holds
    if (!had || rank < had.rank || (rank === had.rank && day < had.day)) dayOf.set(b, { rank, day: Number(day), minute: minute || 0, from: String(name).trim() });
  }
  for (const [b, day] of written) if (!dayOf.has(b)) dayOf.set(b, { rank: 2, day: Number(day), from: '' });
  // Every day a node holds, by the name of what holds it: its date properties, Logseq's Deadline and Scheduled; the day it is written on; when it was made and last changed.
  const datesOf = new Map(), put = (b, name, day) => { if (!day) return; if (!datesOf.has(b)) datesOf.set(b, {}); datesOf.get(b)[name] = Number(day); };
  const minutesOf = new Map(), timed = (b, name, minute) => { if (!minute) return; if (!minutesOf.has(b)) minutesOf.set(b, {}); minutesOf.get(b)[name] = minute; };
  for (const [b, attr, day, name, minute] of dated) if (/^user\.property\//.test(bare(attr))) { put(b, String(name).trim(), day); timed(b, String(name).trim(), minute); }
  const asked = dueRows.map(([, , v]) => v).filter(v => isId(v) && v < STAMP), journals = asked.length ? new Map(await q(`[:find ?p ?d :where ${among('?p', asked)} [?p :block/journal-day ?d]]`)) : new Map();
  for (const [b, attr, v] of dueRows) { const name = /deadline$/.test(bare(attr)) ? 'Deadline' : 'Scheduled'; put(b, name, v > STAMP ? dayOfTime(v) : journals.get(v)); if (v > STAMP) timed(b, name, minuteOfTime(v)); }
  const writtenOn = new Map(written.map(([b, day]) => [b, Number(day)])), timeOf = new Map(times[0].map(([b, c]) => [b, { made: Number(c) || 0, changed: Number(c) || 0 }]));
  for (const [b, u] of times[1]) { const at = timeOf.get(b) || { made: 0, changed: 0 }; at.changed = Number(u) || at.changed; timeOf.set(b, at); }
  const statusOf = new Map(status.map(([b, s]) => [b, Number(s) || 0])), isPage = new Set(pages.map(([b]) => b));
  for (const [b, uuid, title] of titled) out.set(b, { id: b, uuid: String(uuid).toLowerCase(), words: String(title ?? ''), tag: tagOf.get(b) || '', tags: tagsOn.get(b) || [], day: dayOf.get(b)?.day || 0, dayFrom: dayOf.get(b)?.from || '', minute: dayOf.get(b)?.minute || 0, status: statusOf.get(b) || 0, isPage: isPage.has(b),
    written: writtenOn.get(b) || 0, dates: datesOf.get(b) || {}, minutes: minutesOf.get(b) || {}, made: timeOf.get(b)?.made || 0, changed: timeOf.get(b)?.changed || 0 });
  return out;
}

async function pointingAt(id, also = null) {
  if (!isId(id)) return { links: [], mentions: [] };
  // A node's own bullets do not point at it, and it does not point at itself.
  const outside = `[(not= ?b ${id})] (not [?b :block/page ${id}])`;
  /* The node and every name it also goes by (its aliases), in the same question (F244: a round of reads less as a page opens). */
  const targets = `(or-join [?t] [(ground ${id}) ?t] [${id} :block/alias ?t])`;
  const ask = () => Promise.all([
    holdersOf(id, outside),
    q(`[:find ?b :where ${targets} [?b :block/refs ?t] [?b :block/page _] ${outside} (not [?b :logseq.property/created-from-property _]) ${LIVE}]`),   // a property's words-value is a block of its own to Logseq: it is no note
    q(`[:find ?u ?n :where ${targets} [?t :block/uuid ?u] [(get-else $ ?t :block/title "") ?n]]`),
    // ... and what such a value names is named by the node that holds the value (Logseq keeps a value under its node)
    q(`[:find ?b ?w :where ${targets} [?v :block/refs ?t] [?v :logseq.property/created-from-property ?p] [?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")] [?v :block/parent ?b] [?v :block/title ?w] ${outside} ${LIVE}]`),
  ]);
  const [props, [[mine] = []], [held, named, uuids, valued]] = await Promise.all([properties(), q(`[:find ?u :where [${id} :block/uuid ?u]]`), ask()]);
  // What the caller reads of the nodes found (also) is asked beside their own reading, not after it.
  const found = [...new Set([...held.map(([b]) => b), ...named.map(([b]) => b), ...valued.map(([b]) => b)])];
  const [nodes, alongside] = await Promise.all([describe(found), also ? also(found) : null]);
  const links = [];
  for (const [b, attr] of held) { const prop = props.get(bare(attr)), n = nodes.get(b); if (prop && n) links.push({ prop, node: n }); }
  // Named in the words, and not only as a tag: a link to this node (or to a name it also goes by) with no # before it.
  const marks = [...new Set([String(mine ?? ''), ...uuids.map(([u]) => String(u))].filter(Boolean).flatMap(u => [`[[${u.toLowerCase()}]]`, `((${u.toLowerCase()}))`])
    .concat(uuids.map(([, name]) => String(name).trim().toLowerCase()).filter(Boolean).map(name => `[[${name}]]`)))];
  const says = words => { const text = words.toLowerCase(); return marks.some(mark => { for (let at = text.indexOf(mark); at >= 0; at = text.indexOf(mark, at + 1)) if (text[at - 1] !== '#') return true; return false; }); };
  // A bullet that says nothing but this node's own name tells the page nothing it does not know: it is no row there
  // (the owner, 25 November 2026: thirteen rows reading only "City of Hope" on City of Hope's own page).
  const more = words => marks.reduce((text, mark) => text.split(mark).join(''), words.toLowerCase()).replace(/[\s.,;:!?()\[\]–—-]+/g, '') !== '';
  const mentions = named.map(([b]) => nodes.get(b)).filter(n => n && says(n.words) && more(n.words));
  for (const [b, words] of valued) { const n = nodes.get(b); if (n && says(String(words ?? '')) && !mentions.includes(n)) mentions.push(n); }
  return also ? { links, mentions, also: alongside } : { links, mentions };
}

async function dues(day) {
  const span = D.span(day);
  if (!span) return [];
  const [[page] = []] = await q(`[:find ?p :where [?p :block/journal-day ${day}]]`);
  const found = [];
  for (const [which, attr] of [['Scheduled', ':logseq.property/scheduled'], ['Deadline', ':logseq.property/deadline']]) {
    const [timed, paged] = await Promise.all([
      q(`[:find ?b :where [?b ${attr} ?t] [(>= ?t ${span.from})] [(< ?t ${span.to})] ${LIVE}]`).catch(() => []),
      isId(page) ? q(`[:find ?b :where [?b ${attr} ${page}] ${LIVE}]`).catch(() => []) : [],
    ]);
    for (const [b] of [...timed, ...paged]) found.push([which, b]);
  }
  const nodes = await describe(found.map(([, b]) => b));
  return found.map(([which, b]) => ({ which, node: nodes.get(b) })).filter(due => due.node && !(isId(page) && due.node.id === page));
}

// Names as plain words. A name that itself links other nodes reads with their names (one level in; deeper links read as "…").
// A name or a node's lines, once read, kept until the graph changes (F75: a list narrowed letter by letter asks nothing again).
const keptBy = name => { if (!kept.has(name)) kept.set(name, new Map()); return kept.get(name); };
async function names(uuids) {
  const seen = keptBy('names by uuid'), want = [...new Set([...uuids].map(u => String(u).toLowerCase()))], missing = want.filter(u => !seen.has(u));
  if (missing.length) {
    const ask = async list => new Map((list.length ? await q(`[:find ?u ?t :where ${amongUuids('?u', list)} [?b :block/uuid ?u] [?b :block/title ?t]]`) : []).map(([u, t]) => [String(u).toLowerCase(), String(t ?? '')]));
    const first = await ask(missing);
    const inner = await ask([...new Set([...first.values()].flatMap(W.named))].filter(u => !first.has(u)));
    const known = new Map([...inner, ...first]);
    for (const u of missing) seen.set(u, first.has(u) ? W.plain(W.firstLine(first.get(u)).line, new Map([...known].map(([k, v]) => [k, W.named(v).length ? '…' : v]))) : null);
  }
  return new Map(want.filter(u => seen.get(u) != null).map(u => [u, seen.get(u)]));
}

async function search(words, limit = 40, brief = false) {
  const typed = String(words).trim(), asked = typed.toLowerCase();
  /* The words are looked up in the plugin's own index (ground/found.js; the owner, 3 December 2026), not Logseq's, which can lack
     notes (seen 27 November 2026, and on a fresh graph it answered nothing); Logseq's is asked only where the plugin's could not
     be built. A page is found by its name in any case, a bullet by its exact words: both are looked up too. */
  const own = G.found.find(typed, limit).catch(error => { console.warn('Logseq Plugin: Search’s own index could not be read; Logseq’s search answers', error); return G.touch.search(typed, limit); });
  const [found, named] = await Promise.all([own,
    asked ? Promise.all([q(`[:find ?b :where [?b :block/name ${JSON.stringify(asked)}] ${LIVE}]`), q(`[:find ?b :where [?b :block/title ${JSON.stringify(typed)}] ${LIVE}]`)]).then(rows => rows.flat()) : []]);
  const all = [...new Set([...named.map(([b]) => b), ...(found || [])].filter(isId))].slice(0, limit);
  if (!all.length) return [];
  /* A property's value in words is a block of its own to Logseq, kept under the node that holds it: words found in a value of
     one of the person's properties answer that node; any other value (a tag's description) is no note, and is left out. */
  const [values, holders] = await Promise.all([q(`[:find ?b :where ${among('?b', all)} [?b :logseq.property/created-from-property _]]`),
    q(`[:find ?b ?n :where ${among('?b', all)} [?b :logseq.property/created-from-property ?p] [?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")] [?b :block/parent ?n]]`)]);
  const value = new Set(values.map(([b]) => b)), holder = new Map(holders);
  const ids = [...new Set(all.map(id => (value.has(id) ? holder.get(id) : id)).filter(isId))];
  if (!ids.length) return [];
  // A tag and a property found by name say that they are one.
  const [nodes, kinds] = await Promise.all([describe(ids, brief), q(`[:find ?b ?k :where ${among('?b', ids)} [?b :block/tags ?t] [?t :db/ident ?k]]`)]);
  const kind = new Map();
  for (const [b, k] of kinds) { const name = bare(k) === 'logseq.class/Tag' ? 'Tag' : bare(k) === 'logseq.class/Property' ? 'Property' : ''; if (name) kind.set(b, name); }
  return ids.map(id => { const node = nodes.get(id); return node && !node.tag && kind.has(id) ? { ...node, tag: kind.get(id) } : node; }).filter(Boolean);
}
/* Every file in the graph: [{ id, type, title }], newest first, for a search that asks for files by kind or type. Kept for a
   few seconds, so the letters of one word do not each read it again. */
let filesKept = null;
async function allFiles() {
  if (filesKept && Date.now() - filesKept.at < 4000) return filesKept.list;
  const list = (await q(`[:find ?b ?type ?t ?u :where [?b :logseq.property.asset/type ?type] [?b :block/title ?t] [?b :block/uuid ?u] ${LIVE}]`)).map(([id, type, title, uuid]) => ({ id, uuid: String(uuid), type: bare(type).toLowerCase(), title: String(title) })).sort((a, b) => b.id - a.id);
  filesKept = { at: Date.now(), list };
  return list;
}
async function files(ids) {
  const list = [...new Set(ids)].filter(isId);
  return new Map(list.length ? (await q(`[:find ?b ?type :where ${among('?b', list)} [?b :logseq.property.asset/type ?type]]`)).map(([b, type]) => [b, bare(type).toLowerCase()]) : []);
}
/* The node a file already is. Logseq keeps a checksum of every file it takes and takes no file whose checksum the graph
   already holds, wherever that node lies (its own code, editor/assets.cljs and db/async.cljs, 2.0.2): the same question is
   asked here, so what is answered null is what Logseq will take. A node still on a page of the person's is answered before
   one on a page in the Recycle. */
async function fileTwin(file) {
  const sum = String(file?.sum || '').toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(sum)) return null;
  const rows = await q(`[:find ?u ?t ?b :where [?b :logseq.property.asset/checksum "${sum}"] [?b :block/uuid ?u] [(get-else $ ?b :block/title "") ?t]]`);
  if (!rows.length) return null;
  const here = new Set((await q(`[:find ?b :where ${among('?b', rows.map(([, , b]) => b))} ${LIVE}]`)).map(([b]) => b));
  const [uuid, title, id] = rows.find(([, , b]) => here.has(b)) || rows[0];
  return { uuid: String(uuid).toLowerCase(), title: String(title || file.title || ''), gone: !here.has(id) };
}
async function tagged(tagIds) {
  const list = [...new Set(tagIds)].filter(isId);
  if (!list.length) return [];
  const rows = await q(`[:find ?b :where ${among('?t', list)} [?b :block/tags ?t] ${LIVE}]`);
  return [...(await describe(rows.map(([b]) => b))).values()];
}
async function values(ids) {
  const list = [...new Set(ids)].filter(isId), out = new Map();
  if (!list.length) return out;
  const raw = await q(`[:find ?b ?v :where ${among('?b', list)} [?b ?attr ?v] [?prop :db/ident ?attr] [(namespace ?attr) ?ns] [(= ?ns "user.property")]]`);
  const held = [...new Set(raw.map(([, v]) => v).filter(v => isId(v) && v < STAMP))];
  const [titles, kept] = held.length ? await Promise.all([q(`[:find ?v ?t :where ${among('?v', held)} [?v :block/title ?t]]`), q(`[:find ?v ?n :where ${among('?v', held)} [?v :logseq.property/value ?n]]`)]) : [[], []];
  const said = new Map([...kept.map(([v, n]) => [v, String(n)]), ...titles.map(([v, t]) => [v, String(t)])]);
  const pairs = raw.map(([b, v]) => [b, said.get(v) ?? (typeof v === 'string' ? v : '')]).filter(([, word]) => word);
  const words = await plainNamed(pairs.map(([, word]) => word));   // a link in a value reads by its name (F230)
  pairs.forEach(([b], i) => { if (!out.has(b)) out.set(b, []); out.get(b).push(words[i]); });
  return out;
}
// What each node holds under each of the person's properties, by the property's name, as words: id -> { name: [words] }.
async function held(ids) {
  const list = [...new Set(ids)].filter(isId), out = new Map();
  if (!list.length) return out;
  const [props, raw] = await Promise.all([properties(), q(`[:find ?b ?attr ?v :where ${among('?b', list)} [?b ?attr ?v] [?prop :db/ident ?attr] [(namespace ?attr) ?ns] [(= ?ns "user.property")]]`)]);
  const refs = [...new Set(raw.map(([, , v]) => v).filter(v => isId(v) && v < STAMP))];
  const [titles, kept, days] = refs.length ? await Promise.all([q(`[:find ?v ?t :where ${among('?v', refs)} [?v :block/title ?t]]`), q(`[:find ?v ?n :where ${among('?v', refs)} [?v :logseq.property/value ?n]]`), q(`[:find ?v ?d :where ${among('?v', refs)} [?v :block/journal-day ?d]]`)]) : [[], [], []];
  const named = await plainNamed(titles.map(([, t]) => W.firstLine(String(t)).line));   // a link in a value reads by its name (F255)
  const said = new Map([...kept.map(([v, n]) => [v, String(n)]), ...titles.map(([v], i) => [v, named[i]]), ...days.map(([v, d]) => [v, D.short(Number(d))])]);
  for (const [b, attr, v] of raw) {
    const prop = props.get(bare(attr)), word = said.get(v) ?? (typeof v === 'string' ? v : typeof v === 'number' && !isId(v) ? String(v) : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : '');
    if (!prop || !word) continue;
    if (!out.has(b)) out.set(b, {});
    (out.get(b)[prop.title] ||= []).push(word);
  }
  return out;
}
// Where each bullet sits: its page, then the bullet it is under when that is not the page itself. id -> [{ uuid, words }].
async function where(ids) {
  const list = [...new Set(ids)].filter(isId), out = new Map();
  if (!list.length) return out;
  const [pages, parents] = await Promise.all([q(`[:find ?b ?pg ?u ?t ?d :where ${among('?b', list)} [?b :block/page ?pg] [?pg :block/uuid ?u] [?pg :block/title ?t] [(get-else $ ?pg :block/journal-day 0) ?d]]`),
    q(`[:find ?b ?p ?u ?t :where ${among('?b', list)} [?b :block/parent ?p] [?p :block/uuid ?u] [?p :block/title ?t]]`)]);
  const page = new Map(pages.map(([b, pg, u, t, d]) => [b, { id: pg, uuid: String(u).toLowerCase(), words: String(t ?? ''), day: Number(d) || 0 }]));
  for (const [b, at] of page) out.set(b, [{ uuid: at.uuid, words: at.words, day: at.day }]);
  for (const [b, p, u, t] of parents) if (page.get(b) && page.get(b).id !== p) out.get(b).push({ uuid: String(u).toLowerCase(), words: W.firstLine(String(t ?? '')).line });
  return out;
}
// Which of these nodes keep lines under them (their own bullets, never the values of their properties): a set of ids.
async function withLines(ids) {
  const list = [...new Set(ids)].filter(isId), seen = keptBy('lines by id'), missing = list.filter(id => !seen.has(id));
  if (missing.length) {
    const kids = new Set((await q(`[:find ?b ?c :where ${among('?b', missing)} [?c :block/parent ?b] (not [?c :logseq.property/created-from-property]) (not [?c :logseq.property/deleted-at])]`)).map(([b]) => b));
    for (const id of missing) seen.set(id, kids.has(id));
  }
  return new Set(list.filter(id => seen.get(id)));
}
// Logseq's Recycle: what was deleted and can still be brought back, newest first. [{ uuid, words, isPage, from, at }]
async function recycled() {
  const [rows, pages, from] = await Promise.all([q('[:find ?b ?u ?d :where [?b :logseq.property/deleted-at ?d] [?b :block/uuid ?u]]'), q('[:find ?b :where [?b :logseq.property/deleted-at _] [?b :block/name]]'),
    q('[:find ?b ?t :where [?b :logseq.property/deleted-at _] [?b :logseq.property.recycle/original-page ?p] [?p :block/title ?t]]').catch(() => [])]);
  const ids = rows.map(([b]) => b), titles = ids.length ? new Map(await q(`[:find ?b ?t :where ${among('?b', ids)} [?b :block/title ?t]]`)) : new Map();
  const isPage = new Set(pages.map(([b]) => b)), where = new Map(from);
  return rows.map(([b, u, d]) => ({ uuid: String(u).toLowerCase(), words: W.firstLine(String(titles.get(b) ?? '')).line, isPage: isPage.has(b), from: String(where.get(b) ?? ''), at: Number(d) || 0 })).sort((a, b) => b.at - a.at);
}
/* The tasks that are finished: uuid -> 'done' or 'canceled'. Done and Canceled always; besides them, the statuses named in
   `names` (their names as Logseq shows them, any case) count as done. */
async function finished(names = []) {
  const want = new Set(names.map(name => String(name).trim().toLowerCase()).filter(Boolean)), kind = new Map();
  for (const one of await statuses()) {
    if (/^(canceled|cancelled)$/.test(one.name)) kind.set(one.id, 'canceled');
    else if (one.name === 'done' || want.has(one.title.toLowerCase())) kind.set(one.id, 'done');
  }
  if (!kind.size) return new Map();
  const rows = await q('[:find ?u ?s :where [?b :logseq.property/status ?s] [?b :block/uuid ?u]]');
  return new Map(rows.filter(([, s]) => kind.has(Number(s))).map(([u, s]) => [String(u).toLowerCase(), kind.get(Number(s))]));
}
async function tasks(done = [], keep = []) {   // done: names of statuses of the owner's own that count as finished, as Done does; keep: finished statuses listed all the same
  const own = new Set(done.map(name => String(name).trim().toLowerCase()).filter(Boolean)), kept = new Set(keep);
  const all = await statuses(), shut = new Set(all.filter(s => (/^(done|canceled|cancelled)$/.test(s.name) || own.has(s.title.toLowerCase())) && !kept.has(s.title)).map(s => s.id));
  const held = (await q(`[:find ?b ?s :where [?b :logseq.property/status ?s] ${LIVE}]`)).filter(([, s]) => !shut.has(s));
  const ids = held.map(([b]) => b);
  if (!ids.length) return [];
  const [nodes, deadline, scheduled, days, ranked] = await Promise.all([describe(ids),
    q(`[:find ?b ?v :where ${among('?b', ids)} [?b :logseq.property/deadline ?v]]`), q(`[:find ?b ?v :where ${among('?b', ids)} [?b :logseq.property/scheduled ?v]]`),
    q('[:find ?p ?d :where [?p :block/journal-day ?d]]'), q(`[:find ?b ?t :where ${among('?b', ids)} [?b :logseq.property/priority ?p] [?p :block/title ?t]]`).catch(() => [])]);
  const priority = new Map(ranked);
  const journal = new Map(days), dayOf = v => v > STAMP ? dayOfTime(v) : Number(journal.get(v)) || 0;
  const due = new Map();
  for (const [b, v] of scheduled) due.set(b, { day: dayOf(v), from: 'Scheduled' });
  for (const [b, v] of deadline) due.set(b, { day: dayOf(v), from: 'Deadline' });
  return ids.map(id => nodes.get(id)).filter(Boolean).map(node => ({ ...node, day: due.get(node.id)?.day || 0, dayFrom: due.get(node.id)?.from || '', priority: String(priority.get(node.id) || '') }));
}
/* What Todo knows of tasks besides their status (the owner, 16 December 2026): the projects, the one each task belongs to, and
   whether it is in Now. A project is a node holding the tag Project, or a tag under it; a node ticked under the checkbox Is
   project; or a node holding a tag ticked Is project, or a tag under that one (the owner, 16 December 2026: "Is project", so a
   tag such as Product Return makes its pages projects where it stands in the tree). A task belongs to one through the
   property Task of, by sitting anywhere under it, or by a link in its words (core/todo.js projectOf says which wins). Now is
   the checkbox property Now, ticked. Both properties are found by their names, so they work once made, by the plugin or by hand.
   plans(ids) -> { projects: Map(id -> { id, uuid, words }), of: Map(task id -> project id), now: Set(task id), tag (the
   Project tag's id, 0 for none), taskOf, nowIdent, isProject (the properties' idents, '' where not made) } */
async function plans(ids) {
  const list = [...new Set(ids)].filter(isId), [index, props] = await Promise.all([tags(), properties()]);
  const named = title => [...props.values()].find(prop => prop.title.trim().toLowerCase() === title);
  const taskOf = named('task of'), nowProp = named('now'), isProp = named('is project');
  const root = [...index.values()].find(tag => tag.title.trim().toLowerCase() === 'project');
  // Every node ticked Is project: a tag of the person's among them makes its nodes projects; any other node is one itself.
  const marked = isProp?.type === 'checkbox' ? (await q(`[:find ?b ?u ?w :where [?b :${isProp.ident} true] [?b :block/uuid ?u] [?b :block/title ?w] ${LIVE}]`)) : [];
  const heads = new Set([...(root ? [root.id] : []), ...marked.map(([b]) => b).filter(id => index.has(id))]);
  const kinds = heads.size ? [...index.values()].filter(tag => [...G.tags.above(tag.id, index)].some(id => heads.has(id))).map(tag => tag.id) : [];
  const [found, ticked] = await Promise.all([kinds.length ? q(`[:find ?b ?u ?w :where ${among('?t', kinds)} [?b :block/tags ?t] [?b :block/uuid ?u] [?b :block/title ?w] ${LIVE}]`) : [],
    nowProp?.type === 'checkbox' && list.length ? q(`[:find ?b :where ${among('?b', list)} [?b :${nowProp.ident} true]]`) : []]);
  const projects = new Map([...found, ...marked.filter(([b]) => !index.has(b))].map(([b, u, w]) => [b, { id: b, uuid: String(u).toLowerCase(), words: W.firstLine(String(w ?? '')).line }]));
  const of = new Map();
  if (list.length && projects.size) {
    const pids = [...projects.keys()];
    const [held, links] = await Promise.all([taskOf ? q(`[:find ?b ?v :where ${among('?b', list)} [?b :${taskOf.ident} ?v]]`) : [], q(`[:find ?b ?r :where ${among('?b', list)} [?b :block/refs ?r] ${among('?r', pids)}]`)]);
    // What each task sits under, nearest first: its parents asked one step up at a time, up to its page.
    const parent = new Map(), asked = new Set();
    for (let ask = list, step = 0; ask.length && step < 60; step++) {
      ask.forEach(id => asked.add(id));
      const rows = await q(`[:find ?b ?p :where ${among('?b', ask)} [?b :block/parent ?p]]`);
      ask = [];
      for (const [b, p] of rows) { parent.set(b, p); if (!asked.has(p)) ask.push(p); }
    }
    const group = rows => { const out = new Map(); for (const [b, v] of rows) { if (!out.has(b)) out.set(b, []); out.get(b).push(v); } return out; };
    const heldBy = group(held), linksBy = group(links);
    for (const id of list) {
      const above = []; for (let at = parent.get(id), seen = 0; at && seen < 60; at = parent.get(at), seen++) above.push(at);
      const project = G.todo.projectOf({ held: heldBy.get(id) || [], above, links: linksBy.get(id) || [] }, projects);
      if (project) of.set(id, project);
    }
  }
  return { projects, of, now: new Set(ticked.map(([b]) => b)), tag: root?.id || 0, taskOf: taskOf?.ident || '', taskOfUuid: taskOf?.uuid || '', nowIdent: nowProp?.type === 'checkbox' ? nowProp.ident : '', isProject: isProp?.type === 'checkbox' ? isProp.ident : '' };
}
/* A bullet's note (the owner, 16 December 2026: "add a subtitle to bullets so they are always seen like in workflowy"): the
   property named Note that holds words (Notes was asked for and taken back the same day: "actually just do Note"), its value
   Logseq's own bullet of words. note() -> { ident, uuid } or null where there is none; notes(uuids) -> Map(bullet uuid -> { uuid, words }), the
   note's own uuid and its words (a link as [[its name]], as in the box it is written in), with the words as kept (raw) and the names of what they link, for those of these bullets that have one. */
const note = () => once('notes property', async () => {
  const rows = await q('[:find ?i ?u ?ty :where [?p :block/tags :logseq.class/Property] [?p :block/title ?t] [(clojure.string/lower-case ?t) ?l] [(= ?l "note")] [?p :db/ident ?i] [?p :block/uuid ?u] [(get-else $ ?p :logseq.property/type :default) ?ty] (not [?p :logseq.property/deleted-at])]');
  const [ident, uuid] = rows.find(([, , type]) => bare(type) === 'default') || [];
  return ident ? { ident: bare(ident), uuid: String(uuid) } : null;
});
async function notes(uuids) {
  const prop = await note(), list = [...uuids].map(u => String(u).toLowerCase()).filter(u => UUID.test(u));
  if (!prop || !list.length) return new Map();
  const rows = await q(`[:find ?u ?vu ?w :where ${amongUuids('?u', list)} [?b :block/uuid ?u] [?b :${prop.ident} ?v] [?v :block/uuid ?vu] [?v :block/title ?w]]`);
  const raw = rows.map(([, , w]) => String(w ?? '')), links = [...new Set(raw.flatMap(G.words.named))];
  const [texts, nameOf] = await Promise.all([linksNamed(raw), links.length ? namesOf(links) : null]);
  const names = new Map(links.map(u => [u, nameOf(u).replace(/\[\[|\]\]/g, '')]));
  return new Map(rows.map(([u, vu], i) => [String(u).toLowerCase(), { uuid: String(vu).toLowerCase(), words: texts[i], raw: raw[i], names }]));
}
// The uuids of the tasks still ticked Now whose status is one of these (finished): finishing a task takes it out of Now.
async function nowFinished(statusIds) {
  const nowProp = [...(await properties()).values()].find(prop => prop.title.trim().toLowerCase() === 'now' && prop.type === 'checkbox');
  const shut = [...new Set(statusIds)].filter(isId);
  if (!nowProp || !shut.length) return [];
  return (await q(`[:find ?u :where [?b :${nowProp.ident} true] [?b :logseq.property/status ?s] ${among('?s', shut)} [?b :block/uuid ?u]]`)).map(([u]) => String(u).toLowerCase());
}
// The tasks whose status is one of these (the finished ones): [[id, status id]], and nothing else of them. For Todo's "2 of 6 done".
async function shutTasks(statusIds) {
  const shut = [...new Set(statusIds)].filter(isId);
  return shut.length ? q(`[:find ?b ?s :where ${among('?s', shut)} [?b :logseq.property/status ?s] ${LIVE}]`) : [];
}
const journal = async day => { const [[uuid] = []] = await q(`[:find ?u :where [?p :block/journal-day ${Number(day)}] [?p :block/uuid ?u] (not [?p :logseq.property/deleted-at])]`); return uuid ? String(uuid) : ''; };

async function byUuids(uuids) {
  const list = uuids.map(u => String(u).toLowerCase()).filter(u => UUID.test(u));
  if (!list.length) return [];
  const ids = new Map((await q(`[:find ?u ?b :where ${amongUuids('?u', list)} [?b :block/uuid ?u]]`)).map(([u, b]) => [String(u).toLowerCase(), b]));
  const nodes = await describe([...ids.values()]);
  return list.map(u => nodes.get(ids.get(u))).filter(Boolean);
}
const schema = () => once('schema', async () => {
  const [all, ranges, many, given] = await Promise.all([properties(),
    q('[:find ?i ?c :where [?p :logseq.property/classes ?c] [?p :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")]]'),
    q('[:find ?i :where [?p :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")] [?p :db/cardinality :db.cardinality/many]]'),
    q('[:find ?t ?i :where [?t :logseq.property.class/properties ?p] [?p :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")]]')]);
  const props = new Map([...all].map(([ident, prop]) => [ident, { ...prop, range: [], many: false }])), byTag = new Map();
  for (const [ident, tag] of ranges) props.get(bare(ident))?.range.push(tag);
  for (const [ident] of many) { const prop = props.get(bare(ident)); if (prop) prop.many = true; }
  for (const [tag, ident] of given) { if (!byTag.has(tag)) byTag.set(tag, []); byTag.get(tag).push(bare(ident)); }
  return { props, byTag };
});
async function typed(uuid) {
  if (!UUID.test(String(uuid || ''))) return null;
  const rows = await q(`[:find ?w :where [?b :block/uuid #uuid "${uuid}"] [?b :block/page _] [?b :block/title ?w]
    (not [?b :logseq.property/created-from-property _]) (not-join [?b] [?b :logseq.property.node/display-type ?kind] [(not= ?kind :quote)])]`);
  return rows.length ? String(rows[0][0]) : null;
}
// The properties a node's tags give it: those of each tag and of every tag above it, each once.
const givenBy = (own, tagIndex, known) => { const idents = new Set(); for (const id of own) for (const up of G.tags.above(id, tagIndex)) for (const ident of known.byTag.get(up) || []) idents.add(ident); return [...idents].map(ident => known.props.get(ident)).filter(Boolean); };
async function writing(uuid) {
  const at = await node(uuid);
  if (!at) return null;
  const [tagIndex, known, mine] = await Promise.all([tags(), schema(), tagsOf(at.id)]);
  const own = mine.filter(id => tagIndex.has(id));
  if (!own.length) return null;
  const props = givenBy(own, tagIndex, known);
  if (!props.length) return null;
  const [held, refs, [[pageId, pageDay] = []]] = await Promise.all([
    q(`[:find ?a ?v :where [${at.id} ?a ?v] [?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")]]`),
    q(`[:find ?r :where [${at.id} :block/refs ?r] [?r :block/title _] (not [?r :db/ident _])]`),
    q(`[:find ?p ?d :where [${at.id} :block/page ?p] [(get-else $ ?p :block/journal-day 0) ?d]]`)]);
  // A node the bullet already holds as a value is no link of its words (Logseq counts a value among a bullet's references): it
  // is never offered to a second property.
  const valued = new Set(held.map(([, v]) => v).filter(isId)), linkedRefs = refs.filter(([r]) => !valued.has(r));
  const about = [...new Set([...linkedRefs.map(([r]) => r), pageId].filter(isId))];
  const tagged = about.length ? await q(`[:find ?n ?t :where ${among('?n', about)} [?n :block/tags ?t]]`) : [];
  const tagsFor = id => tagged.filter(([n, t]) => n === id && tagIndex.has(t)).map(([, t]) => t);
  const dated = new Map();
  if (pageDay) for (const prop of props.filter(one => one.type === 'date' && !held.some(([a]) => bare(a) === one.ident))) {
    const rows = await q(`[:find ?b ?d ?jd :where ${among('?t', own)} [?b :block/tags ?t] [?b :${prop.ident} ?v] [?v :block/journal-day ?d] [?b :block/page ?pg] [?pg :block/journal-day ?jd]]`);
    dated.set(prop.ident, { same: rows.filter(([, d, jd]) => d === jd).length, other: rows.filter(([, d, jd]) => d !== jd).length });
  }
  return { uuid: at.uuid, tags: own, tagIndex, props, held: new Set(held.map(([a]) => bare(a))), linked: linkedRefs.map(([r]) => ({ id: r, tags: tagsFor(r) })).filter(one => one.tags.length),
    page: isId(pageId) ? { id: pageId, tags: tagsFor(pageId), day: Number(pageDay) || 0 } : null, dated };
}

/* What Auto-fill takes to read a bullet (write/formalise.js; its old ways of deciding were taken out in 0.89.0): its words, the properties its tags give it, which already hold a value,
   the set choices, and the nodes a plain name may mean (those of a tag at or under the range of an empty node property).
   Asked afresh. null for a node with no tag of the person's, or no words of its own. Reads only. */
async function formalising(uuid) {
  const at = await node(uuid);
  if (!at) return null;
  const [tagIndex, known, mine, picks, text] = await Promise.all([tags(), schema(), tagsOf(at.id), choices(), typed(uuid)]);
  const own = mine.filter(id => tagIndex.has(id));
  if (!own.length || text == null) return null;
  const props = givenBy(own, tagIndex, known);
  const held = new Set((await q(`[:find ?a :where [${at.id} ?a _] [?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")]]`)).map(([a]) => bare(a)));
  const ranges = new Set(props.filter(p => p.type === 'node' && !held.has(p.ident)).flatMap(p => p.range || []));
  const within = [...tagIndex.keys()].filter(t => [...G.tags.above(t, tagIndex)].some(up => ranges.has(up)));
  const rows = within.length ? await q(`[:find ?n ?t ?w ?pn :where ${among('?t', within)} [?n :block/tags ?t] [?n :block/title ?w] [(get-else $ ?n :block/name "") ?pn] ${live('?n')}]`) : [];
  const names = new Map();
  for (const [n, t, w, pn] of rows) { if (n === at.id) continue; if (!names.has(n)) names.set(n, { id: n, name: String(w), tags: [], isPage: !!pn }); names.get(n).tags.push(t); }
  const [[day] = []] = await q(`[:find ?d :where [${at.id} :block/page ?p] [?p :block/journal-day ?d]]`);
  return { id: at.id, uuid: at.uuid, text, tags: own, tagIndex, props, held, choices: picks, names: [...names.values()], day: Number(day) || 0 };
}
// What many nodes hold under these properties, in one go: id -> { held: ident -> [{ value, name? }], other }.
async function heldMany(ids, props, picks) {
  const list = [...new Set(ids)].filter(isId), out = new Map();
  if (!list.length) return out;
  const raw = await q(`[:find ?b ?a ?v :where ${among('?b', list)} [?b ?a ?v] [?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")]]`);
  const refs = [...new Set(raw.map(([, , v]) => v).filter(v => isId(v) && v < STAMP))];
  const [titles, kept, days] = refs.length ? await Promise.all([q(`[:find ?v ?t :where ${among('?v', refs)} [?v :block/title ?t]]`), q(`[:find ?v ?n :where ${among('?v', refs)} [?v :logseq.property/value ?n]]`), q(`[:find ?v ?d :where ${among('?v', refs)} [?v :block/journal-day ?d]]`)]) : [[], [], []];
  const title = new Map(titles), value = new Map(kept), day = new Map(days), unfit = new Map();
  for (const id of list) { out.set(id, { held: new Map(), other: 0 }); unfit.set(id, new Set()); }
  for (const [b, a, v] of raw) {
    const ident = bare(a), prop = props.find(p => p.ident === ident), ref = isId(v) && v < STAMP;
    if (!prop || !out.has(b)) continue;
    const one = picks.has(ident) ? (ref ? { value: v, name: String(title.get(v) || value.get(v) || '') } : null)
      : prop.type === 'checkbox' ? (typeof v === 'boolean' ? { value: v } : null)
      : prop.type === 'date' ? (day.has(v) ? { value: Number(day.get(v)) } : null)
      : prop.type === 'number' ? (typeof value.get(v) === 'number' ? { value: value.get(v) } : null)
      : prop.type === 'node' ? (ref ? { value: v, name: W.firstLine(String(title.get(v) ?? '')).line } : null)
      : prop.type === 'default' ? (ref && title.has(v) ? { value: String(title.get(v)) } : typeof v === 'string' ? { value: v } : null) : null;
    const held = out.get(b).held;
    if (one) (held.get(ident) || held.set(ident, []).get(ident)).push(one);
    else unfit.get(b).add(ident);
  }
  for (const [b, one] of out) one.other = [...unfit.get(b)].filter(ident => !one.held.has(ident)).length;
  return out;
}
// The words of many nodes as they read (a link by its name): id -> words.
async function wordsOf(ids) {
  const list = [...new Set(ids)].filter(isId);
  if (!list.length) return new Map();
  const rows = await q(`[:find ?b ?t :where ${among('?b', list)} [?b :block/title ?t]]`), plain = await plainNamed(rows.map(([, t]) => W.firstLine(String(t)).line));
  return new Map(rows.map(([b], i) => [b, plain[i]]));
}
/* What Auto-fill learns a bullet's tag from (core/tagweights.js; the owner, 16 December 2026, "yes build it"): the newest `most`
   bullets holding one of the person's tags, as the comparison of ways read them on the owner's notes in 0.83.0: text, its words
   as they read (a link by its name), its own tags taken out (a tag written in the words would tell its own answer); tags, its
   tags of the person's. sign says which bullets hold which tags, so the words are read again only where that changed: where it
   is still `was`, notes is null. Reads only. */
async function tagLessons(most = 3000, was = '') {
  const tagIndex = await tags(), mine = [...tagIndex.keys()];
  if (!mine.length) return { sign: '', notes: [] };
  const rows = await q(`[:find ?b ?t ?c :where ${among('?t', mine)} [?b :block/tags ?t] [?b :block/page _] (not [?b :block/name _]) (not [?b :logseq.property/created-from-property _]) [(get-else $ ?b :block/created-at 0) ?c] ${LIVE}]`);
  const tagsBy = new Map(), made = new Map();
  for (const [b, t, c] of rows) { (tagsBy.get(b) || tagsBy.set(b, []).get(b)).push(t); made.set(b, Number(c) || 0); }
  const ids = [...made.keys()].sort((x, y) => made.get(y) - made.get(x) || x - y).slice(0, most);
  let h = 0;
  for (const b of ids) for (const t of tagsBy.get(b).sort((x, y) => x - y)) h = (Math.imul(h, 31) + Math.imul(b, 7) + t) | 0;
  const sign = `${ids.length}.${h >>> 0}`;
  if (sign === was) return { sign, notes: null };
  const own = new Map([...tagIndex.values()].map(t => [String(t.uuid).toLowerCase(), t.id])), notes = [];
  for (let i = 0; i < ids.length; i += 400) {
    const part = ids.slice(i, i + 400), titles = new Map(await q(`[:find ?b ?w :where ${among('?b', part)} [?b :block/title ?w]]`));
    const raw = part.map(b => { const mineHere = new Set(tagsBy.get(b)); return String(titles.get(b) ?? '').replace(/#?\[\[([0-9a-f-]{36})\]\]/gi, (m, u) => mineHere.has(own.get(u.toLowerCase())) ? ' ' : m); });
    const named = await plainNamed(raw);
    part.forEach((b, j) => { const text = String(named[j] || '').replace(/\s+/g, ' ').trim(); if (text) notes.push({ text, tags: tagsBy.get(b).filter(t => tagIndex.has(t)) }); });
  }
  return { sign, notes };
}
/* The newest `most` tagged bullets (or only the one named) with what stands around each, for what their empty properties may hold
   (core/around.js says what each field is). Links are read from the words: Logseq counts a value held among a bullet's
   references. Read as the replay of 0.96.0 read them on the owner's notes. Reads only. */
async function around(most = 3000, only = '') {
  const tagIndex = await tags(), mine = [...tagIndex.keys()];
  if (!mine.length) return { notes: [], names: {} };
  if (only && !UUID.test(only)) return { notes: [], names: {} };
  const rows = await q(`[:find ?b ?t ?c :where ${only ? `[?b :block/uuid #uuid "${only}"]` : ''} ${among('?t', mine)} [?b :block/tags ?t] [?b :block/page _] (not [?b :block/name _]) (not [?b :logseq.property/created-from-property _]) [(get-else $ ?b :block/created-at 0) ?c] ${LIVE}]`);
  const tagsBy = new Map(), made = new Map(), count = new Map();
  for (const [b, t, c] of rows) { (tagsBy.get(b) || tagsBy.set(b, []).get(b)).push(t); made.set(b, Number(c) || 0); }
  for (const [t] of await tagPairs()) count.set(t, (count.get(t) || 0) + 1);
  const ids = [...made.keys()].sort((x, y) => made.get(y) - made.get(x) || x - y).slice(0, most);
  const pieces = async (list, ask) => { const out = []; for (let i = 0; i < list.length; i += 400) out.push(...await ask(list.slice(i, i + 400))); return out; };
  const [known, picks] = await Promise.all([schema(), choices()]);
  const place = new Map((await pieces(ids, part => q(`[:find ?b ?up ?pg ?d :where ${among('?b', part)} [?b :block/parent ?up] [?b :block/page ?pg] [(get-else $ ?pg :block/journal-day 0) ?d]]`))).map(([b, up, page, day]) => [b, { up, page, day: Number(day) || 0 }]));
  const ups = [...new Set([...place.values()].map(one => one.up))], beside = new Map();
  for (const [s, up, c] of await pieces(ups, part => q(`[:find ?s ?up ?c :where ${among('?up', part)} [?s :block/parent ?up] (not [?s :block/name _]) (not [?s :logseq.property/created-from-property _]) [(get-else $ ?s :block/created-at 0) ?c]]`))) (beside.get(up) || beside.set(up, []).get(up)).push({ id: s, made: Number(c) || 0 });
  const all = [...new Set([...ids, ...ups, ...[...beside.values()].flat().map(s => s.id)])], holds = new Map(), words = new Map(), pages = new Set([...place.values()].map(one => one.page));
  const raws = await pieces(all, part => q(`[:find ?b ?a ?v :where ${among('?b', part)} [?b ?a ?v] [?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")]]`));
  const told = new Map((await pieces([...new Set(raws.map(([, , v]) => v).filter(v => isId(v) && v < STAMP))], part => q(`[:find ?v ?t ?n ?d ?i :where ${among('?v', part)} (or [?v :block/uuid _] [?v :db/ident _]) [(get-else $ ?v :block/title "") ?t] [(get-else $ ?v :logseq.property/value "") ?n] [(get-else $ ?v :block/journal-day 0) ?d] [(get-else $ ?v :db/ident :none) ?i]]`))).map(([v, t, n, d, i]) => [v, { title: String(t), value: n, day: Number(d) || 0, none: bare(i) === 'logseq.property/empty-placeholder' }]));
  for (const [b, w] of await pieces([...new Set([...ids, ...ups])], part => q(`[:find ?b ?w :where ${among('?b', part)} [?b :block/title ?w]]`))) words.set(b, String(w ?? ''));
  const target = new Map((await pieces([...new Set([...words.values()].flatMap(W.linked))], part => q(`[:find ?u ?n ?d :where ${amongUuids('?u', part)} [?n :block/uuid ?u] [(get-else $ ?n :block/journal-day 0) ?d]]`))).map(([u, n, d]) => [String(u).toLowerCase(), { id: n, day: Number(d) || 0 }]));
  const kindOf = ident => picks.has(ident) ? 'choice' : { node: 'node', number: 'number', date: 'date', datetime: 'date', checkbox: 'yes/no' }[known.props.get(ident)?.type] || 'text';
  for (const [b, a, v] of raws) {
    const ident = bare(a), kind = kindOf(ident), one = isId(v) && v < STAMP ? told.get(v) : null, day = kind !== 'date' ? 0 : one ? one.day : typeof v === 'number' && v >= STAMP ? dayOfTime(v) : 0;
    if (!known.props.has(ident) || one?.none || one === undefined) continue;
    const name = String(one ? (one.title || one.value) : v).trim();
    if (kind === 'date' ? !day : !name) continue;   // a text property that holds no words is an empty one (the owner, 7 December 2026)
    const held = holds.get(b) || holds.set(b, new Map()).get(b);
    (held.get(ident) || held.set(ident, []).get(ident)).push({ key: kind === 'date' ? `d${day}` : (kind === 'node' || kind === 'choice') && one ? `#${v}` : `${kind}:${G.around.clean(name) || name}`, name, day });
  }
  const valuesOf = (b, ident) => holds.get(b)?.get(ident) || [];
  const linkedIds = [...new Set([...target.values()].map(n => n.id))], tagsOn = new Map();
  for (const [n, t] of await pieces(linkedIds, part => q(`[:find ?n ?t :where ${among('?n', part)} [?n :block/tags ?t]]`))) (tagsOn.get(n) || tagsOn.set(n, []).get(n)).push(t);
  const within = (n, range) => (tagsOn.get(n) || []).some(t => range.includes(t) || tagIndex.has(t) && [...G.tags.above(t, tagIndex)].some(up => range.includes(up)));
  const linksFor = (b, ident) => { const kind = kindOf(ident), range = known.props.get(ident)?.range || [], own = new Set(tagsBy.get(b)), list = W.linked(words.get(b) || '').map(u => target.get(u)).filter(n => n && !own.has(n.id));
    return [...new Set(kind === 'date' ? list.filter(n => n.day).map(n => `d${n.day}`) : kind === 'node' ? list.filter(n => !n.day && (!range.length || within(n.id, range))).map(n => `#${n.id}`) : [])]; };
  const unlinked = b => (words.get(b) || '').replace(/\[([^\]\n]+)\]\(\[\[[0-9a-f-]{36}\]\]\)/gi, '$1').replace(/#?\[\[[0-9a-f-]{36}\]\]/gi, ' ');
  const here = ids.filter(b => place.has(b)), asked = new Set();
  const uuids = new Map((await pieces(here, part => q(`[:find ?b ?u :where ${among('?b', part)} [?b :block/uuid ?u]]`))).map(([b, u]) => [b, String(u).toLowerCase()]));
  const notes = here.map(b => {
    const own = tagsBy.get(b).filter(t => tagIndex.has(t)).sort((x, y) => count.get(y) - count.get(x) || x - y), given = givenBy(own, tagIndex, known).map(p => p.ident), at = place.get(b), bullet = !pages.has(at.up);
    for (const ident of given) asked.add(ident);
    const each = read => Object.fromEntries(given.map(ident => [ident, read(ident)]));
    // each property is counted under the bullet's tag that gives it (of two, the one more bullets have)
    const gives = new Map(own.map(t => [t, new Set(givenBy([t], tagIndex, known).map(p => p.ident))]));
    const before = (beside.get(at.up) || []).filter(s => s.id !== b && (s.made < made.get(b) || s.made === made.get(b) && s.id < b)).sort((x, y) => y.made - x.made || y.id - x.id);
    return { uuid: uuids.get(b), words: unlinked(b),
      links: each(ident => linksFor(b, ident)), up: each(ident => valuesOf(at.up, ident).map(v => v.key)), upLinks: each(ident => bullet ? linksFor(at.up, ident) : []), sides: each(ident => before.flatMap(s => valuesOf(s.id, ident).map(v => v.key))),
      day: at.day, made: dayOfTime(made.get(b)), at: made.get(b), held: each(ident => valuesOf(b, ident)), kinds: each(kindOf), under: each(ident => own.find(t => gives.get(t).has(ident))), given };
  });
  // The pages a property may hold, those of the kinds it takes, each with when it was made.
  const names = {};
  for (const ident of asked) {
    const range = known.props.get(ident)?.range || [];
    if (kindOf(ident) !== 'node' || !range.length) continue;
    names[ident] = await once(`pages for ${ident}`, async () => {
      const kinds = [...tagIndex.keys()].filter(t => [...G.tags.above(t, tagIndex)].some(up => range.includes(up)));
      if (!kinds.length) return [];
      const rows = await q(`[:find ?n ?w ?c :where ${among('?t', kinds)} [?n :block/tags ?t] [?n :block/title ?w] [(get-else $ ?n :block/created-at 0) ?c] ${live('?n')}]`);
      return rows.map(([n, w, c]) => ({ key: `#${n}`, name: W.firstLine(String(w)).line, made: Number(c) || 0 }));
    });
  }
  return { notes, names };
}
/* The tagged bullets used to suggest properties in Ontology. */
function tagNotes() {
  return once('tag notes', async () => {
    const mine = [...(await tags()).keys()];
    if (!mine.length) return [];
    const rows = await q(`[:find ?b ?t ?c :where ${among('?t', mine)} [?b :block/tags ?t] [(get-else $ ?b :block/created-at 0) ?c] (not [?b :block/name _]) ${LIVE}]`);
    const tagsBy = new Map(), byTag = new Map();
    for (const [b, t, c] of rows) { (tagsBy.get(b) || tagsBy.set(b, []).get(b)).push(t); (byTag.get(t) || byTag.set(t, []).get(t)).push([b, c]); }
    const ids = [...new Set([...byTag.values()].flatMap(list => list.sort((x, y) => y[1] - x[1]).map(([b]) => b)))];
    const words = await wordsOf(ids);
    return ids.filter(b => String(words.get(b) || '').trim()).map(b => ({ id: b, text: words.get(b), tags: tagsBy.get(b) || [] }));
  });
}

/* What stands empty on each of many nodes, read in one go for the bullets on the screen (the count at the right end of a bullet's
   line, node/empty.js): uuid -> { given: [prop], own: [{ builtin, title }] }.
     given  the properties its tags give it (their own and those of the tags above them) that it holds nothing in, by name;
            one set to be hidden altogether is left out
     own    a task's Priority, Scheduled and Deadline, whichever it has not set (a task is a node with a status or the Task tag) */
async function emptiesOf(uuids) {
  const list = [...new Set((uuids || []).map(u => String(u).toLowerCase()))].filter(u => UUID.test(u)), out = new Map();
  if (!list.length) return out;
  const [tagIndex, known, nodes, rate] = await Promise.all([tags(), schema(), q(`[:find ?u ?b :where ${amongUuids('?u', list)} [?b :block/uuid ?u]]`), usage().catch(() => null)]);
  const ids = nodes.map(([, b]) => b).filter(isId);
  if (!ids.length) return out;
  const these = among('?b', ids), BUILT = ['priority', 'scheduled', 'deadline'];
  const [tagged, held, status, tasks, built] = await Promise.all([
    q(`[:find ?b ?t :where ${these} [?b :block/tags ?t]]`),
    q(`[:find ?b ?a :where ${these} [?b ?a _] [?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")]]`),
    q(`[:find ?b :where ${these} [?b :logseq.property/status _]]`).catch(() => []),
    q(`[:find ?b :where ${these} [?b :block/tags ?x] [?x :db/ident :logseq.class/Task]]`).catch(() => []),
    q(`[:find ?b ?a :where ${these} [?b ?a _] [(contains? #{:logseq.property/priority :logseq.property/scheduled :logseq.property/deadline} ?a)]]`).catch(() => [])]);
  const group = rows => { const by = new Map(); for (const [b, v] of rows) { if (!by.has(b)) by.set(b, []); by.get(b).push(v); } return by; };
  const tagsBy = group(tagged), heldBy = group(held), builtBy = group(built), task = new Set([...status, ...tasks].map(([b]) => b));
  const hidden = [...known.props.values()].filter(prop => prop.hidden).map(prop => prop.title);   // by name: a row on the screen is known by its name
  for (const [u, b] of nodes) {
    const has = new Set((heldBy.get(b) || []).map(bare)), idents = new Map();   // ident -> the node's own tags that give it
    for (const id of (tagsBy.get(b) || []).filter(one => tagIndex.has(one))) for (const up of G.tags.above(id, tagIndex)) for (const ident of known.byTag.get(up) || []) if (!has.has(ident)) (idents.get(ident) || idents.set(ident, new Set()).get(ident)).add(id);
    // seldom filled on every tag of the node's that gives it: not counted, listed apart (core/tags.js seldom)
    const rare = ident => !!rate && [...idents.get(ident)].every(id => G.tags.seldom(rate(id, ident)));
    const all = [...idents.keys()].map(ident => known.props.get(ident)).filter(prop => prop && !prop.hidden).sort((x, y) => x.title.localeCompare(y.title));
    const given = all.filter(prop => !rare(prop.ident)), seldom = all.filter(prop => rare(prop.ident));
    const set = new Set((builtBy.get(b) || []).map(a => bare(a).replace(/^logseq\.property\//, '')));
    const own = task.has(b) ? BUILT.filter(key => !set.has(key)).map(key => ({ builtin: key, title: key[0].toUpperCase() + key.slice(1) })) : [];
    out.set(String(u).toLowerCase(), { given, own, hidden, seldom });
  }
  return out;
}

/* The properties the tags of a node give it (the owner, 29 November 2026: the property list opened with P should start with the
   properties of the node's tag): its own tags' first, then those of the tags above them, each once, in the order a tag lists
   them: [{ ident, title, tag }]. Nothing for a node with no tag. */
async function tagProps(uuid) {
  const at = await node(uuid);
  if (!at) return [];
  const [tagIndex, known, mine] = await Promise.all([tags(), schema(), tagsOf(at.id)]);
  const out = [], seen = new Set();
  for (const id of mine.filter(one => tagIndex.has(one))) for (const up of G.tags.above(id, tagIndex)) for (const ident of known.byTag.get(up) || []) {
    const prop = known.props.get(ident);
    if (!prop || seen.has(ident)) continue;
    seen.add(ident); out.push({ ident, title: prop.title, tag: tagIndex.get(up)?.title || '' });
  }
  return out;
}
// The choices of a task's priority, in Logseq's order (Low, Medium, High, Urgent).
const priorities = () => once('priorities', async () => (await q('[:find ?t ?o :where [?p :db/ident :logseq.property/priority] [?v :block/closed-value-property ?p] [?v :block/title ?t] [(get-else $ ?v :block/order "") ?o]]')).sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)).map(([t]) => String(t)));

// The page of a name, as Logseq keeps names (small letters); one in the Recycle is answered too, and said to be gone.
async function pageNamed(name) {
  const low = String(name || '').trim().toLowerCase();
  if (!low) return null;
  const [found, gone] = await Promise.all([q(`[:find ?u :where [?b :block/name ${JSON.stringify(low)}] [?b :block/uuid ?u]]`), q(`[:find ?u :where [?b :block/name ${JSON.stringify(low)}] [?b :logseq.property/deleted-at] [?b :block/uuid ?u]]`)]);
  if (!found.length) return null;
  const lost = new Set(gone.map(([u]) => String(u))), live = found.map(([u]) => String(u)).find(u => !lost.has(u));
  return live ? { uuid: live.toLowerCase(), gone: false } : { uuid: String(found[0][0]).toLowerCase(), gone: true };
}
/* A node's bullets as an outline, in the order they stand: [{ id, uuid, depth, words, raw }]. words are as a person reads them: a
   link as [[the node's name]]. Written back as they are, Logseq would look each name up again (a name that is a bullet's words
   became a new page, tried in Logseq 2.0.2, 27 November 2026): raw is the words as Logseq keeps them, each link by its id, and
   asKept, below, makes words a person changed ready to be written back. A page's bullets come from getPageBlocksTree, whose
   words name a link to a page but leave a link to a bullet as its id (Logseq 2.0.2, 28 November 2026): those are named here, as
   asKept names them, so the two read the same. */
async function outline(uuid, isPage) {
  const lines = await bullets(uuid, isPage), words = await linksNamed(lines.map(line => line.words));
  lines.forEach((line, i) => { line.words = words[i]; });
  return lines;
}
async function bullets(uuid, isPage) {
  if (!UUID.test(String(uuid || ''))) return [];
  let top = [];
  try { top = isPage ? await logseq.Editor.getPageBlocksTree(uuid) : (await logseq.Editor.getBlock(uuid, { includeChildren: true }))?.children; } catch (error) { top = []; }
  const out = [], inOrder = (a, b) => (String(a.order || '') < String(b.order || '') ? -1 : String(a.order || '') > String(b.order || '') ? 1 : 0);
  const walk = (blocks, depth) => { for (const block of (Array.isArray(blocks) ? blocks : []).filter(one => one && one.uuid && isId(one.id)).sort(inOrder)) { out.push({ id: block.id, uuid: String(block.uuid).toLowerCase(), depth, words: String(block.fullTitle ?? block.title ?? ''), raw: String(block.title ?? '') }); walk(block.children, depth + 1); } };
  walk(top, 0);
  if (!out.length) return out;
  // The words a property holds are a block of their own to Logseq, kept under the node: they are a value, not a bullet.
  const values = new Set((await q(`[:find ?b :where ${among('?b', out.map(line => line.id))} [?b :logseq.property/created-from-property _]]`)).map(([b]) => b));
  if (!values.size) return out;
  const kept = [];
  for (let i = 0; i < out.length; i++) {
    if (!values.has(out[i].id)) { kept.push(out[i]); continue; }
    const depth = out[i].depth;
    while (i + 1 < out.length && out[i + 1].depth > depth) i++;
  }
  return kept;
}
const NAMED = /\[\[([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\]\]/gi;
// Each linked node's name as Logseq writes it out: its words, the links inside them written out in turn. Answers uuid -> name.
async function namesOf(uuids) {
  const title = new Map();
  for (let ask = [...new Set(uuids)], depth = 0; ask.length && depth < 5; depth++) {
    for (const [u, t] of await q(`[:find ?u ?t :where ${amongUuids('?u', ask)} [?n :block/uuid ?u] [?n :block/title ?t]]`)) title.set(String(u).toLowerCase(), String(t ?? ''));
    ask = [...new Set([...title.values()].flatMap(t => [...t.matchAll(NAMED)].map(m => m[1].toLowerCase())))].filter(u => !title.has(u));
  }
  const nameOf = (u, depth = 0) => (title.get(u) ?? '').replace(NAMED, (all, inner) => (depth < 5 && title.has(inner.toLowerCase()) ? `[[${nameOf(inner.toLowerCase(), depth + 1)}]]` : all));
  return nameOf;
}
/* Words kept by Logseq, each link to a node ([[uuid]], #[[uuid]]) written as [[its name]], as a person reads it: the name is the
   node's own words with the links inside them written out the same way. The one reading of a link by its name where words are
   kept by id (Logseq 2.0.2 leaves a link to a bullet as its id in getPageBlocksTree's words and in a value's words): read.outline
   and read.values read through it, and asKept writes the same names back by id. Answers the texts in their order. */
async function linksNamed(texts) {
  const list = texts.map(text => String(text ?? '')), ids = [...new Set(list.flatMap(text => [...text.matchAll(NAMED)].map(m => m[1].toLowerCase())))];
  if (!ids.length) return list;
  const nameOf = await namesOf(ids);
  return list.map(text => text.replace(NAMED, (all, inner) => { const name = nameOf(inner.toLowerCase()); return name ? `[[${name}]]` : all; }));
}
// The same words as one plain line: a link's brackets taken away, from the inside out, a tag left as #Name.
const unbracketed = text => { let out = String(text ?? ''), was; do { was = out; out = out.replace(/#\[\[([^\[\]]+)\]\]/g, '#$1').replace(/\[\[([^\[\]]+)\]\]/g, '$1'); } while (out !== was); return out; };
/* A value's words as plain words, each link read by its name through linksNamed (F230, F255): a link with words of its own,
   [words]([[uuid]]), by those words; marks (bold, struck…) taken off as core/words.js plain does. read.values and read.held. */
const plainNamed = async texts => (await linksNamed(texts.map(text => String(text ?? '').replace(/\[([^\]\n]+)\]\(\[\[[0-9a-f-]{36}\]\]\)/gi, '$1')))).map(text => W.plain(unbracketed(text), new Map()));
async function asKept(uuid, words) {
  const text = String(words ?? '');
  if (!UUID.test(String(uuid || ''))) return text;
  const [[kept] = []] = await q(`[:find ?t :where [?b :block/uuid #uuid "${uuid}"] [?b :block/title ?t]]`);
  const held = [...String(kept ?? '').matchAll(NAMED)].map(m => m[1].toLowerCase());   // the bullet's links, in the order they stand
  if (!held.length) return text;
  const nameOf = await namesOf(held);
  // The same name may stand for two nodes: the first time it is met it is the first of them, the second time the second.
  const byName = new Map();
  for (const u of held) { const name = nameOf(u); if (name) { if (!byName.has(name)) byName.set(name, []); byName.get(name).push(u); } }
  let out = text;
  for (const [name, ids] of [...byName].sort((a, z) => z[0].length - a[0].length)) {
    let met = 0;
    const next = () => ids[Math.min(met++, ids.length - 1)];
    out = out.split(`[[${name}]]`).reduce((done, piece, i) => (i ? `${done}[[${next()}]]${piece}` : piece), '');
    // A tag of one word is read as #Name, with no brackets round it.
    if (/^[^\s#\[\]]+$/.test(name)) out = out.replace(new RegExp(`#${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![^\\s.,;:!?)\\]])`, 'g'), () => `#[[${next()}]]`);
  }
  return out;
}
// The set choices of the person's properties, in the order Logseq lists them: ident -> [{ raw, text }], raw the choice's id.
async function choices() {
  const rows = await q('[:find ?i ?v ?t ?o :where [?v :block/closed-value-property ?p] [?p :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")] [(get-else $ ?v :block/title "") ?t] [(get-else $ ?v :block/order "") ?o]]');
  const numbers = new Map(rows.length ? await q(`[:find ?v ?n :where ${among('?v', rows.map(([, v]) => v))} [?v :logseq.property/value ?n]]`) : []), out = new Map();
  for (const [ident, v, title, order] of [...rows].sort((a, b) => (String(a[3]) < String(b[3]) ? -1 : String(a[3]) > String(b[3]) ? 1 : a[1] - b[1]))) {
    const key = bare(ident);
    if (!out.has(key)) out.set(key, []);
    out.get(key).push({ raw: v, text: String(title) || String(numbers.get(v) ?? '') });
  }
  return out;
}

async function recent(n = 8) {
  let uuids = [];
  try { const got = await logseq.App.getCurrentGraphRecent?.(); if (Array.isArray(got)) uuids = got.map(one => String(one?.uuid || one?.['block/uuid'] || one || '').toLowerCase()).filter(uuid => UUID.test(uuid)); } catch (error) { uuids = []; }
  if (uuids.length) return byUuids([...new Set(uuids)].slice(0, n));
  // Logseq keeps no list yet (a graph just opened): the pages changed last stand in for it.
  const rows = await q(`[:find ?b ?u ?at :where [?b :block/name _] [?b :block/uuid ?u] [?b :block/updated-at ?at] (not [?b :block/journal-day _]) (not [?b :logseq.property/built-in? true]) (not [?b :block/tags :logseq.class/Property]) (not [?b :block/tags :logseq.class/Tag]) ${LIVE}]`);
  return byUuids(rows.sort((a, b) => Number(b[2]) - Number(a[2])).slice(0, n).map(([, uuid]) => String(uuid).toLowerCase()));
}
/* What each page in one of Logseq's own lists is. Logseq hands a page's tags as whole tags (Recent) or as their ids with the
   tags themselves among its refs (Favorites); either way a property's page carries logseq.class/Property, a tag's
   logseq.class/Tag. */
const kindsOf = list => (Array.isArray(list) ? list : []).map(one => {
  const refs = new Map((Array.isArray(one?.refs) ? one.refs : []).map(ref => [ref?.id, ref?.ident]));
  const of = (Array.isArray(one?.tags) ? one.tags : []).map(tag => bare(typeof tag === 'object' ? tag?.ident : refs.get(tag) || ''));
  return { title: String(one?.title || one?.originalName || one?.name || ''), kind: of.includes('logseq.class/Property') ? 'property' : of.includes('logseq.class/Tag') ? 'tag' : 'page' };
});
const recentKinds = async () => kindsOf(await Promise.resolve(logseq.App.getCurrentGraphRecent?.()).catch(() => null));
const favoriteKinds = async () => kindsOf(await Promise.resolve(logseq.App.getCurrentGraphFavorites?.()).catch(() => null));
/* The bullets that hold one of the person's tags, by their words: a thing given a kind where it was written, not on a page of
   its own ("Names become links" links those too). [{ uuid, title }] */
const bulletNames = () => once('bulletNames', async () => { const mine = [...(await tags()).keys()]; return mine.length ? (await q(`[:find ?u ?title :where ${among('?t', mine)} [?b :block/tags ?t] [?b :block/uuid ?u] [?b :block/title ?title] (not [?b :block/name _]) ${LIVE}]`)).map(([uuid, title]) => ({ uuid: String(uuid), title: String(title) })) : []; });
const pageNames = () => once('pageNames', async () => (await q(`[:find ?b ?u ?title :where [?b :block/name _] [?b :block/uuid ?u] [?b :block/title ?title] (not [?b :block/journal-day _]) (not [?b :logseq.property/built-in? true]) ${LIVE}]`))
  .map(([id, uuid, title]) => ({ id, uuid: String(uuid).toLowerCase(), title: String(title) })).filter(page => page.title));

async function chosen({ uuid, page, blockFirst } = {}) {
  if (typeof uuid === 'string' && UUID.test(uuid)) return { blocks: [uuid] };
  const picked = await Promise.resolve(logseq.Editor.getSelectedBlocks()).catch(() => null);
  if (picked?.length) return { blocks: picked.map(block => block.uuid) };
  if (blockFirst) { const at = await Promise.resolve(logseq.Editor.getCurrentBlock()).catch(() => null); if (at?.uuid) return { blocks: [at.uuid] }; }
  return { page: page || '' };
}
/* An export's facts. The bullets come as Logseq's own trees; what each holds is read in one question for them all, what those
   point at in another, the names in a third. */
const SLICE = 300;
const slices = list => Array.from({ length: Math.ceil(list.length / SLICE) }, (_, i) => list.slice(i * SLICE, (i + 1) * SLICE));
async function attributes(uuids) {
  const out = new Map();
  for (const some of slices(uuids)) for (const [u, a, v] of await q(`[:find ?u ?a ?v :where ${amongUuids('?u', some)} [?b :block/uuid ?u] [?b ?a ?v]]`)) {
    // Logseq's API hands its own :block/… names back bare ("title", "tags"): they are given their namespace again.
    const key = String(u).toLowerCase(), said = bare(a), name = said.includes('/') ? said : `block/${said}`;
    if (!out.has(key)) out.set(key, new Map());
    const held = out.get(key);
    if (!held.has(name)) held.set(name, []);
    held.get(name).push(v);
  }
  return out;
}
const refId = v => isId(v) && v < STAMP ? v : v && typeof v === 'object' && isId(v.id ?? v['db/id']) ? (v.id ?? v['db/id']) : 0;
async function things(ids, known) {
  for (const some of slices([...new Set(ids)].filter(id => id && !known.has(id)))) {
    const these = among('?e', some);
    const [titled, ...rest] = await Promise.all([q(`[:find ?e ?u ?t :where ${these} [?e :block/uuid ?u] [(get-else $ ?e :block/title "") ?t]]`),
      ...[':db/ident', ':block/journal-day', ':logseq.property/value', ':logseq.property.asset/type', ':block/name'].map(attr => q(`[:find ?e ?v :where ${these} [?e ${attr} ?v]]`))]);
    const [ident, day, value, asset, name] = rest.map(rows => new Map(rows));
    for (const [id, uuid, title] of titled) known.set(id, { uuid: String(uuid).toLowerCase(), title: String(title ?? ''), ident: bare(ident.get(id) || ''), day: Number(day.get(id)) || 0,
      value: value.has(id) && typeof value.get(id) !== 'object' ? value.get(id) : null, asset: bare(asset.get(id) || ''), isPage: name.has(id) });
    for (const id of some) if (!known.has(id)) known.set(id, null);
  }
}
const REFS = ['block/tags', 'block/alias', 'block/link', 'logseq.property/status', 'logseq.property/priority', 'logseq.property/deadline', 'logseq.property/scheduled',
  'logseq.property/query', 'logseq.property/asset', 'logseq.property.pdf/hl-image', 'logseq.property/order-list-type'];
async function sheetFacts(uuids, read) {
  const held = await attributes(uuids), ids = [];
  const { props } = await schema();
  for (const attrs of held.values()) for (const [name, values] of attrs) {
    if (REFS.includes(name) || (props.has(name) && !['checkbox', 'datetime'].includes(props.get(name).type))) for (const v of values) if (refId(v)) ids.push(refId(v));
  }
  await things(ids, read.things);
  return held;
}
// What a bullet holds under the person's own properties, and the other names of a page: dates first, then by name.
function sheetProperties(attrs, props, known) {
  const out = [];
  for (const [name, values] of attrs) {
    const prop = name === 'block/alias' ? { title: 'Alias', type: 'node' } : props.get(name);
    if (!prop) continue;
    const said = values.map(v => {
      if (typeof v === 'boolean') return { text: v ? 'Yes' : 'No' };
      if (prop.type === 'datetime' && typeof v === 'number') return { time: v };
      const thing = known.get(refId(v));
      if (thing?.day) return { day: thing.day, text: thing.title };
      const text = thing ? String(thing.value ?? thing.title) : typeof v === 'object' ? '' : String(v);
      return text ? { text, ...(prop.type === 'url' ? { url: text } : {}) } : null;
    }).filter(Boolean);
    if (said.length) out.push({ ident: name, name: prop.title, type: prop.type, values: said, ...(prop.hidden ? { hidden: true } : {}) });
  }
  const dated = p => p.type === 'date' || p.type === 'datetime';
  return out.sort((a, b) => (dated(b) - dated(a)) || a.name.localeCompare(b.name));
}
function factsOf(uuid, attrs = new Map(), props, known) {
  const all = name => attrs.get(name) || [], first = name => all(name)[0], thing = name => known.get(refId(first(name)));
  const tags = all('block/tags').map(v => known.get(refId(v))).filter(Boolean), is = ident => tags.some(tag => tag.ident === ident);
  const text = name => { const one = thing(name); return String(one ? one.value ?? one.title : first(name) ?? ''); };
  const when = name => { const v = first(name); if (typeof v === 'number' && v >= STAMP) return { time: v }; const day = known.get(refId(v))?.day; return day ? { day } : null; };
  const status = thing('logseq.property/status'), area = thing('logseq.property.pdf/hl-image'), page = Number(first('logseq.property.pdf/hl-page'));
  const task = is('logseq.class/Task') || status ? { status: (status?.ident || '').replace(/^logseq\.property\/status\./, ''), priority: String(thing('logseq.property/priority')?.title || ''),
    deadline: when('logseq.property/deadline'), scheduled: when('logseq.property/scheduled') } : null;
  return { uuid, words: String(first('block/title') ?? ''), heading: first('logseq.property/heading'), display: bare(first('logseq.property.node/display-type')), lang: String(first('logseq.property.code/lang') ?? ''),
    numbered: first('logseq.property/order-list-type') != null && text('logseq.property/order-list-type') === 'number',
    tags: tags.filter(tag => !tag.ident.startsWith('logseq.class/')).map(tag => tag.title), task, properties: sheetProperties(attrs, props, known),
    template: is('logseq.class/Template'), value: first('logseq.property/created-from-property') != null,
    asset: bare(first('logseq.property.asset/type')), width: first('logseq.property.asset/width'),
    highlight: page ? { page, pdf: String(thing('logseq.property/asset')?.title || 'PDF'), area: area?.asset ? `assets/${area.uuid}.${area.asset}` : '' } : null,
    query: first('logseq.property/query') == null ? null : text('logseq.property/query'), embed: first('block/link') != null, link: refId(first('block/link')) };
}
const pageTree = uuid => Promise.resolve(logseq.Editor.getPageBlocksTree(uuid)).then(tree => tree || []).catch(() => []);
const blockTree = uuid => Promise.resolve(logseq.Editor.getBlock(uuid, { includeChildren: true })).catch(() => null);
const childrenOf = block => (Array.isArray(block?.children) ? block.children : []).filter(one => one && one.uuid).sort((a, b) => (String(a.order || '') < String(b.order || '') ? -1 : String(a.order || '') > String(b.order || '') ? 1 : 0));
const uuidsIn = (trees, out = []) => { for (const block of trees) if (block?.uuid) { out.push(String(block.uuid).toLowerCase()); uuidsIn(childrenOf(block), out); } return out; };
async function sheetNodes(trees, read, seen, depth) {
  const uuids = uuidsIn(trees);
  if (!uuids.length) return [];
  const [held, { props }] = await Promise.all([sheetFacts(uuids, read), schema()]);
  const make = async block => {
    const uuid = String(block.uuid).toLowerCase(), facts = factsOf(uuid, held.get(uuid), props, read.things), n = G.export.node(facts);
    read.words.push(n.words, ...n.properties.flatMap(p => p.values.map(v => v.text || '')));
    if (n.kind === 'embed') {
      const to = read.things.get(facts.link);
      if (to && !seen.has(to.uuid) && depth < 6) {
        const inside = to.isPage ? await pageTree(to.uuid) : [await blockTree(to.uuid)].filter(Boolean);
        n.children = await sheetNodes(inside, read, new Set([...seen, to.uuid]), depth + 1);
      }
      return n;
    }
    if (n.kind === 'query' && depth <= 2) {
      const on = await read.shown(uuid);
      n.query.columns = on?.columns || null;
      n.query.rows = await sheetNodes(await queryRows(n.query.text, uuid, on?.order), read, seen, depth + 1);
    }
    for (const child of childrenOf(block)) n.children.push(await make(child));
    // An area highlight's picture is kept as a bullet under the highlight: it is the quotation, not a picture of its own.
    if (n.kind === 'highlight' && n.highlight.area) n.children = n.children.filter(child => child.image?.file !== n.highlight.area);
    return n;
  };
  const out = [];
  for (const block of trees) if (block?.uuid) out.push(await make(block));
  return out;
}
// A query's rows, as Logseq's own query answers them (the query's bullet left out), in the order shown on screen where it is.
async function queryRows(text, own, order) {
  const asked = String(text || '').trim();
  if (!asked) return [];
  let rows = [];   // a plain query may begin with [[ too: only { and [:find are advanced ones
  try { rows = /^(\{|\[\s*:find\b)/.test(asked) ? await logseq.DB.customQuery(asked) : await logseq.DB.q(asked); } catch (error) { console.warn('Logseq Plugin: a query could not be read', asked, error); }
  const found = new Map();
  for (const row of Array.isArray(rows) ? rows.flat(Infinity) : []) { const uuid = String(row?.uuid || row?.['block/uuid'] || '').toLowerCase(); if (UUID.test(uuid) && uuid !== own) found.set(uuid, { uuid, children: [] }); }
  const first = (order || []).filter(uuid => found.has(uuid));
  return [...first.map(uuid => found.get(uuid)), ...[...found.values()].filter(row => !first.includes(row.uuid))];
}
// The names every bullet's words need; a reference to a PDF highlight reads as the quotation it is.
async function sheetNames(words) {
  const uuids = [...new Set(words.flatMap(W.named))];
  const out = await names(uuids);
  for (const some of slices(uuids)) for (const [u, t, page, pdf] of await q(`[:find ?u ?t ?page ?pdf :where ${amongUuids('?u', some)} [?b :block/uuid ?u] [?b :block/title ?t] [?b :logseq.property.pdf/hl-page ?page] [?b :logseq.property/asset ?a] [?a :block/title ?pdf]]`))
    out.set(String(u).toLowerCase(), `“${String(t ?? '').trim()}” (${pdf}, p. ${page})`);
  return out;
}
async function sheet(what = {}, shown = () => null) {
  const read = { things: new Map(), words: [], shown };
  const done = async made => ({ ...made, names: await sheetNames(read.words) });
  if (what.blocks) {
    const trees = [];
    for (const uuid of [...new Set(what.blocks.map(u => String(u).toLowerCase()))].filter(u => UUID.test(u))) { const tree = await blockTree(uuid); if (tree) trees.push(tree); }
    // A bullet whose parent is also asked for is written once, under it.
    const inside = new Set(trees.flatMap(tree => uuidsIn(childrenOf(tree))));
    const nodes = await sheetNodes(trees.filter(tree => !inside.has(String(tree.uuid).toLowerCase())), read, new Set(), 0);
    return nodes.length ? done({ kind: 'blocks', title: '', tags: [], properties: [], nodes, tagged: [] }) : null;
  }
  const page = what.page ? await logseq.Editor.getPage(what.page) : await logseq.Editor.getCurrentPage();
  if (!page?.uuid) return null;
  const uuid = String(page.uuid).toLowerCase();
  if (!page.name && !page.originalName && page.page) return sheet({ blocks: [uuid] }, shown);   // zoomed into a bullet
  const [held, { props }] = await Promise.all([sheetFacts([uuid], read), schema()]);
  const facts = factsOf(uuid, held.get(uuid), props, read.things);
  const trees = await pageTree(uuid), nodes = await sheetNodes(trees, read, new Set([uuid]), 0);
  let tagged = [];
  if ((held.get(uuid)?.get('block/tags') || []).some(v => read.things.get(refId(v))?.ident === 'logseq.class/Tag')) {
    // The nodes carrying the tag, as Logseq lists them under the tag's page: a bullet with everything under it, a page as one line.
    const own = new Set(uuidsIn(trees));
    const rows = await q(`[:find ?u ?t :where [?tag :block/uuid #uuid "${uuid}"] [?b :block/tags ?tag] [?b :block/uuid ?u] [(get-else $ ?b :block/title "") ?t] ${LIVE}]`);
    const isPage = new Set((await q(`[:find ?u :where [?tag :block/uuid #uuid "${uuid}"] [?b :block/tags ?tag] [?b :block/uuid ?u] [?b :block/name]]`)).map(([u]) => String(u).toLowerCase()));
    const carrying = [];
    for (const [u] of rows.sort((a, b) => String(a[1]).localeCompare(String(b[1])))) {
      const key = String(u).toLowerCase();
      if (own.has(key) || key === uuid) continue;
      const tree = isPage.has(key) ? { uuid: key, children: [] } : await blockTree(key);
      if (tree) carrying.push(tree);
    }
    tagged = await sheetNodes(carrying, read, new Set([uuid]), 0);
    const self = facts.words;
    for (const n of tagged) { n.tags = n.tags.filter(tag => tag !== self); n.words = n.words.split(` #[[${uuid}]]`).join('').split(`#[[${uuid}]]`).join(''); }
  }
  read.words.push(facts.words, ...facts.properties.flatMap(p => p.values.map(v => v.text || '')));
  return done({ kind: 'page', title: facts.words || String(page.title || page.originalName || ''), tags: facts.tags, properties: facts.properties, nodes, tagged });
}

async function reach(id) {
  if (!isId(id)) return { tagged: [], live: [], named: [], held: [], bullets: [], props: [], ranges: [] };
  const [tagged, live, named, held, bullets, props, ranges] = await Promise.all([
    q(`[:find ?u :where [?b :block/tags ${id}] [?b :block/uuid ?u]]`),
    q(`[:find ?u :where [?b :block/tags ${id}] [?b :block/uuid ?u] ${LIVE}]`),
    q(`[:find ?u ?t :where [?b :block/refs ${id}] [?b :block/page _] [?b :block/title ?t] [?b :block/uuid ?u]]`),
    holdersOf(id, '', true).then(rows => rows.map(([, attr, u]) => [u, attr])),
    q(`[:find ?u ?o :where [?b :block/page ${id}] [?b :block/parent ${id}] [?b :block/uuid ?u] [(get-else $ ?b :block/order "") ?o]]`),
    q(`[:find ?p :where [${id} :logseq.property.class/properties ?p]]`),
    q(`[:find ?pu :where [?p :logseq.property/classes ${id}] [?p :block/uuid ?pu]]`),
  ]);
  const rangeOf = await Promise.all(ranges.map(async ([u]) => ({ uuid: String(u), ids: (await q(`[:find ?c :where [?p :block/uuid #uuid "${String(u)}"] [?p :logseq.property/classes ?c]]`)).map(([c]) => c) })));
  const heldRaws = await Promise.all(held.map(async ([u, attr]) => ({ uuid: String(u), ident: bare(attr), raws: (await q(`[:find ?v :where [?b :block/uuid #uuid "${String(u)}"] [?b ${String(attr).startsWith(':') ? attr : ':' + attr} ?v]]`)).map(([v]) => v) })));
  return { tagged: tagged.map(([u]) => String(u)), live: live.map(([u]) => String(u)), named: named.map(([u, t]) => ({ uuid: String(u), words: String(t) })), held: heldRaws,
    bullets: bullets.sort((a, b) => (String(a[1]) < String(b[1]) ? -1 : 1)).map(([u]) => String(u)), props: props.map(([p]) => p), ranges: rangeOf };
}
// The tag Email (by its name, whatever its capitals) and every tag under it, by id: one way the person keeps their emails.
async function emailTags() {
  const tags = await q('[:find ?t ?name :where [?t :block/tags :logseq.class/Tag] [?t :block/title ?name]]'), out = new Set(tags.filter(([, name]) => String(name).trim().toLowerCase() === 'email').map(([t]) => t));
  if (!out.size) return out;
  const under = await q('[:find ?t ?p :where [?t :logseq.property.class/extends ?p]]');
  for (let grew = true; grew;) { grew = false; for (const [t, p] of under) if (out.has(p) && !out.has(t)) { out.add(t); grew = true; } }
  return out;
}
async function folded(uuids) {
  const out = new Map(), roots = await q(`[:find ?u ?r ?pg :where ${amongUuids('?u', uuids)} [?r :block/uuid ?u] [?r :block/page ?pg]]`);
  if (!roots.length) return out;
  const tree = await q(`[:find ?b ?parent :where ${among('?pg', roots.map(r => r[2]))} [?b :block/page ?pg] [?b :block/parent ?parent] (not [?b :logseq.property/created-from-property _]) ${LIVE}]`);
  const kids = new Map(); for (const [b, parent] of tree) { if (!kids.has(parent)) kids.set(parent, []); kids.get(parent).push(b); }
  const below = new Map(), near = new Map();
  for (const [, r] of roots) { const all = [], seen = new Set(), walk = (b, depth) => { for (const c of kids.get(b) || []) if (!seen.has(c)) { seen.add(c); all.push(c); walk(c, depth + 1); } }; walk(r, 0); below.set(r, all); near.set(r, new Set(kids.get(r) || [])); }
  const ids = [...new Set([...below.values()].flat())];
  const [all, status, deadline, scheduled, files, tagged] = ids.length ? await Promise.all([statuses(),
    q(`[:find ?b ?s :where ${among('?b', ids)} [?b :logseq.property/status ?s]]`),
    q(`[:find ?b ?v :where ${among('?b', ids)} [?b :logseq.property/deadline ?v]]`), q(`[:find ?b ?v :where ${among('?b', ids)} [?b :logseq.property/scheduled ?v]]`),
    q(`[:find ?b ?type :where ${among('?b', ids)} (or-join [?b ?a] [(identity ?b) ?a] [?b :logseq.property/asset ?a]) [?a :logseq.property.asset/type ?type]]`).catch(() => []),
    q(`[:find ?b ?t :where ${among('?b', ids)} [?b :block/tags ?t]]`)]) : [[], [], [], [], [], []];
  /* The emails under it (the owner, 16 December 2026: "for 30, we should at emails as part of the items to count", then "Bullets
     tagged #Email" of three ways asked): a bullet tagged Email, whatever its capitals, or a tag under Email, at any depth. */
  const mail = tagged.length ? await emailTags() : new Set(), mails = new Set(tagged.filter(([, t]) => mail.has(t)).map(([b]) => b));
  const doneIds = new Set(all.filter(s => s.name === 'done').map(s => s.id)), shut = new Set(all.filter(s => /^(done|canceled|cancelled)$/.test(s.name)).map(s => s.id));
  const statusOf = new Map(status), kindOf = new Map(files.map(([b, type]) => { const k = G.search.fileKind(bare(type)); return [b, k === 'audio' ? 'file' : k]; }));   // a recording is counted with the other files
  const journals = deadline.length || scheduled.length ? new Map(await q('[:find ?p ?d :where [?p :block/journal-day ?d]]')) : new Map(), dayOf = v => v > STAMP ? dayOfTime(v) : Number(journals.get(v)) || 0;
  const dueOf = new Map(); for (const [b, v] of [...scheduled, ...deadline]) { const day = dayOf(v); if (day && (!dueOf.has(b) || day < dueOf.get(b))) dueOf.set(b, day); }
  for (const [u, r] of roots) {
    const held = { task: 0, done: 0, email: 0, image: 0, doc: 0, video: 0, file: 0, due: 0 };
    for (const b of below.get(r)) {
      if (mails.has(b)) held.email++;
      const s = statusOf.get(b);
      if (s != null && doneIds.has(s)) held.done++;
      else if (s != null && !shut.has(s)) { held.task++; const day = dueOf.get(b); if (day && (!held.due || day < held.due)) held.due = day; }
      if (near.get(r).has(b) && kindOf.has(b)) held[kindOf.get(b)]++;
    }
    out.set(String(u).toLowerCase(), held);
  }
  /* bare: a folded bullet that unfolding would show nothing of: no bullet under it, and none of its own properties one Logseq
     draws under its words with something in it. Its task's status and priority stand beside the words, folded or not; a property
     set to be hidden is never drawn; a box not ticked, or a value Logseq keeps as empty, is drawn empty, and the plugin leaves
     an empty one out. Logseq folds such a bullet all the same (any property makes a bullet foldable to it) and marks it so. */
  const lone = roots.filter(([, r]) => !kids.get(r)?.length).map(([, r]) => r);
  if (lone.length) {
    const [values, aside, hidden, [[blank] = []]] = await Promise.all([
      q(`[:find ?b ?a ?v :where ${among('?b', lone)} [?b ?a ?v] [?p :db/ident ?a] [?p :block/tags :logseq.class/Property]]`),
      q('[:find ?i :where [?p :logseq.property/ui-position ?at] [(contains? #{:block-left :block-right} ?at)] [?p :db/ident ?i]]'),
      q('[:find ?i :where [?p :logseq.property/hide? true] [?p :db/ident ?i]]'),
      q('[:find ?e :where [?e :db/ident :logseq.property/empty-placeholder]]')]);
    const quiet = new Set([...aside, ...hidden].map(([i]) => bare(i))), shown = new Set();
    for (const [b, a, v] of values) {
      const ident = bare(a);   // Logseq gives its own :block/ attributes back without their namespace: no property of a person's
      if (!ident.includes('/') || /^block\//.test(ident) || quiet.has(ident) || /^logseq\.property\/(icon|created-by-ref|created-from-property)$/.test(ident) || v === false || v === blank || v === '') continue;
      shown.add(b);
    }
    for (const [u, r] of roots) if (lone.includes(r) && !shown.has(r)) out.get(String(u).toLowerCase()).bare = true;
  }
  return out;
}

G.read = { derivedEdges, structureRows, structureTitles, structurePreview, around, note, notes, plans, nowFinished, shutTasks, tagLessons, plainWords: plainNamed, allFiles, tagLinks, valuePages, textValues, finished, usage, heldMany, tagNotes, wordsOf, among, amongUuids, bulletNames, mentions, formalising, holdersOfMany, emptiesOf, priorities, tagProps, gives, rangeOf, linksNamed, recentKinds, favoriteKinds, files, fileTwin, chosen, sheet, recent, pageNames, pageNamed, outline, choices, recycled, held, where, withLines, byUuids, schema, typed, writing, search, tagged, values, tasks, journal, q, node, opened, describe, pointingAt, dues, names, properties, statuses, tags, tagIds, tagPairs, relations, holders, under, asKept, graph, newPages, tagsOf, isId, UUID, reach, folded, holding, forget };
})();
