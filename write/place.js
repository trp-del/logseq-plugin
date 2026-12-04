/* WRITING: what you make while writing asks where it belongs. Both asks are one list, right at your line, of your tags as an
   outline: Down or Up lights a tag and Enter takes it; Escape, or simply writing on, is the answer no. The keys never leave
   your bullet, and Logseq's own Undo takes the answer back.
     A new tag (Logseq's "New tag …" in its list on "#") stands at the top, under nothing: the list puts it under a tag.
     A new page (Logseq's "New page …" in its list on "[[") is of no kind: the list gives it its tag, so the link you just made
     is at once a doctor, a place, a bill, and the bullet's sure values can use it when you leave the bullet.
   Something made anywhere else (a tag's page, Ontology, the page list) is not asked about. */
(function () {
const G = window.PluginDoor;
let close = null;
// The one list both asks open. take(tag) writes; done says what was written, failed what could not be.
async function offer(box, head, skip, take, done, failed, fresh, likely = 0) {
  G.read.forget();
  const tags = new Map([...(await G.read.tags())].filter(([id]) => id !== skip));
  if (!tags.size || G.touch.writing() !== box) return;
  const line = (tag, depth, more) => ({ word: tag.title, depth, face: 'tag', tag, ...more,
    take: () => { G.recent.note(tag.title); return take(tag).then(() => G.say(done(tag))).catch(error => G.write.refused(failed(tag), error, 'Try again, or do it in Ontology.')); } });
  const byName = new Map([...tags.values()].map(tag => [tag.title, tag])), last = G.recent.list().map(name => byName.get(name)).filter(Boolean).slice(0, 5);
  const guess = tags.get(likely);   // the tag its name suggests, first; never lit unasked, so Enter still writes on
  // The head: what was made, by its name, and under it what the list is for.
  close = G.menu(box, [{ group: head.name, note: head.note }, ...(guess ? [{ group: 'Suggested' }, line(guess, 0, { recent: true }), { gap: true }] : []), ...(last.filter(tag => tag !== guess).length ? [{ group: 'Recent' }, ...last.filter(tag => tag !== guess).map(tag => line(tag, 0, { recent: true })), { gap: true }] : []), ...G.tags.tree(tags).map(({ tag, depth }) => line(tag, depth))], { quiet: true, narrow: true,
    // words that name no tag make one; "tag/words" makes it under that tag (the menu hands the tag's line)
    ...(fresh ? { make: (words, under) => ({ word: under ? `New tag: ${words} under ${under.tag.title}` : `New tag: ${words}`, take: () => fresh(words, under?.tag).then(() => G.say(done({ title: words }))).catch(error => G.write.refused(error?.left ? failed({ title: words }) : `The tag “${words}” could not be made`, error, 'Try again, or do it in Ontology.')) }) } : {}) });   // letters typed narrow it (the owner, 2 December 2026); a space or a mark writes on
}
// A tag just made, by its uuid, asks which tag it goes under.
async function placeNew(box, uuid) {
  G.read.forget();
  const made = [...(await G.read.tags()).values()].find(tag => tag.uuid === uuid);
  if (made) await offer(box, { name: made.title, note: 'New tag. Choose the tag it goes under, or keep writing.' }, made.id, tag => G.write.placeTag(made.uuid, tag.uuid), tag => `${made.title} is now under ${tag.title}`, tag => `${made.title} could not be put under ${tag.title}`, placer(box, made));
}
// A tag to put the new one under that does not stand yet is made there, the new one put under it; made at the top, it asks in its turn.
const placer = (box, made) => async (words, under) => {
  const tag = await newUnder(words, under);
  try { await G.write.placeTag(made.uuid, tag); } catch (error) { if (error && typeof error === 'object') error.left = `The tag “${words}” was made all the same.`; throw error; }
  if (!under && G.touch.writing() === box) placeNew(box, tag).catch(fail);
};
// A tag made, at the top or under the tag given; answers its uuid.
async function newUnder(words, under) {
  const tag = await G.write.newTag(words);
  if (under) await G.write.placeTag(tag, under.uuid);
  return tag;
}
// The tag a page's name suggests, from the names of the pages that have tags (core/tags.js suggest); 0 for none.
async function likelyTag(title) {
  G.read.forget();   // the pages as they stand now: one tagged a moment ago counts, one deleted does not
  const [tags, pairs, pages] = await Promise.all([G.read.tags(), G.read.tagPairs(), G.read.pageNames()]);
  const by = new Map(); for (const [tag, node] of pairs) { if (!by.has(node)) by.set(node, []); by.get(node).push(tag); }
  return G.tags.suggest(title, tags, pages.filter(page => by.has(page.id) && page.title !== title).map(page => ({ title: page.title, tags: by.get(page.id) })));
}
const fail = error => console.error('Logseq Plugin: what was just made could not be asked about', error);
// One look at a time, in the order the changes came. A look never steps aside for a newer one, so what it found is never lost.
const inTurn = () => { let last = Promise.resolve(); return work => (last = last.then(work).catch(fail)); };
const HASH = /#\S/;   // a tag being typed
G.part({
  key: 'placing', title: 'A new tag asks where it goes', about: 'A tag made while writing: a list of your tags opens at the line to put it under one.',
  start(base) {
    let known = null, hash = false, alive = true;   // hash: a # stood in the bullet being written since the tags were last read
    const turn = inTurn();
    /* This runs at every change, so a save of plain words reads nothing. A tag is made while writing by a # in the bullet's
       words: the tags are read once when a # first stands in the box, to know them as they were, and then at each change until
       the box holds no # any more (Logseq takes the typed name out of the box just before it makes the tag). */
    const look = async () => {
      if (!alive || !hash) return;
      hash = HASH.test(G.touch.writing()?.value || '');
      const ids = await G.read.tagIds(), fresh = known ? [...ids].filter(id => !known.has(id)) : [];
      known = ids;
      const box = G.touch.writing();
      if (!alive || fresh.length !== 1 || !box) return;
      G.read.forget();
      const made = (await G.read.tags()).get(fresh[0]);
      if (made) await offer(box, { name: made.title, note: 'New tag. Choose the tag it goes under, or keep writing.' }, made.id, tag => G.write.placeTag(made.uuid, tag.uuid), tag => `${made.title} is now under ${tag.title}`, tag => `${made.title} could not be put under ${tag.title}`, placer(box, made));
    };
    base.listen(G.host(), 'input', () => { if (hash || !HASH.test(G.touch.writing()?.value || '')) return; hash = true; turn(async () => { known = await G.read.tagIds(); }); }, true);
    base.onStop(G.touch.changed(() => turn(look), true));
    base.onStop(() => { alive = false; close?.(false); });
  },
});
G.part({
  key: 'kind', title: 'A new page asks what it is', about: 'A page made while writing: a list of your tags opens at the line to say what kind of thing it is.',
  start(base) {
    let since = Date.now(), alive = true, at = { box: null, names: new Set() };   // at: the box being written in, and the names it links that are settled
    const asked = new Set(), known = new Set(), turn = inTurn();   // known: the pages a reading has already been made for
    /* This runs at every save, so a save of plain words asks the graph nothing. A page made while writing is one the bullet's
       words link, so only a name the box links and that is not settled yet is looked up, by that name alone; and only when a
       page of that name stands which no reading was made for are the new pages read. */
    const look = async () => {
      const box = alive ? G.touch.writing() : null;
      if (!alive) return;
      if (!box) { since = Date.now(); return; }   // only what is made while a bullet is being written
      if (at.box !== box) at = { box, names: new Set() };
      const open = G.sure.links(box.value).filter(name => !at.names.has(name));
      if (!open.length) return;
      const found = await Promise.all(open.map(name => G.read.pageNamed(name)));
      let unread = false;
      open.forEach((name, i) => { if (!found[i]) return; at.names.add(name); if (!known.has(found[i].uuid)) { known.add(found[i].uuid); unread = true; } });
      if (!unread || !alive) return;   // a name still being typed, or a page already read for
      const pages = (await G.read.newPages(since - 1000)).filter(page => !asked.has(page.id));
      for (const page of pages) asked.add(page.id);   // each is asked about once, or not at all when several came at once
      if (!alive || pages.length !== 1 || G.touch.writing() !== box) return;
      const made = pages[0], likely = await likelyTag(made.title).catch(() => 0);
      if (!alive || G.touch.writing() !== box) return;
      await offer(box, { name: made.title, note: 'New page. Choose its tag, or keep writing.' }, 0, tag => G.write.tag(made.uuid, tag.uuid), tag => `${made.title} is tagged ${tag.title}`, tag => `${made.title} could not be tagged ${tag.title}`,
        // words that name no tag make one, at the top as Logseq's own "New tag" does, and the page is of it (the owner, 3 December 2026)
        async (words, under) => {
          const tag = await newUnder(words, under);
          try { await G.write.tag(made.uuid, tag); } catch (error) { if (error && typeof error === 'object') error.left = `The tag “${words}” was made all the same.`; throw error; }
          // The tag just made stands at the top: it asks where it goes, as one made on "#" does, where that asking is on.
          if (!under && G.on('placing') && G.touch.writing() === box) turn(() => placeNew(box, tag));
        }, likely);
    };
    /* The pages with no tag yet, in one list: a page taken asks what it is (the list of tags, with a line to type in), and
       once it has its tag the list of pages stands again without it. */
    const untagged = async () => {
      G.read.forget();
      const [plain, known] = await Promise.all([G.read.newPages(0), G.read.pageNames()]), mine = new Set(known.map(page => page.id));
      const pages = plain.filter(page => mine.has(page.id)).sort((a, b) => a.title.localeCompare(b.title)), doc = G.host();
      if (!pages.length) return void G.say('Every page has a tag.');
      const at = { from: doc.body, x: Math.max(8, doc.defaultView.innerWidth / 2 - 180), y: 96 };
      G.menu(at, [{ group: `${pages.length} ${pages.length === 1 ? 'page has' : 'pages have'} no tag` }, ...pages.map(page => ({ word: page.title, icon: G.touch.icon('file', 14),
        take: () => G.line.pickTags(at, page.uuid, true, () => untagged().catch(fail)).catch(fail) }))], { find: 'Find a page with no tag', height: 480 });
    };
    G.touch.command('lk-untagged', 'Untagged pages: say what each is', () => untagged().catch(fail));
    base.onStop(G.touch.changed(() => turn(look), true));
    base.onStop(() => { alive = false; close?.(false); });
  },
});
})();
