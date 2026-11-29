/* BESIDE: headings by key (the owner, 29 November 2026: "shortcut like cmd-1, cmd-2 for headings. Cmd-0 would make plain").
   Cmd-1 to Cmd-6 (Ctrl away from the Mac) make the bullet being written, or the bullets selected, a heading of that size; Cmd-0
   makes them plain. Logseq's own property is set (heading, a whole number 1 to 6), so it reads as one made from its own menu.
   Logseq binds none of these keys; each can be changed in Logseq's own keyboard settings. */
(function () {
const G = window.PluginDoor;
const LEVELS = [0, 1, 2, 3, 4, 5, 6];
G.part({
  key: 'headings', title: 'Headings by key', about: 'Cmd-1 to Cmd-6 make the bullet a heading, Cmd-0 makes it plain.',
  start(base) {
    for (const level of LEVELS) {
      const label = level ? `Heading ${level}` : 'Plain text (no heading)';
      G.touch.command(`lk-heading-${level}`, label, async () => {
        try { await G.write.setHeading(level); } catch (error) { G.say(`${label}: ${String(error?.message || error)}`, 'error'); }
      }, `mod+${level}`, 'global');
    }
  },
});
})();
