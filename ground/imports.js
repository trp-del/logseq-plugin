/* GROUND: an export carried from one graph into another (the owner, 3 December 2026: "safely import EDN from one graph to
   another graph … very clear if there are issues and how to deal with the issues"; then "why can't I import the pages of a
   whole graph here into another"). core/imports.js decides; this reads the graph it decides on, and writes.
   Carried: a page, or every page of a graph, copied in one graph is kept in the plugin's own storage on this computer
   (logseq.FileStorage, as the copies before a delete are), never anywhere else, so it is ready in every other graph; a
   page's export is put on the clipboard as well, as Logseq's own export does. Kept 30 days, the last ten. A whole graph is
   copied as Logseq writes one for people (its :graph-human export: pages, tags and properties, with their times), without
   the graph's own files, settings and history of values, which belong to the graph they came from.
   Written: by Logseq's own import (ground/touch.js ednIn), which checks the whole graph as it would stand after and writes
   all of it or nothing. So before anything is imported the graph itself is tried with an import of nothing: where Logseq
   refuses even that, the graph holds something it calls invalid, and every import would be refused with the same words
   ("The Imported EDN has 1 validation error(s)", which blame the export). Logseq's desktop app writes what it found into the
   graph's own log; it is read from there and said, each thing by its name.
     carried.carry(uuid)        a page (or a bullet's page) copied for another graph: kept, and put on the clipboard.
                                Answers { id, title, pages, bullets, files, copied }
     carried.carryGraph()       every page of the open graph copied for another graph. Answers the same, whole: true
     carried.waiting()          what is kept: [{ id, at, graph, title, whole, bullets, files, here }], newest first; here:
                                copied in the graph open now. carried.dropped(id) forgets one
     carried.ready()            settles once the graph just opened answers (at most ten seconds)
     carried.check(source)      source { id } (one kept) or { text } (pasted): what importing it would do, read afresh.
                                Answers { made, health, from, title, whole, again(choices) }: made, core/imports.js plan;
                                health, carried.health(); again, the plan for other choices, the graph not read again.
                                Throws plainly where the text is no export
     carried.health()           whether Logseq takes an import into this graph at all: { ok } or { ok: false, count, items:
                                [{ words, uuid, fix, leftover }], why }
     carried.mend(fix)          a value a thing may not hold, taken off it (Logseq's Undo brings it back)
     carried.repair()           where all that is wrong with the graph is marks Logseq itself left on bullets: a backup of
                                the graph (Logseq's own), then Logseq's own repair, run only where it has nothing else to
                                do in the graph. Answers { ok, repaired, backup, changed, health }; throws plainly, having
                                changed nothing, where it may not be run
     carried.bring(checked, made)   imports it. Answers { ok: true, receipt } or { ok: false, words, then, items }
     carried.done()             what was imported into this graph: [receipt], newest first; carried.letGo(id) lets one go;
                                carried.whole(id): whether Logseq's own Undo still takes it back whole
     carried.undo(id)           takes one back: Logseq's own Undo while nothing else was changed since (all of it goes); after
                                that, the pages it made go to Logseq's Recycle and the bullets it added that still read the
                                same are deleted. Tags and properties it made stay then, and are named. Answers the line to say
     carried.files(id)          the files its bullets show, copied from the other graph's folder into this one's, each under
                                the id its bullet has here; never over a file that is there. Answers { copied, there, missing } */
