// The diagnostic report, checked without Logseq: what it says, and that no word from the graph, the console or a notice reaches it.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const R = require('../core/diagnose.js');
const FILES = ['plugin.js', 'core/diagnose.js', 'ground/diagnose.js', 'ground/touch.js', 'beside/export.js'];

test('a stack is kept as places in the plugin’s own files only', () => {
  const stack = 'TypeError: x\n    at f (lsp://logseq.io/Users/Mei Chen/plugin/ground/touch.js?t=17:120:5)\n    at /Users/mei/secret/other.js:3:1\n    at g (file:///x/beside/export.js:9:2)';
  assert.deepEqual(R.where(stack, FILES), ['ground/touch.js:120', 'beside/export.js:9']);
  assert.deepEqual(R.where(stack, FILES, ['ground/touch.js']), ['beside/export.js:9']);
  assert.deepEqual(R.where('', FILES), []);
});
test('an error keeps its kind and the engine’s fixed phrase, never its own words', () => {
  assert.deepEqual(R.shape(new TypeError("Cannot read properties of undefined (reading 'Dr. Mei Chen')"), FILES).what, 'Cannot read properties of undefined');
  assert.equal(R.shape(new Error('Page “Divorce lawyer” could not be found'), FILES).what, '(its words are withheld)');
  assert.equal(R.shape('Mei Chen', FILES).name, 'Not an error object');
  const odd = new Error('x'); odd.name = 'Secret Name'; assert.equal(R.shape(odd, FILES).name, 'Error (another kind)');
});
test('a setting is kept as its kind and size when it is words or a list', () => {
  assert.equal(R.setting(true), true); assert.equal(R.setting(3), 3); assert.equal(R.setting(undefined), null);
  assert.equal(R.setting('/Users/mei/Documents'), 'words, 20 letters');
  assert.equal(R.setting(['a', 'b']), 'a list of 2'); assert.equal(R.setting({ a: 1 }), 'an object of 1 keys');
});
test('the same entry twice is one, counted', () => {
  const log = R.Log(2), one = { name: 'TypeError', what: 'x', at: ['a.js:1'], said: [] };
  log.add('error', one, 5); log.add('error', one, 9);
  assert.deepEqual(log.list(), [{ kind: 'error', name: 'TypeError', what: 'x', at: ['a.js:1'], said: [], count: 2, first: 5, last: 9 }]);
  log.add('warn', {}); log.add('warn', { name: 'Error' });
  assert.equal(log.list().length, 2);
});
test('the findings put problems first, and a clean run says nothing is wrong', () => {
  const clean = { environment: { version: '1.0.0' }, graph: { reachable: true }, parts: [{ key: 'a', title: 'A', state: 'started' }], probes: [{ name: 'x', ok: true }], tests: [{ name: 't', ok: true, took: 5 }], log: [] };
  assert.deepEqual(R.findings(clean), []);
  assert.match(R.markdown(clean, new Date(0)), /Nothing: every part started/);
  const bad = { ...clean, parts: [{ key: 'a', title: 'Alpha', state: 'failed', error: { name: 'TypeError', what: 'boom', at: ['ground/touch.js:3'] } }], probes: [{ name: 'sidebar', ok: false, needed: false }],
    tests: [{ name: 'slow', ok: true, took: 2000 }, { name: 'q', ok: false, detail: 'no' }], log: [{ kind: 'error', name: 'Error', what: '', at: [], said: ['beside/export.js:4'], count: 3 }] };
  const got = R.findings(bad);
  assert.equal(got[0].level, 'problem'); assert.equal(got.at(-1).level, 'note');
  assert.ok(got.some(one => /Alpha.*TypeError: boom.*touch\.js:3/.test(one.text)) && got.some(one => /“q” failed: no/.test(one.text)) && got.some(one => /3 in all.*export\.js:4/.test(one.text)));
});

/* The report is private by construction: private words are planted everywhere the plugin could meet them (the graph's answers,
   its name, the settings, the console, notices, a failing part, a crash, other plugins' names) and none may come out. */
