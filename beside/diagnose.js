/* BESIDE: Diagnostics. "Diagnostics: copy the plugin’s health report" in the command palette runs the plugin's self-check and puts one report on
   the clipboard: versions, what started and what failed, counts of the graph, what the plugin relies on in Logseq's page, small
   read-only self-tests, where in its code it showed notices and met errors, with a note at the top for the model that reads it.
   The same, saved as a file, is the second command. Private by construction (core/diagnose.js): nothing in it needs to be read
   before it is shared. */
(function () {
const G = window.PluginDoor, R = G.report;
const KEY = 'diagnose';
async function make() {
  G.say('Diagnostics: checking the plugin…', 'info', false, KEY);
  const data = await G.diagnose.collect();
  const found = R.findings(data), problems = found.filter(one => one.level === 'problem').length;
  return { text: R.markdown(data, new Date()), problems, notes: found.length - problems };
}
const said = ({ problems, notes }, how) => `${how}: ${problems ? `${problems} problem${problems === 1 ? '' : 's'}` : 'no problem'}${notes ? `, ${notes} note${notes === 1 ? '' : 's'}` : ''} found. Paste it to a language model.`;
G.part({
  key: 'diagnose', title: 'Diagnostics', about: 'Diagnostics: a self-check of the plugin as one report to paste to a language model (command palette).',
  start(base) {
    if (G.diagnose.compared?.()) G.say('Diagnostics: the comparison with the plugin off is done. “Diagnostics: copy the plugin’s health report” holds it.', 'success', false, KEY);
    const run = async (into) => {
      try {
        const made = await make();
        if (into === 'file') {
          const saved = await G.touch.save(`logseq-plugin-diagnostic-${new Date().toISOString().slice(0, 10)}.md`, made.text, '');
          if (saved) G.say(said(made, `Saved ${saved.path}`), made.problems ? 'warning' : 'success', false, KEY); else G.say('Diagnostics: not saved', 'info', false, KEY);
        } else if (await G.touch.copy(made.text)) G.say(said(made, 'Report copied'), made.problems ? 'warning' : 'success', false, KEY);
        else G.say('The clipboard could not be reached. Use “Diagnostics: save the plugin’s health report as a file”.', 'warning', false, KEY);
      } catch (error) { console.error('Logseq Plugin: the diagnostic report could not be made', error); G.say('The diagnostic report could not be made.', 'error', false, KEY); }
    };
    G.touch.command('lk-diagnose-copy', 'Diagnostics: copy the plugin’s health report', () => run('clipboard'));
    G.touch.command('lk-diagnose-save', 'Diagnostics: save the plugin’s health report as a file', () => run('file'));
    /* The plugin against itself switched off: about a minute, then the plugin restarts and the next report holds the result. */
    G.touch.command('lk-diagnose-compare', 'Diagnostics: measure how much the plugin slows Logseq (about a minute)', async () => {
      try { await G.diagnose.compare(words => G.say(words, 'info', true, KEY)); }
      catch (error) { console.error('Logseq Plugin: the comparison could not be made', error); G.say('Diagnostics: the comparison could not be made. Reload the plugin if a part is missing.', 'error', false, KEY); }
    });
  },
});
})();
