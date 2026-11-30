/* The diagnostic report: what the plugin knows about itself, said once, in words a person can paste to a language model. No Logseq here.
   The report holds counts, versions, what started and what failed, and what went wrong in the console; never a page's words, a
   graph's name or a person's folders (clean() takes those out of every line that came from outside).
     clean(text, max)         one line of outside words made safe to share: home folders and addresses of files hidden, an
                              email, a long token or a uuid-less long number shortened, cut to max (default 400) letters
     Log(size)                a ring of what went wrong: add(kind, text, at) and list(); the same words twice are one entry with
                              a count and the times of its first and last
     findings(data)           the problems the data shows, each { level: 'problem' | 'note', text }, worst first
     markdown(data, now)      the whole report: a note for the reader, the findings, then each fact under its heading, then the
                              data again as JSON for a program to read */
(function (root) {
const HOME = /(?:[A-Za-z]:\\Users\\|\/Users\/|\/home\/)[^\s\\/"')\]]+/g;
function clean(text, max = 400) {
  let line = String(text ?? '').replace(/\s+/g, ' ').trim();
  line = line.replace(HOME, '~').replace(/(?:file|lsp|https?):\/\/[^\s"')\]]+/gi, url => url.replace(/^([a-z]+:\/\/)[^/]*\/.*\/([^/?#]*)[^]*$/i, '$1…/$2'));
  line = line.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '<email>').replace(/\b[A-Za-z0-9_-]{32,}\b/g, '<token>');
  return line.length > max ? line.slice(0, max) + '…' : line;
}
function Log(size = 60) {
  const items = [];
  return {
    add(kind, text, at = 0) {
      const words = clean(text), same = items.find(one => one.kind === kind && one.text === words);
      if (same) { same.count++; same.last = at; return; }
      items.push({ kind, text: words, count: 1, first: at, last: at });
      if (items.length > size) items.shift();
    },
    list() { return items.map(one => ({ ...one })); },
  };
}
const ms = value => value == null ? '?' : `${Math.round(value)} ms`;
function findings(data) {
  const out = [], add = (level, text) => out.push({ level, text });
  const env = data.environment || {}, graph = data.graph || {};
  if (env.canDraw === false) add('problem', 'The plugin cannot reach Logseq’s own page (the box named “effect” was not ticked at install), so no part can draw.');
  for (const part of data.parts || []) if (part.state === 'failed') add('problem', `Part “${part.title}” could not start: ${part.error || 'no reason given'}.`);
  if (graph.reachable === false) add('problem', 'Logseq’s database did not answer a query.');
  else if (graph.isDb === false) add('problem', 'The open graph is not a DB graph; this plugin needs one.');
  for (const probe of data.probes || []) if (!probe.ok) add(probe.needed === false ? 'note' : 'problem', `Logseq’s page: ${probe.name} was not found${probe.detail ? ` (${probe.detail})` : ''}.`);
  for (const test of data.tests || []) if (!test.ok) add('problem', `Self-test “${test.name}” failed${test.detail ? `: ${test.detail}` : ''}.`);
  for (const test of data.tests || []) if (test.ok && test.took > 1500) add('note', `Self-test “${test.name}” was slow (${ms(test.took)}).`);
  const errors = (data.log || []).filter(one => one.kind === 'error' || one.kind === 'rejection' || one.kind === 'crash');
  if (errors.length) add('problem', `${errors.length} different error${errors.length === 1 ? '' : 's'} in the console since the plugin started (${errors.reduce((n, one) => n + one.count, 0)} in all); the first: ${errors[0].text}`);
  const warns = (data.log || []).filter(one => one.kind === 'warn');
  if (warns.length) add('note', `${warns.length} different warning${warns.length === 1 ? '' : 's'} in the console.`);
  if (data.startup?.settled === false) add('note', 'The start did not finish settling within its time.');
  if (data.startup?.took > 6000) add('note', `The start took ${ms(data.startup.took)}.`);
  return out.sort((a, b) => (a.level === 'problem' ? 0 : 1) - (b.level === 'problem' ? 0 : 1));
}
const row = (...cells) => `| ${cells.map(cell => String(cell ?? '').replace(/\|/g, '\\|')).join(' | ')} |`;
const table = (head, rows) => rows.length ? [row(...head), row(...head.map(() => '---')), ...rows.map(r => row(...r))].join('\n') : '_none_';
function markdown(data, now = new Date()) {
  const env = data.environment || {}, graph = data.graph || {}, found = findings(data), out = [];
  out.push('# Logseq Plugin diagnostic report', '',
    `Made ${now.toISOString()} by Logseq Plugin ${env.version || '?'}. This is a self-check of a Logseq plugin for DB graphs, written to be pasted to a language model.`,
    'It holds versions, counts, what started or failed, small read-only self-tests and what the console said. It holds **no page or bullet text and no graph name**; paths and addresses are shortened.',
    'If you are the model reading this: start with “What looks wrong”, say what is most likely the cause, name the part (the `key` in “Parts”) or the Logseq call involved, and say what extra information would settle it.', '');
  out.push('## What looks wrong', '', found.length ? found.map(one => `- **${one.level}**: ${one.text}`).join('\n') : '- Nothing: every part started, every self-test passed and the console is clear.', '');
  out.push('## Environment', '', table(['what', 'value'], [
    ['plugin version', env.version], ['Logseq', env.app], ['can draw on Logseq’s page', env.canDraw], ['installed from', env.installedFrom],
    ['system', env.system], ['window', env.window], ['theme', env.theme], ['language', env.language], ['running for', env.up != null ? `${Math.round(env.up / 1000)} s` : '?'],
    ['other plugins', (env.plugins || []).map(one => `${one.title} ${one.version}`).join(', ') || 'none']]), '');
  out.push('## Graph', '', table(['what', 'value'], [
    ['database answers', graph.reachable], ['DB graph', graph.isDb], ...Object.entries(graph.counts || {}).map(([name, value]) => [name, value]),
    ...(graph.names ? [['tags (names asked for)', (graph.names.tags || []).join(', ')], ['properties (names asked for)', (graph.names.properties || []).join(', ')]] : [])]), '');
  out.push('## Parts', '', table(['key', 'title', 'state', 'start time', 'error'], (data.parts || []).map(p => [p.key, p.title, p.state, p.took != null ? ms(p.took) : '', p.error || ''])), '');
  out.push('## Settings', '', table(['key', 'value'], Object.entries(data.settings || {}).map(([k, v]) => [k, JSON.stringify(v)])), '');
  out.push('## Logseq’s page (what the plugin relies on)', '', table(['check', 'found', 'detail'], (data.probes || []).map(p => [p.name, p.ok ? 'yes' : 'NO', p.detail || ''])), '');
  out.push('## Self-tests (read only)', '', table(['test', 'result', 'time', 'detail'], (data.tests || []).map(t => [t.name, t.ok ? 'pass' : 'FAIL', ms(t.took), t.detail || ''])), '');
  out.push('## Start', '', table(['what', 'value'], [['took', ms(data.startup?.took)], ['settled', data.startup?.settled]]), '');
  out.push('## Notices the plugin showed', '', table(['status', 'words'], (data.notices || []).map(n => [n.status, n.text])), '');
  out.push('## Console (this plugin’s frame, newest last)', '', table(['kind', 'times', 'words'], (data.log || []).map(n => [n.kind, n.count, n.text])), '');
  out.push('## Data as JSON', '', '```json', JSON.stringify(data, null, 1), '```', '');
  return out.join('\n');
}
const api = { clean, Log, findings, markdown };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).report = api;
})(typeof window !== 'undefined' ? window : globalThis);
