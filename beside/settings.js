/* PAGE: Preferences (it was "Plugin settings", too near Logseq's own Plugins and Settings; the owner, 3 December 2026: "a simple
   and easy to understand ... settings panel, organized logically"). One page, in groups by what a thing is for: each feature
   is a line with its switch, its name and one sentence saying what it does, and its own options stand under it, indented.
   Hidden menu items come last, each brought back by a press. Found in the commands (a space in Search), in Logseq's top
   right menu, and by g then , outside a bullet. */
(function () {
const G = window.PluginDoor, H = G.hidden;
/* The groups, in the order they stand, by what the person is doing, each with what it holds; a feature named in none goes under
   Other. A name may also be one option of a feature: it then stands in that group, not under its feature, and waits while its
   feature is off (the owner, 7 December 2026, of the page sorted by feature: "the current tabs aren't enough or they don't
   capture things"; the Calm look held twenty-two switches on unrelated things, and tags and properties were split between
   two groups). */
const GROUPS = [
  ['Search and moving around', ['search', 'split', 'graphs', 'glide', 'keys', 'calm-ready', 'readyAt', 'calm-search', 'calm-chrome'], 'search'],
  ['Writing', ['headings', 'dollar', 'hyper', 'names', 'sure'], 'pencil'],
  ['Tags', ['ontology', 'where', 'placing', 'kind', 'place', 'formaliseTagsOn', 'meaningModel'], 'tag'],
  ['Properties', ['formalise', 'propmenu', 'moving', 'calm-pills', 'calm-empties', 'ownLineText', 'ownLineNames', 'calm-add'], 'list-details'],
  ['Tasks', ['todo', 'finishedNames', 'calm-overdue', 'calm-times', 'calm-today'], 'checkbox'],
  ['Pages', ['relations', 'through', 'folded', 'calm-title', 'calm-actions', 'calm-pictures', 'calm-files', 'calm-quotes', 'calm-table', 'calm-side'], 'file-text'],
  ['Look', ['calm', 'calm-bar', 'calm-left', 'calm-floats', 'calm-colors', 'calm-notices'], 'eye'],
  ['Deleting, import and export', ['recycle', 'backups', 'imports', 'export'], 'trash'],
  ['Upkeep and other apps', ['update', 'diagnose', 'filltest', 'outside', 'quiet', 'hidden'], 'settings'],
];
/* A small sketch of each feature, under its name (the owner, 3 December 2026: "add previews of the visual section for each"):
   drawn here in the page's own inks, so it follows the theme and no picture is shipped. Made-up words, never the graph's. */
const r = (...parts) => `<div class="lk-pv-r">${parts.join('')}</div>`;
const t = words => `<span class="lk-pv-t">${words}</span>`, q = words => `<span class="lk-pv-q">${words}</span>`, k = words => `<kbd class="lk-pv-k">${words}</kbd>`;
const dot = '<i class="lk-pv-dot"></i>', ring = '<i class="lk-pv-ring"></i>', chip = (words, more = '') => `<span class="lk-pv-chip${more}">${words}</span>`, btn = words => `<span class="lk-pv-btn">${words}</span>`;
const out = words => `<s class="lk-pv-q">${words}</s>`, faint = words => `<span class="lk-pv-q lk-pv-faint">${words}</span>`, col = cell => `<span class="lk-pv-col">${cell}</span>`;
// a property's name in the face it has on a page, its value beside it (as on the page, not at the far end)
const prop = words => `<span class="lk-pv-q lk-pv-prop">${words}</span>`;
const pop = (...rows) => `<div class="lk-pv-pop">${rows.join('')}</div>`, lit = (...parts) => `<div class="lk-pv-r lk-pv-lit">${parts.join('')}</div>`, in1 = '<i class="lk-pv-in"></i>', gap = '<i class="lk-pv-gap"></i>';
const SKETCH = {
  search: () => pop(r(t('bank')), '<hr>', lit(q('#'), t('<b>Bank</b>'), q('Tag')), r(dot, t('Northwind <b>Bank</b>'), q('Bank')), r(dot, t('Everyday Checking'), q('Northwind <b>Bank</b>'))),
  todo: () => r(q('<b>Overdue</b>')) + r(dot, ring, t('Renew the car insurance'), gap, '<span class="lk-pv-red">Nov 30</span>') + r(q('<b>Any time</b>')) + r(dot, ring, t('Call the bank about the card')),
  split: () => `<div class="lk-pv-two"><div>${r(t('<b>Mortgage</b>'))}${r(dot, t('Paid in December'))}</div><div>${r(t('<b>Northwind Bank</b>'))}${r(dot, t('Everyday Checking'))}</div></div>` + r(k('⌘'), q('click a link: its page opens beside')),
  graphs: () => pop(lit(t('Finance')), r(t('Health')), r(t('House')), r(t('Work'))) + r(k('⌃'), k('Tab'), q('goes through your graphs')),
  glide: () => r(q('Bills / December'), q('↑')) + r(dot, t('Mortgage payment December')) + r(in1, dot, t('Paid from Everyday Checking')),
  keys: () => pop(r(q('<b>Moving around</b>')), r(t('Journals'), gap, k('g'), k('j')), r(t('Todo'), gap, k('g'), k('d')), r(t('Search'), gap, k('⌘K'))) + r(k('⌥'), q('held for a moment')),
  relations: () => r(q('Relations'), '<i class="lk-pv-rule"></i>') + r(q('⌄ <b>Billed by</b>')) + r(in1, dot, t('Electricity, November'), q('Bill payment')) + r(q('⌄ <b>Mentioned in</b>')) + r(in1, dot, t('Call about the card')),
  through: () => r(chip('Billed by', ' lk-pv-on'), chip('Ordered by', ' lk-pv-dash'), chip('Consulted by', ' lk-pv-dash')) + r(dot, t('Electricity, November')) + r(dot, t('Gas, November')),
  place: () => r(t('<b>Nick Wilmers</b>'), gap, q('Person / Entity / Continuant')),
  folded: () => r('<i class="lk-pv-ringed"></i>', t('Kitchen renovation'), q('↳ ○ 2 &nbsp;▣ 3 &nbsp;Dec 8')),
  formalise: () => r(dot, t('Gas bill $45.20 due Dec 20'), q('filled 2')) + r(in1, q('Amount:'), t('45.20'), q('&nbsp; Due:'), t('Dec 20'), chip('Payee: Bright Utilities ?', ' lk-pv-dash')),
  sure: () => r(dot, t('See <u>example.com</u> for the form')) + r(q('a value read plainly from the words is written for you')),
  where: () => r(dot, t('Paid the plumber #')) + pop(lit(t('Continuant')), r(in1, t('Entity')), r(in1, in1, t('Person')), r(t('Occurent')), r(in1, t('Bill payment'))),
  placing: () => r(dot, t('Met the new #Electrician')) + pop(r(q('Put “Electrician” under')), lit(in1, t('Person')), r(in1, t('Organization'))),
  kind: () => r(dot, t('Called [[Bright Utilities]]')) + pop(r(q('“Bright Utilities” is a')), lit(t('Company')), r(t('Person')), r(t('Just a page'))),
  propmenu: () => pop(r(q('<b>From its tags</b>')), lit(t('Amount')), r(t('Due')), '<hr>', r(t('Account')), r(t('Notes'))),
  headings: () => r(k('⌘2'), q('→'), '<span class="lk-pv-t" style="font-size:1.35em;font-weight:600">A heading</span>') + r(k('⌘0'), q('→'), t('A plain bullet')),
  hyper: () => G.setting('linkShortcut') ? r(k(G.esc(G.setting('linkShortcut'))), q('→'), t('[['), gap, q('the list of pages opens')) : '',
  names: () => r(q('You write'), t('paid Wells Fargo'), q('→'), t('paid [[Wells Fargo]]')),
  dollar: () => r(q('You type'), k('$'), q('→'), t('$97.10'), gap, q('not'), '<s class="lk-pv-q">$$97.10$$</s>'),
  ontology: () => `<div class="lk-pv-two"><div>${r(dot, t('Continuant'), gap, q('37'))}${r(in1, dot, t('Entity'), gap, q('17'))}${r(in1, in1, dot, t('Person'), gap, q('2'))}</div><div>${r(dot, t('Occurent'), gap, q('14'))}${r(in1, dot, t('Bill payment'), gap, q('7'))}</div></div>`,
  moving: () => r(chip('Paid by'), q('→'), chip('Payee', ' lk-pv-on'), gap, q('12 values')) + r(btn('Look first'), btn('Move')),
  recycle: () => r(t('Old shopping list'), gap, q('3 days ago'), btn('Restore')) + r(t('Draft letter'), gap, q('last week'), btn('Restore')),
  backups: () => r(t('Old shopping list'), gap, q('kept 27 more days'), btn('Bring back')) + r(q('a copy is kept before every delete for good')),
  imports: () => r(chip('Health'), q('→'), chip('Finance', ' lk-pv-on')) + r(q('Preview:'), t('3 pages added'), q('· 1 already there')) + r(btn('Import')),
  export: () => r(t('Mortgage'), q('→'), chip('PDF'), chip('Markdown')),
  calm: () => r(t('<b>Mortgage</b>')) + r(prop('Amount'), t('2410')) + r(prop('Due'), t('Dec 1')) + r(q('quiet names, no boxes or grey grounds')),
  hidden: () => pop(r(t('Open in sidebar')), r('<s class="lk-pv-q">Copy block embed</s>', gap, q('hidden')), r('<span class="lk-pv-t lk-pv-red">Delete</span>')),
  update: () => r(k('u'), k('p'), q('→'), t('Nodus 0.21.0'), q('updated')),
  diagnose: () => r(q('✓'), t('settings are readable')) + r(q('✓'), t('28 parts started')) + r(btn('Copy report')),
  filltest: () => r(q('✓'), t('212 would be written right')) + r(q('×'), t('9 wrong')) + r(btn('Copy counts')),
  quiet: () => r(t('Write the second chapter'), gap, btn('Focus in Quiet')) + r(q('Quiet opens: I\'m going to write the second chapter')),
  outside: () => pop(r(t('lq bank')), '<hr>', lit(t('Northwind Bank'), gap, q('Bank')), r(t('Everyday Checking'), gap, q('Bank Account'))),
  /* The switches of the Calm look, each with its own sketch under it (the owner, 4 December 2026, of the Appearance group: "add
     visual just like for the rest of settings"). What is left out is struck through; "not" stands before Logseq's own way. */
  'calm-search': () => pop(r(t('bank')), '<hr>', r(q('<b>Pages</b>'), q('2')), lit(q('◇'), t('Northwind <b>Bank</b>')), r(q('•'), t('Called the <b>bank</b> about the card'))),
  'calm-colors': () => pop(r(out('● ● ● ● ● ●'), gap, q('left out')), r(out('H1 &nbsp;H2 &nbsp;H3 &nbsp;H4'), gap, q('left out')), '<hr>', r(t('Open in sidebar')), r(t('Copy block ref'))),
  'calm-pictures': () => '<i class="lk-pv-img"></i>' + r('<span class="lk-pv-q" style="font-size:13px">The kitchen before the work</span>'),
  'calm-floats': () => pop(lit(t('Open in sidebar')), r(t('Copy block ref')), r('<span class="lk-pv-t lk-pv-red">Delete</span>')) + r(q('rounded, on glass, one soft shadow')),
  'calm-bar': () => r(t('☰'), gap, out('Home'), out('←'), out('→'), out('Plugins'), t('···'), t('◫')),
  'calm-title': () => r('<span class="lk-pv-t" style="font-size:20px;line-height:1.3;font-weight:600;letter-spacing:-.015em">Mortgage</span>', gap, q('not'), '<span class="lk-pv-q" style="font-size:25px;line-height:1.2;font-weight:700">Mortgage</span>'),
  'calm-add': () => r(q('Amount'), t('2410')) + r(q('+ Add property'), gap, q('not'), btn('+ Add property')),
  'calm-actions': () => r(out('Add icon'), out('Set property'), gap, q('left out')) + r('<span class="lk-pv-t" style="font-size:16px;font-weight:600">Mortgage</span>'),
  'calm-pills': () => r(dot, t('Electricity, November')) + r(in1, q('Amount:'), t('97.10'), q('&nbsp; Due:'), t('Dec 20'), q('&nbsp; Payee:'), t('Bright Utilities')),
  ownLineText: () => r(dot, t('Electricity, November')) + r(in1, q('Amount:'), t('97.10'), q('&nbsp; Due:'), t('Dec 20')) + r(in1, q('Notes:'), t('paid late, call them about the fee')),
  'calm-empties': () => r(dot, t('Electricity, November'), gap, q('Bill payment'), faint('3')) + r(dot, t('Call the plumber about the leak')) + r(dot, t('Gas, November'), gap, q('Bill payment'), faint('1')),
  'calm-side': () => `<div class="lk-pv-two"><div>${r(t('<b>December</b>'))}${r(dot, t('Paid the mortgage'))}</div><div>${r(t('<b>Mortgage</b>'))}${r(q('Amount'), gap, t('2410'))}${r(q('Due'), gap, t('Dec 1'))}</div></div>`,
  'calm-table': () => `<div class="lk-pv-r" style="border-bottom:1px solid var(--lk-hair)">${q('Name')}${gap}${col(q('Amount'))}${col(q('Due'))}</div>` + r(t('Electricity, November'), gap, col(t('97.10')), col(t('Dec 20'))) + r(t('Gas, November'), gap, col(t('45.20')), col(t('Dec 22'))),
  'calm-left': () => r(q('4'), t('Journals')) + r(q('⸬'), t('Ontology')) + r(q('○'), t('Todo')) + r(q('<b>Recent</b>')) + r(q('◇'), t('Mortgage')) + r(q('#'), t('Bill payment')),
  'calm-chrome': () => r(out('Search'), out('?'), gap, q('left out')),
  'calm-today': () => r(t('<b>Dec 4th, 2026</b>')) + r(dot, t('Paid the mortgage')) + r(out('DOING'), out('Scheduled and Deadline'), gap, q('left out')),
  'calm-files': () => r(dot, t('See <u>Lease 2026.pdf</u>'), gap, q('not'), '<span style="color:#3b82f6">Lease 2026.pdf</span>'),
  'calm-quotes': () => r('<span class="lk-pv-q" style="font:17px/12px Georgia,serif;width:11px;transform:translateY(.28em)">“</span>', q('p. 2'), t('The tenant shall give sixty days’ notice')),
  'calm-times': () => r(dot, ring, t('Renew the car insurance'), gap, out('16d1h')),
  'calm-ready': () => r('<span style="width:6px;height:6px;border-radius:50%;background:#9b9a97;display:inline-block"></span>', q('keys free: g o, u p work'), gap) + r(q('no dot while a bullet is being written'), gap),
  'calm-overdue': () => r(dot, ring, t('Renew the car insurance')) + r(in1, q('Deadline:'), '<span style="color:#e07a7d;text-decoration:underline;text-decoration-color:#f0bcbe;text-underline-offset:3px">Nov 30th, 2026</span>'),
  'calm-notices': () => r(gap, '<span class="lk-pv-cap">Moved 3 tags</span>', gap) + r(gap, q('a short one: gone after four seconds; a long one: a card at the bottom right, up to fifteen'), gap),
};
G.part({
  key: 'settings', title: 'Preferences', about: 'One page: each feature on or off with what it does, its options, and the menu items you have hidden.',
  start(base) {
    /* Logseq's own menu at the top right (···) offers the plugin's places too, each where its own feature is on. It stood in
       the corner's part, which is gone (the owner, 4 December 2026: "you can remove corner menu feature"); here, in the
       part that is always on. */
    const run = name => () => G.touch.commands().find(one => one.name === name)?.run();
    base.style('topitem', '.lk-topitem:hover { background: var(--lk-lit); }');
    base.onStop(G.touch.topMenu([{ word: 'Search', icon: 'search', key: 'search', take: run('lk-search') }, { word: 'Search in the sidebar', icon: 'layout-sidebar-right', key: 'search', take: run('lk-search-side') }, { word: 'Ontology', icon: 'sitemap', key: 'ontology', take: run('lk-ontology') }, { word: 'Untagged pages', icon: 'tag-off', key: 'kind', take: run('lk-untagged') }, { word: 'Todo', icon: 'checkbox', key: 'todo', take: run('lk-todo-side') }, { word: 'Preferences', icon: 'adjustments', key: 'settings', take: run('lk-settings') }].filter(line => G.on(line.key))));
    /* Laid out as the Mac's System Settings (the owner, 3 December 2026: "design it like a macos settings panel"): the groups in a
       list at the left, the one chosen at the right as rounded boxes, a feature a box, its name and what it does at the left
       of each row and its switch at the right, its own options as further rows of the same box. In a narrow place the list
       stands over the boxes. */
    base.style('settings', `
.lk-set-mac { container-type: inline-size; max-width: 54rem; margin: 0; padding: 0 16px 64px 0; font-size: var(--lk-line-size); line-height: var(--lk-line-lead); }
.lk-set-cols { display: flex; align-items: flex-start; gap: 24px; }
.lk-set-side { flex: none; width: 15.5rem; display: flex; flex-direction: column; gap: 2px; position: sticky; top: 8px; }
.lk-set-side button { display: flex; align-items: center; gap: 8px; width: 100%; padding: 5px 8px; border: 0; border-radius: 7px; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.lk-set-side button:hover { background: color-mix(in srgb, var(--lk-text) 5%, transparent); }
.lk-set-side button[aria-current="true"] { background: color-mix(in srgb, var(--lk-text) 10%, transparent); font-weight: 500; }
.lk-set-side button > :first-child { flex: none; width: 18px; height: 22px; display: inline-flex; align-items: center; justify-content: center; color: var(--lk-quiet); }   /* the icon alone, on no ground of its own (the owner, 3 December 2026) */
.lk-set-side button > span:last-child { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lk-set-pane { flex: 1; min-width: 0; }
.lk-set-pane h2 { margin: 4px 0 12px; font-size: 1.15em; font-weight: 600; }
.lk-set-box { margin: 0 0 14px; border: 1px solid var(--lk-hair); border-radius: 10px; background: color-mix(in srgb, var(--lk-text) 3%, transparent); overflow: hidden; }
.lk-set-row { display: flex; align-items: center; gap: 14px; padding: 9px 12px; cursor: default; }
label.lk-set-row { cursor: pointer; }
.lk-set-row + .lk-set-row, .lk-pv + .lk-set-row { border-top: 1px solid var(--lk-hair); }
.lk-set-row > span:first-child { flex: 1; min-width: 0; }
.lk-set-row b { display: block; font-weight: 500; }
.lk-set-row small { display: block; margin-top: 1px; color: var(--lk-quiet); font-size: var(--lk-small); line-height: 1.4; }
.lk-set-row.lk-set-own { padding-left: 26px; }
.lk-set-row.lk-set-own b { font-weight: 400; }
.lk-set-row.lk-set-off b { color: var(--lk-quiet); }
.lk-set-row input[type=text] { flex: none; width: 11rem; max-width: 45%; padding: 3px 8px; border: 1px solid var(--lk-hair); border-radius: 6px; outline: 0; background: color-mix(in srgb, var(--lk-text) 4%, transparent); color: inherit; font: inherit; text-align: right; }
.lk-set-row input[type=text]:focus { border-color: var(--lk-line); }
.lk-set-row select { flex: none; max-width: min(11rem, 45%);   /* as wide as a text field: wider, a long choice squeezed the words beside it to a column a few words wide (review of 8 December 2026) */  padding: 3px 6px; border: 1px solid var(--lk-hair); border-radius: 6px; outline: 0; background: color-mix(in srgb, var(--lk-text) 4%, transparent); color: inherit; font: inherit; }
.lk-set-row select:focus { border-color: var(--lk-line); }
.lk-set-row > small { flex: none; margin: 0; }
/* A choice of a few words: side by side, the chosen one lit, as the Mac's segmented control. */
.lk-set-choice { flex: none; display: inline-flex; gap: 2px; padding: 2px; border-radius: 7px; background: color-mix(in srgb, var(--lk-text) 6%, transparent); }
.lk-set-choice > .lk-btn { padding: 2px 10px; border-radius: 5px; }
.lk-set-choice > .lk-btn.on { background: var(--lk-paper); color: var(--lk-text); box-shadow: 0 1px 2px rgb(0 0 0 / .12); }
/* The switch: a pill with a knob, as the Mac's. */
.lk-switch { flex: none; appearance: none; -webkit-appearance: none; position: relative; width: 36px; height: 21px; margin: 0; border: 0; border-radius: 11px; background: color-mix(in srgb, var(--lk-text) 22%, transparent); cursor: pointer; transition: background .15s; }
.lk-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 17px; height: 17px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0, 0, 0, .3); transition: transform .15s; }
.lk-switch:checked { background: #0a84ff; }
.lk-switch:checked::after { transform: translateX(15px); }
.lk-switch:focus-visible { outline: 2px solid var(--lk-line); outline-offset: 2px; }
.lk-set-own .lk-switch { transform: scale(.86); transform-origin: right center; }
.lk-pv { margin: 0 12px 10px; padding: 8px 10px; border: 1px solid var(--lk-hair); border-radius: 8px; background: var(--lk-page, transparent); font-size: 11.5px; line-height: 1.5; color: var(--lk-quiet); pointer-events: none; user-select: none; overflow: hidden; }
.lk-set-off + .lk-pv { opacity: .5; }
.lk-pv.lk-pv-own { margin-left: 26px; }
.lk-set-loose .lk-set-row.lk-set-own { padding-left: 12px; } .lk-set-loose .lk-pv.lk-pv-own { margin-left: 12px; } .lk-set-loose .lk-set-own b { font-weight: 500; }   /* an option standing in another group than its feature's: a row of its own */
.lk-set-loose > .lk-set-note + .lk-set-row { border-top: 1px solid var(--lk-hair); }   /* an option's sketch, under the option */
.lk-pv.lk-pv-dim { opacity: .5; }
.lk-pv-faint { opacity: .55; font-variant-numeric: tabular-nums; }
.lk-pv-prop { flex: none; width: 5.5em; font-family: var(--lk-prop-face); font-size: .92em; }
.lk-pv-col { flex: none; width: 4.5em; text-align: right; }
.lk-pv-img { display: block; width: 92px; height: 46px; margin: 2px 0 3px; border-radius: 3px; outline: 1px solid var(--lk-hair); outline-offset: -1px; background: linear-gradient(160deg, color-mix(in srgb, var(--lk-text) 14%, transparent), color-mix(in srgb, var(--lk-text) 5%, transparent)); }
.lk-pv-cap { padding: 2px 12px; border-radius: 999px; background: color-mix(in srgb, var(--lk-text) 82%, transparent); color: var(--lk-page, #fff); }
.lk-pv-r { display: flex; align-items: center; gap: 6px; min-height: 19px; white-space: nowrap; }
.lk-pv-t { color: var(--lk-text); } .lk-pv-t b { font-weight: 650; } .lk-pv-q b { font-weight: 600; }
.lk-pv-red { color: #d6453d; }
.lk-pv-dot, .lk-pv-ringed { flex: none; width: 5px; height: 5px; margin: 0 3px; border-radius: 50%; background: var(--lk-bullet, currentColor); opacity: .8; }
.lk-pv-ringed { box-shadow: 0 0 0 3.5px var(--lk-bullet-ring, rgba(128, 128, 128, .25)); margin: 0 5px; }
.lk-pv-ring { flex: none; width: 10px; height: 10px; border: 1.5px solid currentColor; border-radius: 50%; }
.lk-pv-in { flex: none; width: 12px; } .lk-pv-gap { flex: 1; }
.lk-pv-rule { flex: 1; height: 1px; background: var(--lk-hair); }
.lk-pv-k { padding: 0 4px; border: 1px solid var(--lk-hair); border-radius: 4px; font: inherit; font-size: 10.5px; color: var(--lk-quiet); background: none; box-shadow: none; }
.lk-pv-chip { padding: 0 7px; border: 1px solid var(--lk-hair); border-radius: 999px; color: var(--lk-text); }
.lk-pv-chip.lk-pv-on { background: color-mix(in srgb, var(--lk-text) 10%, transparent); }
.lk-pv-chip.lk-pv-dash { border-style: dashed; color: var(--lk-quiet); }
.lk-pv-btn { padding: 0 8px; border-radius: 5px; background: color-mix(in srgb, var(--lk-text) 9%, transparent); color: var(--lk-text); }
.lk-pv-pop { display: inline-block; min-width: 55%; max-width: 100%; margin: 2px 0; padding: 4px 6px; border: 1px solid var(--lk-hair); border-radius: 8px; box-shadow: 0 3px 10px rgba(0, 0, 0, .12); }
.lk-pv-pop hr { margin: 3px -6px; border: 0; border-top: 1px solid var(--lk-hair); }
.lk-pv-pop .lk-pv-r { padding: 0 5px; border-radius: 4px; }
.lk-pv-lit { background: color-mix(in srgb, var(--lk-text) 8%, transparent); }
.lk-pv-two { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; } .lk-pv-two > div + div { border-left: 1px solid var(--lk-hair); padding-left: 10px; }
.lk-set-note { color: var(--lk-quiet); font-size: var(--lk-small); padding: 0 2px 12px; }
.lk-set-box > .lk-set-note { padding: 10px 12px; }
@container (max-width: 34rem) { .lk-set-cols { flex-direction: column; gap: 14px; } .lk-set-side { position: static; width: 100%; flex-direction: row; flex-wrap: wrap; } .lk-set-side button { width: auto; } }
@media (prefers-reduced-motion: reduce) { .lk-switch, .lk-switch::after { transition: none; } }`);
    /* A feature or one of its options switched on or off takes effect at once (it waited for the next start of Logseq): a moment after the last switch
       the plugin loads itself again, as Update plugins does, and this page comes back on the group it showed, where it was scrolled. */
    const seat = G.touch.kept('lk.prefs-seat', null), sat = seat.get(); seat.drop();
    const fresh = sat && Date.now() - sat.at < 20000;
    let chosen = fresh ? Number(sat.pane) || 0 : 0, slid = fresh ? Number(sat.top) || 0 : 0, later = 0;
    const again = () => { clearTimeout(later); later = setTimeout(() => { seat.set({ pane: chosen, top: G.touch.scrolled(), at: Date.now() }); G.touch.plugins.again().catch(error => { console.error('Logseq Plugin: could not load itself again', error); G.say('The switch is kept; it takes effect the next time Logseq starts.', 'warning'); }); }, 900); };
    base.onStop(() => clearTimeout(later));
    // A switch never set reads as its default.
    const on = (key, fallback) => { const value = G.setting(key); return typeof value === 'boolean' ? value : fallback; };
    // What a row says under its name: the description's first whole sentences, up to about a line and a half; "Off unless switched on." and its like are left out (the switch shows it).
    const short = text => { const all = String(text || '').replace(/\b(?:Off unless switched on|On unless switched off)(?:\s*\([^)]*\))?\.\s*/g, '').match(/[^.]+(?:\.(?!\s|$)[^.]*)*\.?/g) || []; let said = ''; for (const one of all) { if (said && (said + one).length > 150) break; said += one; if (said.length >= 70) break; } return said.trim(); };
    const words = (title, about) => `<span><b>${G.esc(title)}</b><small>${G.esc(short(about))}</small></span>`;
    const option = (one, live) => {
      if (one.type === 'boolean') { const lit = on(one.key, one.default === true); return `<label class="lk-set-row lk-set-own${live ? '' : ' lk-set-off'}">${words(one.title, one.description)}<input type="checkbox" role="switch" class="lk-switch" data-key="${G.esc(one.key)}"${lit ? ' checked' : ''}></label>${SKETCH[one.key] ? `<div class="lk-pv lk-pv-own${live && lit ? '' : ' lk-pv-dim'}" aria-hidden="true">${SKETCH[one.key]()}</div>` : ''}`; }
      if (one.type === 'enum' && one.enumPicker === 'radio') { const now = String(G.setting(one.key) ?? one.default ?? ''); return `<div class="lk-set-row lk-set-own${live ? '' : ' lk-set-off'}">${words(one.title, one.description)}<span class="lk-set-choice" role="radiogroup" aria-label="${G.esc(one.title)}">${(one.enumChoices || []).map(word => `<button type="button" role="radio" class="lk-btn lk-low${word === now ? ' on' : ''}" aria-checked="${word === now}" data-choice="${G.esc(one.key)}" data-word="${G.esc(word)}">${G.esc(word)}</button>`).join('')}</span></div>`; }
      if (one.type === 'enum') { const now = G.setting(one.key) ?? one.default; return `<label class="lk-set-row lk-set-own${live ? '' : ' lk-set-off'}">${words(one.title, one.description)}<select data-text="${G.esc(one.key)}">${(one.enumChoices || []).map(c => `<option${c === now ? ' selected' : ''}>${G.esc(c)}</option>`).join('')}</select>${one.button ? `<button type="button" class="lk-btn lk-low" data-act="${G.esc(one.key)}" disabled>${G.esc(one.button.word)}</button>` : ''}</label>`; }
      if (one.key === 'linkShortcut') return `<label class="lk-set-row lk-set-own${live ? '' : ' lk-set-off'}">${words(one.title, one.description)}<input type="text" readonly placeholder="Unassigned" data-link-shortcut value="${G.esc(G.setting(one.key) || one.default)}"></label>`;
      if (one.type === 'string') return `<label class="lk-set-row lk-set-own${live ? '' : ' lk-set-off'}">${words(one.title, one.description)}<input type="text" data-text="${G.esc(one.key)}" value="${G.esc(G.setting(one.key) ?? one.default ?? '')}" spellcheck="false" autocomplete="off"></label>`;
      return '';
    };
    // a feature's options, but those its group stands elsewhere
    let elsewhere = new Set();
    const own = (part, live) => (part.settings || []).filter(one => !elsewhere.has(one.key)).map(one => option(one, live)).join('');
    // options of one feature standing in another group, in one box: while the feature is off they wait for it, and say where it is
    const loose = (part, ones, where) => { const live = G.on(part.key); return `<div class="lk-set-box lk-set-loose">${live ? '' : `<div class="lk-set-note">${G.esc(part.title)} is off (under ${G.esc(where)}), so these wait for it.</div>`}${ones.map(one => option(one, live)).join('')}</div>`; };
    const feature = part => {
      const live = G.on(part.key);
      return `<div class="lk-set-box"><label class="lk-set-row${live ? '' : ' lk-set-off'}">${words(part.title, part.about)}<input type="checkbox" role="switch" class="lk-switch" data-key="${G.esc(part.key + 'On')}" data-part="1"${live ? ' checked' : ''}></label>${SKETCH[part.key] ? `<div class="lk-pv" aria-hidden="true">${SKETCH[part.key]()}</div>` : ''}${own(part, live)}</div>`;
    };
    const draw = el => {
      const parts = G.parts.filter(part => part.key !== 'settings'), by = new Map(parts.map(part => [part.key, part])), placed = new Set(GROUPS.flatMap(([, keys]) => keys));
      const hidden = H.list(G.setting('hiddenItems'));
      const owner = new Map(parts.flatMap(part => (part.settings || []).map(one => [one.key, { part, one }])));
      elsewhere = new Set([...placed].filter(key => !by.has(key) && owner.has(key)));
      const home = key => GROUPS.find(([, keys]) => keys.includes(key))?.[0] || 'Other';
      // a group's html: each feature its box, and options of another feature, one after another, a box of their own
      const html = keys => { const out = []; let run = null; const close = () => { if (run) out.push(loose(run.part, run.ones, home(run.part.key))); run = null; };
        for (const key of keys) { if (by.has(key)) { close(); out.push(feature(by.get(key))); continue; } const found = owner.get(key); if (!found) continue; if (run?.part !== found.part) { close(); run = { part: found.part, ones: [] }; } run.ones.push(found.one); }
        close(); return out.join(''); };
      const panes = [...GROUPS.map(([name, keys, icon]) => ({ name, icon, html: html(keys) })), { name: 'Other', icon: 'dots', html: html(parts.filter(part => !placed.has(part.key)).map(part => part.key)) }].filter(pane => pane.html);
      panes.push({ name: 'Hidden menu items', icon: 'eye-off', html: `<div class="lk-set-note">Right-click a line in one of Logseq’s menus and choose Hide. It is brought back from here.</div><div class="lk-set-box">${hidden.length ? hidden.map(one => `<div class="lk-set-row"><span><b>${G.esc(one.name)}</b></span><small>${G.esc(one.where)}</small><button type="button" class="lk-btn lk-low lk-i-undo" data-back="${G.esc(one.word)}">Bring back</button></div>`).join('') : '<div class="lk-set-note">Nothing is hidden.</div>'}</div>` });
      chosen = Math.max(0, Math.min(chosen, panes.length - 1));
      const pane = panes[chosen];
      el.innerHTML = `<div class="lk-set-mac"><div class="lk-set-cols"><nav class="lk-set-side" aria-label="Preferences">${panes.map((one, i) => `<button type="button" data-pane="${i}"${i === chosen ? ' aria-current="true"' : ''}><span aria-hidden="true">${G.touch.icon(one.icon, 15)}</span><span>${G.esc(one.name)}</span></button>`).join('')}</nav>
<div class="lk-set-pane"><h2>${G.esc(pane.name)}</h2>${pane.html}</div></div></div>`;
      // a button beside a setting (the owner, 6 December 2026: "there should be a button to download next to menu"): what it
      // says is asked of the part, as it may change while the page is open (a download that runs)
      const acts = () => G.parts.flatMap(part => part.settings || []).filter(one => one.button);
      const showActs = () => acts().forEach(async one => { const b = el.querySelector(`[data-act="${one.key}"]`); if (!b) return; const s = await one.button.state(); b.textContent = s.word; b.disabled = !!s.done; if (s.busy) setTimeout(() => b.isConnected && showActs(), 1500); });
      showActs();
      el.onclick = async event => {
        const act = event.target.closest('[data-act]');
        if (act) { event.preventDefault(); const one = acts().find(o => o.key === act.dataset.act); act.disabled = true; const done = one?.button.run(); setTimeout(() => draw(el), 700); await done; draw(el); return; }   // drawn again soon, so the choice it made shows
        const to = event.target.closest('[data-pane]');
        if (to) { chosen = Number(to.dataset.pane) || 0; draw(el); el.querySelector('[aria-current="true"]')?.focus(); return; }
        const pick = event.target.closest('[data-choice]');
        if (pick) { await G.touch.keep({ [pick.dataset.choice]: pick.dataset.word }); again(); draw(el); el.querySelector(`[data-choice="${pick.dataset.choice}"][data-word="${pick.dataset.word}"]`)?.focus(); return; }   // a choice of several takes effect as it is chosen, as a switch does
        const word = event.target.closest('[data-back]')?.dataset.back;
        if (word == null) return;
        await G.touch.keep({ hiddenItems: H.drop(G.setting('hiddenItems'), word) }); G.hiding?.again(); draw(el);
      };
      let hyperPending = false;
      const saveShortcut = async shortcut => {
        await G.touch.keep({ linkShortcut: shortcut });
        draw(el);
      };
      el.onkeydown = event => {
        hyperPending = false;
        if (!event.target.matches('[data-link-shortcut]') || ['Tab', 'Escape'].includes(event.key)) return;
        event.preventDefault(); event.stopPropagation();
        if (event.repeat || event.isComposing) return;
        if (event.key === 'Backspace') return saveShortcut('');
        const shortcut = G.touch.linkShortcut(event);
        if (shortcut) return saveShortcut(shortcut);
        hyperPending = /^(Meta|Control|Alt|Shift)$/.test(event.key) && event.metaKey && event.ctrlKey && event.altKey && event.shiftKey;
      };
      el.onkeyup = event => {
        if (!hyperPending) return;
        hyperPending = false;
        if (event.target.matches('[data-link-shortcut]')) return saveShortcut('Hyper');
      };
      el.onchange = async event => {
        const data = event.target.dataset || {};
        if (data.text) { await G.touch.keep({ [data.text]: event.target.value.trim() }); if (G.parts.some(part => (part.liveText || []).includes(data.text))) again(); setTimeout(showActs, 400); return; }   // words are kept as typed; the row is not drawn anew under the keys
        if (!data.key) return;
        await G.touch.keep({ [data.key]: event.target.checked }); again(); draw(el);   // an option's switch too: most are read once, as the plugin starts (a Calm look switch waited for the next start)
        el.querySelector(`[data-key="${data.key}"]`)?.focus();
      };
    };
    const page = G.touch.page('lk-settings', 'Preferences', el => { draw(el); if (slid) { const top = slid; slid = 0; setTimeout(() => G.touch.scrolled(top), 60); } });
    base.onStop(page.off);
    G.touch.command('lk-settings', 'Preferences', page.open, 'g ,');
  },
});
})();
