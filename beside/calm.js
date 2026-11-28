/* BESIDE: Logseq's own screens, quieted, each as the plugin drew them before the rebuild (the owner chose each, 25 November
   2026), each switched off on its own in the settings (SAID). Stylesheets written in the ground (touch.CALM); beside them only
   the press that opens a sidebar page's properties, the timing of a notice and the kinds of Favorites and Recent in the left sidebar. */
(function () {
const G = window.PluginDoor;
const SAID = { floats: 'Logseq’s menus, pop-ups and windows on the plugin’s glass', bar: 'The top bar: fewer buttons', title: 'A page’s title: a step smaller', add: '“Add property” as quiet words', actions: 'A page’s title without “Add icon” and “Set property” under the pointer', pills: 'A bullet’s properties as one quiet line', side: 'The right sidebar flat on the page’s ground, a page in it with its properties open', table: 'Logseq’s tables, quieter' , left: 'The left sidebar quiet: a mark for a page, a property and a tag, Recent in their groups', chrome: 'Logseq’s search button and its ? left out (Search and the corner stand in)', today: 'A journal day without Logseq’s DOING and Scheduled and Deadline lists', times: 'A task without the time spent at the end of its line', notices: 'A notice as a small capsule at the bottom, gone after four seconds' };
G.part({
  key: 'calm', title: 'Logseq, quieted', about: 'Logseq’s own top bar, titles, properties and tables drawn more quietly.',
  settings: Object.entries(SAID).map(([key, title]) => ({ key: 'calm-' + key, type: 'boolean', default: true, title, description: '' })),
  start(base) {
    for (const key of Object.keys(SAID)) if (G.setting('calm-' + key) !== false) base.style('calm-' + key, G.touch.CALM[key]);
    // A page in the sidebar shows its properties open, and its name in the section's head opens it.
    if (G.setting('calm-side') !== false) base.onStop(G.touch.sidePages());
    if (G.setting('calm-notices') !== false) base.onStop(G.touch.notices(G.look.NOTICE));
    if (G.setting('calm-left') !== false) base.onStop(G.touch.sideKinds({ favorite: G.read.favoriteKinds, recent: G.read.recentKinds }));
  },
});
})();
