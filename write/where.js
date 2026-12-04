/* WRITING: the tags as an outline. Wherever "#" opens Logseq's list of tags while writing, your tags stand there as their outline,
   each under the tags it sits under (the owner, 28 November 2026: "Everywhere a tag is triggered with # and text, the tag
   outline should be what appears"). Which tags the typed words find, the new tag it offers and what taking a line does stay
   Logseq's: the outline holds the tags its list holds, with those they sit under in a quieter ink, then Logseq's other lines.
   Arrows walk, Enter or a press takes, Escape lets go. */
(function () {
const G = window.PluginDoor;
G.part({
  key: 'where', title: 'Tags as an outline on #', about: 'Typing # shows your tags as an outline in place of Logseq’s flat list.',
  start(base) {
    let tags = new Map(), shut = null;
    const read = async () => { tags = await G.read.tags(); };
    read().catch(error => console.error('Logseq Plugin: the tags could not be read', error));
    base.onStop(G.touch.changed(what => { if (!what?.words) read().catch(() => {}); }));   // the tags change with the schema only (F88)
    const here = () => !!G.host().querySelector('.lk-menu.lk-tagging');
    const show = list => {
      if (list === undefined) { const stands = here(); if (stands) shut?.fresh?.(); return stands; }   // Logseq's list holds what ours shows
      if (!list) { shut?.(false); shut = null; return false; }
      const lower = name => name.trim().toLowerCase(), listed = new Map(list.rows.map(row => [lower(row.name), row]));
      const tree = G.tags.tree(tags), mine = new Set(tree.map(one => lower(one.tag.title))), keep = new Set();
      const chain = [];
      for (const { tag, depth } of tree) { chain.length = depth; chain.push(tag.id); if (listed.has(lower(tag.title))) for (const id of chain) keep.add(id); }
      const items = tree.filter(one => keep.has(one.tag.id)).map(({ tag, depth }) => {
        const row = listed.get(lower(tag.title));
        return { word: tag.title, depth, face: 'tag', path: !row, take: () => row?.press() };
      });
      const rest = list.rows.filter(row => !mine.has(lower(row.name)));
      for (const item of items) if (!item.path) { const take = item.take; item.take = () => { G.recent.note(item.word); take(); }; }
      // With nothing typed yet, the tags last taken stand first (the owner, 4 December 2026).
      const last = lower(list.typed) ? [] : G.recent.list().map(name => items.find(item => !item.path && item.word === name)).filter(Boolean).slice(0, 5);
      if (last.length) items.unshift({ group: 'Recent' }, ...last.map(item => ({ word: item.word, face: 'tag', recent: true, take: item.take })), { gap: true });
      if (items.length && rest.length) items.push({ gap: true });
      items.push(...rest.map(row => ({ word: row.name, take: () => row.press() })));
      const takes = items.filter(item => item.word && !item.path), typed = lower(list.typed);   // counted as the menu counts its lit line: the tags shown only as a path are passed over
      const first = takes.findIndex(item => lower(item.word) === typed), any = takes.length ? 0 : -1;
      shut = G.menu(list.at, items, { quiet: true, stay: true, swap: here(), open: !!typed, lit: Math.max(0, first >= 0 ? first : any), keys: 'tagging', hit: typed });
      return true;
    };
    base.style('tagging', G.touch.TAGGING);
    // Several bullets tagged at once: the bullets selected (or the one being written), one list of tags for them all.
    G.touch.command('lk-tag-chosen', 'Tag the selected bullets…', () => {
      const ids = G.touch.actingBlocks(), doc = G.host();
      if (!ids.length) return void G.say('Select the bullets to tag first.');
      const box = G.touch.bulletBox(ids[0]), at = box ? { from: doc.body, x: box.left, y: box.bottom + 4 } : { from: doc.body, x: Math.max(8, doc.defaultView.innerWidth / 2 - 180), y: 96 };
      G.line.pickTags(at, ids, true).catch(error => console.error('Logseq Plugin: the tags could not be listed', error));
    });
    base.onStop(G.touch.tagList(show));
    // Under "Tags" in a table, the tags as an outline in place of Logseq's flat list (26 November 2026).
    base.onStop(G.touch.tagCells((cell, uuid) => G.line.pickTags(cell, uuid, true).catch(error => console.error('Logseq Plugin: the tags could not be listed', error))));
  },
});
})();
