/* What Update plugins brought that Logseq has not said itself, in one line. No Logseq here.
   said(before, now, market) takes the plugins loaded from a folder as they were and as they are, each { id, title, version },
   and those Logseq's own updater could not update: { failed: [{ title, why }] }. It answers the notice: which folder plugins
   now run another version, which are up to date, which plugin could not be updated. '' when there is nothing to say. Of a
   marketplace plugin that was updated or was up to date nothing is said: Logseq's updater says each itself (the owner, 28
   November 2026: "i get 2 notices").
   plain(why) why a plugin could not be updated, in everyday words: the ground's own reasons as they are, the refusals of
   Logseq's updater that are known said plainly, anything else "Logseq could not update it". Logseq's own error words never
   reach the notice (the owner, 24 November 2026, of such words: "what is this"); the part writes them to the console. */
(function (root) {
const at = one => `${one.title}${one.version ? ' ' + one.version : ''}`;
const OURS = ['no answer from Logseq', 'it names no GitHub repository to update from', 'this Logseq lends plugins no updater', 'GitHub did not answer'];
function plain(why) {
  const words = String(why || '').trim();
  if (!words || OURS.includes(words)) return words;
  if (/release-asset-not-found/i.test(words)) return 'its newest release holds no file to install';
  if (/github\.com|ENOTFOUND|ECONN|ETIMEDOUT|EAI_AGAIN|net::|network|fetch|time[d ]?out/i.test(words)) return 'GitHub did not answer';
  return 'Logseq could not update it';
}
function said(before = [], now = [], market = {}) {
  const was = new Map(before.map(one => [one.id, one.version || '']));
  const here = now.filter(one => was.has(one.id));
  const changed = here.filter(one => (one.version || '') !== was.get(one.id)).map(one => `${one.title} ${was.get(one.id) || 'no version'} to ${one.version || 'no version'}`);
  const same = here.filter(one => (one.version || '') === was.get(one.id)).map(at);
  const failed = (market.failed || []).map(one => `${one.title}${plain(one.why) ? ' (' + plain(one.why) + ')' : ''}`);
  const parts = [];
  if (changed.length) parts.push('Plugins updated: ' + changed.join(', '));
  if (same.length) parts.push((changed.length ? 'Up to date: ' : 'Plugins up to date: ') + same.join(', '));
  if (failed.length) parts.push('Could not be updated: ' + failed.join(', '));
  return parts.join('. ');
}
const api = { said, plain };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).update = api;
})(typeof window !== 'undefined' ? window : globalThis);