test('no planted private word reaches the report', async () => {
  const SECRET = 'Zebra Quartz Mei Chen', planted = new Error(`Page “${SECRET}” failed`);
  planted.stack = `Error: ${SECRET}\n    at f (lsp://logseq.io/Users/${SECRET}/ground/touch.js?t=1:40:2)`;
  const listeners = {}, said = [];
  const window = { PluginFiles: FILES, addEventListener() {}, PluginDoor: null };
  const logseq = {
    settings: { exportOn: true, exportFolder: `/Users/${SECRET}`, hiddenItems: [SECRET], [SECRET]: SECRET },
    DB: { datascriptQuery: async query => /count/.test(query) ? [[7]] : [[SECRET]] },
    App: { getCurrentGraph: async () => ({ url: `logseq_db_${SECRET}`, name: SECRET, path: `/Users/${SECRET}` }) },
    Editor: { getCurrentPage: async () => ({ title: SECRET, name: SECRET }) },
  };
  const G = window.PluginDoor = {
    report: R, base: { live: { listeners: 3 } }, host: () => { throw new Error('no page here'); },
    read: { forget() {}, tags: async () => new Map([[1, { id: 1, title: SECRET, parents: [] }], [2, { id: 2, title: SECRET, parents: [1] }]]), properties: async () => new Map([[9, { title: SECRET, type: SECRET }]]), schema: async () => SECRET },
    write: { newTag: async () => SECRET }, parts: [{ key: 'export', title: 'Export', settings: [{ key: 'exportFolder', type: 'string' }] }, { key: 'bad', title: 'Bad' }],
    on: () => true, setting: key => logseq.settings[key], say: { log: [{ status: 'info', at: 0, stack: planted.stack, text: SECRET }, { status: SECRET, at: 0, stack: '' }] },
    touch: { facts: async () => ({ canDraw: true, app: '2.0.2', theme: 'dark', window: '1x1 @2', system: '?', language: 'en', installedFrom: 'lsp' }),
      probes: () => [{ name: 'x', ok: true }], plugins: { mine: () => [{ id: 'logseq-plugin', version: '0.8.2' }, { id: SECRET, title: SECRET, version: SECRET }] }, commands: () => [1], command: (key, label, run) => { G.ran = run; }, footprint: () => ({ pageElements: 10 }) },
  };
  const stops = [], consoleWas = { error: console.error, warn: console.warn };
  console.error = (...args) => said.push(args); console.warn = (...args) => said.push(args);
  const document = { scripts: FILES.map(file => ({ src: `lsp://x/${file}?t=1` })) };
  try {
    new Function('window', 'logseq', 'document', fs.readFileSync(path.join(__dirname, '../ground/diagnose.js'), 'utf8'))(window, logseq, document);
    G.diagnose.watch({ onStop: fn => stops.push(fn), listen: (target, type, fn) => { listeners[type] = fn; } });
    G.touch.command('lk-secret-free', SECRET, async () => SECRET); await G.ran();
    await G.write.newTag(SECRET); await G.read.schema(SECRET);
    console.error(`Logseq Plugin: could not open ${SECRET}`, planted, { title: SECRET });
    console.warn(SECRET);
    listeners.error({ message: SECRET, filename: `/Users/${SECRET}/x.js`, error: planted });
    G.diagnose.part(G.parts[1], 'failed', 3, planted);
    G.diagnose.start(100, true);
    const data = await G.diagnose.collect(), text = R.markdown(data, new Date(0));
    for (const word of ['Zebra', 'Quartz', 'Mei', 'Chen']) assert.ok(!text.includes(word), `“${word}” reached the report`);
    assert.match(text, /ground\/touch\.js:40/);       // where it went wrong is kept
    assert.equal(data.graph.counts.pages, 7);
    assert.equal(data.settings.exportFolder, `words, ${7 + SECRET.length} letters`);
    assert.equal(data.ontology.tags, 2); assert.equal(data.ontology.deepest, 2); assert.equal(data.ontology.kinds.other, 1);
    assert.ok(data.timing.writes.some(one => one.name === 'newTag') && data.timing.commands.some(one => one.name === 'lk-secret-free'));
    assert.ok(data.health?.score >= 0 || R.health(data).score >= 0);
  } finally { for (const stop of stops) stop(); Object.assign(console, consoleWas); }
  assert.ok(said.length >= 2, 'the console was still told');
});

