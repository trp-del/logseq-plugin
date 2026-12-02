/* BESIDE: update plugins. "u p", in the way of Logseq's own "t p" for its plugins page, or Update plugins in the command palette,
   brings every plugin Logseq runs to its newest: a notice says at once that it has begun, and one line then says what that brought.
   - The plugins Logseq installed from its marketplace or from a GitHub release (its own list of them): each is handed to Logseq's
     own updater, the one behind "Check update" on a plugin's card, which fetches a newer release when there is one, as 0.5.17 did
     (the owner, 26 November 2026: "u p is still not working. look to pre 0.6.0 to find it correctly used").
   - The plugins Logseq loads from a folder: Logseq loads each one once, when it starts, so what was put into the folder
     afterwards (a new release) waits for the next start. Logseq loads them again from their folders, this one last. */
(function () {
const G = window.PluginDoor;
// The notice says in plain words why a plugin could not be updated (core/update.js); Logseq's own words are kept here.
/* Every notice of an update carries one key, so each takes the place of the one before: "Updating plugins…" and what it
   brought never stand together. */
const say = (words, status) => G.say(words, status, false, 'update');
const noted = market => { for (const one of market?.failed || []) if (one.why && G.update.plain(one.why) !== one.why) console.warn(`Logseq Plugin: ${one.title} could not be updated, in Logseq’s own words:`, one.why); return market; };
/* What Logseq has not said takes the place of "Updating plugins…". With nothing left to say, that notice goes by itself:
   closing it here took Logseq's own notice with it as it appeared (tried by hand, 28 November 2026). */
const brought = (before, now, market) => {
  const words = G.update.said(before, now, noted(market));
  if (words) say(words, market.failed?.length ? 'warning' : 'success');
};
G.part({
  key: 'update', title: 'Update plugins', about: 'u p: every plugin is brought to its newest: those Logseq installed (from its marketplace or a GitHub release) are updated by Logseq\'s own updater, those from a folder are loaded again.',
  settings: [{ key: 'autoUpdateOn', type: 'boolean', default: false, title: 'Update itself', description: 'Off unless switched on. Twenty seconds after start, and every six hours after, this plugin asks Logseq\'s own updater for a newer release of itself and, when there is one, Logseq puts it in and loads it. Only a copy installed from a GitHub release can: one loaded from a folder is updated by what is put in the folder.' }],
  start(base) {
    const kept = G.touch.plugins.took();   // left by the reload that started this very run: what came before it
    if (kept) {
      // This plugin was updated from its release (Logseq loaded the new copy) or loaded again from its folder: say what came.
      brought(kept.list || [], G.touch.plugins.mine(), kept.market || {});
    }
    let running = false;
    /* The release is the update (the owner, 29 November 2026: no step by hand after a release): a copy installed from a GitHub
       release asks Logseq's updater for itself, quietly. Nothing is said when it is already the newest; a newer one is put in
       by Logseq, which loads it, and the next start says what came (the same words as Update plugins). */
    const self = async () => {
      if (running || !G.on('autoUpdate')) return;
      running = true;
      try {
        await G.touch.plugins.self();
      } catch (error) { console.error('Logseq Plugin: could not look for a newer release of itself', error); }
      finally { running = false; }
    };
    const first = setTimeout(self, 20000), every = setInterval(self, 6 * 3600 * 1000);
    base.onStop(() => { clearTimeout(first); clearInterval(every); });
    G.touch.command('lk-update-plugins', 'Update plugins', async () => {
      say('Updating plugins…', 'info');   // at once: Logseq's updater may take a minute a plugin. A press while it runs is told the same, and starts nothing
      if (running) return;
      running = true;
      try {
        const fromRelease = await G.touch.plugins.market(), market = await G.touch.plugins.updates(fromRelease);
        const mine = G.touch.plugins.mine().filter(one => !fromRelease.some(other => other.id === one.id));
        if (!mine.length) { if (!fromRelease.length) say('No plugin to update.', 'success'); else brought([], [], market); return; }
        G.touch.plugins.keep({ list: mine, market });
        await G.touch.plugins.reload(mine.map(one => one.id));
      } catch (error) { console.error('Logseq Plugin: the plugins could not be updated', error); say('The plugins could not be updated.', 'error'); }
      finally { running = false; }
    }, 'u p');
  },
});
})();
