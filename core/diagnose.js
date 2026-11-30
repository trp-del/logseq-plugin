/* The diagnostic report: what the plugin knows about itself, in words a person can paste to a language model. No Logseq here.
   Private by construction, not by scrubbing: nothing that came from outside is copied into the report as words. Each line is a
   number, a yes or no, a fixed phrase written here or in the plugin's code, or a place in the plugin's own files. An error is kept
   as its kind (TypeError…, from a fixed list), a fixed phrase when its words match one the JavaScript engine itself says (the
   names inside withheld), and where in the plugin it was thrown and said; whatever else it said is dropped, never shortened.
     where(stack, files, skip)  the places in the plugin's own files a stack passes through, at most three ("ground/touch.js:120"),
                                leaving out the files in skip; a frame in any other file (Logseq's, a path on the disk) is left out
     shape(error, files)        { name, what, at }: an error, or anything thrown, as the report may hold it
     setting(value)             a setting's value as the report may hold it: true, false, a number or null as they are; words,
                                a list or an object only as their kind and size ("words, 12 letters")
     Log(size)                  a ring of what went wrong: add(kind, { name, what, at, said }, time) and list(); the same entry
                                twice is one, counted, with the times of its first and last
     findings(data)             the problems the data shows, each { level: 'problem' | 'note', text }, worst first
     markdown(data, now)        the whole report: a note for the reader, the findings, each fact under its heading, then the data
                                again as JSON */
