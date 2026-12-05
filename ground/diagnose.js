/* GROUND: the plugin looking at itself, for the diagnostic report (beside/diagnose.js asks, core/diagnose.js says what it may hold).
     diagnose.watch(base)            from the start: keeps each error and warning the plugin's console is told, and each crash, as
                                     its shape only (core/diagnose.js: kind, a fixed phrase, places in the plugin's files)
     diagnose.part(part, state, took, error)   main.js says how each part went: 'started', 'failed' or 'off'
     diagnose.start(took, settled)   main.js says how long the start took; diagnose.mark(name) a moment of the start, timed from
                                     the moment the plugin's frame began to load
     From watch() on, every read (G.read), write (G.write), command and query to Logseq is timed by its name in the code, and
     how long Logseq's page stalls, its long tasks and its memory are sampled. collect() adds a short read-only benchmark.
     Each press of Cmd-Return and of Cmd-0 to Cmd-6 is kept too (the last twelve): where it was pressed, what stood open,
     whether a handler took it, and the bullet's status or heading before and after, so a key that does nothing can be explained.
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
const lags = [], hidden = { ticks: 0 }, longTasks = { count: 0, total: 0, times: [] }, memory = { first: null, peak: null, now: null };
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
  // A tick while Logseq's page is hidden says only that a hidden window's timers are slowed: it is counted apart, never as a stall.
  const tick = setInterval(() => { const now = performance.now(); if (G.host().visibilityState === 'hidden') hidden.ticks++; else { lags.push(Math.max(0, now - last - 500)); if (lags.length > 1200) lags.shift(); } last = now; }, 500);
  base.onStop(() => clearInterval(tick));
  try {
    const view = G.host().defaultView, seen = new view.PerformanceObserver(list => { for (const one of list.getEntries()) { longTasks.count++; longTasks.total += one.duration; longTasks.times.push(one.duration); if (longTasks.times.length > 200) longTasks.times.shift(); } });
    seen.observe({ type: 'longtask' });   // from now on: Logseq's own start, before the plugin, is not the plugin's
    base.onStop(() => seen.disconnect());
  } catch (error) { longTasks.count = null; }
  const heap = () => { try { const used = G.host().defaultView.performance.memory?.usedJSHeapSize; if (!used) return; memory.now = used; memory.first ??= used; memory.peak = Math.max(memory.peak || 0, used); } catch (error) { /* not measured */ } };
  heap(); const every = setInterval(heap, 30000); base.onStop(() => clearInterval(every));
}
// A failure whose words are written here, in the plugin, and so may be said as they are.
class Fixed extends Error {}
/* The last presses of Cmd-Return and Cmd-0 to Cmd-6, each with what the bullet held before and a moment after: its status
   for Cmd-Return, its heading for a number (the owner, 5 December 2026: both stopped working on their Mac, and nothing here
   could show why). What it held before is the read asked as Cmd went down, or the one made after the press before, and only
   where it was answered before the press: a read answered later may hold what the press wrote. Only fixed words are kept (core/diagnose.js, keys). */