(function () {
const G = window.PluginDoor, I = G.imports, E = G.edn;
const { UUID, isId, among, amongUuids } = G.read, DAY = 86400000, KEPT_DAYS = 30;
const q = async query => { const rows = await logseq.DB.datascriptQuery(query); return Array.isArray(rows) ? rows : []; };
const plain = (words, then = '') => Object.assign(new Error(words), { plain: true, then });
const low = u => String(u).toLowerCase(), bare = v => String(v ?? '').replace(/^:/, '');
const pause = ms => new Promise(done => setTimeout(done, ms));
// A whole graph names thousands of things: asked of the graph a part at a time, one part after the other.
const inParts = async (all, size, ask) => { const out = []; for (let i = 0; i < all.length; i += size) out.push(...await ask(all.slice(i, i + size))); return out; };

// The plugin's own storage on this computer, one write at a time, each read back (as ground/backup.js keeps its copies).
let chain = Promise.resolve();
const serial = fn => { const run = chain.then(fn); chain = run.catch(() => {}); return run; };
const store = () => logseq.FileStorage;
async function put(name, text) { await store().setItem(name, text); if ((await store().getItem(name)) !== text) throw plain('what was kept read back differently'); }
const got = async name => (await store().hasItem(name)) ? store().getItem(name) : null;
async function list(name) {
  const text = await got(name);
  if (text == null || text === '') return [];
  const rows = JSON.parse(text);
  if (!Array.isArray(rows)) throw plain('what is kept could not be read');
  return rows;
}
// What is carried: a list of what each is, and each one's export in a file of its own (a whole graph is large).
const CARRIED = 'carried.json', EXPORT = id => `carried-${id}.edn`;
async function graphKey() { const name = await G.read.graph(); if (!name) throw plain('the graph open now could not be read'); return name.replace(/[^\w.-]+/g, '_').slice(0, 80); }
const RECEIPTS = key => `imports-${key}.json`;
const graphName = name => String(name || '').replace(/^logseq_db_/, '');
const kept = one => Date.now() - Number(one.at) <= KEPT_DAYS * DAY;
function keep(row, text) {
  return serial(async () => {
    await put(EXPORT(row.id), text);
    const rows = await list(CARRIED), stay = rows.filter(one => kept(one) && !(one.graph === row.graph && one.title === row.title && !!one.whole === !!row.whole)).slice(0, 9);
    await put(CARRIED, JSON.stringify([row, ...stay]));
    for (const one of rows) if (!stay.includes(one)) await store().removeItem(EXPORT(one.id)).catch(() => {});   // what is no longer listed is not kept
  });
}
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
// The files bullets show: each lies in its graph's assets folder under its bullet's id; sum, the mark Logseq keeps of what is in it.
const filesOf = (rows, folder) => rows.map(([u, t, ty, sum]) => ({ title: String(t), type: String(ty), sum: String(sum || ''), from: folder ? `${folder}/assets/${low(u)}.${ty}` : '' }));
const SHOWN = where => `[:find ?u ?t ?ty ?sum :where ${where} [?b :logseq.property.asset/type ?ty] [?b :block/uuid ?u] [(get-else $ ?b :block/title "") ?t] [(get-else $ ?b :logseq.property.asset/checksum "") ?sum]]`;

async function carry(uuid) {
  let page = await logseq.Editor.getPage(String(uuid)).catch(() => null);
  if (!page) { const block = await logseq.Editor.getBlock(String(uuid)).catch(() => null); page = block?.page?.id ? await logseq.Editor.getPage(block.page.id).catch(() => null) : null; }
  if (!page?.id) throw Object.assign(plain('there is no page here to copy', 'Open the page first.'), { none: true });
  const map = E.fromTransit(await G.touch.ednOut({ 'export-type': 'page', 'page-id': page.id }));
  const text = E.write(map), made = I.plan(map, { today: G.days.number(new Date()) });
  const graph = await logseq.App.getCurrentGraph(), title = String(page.title || page.name || 'Untitled');
  const row = { id: newId(), at: Date.now(), graph: graphName(graph?.name), title, whole: false, pages: made.counts.pages, bullets: made.counts.bullets, files: filesOf(await q(SHOWN(`[?b :block/page ${page.id}]`)), String(graph?.path || '').replace(/\/$/, '')) };
  await keep(row, text);
  return { id: row.id, title, whole: false, pages: row.pages, bullets: row.bullets, files: row.files.length, copied: await G.touch.copy(text) };
}
async function carryGraph() {
  const graph = await logseq.App.getCurrentGraph(), name = graphName(graph?.name);
  if (!name) throw plain('the graph open now could not be read');
  const map = E.fromTransit(await G.touch.ednOut({ 'export-type': 'graph-human', 'graph-options': { 'exclude-built-in-pages?': true, 'exclude-files?': true, 'include-timestamps?': true, 'catch-validation-errors?': true } }));
  const made = I.plan(map, { today: G.days.number(new Date()) });
  if (made.stops.length) throw plain(made.stops[0].words, made.stops[0].then);
  const row = { id: newId(), at: Date.now(), graph: name, title: name, whole: true, pages: made.counts.pages, bullets: made.counts.bullets, files: filesOf(await q(SHOWN('')), String(graph?.path || '').replace(/\/$/, '')) };
  await keep(row, E.write(map));
  return { id: row.id, title: name, whole: true, pages: row.pages, bullets: row.bullets, files: row.files.length, copied: false };
}
async function waiting() {
  const here = graphName(await G.read.graph());
  return (await serial(() => list(CARRIED))).filter(kept).map(({ text, ...one }) => ({ ...one, files: (one.files || []).length, here: one.graph === here }));
}
const dropped = id => serial(async () => { await put(CARRIED, JSON.stringify((await list(CARRIED)).filter(one => one.id !== id))); await store().removeItem(EXPORT(id)).catch(() => {}); });
/* A graph just opened answers a moment later; asked before, Logseq may never answer at all (seen 3 December 2026: a preview
   begun as the graph opened stood still for good). So: until two reads in a row answer, a moment apart. */
async function ready() {
  const answers = () => Promise.race([logseq.DB.datascriptQuery('[:find ?t :where [?t :db/ident :logseq.class/Tag]]').then(rows => Array.isArray(rows) && rows.length > 0, () => false), pause(1500).then(() => false)]);
  for (let tries = 0, good = 0; tries < 40; tries++) { good = (await answers()) ? good + 1 : 0; if (good >= 2) return true; await pause(500); }
  return false;
}

// What stands in the graph of what an export names (core/imports.js plan, facts).
async function things(ids) {
  const all = [...new Set(ids)].filter(isId), out = new Map();
  await inParts(all, 1500, async part => {
    const at = among('?e', part);
    const [base, idents, days, tags, onPage, types, many, gone, goneOn, choices, made] = await Promise.all([
      q(`[:find ?e ?u ?t :where ${at} [?e :block/uuid ?u] [(get-else $ ?e :block/title "") ?t]]`), q(`[:find ?e ?i :where ${at} [?e :db/ident ?i]]`), q(`[:find ?e ?d :where ${at} [?e :block/journal-day ?d]]`),
      q(`[:find ?e ?ti :where ${at} [?e :block/tags ?t] [?t :db/ident ?ti]]`), q(`[:find ?e :where ${at} [?e :block/page _]]`), q(`[:find ?e ?ty :where ${at} [?e :logseq.property/type ?ty]]`),
      q(`[:find ?e :where ${at} [?e :db/cardinality :db.cardinality/many]]`), q(`[:find ?e :where ${at} [?e :logseq.property/deleted-at _]]`), q(`[:find ?e :where ${at} [?e :block/page ?p] [?p :logseq.property/deleted-at _]]`),
      q(`[:find ?e ?cu ?ct ?cv :where ${at} [?c :block/closed-value-property ?e] [?c :block/uuid ?cu] [(get-else $ ?c :block/title "") ?ct] [(get-else $ ?c :logseq.property/value "") ?cv]]`), q(`[:find ?e ?c :where ${at} [?e :block/created-at ?c]]`)]);
    for (const [e, u, t] of base) out.set(e, { id: e, kind: 'other', uuid: low(u), title: String(t), ident: '', type: '', many: false, choices: [], day: 0, made: 0, gone: false });
    const set = (rows, fn) => { for (const row of rows) { const one = out.get(row[0]); if (one) fn(one, row); } };
    set(onPage, one => { one.kind = 'bullet'; });
    set(idents, (one, [, i]) => { one.ident = bare(i); });
    set(days, (one, [, d]) => { one.day = Number(d); one.kind = 'journal'; });
    set(tags, (one, [, ti]) => { const tag = bare(ti); if (tag === 'logseq.class/Tag') one.kind = 'tag'; else if (tag === 'logseq.class/Property') one.kind = 'property'; else if (tag === 'logseq.class/Page' && one.kind === 'other') one.kind = 'page'; });
    set(types, (one, [, ty]) => { one.type = bare(ty); });
    set(many, one => { one.many = true; });
    set(choices, (one, [, cu, ct, cv]) => { one.choices.push({ uuid: low(cu), value: ct !== '' ? ct : cv }); });
    set(made, (one, [, c]) => { one.made = Number(c) || 0; });
    // What lies in Logseq's Recycle stands (its id is taken), and is no page to add to or to match by name.
    set([...gone, ...goneOn], one => { one.gone = true; one.kind = 'other'; });
    return [];
  });
  return out;
}
async function facts(map, source = '') {
  const want = I.wants(map, source);
  const byIdent = await inParts(want.idents, 1000, part => q(`[:find ?i ?e :where [(ground [${part.map(i => ':' + i).join(' ')}]) [?i ...]] [?e :db/ident ?i]]`));
  const byUuid = await inParts(want.uuids, 1500, part => q(`[:find ?u ?e :where ${amongUuids('?u', part)} [?e :block/uuid ?u]]`));
  const byName = await inParts(want.names, 1000, part => q(`[:find ?n ?e :where [(ground [${part.map(name => JSON.stringify(name)).join(' ')}]) [?n ...]] [?e :block/name ?n]]`));
  const byDay = await inParts(want.days.filter(Number.isSafeInteger), 1500, part => q(`[:find ?d ?e :where [(ground [${part.join(' ')}]) [?d ...]] [?e :block/journal-day ?d]]`));
  const known = await things([...byIdent, ...byUuid, ...byName, ...byDay].map(row => row[1]));
  const out = { source, today: G.days.number(new Date()), idents: {}, uuids: {}, names: {}, days: {}, pages: {} };
  for (const [i, e] of byIdent) { const one = known.get(e); if (one && !one.gone) out.idents[bare(i)] = one; }
  for (const [u, e] of byUuid) { const one = known.get(e); if (one) out.uuids[low(u)] = one; }
  for (const [name, e] of byName) { const one = known.get(e); if (one && !one.gone && ['page', 'tag', 'property', 'journal'].includes(one.kind)) (out.names[String(name)] ||= []).push(one); }
  for (const rows of Object.values(out.names)) rows.sort((a, b) => a.made - b.made);   // the oldest of several under one name is the one meant
  for (const [d, e] of byDay) { const one = known.get(e); if (one && !one.gone) out.days[Number(d)] = one; }
  // The bullets on each page that stands, as core/imports.js signs them: what is there already is not imported again.
  const pages = [...known.values()].filter(one => !one.gone && ['page', 'tag', 'property', 'journal'].includes(one.kind));
  const rows = await inParts(pages.map(one => one.id), 300, part => q(`[:find ?p ?b ?par ?t ?o :where ${among('?p', part)} [?b :block/page ?p] [?b :block/parent ?par] [(get-else $ ?b :block/title "") ?t] [(get-else $ ?b :block/order "") ?o] (not [?b :logseq.property/created-from-property _])]`));
  const kids = new Map();
  for (const [, b, par, t, o] of rows) { if (!kids.has(par)) kids.set(par, []); kids.get(par).push({ id: b, title: String(t), order: String(o) }); }
  for (const under of kids.values()) under.sort((a, b) => a.order < b.order ? -1 : a.order > b.order ? 1 : 0);
  const sign = one => I.sign(one.title, (kids.get(one.id) || []).map(sign));
  for (const page of pages) { const tops = kids.get(page.id) || []; out.pages[page.uuid] = { tops: tops.map(sign), last: tops.length ? tops[tops.length - 1].order : '' }; }
  return out;
}

const NOTHING = () => E.toTransit(new Map([[E.K('pages-and-blocks'), []]]));
// What Logseq wrote into its log about an import it refused just now, each thing said in everyday words.
async function told(since) {
  let items = [];
  for (let tries = 0; tries < 8 && !items.length; tries++) { items = I.logged(await G.touch.workerLog(), since); if (!items.length) await pause(250); }
  if (!items.length) return [];
  const attrs = [...new Set(items.flatMap(item => item.errors.map(error => error.attr)))].filter(attr => /^[\w.-]+\/[\w.?!*+<>=-]+$/.test(attr));
  const [named, where] = await Promise.all([
    attrs.length ? q(`[:find ?i ?t :where [(ground [${attrs.map(a => ':' + a).join(' ')}]) [?i ...]] [?p :db/ident ?i] [?p :block/title ?t]]`).catch(() => []) : [],
    inParts(items.map(item => item.uuid), 1500, part => q(`[:find ?u ?pt :where ${amongUuids('?u', part)} [?b :block/uuid ?u] [?b :block/page ?p] [?p :block/title ?pt]]`)).catch(() => [])]);
  const names = Object.fromEntries(named.map(([i, t]) => [bare(i), String(t)])), on = new Map(where.map(([u, pt]) => [low(u), String(pt)]));
  return items.map(item => { const said = I.explain(item, names); return { id: item.id, uuid: item.uuid, title: item.title, words: said.words + (on.has(item.uuid) ? (said.leftover ? `, on “${on.get(item.uuid)}”` : ` It is on the page “${on.get(item.uuid)}”.`) : ''), fix: said.fix, leftover: said.leftover }; });
}
const counted = error => Number((/(\d+) validation error/i.exec(String(error?.message || error || '')) || [])[1]) || 0;
async function health() {
  const since = Date.now();
  try { await Promise.race([G.touch.ednIn(NOTHING()), pause(45000).then(() => { throw plain('Logseq did not answer', 'Try again in a moment.'); })]); return { ok: true }; }
  catch (error) {
    const count = counted(error);
    if (!count) return { ok: false, count: 0, items: [], why: G.write.refused('Logseq takes no import into this graph now', error, '', { quiet: true }) };
    return { ok: false, count, items: await told(since), why: '' };
  }
}
/* The marks Logseq itself left (core/imports.js LEFTOVER), taken off by Logseq's own repair (ground/touch.js graphRepair), which
   is the only thing that can. That repair does more than this where it finds more to do (frontend/worker/db/validate.cljs,
   2.0.2): it deletes the values of a property with set choices that are not among them, takes every icon off where icons are
   kept in an old form, renames ids that begin with a figure, and deletes or changes whatever else it calls invalid. So each
   of those is looked for first, and where one is found nothing is run. Tried on a graph with nothing else to do: the marks
   went, and no other fact of the graph changed. A backup is made first (Logseq's own), and nothing is run without one. */
async function repair() {
  const first = await health();
  if (first.ok) return { ok: true, repaired: 0, backup: '', changed: 0, health: first };
  if (!first.items.length || !first.items.every(item => item.leftover)) throw plain('this graph has other problems too, which this repair does not cover', 'Nothing was changed.');
  const [icons, idents, loose] = await Promise.all([q('[:find ?e :where [?e :db/ident :logseq.property/icon] [?e :db/valueType :db.type/ref]]'), q('[:find ?i :where [_ :db/ident ?i]]'),
    q('[:find ?b ?p :where [?c :block/closed-value-property ?pe] [?pe :db/ident ?p] [?b ?p ?v] (not [?v :block/closed-value-property ?pe]) (not [?v :db/ident :logseq.property/empty-placeholder])]')]);
  const more = [icons.length ? 'icons' : '', idents.some(([i]) => /\/\d/.test(String(i))) ? 'the ids of some tags or properties' : '', loose.length ? `${loose.length} ${loose.length === 1 ? 'value that is' : 'values that are'} not among a property’s choices` : ''].filter(Boolean);
  if (more.length) throw plain(`Logseq’s repair would also change other things in this graph (${more.join(', ')}), so it was not run`, 'Nothing was changed.');
  const uuids = first.items.map(item => item.uuid).filter(Boolean), count = async () => Number((await q('[:find (count ?e) :where [?e :block/uuid]]')).flat()[0]) || 0;
  const [was, n] = await Promise.all([standing(uuids), count()]);
  const resume = await G.touch.setDown();
  try {
    const backup = await G.touch.graphBackup();
    if (!backup) throw plain('a backup of the graph could not be made first', 'Nothing was changed.');
    await G.touch.graphRepair();
    await pause(600); G.read.forget();
    const [now, after, well] = [await standing(uuids), await count(), await health()];
    const changed = uuids.filter(u => now.get(u) !== was.get(u)).length + Math.abs(after - n);
    console.info('Logseq Plugin: Logseq’s own repair was run, as asked', { marks: first.items.length, backup, changed });
    return { ok: well.ok, repaired: first.items.length, backup, changed, health: well };
  } finally { await resume(); }
}
async function mend(fix) {
  if (!fix || !UUID.test(String(fix.uuid)) || !/^[\w.-]+\/[\w.?!*+<>=-]+$/.test(String(fix.ident))) throw plain('there is nothing here to remove');
  const was = await q(`[:find ?v :where [?b :block/uuid #uuid "${fix.uuid}"] [?b :${fix.ident} ?v]]`);
  console.info('Logseq Plugin: taken off a node before an import, as asked', { node: fix.uuid, held: fix.ident, was: was.flat() });   // what it held, kept in the console; Logseq's Undo brings it back
  await logseq.Editor.removeBlockProperty(fix.uuid, fix.ident);
  G.read.forget();
}

async function check(source) {
  let text = String(source?.text ?? ''), from = '', title = '', files = [], carriedId = '', whole = false;
  if (source?.id) {
    const row = (await serial(() => list(CARRIED))).find(one => one.id === source.id);
    if (!row) throw plain('that copy is no longer kept', 'Copy it again in the other graph.');
    text = row.text ?? await serial(() => got(EXPORT(row.id)));   // a copy kept by 0.19 holds its export in the list itself
    if (!text) throw plain('that copy is no longer kept', 'Copy it again in the other graph.');
    from = row.graph; title = row.title; files = row.files || []; carriedId = row.id; whole = !!row.whole;
  }
  const { map } = I.understand(text);
  const [read, well] = await Promise.all([facts(map, from), health()]);
  const again = (choices = {}) => I.plan(map, read, choices);
  const made = again();
  return { made, health: well, from, title, files, carriedId, whole: whole || made.whole, again };
}

const maxId = async () => Number((await q('[:find (max ?e) :where [?e :block/uuid]]')).flat()[0]) || 0;
const fresh = new Map();   // receipt id -> what stops hearing: nothing but the import changed the graph since (Logseq's Undo is the import)
async function bring(checked, made = checked.made) {
  if (!made?.map || made.stops.length) throw plain('there is nothing to import');
  const resume = await G.touch.setDown();   // a bullet being written is left first, so its words are in the graph before the import
  let receipt = null;
  try {
    const before = await maxId(), since = Date.now();
    try { await G.touch.ednIn(E.toTransit(made.map)); }
    catch (error) {
      const count = counted(error);
      if (!count) return { ok: false, words: G.write.refused('It was not imported', error, '', { quiet: true }), then: 'Nothing was changed.', items: [] };
      const items = await told(since), mine = items.filter(item => item.id > before || !item.id);
      const one = items.length === 1, whose = !items.length ? '' : mine.length === items.length ? (one ? 'It is' : 'They are') + ' in what you are importing.' : mine.length ? '' : (one ? 'It is' : 'They are') + ' already in this graph, not in what you are importing.';
      return { ok: false, words: `Logseq found ${count === 1 ? '1 problem' : count + ' problems'} and changed nothing.` + (whose ? ' ' + whose : ''), then: items.length ? '' : 'Logseq wrote what it found into its own log in the graph’s folder (db-worker-node, today’s date).', items, mine, ofGraph: items.length > 0 && !mine.length };
    }
    G.read.forget();
    // What it made: everything with a number past the last one before it.
    const [rows, pageLike, kinds, onPage, values, assets] = await Promise.all([
      q(`[:find ?e ?u ?t :where [?e :block/uuid ?u] [(> ?e ${before})] [(get-else $ ?e :block/title "") ?t]]`), q(`[:find ?e :where [?e :block/name _] [(> ?e ${before})]]`), q(`[:find ?e ?ti :where [?e :block/tags ?t] [(> ?e ${before})] [?t :db/ident ?ti]]`),
      q(`[:find ?e ?pu :where [?e :block/page ?p] [(> ?e ${before})] [?e :block/parent ?p] [?p :block/uuid ?pu]]`), q(`[:find ?e :where [?e :logseq.property/created-from-property _] [(> ?e ${before})]]`),
      q(`[:find ?e ?ty ?sum :where [?e :logseq.property.asset/type ?ty] [(> ?e ${before})] [(get-else $ ?e :logseq.property.asset/checksum "") ?sum]]`)]);
    const isPage = new Set(pageLike.map(([e]) => e)), isValue = new Set(values.map(([e]) => e)), kind = new Map(), top = new Map(onPage.map(([e, pu]) => [e, low(pu)])), asset = new Map(assets.map(([e, ty, sum]) => [e, { type: String(ty), sum: String(sum || '') }]));
    for (const [e, ti] of kinds) { const tag = bare(ti); if (tag === 'logseq.class/Tag') kind.set(e, 'tag'); else if (tag === 'logseq.class/Property') kind.set(e, 'property'); }
    const made2 = { pages: [], tags: [], props: [], bullets: 0, tops: [], files: [] };
    for (const [e, u, t] of rows) {
      if (isValue.has(e)) continue;
      if (kind.get(e) === 'tag') made2.tags.push({ uuid: low(u), title: String(t) });
      else if (kind.get(e) === 'property') made2.props.push({ uuid: low(u), title: String(t) });
      else if (isPage.has(e)) made2.pages.push({ uuid: low(u), title: String(t) });
      else { made2.bullets++; if (top.has(e)) made2.tops.push({ uuid: low(u), title: String(t), page: top.get(e) }); if (asset.has(e)) made2.files.push({ uuid: low(u), title: String(t), ...asset.get(e) }); }
    }
    const adds = made.adds.filter(one => !one.fresh).map(one => ({ uuid: one.uuid, title: one.title, tops: made2.tops.filter(at => at.page === one.uuid).map(({ uuid, title }) => ({ uuid, title })) }));
    // each file's bullet here, and where its file lies in the other graph: by the mark of what is in it, else by its name
    const pool = [...(checked.files || [])];
    const from = file => { let at = file.sum ? pool.findIndex(one => one.sum && one.sum === file.sum) : -1; if (at < 0) at = pool.findIndex(one => one.title === file.title && one.type === file.type); return at < 0 ? '' : pool.splice(at, 1)[0].from; };
    const key = await graphKey();
    receipt = { id: newId(), at: Date.now(), from: checked.from || '', title: checked.whole && checked.from ? `All of ${checked.from}` : checked.title || made2.pages[0]?.title || adds[0]?.title || 'An export', said: I.summary(made, true),
      carried: checked.carriedId || '', open: checked.whole ? null : made2.pages.find(page => page.title === checked.title) || (adds[0] ? { uuid: adds[0].uuid, title: adds[0].title } : null) || made2.pages[0] || null,
      before, pages: made2.pages, tags: made2.tags, props: made2.props, bullets: made2.bullets, adds, asPlanned: made2.bullets === made.counts.bullets,
      files: made2.files.map(file => ({ uuid: file.uuid, title: file.title, type: file.type, from: from(file) })) };
    await serial(async () => put(RECEIPTS(key), JSON.stringify([receipt, ...(await list(RECEIPTS(key)))].slice(0, 30)))).catch(error => console.warn('Logseq Plugin: what was imported could not be noted', error));
  } finally { await resume(); }
  // From a moment after (the import's own change has been told by then), any other change means Logseq's Undo is no longer the import.
  const id = receipt.id;
  fresh.set(id, () => {});
  setTimeout(() => { if (fresh.has(id)) fresh.set(id, G.touch.changed(() => { fresh.get(id)?.(); fresh.delete(id); }, true)); }, 1500);
  return { ok: true, receipt };
}
async function done() { return serial(async () => list(RECEIPTS(await graphKey()))); }
const letGo = id => serial(async () => { const key = await graphKey(); await put(RECEIPTS(key), JSON.stringify((await list(RECEIPTS(key))).filter(one => one.id !== id))); });
const standing = async uuids => new Map((await inParts(uuids, 1500, part => q(`[:find ?u ?t :where ${amongUuids('?u', part)} [?e :block/uuid ?u] [(get-else $ ?e :block/title "") ?t] (not [?e :logseq.property/deleted-at _])]`))).map(([u, t]) => [low(u), String(t)]));
async function undo(id) {
  const receipt = (await done()).find(one => one.id === id);
  if (!receipt) throw plain('that import is no longer noted');
  const all = [...receipt.pages, ...receipt.tags, ...receipt.props, ...receipt.adds.flatMap(one => one.tops)].map(one => one.uuid);
  if (fresh.has(id)) {
    fresh.get(id)(); fresh.delete(id);
    await G.write.undo(); await pause(900); G.read.forget();
    if (!(await standing(all)).size) { await letGo(id); return 'Undone: everything it added is out of the graph again.'; }
    // the Undo took something else back: put that back, and take the import out piece by piece instead
    await logseq.App.invokeExternalCommand('logseq.editor/redo').catch(() => {}); await pause(600);
  }
  const here = await standing(all);
  let pages = 0, bullets = 0, changed = 0;
  for (const page of receipt.pages) if (here.has(page.uuid)) { await G.write.remove(page.uuid, true); pages++; }
  for (const top of receipt.adds.flatMap(one => one.tops)) { if (!here.has(top.uuid)) continue; if (here.get(top.uuid) !== top.title) { changed++; continue; } await logseq.Editor.removeBlock(top.uuid); bullets++; }
  G.read.forget();
  const stay = [...receipt.tags, ...receipt.props].filter(one => here.has(one.uuid)).map(one => `“${one.title}”`);
  await letGo(id);
  const n = (count, one) => `${count} ${one}${count === 1 ? '' : 's'}`;
  return [[pages ? `${n(pages, 'page')} sent to Logseq’s Recycle` : '', bullets ? `${n(bullets, 'added bullet')} deleted` : ''].filter(Boolean).join(', ') || 'Nothing of it was left to undo', changed ? `${n(changed, 'bullet')} changed since ${changed === 1 ? 'is' : 'are'} left as ${changed === 1 ? 'it is' : 'they are'}` : '',
    stay.length ? `the tags and properties it made stay (${stay.slice(0, 4).join(', ')}${stay.length > 4 ? ' and ' + (stay.length - 4) + ' more' : ''}): delete them in Ontology if you do not want them` : ''].filter(Boolean).join('; ') + '.';
}
// A file's name in an assets folder: its bullet's id, a dot and its type, one name and no folder ('/' would make the type a
// way out of the assets folder). Where it comes from: such a name, straight inside a folder named assets, no step back up.
const ASSET_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[^/\u0000]*$/i;
const inAssets = path => { const parts = String(path).split('/'); return ASSET_NAME.test(parts[parts.length - 1]) && parts[parts.length - 2] === 'assets' && !parts.some(part => part === '.' || part === '..'); };
async function files(id) {
  const receipt = (await done()).find(one => one.id === id);
  if (!receipt) throw plain('that import is no longer noted');
  const folder = String((await logseq.App.getCurrentGraph())?.path || '').replace(/\/$/, ''), out = { copied: 0, there: 0, missing: [] };
  for (const file of receipt.files || []) {
    const name = `${file.uuid}.${file.type}`;
    const how = file.from && folder && inAssets(file.from) && ASSET_NAME.test(name) ? await G.touch.copyFile(file.from, `${folder}/assets/${name}`) : 'missing';
    if (how === 'copied') out.copied++; else if (how === 'there') out.there++; else out.missing.push(`${file.title}.${file.type}`);
  }
  return out;
}
G.carried = { carry, carryGraph, waiting, dropped, ready, check, health, mend, repair, bring, done, letGo, undo, files, whole: id => fresh.has(id) };
})();
