/* BESIDE: Logseq's own screens, quieted, each as the plugin drew them before the rebuild (the owner chose each, 25 November
   2026), each switched off on its own in the settings (SAID). Stylesheets written in the ground (touch.CALM); beside them only
   the press that opens a sidebar page's properties, the timing of a notice, the dot while the keys are free, the finished tasks found, the kinds of Favorites and Recent in the left sidebar and the plugin's places at its top. */
(function () {
const G = window.PluginDoor;
const SAID = { ready: 'A small dot at the top left while no bullet is being written: two-key shortcuts (g o, u p) work then', finished: 'Finished tasks faint, done or canceled', overdue: 'A Deadline or Scheduled day already past in a soft red, on a task not finished', search: 'Logseq’s own search in the sidebar, in the plugin’s look', colors: 'A bullet’s right-click menu without the colours and heading sizes', pictures: 'A picture’s words as large as the page’s, in grey, and a hairline round it', floats: 'Logseq’s menus, pop-ups and windows on the plugin’s glass', bar: 'The top bar: fewer buttons', title: 'A page’s title: a step smaller', add: '“Add property” as quiet words', actions: 'A page’s title without “Add icon” and “Set property” under the pointer', pills: 'A bullet’s properties as one quiet line', empties: 'How many of a bullet’s properties are empty: a faint number after its tags (off: only under the pointer)', side: 'The right sidebar flat on the page’s ground, a page in it with its properties open', table: 'Logseq’s tables, quieter' , left: 'The left sidebar quiet: a mark before each line, Ontology and Todo at the top, Recent in its groups', chrome: 'Logseq’s search button and its ? left out (the plugin’s Search stands in)', today: 'A journal day without Logseq’s DOING and Scheduled and Deadline lists', files: 'A file link (a PDF) in the words’ colour and underlined, not blue', quotes: 'A quote from a PDF with a quotation mark for its bullet and its page quietly after it', times: 'A task without the time spent at the end of its line', notices: 'A notice as a small capsule at the bottom, a narrow card at the bottom right when it is long, staying long enough to read' };
G.part({
  key: 'calm', title: 'Calm look', about: 'Logseq’s own top bar, titles, properties and tables drawn more quietly.',
  /* After the switches, which properties take a line of their own under a bullet, where the rest run across the page (the
     owner, 5 December 2026: "add both"): those of words, and those named. The names take effect as they are left (liveText). */
  settings: [...Object.entries(SAID).map(([key, title]) => ({ key: 'calm-' + key, type: 'boolean', default: true, title, description: '' })),
    { key: 'ownLineText', type: 'boolean', default: false, title: 'Text properties on a line of their own', description: 'Off unless switched on. A property that holds words (a note, a remark) starts a new line under its bullet and has that line to itself; the others stand across the page.' },
    { key: 'readyAt', type: 'enum', enumChoices: ['Left', 'Center', 'Right'], enumPicker: 'radio', default: 'Left', title: 'Where the dot stands', description: 'The dot that says the keys are free: at the left of the top bar after the menu button, in its middle, or at its right before the search.' },
    { key: 'finishedNames', type: 'string', default: '', title: 'Statuses that count as done', description: 'Names of statuses of your own, with commas between them, for example: Shipped, Paid. A task with one of them is faint and leaves Todo, as a Done one does. Done and Canceled always count.' },
    { key: 'ownLineNames', type: 'string', default: '', title: 'Properties on a line of their own', description: 'Names of properties, with commas between them, for example: Notes, Address. Each has a line to itself under a bullet; the others stand across the page. Empty: none.' }],
  liveText: ['ownLineNames', 'finishedNames'],   // readyAt, a choice, takes effect as it is chosen, as a switch does
  start(base) {
    for (const key of Object.keys(SAID)) if (G.setting('calm-' + key) !== false) base.style('calm-' + key, G.touch.CALM[key]);
    // A page in the sidebar shows its properties open, and its name in the section's head opens it.
    const ownNames = String(G.setting('ownLineNames') || '').split(',').map(name => name.trim()).filter(Boolean), ownText = G.setting('ownLineText') === true;
    if (G.setting('calm-pills') !== false && (ownNames.length || ownText)) { base.style('own-lines', G.touch.ownLineCss(ownNames, ownText)); G.touch.ownLines(base, ownNames); }   // only where the properties run across the page: without the quiet line Logseq gives each row a line anyway
    if (G.setting('calm-pills') !== false) G.touch.valueButtons(base);   // a button after a node, a day or a choice, in the quiet line of properties
    if (G.setting('calm-side') !== false) base.onStop(G.touch.sidePages());
    if (G.setting('calm-quotes') !== false) base.onStop(G.touch.quotePages());
    if (G.setting('calm-floats') !== false) base.onStop(G.touch.destroying());
    if (G.setting('calm-search') !== false) base.onStop(G.touch.nativeSearchGroups());
    if (G.setting('calm-notices') !== false) base.onStop(G.touch.notices(G.look.NOTICE));
    if (G.setting('calm-ready') !== false) base.onStop(G.touch.ready(String(G.setting('readyAt') || 'Left').toLowerCase()));
    // Which tasks are finished is read for the fade and for the overdue days (a finished task's day stays plain): either switch reads it.
    if (G.setting('calm-finished') !== false || G.setting('calm-overdue') !== false) { const names = String(G.setting('finishedNames') || '').split(',').map(name => name.trim()).filter(Boolean); base.onStop(G.touch.finished(() => G.read.finished(names))); }
    if (G.setting('calm-left') !== false) base.onStop(G.touch.sideKinds({ favorite: G.read.favoriteKinds, recent: G.read.recentKinds }));
    // The top rows of the left sidebar marked, and the plugin's Ontology and Todo after Logseq's own (the owner, 28 November 2026:
    // "then put ontology, todos in that section as well"), each where its part is on.
    const run = name => () => G.touch.commands().find(one => one.name === name)?.run();
    const places = [{ key: 'ontology', word: 'Ontology', open: run('lk-ontology'), side: run('lk-ontology-side'), path: 'lk-ontology' }, { key: 'todo', word: 'Todo', open: run('lk-todo'), side: run('lk-todo-side'), path: 'lk-todo-page' }];
    if (G.setting('calm-left') !== false) base.onStop(G.touch.sideNav(places.filter(place => G.on(place.key))));
  },
});
})();