const presses = [];
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, SETTLE = 1500;
async function held(uuid) {
  if (!UUID.test(uuid)) return null;
  const rows = await q(`[:find (pull ?b [:logseq.property/heading {:logseq.property/status [:db/ident]}]) :where [?b :block/uuid #uuid "${uuid}"]]`);
  const one = (Array.isArray(rows[0]) ? rows[0][0] : rows[0]) || {}, at = name => Object.entries(one).find(([key]) => key.replace(/^:/, '') === name)?.[1];
  const status = at('logseq.property/status'), heading = at('logseq.property/heading');
  return { status: status == null ? 'none' : String(status.ident ?? status['db/ident'] ?? status[':db/ident'] ?? 'other').split('.').pop(), heading: heading == null ? 'none' : String(heading) };
}
function keys(base) {
  const reading = (uuid, value) => { const one = { uuid, value, done: 0 }; value.then(() => { one.done = Date.now(); }); return one; };
  let last = { uuid: '', value: null, done: 1 }, prior = last;   // prior: the last read answered, where the newest is still out
  const ran = name => meters.commands.list().find(one => one.name === name)?.calls || 0;
  G.touch.keyPresses(base, {
    ready(uuid) { if (last.uuid === uuid && !last.done) return; prior = last; last = reading(uuid, held(uuid).catch(() => null)); },
    press(press, uuid) {
      const digit = /-([0-6])$/.exec(press.key)?.[1], command = digit ? `lk-heading-${digit}` : '', runs = command ? ran(command) : 0;
      const one = { ...press, bullet: !!uuid, at: Date.now(), ran: null, before: null, after: null }, pick = was => was == null ? 'unread' : digit ? was.heading : was.status;
      presses.push(one); if (presses.length > 12) presses.shift();
      if (!uuid) return;
      // Only a read answered before the press tells what the bullet held before it.
      const known = last.uuid === uuid && last.done ? last : prior.uuid === uuid && Date.now() - prior.done < 5000 ? prior : null;
      if (known) known.value.then(was => { one.before = pick(was); }); else one.before = 'unknown';
      const after = new Promise(resolve => setTimeout(() => held(uuid).then(resolve, () => resolve(null)), SETTLE));
      prior = { uuid: '', value: null, done: 1 }; last = reading(uuid, after);
      after.then(now => { one.after = pick(now); if (command) one.ran = ran(command) > runs; });
    },
  });
}
// The keys Logseq has in force for a task and for the headings, and every other command that has one of those keys.
async function keysInForce() {
  await G.touch.keysRead();
  const own = G.touch.commands(), theirs = G.touch.logseqCommands();
  const task = theirs.find(one => one.id === 'editor/cycle-todo'), headings = own.filter(one => /^lk-heading-\d$/.test(one.name));
  const wanted = new Set(['⌘↩', ...headings.map(one => `⌘${one.name.slice(-1)}`)]);
  const sharing = [...theirs.filter(one => one.id !== 'editor/cycle-todo').map(one => ({ id: one.id, key: one.key })), ...own.filter(one => !headings.includes(one)).map(one => ({ id: one.name, key: one.key }))].filter(one => wanted.has(one.key));
  return { task: task ? task.key || 'none' : 'not listed', headings: headings.map(one => one.key || 'none'), sharing };
}
function watch(base) {
  mark('watching');
  try { keys(base); } catch (error) { console.warn('Logseq Plugin: the presses of the task and heading keys could not be watched', error); }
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
  const version = String(facts.version || '');
  data.environment = { ...facts, version: R.version(version), others: Number.isInteger(facts.others) && facts.others >= 0 ? facts.others : null, up: Date.now() - began, source: 'github.com/trp-del/logseq-plugin' };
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
    memory: { firstMB: mb(memory.first), nowMB: mb(memory.now), peakMB: mb(memory.peak) }, footprint: G.touch.footprint(), base: { ...G.base.live }, hiddenTicks: hidden.ticks };
  data.baseline = baseline();
  try { data.keys = R.keys({ presses: presses.map(one => ({ ...one, ago: Math.round((Date.now() - one.at) / 1000) })), inForce: await keysInForce() }); } catch (error) { data.keys = { error: R.shape(error, files(), home()) }; }
  const notices = R.Log(20);
  for (const one of (G.say.log || []).filter(one => !/beside\/diagnose\.js/.test(String(one.stack || '')))) notices.add(['info', 'success', 'warning', 'error'].includes(one.status) ? one.status : 'other', { said: R.where(one.stack, files(), ['plugin.js'], home()) }, one.at - began);
  data.notices = notices.list().map(({ kind, count, said }) => ({ status: kind, count, said }));
  data.log = log.list();
  return data;
}
/* The plugin against itself switched off, the second half of the one health check. The same ordinary work is timed twice: with
   every part running, then with every part stopped (main.js hands over how, as the plugin is stopped when Logseq unloads it).
   The work: three ways round, open Logseq's journals, the page that was open and the graph's largest page (each timed until the
   main view is still), ten of Logseq's smallest queries, and eight seconds left idle (stalls, long tasks). A warm round first,
   untimed, so that neither side has the cold start. after(result) is then handed the result (null where it could not be
   measured) to finish the report with, and only then is the plugin loaded again. The result is kept, as numbers only, so a
   report whose comparison fails can still show the last one and its age. */
