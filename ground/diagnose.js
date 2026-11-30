/* GROUND: the plugin looking at itself, for the diagnostic report (beside/diagnose.js asks, core/diagnose.js says what it may hold).
     diagnose.watch(base)            from the start: keeps each error and warning the plugin's console is told, and each crash, as
                                     its shape only (core/diagnose.js: kind, a fixed phrase, places in the plugin's files)
     diagnose.part(part, state, took, error)   main.js says how each part went: 'started', 'failed' or 'off'
     diagnose.start(took, settled)   main.js says how long the start took
     diagnose.collect()              everything the report holds, as data. Reads only, writes nothing. Private by construction:
                                     the graph as counts, settings as their kind and size, notices and errors as where in the
                                     plugin they came from; no words from the graph, the console or a notice are kept */
(function () {
const G = window.PluginDoor, R = G.report;
const files = () => window.PluginFiles || [];
const log = R.Log(80), began = Date.now(), parts = new Map();
let startup = null;
// A failure whose words are written here, in the plugin, and so may be said as they are.
class Fixed extends Error {}
function watch(base) {
  for (const kind of ['error', 'warn']) {
    const was = console[kind];
    console[kind] = function (...args) {
      try {
        const thrown = args.find(arg => arg && typeof arg === 'object' && ('message' in arg || 'stack' in arg));
        const shape = thrown ? R.shape(thrown, files()) : { name: '', what: '', at: [] };
        log.add(kind, { ...shape, said: R.where(new Error().stack, files(), ['ground/diagnose.js']) }, Date.now() - began);
      } catch (error) { /* the report never breaks the console */ }
      return was.apply(this, args);
    };
    const mine = console[kind];
    base.onStop(() => { if (console[kind] === mine) console[kind] = was; });
  }
  base.listen(window, 'error', event => log.add('crash', R.shape(event.error || { message: event.message }, files()), Date.now() - began));
}
const part = (one, state, took, error) => parts.set(one.key, { key: one.key, title: one.title, state, took: took ?? null, error: error ? R.shape(error, files()) : null });
const start = (took, settled) => { startup = { took, settled }; };
const q = async query => { const rows = await logseq.DB.datascriptQuery(query); return Array.isArray(rows) ? rows : []; };
const count = async query => { const rows = await q(query); const first = Array.isArray(rows[0]) ? rows[0][0] : rows[0]; return Number.isFinite(first) ? first : rows.length; };
const timed = async (name, run) => {
  const t = performance.now();
  try { const detail = await run(); return { name, ok: true, took: performance.now() - t, detail: typeof detail === 'number' || typeof detail === 'string' ? detail : '' }; }
  catch (error) { return { name, ok: false, took: performance.now() - t, ...(error instanceof Fixed ? { detail: error.message } : { error: R.shape(error, files()) }) }; }
};
const LIVE = '(not [?b :logseq.property/deleted-at])';
const USER_TAG = '[?t :block/tags :logseq.class/Tag] [?t :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.class")]';
const USER_PROP = '[?t :block/tags :logseq.class/Property] [?t :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")]';
const COUNTS = [
  ['pages', `[:find (count ?b) :where [?b :block/name] [?b :block/uuid] ${LIVE}]`],
  ['bullets', `[:find (count ?b) :where [?b :block/page _] ${LIVE}]`],
  ['tags (yours)', `[:find (count ?t) :where ${USER_TAG}]`],
  ['properties (yours)', `[:find (count ?t) :where ${USER_PROP}]`],
  ['bullets with a tag', `[:find (count ?b) :where [?b :block/tags _] [?b :block/page _] ${LIVE}]`],
  ['in the recycle', '[:find (count ?b) :where [?b :logseq.property/deleted-at _]]'],
];
async function collect() {
  const data = { schema: 2, environment: {}, graph: {}, parts: [], settings: {}, probes: [], tests: [], startup, notices: [], log: [] };
  const facts = await G.touch.facts();
  let version = '', others = null;
  try { const all = G.touch.plugins.mine(); version = all.find(one => one.id === 'logseq-plugin')?.version || ''; others = all.length - 1; } catch (error) { /* left unknown */ }
  data.environment = { version: /^\d+\.\d+\.\d+$/.test(version) ? version : '?', ...facts, up: Date.now() - began, others, source: 'github.com/trp-del/logseq-plugin' };
  for (const one of G.parts) data.parts.push(parts.get(one.key) || { key: one.key, title: one.title, state: G.on(one.key) ? 'not started' : 'off', took: null, error: null });
  // Only the settings the plugin itself declares, each as its kind and size when it is not a yes, a no or a number.
  for (const one of G.parts) for (const key of [one.key + 'On', ...(one.settings || []).filter(s => s.type !== 'heading').map(s => s.key)]) data.settings[key] = R.setting(G.setting(key));
  data.probes = G.touch.probes();
  const graph = { reachable: false, counts: {} };
  graph.reachable = await q('[:find ?t :where [?t :db/ident :logseq.class/Tag]]').then(rows => rows.length > 0, () => false);
  for (const [name, query] of COUNTS) data.tests.push(await timed(`count ${name}`, async () => (graph.counts[name] = await count(query))));
  data.graph = graph;
  // Small tests of what the plugin stands on each time it starts; each reads, none writes, and each says only fixed words.
  data.tests.push(await timed('a graph is open', async () => { const g = await logseq.App.getCurrentGraph(); if (!g) throw new Fixed('no graph is open'); return /^logseq_db_/.test(String(g.url || g.name || '')) ? 'a DB graph' : 'not named as a DB graph'; }));
  data.tests.push(await timed('the current page can be read', async () => (await logseq.Editor.getCurrentPage()) ? 'a page is open' : 'no page open (a journal feed or a plugin page)'));
  data.tests.push(await timed('plugin commands are registered', async () => { const n = G.touch.commands().length; if (!n) throw new Fixed('no command was registered'); return n; }));
  data.tests.push(await timed('plugin settings are readable', async () => { if (!logseq.settings) throw new Fixed('logseq.settings is empty'); return Object.keys(logseq.settings).length; }));
  data.tests.push(await timed('plugin files all loaded', async () => { const missing = files().filter(file => ![...document.scripts].some(script => script.src.includes(file + '?'))); if (missing.length) throw new Fixed(`not added: ${missing.slice(0, 3).join(', ')}`); return files().length; }));
  const notices = R.Log(20);
  for (const one of G.say.log || []) notices.add(['info', 'success', 'warning', 'error'].includes(one.status) ? one.status : 'other', { said: R.where(one.stack, files(), ['plugin.js']) }, one.at - began);
  data.notices = notices.list().map(({ kind, count, said }) => ({ status: kind, count, said }));
  data.log = log.list();
  return data;
}
G.diagnose = { watch, part, start, collect };
})();