test('times are summed up by name, with their percentiles', () => {
  assert.deepEqual(R.stats([]), { n: 0, p50: null, p95: null, max: null });
  const m = R.Meter(3); for (const ms of [1, 2, 3, 100]) m.add('tags', ms); m.add('tags', 4, true);
  const [one] = m.list();
  assert.equal(one.calls, 5); assert.equal(one.failed, 1); assert.equal(one.total, 110); assert.equal(one.max, 100);
});
test('the ontology’s shape counts depth, several parents and loops', () => {
  const got = R.shapeOf([{ id: 1, parents: [] }, { id: 2, parents: [1] }, { id: 3, parents: [1, 2] }, { id: 4, parents: [5] }, { id: 5, parents: [4] }]);
  assert.deepEqual({ ...got }, { tags: 5, top: 1, deepest: 3, severalParents: 1, loops: 1, widest: 2 });
});
test('the health score loses points by its rules and says why', () => {
  assert.equal(R.health({}).score, 100);
  const h = R.health({ parts: [{ state: 'failed' }], startup: { took: 4000 }, runtime: { lag: { p95: 300, max: 100 } }, timing: { reads: [{ name: 'tags', p95: 900, failed: 0 }] } });
  assert.equal(h.score, 100 - 10 - 5 - 8 - 4); assert.equal(h.grade, 'C');
  assert.ok(h.areas.find(a => a.area === 'Start').why.some(w => /failed to start/.test(w)));
});
test('a frame of Logseq’s own main.js is not taken for the plugin’s', () => {
  const stack = 'Error\n    at a (lsp://logseq.com/static/js/main.js:17451:3)\n    at b (lsp://logseq.com/external/plugin/main.js?t=1:40:2)';
  assert.deepEqual(R.where(stack, ['main.js'], [], 'lsp://logseq.com/external/plugin/'), ['main.js:40']);
});
test('the comparison with the plugin off is shown with what the plugin adds, and costs points when large', () => {
  const baseline = { at: 0, version: '1.0.0', on: { visits: { 'open the journals': 900 }, query: 40, stall: 5, longTasks: 2, elements: 900, memoryMB: 120 }, off: { visits: { 'open the journals': 400 }, query: 38, stall: 3, longTasks: 1, elements: 700, memoryMB: 110 } };
  const data = { environment: { version: '1.0.0' }, baseline }, text = R.markdown(data, new Date(60000));
  assert.match(text, /\| open the journals \| 900 ms \| 400 ms \| \+500 ms \(\+125%\) \|/);
  assert.ok(R.health(data).areas.find(a => a.area === 'Speed').why.some(w => /500 ms longer/.test(w)));
  assert.match(R.markdown({ environment: {} }), /Not measured: Logseq could not be timed/);
});

// From the owner's report of 3 December 2026: plugin installed from a release (its version kept as "v0.19.0"), the timer late
// 42 times with no long task at all, and the comparison's off side the same.
const owner = () => ({ environment: { version: '0.19.0', up: 69500 }, graph: { reachable: true }, parts: [], probes: [], tests: [], log: [],
  runtime: { lag: { n: 98, p50: 0.7, p95: 542.2, max: 590.4 }, stalls: { over100: 42, over1000: 0 }, longTasks: { count: 0, total: 0 } },
  baseline: { at: 0, version: 'v0.19.0', on: { visits: { 'open the journals': 141 }, query: 6.7, stall: 1.1, longTasks: 0, elements: 1799, memoryMB: 170 },
    off: { visits: { 'open the journals': 94 }, query: 7.6, stall: 834.3, longTasks: 0, elements: 1779, memoryMB: 168 } } });
