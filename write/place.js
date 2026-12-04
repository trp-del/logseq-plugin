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
  if (made) await offer(box, { name: made.title, note: 'New tag. Pick the tag it goes under with ↑ ↓ and ↩, or type to search. Esc skips.' }, made.id, tag => G.write.placeTag(made.uuid, tag.uuid), tag => `${made.title} is now under ${tag.title}`, tag => `${made.title} could not be put under ${tag.title}`, placer(box, made));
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
async function likely() {   // answers title -> tag id or 0, for the pages as they stand now (one tagged a moment ago counts)
  G.read.forget();
  const [tags, pairs, pages] = await Promise.all([G.read.tags(), G.read.tagPairs(), G.read.pageNames()]);
  const by = new Map(); for (const [tag, node] of pairs) { if (!by.has(node)) by.set(node, []); by.get(node).push(tag); }
  return G.tags.suggester(tags, pages.filter(page => by.has(page.id)).map(page => ({ title: page.title, tags: by.get(page.id) })));
}
const likelyTag = async title => (await likely())(title);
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
      if (made) await offer(box, { name: made.title, note: 'New tag. Pick the tag it goes under with ↑ ↓ and ↩, or type to search. Esc skips.' }, made.id, tag => G.write.placeTag(made.uuid, tag.uuid), tag => `${made.title} is now under ${tag.title}`, tag => `${made.title} could not be put under ${tag.title}`, placer(box, made));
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
      await offer(box, { name: made.title, note: 'New page. Pick its tag with ↑ ↓ and ↩, or type to search. Esc skips.' }, 0, tag => G.write.tag(made.uuid, tag.uuid), tag => `${made.title} is tagged ${tag.title}`, tag => `${made.title} could not be tagged ${tag.title}`,
        // words that name no tag make one, at the top as Logseq's own "New tag" does, and the page is of it (the owner, 3 December 2026)
        async (words, under) => {
          const tag = await newUnder(words, under);
          try { await G.write.tag(made.uuid, tag); } catch (error) { if (error && typeof error === 'object') error.left = `The tag “${words}” was made all the same.`; throw error; }
          // The tag just made stands at the top: it asks where it goes, as one made on "#" does, where that asking is on.
          if (!under && G.on('placing') && G.touch.writing() === box) turn(() => placeNew(box, tag));
        }, likely);
    };
    /* The pages with no tag yet, on a page of the plugin's own. Each line: the page (a press opens it), where it is
       mentioned, the tag its name suggests as one press, Tag… for the list of tags, and Delete (to Logseq's Recycle). Lines
       ticked are tagged together. A line leaves as its page gets a tag; words typed at the top narrow the lines. */
    base.style('untagged', `
.lk-untagged { max-width: 52rem; margin: 0 auto; padding: 24px 16px 64px; }
.lk-untagged-top { display: flex; align-items: center; gap: 10px; margin: 0 0 6px; }
.lk-untagged-count { font-size: var(--lk-words-size); font-weight: 600; margin-right: auto; }
.lk-untagged-note { color: var(--lk-off); font-size: var(--lk-small); margin: 0 0 14px; }
.lk-untagged-find { width: 14rem; padding: 4px 10px; border: 1px solid var(--lk-hair); border-radius: var(--lk-corner-round); background: none; color: inherit; font: inherit; font-size: var(--lk-line-size); outline: 0; }
.lk-untagged-find:focus { border-color: var(--lk-line); }
.lk-untagged-row { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 3px 0; border-top: 1px solid var(--lk-hair); }
.lk-untagged-row[hidden] { display: none; }
.lk-untagged-row[data-uuid] { padding-left: 6px; margin-left: -6px; border-radius: var(--lk-corner); outline: none; }
.lk-untagged-row[data-uuid]:focus { background: var(--lk-wash); }
.lk-untagged-keys { margin-top: -8px; }
.lk-untagged-tabs { display: flex; gap: 4px; margin: 0 0 14px; border-bottom: 1px solid var(--lk-hair); }
.lk-untagged-tabs .lk-tab { padding: 6px 10px; border: 0; border-bottom: 2px solid transparent; background: none; color: var(--lk-off); font: inherit; cursor: pointer; }
.lk-untagged-tabs .lk-tab.on { color: inherit; border-bottom-color: currentColor; }
.lk-untagged-n { margin-left: 4px; font-size: var(--lk-small); color: var(--lk-off); font-variant-numeric: tabular-nums; }
.lk-untagged-keys kbd { font: inherit; padding: 0 4px; border: 1px solid var(--lk-hair); border-radius: 4px; }
.lk-untagged-name { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.lk-untagged-name a { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; color: inherit; text-decoration: none; }
.lk-untagged-name a:hover { text-decoration: underline; }
.lk-untagged-in { color: var(--lk-off); font-size: var(--lk-small); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lk-untagged-guess { background: var(--lk-wash); }
.lk-untagged-guess::before { content: "#"; color: var(--lk-off); }
.lk-untagged .lk-going-btn { color: var(--lk-going); }
.lk-untagged-none { color: var(--lk-off); padding: 24px 0; }`);
    /* The bullets that are written like tagged ones and have no tag (the owner, 4 December 2026): those that hold something
       under one of your properties. Each says its page and the properties it holds; the tag suggested is the one whose
       properties (its own and those of the tags over it) cover the most of them, the tag with the fewest where several do. */
    const looseBullets = async () => {
      const [holding, { props, byTag }, tags] = await Promise.all([G.read.holding(), G.read.schema(), G.read.tags()]);
      const of = new Map(); for (const [ident, ids] of holding) for (const id of ids) { if (!of.has(id)) of.set(id, new Set()); of.get(id).add(ident); }
      if (!of.size) return [];
      const about = await G.read.describe([...of.keys()]);
      const loose = [...of.keys()].filter(id => { const node = about.get(id); return node && !node.isPage && !node.tag && !(node.tags || []).length; }).slice(0, 500);
      if (!loose.length) return [];
      const [where, names] = await Promise.all([G.read.where(loose), G.read.names(loose.map(id => about.get(id).uuid))]);
      const gives = new Map([...tags.values()].map(tag => [tag.id, new Set(G.tags.path(tag.id, tags).flatMap(one => byTag.get(one.id) || []))]));
      const fits = idents => { let best = 0, score = 0, size = 0; for (const [id, set] of gives) { let n = 0; for (const ident of idents) if (set.has(ident)) n++; if (n > score || (n && n === score && set.size < size)) { best = id; score = n; size = set.size; } } return tags.get(best) || null; };
      return loose.map(id => {
        const node = about.get(id), at = (where.get(id) || [])[0], on = at ? G.words.plain(at.words || '', new Map()) : '';
        const held = [...of.get(id)].map(ident => props.get(ident)?.title).filter(Boolean);
        return { id, uuid: node.uuid, bullet: true, title: names.get(node.uuid) || G.words.plain(node.words || '', new Map()) || 'An empty bullet', where: `${on ? `On ${on} · ` : ''}holds ${held.join(', ')}`, guess: fits(of.get(id)) };
      }).sort((a, b) => a.title.localeCompare(b.title));
    };
    let untaggedTab = 'pages';
    const drawUntagged = async el => {
      G.read.forget();
      const [plain, known, tags, guess, bullets] = await Promise.all([G.read.newPages(0), G.read.pageNames(), G.read.tags(), likely(), looseBullets().catch(error => { console.error('Logseq Plugin: the untagged bullets could not be read', error); return []; })]), mine = new Set(known.map(page => page.id));
      const named = plain.filter(page => mine.has(page.id)).sort((a, b) => a.title.localeCompare(b.title)), inBullets = untaggedTab === 'bullets';
      const pages = inBullets ? bullets : named, byUuid = new Map(pages.map(page => [page.uuid, page]));
      // where each is mentioned: the pages whose bullets link it
      const told = new Map(); for (const [id, from] of await G.read.mentions(pages.map(page => page.id)).catch(() => [])) { if (!told.has(id)) told.set(id, new Set()); told.get(id).add(from); }
      const where = page => { if (page.where) return page.where; const from = [...(told.get(page.id) || [])].filter(Boolean); return from.length ? `Mentioned in ${from[0]}${from.length > 1 ? ` and ${from.length - 1} more` : ''}` : 'Mentioned nowhere'; };
      const count = n => inBullets ? (n ? `${n} ${n === 1 ? 'bullet with properties has' : 'bullets with properties have'} no tag` : 'Every bullet with properties has a tag') : n ? `${n} ${n === 1 ? 'page has' : 'pages have'} no tag` : 'Every page has a tag';
      el.innerHTML = `<div class="lk-untagged"><div class="lk-untagged-tabs" role="tablist"><button type="button" class="lk-tab${inBullets ? '' : ' on'}" role="tab" data-do="tab" data-tab="pages">Pages <span class="lk-untagged-n">${named.length}</span></button><button type="button" class="lk-tab${inBullets ? ' on' : ''}" role="tab" data-do="tab" data-tab="bullets">Bullets with properties <span class="lk-untagged-n">${bullets.length}</span></button></div><div class="lk-untagged-top"><span class="lk-untagged-count">${count(pages.length)}</span>${pages.length ? `<input class="lk-untagged-find" type="text" placeholder="${inBullets ? 'Find a bullet' : 'Find a page'}" aria-label="${inBullets ? 'Find a bullet' : 'Find a page'}" spellcheck="false"><button type="button" class="lk-btn" data-do="many" disabled>Tag the ticked…</button>` : ''}</div>
        ${pages.length ? `<div class="lk-untagged-note">${inBullets ? 'These bullets hold something under your properties and have no tag. A bullet gets its tag here and leaves the list.' : 'A page gets its tag here and leaves the list.'} Tick several to give them one tag together.</div><div class="lk-untagged-note lk-untagged-keys">Keys: <kbd>↑</kbd> <kbd>↓</kbd> move · <kbd>↩</kbd> tag · <kbd>S</kbd> take the suggested tag · <kbd>Space</kbd> tick ${inBullets ? '' : '· <kbd>⌫</kbd> delete '}· <kbd>O</kbd> open · <kbd>/</kbd> find</div><div class="lk-untagged-row"><input type="checkbox" class="lk-tick" data-do="all" aria-label="Tick every page shown"><span class="lk-untagged-in">Tick all shown</span></div>` : '<div class="lk-untagged-none">Nothing to do here.</div>'}
        ${pages.map(page => { const tag = page.bullet ? page.guess : tags.get(guess(page.title)); return `<div class="lk-untagged-row" tabindex="0" data-uuid="${G.esc(page.uuid)}"><input type="checkbox" class="lk-tick" data-do="tick" aria-label="Tick ${G.esc(page.title)}"><span class="lk-untagged-name"><a data-do="open">${G.esc(page.title)}</a><span class="lk-untagged-in">${G.esc(where(page))}</span></span>${tag ? `<button type="button" class="lk-btn lk-untagged-guess" data-do="guess" data-tag="${G.esc(tag.uuid)}" title="Give it the tag its name suggests">${G.esc(tag.title)}</button>` : ''}<button type="button" class="lk-btn lk-low" data-do="tag">Tag…</button>${page.bullet ? '' : '<button type="button" class="lk-btn lk-low lk-going-btn" data-do="delete" title="Send the page to Logseq’s Recycle">Delete</button>'}</div>`; }).join('')}</div>`;
      const rows = () => [...el.querySelectorAll('.lk-untagged-row[data-uuid]')], shown = () => rows().filter(row => !row.hidden), ticked = () => shown().filter(row => row.querySelector('.lk-tick').checked);
      let current = null;   // the row the keys are on: the next one takes its place when it leaves
      const many = el.querySelector('[data-do="many"]'), says = el.querySelector('.lk-untagged-count');
      const settle = () => { const n = ticked().length; if (many) { many.disabled = !n; many.textContent = n ? `Tag the ${n} ticked…` : 'Tag the ticked…'; } };
      const gone = async row => { const all = shown(), at = all.indexOf(row), next = all[at + 1] || all[at - 1], had = row === current || row.contains(el.ownerDocument.activeElement); row.inert = true; if (had && next) { current = next; next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest' }); } await G.node.rollUp(row, 0).catch(() => {}); row.remove(); says.textContent = count(rows().length); { const n = el.querySelector('.lk-untagged-tabs .lk-tab.on .lk-untagged-n'); if (n) n.textContent = rows().length; } settle(); if (!rows().length) drawUntagged(el); };
      const find = el.querySelector('.lk-untagged-find');
      if (find) find.oninput = () => { const want = find.value.toLowerCase().split(/\s+/).filter(Boolean); for (const row of rows()) row.hidden = !G.tags.holds(byUuid.get(row.dataset.uuid)?.title, want); settle(); };
      el.onchange = event => { const what = event.target.dataset?.do; if (what === 'all') for (const row of shown()) row.querySelector('.lk-tick').checked = event.target.checked; if (what === 'all' || what === 'tick') settle(); };
      /* The keys, on a row (the owner, 4 December 2026): ↑ ↓ walk the rows shown, Enter opens the row's list of tags, S takes its
         suggested tag, Space ticks it, Delete or Backspace sends the page to the Recycle, O opens it, / goes to the line that finds. */
      el.onfocusin = event => { const row = event.target.closest?.('.lk-untagged-row[data-uuid]'); if (row) current = row; };
      el.onkeydown = event => {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        const doc = el.ownerDocument, typing = event.target === find, row = event.target.closest?.('.lk-untagged-row[data-uuid]'), all = shown();
        const go = to => { if (!to) return; event.preventDefault(); to.focus({ preventScroll: true }); to.scrollIntoView({ block: 'nearest' }); };
        if (typing) { if (event.key === 'ArrowDown' || event.key === 'Enter') go(all[0]); else if (event.key === 'Escape' && find.value) { find.value = ''; find.oninput(); } return; }
        if (!row || event.target.matches('input:not(.lk-tick)')) return;
        const press = what => { const at = row.querySelector(`[data-do="${what}"]`); if (at && !at.disabled) { event.preventDefault(); at.click(); } }, key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
        if (key === 'ArrowDown') go(all[all.indexOf(row) + 1]);
        else if (key === 'ArrowUp') go(all[all.indexOf(row) - 1] || find);
        else if (key === 'Enter' && event.target === row) { if (row.querySelector('.lk-tick').checked && ticked().length > 1) { event.preventDefault(); many.click(); } else press('tag'); }   // a ticked row among several: the one list for them all
        else if (key === 's') press('guess');
        else if (key === ' ' && event.target === row) { event.preventDefault(); const tick = row.querySelector('.lk-tick'); tick.checked = !tick.checked; settle(); }
        else if (key === 'Delete' || key === 'Backspace') press('delete');
        else if (key === 'o') press('open');
        else if (key === '/' && find) go(find);
      };
      el.onclick = event => {
        const press = event.target.closest('[data-do]'), what = press?.dataset.do, row = press?.closest('.lk-untagged-row[data-uuid]'), page = row && byUuid.get(row.dataset.uuid);
        if (what === 'tab') { if (press.dataset.tab !== untaggedTab) { untaggedTab = press.dataset.tab; drawUntagged(el).catch(fail); } }
        else if (what === 'open' && page) G.touch.open(page.uuid, event.shiftKey);
        else if (what === 'guess' && page) { press.disabled = true; G.write.tag(page.uuid, press.dataset.tag).then(() => { G.recent.note(press.textContent); G.say(`${page.title} is tagged ${press.textContent}`); return gone(row); }).catch(error => { press.disabled = false; G.write.refused(`${page.title} could not be tagged ${press.textContent}`, error); }); }
        else if (what === 'tag' && page) G.line.pickTags(press, page.uuid, true, () => gone(row)).catch(fail);
        else if (what === 'delete' && page) { press.disabled = true; Promise.resolve(G.write.remove(page.uuid, true)).then(() => { G.say(`${page.title} is in Logseq’s Recycle.`); return gone(row); }).catch(error => { press.disabled = false; G.write.refused(`${page.title} was not deleted`, error); }); }
        else if (what === 'many') { const list = ticked(); if (list.length) G.line.pickTags(press, list.map(one => one.dataset.uuid), true, () => Promise.all(list.map(gone))).catch(fail); }
      };
    };
    const untaggedPage = G.touch.page('lk-untagged', 'Untagged pages', el => { drawUntagged(el).catch(fail); });
    base.onStop(untaggedPage.off);
    const untagged = async () => untaggedPage.open();
    G.touch.command('lk-untagged', 'Untagged pages: say what each is', () => untagged().catch(fail));
    base.onStop(G.touch.changed(() => turn(look), true));
    base.onStop(() => { alive = false; close?.(false); });
  },
});
})();
