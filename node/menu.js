/* NODE: the one menu. A short list at the thing pressed; arrows walk it, Enter takes, Escape lets go and gives the focus back.
     G.menu(at, items, opts)   at: the element pressed, or { x, y, from } for a right-click, or { box, from }: under the
                               box (above it where the window has no room), the keys going back to from as it closes;
                               items: { word, icon?, on?, depth?, face?, goes?, value?, take } | { group } | { gap: true }
                               (goes: what takes something away, in red; value: a quiet word at the line's end, what a setting is at)
   item.sub: the choices under a line (an array, or a function answering one), shown as a menu of its own beside it, as the
   Mac's menus do: the line carries a chevron, and pointing at it, Right, Enter or a press opens it; Left or Escape goes back.
   One menu at a time; a second closes the first. One line is lit at a time: the pointer moves the light the keys move.
   Tags as an outline fold, as Logseq's outline does: an arrow before a tag that has tags under it (under the pointer, and
   always once folded), Right and Left on its line, Cmd-Up and Cmd-Down. What is folded is kept on this Mac, in every such list
   (G.folds). Words typed to narrow the list look through the folded tags too: each tag found stays under the tags it sits under, those
   in a quieter ink and passed over by the arrows, and the typed letters are marked as in Search.
   In an outline there is one highlight. It starts at the line the tag hangs from, never across the lines, and glides from tag
   to tag, drawing in and out with the depth (not with the Mac's Reduce motion). The pointer and the arrows move the same one,
   so Enter takes the tag lit; in a quiet list the pointer only borrows it, and Enter still takes what an arrow lit. In a quiet list the keys are the bullet's.
   opts.find: a line to type in at the list's head, which narrows it (true, or the words it shows while empty); with it,
   opts.make(words) -> { word, take } offers a line for words no line has, and opts.enter(words) takes the words themselves.
   opts.alt { word, icon, key, take(words) }: with opts.find, what Option-Enter does with the words typed, whichever line is lit;
   the list closes. While words are typed a last line, kept in view, says it and its key, and does it when taken.
   opts.rank: with opts.find, the lines closest to the words typed come first (a list of commands).
   opts.search(words) -> items: with opts.find, what the words find elsewhere, listed under the lines, under no heading.
   opts.searchName '': what is found is more of the same list (a list too long to hold whole): its lines come under the
   others as lines like them, word and value, under no name.
   A line found may carry item.under { tag, page }, each { name, to }: its tag at the right end of its words, as tags are
   drawn, and under them the page it is on. A click on either goes there (Shift: in the sidebar), not to the line.
   opts.peek(holder, item, shut) -> what takes it away, or null for a line with nothing to look at: a tap on Shift, alone, shows
   the lit line in a box beside the menu (the owner, 27 November 2026). The arrows move it along; Shift or Escape closes it.
   While it is closed the pointer lights the found line it moves over, so a tap looks at the line pointed at.
   item.also: other words a line is found by.
   opts.height: the most the menu stands tall, its lines scrolling under the line to type in.
   opts.dock: the menu stands in the window's bottom right corner at one size, which the words narrowing it do not change.
   G.outline: your tags as an outline, one piece wherever they stand as one (a menu of tags here, Ontology, Search's kinds):
     G.outline.STEP              how far a level steps in, Logseq's own step between levels (29)
     G.outline.NARROW            how far it steps in where it is narrow (Ontology's section in the right sidebar): 24, the least
                                 step at which a level's fold arrow, under the pointer, still stands clear of the hairline of the
                                 tag above (measured, 28 November 2026: the arrow's ink ends 22.1 before its own bullet's middle,
                                 so at 24 the hairline stands 1.4 clear of it), so a tag's name has more room (F194 of the rundown)
     G.outline.SIZE, LEAD, PAD   a line's words (the small size), its lead (24) and the room over and under it (1): a line of the
                                 outline outside a menu stands 26 high (Ontology, Search's kinds; the owner, 27 November 2026). In a
                                 menu it is every menu's line instead, 28 high (3 December 2026)
     G.outline.state(items)      items [{ depth, name }]: for each { hidden, kids, shut } as G.folds has the tags folded
     G.outline.fold(els, items)  the same put on the elements drawn for the items: hidden, lk-kids (tags under it), lk-shut, aria-expanded
     G.outline.guides(at, step)  the hairlines down from each level's bullet, a background whose bullet stands at px at in its step
                                 (STEP unless another is given)
     G.outline.BULLET            the bullet's markup (lk-item-bul), after the arrow; a line outside a menu is lk-outline-line, its
                                 depth in --lk-d and its step as its padding-left: the menu's line, bullet and hairlines
     G.outline.ARROW             the fold arrow's markup (lk-outline-fold): down while the tag is open, shown under the pointer and
                                 always once folded, as Logseq's own
   A line keeps what it shows; what is folded is folded in every place, by the tag's name (G.folds).
   opts.keys: a name for a list standing for one of Logseq's own (the class lk-<name>; Escape goes on to close Logseq's); opts.open:
   an outline with every tag shown, none folded away; item.path: a tag shown only so that what is under it is seen in its place.
   opts.stay: a quiet list that stands while letters are typed (they go on into the bullet); its opener puts the next list in its
   place (opts.swap: it stands at once, with no fade) or lets it go. Enter is the bullet's until the opener calls fresh() on what
   G.menu gave back: the lines are then those of the words as they stand.
   opts.make(words) with opts.narrow answers a last line for words that name no line, as with opts.find.
   item.group with item.note: a list's head, the name of what it asks about and under it what the list is for.
   item.recent: a tag last taken, shown again at the list's head (G.recent); words typed leave these out.
   opts.hit: words typed elsewhere that found the lines (in a bullet, after "#"): their letters are marked as in Search.
   opts.quiet: a list offered while a bullet is being written, as Logseq offers its own: the keys stay in the bullet, nothing is
   lit until an arrow is pressed, Enter takes only a lit line, Escape lets go, and any other key lets go and goes on into the
   bullet, so carrying on writing is the answer no. opts.lit: the line of a quiet list that is lit from the start. */
