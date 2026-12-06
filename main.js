/* Loaded last. The three things Logseq gives a plugin only once: the settings list (a switch for each part), the start (each
   part in turn, one failing leaving the rest running) and the clean-up (every part that began, in reverse). */
(function () {
const G = window.PluginDoor;
const bases = [];
logseq.useSettingsSchema([
  { key: 'partsHeading', type: 'heading', default: null, title: 'What runs', description: 'Each part of the plugin, on or off. A change takes effect after the plugin is reloaded.' },
  ...G.parts.map(part => ({ key: part.key + 'On', type: 'boolean', default: part.defaultOn !== false, title: part.title, description: part.about })),
  ...G.parts.flatMap(part => part.settings || []).map(({ button, ...one }) => one),   // a button beside a setting is the plugin's own page's: Logseq is handed data only
]);
// On a cold start Logseq starts a plugin before the graph's database is up: wait for the first read that answers.
async function graphReady() {
  for (let tries = 0; tries < 150; tries++) {
    try { await logseq.DB.datascriptQuery('[:find ?t :where [?t :db/ident :logseq.class/Tag]]'); return true; } catch (error) { await new Promise(resolve => setTimeout(resolve, 200)); }
  }
  return false;
}
async function main() {
  /* A copy installed through Logseq's "Install plugin from GitHub release" runs on another address than Logseq's own page unless
     the box named "effect" was ticked in that window: Logseq's installer writes that box into the installed package.json over
     the "effect" this plugin asks for there (read in Logseq 2.0.2's own code, 27 November 2026), so nothing the plugin does can
     give it the reach. Without it no part can draw: the one notice says what to do, stays until it is closed, and nothing starts. */
  try { void window.parent.document; } catch (error) {
    G.say('Logseq Plugin is not running: Logseq installed it without letting it draw on Logseq’s own page. Uninstall it, then install it again with “Install plugin from GitHub release”, and tick the box named “effect” in that window before you press Install.', 'error', true);
    return;
  }
  // Loaded again, a still copy of the look and the pieces stands until the new start shows its own (F140, touch.leave).
  logseq.beforeunload(async () => { G.touch.leave(); for (const base of bases.splice(0).reverse()) await base.stop(); });
  /* Everything the start draws comes in at once (F140): the sheets wait unapplied, each piece put into Logseq's window waits out
     of sight, and once the parts have started and every piece they read for is in (at most 1.5 s), all of it is shown in one
     frame. */
  G.styles.wait();
  const begun = G.touch.starting(), t0 = Date.now();
  try {
    // What stands whichever parts run: the look's ground, the pieces of the node, and Logseq's editor asked for.
    const root = G.base('ground'); bases.push(root);
    G.diagnose.watch(root);
    G.diagnose.stopper(async () => { for (const base of bases.splice(0).reverse()) await base.stop(); });   // the comparison's plugin off
    root.style('look', G.look.faces() + G.look.TOKENS + G.look.PRESS + G.menu.CSS + G.undo.CSS + G.ask.CSS + G.line.CSS + G.node.CSS + G.listview.CSS + G.adding.CSS + G.pick.CSS + G.timeline.CSS + G.table.CSS + G.touch.OPENED + G.touch.MARKS + G.touch.MENDS + G.touch.FILL + G.empty.CSS);
    G.diagnose.mark('styles in');
    const ready = await graphReady(); G.diagnose.mark('graph ready');
    if (!ready) G.say('Logseq Plugin needs a DB graph open. It starts its parts anyway; if they stay empty, reload the plugin once the graph is open.', 'warning');
    // A promise the plugin let fall is said in the console with the plugin's name, never as a red box over the page.
    root.listen(window, 'unhandledrejection', event => { console.error('Logseq Plugin: a step failed', event.reason); event.preventDefault(); });
    G.touch.editor.start(); root.onStop(() => G.touch.editor.stop());
    root.onStop(G.touch.here());
    root.onStop(G.touch.handOver());
    G.empty.start(root, { atRest: G.setting('calm-empties') !== false });
    G.node.once(root);
    root.onStop(G.touch.goes());
    G.touch.addresses(root);
    G.touch.hiddenToggles(root);
    G.touch.menuDress(root);
    G.diagnose.mark('parts starting');
    for (const part of G.parts) {
      if (!G.on(part.key)) { G.diagnose.part(part, 'off'); continue; }
      const base = G.base(part.key); bases.push(base); const began = Date.now();
      try { await part.start(base); if (part.stop) base.onStop(() => part.stop()); G.started.push(part); G.diagnose.part(part, 'started', Date.now() - began); }
      catch (error) { G.diagnose.part(part, 'failed', Date.now() - began, error); console.error(`Logseq Plugin: ${part.title} could not start`, error); G.say(`${part.title} could not start. The other parts run.`, 'warning'); await base.stop(); }
    }
    G.diagnose.mark('parts started');
    await begun.settle();
    G.diagnose.mark('settled');
    G.diagnose.start(Date.now() - t0, true);
  } finally { begun.show(() => G.styles.show()); }   // whatever failed, nothing stays out of sight
}
logseq.ready(main).catch(error => console.error('Logseq Plugin: could not start', error));
})();
