/* GROUND: Search's own index of the graph's words (the owner, 3 December 2026: "its own in-memory index (not depending on
   Logseq's)"). Logseq's own search reads an index of Logseq's, which can lack notes: on a fresh test graph it answered nothing
   for words written on every bill. This index is the plugin's, in memory only and written nowhere. It is built from the graph
   a few seconds after start, or at the first search, in one read of every live node's words (not Logseq's own built-in nodes,
   nor what lies in the Recycle), links read as the names they point at. Then it follows the graph: the nodes a change names are
   read again (a page with its bullets, for it may have gone to the Recycle or come back), and where a node's name changed, the
   words that link to it are read again; a change that names nothing has it built anew at the next search.
     found.find(words, limit)   the ids of the live nodes whose words hold every typed word, the best first (core/search.js
                                index), at most limit
     found.warm()               builds it now, where it is not built yet; found.renew() builds it anew (the speed check)
     found.stats()              { size, built, kept } for the speed check: how many nodes; the last build and the last update
                                after a change, in milliseconds */
(function () {
const G = window.PluginDoor;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LIVE = '(not [?b :logseq.property/built-in? true]) (not [?b :logseq.property/deleted-at]) (not-join [?b] [?b :block/page ?pg] [?pg :logseq.property/deleted-at])';
const ROW = `[?b :block/title ?t] [?b :block/uuid ?u] [(get-else $ ?b :block/page 0) ?pg] [(get-else $ ?b :block/name "") ?n] ${LIVE}`;
const amongUuids = (v, uuids) => `[(ground [${[...new Set(uuids)].filter(u => UUID.test(u)).map(u => `#uuid "${u}"`).join(' ')}]) [${v} ...]]`;
const among = (v, ids) => `[(ground [${[...new Set(ids)].filter(id => Number.isSafeInteger(id) && id > 0).join(' ')}]) [${v} ...]]`;
let ix = null, dirty = true, chain = Promise.resolve(), heard = false;
const raw = new Map(), meta = new Map(), idOf = new Map(), title = new Map();   // id -> words as written; id -> { isPage, page }; uuid -> id; uuid -> words, for names
const stats = { size: 0, built: 0, kept: 0 };
const serial = fn => { const run = chain.then(fn); chain = run.catch(() => {}); return run; };
const plainOf = words => G.words.plain(words, title);
function take(rows) {   // [b, t, u, pg, n] -> index rows, remembering what each needs later
  return rows.map(([b, t, u, pg, n]) => { const uuid = String(u).toLowerCase(), row = { id: b, uuid, isPage: !!n, page: pg || 0 }; raw.set(b, String(t ?? '')); meta.set(b, row); idOf.set(uuid, b); title.set(uuid, String(t ?? '')); return row; });
}
async function build() {
  const t0 = performance.now();
  raw.clear(); meta.clear(); idOf.clear(); title.clear();
  const rows = take(await G.read.q(`[:find ?b ?t ?u ?pg ?n :where ${ROW}]`));
  ix = G.search.index(rows.map(row => ({ ...row, words: plainOf(raw.get(row.id)) })));
  dirty = false; stats.size = ix.size; stats.built = Math.round(performance.now() - t0);
  if (!heard) { heard = true; G.touch.changed(what => { if (!what?.nodes?.size) dirty = true; else serial(() => (dirty || !ix ? null : follow([...what.nodes]))).catch(error => { dirty = true; console.warn('Logseq Plugin: Search’s index missed a change; it is built anew at the next search', error); }); }); }
}
// The nodes a change named, read again: put back where live, taken out where gone; a page with its bullets; links to a renamed node.
async function follow(uuids) {
  const t0 = performance.now();
  const rows = take(await G.read.q(`[:find ?b ?t ?u ?pg ?n :where ${amongUuids('?u', uuids)} ${ROW}]`)), live = new Set(rows.map(row => row.uuid));
  const was = new Map(uuids.map(u => [u, idOf.has(u) ? raw.get(idOf.get(u)) : null]));
  const gone = uuids.filter(u => !live.has(u) && idOf.has(u)).map(u => idOf.get(u));
  ix.drop(gone);
  // a page (live or not) has its bullets read again: it may have gone to the Recycle with them, or come back
  const pages = [...new Set([...rows.filter(row => row.isPage).map(row => row.id), ...gone])];
  for (const page of pages) ix.dropPage(page);
  const under = pages.length ? take(await G.read.q(`[:find ?b ?t ?u ?pg ?n :where ${among('?pg', pages)} ${ROW}]`)) : [];
  const renamed = rows.filter(row => was.get(row.uuid) != null && was.get(row.uuid) !== raw.get(row.id)).map(row => row.uuid);
  const linking = renamed.length ? [...raw].filter(([, words]) => renamed.some(u => words.includes(u))).map(([id]) => id) : [];
  ix.put([...rows, ...under].map(row => ({ ...row, words: plainOf(raw.get(row.id)) })));
  const named = new Set(rows.map(row => row.id));
  ix.put(linking.filter(id => !named.has(id) && meta.has(id)).map(id => ({ ...meta.get(id), words: plainOf(raw.get(id)) })));
  stats.size = ix.size; stats.kept = Math.round(performance.now() - t0);
}
const ready = () => serial(() => (dirty || !ix ? build() : null));
async function find(words, limit = 80) { await ready(); return ix.find(words, limit); }
G.found = { find, warm: ready, renew: () => serial(build), stats: () => ({ ...stats }) };
})();