test('a version is said one way, whether kept as v0.19.0 or 0.19.0', () => {
  assert.equal(R.version('v0.19.0'), '0.19.0'); assert.equal(R.version('0.19.0'), '0.19.0'); assert.equal(R.version(''), '?'); assert.equal(R.version('vx'), '?');
  assert.doesNotMatch(R.markdown(owner(), new Date(60000)), /this report is of/);
  assert.match(R.markdown({ ...owner(), environment: { version: '0.19.2' } }, new Date(60000)), /this report is of 0\.19\.2: measure again/);
});
test('late ticks with no long task are a window in the background, not a busy page', () => {
  const got = R.health(owner()).areas.find(a => a.area === 'Responsiveness');
  assert.equal(got.got, 15);
  assert.ok(R.findings(owner()).some(f => /no long task.*Not counted/.test(f.text)));
  const md = R.markdown(owner(), new Date(60000));
  assert.match(md, /The page stall with the plugin off is not a busy page: the ticks came late with no long task/);
});
test('late ticks with long tasks still count as a busy page', () => {
  const busy = { ...owner(), runtime: { ...owner().runtime, longTasks: { count: 4, total: 1600 } } };
  assert.equal(R.health(busy).areas.find(a => a.area === 'Responsiveness').got, 7);
  assert.ok(!R.findings(busy).some(f => /Not counted/.test(f.text)));
});
test('the task and heading keys are kept as fixed words, and a press that changed nothing says why', () => {
  const press = (more = {}) => ({ key: 'Cmd-Return', ago: 4, where: 'a bullet being written', selected: 0, lists: [], action: '', bullet: true, ran: null, before: 'none', after: 'todo', ...more });
  const kept = R.keys({ presses: [press(), press({ key: 'Cmd-Dr. Mei Chen', where: 'Divorce lawyer', lists: ['pageSearchHashtag', 'plugin lk-tagging', 'Mei Chen’s list'], action: 'Mei Chen', ran: 'Mei', before: 'Waiting for Mei', after: 'done' })],
    inForce: { task: '⌘↩', headings: ['⌘0', '⌘1', 'none', 'Mei Chen’s own key!'], sharing: [{ id: 'plugin.other/make-task', key: '⌘↩' }, { id: 'Mei Chen', key: '⌘1' }] } });
  assert.doesNotMatch(JSON.stringify(kept), /Mei|Divorce|Waiting/);
  assert.deepEqual(kept.presses[1], { key: 'other', ago: 4, where: 'other', selected: 0, lists: ['pageSearchHashtag', 'plugin lk-tagging', 'other'], action: 'other', bullet: true, ran: null, before: 'other', after: 'done' });
  assert.deepEqual(kept.inForce, { task: '⌘↩', headings: ['⌘0', '⌘1', 'none', 'other'], sharing: [{ id: 'plugin.other/make-task', key: '⌘↩' }, { id: 'other', key: '⌘1' }] });
  const says = more => R.pressSays(R.keys({ presses: [press(more)] }).presses[0]);
  assert.equal(says(), 'worked');
  assert.equal(says({ after: 'none', action: 'pageSearchHashtag' }), 'changed nothing: Logseq had a list open in the bullet (pageSearchHashtag), and it gives this key to that list');
  assert.equal(says({ after: 'none', lists: ['plugin lk-sheet'] }), 'changed nothing: something stood open (plugin lk-sheet)');
  assert.equal(says({ after: 'none' }), 'changed nothing: Logseq saw the key, and the status stayed as it was');
  assert.match(says({ before: 'unknown', after: 'doing' }), /^cannot be told/);
  assert.match(says({ before: 'unknown', after: 'doing', action: 'pageSearch' }), /^cannot be told whether the status changed; Logseq had a list open in the bullet \(pageSearch\)/);
  assert.equal(says({ bullet: false, before: null, after: null }), 'no bullet was being written or selected');
  assert.match(says({ after: null }), /^not read yet/);
  assert.equal(says({ key: 'Cmd-2', before: '2', after: '2', ran: true }), 'worked');   // already that heading
  assert.equal(says({ key: 'Cmd-0', before: '3', after: 'none', ran: true }), 'worked');
  assert.equal(says({ key: 'Cmd-2', before: 'unknown', after: '2', ran: true }), 'worked');   // a heading needs no before
  assert.equal(says({ key: 'Cmd-2', before: 'none', after: 'none', ran: false }), 'changed nothing: Logseq saw the key and did not run the plugin’s command for it');
  assert.equal(says({ key: 'Cmd-2', before: 'none', after: 'none', ran: true }), 'changed nothing: the plugin’s command ran, and the heading stayed as it was');
});
test('the report tells of a key that changed nothing, of a key not as it comes and of a command on the same key', () => {
  const stuck = { key: 'Cmd-Return', ago: 3, where: 'a bullet being written', selected: 0, lists: [], action: '', bullet: true, ran: null, before: 'none', after: 'none' };
  const keys = R.keys({ presses: [stuck, { ...stuck, ago: 2 }], inForce: { task: 'none', headings: ['⌘0', '⌘1', '⌘2', 'none', '⌘4', '⌘5', '⌘6'], sharing: [{ id: 'plugin.other/make-task', key: '⌘↩' }] } });
  const notes = R.findings({ keys }).map(one => one.text);
  assert.deepEqual(notes, ['Key Cmd-Return changed nothing: Logseq saw the key, and the status stayed as it was (2 times).', 'Logseq’s key for a task (“Rotate the TODO state”) is unset, not ⌘↩.',
    'Heading keys not as the plugin gives them (⌘0 to ⌘6): heading 3: unset.', 'Another command has the key ⌘↩: plugin.other/make-task.']);
  const text = R.markdown({ keys });
  assert.match(text, /## The task key and the heading keys/); assert.match(text, /\| Cmd-Return \| 3 s ago \| a bullet being written \| 0 \| — \| — \| — \| none \| none \| changed nothing: Logseq saw the key/);
  for (const task of ['⌘↩', '⌃↩']) assert.deepEqual(R.findings({ keys: R.keys({ presses: [], inForce: { task, headings: ['⌘0', '⌘1', '⌘2', '⌘3', '⌘4', '⌘5', '⌘6'], sharing: [] } }) }), []);
  assert.match(R.markdown({}), /## The task key and the heading keys/);
});
