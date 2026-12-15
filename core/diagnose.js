/* The diagnostic report: what the plugin knows about itself, in words a person can paste to a language model. No Logseq here.
   Private by construction, not by scrubbing: nothing that came from outside is copied into the report as words. Each line is a
   number, a yes or no, a fixed phrase written here or in the plugin's code, or a place in the plugin's own files. An error is kept
   as its kind (TypeError…, from a fixed list), a fixed phrase when its words match one the JavaScript engine itself says (the
   names inside withheld), and where in the plugin it was thrown and said; whatever else it said is dropped, never shortened.
     where(stack, files, skip, root)  the places in the plugin's own files a stack passes through, at most three ("ground/touch.js:120"),
                                leaving out the files in skip; a frame in any other file (Logseq's, a path on the disk) is left out.
                                root: the plugin's folder as its scripts are addressed; with it, only a frame under it counts
     shape(error, files)        { name, what, at }: an error, or anything thrown, as the report may hold it
     setting(value)             a setting's value as the report may hold it: true, false, a number or null as they are; words,
                                a list or an object only as their kind and size ("words, 12 letters")
     Log(size)                  a ring of what went wrong: add(kind, { name, what, at, said }, time) and list(); the same entry
                                twice is one, counted, with the times of its first and last
     findings(data)             the problems the data shows, each { level: 'problem' | 'note', text }, worst first
     stats(samples)             { n, p50, p95, max } of a list of times in ms
     Meter(keep)                times kept by name (a read, a write, a command, a call to Logseq): add(name, ms, failed) and
                                list(): { name, calls, failed, p50, p95, max, total } each, of the last keep calls' times
     shapeOf(tags)              the outline of tags, as counts only: { tags, top, deepest, severalParents, loops, widest }
     keys(raw)                  the presses of the task key and the heading keys, and the keys in force, as the report may
                                hold them: fixed words, Logseq's own names of lists and commands, a status or a heading level
     pressSays(press)           what one press came to: 'worked', or why it changed nothing
     health(data)               a score out of 100 and a grade, from five areas each with its points and the reasons it lost any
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
function where(stack, files = [], skip = [], root = '') {
  const out = [];
  for (const line of String(stack || '').split('\n')) {
    const m = FRAME.exec(line.trim()); if (!m) continue;
    const path = m[1].split(/[?#]/)[0];
    const file = files.find(one => root ? path === root + one : path === one || path.endsWith('/' + one));
    if (!file || skip.includes(file)) continue;
    const place = `${file}:${m[2]}`;
    if (!out.includes(place)) out.push(place);
    if (out.length === 3) break;
  }
  return out;
}
function shape(error, files = [], root = '') {
  const raw = error && typeof error === 'object' ? error : { message: error };
  const name = NAMES.has(raw.name) ? raw.name : (raw instanceof Error || raw.stack ? 'Error (another kind)' : 'Not an error object');
  const message = String(raw.message ?? '');
  const what = message ? (ENGINE.find(([test]) => test.test(message))?.[1] || '(its words are withheld)') : '';
  return { name, what, at: where(raw.stack, files, [], root) };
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
const pick = (sorted, q) => sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] : null;
function stats(samples) {
  const sorted = [...samples].filter(Number.isFinite).sort((a, b) => a - b);
  return { n: sorted.length, p50: pick(sorted, 0.5), p95: pick(sorted, 0.95), max: sorted.length ? sorted[sorted.length - 1] : null };
}
function Meter(keep = 200) {
  const by = new Map();
  return {
    add(name, ms, failed = false) {
      let one = by.get(name); if (!one) by.set(name, one = { calls: 0, failed: 0, total: 0, times: [] });
      one.calls++; if (failed) one.failed++; one.total += ms; one.times.push(ms); if (one.times.length > keep) one.times.shift();
    },
    list() {
      return [...by].map(([name, one]) => { const st = stats(one.times); return { name, calls: one.calls, failed: one.failed, p50: st.p50, p95: st.p95, max: st.max, total: one.total }; })
        .sort((a, b) => b.total - a.total);
    },
  };
}
// tags: [{ id, parents: [id] }]. Counts only: no name is read.
function shapeOf(tags) {
  const byId = new Map(tags.map(tag => [tag.id, tag])), kids = new Map();
  for (const tag of tags) for (const up of tag.parents || []) if (byId.has(up)) kids.set(up, (kids.get(up) || 0) + 1);
  let loops = 0;
  const depth = new Map(), visiting = new Set();
  const deep = id => {
    if (depth.has(id)) return depth.get(id);
    if (visiting.has(id)) { loops++; return 0; }
    visiting.add(id);
    const ups = (byId.get(id)?.parents || []).filter(up => byId.has(up));
    const d = ups.length ? 1 + Math.max(...ups.map(deep)) : 0;
    visiting.delete(id); depth.set(id, d); return d;
  };
  for (const tag of tags) deep(tag.id);
  return { tags: tags.length, top: tags.filter(tag => !(tag.parents || []).some(up => byId.has(up))).length, deepest: tags.length ? Math.max(...depth.values()) + 1 : 0,
    severalParents: tags.filter(tag => (tag.parents || []).filter(up => byId.has(up)).length > 1).length, loops, widest: kids.size ? Math.max(...kids.values()) : 0 };
}
/* The score: five areas, their points summing to 100. Each rule that takes points says why, so a model can weigh the score. */
function health(data) {
  const areas = [], area = (name, points, rules) => { let lost = 0; const why = []; for (const [when, take, words] of rules) if (when) { lost += take; why.push(`−${take}: ${words}`); } areas.push({ area: name, points, got: Math.max(0, points - lost), why }); };
  const parts = data.parts || [], failed = parts.filter(p => p.state === 'failed').length, took = data.startup?.took ?? 0;
  area('Start', 25, [[data.environment?.canDraw === false, 25, 'cannot draw on Logseq’s page'], [failed > 0, Math.min(25, failed * 10), `${failed} part(s) failed to start`],
    [took > 8000, 10, `start took ${Math.round(took)} ms (over 8 s)`], [took > 3000 && took <= 8000, 5, `start took ${Math.round(took)} ms (over 3 s)`]]);
  const missing = (data.probes || []).filter(p => !p.ok && p.needed !== false).length;
  area('Compatibility', 20, [[missing > 0, Math.min(20, missing * 8), `${missing} thing(s) the plugin relies on in Logseq not found`], [data.graph?.reachable === false, 20, 'the database did not answer']]);
  const errors = (data.log || []).filter(one => one.kind !== 'warn').length, warns = (data.log || []).filter(one => one.kind === 'warn').length, testsFailed = (data.tests || []).filter(t => !t.ok).length;
  area('Errors', 20, [[errors > 0, Math.min(15, errors * 5), `${errors} different error(s) since start`], [warns > 0, Math.min(5, warns), `${warns} different warning(s)`], [testsFailed > 0, Math.min(10, testsFailed * 5), `${testsFailed} self-test(s) failed`]]);
  const base = data.baseline, extra = base ? Math.max(0, ...Object.keys(base.on.visits || {}).map(k => (base.on.visits[k] ?? 0) - (base.off.visits?.[k] ?? 0))) : 0;
  const timing = data.timing || {}, slowReads = (timing.reads || []).filter(one => one.p95 > 500).length, slowCommands = (timing.commands || []).filter(one => one.p95 > 1500).length;
  const failedCalls = [...(timing.reads || []), ...(timing.writes || []), ...(timing.queries || [])].reduce((n, one) => n + one.failed, 0), bench = data.bench?.cold ?? 0;
  area('Speed', 20, [[slowReads > 0, Math.min(8, slowReads * 4), `${slowReads} read(s) slower than 500 ms at the 95th percentile`], [slowCommands > 0, Math.min(6, slowCommands * 3), `${slowCommands} command(s) slower than 1.5 s at the 95th percentile`],
    [bench > 2000, 6, `the cold reads benchmark took ${Math.round(bench)} ms (over 2 s)`], [bench > 800 && bench <= 2000, 3, `the cold reads benchmark took ${Math.round(bench)} ms (over 0.8 s)`], [failedCalls > 0, Math.min(6, failedCalls), `${failedCalls} timed call(s) failed`],
    [extra > 300, 6, `opening a page takes ${Math.round(extra)} ms longer with the plugin on`], [extra > 100 && extra <= 300, 3, `opening a page takes ${Math.round(extra)} ms longer with the plugin on`]]);
  const longs = data.runtime?.longTasks || {}, lag = busy(data.runtime?.lag?.p95, longs.count) ? data.runtime?.lag || {} : {}, perMin = longs.count && data.environment?.up ? longs.count / Math.max(1, data.environment.up / 60000) : 0;   // over a minute at least
  area('Responsiveness', 15, [[lag.p95 > 250, 8, `the page stalled ${Math.round(lag.p95)} ms at the 95th percentile`], [lag.p95 > 100 && lag.p95 <= 250, 4, `the page stalled ${Math.round(lag.p95)} ms at the 95th percentile`],
    [lag.max > 2000, 3, `the longest stall was ${Math.round(lag.max)} ms`], [perMin > 5, 4, `${perMin.toFixed(1)} long tasks a minute`]]);
  const score = areas.reduce((n, one) => n + one.got, 0);
  return { score, grade: score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F', areas };
}
/* What the report may hold of the task key and the heading keys: fixed words only. A name of Logseq's (a list, a command, a
   status) is kept where it is letters, digits, dots, slashes and dashes, and is "other" otherwise; a key as its marks. */
const NAME = /^[\w./-]{1,60}$/, MARKS = /^[⌘⇧⌥⌃↩⇥⎋⌫⌦↑↓←→\w ,.\/[\]=;'`\\-]{1,24}$/u;
const name = value => { const said = String(value ?? ''); return NAME.test(said) ? said : said ? 'other' : ''; };
const marks = value => { const said = String(value ?? ''); return MARKS.test(said) ? said : said ? 'other' : 'none'; };
const HELD = new Set(['none', 'unread', 'unknown', 'todo', 'doing', 'done', 'backlog', 'in-review', 'canceled', '1', '2', '3', '4', '5', '6']), held = value => HELD.has(String(value)) ? String(value) : 'other';
function keys(raw) {
  const yes = value => value === true ? true : value === false ? false : null;
  const presses = (Array.isArray(raw?.presses) ? raw.presses : []).slice(-12).map(one => ({
    key: /^(Cmd|Ctrl)-(Return|[0-6])$/.test(one.key) ? one.key : 'other', ago: Number.isFinite(one.ago) ? Math.max(0, Math.round(one.ago)) : null,
    where: ['a bullet being written', 'another field', 'the page'].includes(one.where) ? one.where : 'other', selected: Number.isInteger(one.selected) ? one.selected : null,
    lists: (Array.isArray(one.lists) ? one.lists : []).slice(0, 6).map(said => /^plugin [\w-]{1,40}$/.test(said) ? said : name(said)).filter(Boolean),
    action: name(one.action), bullet: one.bullet !== false, ran: yes(one.ran), before: one.before == null ? null : held(one.before), after: one.after == null ? null : held(one.after) }));
  const force = raw?.inForce || {};
  return { presses, inForce: { task: marks(force.task), headings: (Array.isArray(force.headings) ? force.headings : []).slice(0, 7).map(marks),
    sharing: (Array.isArray(force.sharing) ? force.sharing : []).slice(0, 12).map(one => ({ id: name(one?.id), key: marks(one?.key) })) } };
}
// What one press came to: 'worked', or why it changed nothing, in fixed words.
function pressSays(one) {
  if (!one.bullet) return 'no bullet was being written or selected';
  if (one.after == null) return 'not read yet (the report was made within two seconds of the press)';
  if (one.after === 'unread') return 'the bullet could not be read';
  const digit = /-([0-6])$/.exec(one.key)?.[1];
  if (digit) { if (one.after === (digit === '0' ? 'none' : digit)) return 'worked'; }
  else if (one.before == null || one.before === 'unknown' || one.before === 'unread') return one.action ? `cannot be told whether the status changed; Logseq had a list open in the bullet (${one.action}), and it gives this key to that list`
    : 'cannot be told: the status before the press is not known (the key came at once after Cmd, or within two seconds of the press before)';
  else if (one.after !== one.before) return 'worked';
  if (one.action) return `changed nothing: Logseq had a list open in the bullet (${one.action})${digit ? '' : ', and it gives this key to that list'}`;
  if (one.lists.length) return `changed nothing: something stood open (${one.lists.join(', ')})`;
  if (digit) return one.ran ? 'changed nothing: the plugin’s command ran, and the heading stayed as it was' : 'changed nothing: Logseq saw the key and did not run the plugin’s command for it';
  return 'changed nothing: Logseq saw the key, and the status stayed as it was';
}
function keyFindings(found) {
  const out = [], force = found?.inForce || {};
  if (found?.error) return ['The task key and the heading keys could not be read.'];
  const failed = new Map();
  for (const one of found?.presses || []) { const said = pressSays(one); if (/^changed nothing/.test(said)) { const key = `${one.key} ${said}`; failed.set(key, (failed.get(key) || 0) + 1); } }
  for (const [said, times] of failed) out.push(`Key ${said}${times > 1 ? ` (${times} times)` : ''}.`);
  if (force.task && force.task !== '⌘↩' && force.task !== '⌃↩') out.push(`Logseq’s key for a task (“Rotate the TODO state”) is ${force.task === 'none' ? 'unset' : force.task}, not ⌘↩.`);
  const off = (force.headings || []).map((key, level) => key === `⌘${level}` ? '' : `heading ${level}: ${key === 'none' ? 'unset' : key}`).filter(Boolean);
  if (off.length) out.push(`Heading keys not as the plugin gives them (⌘0 to ⌘6): ${off.join(', ')}.`);
  for (const one of force.sharing || []) out.push(`Another command has the key ${one.key}: ${one.id}.`);
  return out;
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
  for (const one of data.timing?.reads || []) if (one.p95 > 500) add('note', `Read ${one.name} is slow: ${ms(one.p95)} at the 95th percentile over ${one.calls} calls (max ${ms(one.max)}).`);
  for (const one of data.timing?.commands || []) if (one.p95 > 1500) add('note', `Command ${one.name} is slow: ${ms(one.p95)} at the 95th percentile.`);
  for (const one of [...(data.timing?.reads || []), ...(data.timing?.writes || []), ...(data.timing?.commands || [])]) if (one.failed) add('problem', `${one.name} failed ${one.failed} of ${one.calls} times.`);
  if (data.ontology?.loops) add('problem', `The tags’ outline has ${data.ontology.loops} loop(s): a tag under itself through others.`);
  if (!busy(data.runtime?.lag?.p95, data.runtime?.longTasks?.count)) add('note', `The plugin’s timer came late (${ms(data.runtime.lag.p95)} at the 95th percentile) with no long task on Logseq’s page: the page was not busy; Logseq’s window was most likely in the background, where timers are slowed. Not counted as a stall.`);
  else if (data.runtime?.lag?.max > 2000) add('note', `Logseq’s page stalled once for ${ms(data.runtime.lag.max)}.`);
  if (data.runtime?.hiddenTicks) add('note', `${data.runtime.hiddenTicks} timer tick(s) came while Logseq’s page was hidden and were left out of the stalls.`);
  if (data.baseline) for (const k of Object.keys(data.baseline.on.visits || {})) { const d = (data.baseline.on.visits[k] ?? 0) - (data.baseline.off.visits?.[k] ?? 0); if (d > 300) add('note', `The plugin adds ${ms(d)} to “${k}”.`); }
  if (data.startup?.took > 6000) add('note', `The start took ${ms(data.startup.took)}.`);
  for (const said of keyFindings(data.keys)) add('note', said);
  return out.sort((a, b) => (a.level === 'problem' ? 0 : 1) - (b.level === 'problem' ? 0 : 1));
}
const row = (...cells) => `| ${cells.map(cell => String(cell ?? '').replace(/\\/g, '\\\\').replace(/\|/g, '\\|')).join(' | ')} |`;
const table = (head, rows) => rows.length ? [row(...head), row(...head.map(() => '---')), ...rows.map(r => row(...r))].join('\n') : '_none_';
function markdown(data, now = new Date()) {
  const env = data.environment || {}, graph = data.graph || {}, found = findings(data), out = [];
  out.push('# Nodus diagnostic report', '',
    `Made ${now.toISOString()} by Nodus ${env.version || '?'}, a plugin for Logseq DB graphs (source: ${env.source || '?'}). This is its self-check, written to be pasted to a language model.`,
    'It covers the plugin’s health as a whole: a score, the start, the time each read, write, command and query took, a short benchmark, how responsive Logseq’s page was, memory and the plugin’s footprint, and the ontology’s shape. It is private by construction: it holds versions, counts, yes and no, fixed phrases and places in the plugin’s own files (`file:line`), and no words from the graph, the console or the notices. An error’s own words are withheld unless they are one of the JavaScript engine’s fixed phrases.',
    'If you are the model reading this: start with “What looks wrong”, say what is most likely the cause, name the part (the `key` in “Parts”) and the `file:line` involved, and say what would settle it. The places refer to the plugin’s source at the version above.', '');
  out.push('## What looks wrong', '', found.length ? found.map(one => `- **${one.level}**: ${one.text}`).join('\n') : '- Nothing: every part started, every self-test passed and nothing went wrong in the console.', '');
  const h = health(data);
  out.push(`## Health: ${h.score}/100 (${h.grade})`, '', 'Five areas; each rule that took points says why. A = 90 or more, B = 75, C = 60, D = 40.', '',
    table(['area', 'points', 'of', 'why points were lost'], h.areas.map(a => [a.area, a.got, a.points, a.why.join('; ') || '—'])), '');
  out.push('## Environment', '', table(['what', 'value'], [
    ['plugin version', env.version], ['Logseq', env.app], ['can draw on Logseq’s page', env.canDraw], ['installed from', env.installedFrom],
    ['system', env.system], ['window', env.window], ['theme', env.theme], ['language', env.language], ['running for', env.up != null ? `${Math.round(env.up / 1000)} s` : '?'],
    ['other plugins running', env.others ?? '?']]), '');
  const t = data.timing || {}, timingTable = rows => table(['name', 'calls', 'failed', 'p50', 'p95', 'max', 'total'], rows.map(r => [r.name, r.calls, r.failed, ms(r.p50), ms(r.p95), ms(r.max), ms(r.total)]));
  const bl = data.baseline;
  if (bl) {
    const age = Math.round((now.getTime() - bl.at) / 60000), rows = [];
    const add = (what, on, off, unit = 'ms') => { const fmt = v => v == null ? '?' : unit === 'ms' ? ms(v) : `${Math.round(v)}${unit ? ' ' + unit : ''}`; rows.push([what, fmt(on), fmt(off), on == null || off == null ? '?' : `${on - off >= 0 ? '+' : '−'}${fmt(Math.abs(on - off))}${off >= (unit === 'ms' ? 50 : 10) ? ` (${on - off >= 0 ? '+' : '−'}${Math.round(Math.abs(on - off) / off * 100)}%)` : ''}`]); };
    for (const k of Object.keys(bl.on.visits || {})) add(k, bl.on.visits[k], bl.off.visits?.[k]);
    add('Logseq’s smallest query (median of 10)', bl.on.query, bl.off.query); add('page stall over 8 s idle (95th percentile)', bl.on.stall, bl.off.stall);
    add('long tasks over 8 s idle', bl.on.longTasks, bl.off.longTasks, ''); add('elements on the page', bl.on.elements, bl.off.elements, ''); add('memory of the page', bl.on.memoryMB, bl.off.memoryMB, 'MB');
    const was = version(bl.version), timerOnly = ['on', 'off'].filter(side => !busy(bl[side].stall, bl[side].longTasks) || bl[side].hidden);
    out.push('## The plugin on against off (its cost to Logseq)', '', `Measured ${age} min ago with plugin ${was}${was !== version(env.version) ? ` (this report is of ${version(env.version)}: measure again)` : ''}. The same work twice, after a warm round: with every part running, then with every part stopped. A visit is timed until Logseq’s main view is still; each is the median of three. The off side ran second, so anything Logseq kept from the first helps it a little.`, '',
      table(['work', 'plugin on', 'plugin off', 'the plugin adds'], rows), '', ...(timerOnly.length ? [`The page stall with the plugin ${timerOnly.join(' and ')} is not a busy page: ${timerOnly.map(side => bl[side].hidden ? `${bl[side].hidden} tick(s) came while Logseq’s page was hidden` : 'the ticks came late with no long task').join('; ')}. Logseq’s window was most likely in the background then. Keep Logseq in front and measure again for this row.`, ''] : []));
  } else out.push('## The plugin on against off', '', 'Not measured: Logseq could not be timed with the plugin off when this report was made.', '');
  out.push('## Start timeline (ms from the moment the plugin’s frame began to load)', '', table(['moment', 'at'], (data.timeline || []).map(m => [m.name, m.at])), '');
  out.push('## Timing since the start', '', 'Each name is one in the plugin’s code. p50 and p95 are of the last 200 calls; total is all calls.', '',
    '### Reads of the graph', '', timingTable(t.reads || []), '', '### Writes', '', timingTable(t.writes || []), '',
    '### Commands run', '', timingTable(t.commands || []), '', '### Queries to Logseq', '', timingTable(t.queries || []), '');
  const b = data.bench || {};
  out.push('## Benchmark (run with the report, reads only)', '', table(['read', 'cold (nothing kept)', 'warm (kept)'], (b.reads || []).map(r => [r.name, r.failed ? 'FAILED' : ms(r.cold), r.failed ? '' : ms(r.warm)])), '',
    table(['what', 'value'], [['all cold reads', ms(b.cold)], ['all warm reads', ms(b.warm)], ['Logseq round trip, smallest query (p50 / max of 5)', b.roundTrip ? `${ms(b.roundTrip.p50)} / ${ms(b.roundTrip.max)}` : '?']]), '');
  const rt = data.runtime || {}, fp = rt.footprint || {};
  out.push('## Responsiveness and resources', '', table(['what', 'value'], [
    ['page stall, p50 / p95 / max (a 500 ms tick, how late it came)', rt.lag ? `${ms(rt.lag.p50)} / ${ms(rt.lag.p95)} / ${ms(rt.lag.max)} over ${rt.lag.n} ticks` : '?'],
    ['stalls over 100 ms / over 1 s', rt.stalls ? `${rt.stalls.over100} / ${rt.stalls.over1000}` : '?'],
    ['long tasks (over 50 ms) on Logseq’s page since the plugin started, Logseq’s and the plugin’s together', rt.longTasks?.count == null ? 'not measured' : `${rt.longTasks.count}, ${ms(rt.longTasks.total)} in all, p95 ${ms(rt.longTasks.p95)}, max ${ms(rt.longTasks.max)}`],
    ['memory of Logseq’s page, first / now / peak', rt.memory?.nowMB != null ? `${rt.memory.firstMB} / ${rt.memory.nowMB} / ${rt.memory.peakMB} MB` : 'not measured'],
    ['elements on Logseq’s page / of them the plugin’s', `${fp.pageElements ?? '?'} / ${fp.pluginElements ?? '?'}`],
    ['plugin style sheets', fp.sheets != null ? `${fp.sheets}, ${fp.sheetKB} KB` : '?'], ['frames on the page', fp.frames ?? '?'],
    ['listeners the parts hold', rt.base?.listeners ?? '?'], ['keys the plugin keeps in local storage', fp.storedKeys == null ? '?' : `${fp.storedKeys}, ${fp.storedKB ?? '?'} KB`]]), '');
  const o = data.ontology || {};
  out.push('## Your ontology’s shape (counts only)', '', o.error ? `Could not be read: ${errorWords(o.error)}` : table(['what', 'value'], [['tags', o.tags], ['at the top', o.top], ['deepest level', o.deepest], ['tags under more than one tag', o.severalParents],
    ['loops', o.loops], ['most tags under one tag', o.widest], ['properties', o.properties], ['properties by kind', Object.entries(o.kinds || {}).map(([k, n]) => `${k} ${n}`).join(', ')]]), '');
  out.push('## Graph (counts only)', '', table(['what', 'value'], [['database answers', graph.reachable], ...Object.entries(graph.counts || {})]), '');
  out.push('## Parts', '', table(['key', 'title', 'state', 'start time', 'error'], (data.parts || []).map(p => [p.key, p.title, p.state, p.took != null ? ms(p.took) : '', p.error ? `${errorWords(p.error)} ${place(p.error)}`.trim() : ''])), '');
  out.push('## Settings (words and lists only as their size)', '', table(['key', 'value'], Object.entries(data.settings || {}).map(([k, v]) => [k, JSON.stringify(v)])), '');
  out.push('## Logseq’s page (what the plugin relies on)', '', table(['check', 'found', 'detail'], (data.probes || []).map(p => [p.name, p.ok ? 'yes' : 'NO', p.detail || ''])), '');
  out.push('## Self-tests (read only)', '', table(['test', 'result', 'time', 'detail'], (data.tests || []).map(t => [t.name, t.ok ? 'pass' : 'FAIL', ms(t.took), t.error ? `${errorWords(t.error)} ${place(t.error)}`.trim() : t.detail ?? ''])), '');
  const k = data.keys || {}, sec = s => s == null ? '?' : s < 90 ? `${s} s ago` : `${Math.round(s / 60)} min ago`;
  out.push('## The task key and the heading keys', '', k.error ? `Could not be read: ${errorWords(k.error)}` : [
    table(['key', 'in force'], [['a task (Logseq’s “Rotate the TODO state”; ⌘↩ as it comes, ⌃↩ away from the Mac)', k.inForce?.task || '?'], ['headings 0 to 6 (the plugin’s, ⌘0 to ⌘6)', (k.inForce?.headings || []).join(' ') || '?'],
      ...(k.inForce?.sharing || []).map(one => [`also on ${one.key}`, one.id])]), '',
    'The last presses of ⌘↩ and ⌘0 to ⌘6 since the plugin started (twelve at most): before and after are the bullet’s status for ⌘↩ and its heading for a number. To have a key that does nothing explained: press it in a bullet, wait two seconds, then make this report again.', '',
    table(['key', 'when', 'pressed in', 'selected', 'open', 'Logseq’s list', 'the plugin’s command ran', 'before', 'after', 'came to'], (k.presses || []).map(p => [p.key, sec(p.ago), p.where, p.selected ?? '?', p.lists.join(', ') || '—', p.action || '—', p.ran == null ? '—' : p.ran ? 'yes' : 'no', p.before ?? '—', p.after ?? '—', pressSays(p)])),
  ].join('\n'), '');
  out.push('## Start', '', table(['what', 'value'], [['took', ms(data.startup?.took)], ['settled', data.startup?.settled]]), '');
  out.push('## Notices the plugin showed (where in the code, not their words)', '', table(['status', 'times', 'said at'], (data.notices || []).map(n => [n.status, n.count, n.said.join(' ← ')])), '');
  out.push('## Errors and warnings since the start (newest last)', '', table(['kind', 'times', 'error', 'thrown at', 'said at'], (data.log || []).map(n => [n.kind, n.count, [n.name, n.what].filter(Boolean).join(': '), n.at.join(' ← '), n.said.join(' ← ')])), '');
  out.push('## Data as JSON', '', '```json', JSON.stringify(data, null, 1), '```', '');
  return out.join('\n');
}
/* A version as the report says it: "v0.19.0" (as an installed copy keeps it) and "0.19.0" (as a folder's package.json) are the
   same one; anything else is '?'. */
const version = value => { const v = String(value ?? '').trim().replace(/^v(?=\d)/, ''); return /^\d+\.\d+\.\d+$/.test(v) ? v : '?'; };
/* Whether late ticks say the page was busy. A page busy for 50 ms or more leaves a long task each time (tried in Logseq 2.0.2,
   3 December 2026: four 400 ms holds, four stalls and four long tasks). Ticks that came late with no long task at all were
   held back by the window itself (a window in the background has its timers slowed), not by work: they are not counted. */
const busy = (stall, longTasks) => !(stall > 100 && longTasks === 0);
const api = { where, shape, setting, Log, stats, Meter, shapeOf, health, findings, markdown, version, busy, keys, pressSays };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).report = api;
})(typeof window !== 'undefined' ? window : globalThis);
