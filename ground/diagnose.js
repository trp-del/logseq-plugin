/* GROUND: the plugin looking at itself, for the diagnostic report (beside/diagnose.js asks, core/diagnose.js words it).
     diagnose.watch(base)            from the start: keeps what the console says (errors and warnings) and what crashes, in a ring
     diagnose.part(part, state, took, error)   main.js says how each part went: 'started', 'failed' or 'off'
     diagnose.start(took, settled)   main.js says how long the start took
     diagnose.collect({ names })     everything the report holds, as data: environment, graph counts, parts, settings, probes of
                                     Logseq's page, small read-only self-tests, notices, console. Reads only; writes nothing, and
                                     takes no page's words (names: true adds the names of tags and properties, nothing else) */
(function () {
const G = window.PluginDoor, R = G.report;
const log = R.Log(80), began = Date.now(), parts = new Map();
let startup = null;
const said = value => {
  if (value instanceof Error) return `${value.name}: ${value.message}${value.stack ? ' @ ' + String(value.stack).split('\n').find(line => /\bat\b|@/.test(line) && !line.includes(value.message))?.trim() : ''}`;
  if (typeof value === 'string') return value;
  try { return JSON.stringify(value); } catch (error) { return String(value); }
};
function watch(base) {
  for (const kind of ['error', 'warn']) {
    const was = console[kind];
    console[kind] = function (...args) { try { log.add(kind, args.map(said).join(' '), Date.now() - began); } catch (error) { /* the report never breaks the console */ } return was.apply(this, args); };
    const mine = console[kind];
    base.onStop(() => { if (console[kind] === mine) console[kind] = was; });
  }
  base.listen(window, 'error', event => log.add('crash', `${event.message || 'error'} (${event.filename || ''}:${event.lineno || ''})`, Date.now() - began));
}
const part = (one, state, took, error) => parts.set(one.key, { key: one.key, title: one.title, state, took: took ?? null, error: error ? R.clean(error?.message || error, 200) : '' });
const start = (took, settled) => { startup = { took, settled }; };
const q = async query => { const rows = await logseq.DB.datascriptQuery(query); return Array.isArray(rows) ? rows : []; };
const count = async query => { const rows = await q(query); const first = Array.isArray(rows[0]) ? rows[0][0] : rows[0]; return Number.isFinite(first) ? first : rows.length; };
const timed = async (name, run) => {
  const t = performance.now();
  try { const detail = await run(); return { name, ok: true, took: performance.now() - t, detail: detail == null ? '' : String(detail) }; }
  catch (error) { return { name, ok: false, took: performance.now() - t, detail: R.clean(error?.message || error, 200) }; }
};
const LIVE = '(not [?b :logseq.property/deleted-at])';
const USER_TAG = '[?t :block/tags :logseq.class/Tag] [?t :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.class")]';
const USER_PROP = '[?t :block/tags :logseq.class/Property] [?t :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")]';
async function collect({ names = false } = {}) {
  const data = { schema: 1, environment: {}, graph: {}, parts: [], settings: {}, probes: [], tests: [], startup, notices: [], log: [] };
  const facts = await G.touch.facts();
  let version = '', others = [];
  try { version = G.touch.plugins.mine().find(one => one.id === 'logseq-plugin')?.version || ''; others = G.touch.plugins.mine().filter(one => one.id !== 'logseq-plugin').map(one => ({ title: one.title, version: one.version })); } catch (error) { /* left empty */ }
  data.environment = { version, ...facts, up: Date.now() - began, plugins: others };
  for (const one of G.parts) data.parts.push(parts.get(one.key) || { key: one.key, title: one.title, state: G.on(one.key) ? 'not started' : 'off', took: null, error: '' });
  for (const [key, value] of Object.entries(logseq.settings || {})) if (!/^disabled$/.test(key)) data.settings[key] = typeof value === 'string' ? R.clean(value, 120) : value;
  data.probes = G.touch.probes();
  // The graph: only counts. A failing read is a finding, not a stop.
  const graph = { reachable: true, isDb: null, counts: {} };
  const reads = [
    ['pages', '[:find (count ?b) :where [?b :block/name] [?b :block/uuid] ' + LIVE + ']'],
    ['bullets', '[:find (count ?b) :where [?b :block/page _] ' + LIVE + ']'],
    ['tags (yours)', `[:find (count ?t) :where ${USER_TAG}]`],
    ['properties (yours)', `[:find (count ?t) :where ${USER_PROP}]`],
    ['bullets with a tag', '[:find (count ?b) :where [?b :block/tags _] [?b :block/page _] ' + LIVE + ']'],
    ['in the recycle', '[:find (count ?b) :where [?b :logseq.property/deleted-at _]]'],
  ];
  for (const [name, query] of reads) {
    const test = await timed(`count ${name}`, async () => { graph.counts[name] = await count(query); return graph.counts[name]; });
    data.tests.push(test);
  }
  graph.reachable = await q('[:find ?t :where [?t :db/ident :logseq.class/Tag]]').then(rows => rows.length > 0, () => false);
  graph.isDb = graph.reachable;
  if (names && graph.reachable) {
    const list = async where => (await q(`[:find ?n :where ${where} [?t :block/title ?n]]`)).map(row => R.clean(row[0], 60)).sort();
    graph.names = { tags: await list(USER_TAG).catch(() => []), properties: await list(USER_PROP).catch(() => []) };
  }
  data.graph = graph;
  // Small tests of what the plugin does every time it starts; each reads, none writes.
  data.tests.push(await timed('current graph is known', async () => { const g = await logseq.App.getCurrentGraph(); if (!g) throw new Error('no graph is open'); return /^logseq_db_/.test(String(g.url || g.name || '')) ? 'DB graph' : 'not named as a DB graph'; }));
  data.tests.push(await timed('current page can be read', async () => { const page = await logseq.Editor.getCurrentPage(); return page ? 'a page is open' : 'no page open (a journal feed or a plugin page)'; }));
  data.tests.push(await timed('plugin commands are registered', async () => { const n = G.touch.commands().length; if (!n) throw new Error('no command was registered'); return `${n} commands`; }));
  data.tests.push(await timed('plugin settings are readable', async () => { if (!logseq.settings) throw new Error('logseq.settings is empty'); return `${Object.keys(logseq.settings).length} keys`; }));
  data.tests.push(await timed('plugin files all loaded', async () => { const missing = (window.PluginFiles || []).filter(file => ![...document.scripts].some(script => script.src.includes(file + '?'))); if (missing.length) throw new Error(`${missing.length} file(s) listed in files.js were not added: ${missing.slice(0, 3).join(', ')}`); return `${(window.PluginFiles || []).length} files`; }));
  data.notices = [...(G.say.log || [])].slice(-20).map(one => ({ status: one.status, text: R.clean(one.text, 200) }));
  data.log = log.list();
  return data;
}
G.diagnose = { watch, part, start, collect };
})();
