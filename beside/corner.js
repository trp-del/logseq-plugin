/* BESIDE: the corner. The plugin's own commands, out of the way of what you read and write (the owner, 26 November 2026:
   "actions can be corner based, so out of the way of the main things"). Its button stands in Logseq's right toolbar and Cmd-K
   opens it too (the owner, 29 November 2026: Cmd-K was the plugin's Search, which now opens from a line here); the list stands
   in the window's bottom right corner, three quarters of the window high or more. A press opens a list to type
   into, as Logseq's own command palette (the owner, 26 November 2026: "the action in the corner was supposed to be commands
   where you could begin searching for them, not just a menu"): the plugin's commands first (Search, Todo, Ontology, a new
   page, the Recycle list, Update plugins and the rest), then every command of Logseq's own, each with its key. What is done to a node stays on its right-click (the
   owner: "actions is not meant to replace what can be done with right click"). Option-Enter adds the words typed to today's
   journal (the owner, 27 November 2026: "can add a bullet to Today with a modifier and enter"). The Todo and Ontology buttons of the top bar
   come here (the owner's answer on "A Leaner Logseq", 26 November 2026). It is the command list: Cmd-Shift-P opens it only
   where Preferences say so (the owner, 28 November 2026), it stands in the corner at one size while words narrow it, and Ontology and Todo stand in
   Logseq's own top right menu too (26 November 2026). */
