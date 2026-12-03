/* BESIDE: Diagnostics. One command, "Diagnostics: Run health check and copy to clipboard", in the command palette. It gathers what
   the plugin knows of itself since it started (versions, what started and what failed, counts of the graph, what the plugin
   relies on in Logseq's page, small read-only self-tests, where in its code it showed notices and met errors), then times
   Logseq with the plugin on and with it off (about a minute, ground/diagnose.js), and puts the one report on the clipboard, with
   a note at the top for the model that reads it; the plugin then starts again. Where the clipboard cannot be reached the report
   is offered as a file. Private by construction (core/diagnose.js): nothing in it needs to be read before it is shared. */
(function () {
const G = window.PluginDoor, R = G.report;
const KEY = 'diagnose';
const said = ({ problems, notes }, how) => `${how}: ${problems ? `${problems} problem${problems === 1 ? '' : 's'}` : 'no problem'}${notes ? `, ${notes} note${notes === 1 ? '' : 's'}` : ''} found. Paste it to a language model.`;
G.part({
  key: 'diagnose', title: 'Diagnostics', about: 'Diagnostics: one health check of the plugin, with what it costs Logseq, copied as a report to paste to a language model (command palette).',
  start(base) {
    const run = async () => {
      try {
        G.say('Diagnostics: checking the plugin…', 'info', true, KEY);
        const data = await G.diagnose.collect();   // while every part runs: the comparison below ends with them stopped
        await G.diagnose.compare(words => G.say(words, 'info', true, KEY), async result => {
          if (result) data.baseline = result;
          const found = R.findings(data), problems = found.filter(one => one.level === 'problem').length;
          const made = { text: R.markdown(data, new Date()), problems, notes: found.length - problems }, less = result ? '' : ' Logseq could not be timed with the plugin off this time.';
          if (await G.touch.copy(made.text)) return G.say(said(made, 'Report copied') + less, made.problems ? 'warning' : 'success', false, KEY);
          const saved = await G.touch.save(`logseq-plugin-diagnostic-${new Date().toISOString().slice(0, 10)}.md`, made.text, '');
          if (saved) G.say(said(made, `The clipboard could not be reached. Saved ${saved.path}`) + less, made.problems ? 'warning' : 'success', false, KEY);
          else G.say('Diagnostics: the clipboard could not be reached, and the report was not saved.', 'warning', false, KEY);
        });
      } catch (error) { console.error('Logseq Plugin: the diagnostic report could not be made', error); G.say('The diagnostic report could not be made. Reload the plugin if a part is missing.', 'error', false, KEY); }
    };
    G.touch.command('lk-diagnose-copy', 'Diagnostics: Run health check and copy to clipboard', run);
  },
});
})();
