/* BESIDE: Quiet. A bullet or a page starts a focus session in Quiet, the menu bar app of the calm system (trp-del/quiet), which
   keeps no tasks of its own: they live here (the owner, 12 December 2026: "quiet is all about the experience, not the setup").
   "Focus in Quiet" (the command, the bullet's menu, the page's menu) hands Quiet the bullet's words, or the page's name, as the
   sentence it starts from, and nothing else: apps, sites and things to open, kept first in four properties, were cut the same day
   (the owner: "This is getting unwieldy", then "yes, cut it down"). Nothing is read from the page and nothing is written.
   Quiet is reached by its own link, quiet://begin?intention=… (Quiet's README), opened the way the plugin opens any app's
   address. Quiet shows its start window with that sentence, and nothing starts until Begin is pressed there. */
(function () {
const G = window.PluginDoor;

// The bullet's words as a sentence: a link's own words kept, its address and Logseq's markup left out.
const sentence = words => String(words || '')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[\[([^\]]*)\]\]/g, '$1').replace(/https?:\/\/[^\s)\]>"']+/g, '')
  .replace(/\s+/g, ' ').trim();
const link = intention => 'quiet://begin' + (intention ? '?intention=' + encodeURIComponent(intention) : '');

async function focus({ uuid, page } = {}) {
  const R = G.read;
  // A page's menu names the page; a bullet's gives its uuid; the command takes the bullet being written or the page on screen.
  const named = typeof page === 'string' ? await R.opened(page) : page;
  const at = uuid || named?.uuid || await G.touch.actingNode();
  const node = at && await R.node(String(at));
  if (!node) { G.say('Focus in Quiet: open a page or choose a bullet first.', 'warning'); return; }
  const me = (await R.describe([node.id])).get(node.id) || {};
  await G.touch.openUrl(link(sentence(me.words)));
}

G.part({
  key: 'quiet', title: 'Focus in Quiet',
  about: 'Starts a focus session in Quiet from a bullet or a page: its words become the sentence Quiet starts from.',
  start(base) {
    G.touch.command('lk-quiet-focus', 'Focus in Quiet', () => focus().catch(error => G.say(`Focus in Quiet: ${String(error?.message || error)}`, 'error')));
    G.touch.menuItem('Focus in Quiet', where => focus(where).catch(error => G.say(`Focus in Quiet: ${String(error?.message || error)}`, 'error')));
  },
});
G.quiet = { link, sentence };   // for the checks
})();