(function () {
const G = window.PluginDoor;
const FILES = { png: 'photo', jpg: 'photo', jpeg: 'photo', gif: 'photo', webp: 'photo', svg: 'photo', avif: 'photo', heic: 'photo', pdf: 'file-type-pdf' };
G.part({
  key: 'corner', title: 'The corner', about: 'Commands and search in one list to type into, from the button in Logseq’s right toolbar or Cmd-K: the plugin’s commands, then Logseq’s own with their keys.',
  settings: [{ key: 'cornerOpensOnCommandK', type: 'boolean', default: false, title: 'The corner opens on Cmd-K', description: 'Off: Cmd-K opens the plugin’s Search.' }, { key: 'cornerOpensOnCommandShiftP', type: 'boolean', default: false, title: 'The corner opens on Cmd-Shift-P', description: 'Off: Cmd-Shift-P does what Logseq’s keyboard settings say.' }],
  start(base) {
    base.style('corner', `
.lk-topitem:hover { background: var(--lk-lit); }`);
    const doc = G.host();
    const run = name => () => G.touch.commands().find(one => one.name === name)?.run();
    // A page of that name lying in Logseq's Recycle still holds the name: nothing is made, and the notice says where it is.
    const make = async words => {
      try {
        if ((await G.read.pageNamed(words))?.gone) return G.say(`“${words.trim()}” was not made: a page of that name is in the Recycle. Restore it there: Recycle, in the corner’s commands.`, 'warning');
        G.touch.open(await G.write.newPage(words));
      } catch (error) { G.write.refused(`“${words.trim()}” could not be made`, error, 'Try again, or choose another name.'); }
    };
    // The words typed in the list, as a new bullet at the end of today's journal; you stay where you were, and Cmd-Z takes it back.
    const jot = async words => {
      try {
        const made = await G.write.addBullet(await G.write.day(G.days.number(new Date())), words, { page: true });
        if (!made) throw new Error('Logseq refused');
        G.say('Added to Today');
      } catch (error) { G.write.refused(`“${words}” could not be added to Today`, error, 'Try again, or write it on today’s journal.'); }
    };
    const taken = () => G.setting('cornerOpensOnCommandShiftP') === true;
    let shut = null;
    base.onStop(() => shut?.(false));   // the list, and the look beside it, go with the plugin
    const isOpen = () => !!doc.querySelector('.lk-menu');
    // The list stands in the corner; letting go of it gives the keys back to where they were.
    // Everything in the notes that the words find (pages, bullets, tags, properties), by Logseq's own search; a line goes there.
    // The icon says what a line is (a page, a tag, a property, a picture, a PDF, a file, a bullet; a task its status). Its tag
    // stands at the right end, and under the words, for what is not a page, the page it is on (the owner, 27 November 2026).
    const notes = async words => {
      const found = (await G.read.search(words, 12, true)).slice(0, 8), ids = found.map(node => node.id);
      const [names, where, files, statuses, tags] = await Promise.all([G.read.names(found.flatMap(node => G.words.named(node.words))), G.read.where(ids), G.read.files(ids), G.read.statuses(), G.read.tags()]);
      const tagAt = new Map([...tags.values()].map(one => [one.title, one.uuid]));
      const sits = await G.read.names((where.size ? [...where.values()] : []).flatMap(steps => G.words.named(steps[0]?.words || '')));
      return found.map(node => {
        const status = node.status && statuses.find(one => one.id === node.status), file = files.get(node.id), page = where.get(node.id)?.[0];
        const kind = node.isPage && node.tag === 'Tag' ? 'hash' : node.isPage && node.tag === 'Property' ? 'letter-p' : file ? FILES[file] || 'file-text' : node.isPage ? 'file' : '';
        const tag = (kind === 'hash' || kind === 'letter-p' || (status && node.tag === 'Task')) ? '' : node.tag;
        return { uuid: node.uuid, word: G.words.plain(node.words, names), under: { tag: tag ? { name: tag, to: tagAt.get(tag) || tag } : null, page: !node.isPage && page ? { name: G.words.plain(page.words, sits), to: page.uuid } : null },
          icon: kind ? G.touch.icon(kind, 15) : status ? G.touch.statusIcon(status.icon) : '<span class="lk-bul" aria-hidden="true"></span>', take: () => G.touch.open(node.uuid) };
      });
    };
    const open = () => {
      // Closed, the list gives the keys back where they were.
      const was = doc.activeElement;
      const at = { x: 0, y: 0, from: was && was !== doc.body ? was : doc.body };
      const mine = G.touch.commands(), have = new Map(mine.map(one => [one.name, one])), items = [], used = new Set(['lk-corner']);
      const add = (name, word, value = '') => { if (have.has(name) && !used.has(name)) { used.add(name); items.push({ word, value: have.get(name).key || value, also: have.get(name).label, take: run(name) }); } };   // found by its command's name too
      add('lk-search', 'Search'); add('lk-search-side', 'Search in the sidebar'); add('lk-todo-side', 'Todo'); add('lk-ontology', 'Ontology'); add('lk-ontology-side', 'Ontology in the sidebar'); add('lk-untagged', 'Untagged pages');   // beside Ontology, by a short name (the owner, 4 December 2026)
      items.push({ word: 'New page…', take: () => G.menu(at, [], { find: 'The new page’s name', enter: make, dock: true }) });
      add('lk-recycle', 'Recycle'); add('lk-update-plugins', 'Update plugins'); add('lk-settings', 'Preferences');
      for (const one of mine) if (one.name !== 'lk-todo') add(one.name, one.label);   // Todo stands once, in the sidebar, where it opens; found by "Todo in the sidebar" too
      const theirs = G.touch.logseqCommands().filter(one => !(taken() && one.id === 'command-palette/toggle')).sort((a, b) => a.id.localeCompare(b.id));   // the ones of a kind together: editor, go, graph, ui
      if (theirs.length) items.push({ gap: true });
      for (const one of theirs) items.push({ word: one.label, value: taken() && one.key === '⌘⇧P' ? '' : one.key, take: () => Promise.resolve(one.run()).catch(error => G.write.refused(`“${one.label}” could not be done`, error, 'Try it again.')) });
      // Words that name a command, by its line or its full name, are the command: they never offer a page of that name.
      const names = new Set(items.flatMap(item => [item.word, item.also]).filter(Boolean).map(word => word.toLowerCase()));
      const named = words => names.has(words.trim().toLowerCase());
      // One list to type into, as Logseq's own command palette: the words narrow it, Enter does the lit line; words no line
      // has offer a new page of that name. Option-Enter puts the words on today's journal instead.
      shut = G.menu(at, items, { find: 'Search or type a command', rank: true, alt: { word: 'Add to Today', icon: 'calendar-plus', key: '⌥↩', take: jot }, height: Math.max(420, Math.round(doc.defaultView.innerHeight * 0.78)), dock: true, search: notes, peek: (holder, item, shut) => item.uuid ? G.node.peek(holder, item.uuid, shut) : null, make: name => named(name) ? null : { word: `New page “${name}”`, take: () => make(name) } });
    };
    // The button stands in Logseq's right toolbar (the owner, 29 November 2026), drawn as Logseq draws its own; the list still stands in the window's bottom right corner.
    G.touch.toolbar('lk-corner', 'Commands and search', 'M7 9a2 2 0 1 1 2 -2v10a2 2 0 1 1 -2 -2h10a2 2 0 1 1 -2 2v-10a2 2 0 1 1 2 2h-10', () => { if (isOpen()) shut?.(); else open(); });
    // Cmd-K opens it (it was the plugin's Search); pressed while it is open, it closes it.
    base.onStop(G.touch.key('mod+k', () => { if (G.setting('cornerOpensOnCommandK') !== true) return false; if (isOpen()) shut?.(); else open(); }));
    G.touch.command('lk-corner', 'Commands (the corner)', () => { open(); });
    base.onStop(G.touch.key('mod+shift+p', () => { if (!taken()) return false; if (isOpen()) shut?.(); else open(); }));
    // Logseq's own menu at the top right offers the plugin's two places too.
    base.onStop(G.touch.topMenu([{ word: 'Search', icon: 'search', key: 'search', take: run('lk-search') }, { word: 'Search in the sidebar', icon: 'layout-sidebar-right', key: 'search', take: run('lk-search-side') }, { word: 'Ontology', icon: 'sitemap', take: run('lk-ontology') }, { word: 'Todo', icon: 'checkbox', take: run('lk-todo-side') }, { word: 'Preferences', icon: 'adjustments', key: 'settings', take: run('lk-settings') }].filter(line => G.parts.some(part => G.on(part.key) && part.key === (line.key || line.word.toLowerCase())))));
  },
});
})();