(function (root) {
const NAMES = new Set(['Error', 'TypeError', 'RangeError', 'ReferenceError', 'SyntaxError', 'EvalError', 'URIError', 'AggregateError', 'DOMException',
  'AbortError', 'NotAllowedError', 'SecurityError', 'NotFoundError', 'InvalidStateError', 'QuotaExceededError', 'TimeoutError', 'NetworkError', 'DataCloneError']);
// What the engine and the browser themselves say, each with the fixed phrase kept in its place. Anything else is withheld.
const ENGINE = [
  [/^Cannot read propert(?:y|ies) of undefined/, 'Cannot read properties of undefined'],
  [/^Cannot read propert(?:y|ies) of null/, 'Cannot read properties of null'],
  [/^Cannot set propert(?:y|ies) of (?:undefined|null)/, 'Cannot set properties of undefined or null'],
  [/is not a function$/, '… is not a function'],
  [/is not defined$/, '… is not defined'],
  [/is not iterable/, '… is not iterable'],
  [/is not a constructor/, '… is not a constructor'],
  [/^Assignment to constant variable/, 'Assignment to constant variable'],
  [/^Maximum call stack size exceeded/, 'Maximum call stack size exceeded'],
  [/^Unexpected (?:token|end of)/, 'Unexpected token (a parse failed)'],
  [/^(?:Failed to fetch|Load failed|NetworkError)/, 'A network request failed'],
  [/aborted/i, 'Aborted'],
  [/timed? ?out/i, 'Timed out'],
  [/^Invalid time value/, 'Invalid time value'],
  [/^Invalid array length/, 'Invalid array length'],
  [/Document is not focused/, 'Document is not focused (clipboard)'],
  [/permission denied|not allowed/i, 'Not allowed by the browser'],
  [/cross-origin|Blocked a frame/i, 'Blocked between frames (cross-origin)'],
];
const FRAME = /\(?((?:[a-z][\w+.-]*:\/\/)?[^\s()]+?):(\d+):\d+\)?\s*$/i;
function where(stack, files = [], skip = []) {
  const out = [];
  for (const line of String(stack || '').split('\n')) {
    const m = FRAME.exec(line.trim()); if (!m) continue;
    const path = m[1].split(/[?#]/)[0];
    const file = files.find(one => path === one || path.endsWith('/' + one));
    if (!file || skip.includes(file)) continue;
    const place = `${file}:${m[2]}`;
    if (!out.includes(place)) out.push(place);
    if (out.length === 3) break;
  }
  return out;
}
function shape(error, files = []) {
  const raw = error && typeof error === 'object' ? error : { message: error };
  const name = NAMES.has(raw.name) ? raw.name : (raw instanceof Error || raw.stack ? 'Error (another kind)' : 'Not an error object');
  const message = String(raw.message ?? '');
  const what = message ? (ENGINE.find(([test]) => test.test(message))?.[1] || '(its words are withheld)') : '';
  return { name, what, at: where(raw.stack, files) };
}
function setting(value) {
  if (value == null || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) return value ?? null;
  if (typeof value === 'string') return value ? `words, ${value.length} letters` : 'empty';
  if (Array.isArray(value)) return `a list of ${value.length}`;
  return typeof value === 'object' ? `an object of ${Object.keys(value).length} keys` : typeof value;
}
function Log(size = 60) {
  const items = [];
  const keyOf = (kind, entry) => JSON.stringify([kind, entry.name || '', entry.what || '', entry.at || [], entry.said || []]);
  return {
    add(kind, entry, at = 0) {
      const key = keyOf(kind, entry), same = items.find(one => one.key === key);
      if (same) { same.count++; same.last = at; return; }
      items.push({ key, kind, name: entry.name || '', what: entry.what || '', at: [...(entry.at || [])], said: [...(entry.said || [])], count: 1, first: at, last: at });
      if (items.length > size) items.shift();
    },
    list() { return items.map(({ key, ...one }) => ({ ...one, at: [...one.at], said: [...one.said] })); },
  };
}
const ms = value => value == null ? '?' : `${Math.round(value)} ms`;
const errorWords = one => [one.name, one.what].filter(Boolean).join(': ') || 'an error';
const place = one => [one.at?.length ? `thrown at ${one.at.join(' ← ')}` : '', one.said?.length ? `said at ${one.said.join(' ← ')}` : ''].filter(Boolean).join('; ');
function findings(data) {
  const out = [], add = (level, text) => out.push({ level, text });
  const env = data.environment || {}, graph = data.graph || {};
  if (env.canDraw === false) add('problem', 'The plugin cannot reach Logseq’s own page (the box named “effect” was not ticked at install), so no part can draw.');
  for (const part of data.parts || []) if (part.state === 'failed') add('problem', `Part “${part.title}” could not start: ${part.error ? `${errorWords(part.error)}${place(part.error) ? ` (${place(part.error)})` : ''}` : 'no reason given'}.`);
  if (graph.reachable === false) add('problem', 'Logseq’s database did not answer a query.');
  for (const probe of data.probes || []) if (!probe.ok) add(probe.needed === false ? 'note' : 'problem', `Logseq’s page: ${probe.name} was not found${probe.detail ? ` (${probe.detail})` : ''}.`);
  for (const test of data.tests || []) if (!test.ok) add('problem', `Self-test “${test.name}” failed${test.error ? `: ${errorWords(test.error)}${place(test.error) ? ` (${place(test.error)})` : ''}` : test.detail ? `: ${test.detail}` : ''}.`);
  for (const test of data.tests || []) if (test.ok && test.took > 1500) add('note', `Self-test “${test.name}” was slow (${ms(test.took)}).`);
  const errors = (data.log || []).filter(one => one.kind !== 'warn');
  if (errors.length) add('problem', `${errors.length} different error${errors.length === 1 ? '' : 's'} since the plugin started (${errors.reduce((n, one) => n + one.count, 0)} in all); the first: ${errorWords(errors[0])}${place(errors[0]) ? ` (${place(errors[0])})` : ''}.`);
  const warns = (data.log || []).filter(one => one.kind === 'warn');
  if (warns.length) add('note', `${warns.length} different warning${warns.length === 1 ? '' : 's'} since the plugin started.`);
  if (data.startup?.took > 6000) add('note', `The start took ${ms(data.startup.took)}.`);
  return out.sort((a, b) => (a.level === 'problem' ? 0 : 1) - (b.level === 'problem' ? 0 : 1));
}
const row = (...cells) => `| ${cells.map(cell => String(cell ?? '').replace(/\|/g, '\\|')).join(' | ')} |`;
const table = (head, rows) => rows.length ? [row(...head), row(...head.map(() => '---')), ...rows.map(r => row(...r))].join('\n') : '_none_';
function markdown(data, now = new Date()) {
  const env = data.environment || {}, graph = data.graph || {}, found = findings(data), out = [];
  out.push('# Logseq Plugin diagnostic report', '',
    `Made ${now.toISOString()} by Logseq Plugin ${env.version || '?'}, a plugin for Logseq DB graphs (source: ${env.source || '?'}). This is its self-check, written to be pasted to a language model.`,
    'It is private by construction: it holds versions, counts, yes and no, fixed phrases and places in the plugin’s own files (`file:line`), and no words from the graph, the console or the notices. An error’s own words are withheld unless they are one of the JavaScript engine’s fixed phrases.',
    'If you are the model reading this: start with “What looks wrong”, say what is most likely the cause, name the part (the `key` in “Parts”) and the `file:line` involved, and say what would settle it. The places refer to the plugin’s source at the version above.', '');
  out.push('## What looks wrong', '', found.length ? found.map(one => `- **${one.level}**: ${one.text}`).join('\n') : '- Nothing: every part started, every self-test passed and nothing went wrong in the console.', '');
  out.push('## Environment', '', table(['what', 'value'], [
    ['plugin version', env.version], ['Logseq', env.app], ['can draw on Logseq’s page', env.canDraw], ['installed from', env.installedFrom],
    ['system', env.system], ['window', env.window], ['theme', env.theme], ['language', env.language], ['running for', env.up != null ? `${Math.round(env.up / 1000)} s` : '?'],
    ['other plugins running', env.others ?? '?']]), '');
  out.push('## Graph (counts only)', '', table(['what', 'value'], [['database answers', graph.reachable], ...Object.entries(graph.counts || {})]), '');
  out.push('## Parts', '', table(['key', 'title', 'state', 'start time', 'error'], (data.parts || []).map(p => [p.key, p.title, p.state, p.took != null ? ms(p.took) : '', p.error ? `${errorWords(p.error)} ${place(p.error)}`.trim() : ''])), '');
  out.push('## Settings (words and lists only as their size)', '', table(['key', 'value'], Object.entries(data.settings || {}).map(([k, v]) => [k, JSON.stringify(v)])), '');
  out.push('## Logseq’s page (what the plugin relies on)', '', table(['check', 'found', 'detail'], (data.probes || []).map(p => [p.name, p.ok ? 'yes' : 'NO', p.detail || ''])), '');
  out.push('## Self-tests (read only)', '', table(['test', 'result', 'time', 'detail'], (data.tests || []).map(t => [t.name, t.ok ? 'pass' : 'FAIL', ms(t.took), t.error ? `${errorWords(t.error)} ${place(t.error)}`.trim() : t.detail || ''])), '');
  out.push('## Start', '', table(['what', 'value'], [['took', ms(data.startup?.took)], ['settled', data.startup?.settled]]), '');
  out.push('## Notices the plugin showed (where in the code, not their words)', '', table(['status', 'times', 'said at'], (data.notices || []).map(n => [n.status, n.count, n.said.join(' ← ')])), '');
  out.push('## Errors and warnings since the start (newest last)', '', table(['kind', 'times', 'error', 'thrown at', 'said at'], (data.log || []).map(n => [n.kind, n.count, [n.name, n.what].filter(Boolean).join(': '), n.at.join(' ← '), n.said.join(' ← ')])), '');
  out.push('## Data as JSON', '', '```json', JSON.stringify(data, null, 1), '```', '');
  return out.join('\n');
}
const api = { where, shape, setting, Log, findings, markdown };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).report = api;
})(typeof window !== 'undefined' ? window : globalThis);
