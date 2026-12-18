/* WRITING: links without [[ (the owner, 4 December 2026: "making the database aspect of this as smooth as possible").
   Two parts, each with its own switch.
   The chosen shortcut in a bullet types [[ and Logseq's list of pages opens
   (ground/touch.js hyperLink).
   Names become links: when you leave a bullet you wrote in, a page's name written as plain words is made a link to that page
   (core/sure.js naming decides, carefully: two words or more whatever their capitals, one word only as the page writes it,
   with a capital and four letters or more). Your pages only: no journal day, tag or property, nor the page the bullet is on.
   The bullet's words are written whole, so, as for a web address (write/sure.js), only when nobody is writing in it and the
   graph still holds what was left. Logseq's own Undo takes a link back; a link you take away is not made again in that
   bullet (kept on this Mac, lk.names-linked). Each link made is said in the console. A file's name is never linked: neither a
   bullet whose words hold one (core/sure.js naming) nor a file in the graph, whose words are its name (the owner, 18 December
   2026: "getting in the way of PDF names I create"). */
(function () {
const G = window.PluginDoor;
G.part({
  key: 'hyper', title: 'Start a link', about: 'Use a shortcut while writing in a bullet to type [[ and open the list of pages.',
  settings: [{ key: 'linkShortcut', type: 'string', default: '', title: 'Link shortcut',
    description: 'Click and press a shortcut like Ctrl+Shift+L or F18. Backspace clears it.' }],
  start(base) { G.touch.hyperLink(base); },
});
G.part({
  key: 'names', title: 'Auto-link names', about: 'Writes to your graph. On leaving a bullet you wrote in, the name of a page, or of a bullet that has one of your tags, written as plain words becomes a link to it. Undo takes it back, and a link you take away is not made again.',
  start(base) {
    const busy = new Set(), written = G.touch.keptParts('lk.names-linked', 4000);
    const pages = async () => {
      const [all, tags, { props }, bullets] = await Promise.all([G.read.pageNames(), G.read.tags(), G.read.schema(), G.read.bulletNames().catch(() => [])]);
      const not = new Set([...[...tags.values()].map(tag => String(tag.uuid).toLowerCase()), ...[...props.values()].map(prop => String(prop.uuid).toLowerCase())]), names = new Map();
      for (const page of all) { const uuid = String(page.uuid).toLowerCase(), name = G.sure.norm(page.title); if (name && !not.has(uuid) && !names.has(name)) names.set(name, { uuid, title: page.title }); }
      /* A bullet that holds one of your tags is a thing with a name too (since 0.38.0): its words, where they are a plain name (no
         link in them, six words at most) and no page and no other such bullet is called the same. */
      const seen = new Map();
      for (const one of bullets) { const name = G.sure.norm(one.title); if (name && !/\[\[|\]\]|\n/.test(one.title) && name.split(' ').length <= 6) seen.set(name, seen.has(name) ? null : { uuid: one.uuid.toLowerCase(), title: one.title }); }
      for (const [name, one] of seen) if (one && !names.has(name)) names.set(name, one);
      return names;
    };
    base.onStop(G.touch.left(async (uuid, left) => {
      if (busy.has(uuid) || !String(left || '').trim()) return;
      busy.add(uuid);
      try {
        const names = await pages();
        const [was, kept, node] = await Promise.all([G.read.asKept(uuid, left), G.read.typed(uuid), G.read.node(uuid)]);
        if (kept == null || was == null || String(kept).trim() !== String(was).trim() || !node) return;
        /* Not a bullet with a tag in its words (found in the review of 8 December 2026): written back whole, such words gave the
           bullet a second tag named by the tag's id, and written by the tag's name a tag made a moment before came off and the
           words showed it as plain text (Logseq 2.0.4; ground/write.js setWords). Its names stay plain words. */
        if ((await G.read.files([node.id])).has(node.id)) return;   // a file: its words are its name
        if (/#\[\[[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\]\]/i.test(kept)) return;
        const on = ((await G.read.where([node.id])).get(node.id) || [])[0];
        const out = G.sure.naming(kept, names, page => page === String(uuid).toLowerCase() || page === String(on?.uuid || '').toLowerCase() || !!written.get(`${uuid}|${page}`));
        if (!out || (await G.touch.writingIn()) === uuid) return;   // asked last, right before the write
        if ((await G.write.setWords(uuid, out.words, { onlyIf: kept })) === false) return;   // changed since, or gone back into: linked when next left
        for (const page of out.linked) { written.set(`${uuid}|${page}`, 1); console.info(`Logseq Plugin: a name was made a link on bullet ${uuid}: page ${page}`); }
      } catch (error) { console.error('Logseq Plugin: a bullet’s names could not be linked', error); }
      finally { busy.delete(uuid); }
    }));
  },
});
})();