(function () {
const G = window.PluginDoor;
let close = null;
// The tags folded in the lists of tags, by name, kept on this Mac.
const FOLDED = 'lk.tags-folded';
let folded = null;
const keep = G.touch.kept(FOLDED, []);   // through the one keeper (ground/touch.js)
const kept = () => { if (!folded) { const was = keep.get(); folded = new Set(Array.isArray(was) ? was : []); } return folded; };
G.folds = {
  shut: name => kept().has(name),
  set(name, on) { if (on) kept().add(name); else kept().delete(name); keep.set([...kept()]); },
};
const STEP = 29, NARROW = 24, ARROW_W = 16, MENU_ARROW = 8;   // MENU_ARROW: the arrow's room in a menu, half of it, the arrow reaching left into the glass's own 5 and never into the highlight (the owner, 3 December 2026: the left side at half its length)
const ARROWS = `` + '';   // ARROW_W: the fold arrow's width; the outline's highlight starts after it, at the bullet, as Ontology's does
// The tags last taken from a list, newest first, by name, kept on this Mac: a list of tags shows them at its head.
const recent = G.touch.kept('lk.tags-recent', []);
G.recent = {
  list: () => { const was = recent.get(); return Array.isArray(was) ? was.filter(name => typeof name === 'string') : []; },
  note(name) { if (name) recent.set([name, ...G.recent.list().filter(one => one !== name)].slice(0, 12)); },
};
G.outline = {
  STEP, NARROW, SIZE: 'var(--lk-small)', LEAD: 24, PAD: 1,
  state: items => G.tags.folds(items, G.folds.shut),
  fold(els, items) {
    const state = G.outline.state(items);
    els.forEach((el, i) => { const one = state[i]; if (!one) return; el.hidden = one.hidden; el.classList.toggle('lk-kids', one.kids); el.classList.toggle('lk-shut', one.shut); if (one.kids) el.setAttribute('aria-expanded', String(!one.shut)); else el.removeAttribute('aria-expanded'); });
    return state;
  },
  guides: (at, step = STEP) => `repeating-linear-gradient(90deg, transparent 0 ${at - .5}px, var(--lk-line) ${at - .5}px ${at + .5}px, transparent ${at + .5}px ${step}px)`,
  BULLET: '<span class="lk-item-bul" aria-hidden="true"></span>',
  get ARROW() { return `<span class="lk-outline-fold" aria-hidden="true">${G.touch.icon('chevron-right', 14)}</span>`; },
};
G.menu = (at, items, opts = {}) => { close?.(); return make(at, items, opts, null); };
function make(at, items, opts, parent) {
  const from = at.from || at, doc = from.ownerDocument, win = doc.defaultView;
  const menu = doc.createElement('div'); menu.className = 'lk-menu' + (opts.keys ? ' lk-' + opts.keys : '') + (opts.swap ? ' lk-swapped' : ''); menu.setAttribute('role', 'menu');
  const tree = items.some(item => item.depth != null);   // tags as an outline: each a bullet, a line down from it along the tags under it
  if (tree) menu.classList.add('lk-menu-tree');
  menu.innerHTML = (opts.find ? `<input class="lk-menu-find" type="text" placeholder="${G.esc(opts.find === true ? 'Find' : opts.find)}" aria-label="${G.esc(opts.find === true ? 'Find' : opts.find)}" spellcheck="false" autocomplete="off">` : '') + '<div class="lk-menu-list">' + items.map((item, i) => item.gap ? '<div class="lk-gap"></div>' : item.group ? (item.note ? `<div class="lk-group lk-head"><span class="lk-head-name">${G.esc(item.group)}</span><span class="lk-head-note">${G.esc(item.note)}</span></div>` : `<div class="lk-group">${G.esc(item.group)}</div>`)
    : `<button type="button" class="lk-item${item.sub ? ' lk-has-sub' : ''}${item.on ? ' on' : ''}${item.goes ? ' lk-goes' : ''}${item.path ? ' lk-path' : ''}${item.recent ? ' lk-recent' : ''}" role="menuitem" data-i="${i}" data-also="${G.esc(item.also || '')}" data-face="${item.face || ''}" style="${tree ? `padding-left: ${(item.depth || 0) * STEP}px; ` : ''}--lk-d: ${item.depth || 0}"${opts.quiet ? ' tabindex="-1"' : ''}><span class="lk-item-icon">${item.icon || ''}</span>${tree ? `${G.outline.ARROW}<span class="lk-item-bul" aria-hidden="true"></span>` : ''}<span class="lk-item-word">${G.esc(item.word)}</span>${item.value && !item.sub ? `<span class="lk-item-value">${G.esc(item.value)}</span>` : ''}${item.on ? `<span class="lk-item-on">${G.touch.icon('check', 14)}</span>` : ''}${item.sub ? `<span class="lk-item-sub">${G.touch.icon('chevron-right', 14)}</span>` : ''}</button>`).join('') + '</div>';
  doc.body.appendChild(menu);
  const list = menu.querySelector(':scope > .lk-menu-list');   // the lines scroll here, under the line to type in and above the last line, which stay put on the menu's own glass
  const outline = tree ? [...menu.querySelectorAll('.lk-item')] : [], nameOf = row => items[Number(row.dataset.i)].word;
  const foldUp = () => opts.open ? null : G.outline.fold(outline, outline.map(row => ({ depth: items[Number(row.dataset.i)].depth, name: nameOf(row) })));
  const fold = (row, on = !row.classList.contains('lk-shut')) => { if (!row?.classList.contains('lk-kids') || opts.open || menu.classList.contains('lk-narrowed')) return false; G.folds.set(nameOf(row), on); foldUp(); lightUnder(row); return true; };
  // A key that folds: Cmd-Up and Cmd-Down as in Logseq's outline; Left and Right where the keys are not typing.
  const foldKey = (event, row, plain) => {
    if (!row) return false;
    const cmd = event.metaKey || event.ctrlKey, shut = row.classList.contains('lk-shut');
    if (cmd && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) return fold(row, event.key === 'ArrowUp');
    if (plain && !cmd && ((event.key === 'ArrowLeft' && !shut) || (event.key === 'ArrowRight' && shut))) return fold(row, !shut);
    return false;
  };
  foldUp();
  const typed = String(opts.hit || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (typed.length) for (const row of menu.querySelectorAll('.lk-item:not(.lk-path)')) G.node.hit(row.querySelector('.lk-item-word'), typed);
  const box = at.box || (at.from ? { left: at.x, right: at.x, top: at.y, bottom: at.y } : from.getBoundingClientRect());
  /* The window's top band moves the window, and a press there reaches no line of a menu: a menu stands under it, and is no
     taller than the room under it (it stood from 8 px under the window's top where it was tall or opened upward). */
  const band = (G.touch.dragBand?.() || 48) + 4;
  if (!opts.dock) menu.style.maxHeight = Math.max(120, Math.min(opts.height || Infinity, win.innerHeight - band - 8)) + 'px';   // a long list scrolls under its line to type in
  if (opts.find) {   // the words of an empty line to type in are read whole: the menu is at least as wide as they are, within its most
    const field = menu.firstElementChild, said = doc.createElement('span'), look = win.getComputedStyle(field);
    said.textContent = field.placeholder; said.style.cssText = `position: absolute; visibility: hidden; white-space: pre; font: ${look.font}; letter-spacing: ${look.letterSpacing}`;
    menu.appendChild(said);
    const need = Math.ceil(said.getBoundingClientRect().width + parseFloat(look.paddingLeft) + parseFloat(look.paddingRight) + (list.offsetWidth - list.clientWidth) + 10 + 2);   // the field's own room, the glass's 5 each side, a scroll bar, a pixel to spare
    said.remove();
    if (need > menu.offsetWidth) menu.style.minWidth = need + 'px';
  }
  const w = menu.offsetWidth, h = menu.offsetHeight;
  if (parent) {   // beside the line it opens from, on the right where there is room, else on the left
    const side = parent.menu.getBoundingClientRect(), right = side.right - 2 + w <= win.innerWidth - 8;
    menu.style.left = (right ? side.right - 2 : Math.max(8, side.left + 2 - w)) + 'px';
    menu.style.top = Math.max(band, Math.min(box.top - 4, win.innerHeight - h - 8)) + 'px';
  } else
  menu.style.left = Math.max(8, Math.min(box.left, win.innerWidth - w - 8)) + 'px';
  if (opts.dock) Object.assign(menu.style, { left: 'auto', top: 'auto', right: '12px', bottom: '12px', width: Math.max(w, 352) + 'px', height: Math.min(opts.height || 420, win.innerHeight - band - 20) + 'px', boxSizing: 'border-box' });
  if (opts.quiet) {
    // Never over the line being written: under it where there is room for a good part of the list, else above it; the list scrolls.
    const below = win.innerHeight - box.bottom - 12, above = box.top - 12, under = h <= below || below >= 220 || below >= above, room = Math.min(720, Math.max(120, under ? below : above));   // as tall as the window gives, so an ontology is seen whole (it stood 320 high)
    menu.style.maxHeight = room + 'px';
    menu.style.top = (under ? box.bottom + 4 : Math.max(band, box.top - 4 - Math.min(h, room))) + 'px';
  } else if (!parent && !opts.dock) menu.style.top = (box.bottom + 4 + h > win.innerHeight - 8 ? Math.max(band, box.top - 4 - h) : box.bottom + 4) + 'px';
  const rows = () => [...menu.querySelectorAll('.lk-item')].filter(row => !row.hidden);
  // An outline's one highlight, laid under the line it is on. It appears where it is wanted and glides from there.
  let glow = null;
  if (tree) { glow = doc.createElement('div'); glow.className = 'lk-glow'; glow.setAttribute('aria-hidden', 'true'); list.insertBefore(glow, outline[0]); }
  const lightUnder = row => {
    if (!glow) return;
    if (!row || row.hidden || !row.isConnected) return void glow.classList.remove('on');
    const fresh = !glow.classList.contains('on'), depth = items[Number(row.dataset.i)]?.depth || 0;
    if (fresh) glow.style.transition = 'none';
    Object.assign(glow.style, { left: row.offsetLeft + (row.classList.contains('lk-item-make') ? 0 : depth * STEP + MENU_ARROW + 18) + 'px', top: row.offsetTop + 'px', height: row.offsetHeight + 'px' });
    glow.classList.add('on');
    if (fresh) { void glow.offsetWidth; glow.style.transition = ''; }
  };
  let child = null, gone = false;
  const shut = () => { if (gone) return; gone = true; peeks.close(); child?.shut(); child = null; for (const off of offs) off(); menu.remove(); };
  /* The look beside the menu. What is drawn in it comes from opts.peek; it is shown once it has come to rest, and the one
     before it stays until then, so arrowing along does not flash. */
  const peeks = (() => {
    let box = null, shown = null, coming = null, wait = 0;
    const drop = one => { if (one) { win.clearInterval(one.watch); one.off?.(); one.el.remove(); } };
    const close = () => { win.clearTimeout(wait); drop(coming); drop(shown); coming = shown = null; box?.remove(); box = null; };
    const place = () => { const at = menu.getBoundingClientRect(), width = Math.max(260, Math.min(420, at.left - 16)); Object.assign(box.style, { left: Math.max(8, at.left - 8 - width) + 'px', top: at.top + 'px', width: width + 'px', height: at.height + 'px' }); };
    const show = item => {
      if (!box) return;
      if (coming) { drop(coming); coming = null; }
      if (item && shown?.item === item) { box.hidden = false; return; }
      const el = doc.createElement('div'); el.className = 'lk-open lk-peeked';
      box.appendChild(el);
      const off = item && opts.peek(el, item, () => { close(); menu.querySelector('.lk-menu-find')?.focus({ preventScroll: true }); });
      if (!off) { el.remove(); drop(shown); shown = null; box.hidden = true; return; }
      const next = coming = { item, el, off }, from = win.performance.now();
      next.watch = win.setInterval(() => {
        if (!el.dataset.whole && win.performance.now() - from < 900) return;
        win.clearInterval(next.watch); drop(shown); shown = next; coming = null; el.classList.add('whole'); box.hidden = false; box.scrollTop = 0;
      }, 30);
    };
    return {
      close, get open() { return !!box; }, has: target => !!box && (box.contains(target) || G.touch.floating(target)),
      toggle(item) { if (box) return close(); if (!item) return; box = doc.createElement('div'); box.className = 'lk-peek'; box.hidden = true; doc.body.appendChild(box); place(); show(item); if (!coming) close(); },
      follow(item) { if (!box) return; win.clearTimeout(wait); wait = win.setTimeout(() => show(item), 120); },
    };
  })();
  const done = (refocus = true) => {
    if (parent) { shut(); parent.child = null; if (refocus) from.focus?.({ preventScroll: true }); return; }
    if (close !== done) return; close = null; shut(); if (refocus && !opts.quiet) from.focus?.({ preventScroll: true });
  };
  const all = () => { let top = self; while (top.parent) top = top.parent; top.done(false); };   // a choice taken closes every menu open
  const self = { menu, parent, shut, done, get child() { return child; }, set child(c) { child = c; } };
  const openSub = (row, focus) => {
    const item = items[Number(row.dataset.i)]; if (!item?.sub) return;
    if (child && child.from === row) { if (focus) child.first(); return; }
    child?.shut(); child = null;
    const subItems = typeof item.sub === 'function' ? item.sub() : item.sub;
    child = make(row, subItems, { focusFirst: focus }, self); child.from = row;
  };
  const take = row => { if (row === quietExtra) { const made = quietMade; all(); made?.take(); return; } const item = items[Number(row.dataset.i)]; if (item?.sub) return openSub(row, true); all(); item?.take?.(); };
  const onKey = event => {
    const all = rows(), now = all.indexOf(doc.activeElement);
    if (foldKey(event, all[now], true)) { /* folded */ }
    else if (tree && !parent && event.key === 'ArrowLeft' && all[now] && above(all[now])) above(all[now]).focus();   // nothing to shut: to the tag it sits under
    else if (event.key === 'Escape' || (parent && event.key === 'ArrowLeft')) done();
    else if (event.key === 'ArrowDown') all[(now + 1) % all.length]?.focus();
    else if (event.key === 'ArrowUp') all[(now - 1 + all.length) % all.length]?.focus();
    else if (event.key === 'ArrowRight' && all[now]?.classList.contains('lk-has-sub')) openSub(all[now], true);
    else if (event.key === 'Enter' && now >= 0) take(all[now]);   // taken here: Logseq's own keys would keep Enter from a press on the line
    else if (event.key === 'Tab') done();
    else return;
    event.preventDefault(); event.stopPropagation();
  };
  const inside = target => { for (let at = self; at; at = at.child) if (at.menu.contains(target)) return true; return peeks.has(target); };
  const outside = event => { if (parent) return; if (!inside(event.target)) done(false); };   // the first menu watches for a press outside every one open
  const hover = event => { const row = event.target.closest('.lk-item'); if (!row || !menu.contains(row)) return; if (row.classList.contains('lk-has-sub')) openSub(row, false); else if (child) { child.shut(); child = null; } };
  const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); return () => target.removeEventListener(type, fn, opts); };
  let lit = -1;
  const lightable = () => rows().filter(row => !row.classList.contains('lk-path'));   // the lines an arrow lights: lit counts in these, never in the tags shown only as a path
  let said = null;   // what a quiet list says at its head of the lit line, once it has a head
  const light = to => { const all = lightable(); if (!all.length) return; lit = (to + all.length) % all.length; all.forEach((row, i) => row.classList.toggle('lit', i === lit)); all[lit].scrollIntoView({ block: 'nearest' }); lightUnder(all[lit]); said?.(); };
  // The line a line of the outline sits under, where it is shown: Left on a line with nothing to shut goes there, as in an outline.
  const above = row => { const at = outline.indexOf(row), depth = at < 0 ? 0 : items[Number(row.dataset.i)].depth || 0; for (let i = at - 1; i >= 0 && depth > 0; i--) if (!outline[i].hidden && (items[Number(outline[i].dataset.i)].depth || 0) < depth) return outline[i]; return null; };
  // opts.narrow: a letter typed while a quiet list stands narrows it, as words after "#" do, instead of letting go. A letter that
  // starts a word narrows; a space or a mark with nothing typed is writing on (it lets go and goes into the bullet).
  let query = ''; const typedEl = opts.narrow ? Object.assign(doc.createElement('div'), { className: 'lk-menu-typed', hidden: true }) : null;
  if (typedEl) list.parentElement.insertBefore(typedEl, list);
  // opts.make(words) with opts.narrow: a last line for words no line is named by ("New tag: …"), taken as any line is
  let quietMade = null; const quietExtra = typedEl && opts.make ? Object.assign(doc.createElement('button'), { type: 'button', className: 'lk-item lk-item-make', hidden: true, tabIndex: -1 }) : null;
  if (quietExtra) list.appendChild(quietExtra);
  /* With opts.make, a "/" in the words parts the tag to go under from the new tag's name: "per/Dentist" narrows by "per" and
     its last line makes Dentist under the tag lit as the "/" was typed (the first found, or the one the arrows chose). */
  let underRow = null, cutWas = -1;
  const real = row => row && row !== quietExtra && !row.hidden && row.isConnected ? row : null;
  const narrowQuiet = () => {
    const cut = quietExtra ? query.indexOf('/') : -1, find = cut < 0 ? query : query.slice(0, cut), name = (cut < 0 ? query : query.slice(cut + 1)).trim();
    const was = real(lit >= 0 ? lightable()[lit] : null);
    const want = find.toLowerCase().split(/\s+/).filter(Boolean);
    menu.classList.toggle('lk-narrowed', want.length > 0);
    for (const el of menu.querySelectorAll('.lk-group, .lk-gap')) el.hidden = want.length > 0;
    if (!want.length) { foldUp(); for (const row of outline) { row.classList.remove('lk-path'); G.node.hit(row.querySelector('.lk-item-word'), []); } }
    else {
      for (const row of outline) row.hidden = row.classList.contains('lk-recent') || !G.tags.holds(nameOf(row), want);   // the tags last taken stand at the head of the whole list only
      const state = G.tags.found(outline.map(row => ({ depth: items[Number(row.dataset.i)].depth, name: row })), row => !row.hidden);
      outline.forEach((row, i) => { row.hidden = !state[i]; row.classList.toggle('lk-path', state[i] === 'path'); G.node.hit(row.querySelector('.lk-item-word'), state[i] === 'hit' ? want : []); });
    }
    if (quietExtra) {
      const first = outline.find(row => !row.hidden && !row.classList.contains('lk-path')) || null;
      if (cut < 0) underRow = null; else if (cutWas < 0 || !real(underRow)) underRow = was || (want.length ? first : null);   // the tag the arrows chose, else the first found; with neither, the top
      cutWas = cut;
      const named = name && cut < 0 && outline.some(row => nameOf(row).trim().toLowerCase() === name.toLowerCase());
      quietMade = name && !named ? opts.make(name, underRow ? items[Number(underRow.dataset.i)] : null) : null;
      quietExtra.hidden = !quietMade; if (quietMade) quietExtra.innerHTML = `<span class="lk-item-icon">${G.touch.icon('plus', 14)}</span><span>${G.esc(quietMade.word)}</span>`;
    }
    const found = rows().filter(row => !row.classList.contains('lk-path'));
    typedEl.hidden = !query;
    for (const row of menu.querySelectorAll('.lk-item.lit')) row.classList.remove('lit');
    lit = -1;
    if (!found.length || !query) lightUnder(null);
    else if (cut >= 0) light(Math.max(0, found.indexOf(quietMade ? quietExtra : underRow)));   // the new tag's line, or the tag it goes under while it has no name
    else light(0);
    said();
  };
  if (typedEl) said = () => {
    if (!query) return;
    const found = rows().filter(row => !row.classList.contains('lk-path')), at = real(lit >= 0 ? lightable()[lit] : null), cut = quietExtra ? query.indexOf('/') : -1;
    const note = !found.length ? 'No tag holds this'
      : cut >= 0 ? (quietMade || !underRow ? '' : `Name the new tag under ${nameOf(underRow)}`)
      : quietExtra && at ? `/ for a new tag under ${nameOf(at)}` : '';
    typedEl.innerHTML = `<span class="lk-typed-words">${G.esc(query)}</span>` + (note ? `<span class="lk-typed-none">${G.esc(note)}</span>` : '');
  };
  let stale = false; done.fresh = () => { stale = false; };
  const onQuietKey = event => {
    if (opts.narrow && tree && !event.metaKey && !event.ctrlKey && !event.altKey) {   // "/" on a lit tag starts a new tag under it
      if (event.key === 'Backspace' && query) { query = query.slice(0, -1); narrowQuiet(); event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation?.(); return; }
      if (event.key.length === 1 && (query ? true : /[\p{L}\p{N}]/u.test(event.key) || (event.key === '/' && quietExtra && lit >= 0))) { query += event.key; narrowQuiet(); event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation?.(); return; }
    }
    const at = lit >= 0 ? lightable()[lit] : null, side = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    // A lit line folds as in every outline: Left shuts it, Right opens it, Cmd-Up and Cmd-Down as Logseq's own. With a line lit
    // Left and Right are the list's, so one that folds nothing does not let the list go (the owner, 3 December 2026).
    if (tree && at && !opts.open && !menu.classList.contains('lk-narrowed')) {
      const folded = foldKey(event, at, true);
      if (folded || (side && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey)) {
        const up = !folded && event.key === 'ArrowLeft' ? above(at) : null;   // nothing to shut: Left goes to the tag this one sits under
        if (up && lightable().includes(up)) light(lightable().indexOf(up));
        event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation?.(); return;
      }
    }
    if (event.key === 'ArrowDown') light(lit + 1);
    else if (event.key === 'ArrowUp') light(lit < 0 ? -1 : lit - 1);
    else if ((event.key === 'Enter' || event.key === 'Tab') && stale) return;   // the lines are those of the words before the last letter: the key goes on to the list this one stands for
    else if ((event.key === 'Enter' || event.key === 'Tab') && lit >= 0 && lightable()[lit]) take(lightable()[lit]);
    else if (event.key === 'Escape') { done(false); if (opts.keys) return; }   // a list standing for Logseq's own: Escape goes on, to close that one too
    else {
      if (/^(Shift|Control|Alt|Meta|CapsLock)$/.test(event.key)) return;
      // opts.stay: the list stands while its words are typed, and whoever opened it puts the next in its place or lets it go
      if (opts.stay && !event.metaKey && !event.ctrlKey && (event.key.length === 1 || event.key === 'Backspace')) { stale = true; return; }
      done(false); return;   // writing on: let go, and the key goes on into the bullet
    }
    event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation?.();
  };
  const offs = [opts.quiet ? on(doc, 'keydown', onQuietKey, true) : on(menu, 'keydown', onKey), on(menu, 'click', event => { const row = event.target.closest('.lk-item'); if (!row) return; const link = event.target.closest('a[data-to]'); if (link) { event.preventDefault(); all(); G.touch.open(link.dataset.to, event.shiftKey); return; } if (event.target.closest('.lk-outline-fold') && fold(row)) return; take(row); }), on(menu, 'pointerover', hover),
    ...(opts.quiet ? [on(menu, 'mousedown', event => event.preventDefault())] : []),
    ...(parent ? [] : [on(doc, 'pointerdown', outside, true), on(doc, 'wheel', event => { if (!inside(event.target)) done(false); }, { capture: true, passive: true }), on(win, 'blur', () => done(false)), on(win, 'resize', () => done(false))])];
  if (!parent) close = done;
  /* One line lit at a time (the owner's ruling of 22 November 2026: "One line only"): the pointer moves the one light the keys
     move, and a line merely under the pointer is not lit beside it. A pointer at rest takes nothing from the arrows: only a
     move to another spot counts. In a plain menu the pointer gives the line the keys' focus; in a list with a line to type in
     it lights the line (below); in a quiet list it borrows the light until it leaves, and Enter still takes what an arrow lit. */
  let spot = '';
  const pointed = event => { const here = `${event.clientX},${event.clientY}`; if (here === spot) return null; spot = here; const row = event.target.closest('.lk-item'); return row && menu.contains(row) ? row : null; };
  const borrow = row => { for (const one of menu.querySelectorAll('.lk-item.lk-under')) if (one !== row) one.classList.remove('lk-under'); row?.classList.add('lk-under'); };
  if (!tree && opts.quiet) offs.push(on(menu, 'pointermove', event => { const row = pointed(event); if (row) borrow(row); }), on(menu, 'pointerleave', () => borrow(null)));
  else if (!tree && !opts.find) offs.push(on(menu, 'pointermove', event => pointed(event)?.focus({ preventScroll: true })));
  if (tree) {
    if (opts.quiet) offs.push(on(menu, 'pointermove', event => { const row = pointed(event); if (row) lightUnder(row); }), on(menu, 'pointerleave', () => lightUnder(rows()[lit])));
    else if (opts.find) offs.push(on(menu, 'pointermove', event => {
      const row = pointed(event); if (!row || row.classList.contains('lit')) return;
      for (const one of menu.querySelectorAll('.lk-item.lit')) one.classList.remove('lit');
      row.classList.add('lit'); lit = rows().filter(one => !one.classList.contains('lk-path')).indexOf(row); lightUnder(row);
    }));
    else offs.push(on(menu, 'pointermove', event => pointed(event)?.focus({ preventScroll: true })), on(menu, 'focusin', event => lightUnder(event.target.closest('.lk-item'))));
  }
  self.first = () => (rows().find(row => row.classList.contains('on')) || rows()[0])?.focus({ preventScroll: true });
  if (opts.find) {
    /* A list with a line to type in: the words narrow it, an arrow lights a line, Enter takes the lit one (the first, when none
       is lit). opts.make(words) answers a line for words no line has ("+ New option: …", Logseq's own words); opts.enter(words)
       takes the words themselves where the list has nothing to light. */
    const field = menu.firstElementChild, extra = doc.createElement('button');
    extra.type = 'button'; extra.className = 'lk-item lk-item-make'; extra.hidden = true; list.appendChild(extra);
    let hint = null;
    if (opts.alt) {
      hint = doc.createElement('button'); hint.type = 'button'; hint.className = 'lk-item lk-item-make lk-item-alt'; hint.hidden = true; menu.classList.add('lk-menu-alt'); menu.appendChild(hint);
      hint.innerHTML = `<span class="lk-item-icon">${G.touch.icon(opts.alt.icon, 15)}</span><span class="lk-item-word">${G.esc(opts.alt.word)}</span><span class="lk-item-value">${G.esc(opts.alt.key)}</span>`;
    }
    const other = () => { const words = field.value.trim(); done(); if (words) opts.alt.take(words); };
    let made = null;
    const first = opts.rank ? [...menu.querySelectorAll('.lk-item:not(.lk-item-make)')] : [], rest = opts.rank ? [...menu.querySelectorAll('.lk-group, .lk-gap')] : [];
    if (opts.rank) { rest.at = new Map(rest.map(el => { let next = el.nextElementSibling; while (next && !next.classList.contains('lk-item')) next = next.nextElementSibling; return [el, first.indexOf(next)]; })); }
    const seen = () => [...menu.querySelectorAll('.lk-item')].filter(row => !row.hidden && !row.classList.contains('lk-path'));   // the lines an arrow lights
    // One lit line: the light is taken off every line, also off one the words have since narrowed away.
    const lightIn = to => { const all = seen(); for (const row of menu.querySelectorAll('.lk-item.lit')) row.classList.remove('lit'); if (!all.length) { lit = -1; lightUnder(menu.querySelector('.lk-item-make:not([hidden])')); peeks.follow(null); return; } lit = (to + all.length) % all.length; all[lit].classList.add('lit'); all[lit].scrollIntoView({ block: 'nearest' }); lightUnder(all[lit]); peeks.follow(items[Number(all[lit].dataset.i)]); };
    // Whether the person has moved the light since the last letter, and whether Enter came before the notes had answered.
    let walked = false, looking = false, entered = false;
    const OWN = '.lk-item:not(.lk-item-make, .lk-item-found, .lk-found-line)';   // the list's own lines, which the words narrow
    // In an outline of tags that makes tags, "parent/name" makes the tag under another (the owner, 4 December 2026): the words
    // before the stroke find the tag it goes under (the one the arrows chose, where they chose one), those after name it.
    let underRow = null, cutWas = -1;
    const narrow = () => {
      const cut = opts.make && tree ? field.value.indexOf('/') : -1, typed = (cut < 0 ? field.value : field.value.slice(0, cut)).trim(), name = cut < 0 ? '' : field.value.slice(cut + 1).trim();
      const was = menu.querySelector('.lk-item.lit:not([hidden])');
      const want = typed.toLowerCase().split(/\s+/).filter(Boolean); let exact = false;
      for (const el of menu.querySelectorAll('.lk-group, .lk-gap')) el.hidden = want.length > 0;
      menu.classList.toggle('lk-narrowed', want.length > 0);   // a narrowed outline stands open: no fold arrows
      if (!want.length) { foldUp(); for (const row of outline) { row.classList.remove('lk-path'); G.node.hit(row.querySelector('.lk-item-word'), []); } }
      if (want.length) for (const row of menu.querySelectorAll(OWN)) { const text = `${row.textContent} ${row.dataset.also || ''}`.toLowerCase(); row.hidden = tree ? !G.tags.holds(text, want) : !want.every(word => text.includes(word)); if (row.textContent.toLowerCase().trim() === typed.toLowerCase()) exact = true; }
      if (!tree) for (const row of menu.querySelectorAll(OWN)) G.node.hit(row.querySelector('.lk-item-word'), row.hidden ? [] : want);   // the letters that found it, marked as every list marks them
      if (want.length && tree) {   // each tag found under the tags it sits under, and the letters that found it
        const state = G.tags.found(outline.map(row => ({ depth: items[Number(row.dataset.i)].depth, name: row })), row => !row.hidden);
        outline.forEach((row, i) => { row.hidden = !state[i]; row.classList.toggle('lk-path', state[i] === 'path'); G.node.hit(row.querySelector('.lk-item-word'), state[i] === 'hit' ? want : []); });
      }
      if (opts.rank) {   // the closest first: the words as typed at a word's start, then anywhere, then apart; the shorter before the longer
        const phrase = want.join(' '), score = row => { const text = row.querySelector('span:not(.lk-item-icon)').textContent.toLowerCase(); return (text.startsWith(phrase) || text.includes(' ' + phrase) ? 0 : text.includes(phrase) ? 1 : 2) * 1000 + text.length; };
        const order = want.length ? [...first].sort((a, b) => (a.hidden - b.hidden) || score(a) - score(b)) : first;
        const end = list.querySelector('.lk-item-found, .lk-found-line') || extra;   // the commands stay over what was found for the letters before
        for (const row of order) list.insertBefore(row, end);
        if (!want.length) for (const el of rest) list.insertBefore(el, first[rest.at.get(el)] || extra);
      }
      if (cut >= 0) {
        const hits = outline.filter(row => !row.hidden && !row.classList.contains('lk-path')), keeps = cutWas < 0 ? was : underRow;
        underRow = hits.find(row => row.textContent.toLowerCase().trim() === typed.toLowerCase()) || (hits.includes(keeps) ? keeps : null) || (want.length ? hits[0] || null : null);
      } else underRow = null;
      cutWas = cut;
      made = cut >= 0 ? (name && (underRow || !want.length) ? opts.make(name, underRow ? items[Number(underRow.dataset.i)] : null) : null)
        : opts.make && typed && !exact ? opts.make(typed) : null;
      extra.hidden = !made; if (made) extra.innerHTML = `<span class="lk-item-icon">${G.touch.icon('plus', 14)}</span><span>${G.esc(made.word)}</span>${made.note ? `<span class="lk-item-value lk-make-note">${G.esc(made.note)}</span>` : ''}`;
      if (hint) hint.hidden = !field.value.trim();
      walked = entered = false;
      if (opts.search) find(field.value.trim());   // first: it marks the lines found for the letters before as old
      lightIn(cut >= 0 ? Math.max(0, seen().indexOf(made ? extra : underRow)) : 0);
    };
    // What the words find elsewhere comes under the lines as soon as it is read. One question at a time: it is asked at the first
    // letter, and again, for the words as they then are, when the answer is back. Each answer is shown, also one the typing has
    // gone past, so lines come while you type (the owner, 28 November 2026: "things can be blank after typing"). What was found
    // for the letters before stays until then, and the two change places at once.
    let latest = '', busy = false;
    const find = words => {
      latest = words; looking = !!words;
      for (const el of menu.querySelectorAll('.lk-found-line, .lk-item-found')) { if (words) el.classList.add('lk-stale'); else el.remove(); }
      if (words && !busy) ask();
    };
    const ask = async () => {
      const words = latest; let found = [];
      busy = true;
      try { found = await opts.search(words); } catch (error) { console.error('Logseq Plugin: the search did not answer', error); }
      busy = false;
      if (!menu.isConnected || !latest) return;
      const current = latest === words;
      if (current || found.length) show(found, words, current);
      if (!current) return ask();
      looking = false;
      if (entered) press();
    };
    const show = (found, words, current) => {
      const lost = !!menu.querySelector('.lk-item.lit.lk-stale');
      for (const el of menu.querySelectorAll('.lk-found-line, .lk-item-found')) el.remove();
      const same = opts.searchName === '';   // more of the same list: lines like the others, under no name
      for (const item of found) {
        const row = doc.createElement('button'); row.type = 'button'; row.className = same ? 'lk-item lk-item-found' : 'lk-item lk-found-line'; row.classList.toggle('lk-stale', !current); row.setAttribute('role', 'menuitem'); row.dataset.i = items.length; items.push(item);
        const want = words.toLowerCase().split(/\s+/).filter(Boolean);
        if (same) { row.innerHTML = `<span class="lk-item-icon">${item.icon || ''}</span><span class="lk-item-word">${G.esc(item.word)}</span>${item.value ? `<span class="lk-item-value">${G.esc(item.value)}</span>` : ''}`; G.node.hit(row.querySelector('.lk-item-word'), want); list.insertBefore(row, extra); continue; }
        const { tag, page } = item.under || {};
        row.innerHTML = `<span class="lk-item-icon">${item.icon || ''}</span><span class="lk-found-text"><span class="lk-found-first"><span class="lk-found-words">${G.esc(item.word)}</span>${tag ? `<a class="lk-tag" data-to="${G.esc(tag.to)}">${G.esc(tag.name)}</a>` : ''}</span>${page ? `<span class="lk-sits"><a class="lk-step" data-to="${G.esc(page.to)}">${G.esc(page.name)}</a></span>` : ''}</span>`;
        G.node.hit(row.querySelector('.lk-found-words'), want);
        list.insertBefore(row, extra);
      }
      if (!walked) lightIn(0);   // the first line, which is the first note found where no command has the words
      else if (lost) lightIn(lit);   // the light the arrows had put on an old line stays at its place
    };
    const press = () => { entered = false; const row = menu.querySelector('.lk-item.lit:not([hidden])') || seen()[lit]; const words = field.value.trim(); if (row === extra && made) { done(); made.take(); } else if (row && row === hint) other(); else if (row) take(row); else if (opts.enter && words) { done(); opts.enter(words); } };
    if (!tree && !opts.peek) offs.push(on(menu, 'pointermove', event => {   // the pointer moves the one light (an outline and a list that peeks have their own, above and below)
      const row = pointed(event); if (!row || row.hidden || row.classList.contains('lit') || row.classList.contains('lk-path')) return;
      walked = true; lightIn(seen().indexOf(row));
    }));
    if (opts.peek) {
      menu.classList.add('lk-peeks');   // one highlight: the pointer moves the light, so a line merely under it is not lit too
      // A tap: Shift down and up again with nothing between, so typing a capital never opens it.
      let tap = 0, spot = '';
      const lookAt = () => { const row = menu.querySelector('.lk-item.lit:not([hidden])'); return row && items[Number(row.dataset.i)]; };
      offs.push(on(doc, 'keydown', event => { tap = event.key === 'Shift' && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey && menu.contains(event.target) ? win.performance.now() : 0; }, true),
        on(doc, 'keyup', event => { if (event.key !== 'Shift' || !tap) return; const quick = win.performance.now() - tap < 600; tap = 0; if (quick && menu.contains(event.target)) peeks.toggle(lookAt()); }, true),
        on(doc, 'pointerdown', () => { tap = 0; }, true),
        on(menu, 'pointermove', event => {
          const here = `${event.clientX},${event.clientY}`, row = event.target.closest('.lk-item'); if (here === spot) return; const first = !spot; spot = here;
          if (!first && row && !peeks.open && !row.classList.contains('lit')) { walked = true; lightIn(seen().indexOf(row)); }
        }));
    }
    offs.push(on(field, 'input', narrow), on(field, 'keydown', event => {
      if (foldKey(event, seen()[lit], !field.value)) { /* folded */ }
      else if (tree && event.key === 'ArrowLeft' && !field.value && !event.metaKey && !event.ctrlKey && !event.altKey && seen()[lit] && seen().includes(above(seen()[lit]))) { walked = true; lightIn(seen().indexOf(above(seen()[lit]))); }   // nothing to shut: to the tag it sits under
      else if (event.key === 'ArrowDown') { walked = true; lightIn(lit + 1); }
      else if (event.key === 'ArrowUp') { walked = true; lightIn(lit - 1); }
      else if (event.key === 'Enter' && event.altKey && opts.alt) other();   // the list closes; with no words typed nothing is done, the lit line least of all
      else if (event.key === 'Enter') { if (looking && !walked && (seen()[lit] === extra || seen()[lit]?.classList.contains('lk-stale'))) entered = true; else press(); }   // Enter before the answer waits for it
      else if (event.key === 'Escape' && peeks.open) peeks.close();
      else if (event.key === 'Escape') done();
      // A letter stays in this line: with a bullet being written, Logseq would otherwise take "[" and the like into the bullet.
      else { if (!event.metaKey && !event.ctrlKey && event.key !== 'Tab') event.stopPropagation(); return; }
      event.preventDefault(); event.stopPropagation();
    }), on(extra, 'click', event => { event.stopPropagation(); if (made) { done(); made.take(); } }));
    if (hint) offs.push(on(hint, 'click', event => { event.stopPropagation(); other(); }));
    field.focus({ preventScroll: true }); lightIn(Math.max(0, seen().findIndex(row => row.classList.contains('on'))));
    return parent ? self : done;
  }
  if (parent) { if (opts.focusFirst) self.first(); return self; }
  if (!opts.quiet) self.first();
  else if (opts.lit != null) light(opts.lit);
  return done;
}
G.menu.CSS = `
/* A menu's glass and lines are Logseq's own menus' as Calm lays them on the same glass (touch.CALM.floats): 5 of glass round
   the lines, each line 28 high (14 px words on 21, 3 over and 4 under) with its words 14 in from the glass's edge, a rule
   between groups 5 from the lines and 9 in. One step and one inset for every menu, the plugin's and Logseq's. */
.lk-menu { position: fixed; z-index: var(--lk-z-menu); animation: lk-menu-in var(--lk-fade); display: flex; flex-direction: column; min-width: 11rem; max-width: min(22rem, calc(100vw - 16px)); max-height: calc(100vh - 16px); overflow: hidden; padding: 0; border-radius: var(--lk-corner-float);
  background: var(--lk-glass); -webkit-backdrop-filter: var(--lk-glass-blur); backdrop-filter: var(--lk-glass-blur); box-shadow: var(--lk-float-shadow), 0 0 0 .5px var(--lk-line); color: var(--lk-text); }
.lk-menu .lk-item { display: flex; align-items: center; gap: 8px; width: 100%; min-height: var(--lk-line-h); padding: 3px 9px 4px; border: 0; border-radius: var(--lk-corner); background: none; color: inherit; font: inherit; font-size: var(--lk-line-size); line-height: var(--lk-line-lead); text-align: left; cursor: default; }
.lk-menu .lk-item:focus, .lk-menu .lk-item.lit, .lk-menu .lk-item.lk-under { background: var(--lk-lit); outline: none; }   /* one line lit: the keys' line, which the pointer moves; never a second under the pointer */
.lk-menu:has(.lk-item.lk-under) .lk-item.lit:not(.lk-under) { background: none; }   /* a quiet list: the pointer borrows the light */
.lk-menu .lk-item.lk-goes { color: var(--lk-going); }   /* what takes something away, as a change that takes away is shown */
.lk-menu .lk-item[data-face="tag"] { font-family: var(--lk-tag-face); font-size: var(--lk-tag-size); }
.lk-menu .lk-item[data-face="prop"] { font-family: var(--lk-prop-face); font-weight: var(--lk-prop-weight); font-size: var(--lk-prop-size); letter-spacing: -.01em; }
.lk-menu .lk-item-icon { display: inline-flex; width: 18px; justify-content: center; color: var(--lk-quiet); flex: none; }
.lk-menu .lk-item-icon:empty { display: none; }
.lk-menu .lk-item-on { margin-left: auto; display: inline-flex; color: var(--lk-quiet); }
.lk-menu .lk-item-sub { margin-left: auto; display: inline-flex; color: var(--lk-quiet); }
.lk-menu .lk-item-on + .lk-item-sub { margin-left: 4px; }
.lk-menu .lk-found-line.lk-item { align-items: flex-start; }
.lk-menu .lk-found-line .lk-item-icon { height: var(--lk-line-lead); align-items: center; }
.lk-menu .lk-found-text { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.lk-menu .lk-found-first { display: flex; align-items: baseline; gap: 12px; }
.lk-menu .lk-found-first > .lk-tag { flex: none; margin-left: auto; cursor: pointer; }
.lk-menu .lk-found-words { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lk-menu .lk-sits { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lk-menu .lk-sits a.lk-step { color: var(--lk-quiet); cursor: pointer; text-decoration: underline; text-decoration-color: var(--lk-hair); text-underline-offset: 3px; }
.lk-menu .lk-sits a.lk-step:hover { color: var(--lk-text); text-decoration-color: var(--lk-line); }
.lk-menu .lk-found-first > a.lk-tag:hover { color: var(--lk-text); }
/* The look beside the menu: the menu's glass and corner, under Logseq's own lists so a value pressed in it opens over it. */
.lk-peek { position: fixed; z-index: 40; box-sizing: border-box; overflow: auto; padding: 8px 12px 12px 22px; border-radius: var(--lk-corner-float); background: var(--lk-glass); -webkit-backdrop-filter: var(--lk-glass-blur); backdrop-filter: var(--lk-glass-blur); box-shadow: var(--lk-float-shadow), 0 0 0 .5px var(--lk-line); color: var(--lk-text); }
.lk-peek[hidden] { display: none; }
.lk-peek > .lk-peeked { position: absolute; left: 22px; right: 12px; visibility: hidden; }
.lk-peek > .lk-peeked.whole { position: static; visibility: visible; }
/* The letters typed into a quiet list, said at its head as a line to type in says them (.lk-menu-find): the line's size, a caret
   after them, a rule under (they stood at 13px with nothing to tell them from a line of the list). */
.lk-menu .lk-menu-typed { display: flex; align-items: baseline; gap: 10px; flex: none; margin: 5px 5px 4px; padding: 4px 9px; border-bottom: 1px solid var(--lk-hair); font-size: var(--lk-line-size); line-height: var(--lk-line-lead); color: var(--lk-text); }
.lk-menu .lk-menu-typed[hidden] { display: none; }
.lk-menu .lk-typed-words { font-weight: 600; white-space: pre; }
.lk-menu .lk-typed-words::after { content: ""; display: inline-block; width: 1.5px; height: 1.15em; margin-left: 1px; vertical-align: text-bottom; background: var(--lk-accent, currentColor); animation: lk-caret 1.1s steps(1) infinite; }
.lk-menu .lk-typed-none { color: var(--lk-off); font-size: var(--lk-small); white-space: nowrap; }
.lk-menu .lk-menu-typed:not([hidden]) + .lk-menu-list { padding-top: 0; }
@keyframes lk-caret { 50% { opacity: 0; } }
.lk-menu.lk-swapped { animation: none; }   /* a list put in another's place as its words are typed stands at once: fading in at each letter was a flash */
/* A list's head, where it asks about something just made: its name as a line of the list, in full ink; under it, small and
   quiet, what the list is for; then a rule, as under the letters typed (the owner, 4 December 2026: one bold small line read awkwardly). */
.lk-menu .lk-group.lk-head { display: flex; flex-direction: column; gap: 1px; margin: 0 4px 5px -4px; padding: 5px 9px 8px; border-bottom: 1px solid var(--lk-hair); }
.lk-menu .lk-head-name { font-size: var(--lk-line-size); line-height: var(--lk-line-lead); font-weight: 600; color: var(--lk-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lk-menu .lk-head-note { font-size: var(--lk-small); font-weight: 400; color: var(--lk-off); }
.lk-menu .lk-group { padding: 4px 9px 2px; font-size: var(--lk-small); font-weight: 600; color: var(--lk-quiet); }   /* a group's name: the one form (13px, semibold, quiet) as Todo's and Search's (the owner, 2 December 2026) */
@keyframes lk-menu-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .lk-menu { animation: none; } }
.lk-menu .lk-gap { height: 1px; margin: 5px 9px; background: var(--lk-hair); }
.lk-menu [hidden] { display: none !important; }
.lk-menu-list { position: relative; flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 5px; }   /* the lines scroll inside the glass: the line to type in and the last line stand on the glass itself, never a white box over it (the owner, 28 November 2026: "the input for the tag outline and other parts is just a white rectangle") */
.lk-menu-find + .lk-menu-list { padding-top: 0; }
.lk-menu > .lk-item-alt { flex: none; width: auto; margin: 4px 5px 5px; }
.lk-menu .lk-item-alt { position: relative; }
.lk-menu .lk-item-alt::before { content: ""; position: absolute; left: 9px; right: 9px; top: -4px; height: 1px; background: var(--lk-hair); pointer-events: none; }   /* set apart by the menu's own hairline, which stays with it over a long list */
.lk-menu .lk-item-alt .lk-item-icon { color: var(--lk-text); }
.lk-menu .lk-item-alt:is(:focus, .lit) { background: var(--lk-lit); }
.lk-menu .lk-item-alt .lk-item-value { margin-left: auto; }
.lk-menu .lk-make-note { margin-left: auto; padding-left: 12px; opacity: .6; font-size: 12px; white-space: nowrap; }
.lk-menu-find { display: block; flex: none; width: auto; box-sizing: border-box; margin: 5px 5px 4px; padding: 4px 9px; border: 0; border-bottom: 1px solid var(--lk-hair); outline: 0; background: none; color: inherit; font: inherit; font-size: var(--lk-line-size); box-shadow: none; border-radius: 0; }
/* A menu of tags as an outline: its lines as Ontology's (the owner, 27 November 2026: "the tag selector should copy the width of
   highligh selector, remove the small header so it can move closer to edge of left edge and be wider overall if necessary"):
   the fold arrow at the menu's edge, and room for a long name deep down. Its words and lines are every menu's, 14 on a line 28
   high (the owner, 3 December 2026: the small size on 26 was smaller than every other menu); the lit line is as strong as
   every menu's, and still starts at the bullet. */
.lk-menu.lk-menu-tree { min-width: 16rem; max-width: min(30rem, calc(100vw - 16px)); }
.lk-menu-tree .lk-item { position: relative; gap: 0; min-height: 0; padding-top: ${G.outline.PAD}px; padding-bottom: ${G.outline.PAD}px; font-size: var(--lk-line-size); line-height: calc(var(--lk-line-h) - ${2 * G.outline.PAD}px); }
.lk-menu-tree .lk-item[data-face] { font-size: var(--lk-line-size); }
/* A line of the outline drawn outside a menu (Search's kinds: lk-outline-line, with --lk-d its depth and padding-left its step):
   the menu's line, 26 high at the small size, its fold arrow, its bullet and its hairlines (F81 of the rundown). */
.lk-outline-line.lk-outline-line, .lk-outline-line.lk-outline-line[data-face] { position: relative; display: flex; align-items: center; gap: 0; padding-top: 0; padding-bottom: 0; font-size: ${G.outline.SIZE}; line-height: ${G.outline.LEAD + 2 * G.outline.PAD}px; background-clip: content-box; }   /* said twice over, past the place's own look for its buttons; lit from where the tag hangs, as the menu's one highlight is */
/* The outline's fold arrow, wherever tags stand as an outline (G.outline.ARROW). */
.lk-outline-fold { flex: none; width: 16px; display: inline-flex; align-items: center; justify-content: center; align-self: stretch; color: var(--lk-off); opacity: 0; visibility: hidden; position: relative; z-index: 1; }
.lk-outline-fold > * { transform: rotate(90deg); transition: transform var(--lk-fade); }   /* down while the tag is open, as Logseq's own arrow; the arrow is a letter of Logseq's icon face or a picture, and both turn (the rule named a picture only, so the arrow never turned) */
.lk-kids > .lk-outline-fold { visibility: visible; cursor: pointer; }
.lk-outline-fold:hover { color: var(--lk-text); }   /* as every fold arrow */
.lk-kids:is(:hover, :focus-visible, .lit, .lk-shut) > .lk-outline-fold { opacity: 1; }
.lk-shut > .lk-outline-fold > * { transform: none; }
:is(.lk-menu .lk-item, .lk-outline-line).lk-shut > .lk-item-bul::before { box-shadow: 0 0 0 4.8px var(--lk-bullet-ring); }   /* folded: the ring Logseq puts round a folded bullet */
.lk-menu-tree.lk-narrowed .lk-outline-fold { visibility: hidden !important; }
.lk-menu-tree .lk-outline-fold { width: ${MENU_ARROW}px; left: -2px; }   /* a menu's left side at half its length: the arrow, a little smaller, reaches left into the glass's own 5 and ends short of the highlight, as it did in its 16 */
.lk-menu-tree .lk-outline-fold > * { flex: none; font-size: 12px; width: 12px; height: 12px; }
.lk-menu.lk-menu-tree .lk-item-bul { margin-right: 8px; }   /* the highlight starts after the bullet, 2 px past its ring, the words 6 px in: over the bullet it looked odd (the owner, 3 December 2026) */
.lk-menu-tree > .lk-menu-list { padding-left: 13px; }   /* the first level's arrow as far from the glass's edge as an arrow under it is from the hairline at its left (the owner, 3 December 2026) */
.lk-menu.lk-menu-tree .lk-item::after { background: ${G.outline.guides(MENU_ARROW + 8)}; }
.lk-outline-line.lk-outline-line:is(:hover, :focus-visible, .lit) { background: none; isolation: isolate; }
.lk-outline-line.lk-outline-line:is(:hover, :focus-visible, .lit)::before { content: ""; position: absolute; z-index: -1; left: calc(var(--lk-d, 0) * ${STEP}px + ${ARROW_W}px); right: 0; top: 0; bottom: 0; border-radius: var(--lk-corner); background: var(--lk-wash); pointer-events: none; }   /* the highlight of Ontology's line: from the bullet, in its quiet wash (the owner, 28 November 2026) */
.lk-menu-tree.lk-narrowed .lk-item.lk-shut > .lk-item-bul::before { box-shadow: none; }
:is(.lk-menu, .lk-outline-line) .lk-item-bul { flex: none; width: 16px; margin-right: 4px; display: inline-flex; align-items: center; justify-content: center; align-self: stretch; }
:is(.lk-menu, .lk-outline-line) .lk-item-bul::before { content: ""; width: 6.4px; height: 6.4px; border-radius: 50%; background: var(--lk-bullet); opacity: .8; }
/* One hairline down from each tag through the tags under it, through the middle of its bullet, as Logseq's outline draws it
   (the owner, 26 November 2026: "menus that have you select tags should probably have bullet outline too"). */
:is(.lk-menu-tree .lk-item, .lk-outline-line)::after { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: calc(var(--lk-d, 0) * ${STEP}px); pointer-events: none; background: ${G.outline.guides(24)}; }   /* Logseq's step between levels, so a fold arrow stands clear of the line */
.lk-menu-tree .lk-item:is(:focus, .lit, .lk-under) { background: none; }   /* the outline's one highlight is drawn under the line instead */
.lk-menu .lk-glow { position: absolute; right: 5px; border-radius: var(--lk-corner); background: var(--lk-lit); pointer-events: none; opacity: 0; transition: left .14s ease-out, top .14s ease-out, height .14s ease-out, opacity .1s ease-out; }
.lk-menu .lk-glow.on { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .lk-menu .lk-glow { transition: none; } }
.lk-menu .lk-item.lk-path { color: var(--lk-quiet); }   /* a tag shown only so that what is under it is seen in its place */
.lk-menu-find::placeholder { color: var(--lk-off); }`;
})();
