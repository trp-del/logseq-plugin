/* GROUND: the plugin looking at itself, for the diagnostic report (beside/diagnose.js asks, core/diagnose.js says what it may hold).
     diagnose.watch(base)            from the start: keeps each error and warning the plugin's console is told, and each crash, as
                                     its shape only (core/diagnose.js: kind, a fixed phrase, places in the plugin's files)
     diagnose.part(part, state, took, error)   main.js says how each part went: 'started', 'failed' or 'off'
     diagnose.start(took, settled)   main.js says how long the start took; diagnose.mark(name) a moment of the start, timed from
                                     the moment the plugin's frame began to load
     From watch() on, every read (G.read), write (G.write), command and query to Logseq is timed by its name in the code, and
     how long Logseq's page stalls, its long tasks and its memory are sampled. collect() adds a short read-only benchmark.
     diagnose.collect()              everything the report holds, as data. Reads only, writes nothing. Private by construction:
                                     the graph as counts, settings as their kind and size, notices and errors as where in the
                                     plugin they came from; no words from the graph, the console or a notice are kept */
(function () {
const G = window.PluginDoor, R = G.report;
const files = () => window.PluginFiles || [];
// The plugin's own folder, as its scripts are addressed: only a frame under it is the plugin's (Logseq's own bundle is main.js too).
const home = () => { const src = [...document.scripts].find(script => /\/files\.js(\?|$)/.test(script.src))?.src || ''; return src.replace(/files\.js(\?.*)?$/, ''); };
const log = R.Log(80), began = Date.now(), parts = new Map();
let startup = null;
const meters = { reads: R.Meter(), writes: R.Meter(), commands: R.Meter(), queries: R.Meter() }, marks = [];
const lags = [], longTasks = { count: 0, total: 0, times: [] }, memory = { first: null, peak: null, now: null };
const mark = name => marks.push({ name, at: Math.round(performance.now()) });
// fn kept as it is, but each call timed under name in meter; a sync answer is timed as sync, a promise until it settles.
const timedFn = (meter, name, fn) => function (...args) {
  const t = performance.now();
  let out;
  try { out = fn.apply(this, args); } catch (error) { meter.add(name, performance.now() - t, true); throw error; }
  if (out && typeof out.then === 'function') return out.then(value => { meter.add(name, performance.now() - t); return value; }, error => { meter.add(name, performance.now() - t, true); throw error; });
  meter.add(name, performance.now() - t); return out;
};
function instrument(base) {
  const wrapAll = (object, meter, prefix = '') => {
    for (const [key, value] of Object.entries(object || {})) {
      if (typeof value !== 'function' || /^[A-Z]/.test(key) || key === 'forget') continue;
      object[key] = timedFn(meter, prefix + key, value);
      base.onStop(() => { if (object[key] !== value) object[key] = value; });
    }
  };
  wrapAll(G.read, meters.reads); wrapAll(G.write, meters.writes);
  const command = G.touch.command;
  G.touch.command = (key, label, run, ...rest) => command(key, label, timedFn(meters.commands, key, run), ...rest);
  base.onStop(() => { G.touch.command = command; });
  /* Logseq's own object is not wrapped: its plugin API refuses every query once its method is replaced (it counts an extra
     input; tried in Logseq 2.0.2, 30 November 2026). ground/read.js tells the frame's clock instead. */
  const ear = (name, ms, failed) => meters.queries.add(name, ms, failed);
  G.clock.ears.add(ear); base.onStop(() => G.clock.ears.delete(ear));
}
function sample(base) {
  // A tick asked for every 500 ms: how late it comes is how long the page could not answer (frame and page share one thread).
  let last = performance.now();
  const tick = setInterval(() => { const now = performance.now(); lags.push(Math.max(0, now - last - 500)); if (lags.length > 1200) lags.shift(); last = now; }, 500);
  base.onStop(() => clearInterval(tick));
  try {
    const view = G.host().defaultView, seen = new view.PerformanceObserver(list => { for (const one of list.getEntries()) { longTasks.count++; longTasks.total += one.duration; longTasks.times.push(one.duration); if (longTasks.times.length > 200) longTasks.times.shift(); } });
    seen.observe({ type: 'longtask' });   // from now on: Logseq's own start, before the plugin, is not the plugin's base.onStop(() => seen.disconnect());
  } catch (error) { longTasks.count = null; }
  const heap = () => { try { const used = G.host().defaultView.performance.memory?.usedJSHeapSize; if (!used) return; memory.now = used; memory.first ??= used; memory.peak = Math.max(memory.peak || 0, used); } catch (error) { /* not measured */ } };
  heap(); const every = setInterval(heap, 30000); base.onStop(() => clearInterval(every));
}
// A failure whose words are written here, in the plugin, and so may be said as they are.
class Fixed extends Error {}
function watch(base) {
  mark('watching');
  try { instrument(base); } catch (error) { console.warn('Logseq Plugin: the diagnostic timing could not be set up', error); }
  try { sample(base); } catch (error) { console.warn('Logseq Plugin: the diagnostic sampling could not be set up', error); }
  for (const kind of ['error', 'warn']) {
    const was = console[kind];
    console[kind] = function (...args) {
      try {
        const thrown = args.find(arg => arg && typeof arg === 'object' && ('message' in arg || 'stack' in arg));
        const shape = thrown ? R.shape(thrown, files(), home()) : { name: '', what: '', at: [] };
        log.add(kind, { ...shape, said: R.where(new Error().stack, files(), ['ground/diagnose.js'], home()) }, Date.now() - began);
      } catch (error) { /* the report never breaks the console */ }
      return was.apply(this, args);
    };
    const mine = console[kind];
    base.onStop(() => { if (console[kind] === mine) console[kind] = was; });
  }
  base.listen(window, 'error', event => log.add('crash', R.shape(event.error || { message: event.message }, files(), home()), Date.now() - began));
}
const part = (one, state, took, error) => parts.set(one.key, { key: one.key, title: one.title, state, took: took ?? null, error: error ? R.shape(error, files(), home()) : null });
const start = (took, settled) => { startup = { took, settled }; };
const mb = bytes => bytes ? Math.round(bytes / 1048576) : null;
const q = async query => { const rows = await logseq.DB.datascriptQuery(query); return Array.isArray(rows) ? rows : []; };
const count = async query => { const rows = await q(query); const first = Array.isArray(rows[0]) ? rows[0][0] : rows[0]; return Number.isFinite(first) ? first : rows.length; };
const timed = async (name, run) => {
  const t = performance.now();
  try { const detail = await run(); return { name, ok: true, took: performance.now() - t, detail: typeof detail === 'number' || typeof detail === 'string' ? detail : '' }; }
  catch (error) { return { name, ok: false, took: performance.now() - t, ...(error instanceof Fixed ? { detail: error.message } : { error: R.shape(error, files(), home()) }) }; }
};
const LIVE = '(not [?b :logseq.property/deleted-at])';
const USER_TAG = '[?t :block/tags :logseq.class/Tag] [?t :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.class")]';
const USER_PROP = '[?t :block/tags :logseq.class/Property] [?t :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")]';
const COUNTS = [
  ['pages', `[:find (count ?b) :where [?b :block/name] [?b :block/uuid] ${LIVE}]`],
  ['bullets', `[:find (count ?b) :where [?b :block/page _] ${LIVE}]`],
  ['tags (yours)', `[:find (count ?t) :where ${USER_TAG}]`],
  ['properties (yours)', `[:find (count ?t) :where ${USER_PROP}]`],
  ['nodes with one of your tags', `[:find (count ?b) :where [?b :block/tags ?t] ${USER_TAG} ${LIVE}]`],
  ['in the recycle', '[:find (count ?b) :where [?b :logseq.property/deleted-at _]]'],
];
async function collect() {
  const data = { schema: 3, environment: {}, graph: {}, parts: [], settings: {}, probes: [], tests: [], startup, notices: [], log: [] };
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
  // A short benchmark: the reads every list draws from, first with nothing kept (cold), then again (kept), and Logseq's
  // round trip alone (the smallest query, five times). Reads only.
  const bench = { reads: [], cold: 0, warm: 0, roundTrip: null };
  const once = async (name, run) => { const t = performance.now(); try { await run(); return performance.now() - t; } catch (error) { bench.reads.push({ name, failed: true }); return null; } };
  const trips = []; for (let i = 0; i < 5; i++) trips.push(await once('round trip', () => logseq.DB.datascriptQuery('[:find ?t :where [?t :db/ident :logseq.class/Tag]]')));
  bench.roundTrip = R.stats(trips.filter(Number.isFinite));
  G.read.forget();
  const reads = ['tags', 'properties', 'schema', 'tagPairs', 'holding'].filter(name => typeof G.read[name] === 'function');
  for (const name of reads) { const took = await once(name, () => G.read[name]()); if (took != null) { bench.reads.push({ name, cold: took }); bench.cold += took; } }
  for (const name of reads) { const took = await once(name, () => G.read[name]()); const one = bench.reads.find(r => r.name === name && !r.failed); if (one && took != null) { one.warm = took; bench.warm += took; } }
  data.bench = bench;
  // The tags' outline and the properties' kinds, as counts only.
  try {
    const tags = [...(await G.read.tags()).values()].map(tag => ({ id: tag.id, parents: tag.parents || [] }));
    const props = [...(await G.read.properties()).values()], kinds = {};
    for (const prop of props) { const kind = /^[a-z-]{1,20}$/.test(String(prop.type || '')) ? prop.type : 'other'; kinds[kind] = (kinds[kind] || 0) + 1; }
    data.ontology = { ...R.shapeOf(tags), properties: props.length, kinds };
  } catch (error) { data.ontology = { error: R.shape(error, files(), home()) }; }
  data.timing = { reads: meters.reads.list(), writes: meters.writes.list(), commands: meters.commands.list(), queries: meters.queries.list() };
  data.timeline = marks.map(one => ({ ...one }));
  data.runtime = { lag: R.stats(lags), stalls: { over100: lags.filter(ms => ms > 100).length, over1000: lags.filter(ms => ms > 1000).length },
    longTasks: longTasks.count == null ? { count: null } : { count: longTasks.count, total: Math.round(longTasks.total), ...R.stats(longTasks.times) },
    memory: { firstMB: mb(memory.first), nowMB: mb(memory.now), peakMB: mb(memory.peak) }, footprint: G.touch.footprint(), base: { ...G.base.live } };
  const notices = R.Log(20);
  for (const one of G.say.log || []) notices.add(['info', 'success', 'warning', 'error'].includes(one.status) ? one.status : 'other', { said: R.where(one.stack, files(), ['plugin.js'], home()) }, one.at - began);
  data.notices = notices.list().map(({ kind, count, said }) => ({ status: kind, count, said }));
  data.log = log.list();
  return data;
}
G.diagnose = { watch, part, start, mark, collect };
})();