const BASELINE = 'lk.diagnose-baseline';
let stopAll = null;
const stopper = fn => { stopAll = fn; };
const median = list => R.stats(list.filter(Number.isFinite)).p50;
async function workload(targets, timed = true) {
  const out = { visits: {}, query: null, stall: null, longTasks: null, elements: null, memoryMB: null };
  for (const one of targets) out.visits[one.label] = [];
  for (let round = 0; round < (timed ? 3 : 1); round++) for (const one of targets) { const ms = await G.touch.visits.time(one.go); out.visits[one.label].push(ms); await sleep(250); }
  for (const label of Object.keys(out.visits)) out.visits[label] = median(out.visits[label]);
  if (!timed) return out;
  const trips = []; for (let i = 0; i < 10; i++) { const t = performance.now(); await logseq.DB.datascriptQuery('[:find ?t :where [?t :db/ident :logseq.class/Tag]]'); trips.push(performance.now() - t); }
  out.query = median(trips);
  const lagsHere = [], longs = []; let last = performance.now(), seen = null, hiddenHere = 0;
  try { const view = G.host().defaultView; seen = new view.PerformanceObserver(list => { for (const e of list.getEntries()) longs.push(e.duration); }); seen.observe({ type: 'longtask' }); } catch (error) { seen = null; }
  const tick = setInterval(() => { const now = performance.now(); if (G.host().visibilityState === 'hidden') hiddenHere++; else lagsHere.push(Math.max(0, now - last - 250)); last = now; }, 250);
  await sleep(8000); clearInterval(tick); seen?.disconnect();
  out.stall = R.stats(lagsHere).p95; out.longTasks = seen ? longs.length : null; out.hidden = hiddenHere;
  try { out.elements = G.host().getElementsByTagName('*').length; } catch (error) { /* left unknown */ }
  try { out.memoryMB = mb(G.host().defaultView.performance.memory?.usedJSHeapSize); } catch (error) { /* left unknown */ }
  return out;
}
const sleep = ms => new Promise(done => setTimeout(done, ms));
async function compare(say, after) {
  let result = null, stopped = false;
  try {
    if (!stopAll) throw new Error('the plugin cannot be stopped from here');
    const route = G.touch.visits.route();
    const current = await logseq.Editor.getCurrentPage().catch(() => null);
    // Pages are gone to by their name, as Logseq's own links do (by uuid it did not move: tried, 30 November 2026). The names are
    // used to go there only, never kept.
    const [largest] = (await q('[:find ?n (count ?b) :where [?b :block/page ?p] [?p :block/name ?n] (not [?p :logseq.property/built-in? true]) (not [?p :logseq.property/hide? true])]').catch(() => [])).sort((a, b) => b[1] - a[1]);
    const targets = [{ label: 'open the journals', go: () => logseq.App.pushState('home') }];
    if (current) targets.push({ label: 'open the page you were on', go: () => logseq.App.pushState('page', { name: String(current.name || current.originalName || current.title || current.uuid) }) });
    if (largest) targets.push({ label: 'open the largest page', go: () => logseq.App.pushState('page', { name: String(largest[0]) }) });
    say('Diagnostics: running the health check, about a minute. Leave Logseq alone and in front until it says the report is copied. (1 of 3: warming up)');
    await workload(targets, false);
    say('Diagnostics: running the health check (2 of 3: timing Logseq with the plugin on)');
    const on = await workload(targets);
    say('Diagnostics: running the health check (3 of 3: timing Logseq with the plugin off)');
    stopped = true; await stopAll();
    const off = await workload(targets);
    result = { at: Date.now(), version: (await G.touch.facts()).version || '?', on, off };
    try { localStorage.setItem(BASELINE, JSON.stringify(result)); } catch (error) { /* kept for this report only */ }
    try { G.touch.visits.back(route); } catch (error) { /* stays where the work ended */ }
  } catch (error) { console.error('Logseq Plugin: the comparison with the plugin off could not be made', error); result = null; }
  // The report is handed on before the plugin starts again; the parts come back whatever became of it.
  try { await after?.(result); }
  finally { if (stopped) await G.touch.plugins.reload([logseq.baseInfo.id]); }
  return result;
}
const baseline = () => { try { const one = JSON.parse(localStorage.getItem(BASELINE) || 'null'); return one && one.on && one.off ? one : null; } catch (error) { return null; } };
G.diagnose = { watch, part, start, mark, collect, compare, stopper };
})();
