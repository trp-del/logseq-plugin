/* GROUND: the fenced place where the plugin touches Logseq's own screen. Every call that is not in Logseq's plugin API and
   every piece of Logseq lent to the plugin stands here and nowhere else; every name of Logseq's markup stands here or in the
   look beside it (ground/touch-look.js). A Logseq update is checked against these two files. Seen in Logseq 2.0.2.
     touch.watch(fn, { at, words, changes })   fn runs once a frame after Logseq's page changed; gives back what stops it. at
                              (a selector): fn runs at once instead, before the page is painted, and only when the change lies
                              in, or brings in, such an element. words: fn also runs when only letters changed. changes:
                              fn(records) runs at once, before the page is painted, with what was put in and taken out (for
                              what must see a piece as it comes or goes, and only while it is wanted)
     touch.changed(fn, atOnce) fn runs a moment after the graph changed (atOnce: at every change, so it must be light); gives
                              back what stops it. fn(what) is told what the change can have changed (F88): { all, schema,
                              words, nodes }; all: anything; schema: the person's tags or properties (as all, for now); words:
                              only the words of bullets, their tags, links, parent and page as they were; nodes: the uuids of
                              the nodes touched.
                              touch.mayShow(what, uuids) says whether a place showing those nodes may need reading again;
                              touch.joined(a, b) is two changes as one
     touch.writing()          the text box of the bullet being written in, or null
     touch.writingIn()        the id of the bullet being written in, wherever it is shown (the main view, the sidebar, a node
                              opened in place), or null: read from the box on screen, and where no box has the keys asked of
                              Logseq itself. Asked right before a bullet's words are written: Logseq puts words written to
                              the bullet being written in into its open box, over what was typed since
     touch.edit(uuid, at)     the caret put into a node's words (at: before which letter; else Logseq's own place, their end)
     touch.endPresses()       a press beside an opened node's words puts the caret at their end, as on its own page; -> off()
     touch.digs(fn)           fn(editor, uuid) -> true takes a plain press on the arrow before a value that is a node
     touch.goes()             under a bullet too, a press on a node's name in a property goes to that node (Shift: in the
                              sidebar); gives back what stops it
     touch.once(placed)       in every opened node, a property Logseq lists although it already stands in its own place is
                              left out (placed: the names of properties standing at a line's start or end)
     touch.seat(editor, uuid) where a node dug into stands under its value's row: { top, left, row, mark } or null
     touch.emptySlots(), touch.fillEmpty(row)   a node's empty properties kept out of sight: where their count stands on each
                              bullet's line, and one opened to be filled
     touch.ownLineCss(names, text), touch.ownLines(base, names), touch.holdProperties(uuid) (auto-fill's values shown at once; their sheet, touch.HELD_PROPERTIES, is ground/touch-look.js's)   the properties that take a line of their own under a bullet: the
                              sheet for those named and for those of words, and the pass that marks the named ones in the line
     touch.pages()            Logseq's own pages on screen, each { el, uuid, feed }: the main page, a page in the sidebar,
                              a day in the journals feed (feed: true)
     touch.hold(el, uuid, what) a page on the main view held still as it opens: the whole page unseen until each piece above
                              its bullets (what) is in and its title's block has come to rest, at most half a second; gives
                              back done(). touch.HELD the stylesheet for it
     touch.unshown()          whether the main view's page is still to be shown whole (held, or not yet seen by the first pass)
     touch.starting()         the plugin's start drawn once: its pieces kept out of sight as they come, until { settle() } has
                              waited for every piece asked for by hold() (at most 1.5 s) and { show(then) } shows them all at once,
                              taking away in the same frame what a plugin loaded again left standing (leave)
     touch.handOver()         hears Logseq say it is about to load the plugin again (LSPluginCore's beforereload); gives back off()
     touch.leave()            as the plugin stops for such a reload: a still copy of each of its sheets and pieces left where it
                              stood, until the next start shows its own (at most 20 s); a plugin switched off leaves nothing
     touch.pageFoot(el, name) where, in one of those pages, something of the plugin's may stand under the page's bullets
     touch.pageHead(el, name) and where something may stand right under the page's title
     touch.editor             Logseq's own editor for a node, placed in an element of the plugin's:
                              start(), can(), show(el, uuid) -> what takes it out again
     touch.open(uuid, side)   go to a node's page, or open it in the sidebar
     touch.openUrl(url)       a web address, in the browser; an app's too; a file's only through Logseq; never a script's
     touch.hiddenToggles(base)  the Show / Collapse hidden properties button, drawn as the plugin's P mark
     touch.addresses(base)    a web address held as plain text in a property's row said short, opened by Cmd-click
     touch.floating(el)       whether an element lies in one of Logseq's own menus, lists or windows
     touch.busy()             whether one of Logseq's own menus, lists or windows is open
     touch.paused(fn, ms)     fn(uuid) once the words of the bullet being written in stand still for ms; fn(null) as writing stops
     touch.writingLine(uuid)  { at, put(el) }: a line of the plugin's under the words of the bullet being written in, or null
     touch.left(fn)           fn(uuid, words) runs a moment after a bullet whose words changed stops being written in; words
                              are what its box held when it was left, as a person reads them (a link by its name, where
                              the graph keeps its id). Gives back what stops it. Only looks on: nothing of Logseq's editor is
                              touched while it is written in
     touch.tagList(show)      Logseq's own list of tags (the one on "#") drawn out of sight, what it holds handed to show
     touch.note               a bullet's note drawn as its second line, as Workflowy does (see there)
     touch.key(combo, fn)     a key taken before Logseq sees it ('mod+k', 'mod+.', 'ctrl+enter': Ctrl alone), matched by its place on the keyboard; gives
                              back what lets it go. fn answers false to leave the press to Logseq after all
     touch.glide              focusing into a bullet and out, in the main view (beside/glide.js decides, this draws):
                              moves(leaving, arrived) hears each change of view, before and after; view() what the view shows
                              now; replaced(view) whether another stands; play(view, uuid, out) the motion; soon(fn) calls fn at
                              each change of the screen until stopped; wayOut(press) the arrow after the line of steps;
                              route(), address(), has(uuid), top(uuid), focused(), into(uuid), stepUp(), parent(uuid), go(uuid), back(address),
                              and the embed and selection pieces
     touch.command(key, label, run, keys)   a line in Logseq's command palette, with keys where the plugin gives it some:
                              those keys are Logseq's "non-editing" kind, which does not fire while a bullet is written;
                              touch.commands() the ones made, { name, label, run };
                              touch.logseqCommands() Logseq's own, { id, label, key, run }; each key is the one in force
                              once touch.keysRead() has read the graph's config
     touch.keepPlace()        where the keys are now; gives back what returns them there
     touch.setDown()          the bullet being written left, before a write elsewhere; gives back what opens it again
     touch.plugins           the plugins Logseq runs: those from a folder (reloaded) and those from its marketplace (updated
                              by Logseq's own updater)
     touch.section(key, title, draw, path)  a section of Logseq's right sidebar that is the plugin's own: Logseq hosts it and
                              hands draw(el) the element (draw gives back what clears it); path: its icon's line.
                              Answers { open(), close(), off() }; close() takes the section out of the sidebar
     touch.page(key, title, draw)  a page of the plugin's own in Logseq's main view; draw(el) fills it. Answers { open(), at() }
     touch.toolbar(key, title, path, run)   a button in Logseq's toolbar, drawn as Logseq draws its own (path: the icon's line)
     touch.progress(words, share, under)   a bar filling under the words of the notice that says them, words under it
     touch.notices({ stay }) -> off()   each of Logseq's notices closed after stay ms (longer for a long one), held while pointed at
     touch.ready(at) -> off()  the dot in the top bar ('left', 'center' or 'right') while the keys are free for two-key shortcuts
     touch.finished(read) -> off()   finished tasks faint, done or canceled; read() answers G.read.finished
     touch.icon(id), touch.statusIcon(icon)   one of Logseq's own icons as markup
     touch.nativeSideSearch(words)  Logseq's own search as a section of the right sidebar; answers whether it came
     touch.hyperLink(base)     the chosen shortcut in a bullet types [[
     touch.singleDollar(base)  a $ typed in a bullet stays one $ (Logseq puts $$); gives back what stops it
     touch.bulletSpots(uuids) bullets on screen by uuid, not being written in: { uuid, at, note, put(el), values: [{ name, el }], marks, under(el) }, as foldedSpots
     touch.bulletBox(uuid)    where a bullet's own line stands on screen ({ left, right, top, bottom }), null where it is not
     touch.foldedSpots()      Logseq's folded bullets on screen, each { uuid, at, put(el), bare(on) }: at, what the plugin put after its
                              words before; put(el) places el right after its words. touch.FOLDED the stylesheet that shows
                              it only while the bullet is folded
     touch.sidebar            Logseq's right sidebar: isOpen(), and setOpen(on) to open or shut it
     touch.openPage()         the uuid of the page (or bullet) open in Logseq's main view; '' where it shows none (the
                              journals, a page of the plugin's own)
     touch.tagFirstProperties(base)   the properties of the node's tags at the top of Logseq's list for adding a property
     touch.valueButtons(base)         a button after a node, a day, a choice or an address in a bullet's line of properties, with a page row's icon, asking for its editor
     touch.menuLineWords(base, named, words)   a line the plugin put in a bullet's menu says words() as the menu opens
     touch.actingBlocks()             the uuids of the bullet being written, else the selected ones, read from the screen
     touch.actingNode()               the uuid of the bullet being written, else the first selected, else the page on screen
     touch.menuItem(label, run, { page, was })   an item in a bullet's right-click menu and in a page's (page: false, not in a page's): run({ uuid }) or run({ page }); was: its name before a renaming
     touch.menuDress(base)   Logseq's own menus dressed as the plugin's: a deleting line red, the plugin's lines one group, Delete page last
     touch.menuLines(base, isHidden, offer)   Logseq's menus' lines, hidden ones left out; a right-click on one is offered
     touch.topMenu(lines)             lines { word, take } in Logseq's menu at the top right
     touch.keep(settings)     settings of the plugin's own, kept by Logseq
     touch.copy(text)         words put on the clipboard; answers whether they are there
     touch.front(ms)          true once Logseq's window is the one in front (the clipboard takes words only then), false after ms
     touch.ednOut(options), touch.ednIn(transit)   an export out of the graph, and one into it, by Logseq's own two calls
     touch.workerLog()        what Logseq's desktop app wrote today into the open graph's own log
     touch.copyFile(from, to) a file copied, never over one that is there: 'copied', 'there' or 'missing'
     touch.graphBackup(), touch.graphRepair()   Logseq's own backup of the open graph (answers its path), and its own repair
     touch.save(name, text, folder)   a file written where the person picks, in Logseq's folder window (opened at folder); a file
                              of that name is left alone and the next number taken. Answers { path, folder }, or null
     touch.print(html)        a page of the plugin's own handed to the Mac's print window; settles when that closes
     touch.settled(doc)       settles once a page's pictures have loaded
     touch.pictures(files)    files of the graph's assets folder as a page can load them: a function file -> address
     touch.queryShown(uuid)   a query's table as it is drawn on screen: { columns, order } or null
     touch.dragBand()         how tall the band at the window's top is that moves the window, where no press reaches the page
     touch.graphChanged(fn)   fn runs when another graph is opened; gives back what stops it. Before fn, the ground lets go of
                              all it remembers of the graph before, and every touch.changed is told as after a change
     touch.kept(name, fallback)   what the window remembers on this Mac (its local storage), one small thing by its name
                              ('lk.…'): { get(), set(value), drop() }; a value is anything JSON keeps
     touch.keptParts(name, most)  many small things under one name, each written by itself, so a change writes that one and
                              never the whole; past most (300) the ones written longest ago are let go:
                              { get(key, fallback), set(key, value), drop(key), keys() }
     touch.search(words, limit)   Logseq's own search: the ids of what it finds, in its order; null where it does not answer
     touch.makeProperty(name, type, many), touch.makeTag(name)   a property, a tag of the person's own, made by the calls
                              Logseq's documentation leaves out (ground/write.js newProperty and newTag are what a part calls)
     touch.sideKinds(lists)   each line of the left sidebar's Favorites and Recent marked with what it is, asked of
                              lists.favorite() and lists.recent() (read.favoriteKinds, read.recentKinds); the sheet
                              (CALM.left) then draws its mark and stands Recent in groups. Gives back what stops it
     touch.sideNav(lines)     the left sidebar's top rows marked with what they are, a row after them for each of the plugin's
                              places (lines { key, word, open, side, path }), and a line for each in Logseq's list of what
                              the top shows. Gives back what stops it
     touch.graphs             Logseq's graphs: list() their addresses, current() the open one's, open(url) opens one by
                              pressing its line in Logseq's own list of graphs; answers whether the line was there
     touch.file(path)         a file of this Mac read whole: { path, name, title, type, size, bytes, sum } (title and type as
                              Logseq names a file's node: the name without its ending, the ending in small letters; sum: the
                              checksum Logseq keeps of a file). Refuses with "<name> could not be read"
     touch.pdfText(bytes)     a PDF's words, page after page, read by Logseq's own PDF reader (pdf.js, in its window); null where
                              it is not there
     touch.fileInto(uuid, file, { show, taken, patience })   a file handed to an empty bullet as a paste, which is how Logseq
                              itself takes a file (its plugin API has no call that makes a file's node). The bullet is opened in
                              Logseq's own box first; where it is not on screen, the page show is, for that moment, and the
                              screen put back after. Answers what taken() answers once Logseq has made the node, or null when
                              it has not within patience; refuses, with nothing pasted, where the bullet could not be opened.
                              ground/write.js addFile is what a part calls
     touch.HIDES              the stylesheet that takes away Logseq's own lists where the plugin's stand, and Logseq's Unlinked
                              references under every page; touch.HIDES_TAGS the same for a page's own tags where its place
                              stands at its title
     touch.pageUnder(el, name) the last thing inside a page's title block, under its properties, above its own bullets: where
                              something of the plugin's may stand there (null where the page has no title of its own)
     touch.titleEnd(el, name)  where a page's path of tags stands: the right end of its title's line on the main page, else
                              under the title
     touch.tagCells(open)     a press on a node's Tags cell in one of Logseq's tables calls open(cell, uuid) in place of
                              Logseq's flat list of tags; gives back what hands the cell back
     touch.tableBar(word, run) one more word in the bar Logseq shows over ticked table rows; a press hands run({ ids, bar })
                              the ticked nodes' ids. Gives back what takes the word away
     touch.hushTags(k, titles)  the sheet that leaves those tags off the title of the opened node in holder number k
     touch.sidePages(within)  a page in the right sidebar with its properties standing open and its name opening the page;
                              gives back what stops it
     touch.PAGE               the selector of a page's inner frame in Logseq's markup
     touch.at                 the selectors of Logseq's markup this file shares with the look (ground/touch-look.js), handed
                              over so that each is written once
   The look itself, the plugin's stylesheets on Logseq's screen (touch.OPENED, MARKS, MENDS, FILL, HELD_PROPERTIES and CALM),
   stands in ground/touch-look.js, the second fenced file, loaded right after this one (18 December 2026). */
(function () {
const G = window.PluginDoor;
const host = () => G.host();
const PAGE = '.cp__page-inner-wrap', PAGE_NODE = '.ls-page-title .ls-block[blockid]', FIRST_NODE = '.ls-page-blocks .ls-block[blockid]', FEED = '.journal-item';
const OURS = '.lk-open, .lk-rel, .lk-ghost, [data-lk-left]';   // what is the plugin's own on Logseq's screen (and a still copy a reload left, leave), never read as a page of Logseq's

/* One watcher of Logseq's page for every part. A pass runs once a frame, whatever changed and however often. Two kinds more,
   so that no place needs a watcher of its own: a pass with at (a selector) runs at once, before the page is painted, and only
   when the change lies in, or brings in, such an element (one of Logseq's menus, whose lines must never show for a frame); a
   pass with words also runs, once a frame, when nothing but letters changed; a pass with changes is handed what was put in
   and taken out, at once (the start kept out of sight, a fold rolled up, a glide's new view), and only while it stands. */
const passes = new Set(), sharp = new Map(), worded = new Set(), heeds = new Set(); let observer = null, queued = false, wordsQueued = false;
const each = fns => { for (const fn of [...fns]) { try { fn(); } catch (error) { console.error('Logseq Plugin: a pass over the page failed', error); } } };
function run() { queued = false; wordsQueued = false; each(passes); }
function runWords() { if (!wordsQueued) return; wordsQueued = false; each(worded); }
const touches = (change, at) => (change.target.nodeType === 1 && !!change.target.closest(at)) || [...change.addedNodes].some(el => el.nodeType === 1 && (el.matches(at) || !!el.querySelector(at)));
function heardPage(changes) {
  const view = host().defaultView;
  if (changes.some(change => change.type !== 'characterData')) {
    if (heeds.size) { const kids = changes.filter(change => change.type === 'childList'); if (kids.length) for (const fn of [...heeds]) { try { fn(kids); } catch (error) { console.error('Logseq Plugin: a pass over the page failed', error); } } }
    for (const [fn, at] of [...sharp]) if (changes.some(change => change.type === 'childList' && touches(change, at))) each([fn]);
    if (!queued) { queued = true; view.requestAnimationFrame(run); }
  } else if (worded.size && !queued && !wordsQueued) { wordsQueued = true; view.requestAnimationFrame(runWords); }
}
function watch(fn, { at = '', words = false, changes = false } = {}) {
  graphEar();
  if (changes) heeds.add(fn); else if (at) sharp.set(fn, at); else passes.add(fn);
  if (words) worded.add(fn);
  if (!observer) { for (const page of pages()) shownAs.set(page.el, page.uuid);   // a page already on screen as the plugin starts is never held (hold)
    observer = new (host().defaultView.MutationObserver)(heardPage); observer.observe(host().body, { childList: true, subtree: true, characterData: true }); observer.observe(host().documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-color'] }); }
  host().defaultView.requestAnimationFrame(() => { if (passes.has(fn) || sharp.has(fn)) fn(); });
  return () => { passes.delete(fn); sharp.delete(fn); worded.delete(fn); heeds.delete(fn); if (!passes.size && !sharp.size && !heeds.size && observer) { observer.disconnect(); observer = null; } };
}

// The graph changed: said once, a moment after the last change of a burst (typing saves every few letters).
const heard = new Set(), heardAtOnce = new Set(), heardGraph = new Set(); let offChanged = null, timer = 0, offGraph = null, burst = null;
const tell = (all, what) => { for (const one of [...all]) { try { one(what); } catch (error) { console.error('Logseq Plugin: a part could not follow a change', error); } } };
/* What a change can have changed (F88, the owner's recheck of 28 November 2026: at each pause while writing, the whole schema and
   the page's tags were read again though only words were typed). Logseq tells a plugin each change with the nodes it touched
   (blocks, deletedBlockUuids) and the kind of change (txMeta.outlinerOp); the datoms themselves (txData) come empty in Logseq
   2.0.2. A change is "words" when every part of it saved bullets (save-block) whose tags, links, parent and page are as they were
   when last seen: then only those bullets' words changed, and nothing else need be read again. Anything else Logseq does is
   "all", as before. A bullet seen for the first time is never words: what it held before is not known. */
const EVERYTHING = { all: true, schema: true, words: false, nodes: new Set() };
const seenAs = new Map();   // a bullet's uuid -> its tags, links, parent and page as last told
const shape = block => JSON.stringify([(block.tags || []).map(one => one?.id ?? one).sort(), (block.refs || []).map(one => one?.id ?? one).sort(), block.parent?.id ?? block.parent ?? null, block.page?.id ?? block.page ?? null]);
function told(change) {
  const blocks = Array.isArray(change?.blocks) ? change.blocks : [], gone = Array.isArray(change?.deletedBlockUuids) ? change.deletedBlockUuids : [], op = change?.txMeta?.outlinerOp || '';
  if (!blocks.length && !gone.length) return EVERYTHING;
  const nodes = new Set([...blocks.map(block => String(block.uuid || '').toLowerCase()), ...gone.map(uuid => String(uuid).toLowerCase())].filter(Boolean));
  let words = op === 'save-block' && !gone.length;
  for (const block of blocks) {
    const uuid = String(block.uuid || '').toLowerCase(), now = shape(block);
    if (block.name || block.ident || !block.page || seenAs.get(uuid) !== now) words = false;
    seenAs.set(uuid, now);
  }
  if (seenAs.size > 500) seenAs.delete(seenAs.keys().next().value);
  return { all: !words, schema: !words, words, nodes };
}
function joined(a, b) {
  if (!a) return b; if (!b) return a;
  return { all: a.all || b.all, schema: a.schema || b.schema, words: a.words && b.words, nodes: new Set([...a.nodes, ...b.nodes]) };
}
// Whether a place that shows these nodes (uuids) may show something else after the change: anything but words changed, or the
// words of one of them.
const mayShow = (what, uuids) => !what || !what.words || [...uuids].some(uuid => what.nodes.has(String(uuid).toLowerCase()));
function changed(fn, atOnce = false) {
  graphEar();
  (atOnce ? heardAtOnce : heard).add(fn);
  if (!offChanged) offChanged = logseq.DB.onChanged(change => {
    let one = EVERYTHING; try { one = told(change); } catch (error) { /* read as anything */ }
    tell(heardAtOnce, one); burst = joined(burst, one);
    clearTimeout(timer); timer = setTimeout(() => { const what = burst || EVERYTHING; burst = null; G.read.forget(what); tell(heard, what); }, 500);
  });
  return () => { heard.delete(fn); heardAtOnce.delete(fn); if (!heard.size && !heardAtOnce.size && typeof offChanged === 'function') { offChanged(); offChanged = null; clearTimeout(timer); burst = null; } };
}
/* Another graph opened. Logseq does not load a plugin again then; it only says so. Everything the ground remembers of the graph
   before is let go at once (what the reads keep, the sidebar's pages by their number in that graph, the pictures read for an
   export, that graph's own keys), and every place that follows the graph's changes is told as after a change: its lists read
   the graph now open, and the Undo arrow, which stood for a change in the other graph, goes. */
function graphEar() {
  if (offGraph) return;
  try {
    offGraph = logseq.App.onCurrentGraphChanged(() => {
      G.read.forget(); sideUuids.clear(); read.clear(); changedKeys = {}; keysRead(); seenAs.clear();
      clearTimeout(timer); burst = null;
      tell(heardAtOnce, EVERYTHING); tell(heard, EVERYTHING); tell(heardGraph, EVERYTHING);
    }) || true;
  } catch (error) { console.warn('Logseq Plugin: a change of graph cannot be heard', error); }
}
/* Digging, where it meets Logseq's screen. Inside an opened node a value that is a node carries a small arrow before its name
   (drawn by the stylesheet, so nothing is added to Logseq's rows). A plain press on the arrow is the plugin's: fn(editor, uuid)
   answers true when the place takes it. A press on the name itself, and any press with Shift, Cmd, Ctrl or Option, stays
   Logseq's own and goes to that page. Gives back what stops it. */
const ROW = '.bottom-property-pill, .property-pair', VALUE = '.property-value-inner[data-type="node"] a.page-ref[data-uuid]';
function digs(fn) {
  const doc = host(), types = ['pointerdown', 'mousedown', 'click'];
  const on = event => {
    if (event.button !== 0 || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
    const link = event.target.closest?.(VALUE), editor = link?.closest('.lk-editor');
    if (!link || !editor || !link.closest(ROW) || event.clientX - link.getBoundingClientRect().left > 18) return;   // only the arrow
    if (event.type === 'click' && !fn(editor, String(link.getAttribute('data-uuid')).toLowerCase())) return;
    event.preventDefault(); event.stopPropagation();
  };
  for (const type of types) doc.addEventListener(type, on, true);
  return () => { for (const type of types) doc.removeEventListener(type, on, true); };
}
/* Under a bullet Logseq opens its list on a press on a node's own name; on a page the name leads to the node. One way in
   both: a plain press on the name goes there (Shift: in the right sidebar), and the mark after it (MARKS) opens Logseq's list.
   The arrow before the name still digs, and a press with Cmd, Ctrl or Option stays Logseq's. Gives back what stops it. */
const NAMED = '.bottom-property-pill .property-value-inner .select-item > a.page-ref[data-uuid]';
function goes() {
  const doc = host(), types = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'];
  const on = event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey) return;
    const link = event.target.closest?.(NAMED);
    if (!link?.closest('#main-content-container, #right-sidebar, .lk-editor')) return;
    if (link.closest('.lk-editor') && event.clientX - link.getBoundingClientRect().left <= 18) return;   // the arrow
    if (event.type === 'click') open(String(link.getAttribute('data-uuid')), event.shiftKey);
    event.preventDefault(); event.stopPropagation();
  };
  for (const type of types) doc.addEventListener(type, on, true);
  return () => { for (const type of types) doc.removeEventListener(type, on, true); };
}
/* Where a node dug into stands: under the row of the value it was reached through. Answers null when the value has no row in
   this editor, else { top, left } (from the editor's own corner: the row's foot, the value's left edge) and two selectors for
   the style rule that opens the room: row (that row) and mark (the value's own link, whose arrow turns). */
function seat(editor, uuid) {
  const link = [...editor.querySelectorAll(VALUE)].find(one => String(one.getAttribute('data-uuid')).toLowerCase() === uuid && one.closest(ROW) && one.closest('.lk-editor') === editor);
  const row = link?.closest(ROW);
  if (!row) return null;
  const box = link.closest('.property-value-container') || link, at = editor.getBoundingClientRect(), r = row.getBoundingClientRect(), v = box.getBoundingClientRect();
  const inset = parseFloat(editor.ownerDocument.defaultView.getComputedStyle(box).paddingLeft) || 0;   // where the value's words start: past the values' own step in a narrow node
  const kind = row.classList.contains('property-pair') ? '.property-pair' : '.bottom-property-pill', n = [...row.parentElement.children].indexOf(row) + 1;
  /* Under the value pressed, not the first of the row's values (the owner's marked page, 26 November 2026: "You opened low blood
     oxygen, but its details start under cough"), while that leaves the node room to be read; else under the first. */
  const own = (link.closest('.property-value-inner') || link).getBoundingClientRect(), mine = own.left > v.left + 1 && at.right - own.left >= 240;
  return { top: r.bottom - at.top, left: (mine ? own.left : v.left + inset) - at.left, row: `${kind}:nth-child(${n}):has(a.page-ref[data-uuid="${uuid}"])`, mark: `:is(${ROW}) a.page-ref[data-uuid="${uuid}"]` };
}
// How wide the longest property name of an opened node is drawn, so its holder can set the names' column to it.
function names(editor) {
  const range = editor.ownerDocument.createRange();
  let wide = 0;
  for (const key of editor.querySelectorAll(':is(.bottom-property-pill, .property-pair) .property-k')) {
    if (key.closest('.lk-editor') !== editor || !key.offsetParent) continue;
    range.selectNodeContents(key); wide = Math.max(wide, range.getBoundingClientRect().width);
  }
  return Math.ceil(wide);
}
/* With every property shown (Logseq's P then A, "Toggle display hidden properties"), Logseq lists under a node those that
   already stand in their own place too: under its words, or at its line's start or end. Inside an opened node all are drawn as
   one kind of row, so each was said twice (the owner, 27 November 2026: "why are properties being repeated?"). The listed one
   is marked, and left out. placed: the names of the person's own properties that stand at a line's start or end. */
const sameValue = (stands, listed) => {
  const words = stands.textContent.trim(), icon = [...stands.querySelectorAll('[class*="ls-icon-"]')].flatMap(el => [...el.classList]).find(name => name.startsWith('ls-icon-') && name !== 'ls-icon-color-wrap');
  return words ? words === listed.textContent.trim() : icon ? !!listed.querySelector('.' + CSS.escape(icon)) : stands.dataset.type === listed.dataset.type;
};
function once(placed) {
  for (const row of host().querySelectorAll('.lk-editor .ls-properties-area .property-pair')) {
    const block = row.closest('.ls-block[blockid]'), name = row.querySelector('.property-k')?.textContent.trim();
    if (!block || !name) continue;
    const own = selector => [...block.querySelectorAll(selector)].filter(el => el.closest('.ls-block[blockid]') === block && el.getClientRects().length);
    let twice = own('.positioned-properties.block-below .bottom-property-pill .property-k').some(key => key.textContent.trim() === name);
    const value = !twice && (name === 'Status' || name === 'Priority' || placed.has(name)) && row.querySelector('.property-value-inner');
    if (value) twice = own('.positioned-properties:is(.block-left, .block-right) .property-value-inner').some(stands => sameValue(stands, value));
    row.toggleAttribute('data-lk-twice', twice);
  }
}
// The caret put into a node's words, wherever Logseq shows the node.
const edit = (uuid, at) => logseq.Editor.editBlock(String(uuid), ...(Number.isInteger(at) ? [{ pos: at }] : []));
/* A press on the empty part of an opened node's line (F264, 28 November 2026: a press in an opened node did not put the caret
   at the end of its words). On the node's own page Logseq's words reach the line's end, so a press beside them puts the caret at
   their end. Opened in place, the words stop at their last letter so that the node's tag stands right after them (OPENED), and a
   press beside them fell on the line's own ground, which Logseq does not take: it is taken here as Logseq takes a press after
   the words. A press on a tag, a link or the words themselves stays Logseq's. Gives back what stops it. */
function endPresses() {
  const doc = host(), ROW = '.lk-open .lk-editor .block-row';
  let opened = 0;
  const on = event => {
    if (event.button !== 0 || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
    const row = event.target.closest?.(ROW);
    if (!row || !(event.target === row || event.target.matches('.ls-block-right, .block-tags'))) return;
    const uuid = row.closest('.ls-block[blockid]')?.getAttribute('blockid');
    if (!uuid) return;
    event.preventDefault(); event.stopPropagation();
    // A pointerdown held back holds back the mousedown after it (the browser's rule): the words are opened once, on the first.
    if (Date.now() - opened < 400) return;
    opened = Date.now();
    logseq.Editor.editBlock(uuid).catch(error => console.warn('Logseq Plugin: the words could not be opened', error));
  };
  for (const type of ['pointerdown', 'mousedown']) doc.addEventListener(type, on, true);
  return () => { for (const type of ['pointerdown', 'mousedown']) doc.removeEventListener(type, on, true); };
}
// The text box of the bullet being written in, or null.
const writing = () => { const el = host().activeElement; return el?.tagName === 'TEXTAREA' && el.closest('.ls-block[blockid]') ? el : null; };
/* The id of the bullet being written in, wherever Logseq shows it, or null. The box that has the keys says first: Logseq names
   it after its bullet ("edit-block-" and the id), and it lies in that bullet. With no such box the answer is Logseq's own
   (checkEditing), which is the very test its updateBlock makes before it puts the words it was given into the open box. */
async function writingIn() {
  const el = writing(), named = /^edit-block-(.+)$/.exec(el?.id || '')?.[1] || el?.closest('.ls-block[blockid]')?.getAttribute('blockid');
  if (named) return named.toLowerCase();
  try { const held = await logseq.Editor.checkEditing(); return typeof held === 'string' && held ? held.toLowerCase() : null; } catch (error) { return null; }
}

/* A page in Logseq's right sidebar. Logseq draws it with no title of its own (its name stands in the section's head), so which
   page a section shows is read from Logseq's own list of what the sidebar holds, in the sections' order. Answers the page's
   uuid, '' while it is being read (the pass over the screen runs again once it is), or null for what is no sidebar page. */
const SIDE_PAGE = '#right-sidebar .sidebar-item.item-type-page';
const sideUuids = new Map();   // a page's id in the graph -> its uuid, once read
function sidePage(el) {
  const item = el.closest(SIDE_PAGE);
  if (!item) return null;
  let held = [];
  try { held = (host().defaultView.logseq.api.get_state_from_store('sidebar/blocks') || []).filter(one => one?.[2] === 'page'); } catch (error) { held = []; }
  const id = held[[...host().querySelectorAll(SIDE_PAGE)].indexOf(item)]?.[1];
  if (id == null) return '';
  if (!sideUuids.has(id)) {
    sideUuids.set(id, '');
    Promise.resolve(logseq.Editor.getPage(id)).then(page => { if (page?.uuid) { sideUuids.set(id, String(page.uuid).toLowerCase()); run(); } else sideUuids.delete(id); }).catch(() => sideUuids.delete(id));
  }
  return sideUuids.get(id);
}
function pages() {
  const out = [];
  for (const el of host().querySelectorAll(PAGE)) {
    if (el.closest(OURS)) continue;
    const side = sidePage(el);
    const uuid = side != null ? side : (el.querySelector(PAGE_NODE) || (el.querySelector('.ls-page-title') ? null : el.querySelector(FIRST_NODE)))?.getAttribute('blockid');
    if (uuid) out.push({ el, uuid: uuid.toLowerCase(), feed: !!el.closest(FEED), side: !!el.closest('#right-sidebar') });
  }
  return out;
}
// The first of a page's own: a node opened in one of its lists is a whole page of Logseq's inside it, with a title and
// properties of its own, which are not this page's.
const own = (el, selector) => [...el.querySelectorAll(selector)].find(one => !one.closest('.lk-open')) || null;
// Logseq draws a page as two boxes: the page itself, then its references. The plugin's own stands between them, a child of the
// page's box that Logseq does not draw and so does not take away while the page stays.
function pageFoot(el, name) {
  let foot = [...el.children].find(child => child.classList.contains(name));
  if (!foot) { foot = host().createElement('div'); foot.className = name; const first = el.firstElementChild; if (first) first.after(foot); else el.appendChild(foot); }
  return foot;
}

/* A page held still as it opens (the owner, 28 November 2026: Relations stays above a page's own bullets, "A. Above the bullets,
   as now"). What the plugin puts above the bullets on the main page (the page's place, its Relations) is read from the graph
   after Logseq has drawn the page, and it would push the bullets down under the eyes; and what stands above them came in one
   piece after another (the place line, Logseq's property rows, Relations), each a jump. So the whole page stays unseen until
   each part has said its piece is in and the title's block has come to rest (settle), at most HOLD_MS, and then shows at once. hold(el, uuid, what) -> done(): el is the page from
   pages(), what names the piece being waited for; done() says it is in (more than once is the same). A page is held only once,
   as it opens: a piece drawn again later on the same page, or on a page already shown as the plugin starts, holds nothing. A journal day (its Relations stand at its foot), the
   journals feed, a page in the sidebar and a page opened in a list are never held, nor a page that holds the bullet being
   written (Cmd-, out of a bullet while writing in it): hidden, the bullet would lose the keys. HELD is the stylesheet that
   hides them. */
const HOLD_MS = 500, holding = new WeakMap(), shownAs = new WeakMap();
function hold(el, uuid, what) {
  const late = begun ? begun.wait() : null, done = holdPage(el, uuid, what);
  return late ? () => { done(); late(); } : done;
}
function holdPage(el, uuid, what) {
  const none = () => {};
  if (!el?.isConnected || !el.closest('#main-content-container') || el.closest(FEED) || el.closest(OURS) || el.classList.contains('is-journals')) return none;
  if (shownAs.get(el) === uuid) return none;
  if (el.contains(writing())) { free(el); shownAs.set(el, uuid); return none; }   // shown as it is, the bullet keeping the keys
  let one = holding.get(el);
  if (one && one.uuid !== uuid) { free(el); one = null; }
  if (!one) { one = { uuid, waiting: new Set(), timer: host().defaultView.setTimeout(() => free(el), HOLD_MS) }; holding.set(el, one); el.setAttribute('data-lk-hold', ''); }
  one.waiting.add(what);
  return () => { if (holding.get(el) !== one) return; one.waiting.delete(what); if (!one.waiting.size) settle(el, one); };
}
/* Every piece asked for is in: the page is shown once what Logseq itself still draws in the title's block (its property rows)
   has come to rest, three frames alike, within the same half second (F42, 28 November 2026: the place line, Logseq's property
   rows and Relations came in one after another above the bullets, six jumps). */
function settle(el, one) {
  const view = host().defaultView; let last = null, same = 0;
  const look = () => {
    if (holding.get(el) !== one) return;
    const block = el.querySelector('.ls-page-title'), now = block ? Math.round(block.getBoundingClientRect().height) : 0;
    if (now === last) same++; else { same = 0; last = now; }
    if (same >= 3) free(el); else view.requestAnimationFrame(look);
  };
  view.requestAnimationFrame(look);
}
/* Whether the page in the main view is still to be shown whole (held, or just put in and not yet seen by the parts' first pass,
   which hold it): what stands over it until then (the view before, beside/glide.js) waits for it, so the two change in one frame. */
const firstSeen = new WeakMap();
function unshown() {
  const page = pages().find(one => !one.feed && !one.side && one.el.closest('#main-content-container'));
  if (!page) return false;
  if (page.el.hasAttribute('data-lk-hold')) return true;
  if (shownAs.get(page.el) === page.uuid || page.el.classList.contains('is-journals') || page.el.contains(writing())) return false;
  if (!firstSeen.has(page.el) || firstSeen.get(page.el).uuid !== page.uuid) firstSeen.set(page.el, { uuid: page.uuid, at: Date.now() });
  return Date.now() - firstSeen.get(page.el).at < 120;   // a frame or two for the first pass; a page no part holds is shown then
}
function free(el) {
  const one = holding.get(el);
  if (!one) return;
  host().defaultView.clearTimeout(one.timer); holding.delete(el); shownAs.set(el, one.uuid); el.removeAttribute('data-lk-hold');
}
// The whole page unseen while held: its title's block (the title, the place line, Logseq's property rows, Relations) and its bullets.
/* And room for the scrollbar always kept (calm review in action, 5 December 2026): where a scrollbar takes room (Linux, or a Mac
   set to show scroll bars always), a page that grows past the window as a node opens in a list brought one, and the whole page
   slid 7 to the left, and back as it closed. Where scrollbars float over the page this keeps no room and changes nothing. */
const HELD = `${PAGE}[data-lk-hold] > .page-inner { visibility: hidden !important; }
#main-content-container { scrollbar-gutter: stable; }`;
/* The plugin's start, drawn once (F140, 27 November 2026: as the plugin was loaded again the page was redrawn seven times in its
   first second, 24 jumps with nothing pressed, because each part's sheet and each piece came in a frame of its own). While the
   plugin starts, each piece it puts into Logseq's window stays out of sight and takes no room (marked as it comes, before it is
   painted), and a part that reads the graph before its piece is whole says so through hold(), as when a page opens. settle()
   waits until every piece asked for is in, at most START_MS after the parts began; show(then) runs then() (the frame's sheets
   put in, plugin.js) and shows every piece, all in one task, so the page changes once. */
const START_MS = 1500;
let begun = null;
function starting() {
  const doc = host(), win = doc.defaultView, marked = new Set(), waiting = new Set();
  const ours = el => [...el.classList].some(name => name.startsWith('lk-')) || !!el.querySelector('[class*="lk-"]');
  const mark = el => { if (el.nodeType === 1 && el.parentElement !== doc.head && ours(el)) { el.setAttribute('data-lk-start', ''); marked.add(el); } };
// The three ids that are never there put the rule over any sheet's own rule for the piece.
  const sheet = doc.createElement('style'); sheet.id = 'lk-starting'; sheet.textContent = '[data-lk-start]:not(#lk-a):not(#lk-b):not(#lk-c) { display: none !important; }'; doc.head.append(sheet);
  const unwatch = watch(changes => { for (const change of changes) for (const el of change.addedNodes) mark(el); }, { changes: true });   // through the one watcher
  const one = begun = {
    wait() { const token = {}; waiting.add(token); return () => { waiting.delete(token); }; },
    // Two frames are left for the parts' first passes over the page, which say what they wait for; time is counted too, since a hidden window draws no frames.
    settle() { const end = Date.now() + START_MS; return new Promise(resolve => { const look = () => (!waiting.size || Date.now() >= end ? resolve() : setTimeout(look, 16)); setTimeout(look, 50); }); },
    show(then) {
      if (begun === one) begun = null;
      unwatch();
      try { then?.(); } finally { for (const el of marked) el.removeAttribute('data-lk-start'); marked.clear(); sheet.remove(); for (const el of doc.querySelectorAll('[data-lk-left]')) el.remove(); for (const el of doc.querySelectorAll('[data-lk-leaving]')) el.removeAttribute('data-lk-leaving'); }
    },
  };
  return one;
}
/* A reload handed over (F140, 28 November 2026: loaded again, the plugin took its look and its pieces away as the old one stopped
   and the new one brought them back 0.9 to 4 s later; in between Logseq drew its own Linked and Unlinked references, its tags and
   its title row, and the page changed shape eight times). Logseq says it is about to load the plugin again before it stops it
   (LSPluginCore's beforereload, outside the plugin API). Then, as the plugin stops, leave() puts a still copy of each of its sheets
   and of each of its pieces just before the piece (kept out of sight, not moved), the copies' names turned (lk- to lkleft-, in the pieces and in the sheets alike,
   so the copies look the same and nothing of the new start takes one for its own), and the new start takes the copies away in
   the task that shows its own (starting, show): the page changes once, or not at all. A copy no start took away goes by itself
   after LEFT_MS. A plugin switched off or taken away leaves nothing: Logseq says nothing before that. */
const LEFT_MS = 20000;
let reloading = false;
function handOver() {
  const core = host().defaultView.LSPluginCore, id = logseq.baseInfo?.id;
  if (typeof core?.on !== 'function' || !id) return () => {};
  const heard = plugin => { if (plugin?.id === id) reloading = true; };
  core.on('beforereload', heard);
  return () => { try { core.off?.('beforereload', heard); } catch (error) { /* Logseq let it go */ } };
}
function leave() {
  if (!reloading) return;
  reloading = false;
  const doc = host(), stamp = String(Date.now());
  const turn = css => css.replace(/\.lk-/g, '.lkleft-').replace(/(\[class[*^~|$]?=\s*["']?)lk-/g, '$1lkleft-');
  const turnClasses = el => { const names = el.getAttribute('class'); if (names && /(^|\s)lk-/.test(names)) el.setAttribute('class', names.replace(/(^|\s)lk-/g, '$1lkleft-')); };
  // A piece of the plugin's: an element whose every class is the plugin's, not inside another such (Logseq's own elements carry
  // classes of Logseq's beside any the plugin gave them, and are never copied).
  const ours = el => el.classList.length > 0 && [...el.classList].every(name => name.startsWith('lk-'));
  const tops = [];
  for (const el of doc.body.querySelectorAll('[class*="lk-"]')) if (ours(el) && !tops.some(top => top.contains(el))) tops.push(el);
  for (const sheet of doc.head.querySelectorAll('style[id^="lk-"]')) { const copy = doc.createElement('style'); copy.dataset.lkLeft = stamp; copy.textContent = turn(sheet.textContent); doc.head.append(copy); }
  /* The copy stands before its piece, and the piece itself is kept out of sight until the new start shows its own: never put
     out of its place, since some are Logseq's own elements (a sidebar section's holder, drawn by Logseq for the plugin), which
     the new start fills again. */
  const hide = doc.createElement('style'); hide.dataset.lkLeft = stamp; hide.textContent = '[data-lk-leaving] { display: none !important; }'; doc.head.append(hide);
  for (const top of tops) {
    const copy = top.cloneNode(true);
    for (const el of [copy, ...copy.querySelectorAll('[class], [id]')]) { turnClasses(el); el.removeAttribute('id'); }
    copy.dataset.lkLeft = stamp; copy.inert = true;
    top.before(copy); top.setAttribute('data-lk-leaving', stamp);
  }
  doc.defaultView.setTimeout(() => { for (const el of doc.querySelectorAll(`[data-lk-left="${stamp}"]`)) el.remove(); for (const el of doc.querySelectorAll(`[data-lk-leaving="${stamp}"]`)) el.removeAttribute('data-lk-leaving'); }, LEFT_MS);
}

// Under the title and the page's properties, above the page's own bullets: the last thing inside the title's block. null where
// the page has no title of its own (a bullet shown as a page).
function pageUnder(el, name) {
  // A page in the sidebar has no title block: there it is the box that holds the page's properties, above its bullets.
  const block = own(el, ':scope > .page-inner .ls-page-title .ls-block') || (el.closest(SIDE_PAGE) ? own(el, ':scope > .page-inner .ls-sidebar-page-properties')?.parentElement : null);
  if (!block) return null;
  let under = [...block.children].find(child => child.classList.contains(name));
  if (!under) { under = host().createElement('div'); under.className = name; block.appendChild(under); }
  return under;
}
// Under the title's own row and above the page's properties, inside the title's block.
function pageHead(el, name, above = false) {
  const row = own(el, ':scope > .page-inner .ls-page-title .ls-block > .is-page-title-row');
  if (!row) {
    // A page in the sidebar: its name is in the section's head, so what stands by a title stands first in the page, above its properties.
    const props = el.closest(SIDE_PAGE) ? own(el, ':scope > .page-inner .ls-sidebar-page-properties') : null;
    if (!props) return null;
    let line = [...props.parentElement.children].find(child => child.classList.contains(name));
    if (!line) { line = host().createElement('div'); line.className = name; if (above) props.parentElement.prepend(line); else props.before(line); }
    return line;
  }
  // One piece of a name in a title's block: one already standing at the title's end (titleEnd) is the one answered, never a
  // second made under the title (page/place.js made one and took it away again at every frame, F140).
  let head = [...row.parentElement.children].find(child => child.classList.contains(name)) || [...(row.querySelector('.ls-block-right')?.children || [])].find(child => child.classList.contains(name));
  if (!head) { head = host().createElement('div'); head.className = name; if (above) row.before(head); else row.after(head); }
  return head;
}
/* What each line of the left sidebar's Favorites and Recent is. Logseq's rows are not moved or added to: each is marked with its
   kind (a row's own picture cannot say it, since a picked icon replaces the tag's or the property's), and the sheet (CALM.left)
   draws the kind's mark before its name and stands Recent in its groups. A row is found in Logseq's list by its place, else by
   its name. Asked again when the names on screen change, or the graph does. */
const SIDE_LISTS = { favorite: '.left-sidebar-inner li.favorite-item', recent: '.left-sidebar-inner li.recent-item' };
function sideKinds(lists) {
  const asked = {}; let stopped = false;
  const rows = at => [...host().querySelectorAll(at)];
  const name = row => row.querySelector('.page-title')?.textContent.trim() || '';
  const passOne = async (key, kinds) => {
    const now = rows(SIDE_LISTS[key]), names = now.map(name).join('\n');
    if (!now.length || (names === asked[key] && now.every(row => row.dataset.lkKind))) return;
    asked[key] = names;
    const list = await kinds().catch(() => []);
    if (stopped) return;
    rows(SIDE_LISTS[key]).forEach((row, i) => {
      const said = name(row), found = list[i]?.title.trim() === said ? list[i] : list.find(one => one.title.trim() === said);
      const kind = found?.kind || 'page';
      if (row.dataset.lkKind !== kind) row.dataset.lkKind = kind;
    });
  };
  const pass = () => { for (const [key, kinds] of Object.entries(lists)) if (SIDE_LISTS[key]) passOne(key, kinds); };
  const offs = [watch(pass), changed(() => { for (const key of Object.keys(asked)) asked[key] = ''; pass(); })];
  return () => { stopped = true; for (const off of offs) off(); for (const at of Object.values(SIDE_LISTS)) for (const row of rows(at)) delete row.dataset.lkKind; };
}
// The sheet that leaves the named tags off the title of one opened node (its holder's number), and of no node under it.
const hushTags = (k, titles) => titles.map(title => `:is(#lk-none, .lk-open)[data-k="${k}"] > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .ls-block-right .block-tag:has(a.tag[data-ref="${String(title).replace(/["\\\n]/g, '\\$&')}" i]) { display: none !important; }`).join('\n');
/* The places at the top of the left sidebar (Logseq's "Navigations"): each of Logseq's rows marked with what it is, so the
   sheet (CALM.left) draws its mark, Journals with today's day; after them a row for each of the plugin's own places
   (lines: { key, word, open(), side(), path }), drawn as Logseq draws its rows: a press opens the place, Shift-press opens
   it in the right sidebar, and the row is lit while the place is open. Logseq's own list of what to show (its filter press
   over the rows) gets a line for each of them too, ticked while shown; what is left out is kept on this Mac. Gives back what
   stops it. */
const NAV = '.left-sidebar-inner .sidebar-navigations';
const NAV_KINDS = [['journals-nav', 'day'], ['flashcards-nav', 'flashcards'], ['all-pages-nav', 'pages'], ['graph-view-nav', 'graph'], ['tasks', 'tasks'], ['assets', 'assets']];
const NAV_LINES = ['Flashcards', 'Pages', 'Graph view', 'Tasks', 'Assets'];
function sideNav(lines) {
  const doc = host(), win = doc.defaultView, hidden = kept('lk.side-nav-hidden', []);
  const out = () => { const list = hidden.get(); return new Set(Array.isArray(list) ? list : []); };
  const lit = line => win.location.hash.split('?')[0] === '#/' + line.path;
  const row = line => {
    const box = doc.createElement('div'), a = doc.createElement('a'), word = doc.createElement('span');
    box.className = 'lk-nav'; box.dataset.lkNav = line.key;
    a.className = 'item group flex items-center text-sm rounded-md font-medium'; a.dataset.lkKind = line.key;
    word.className = 'flex-1'; word.textContent = line.word;
    a.append(word); box.append(a);
    a.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); (event.shiftKey ? line.side : line.open)(); });
    return box;
  };
  // A line's tick, drawn as Logseq draws its own: the check copied from one of its ticked lines, nothing where unticked.
  const tick = (el, on, items) => {
    el.setAttribute('aria-checked', String(on)); el.toggleAttribute('data-checked', on);
    const box = el.querySelector(':scope > span'), like = items.find(one => one.getAttribute('aria-checked') === 'true')?.querySelector(':scope > span');
    if (box) box.innerHTML = on && like ? like.innerHTML : '';
  };
  const pass = () => {
    const nav = doc.querySelector(NAV);
    if (nav) {
      const day = String(new Date().getDate());
      for (const [cls, kind] of NAV_KINDS) for (const a of nav.querySelectorAll(`:scope > .${cls} > a.item`)) { if (a.dataset.lkKind !== kind) a.dataset.lkKind = kind; if (kind === 'day' && a.dataset.lkDay !== day) a.dataset.lkDay = day; }
      const gone = out();
      for (const line of lines) {
        let el = nav.querySelector(`:scope > [data-lk-nav="${line.key}"]`);
        if (gone.has(line.key)) { el?.remove(); continue; }
        if (!el) { el = row(line); nav.append(el); }
        else if (el !== nav.lastElementChild && !lines.slice(lines.indexOf(line) + 1).some(next => el.nextElementSibling?.dataset.lkNav === next.key)) nav.append(el);   // Logseq drew a row of its own after ours: ours go back to the end
        const on = lit(line);
        if (el.classList.contains('active') !== on) { el.classList.toggle('active', on); el.firstElementChild.classList.toggle('active', on); }
      }
    }
    // Logseq's list of what the top shows: the menu holding its lines; ours under them.
    for (const menu of doc.querySelectorAll('.ui__dropdown-menu-content')) {
      const items = [...menu.querySelectorAll(':scope > [role="menuitemcheckbox"]:not(.lk-navline)')];
      if (!items.length || !NAV_LINES.every(word => items.some(one => one.textContent.trim() === word))) continue;
      const gone = out();
      for (const line of lines) {
        let el = menu.querySelector(`:scope > [data-lk-navline="${line.key}"]`);
        if (!el) {
          el = items[items.length - 1].cloneNode(true); el.removeAttribute('id'); el.classList.add('lk-navline'); el.dataset.lkNavline = line.key;
          el.lastChild.textContent = line.word;
          el.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); const now = out(); if (now.has(line.key)) now.delete(line.key); else now.add(line.key); hidden.set([...now]); pass(); });
          el.addEventListener('pointerenter', () => el.setAttribute('data-highlighted', '')); el.addEventListener('pointerleave', () => el.removeAttribute('data-highlighted'));
          menu.append(el);
        }
        const on = !gone.has(line.key);
        if ((el.getAttribute('aria-checked') === 'true') !== on || (on && !el.querySelector(':scope > span svg') && items.some(one => one.getAttribute('aria-checked') === 'true'))) tick(el, on, items);   // never again and again where Logseq shows no tick to copy
      }
    }
  };
  const offs = [watch(() => pass()), watch(() => pass(), { at: '.ui__dropdown-menu-content' })];   // the one watcher: after Logseq redraws, and the moment a menu opens
  /* A right-click on any of the rows opens Logseq's own list of what to show, at the pointer (the owner, 10 December 2026:
     "remove the show / hide button above Journals. Just have a right click button on the items that show the exact same
     menu"). Logseq's press for it is kept in the page, unseen (CALM.left), and pressed here: Logseq stands its list by that
     press, so the press is put under the pointer for as long as the list is open (tried: put back at once, and the list went
     back with it), its left edge at the pointer as a right-click menu's is. */
  let moved = null, movedAt = 0;
  const back = () => { if (!moved || Date.now() - movedAt < 400 || doc.querySelector('.ui__dropdown-menu-content')) return; moved.style.cssText = ''; moved = null; };   // not before Logseq has drawn its list
  const onMenu = event => {
    if (!event.target.closest?.(`${NAV} a.item`)) return;
    const press = doc.querySelector(`.left-sidebar-inner .sidebar-content-group:has(.sidebar-navigations) .hd .as-edit`), box = press?.parentElement;
    if (!press) return;
    event.preventDefault(); event.stopPropagation();
    if (doc.querySelector('.ui__dropdown-menu-content')) return;
    const wide = 16 * 8;   // Logseq's list is 8rem wide at least, and stands centred under its press
    box.style.cssText = `position: fixed !important; left: ${Math.round(Math.min(event.clientX + wide / 2, win.innerWidth - wide / 2 - 8))}px !important; top: ${Math.round(event.clientY) - 10}px !important; width: 0; height: 0; overflow: hidden;`;
    moved = box; movedAt = Date.now();
    press.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, clientX: event.clientX, clientY: event.clientY, button: 0, view: win }));
  };
  doc.addEventListener('contextmenu', onMenu, true);
  offs.push(watch(back), () => { doc.removeEventListener('contextmenu', onMenu, true); if (moved) moved.style.cssText = ''; });
  win.addEventListener('hashchange', pass);
  pass();
  return () => { for (const off of offs) off(); win.removeEventListener('hashchange', pass); for (const el of doc.querySelectorAll('.lk-nav, .lk-navline')) el.remove(); for (const a of doc.querySelectorAll(`${NAV} a[data-lk-kind]`)) { delete a.dataset.lkKind; delete a.dataset.lkDay; } };
}

/* Logseq lends its editor (Experiments.Components.Editor) only inside a tree it hosts itself. Its guide (experiments_api_guide.md)
   gives it `page`, a page's name; the plugin hands it any node's uuid instead, a bullet's too, and Logseq 2.0.2 draws that node
   whole with what is under it (so every node opened in place since 25 November 2026; tried again on a bullet's uuid, 28
   November 2026). An update of Logseq that holds to its guide would take this away without a word in its changelog. One piece
   is kept there (registerDaemonRenderer) and puts an editor into each element asked for (createPortal). Logseq shows a piece
   added to its tree only when it next draws its window anew, so the window's address is marked and unmarked once after the
   start: drawn anew in place, no page change, no step added to Back, and never while a bullet is being written. */
const editor = (() => {
  const spots = new Map(); let bump = null, off = null, count = 0;
  const kit = () => { try { const E = logseq.Experiments; return E?.Components?.Editor && E.React && E.ReactDOM?.createPortal ? E : null; } catch (error) { return null; } };
  function ensure() {
    if (off || !kit()) return;
    const { React, ReactDOM, Components } = kit();
    /* Each node drawn once: a node added (a value dug into) does not draw again the nodes already open, which Logseq would
       redraw from nothing for a few frames, a row gone and the page hopping (F131). */
    const Spot = React.memo(({ uuid }) => React.createElement(Components.Editor, { page: uuid }));
    const Host = () => {
      const [, set] = React.useState(0);
      React.useEffect(() => { bump = () => set(n => n + 1); return () => { bump = null; }; }, []);
      for (const el of [...spots.keys()]) if (!el.isConnected) spots.delete(el);
      return React.createElement(React.Fragment, null, ...[...spots].map(([el, spot]) => ReactDOM.createPortal(React.createElement(Spot, { uuid: spot.uuid }), el, spot.key)));
    };
    off = logseq.Experiments.registerDaemonRenderer('lk-node-editor', { render: () => React.createElement(Host) }) || (() => {});
  }
  function start() {
    if (!kit()) return;
    ensure();
    let tries = 0;
    const mount = async () => {
      if (bump || ++tries > 20) return;
      let writing = false; try { writing = !!(await logseq.Editor.checkEditing()); } catch (error) { /* not known: go on */ }
      const win = host().defaultView;
      if (writing) { setTimeout(mount, 3000); return; }
      const base = win.location.href.split('#')[0], was = win.location.hash || '#/', marked = was + (was.includes('?') ? '&' : '?') + 'lk-editor=1';
      win.location.replace(base + marked);
      setTimeout(() => { if (win.location.hash === marked) win.location.replace(base + was); setTimeout(mount, 1500); }, 600);
    };
    setTimeout(mount, 1200);
  }
  return {
    start,
    can: () => !!kit() && !!bump,
    show(el, uuid) {
      if (!el || !kit() || !G.read.UUID.test(String(uuid || ''))) return () => {};
      spots.set(el, { uuid: String(uuid), key: `${uuid}:${++count}` });
      ensure(); bump?.();
      return () => { if (spots.delete(el)) bump?.(); };
    },
    // fn runs once, when Logseq has drawn the node into el and it has come to rest. Gives back what runs it now.
    whole(el, fn) {
      const view = el.ownerDocument.defaultView; let rest = 0, done = false;
      const now = () => { if (done) return; done = true; watcher.disconnect(); view.clearTimeout(rest); view.clearTimeout(cap); fn(); };
      const watcher = new view.MutationObserver(() => { view.clearTimeout(rest); if (el.querySelector('.ls-block')) rest = view.setTimeout(now, 70); });
      watcher.observe(el, { childList: true, subtree: true, characterData: true });
      const cap = view.setTimeout(now, 900);
      return now;
    },
    stop() { spots.clear(); try { bump?.(); if (typeof off === 'function') off(); } catch (error) { /* gone with the plugin */ } off = null; },
  };
})();

/* Where the keys are now, for what takes them for a while: gives back what returns them there. A bullet being written that
   Logseq has closed meanwhile is opened again, the caret where it was. */
function keepPlace() {
  const el = host().activeElement, block = el?.tagName === 'TEXTAREA' ? el.closest('.ls-block[blockid]') : null;
  const uuid = block?.getAttribute('blockid'), at = el?.selectionStart;
  return () => { if (el?.isConnected && el !== host().body) el.focus({ preventScroll: true }); else if (uuid) logseq.Editor.editBlock(uuid, { pos: at }); };
}
/* The bullet being written left as Logseq's Escape leaves it, for a write that adds a bullet (ground/write.js): a bullet landing
   after or under the one being written has Logseq save its box as it reads, and a #tag in it then makes a tag named by an id
   (tried in Logseq 2.0.2, 27 November 2026). Gives back what opens the bullet again, the caret where it was; it never fails, so
   a write that was made is never answered as refused. */
async function setDown() {
  const el = writing(), uuid = el?.closest('.ls-block[blockid]')?.getAttribute('blockid'), at = el?.selectionStart;
  let held = false; try { held = !!(await logseq.Editor.checkEditing()); } catch (error) { /* not known: the box on screen says */ }
  if (!uuid && !held) return () => {};   // Logseq can still hold a bullet as being written after its box has gone
  await logseq.Editor.exitEditingMode(false);
  await new Promise(done => host().defaultView.setTimeout(done, 200));
  return uuid ? async () => { try { await logseq.Editor.editBlock(uuid, { pos: at }); } catch (error) { console.warn('Logseq Plugin: the bullet could not be opened again', error); } } : () => {};
}
/* A file of this Mac, read whole. Logseq serves any whole path on its assets:// address (its own code, electron/core.cljs,
   2.0.2; what stands after a ? or a # is cut off there, so each piece of the path is written safe). The name, title and type
   are the ones Logseq gives the file's node, and sum is the checksum it keeps of it (SHA-256, as its own asset.cljs makes it),
   taken with the window's own crypto, the one Logseq uses. */
async function file(path) {
  const at = String(path ?? ''), name = at.split('/').filter(Boolean).pop() || '';
  const cannot = () => Object.assign(new Error(`${name || 'The file'} could not be read`), { plain: true });
  if (!at.startsWith('/') || !name) throw cannot();
  let bytes = null;
  try { const got = await fetch('assets://' + at.split('/').map(encodeURIComponent).join('/')); if (got.ok) bytes = await got.arrayBuffer(); } catch (error) { bytes = null; }
  if (!bytes) throw cannot();
  const dot = name.lastIndexOf('.'), ending = dot > 0 ? name.slice(dot + 1) : '';
  const digest = await host().defaultView.crypto.subtle.digest('SHA-256', bytes).catch(() => null);
  if (!digest) throw cannot();
  const sum = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  return { path: at, name, title: ending ? name.slice(0, dot) : name, type: ending.toLowerCase(), size: bytes.byteLength, bytes, sum };
}
/* A PDF's words, for Search (the owner, 10 December 2026: "Searching withing files would be good"). Logseq shows a PDF with
   pdf.js, which it loads into its window (pdfjsLib, 4.2 in Logseq 2.0.4, its worker beside it): the same reader is asked
   here, so nothing is added to the plugin for it. The bytes are copied into the window's own kind of array. */
async function pdfText(bytes, most = 200000) {
  const win = host().defaultView, lib = win.pdfjsLib;
  if (!lib?.getDocument) return null;
  const task = lib.getDocument({ data: new win.Uint8Array(bytes), isEvalSupported: false, stopAtErrors: false });
  const doc = await task.promise;
  let out = '';
  try {
    for (let n = 1; n <= doc.numPages && out.length < most; n++) {
      const page = await doc.getPage(n), got = await page.getTextContent();
      out += got.items.map(item => (item.str || '') + (item.hasEOL ? '\n' : '')).join('') + '\n';
      page.cleanup?.();
    }
  } finally { await Promise.resolve(doc.destroy?.()).catch(() => {}); }
  return out;
}
/* A file handed to an empty bullet, as Logseq itself takes a file. Its plugin API has no call that makes a file's node; its own
   editor does, on a paste (frontend/handler/paste.cljs and editor/assets.cljs, 2.0.2): the file is copied into the graph's
   assets folder and the empty bullet being written becomes the file's node, in one write. So the bullet is opened in Logseq's
   own box and handed the file as a paste. Two things of Logseq's are named: the box, by the name Logseq gives it after its
   bullet, and the bullet's element, to know it is drawn.
   The file goes only into that bullet: nothing is pasted unless the box is the bullet's own and Logseq says that very bullet is
   the one being written. A bullet that is not drawn cannot be opened, so the page show (a uuid) is shown for the moment and
   the screen put back after. taken() is asked until it answers (Logseq has made the node) or patience (ms) runs out: answers
   what it answered, or null. A refusal comes before the paste, so nothing of the file is in the graph then. */
async function fileInto(uuid, given, { show = '', taken, patience = 30000 } = {}) {
  const doc = host(), view = doc.defaultView, id = String(uuid).toLowerCase(), was = view.location.hash, scroller = doc.getElementById('main-content-container'), top = scroller?.scrollTop;
  const rest = ms => new Promise(done => view.setTimeout(done, ms));
  const wait = async (ask, ms, every = 60) => { for (const end = Date.now() + ms; ;) { const got = await ask(); if (got || Date.now() > end) return got || null; await rest(every); } };
  const drawn = () => doc.querySelector(`.ls-block[blockid="${id}"]`), box = () => doc.getElementById('edit-block-' + id);
  const cannot = words => Object.assign(new Error(words), { plain: true });
  let moved = false;
  try {
    if (!(await wait(drawn, 400)) && show) { moved = true; await logseq.App.pushState('page', { name: String(show) }); await wait(drawn, 4000); }
    if (!drawn()) throw cannot('its page did not come on screen');
    /* Opened for writing; asked again where a page still settling took the first ask. A page just shown is drawn a second
       time a moment later, and the box Logseq opened first goes with that drawing: the caret then stands nowhere (F262, tried in
       Logseq 2.0.2, 28 November 2026: a page made a moment before, editBlock 90 ms after it was shown). So the box counts as
       open only once it holds the caret and is still the same box a moment later. */
    const open = () => { const el = box(); if (el && doc.activeElement !== el) el.focus(); return el && doc.activeElement === el ? el : null; };
    const settled = async () => { const first = open(); if (!first) return null; await rest(moved ? 300 : 0); return open() === first ? first : null; };
    let mine = null;
    for (let tries = 0; !mine && tries < 4; tries++) { if (!box()) { await logseq.Editor.editBlock(id); await wait(box, 1500); } mine = await wait(settled, 1500, 100); }
    if (!mine) throw cannot('its bullet could not be opened');
    const held = await logseq.Editor.checkEditing().catch(() => false);
    if (mine.value.trim()) throw cannot('words were typed into the bullet made for it, and they stay there');   // the person typed on: their letters are kept, the file is not mixed into them
    if (doc.activeElement !== mine || String(held || '').toLowerCase() !== id) throw cannot('its bullet could not be opened');
    const transfer = new view.DataTransfer();
    transfer.items.add(new view.File([given.bytes], given.name, {}));
    mine.dispatchEvent(new view.ClipboardEvent('paste', { clipboardData: transfer, bubbles: true, cancelable: true }));
    const got = await wait(taken, patience, 200);
    if (got) await rest(250);   // Logseq puts the caret into the file's node once it has made it: left after that
    return got;
  } finally {
    try { await logseq.Editor.exitEditingMode(false); } catch (error) { /* it had closed itself */ }
    if (moved) { if (view.location.hash !== was) view.location.hash = was; await rest(300); }
    else if (scroller && Number.isFinite(top)) scroller.scrollTop = top;
  }
}
/* FOCUSING INTO A BULLET AND OUT, where it meets Logseq's screen (beside/glide.js decides which bullet moves, and when). Only
   the main view. Logseq swaps the whole view in one frame, and every way in and out goes through the app's history, so the view
   is read just before the history changes (pushState, and popstate for Back and Forward, both while the old view is still
   drawn) and the motion is played once the new view stands. Nothing is written to the graph. */
const glide = (() => {
  const MOST = 600;   // a view with more blocks than this is not copied for the fade: only the bullet glides
  const AROUND = 120;   // how far past the screen's edges the copy still holds its bullets whole
  const ROW = ':scope > .block-main-container', STEPS = '.breadcrumb--block-page', STEP = ':scope > a:not(.lk-out)';
  const ASIDE = `.references, ${OURS}`;   // a bullet there is not the view's own
  const win = () => host().defaultView;
  const main = () => host().getElementById('main-content-container');
  const timing = () => G.look.MOTION.glide;
  const still = () => win().matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rowOf = block => block.querySelector(ROW);
  const inView = (rect, box) => rect.bottom > box.top && rect.top < box.bottom && rect.height > 0;
  const live = () => [...(main()?.children || [])].find(child => !child.classList.contains('lk-ghost')) || null;   // Logseq's own view, not the copy laid over it
  const blocks = () => [...(main()?.querySelectorAll('.ls-block[blockid]') || [])].filter(block => !block.closest('.lk-ghost'));
  const blockIn = uuid => [...(main()?.querySelectorAll(`.ls-block[blockid="${uuid}"]`) || [])].find(block => !block.closest(ASIDE) && rowOf(block)) || null;
  // The line of steps above a focused bullet in the main view (never one inside a node opened in a list).
  const line = () => [...(main()?.querySelectorAll(STEPS) || [])].find(one => !one.closest(OURS)) || null;
  /* What view stands: whether a bullet is focused, the view's first bullet, and the title of a page of the plugin's own (found in
     the review of 8 December 2026: those hold no bullet, so going from one to another, Recycle list to Todo, looked like no
     change, and the page left stayed over the new one for the whole wait, two seconds). */
  const sign = () => `${!!line()}|${blocks().find(block => !block.closest(ASIDE) && rowOf(block))?.getAttribute('blockid') || ''}|${live()?.querySelector('.lk-page-title')?.textContent || ''}`;
  const route = () => /#\/page\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i.exec(win().location.hash)?.[1].toLowerCase() || null;

  // The view as it stands: where each block's row is on screen, and a still copy of the view for the fade.
  function view() {
    const scroller = main(), rows = new Map();
    if (!scroller) return null;
    const box = scroller.getBoundingClientRect(), all = blocks();
    for (const block of all) {
      const uuid = block.getAttribute('blockid'), row = rows.has(uuid) ? null : rowOf(block);
      if (!row) continue;
      const rect = row.getBoundingClientRect();
      if (inView(rect, box)) rows.set(uuid, { x: rect.left, y: rect.top });
    }
    let copy = null;
    const body = live();
    if (all.length <= MOST && body) {
      copy = body.cloneNode(true);
      for (const node of copy.querySelectorAll('[id]')) node.removeAttribute('id');
      copy.removeAttribute('id');
      /* Logseq gives the journal's days their height by a rule that hangs on an id, which the copy cannot keep: each day in it is
         given the height it had, or every day below the first stood higher in the copy than in the view (0.42.2). */
      const days = body.querySelectorAll('.journal-item'), kept = copy.querySelectorAll('.journal-item');
      days.forEach((day, at) => { if (kept[at]) Object.assign(kept[at].style, { boxSizing: 'border-box', height: day.getBoundingClientRect().height + 'px' }); });
      /* Only what is on screen is kept whole: a bullet wholly above or below it is emptied in the copy and given the height it
         had. Laying the copy then costs what the screen holds, not what the page has drawn (0.42.3: a tenth of a second on a
         page with 180 bullets drawn, measured in the cloud's Logseq, before Logseq could start on the next view). */
      const drawn = body.querySelectorAll('.ls-block[blockid]'), twins = copy.querySelectorAll('.ls-block[blockid]');
      let out = null;
      for (let at = 0; at < drawn.length && drawn.length === twins.length; at++) {
        if (out?.contains(drawn[at])) continue;
        const rect = drawn[at].getBoundingClientRect();
        if (!rect.height || (rect.bottom > box.top - AROUND && rect.top < box.bottom + AROUND)) continue;
        out = drawn[at]; twins[at].replaceChildren();
        Object.assign(twins[at].style, { boxSizing: 'border-box', height: rect.height + 'px' });
      }
      const at = body.getBoundingClientRect();   // the copy stands exactly where the view stood
      Object.assign(copy.style, { top: (at.top - box.top) + 'px', left: (at.left - box.left) + 'px', width: at.width + 'px', right: 'auto', margin: '0' });
    }
    return { sign: sign(), focused: !!line(), feed: !line() && !!scroller.querySelector('.journal-item'), scroll: scroller.scrollTop, rows, copy, box: { width: box.width, height: box.height } };
  }
  // The old view, a copy laid over Logseq's view where the old one stood. It stays where it is however the view under it scrolls.
  function lay(was) {
    const scroller = main(), { copy, box, rows } = was;
    if (!copy || !scroller) return null;
    if (was.ghost?.isConnected) { stay(was); return was.ghost; }
    const ghost = was.ghost = host().createElement('div');
    ghost.className = 'lk-ghost'; ghost.inert = true; ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, { left: scroller.scrollLeft + 'px', top: scroller.scrollTop + 'px', width: box.width + 'px', height: box.height + 'px' });
    ghost.append(copy);
    scroller.append(ghost);   // inside Logseq's view, so its rules for what stands in the view still hold for the copy
    for (const played of ghost.getAnimations({ subtree: true })) { try { played.finish(); } catch (error) { /* one that never ends */ } }   // Logseq's own fade-ins shown as they ended
    // Margins fold differently in a copy that stands on its own, so it is put right by one bullet it holds.
    for (const [id, at] of rows) {
      const row = copy.querySelector(`.ls-block[blockid="${id}"] > .block-main-container`); if (!row) continue;
      const now = row.getBoundingClientRect();
      copy.style.top = (parseFloat(copy.style.top) + at.y - now.top) + 'px'; copy.style.left = (parseFloat(copy.style.left) + at.x - now.left) + 'px';
      break;
    }
    return ghost;
  }
  function stay(was) { const scroller = main(); if (was.ghost && scroller) { was.ghost.style.top = scroller.scrollTop + 'px'; was.ghost.style.left = scroller.scrollLeft + 'px'; } }
  /* The old view held, on the ground the view stands on, while Logseq draws the next one: nothing blank and nothing half drawn
     shows (the owner chose it, 27 November 2026: "One slide, same spot"). */
  function cover(was) {
    const ghost = lay(was), scroller = main();
    if (!ghost) return;
    let ground = '';
    for (let at = scroller; at && !ground; at = at.parentElement) { const painted = win().getComputedStyle(at).backgroundColor; if (!/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(painted)) ground = painted; }
    ghost.style.background = ground || 'var(--lk-paper)';
    was.stays = () => stay(was); was.scrolls = scroller; scroller.addEventListener('scroll', was.stays);
    /* While it stands, a press or a turn of the wheel on it does nothing (F42): nothing is done to the page under it that the
       person cannot see. The copy inside stays inert; the cover itself takes the press and lets it go. */
    ghost.inert = false; ghost.firstElementChild && (ghost.firstElementChild.inert = true); ghost.style.pointerEvents = 'auto';
    const swallow = event => { event.preventDefault(); event.stopPropagation(); };
    for (const type of ['pointerdown', 'mousedown', 'mouseup', 'click', 'dblclick', 'auxclick', 'contextmenu']) ghost.addEventListener(type, swallow, true);
    ghost.addEventListener('wheel', swallow, { capture: true, passive: false });
  }
  // The cover no longer follows the scrolling: its listener is taken off the view it was put on. (Until 0.27.1 the fade put it on
  // again in place of taking it off, so each one stayed; after the plugin was loaded anew, every scroll threw from the old ones.)
  function unstay(was) { if (was.stays) { (was.scrolls || main())?.removeEventListener('scroll', was.stays); was.stays = was.scrolls = null; } }
  function uncover(was) {
    if (!was) return;
    unstay(was);
    was.ghost?.remove(); was.ghost = null;
  }
  // The old view fading where it stood; the bullet that moves is left out of it.
  function fadeOld(was, uuid) {
    const { ms, fade, away, awayStill, cap } = timing(), ghost = lay(was);
    if (!ghost) return;
    unstay(was);
    ghost.style.background = '';
    for (const block of ghost.querySelectorAll(`.ls-block[blockid="${uuid}"]`)) block.style.visibility = 'hidden';
    // The line of steps never fades (the owner, 12 November 2026: it flashed): it stands where it is and only its words change.
    for (const one of ghost.querySelectorAll(STEPS)) one.style.visibility = 'hidden';
    const going = ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms * (still() ? awayStill : away), easing: fade, fill: 'forwards' });
    going.onfinish = () => ghost.remove();
    win().setTimeout(() => ghost.remove(), cap);
  }
  /* The motion: the bullet glides from where it stood in the old view to where it stands now, its children with it, the old
     view fades where it stood and the rest of the new one fades in. Stepping out, a bullet that landed off screen is brought
     to the middle first. Where the Mac asks for less motion, only the old view fades. */
  function play(was, uuid, out) {
    const scroller = main(), block = blockIn(uuid), row = block && rowOf(block);
    if (!row) return;
    const box = scroller.getBoundingClientRect();
    // Only the main view is scrolled: scrollIntoView would also move Logseq's whole window.
    const at = row.getBoundingClientRect();
    if (out && !inView(at, box)) scroller.scrollTop += at.top + at.height / 2 - (box.top + box.height / 2);
    fadeOld(was, uuid);
    if (still()) return;
    const { ms, ease, fade, in: part, inDelay, outDelay, cap } = timing(), from = was.rows.get(uuid), to = row.getBoundingClientRect();
    if (from) {
      // Logseq's list of a page's bullets cuts off what stands outside it (overflow hidden), so a bullet gliding in from
      // above would be hidden for the first part of the way: the cut is lifted for the glide alone.
      const cut = [];
      for (let node = block.parentElement; node && node !== scroller; node = node.parentElement)
        if (win().getComputedStyle(node).overflow !== 'visible') { cut.push([node, node.style.overflow]); node.style.overflow = 'visible'; }
      const back = () => { for (const [node, had] of cut.splice(0)) node.style.overflow = had; };
      const moving = block.animate([{ transform: `translate(${from.x - to.left}px, ${from.y - to.top}px)` }, { transform: 'none' }], { id: 'lk-glide', duration: ms, easing: ease });
      moving.onfinish = moving.oncancel = back;
      win().setTimeout(back, cap);
    }
    const others = [...scroller.querySelectorAll('.block-main-container, .block-children-left-border, .ls-page-title, .page-title, .ls-page-properties')]
      .filter(node => !node.closest('.lk-ghost') && !block.contains(node) && !node.contains(block) && inView(node.getBoundingClientRect(), box));
    for (const node of others) node.animate([{ opacity: 0 }, { opacity: 1 }], { id: 'lk-glide-in', duration: ms * part, delay: ms * (out ? outDelay : inDelay), easing: fade, fill: 'backwards' });
  }
  /* A bullet brought to the height it had on screen (y); true once it stands there, or the view can scroll no further. Measured
     without the glide's own movement. */
  function anchor(uuid, y) {
    const scroller = main(), block = blockIn(uuid);
    if (!scroller || !block) return false;
    const shift = win().getComputedStyle(block).transform, moved = shift && shift !== 'none' ? new (win().DOMMatrix)(shift).f : 0;
    const off = rowOf(block).getBoundingClientRect().top - moved - y;
    if (Math.abs(off) < 1) return true;
    const had = scroller.scrollTop; scroller.scrollTop += off;
    return Math.abs(scroller.scrollTop - had) < 1;
  }
  // The same, kept for a while as Logseq draws the days round it, until the person scrolls, presses or types.
  function hold(uuid, y, ms) {
    const view = win(), doc = host(), end = Date.now() + ms, types = ['wheel', 'pointerdown', 'keydown', 'touchstart'];
    let on = true;
    const stop = () => { on = false; for (const type of types) doc.removeEventListener(type, stop, true); };
    for (const type of types) doc.addEventListener(type, stop, { capture: true, passive: true });
    const frame = () => { if (!on) return; anchor(uuid, y); if (Date.now() < end) view.requestAnimationFrame(frame); else stop(); };
    frame();
    return stop;
  }
  /* A bullet folded or opened by the person: closed(copy) gets a still copy of the children Logseq has just taken away, put back
     where they stood, to roll up and remove; opened(el) the children Logseq has just put in. Only after a press on a fold arrow or
     one of Logseq's folding keys, so a page that loads moves nothing. */
  function folds(closed, opened) {
    const doc = host(), view = win(), KIDS = 'block-children-container'; let until = 0, unwatch = null, rest = 0;
    // The one watcher hands the changes over only while a press of the person's may fold (900 ms after it), never while typing.
    const arm = () => { until = Date.now() + 900; if (!unwatch) unwatch = watch(heard, { changes: true }); view.clearTimeout(rest); rest = view.setTimeout(() => { unwatch?.(); unwatch = null; }, 950); };
    const pressed = event => { if (event.target.closest?.('.block-control')) arm(); };
    let t = 0;   // Logseq's "t o", which folds or opens every bullet
    const keyed = event => {
      if (((event.metaKey || event.ctrlKey) && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) || (event.key === 'o' && Date.now() - t < 1000 && !typing())) arm();
      t = event.key === 't' ? Date.now() : 0;
    };
    const typing = () => !!doc.activeElement?.matches('textarea, input, [contenteditable="true"]');
    const heard = changes => {
      if (Date.now() > until) return;
      for (const change of changes) {
        const block = change.target;
        if (!block.classList?.contains('ls-block') || !block.isConnected) continue;
        for (const el of change.removedNodes) {
          if (!el.classList?.contains(KIDS) || el.classList.contains('lk-rolling') || block.querySelector(`:scope > .${KIDS}`)) continue;
          const copy = el.cloneNode(true);
          for (const node of [copy, ...copy.querySelectorAll('[id], [blockid]')]) { node.removeAttribute('id'); node.removeAttribute('blockid'); }
          copy.classList.add('lk-rolling'); copy.inert = true; copy.setAttribute('aria-hidden', 'true');
          block.append(copy); closed(copy);
        }
        for (const el of change.addedNodes) {
          if (!el.classList?.contains(KIDS) || el.classList.contains('lk-rolling')) continue;
          for (const old of block.querySelectorAll(':scope > .lk-rolling')) old.remove();
          opened(el);
        }
      }
    };
    doc.addEventListener('pointerdown', pressed, true); doc.addEventListener('keydown', keyed, true);
    return () => { view.clearTimeout(rest); unwatch?.(); unwatch = null; doc.removeEventListener('pointerdown', pressed, true); doc.removeEventListener('keydown', keyed, true); for (const old of doc.querySelectorAll('.lk-rolling')) old.remove(); };
  }
  // Each change of the view in the main window, said before it is drawn (leaving; pushed: a new step, not Back or Forward) and after.
  function moves(leaving, arrived) {
    const history = win().history, own = history.pushState; let on = true;
    const tell = (fn, arg) => { if (!on) return; try { fn(arg); } catch (error) { console.error('Logseq Plugin: the glide could not follow a change of view', error); } };
    const wrapped = function (...args) { tell(leaving, true); const done = own.apply(this, args); tell(arrived); return done; };
    const popped = () => { tell(leaving, false); tell(arrived); };
    history.pushState = wrapped;
    win().addEventListener('popstate', popped, true);
    return () => { on = false; if (history.pushState === wrapped) history.pushState = own; win().removeEventListener('popstate', popped, true); };
  }
  /* fn the moment Logseq puts something in (before it is first painted, so the new view never shows standing still), and once a
     frame in case that was missed, until what is given back is called. */
  function soon(fn) {
    const view = win(); let on = true;
    const unwatch = watch(() => { if (on) fn(); }, { changes: true });   // through the one watcher, while it stands
    const frame = () => { if (!on) return; fn(); if (on) view.requestAnimationFrame(frame); };
    view.requestAnimationFrame(frame);
    return () => { on = false; unwatch(); };
  }
  // Logseq's step of the line goes on the press (its pointerdown and pointerup), not on a click alone.
  function press(el) {
    const view = win();
    for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'])
      el.dispatchEvent(new (type.startsWith('pointer') ? view.PointerEvent : view.MouseEvent)(type, { bubbles: true, cancelable: true, view, button: 0, buttons: type.endsWith('down') ? 1 : 0, pointerType: 'mouse', isPrimary: true }));
  }
  // One level out by a press on the last step of the line; false when no line stands.
  function stepUp() {
    const last = [...(line()?.querySelectorAll(STEP) || [])].pop();
    if (last) press(last);
    return !!last;
  }
  // The way out: an up arrow after the last step of the line, kept there; press is what it does. null takes it away.
  function wayOut(act) {
    if (!act) { for (const one of host().querySelectorAll('.lk-out')) one.remove(); return; }
    const at = line(), last = [...(at?.querySelectorAll(STEP) || [])].pop();
    if (!last) return;
    const had = at.querySelector(':scope > .lk-out');
    if (had && had.previousElementSibling === last) return;
    had?.remove();
    const arrow = host().createElement('a');
    arrow.className = 'lk-out'; arrow.tabIndex = 0; arrow.title = 'Step out one level';
    arrow.setAttribute('role', 'button'); arrow.setAttribute('aria-label', 'Step out one level');
    arrow.innerHTML = icon('arrow-up', 14);
    const go = event => { event.preventDefault(); event.stopPropagation(); act(); };
    arrow.addEventListener('click', go);
    arrow.addEventListener('pointerdown', event => event.stopPropagation());
    arrow.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') go(event); });
    last.after(arrow);
  }
  /* Focused as a press on its dot focuses, Logseq's own way in, which also starts the new view at its top (a bare change of
     address would keep how far the page was scrolled). */
  function into(uuid) { const dot = rowOf(blockIn(uuid) || host().body)?.querySelector('.bullet-container'); if (dot) press(dot); }
  // Where a bullet's row stands now.
  const top = uuid => { const block = blockIn(uuid); return block ? Math.round(rowOf(block).getBoundingClientRect().top) : null; };
  // Whether a press fell on a bullet's dot; and the node of the embed a bullet stands in (the target given, else the one written in or selected).
  const onBullet = target => !!target?.closest?.('.bullet-container, .bullet');
  const embedOf = target => (target || host().activeElement?.closest?.('.ls-block') || host().querySelector('#main-content-container .ls-block.selected'))
    ?.closest?.('#main-content-container .embed-block[blockid]')?.getAttribute('blockid') || null;
  // What a node sits under: the bullet above it, or its page.
  async function parent(uuid) {
    const node = await logseq.Editor.getBlock(uuid);
    if (!node?.parent) return null;
    const up = node.parent.id === node.page?.id ? await logseq.Editor.getPage(node.page.id) : await logseq.Editor.getBlock(node.parent.id);
    return up?.uuid || null;
  }
  return {
    CSS: `
.lk-ghost { position: absolute; overflow: hidden; pointer-events: none; z-index: 9; }
.lk-ghost > * { position: absolute; }
.lk-ghost * { transition: none !important; }
${STEPS} > a.lk-out { display: inline-flex; align-items: center; margin-left: 4px; padding: 0; border-radius: var(--lk-corner); color: var(--lk-quiet) !important; cursor: pointer; text-decoration: none; }
${STEPS} > a.lk-out:hover, ${STEPS} > a.lk-out:focus-visible { color: var(--lk-text) !important; outline: none; }
${STEPS} > a.lk-out:focus-visible { background: var(--lk-wash); }`,
    route, view, play, cover, uncover, stay, anchor, hold, folds, moves, soon, stepUp, wayOut, into, top, onBullet, embedOf, parent, still,
    clear() { for (const one of host().querySelectorAll('.lk-ghost, .lk-out')) one.remove(); },
    address: () => win().location.hash,
    back(address) { win().location.hash = address; },
    go: uuid => logseq.App.pushState('page', { name: uuid }),
    replaced: was => !!main() && sign() !== was.sign,
    // Whether Logseq has taken the old view away and put nothing in yet: going to the journal, the view stands empty for a few frames.
    blank() { const body = live(); return !!body && !body.textContent.trim() && !body.querySelector('canvas, img, svg, input, textarea, iframe, video'); },
    has: uuid => !!blockIn(uuid),
    focused: () => !!line(),
    isBullet: async uuid => !!(await logseq.Editor.getBlock(uuid).catch(() => null))?.parent,
    typing: () => !!host().activeElement?.matches('textarea, input, [contenteditable="true"]'),
    // The bullet of the main view being written in, and where the caret is; and writing there again.
    writingAt() { const el = host().activeElement, block = el?.tagName === 'TEXTAREA' && el.closest('#main-content-container .ls-block[blockid]'); return block ? { uuid: block.getAttribute('blockid'), pos: el.selectionStart } : null; },
    leaveWriting: () => logseq.Editor.exitEditingMode(false),
    write: at => logseq.Editor.editBlock(at.uuid, { pos: at.pos }),
    scrollTo(y) { const scroller = main(); if (scroller) scroller.scrollTop = y; },
    editing: async () => !!(await logseq.Editor.checkEditing?.()),
    select: uuid => logseq.Editor.selectBlock?.(uuid),
    unselect: () => logseq.Editor.clearSelectedBlocks?.(),
    selected: uuid => !!host().querySelector(`#main-content-container .ls-block.selected[blockid="${uuid}"]`),
  };
})();

// Whether one of Logseq's own floats is open (a menu, a list to pick from, a window): a key pressed then is Logseq's.
const busy = () => !!host().querySelector('.ui__popover-content, .ui__dropdown-menu-content, .ui__context-menu-content, .ui__dialog-content, .ui__modal, #ui__ac');
const floating = el => !!el?.closest?.('.ui__popover-content, .ui__dropdown-menu-content, .ui__context-menu-content, .ui__dialog-content, .ui__modal, #ui__ac, [data-radix-popper-content-wrapper]');
// The bullet being written in is the one whose text box has the keys. It is "left" when another one has them, or none. What
// its box held last is handed on with its id, so a write that follows can see that the graph still holds those very words.
function left(fn) {
  const doc = host();
  let at = null, timer = 0;   // at: { uuid, was, now }
  const boxNow = () => { const el = doc.activeElement; const block = el?.tagName === 'TEXTAREA' ? el.closest('.ls-block[blockid]') : null; return block ? { el, uuid: block.getAttribute('blockid').toLowerCase() } : null; };
  const look = () => {
    const box = boxNow();
    if (at && (!box || box.uuid !== at.uuid)) { const gone = at; at = null; if (gone.now !== gone.was) setTimeout(() => { try { fn(gone.uuid, gone.now); } catch (error) { console.error('Logseq Plugin: a bullet just left could not be read', error); } }, 250); }
    if (box && !at) at = { uuid: box.uuid, was: box.el.value, now: box.el.value };
    else if (box && at) at.now = box.el.value;
  };
  const soon = () => { clearTimeout(timer); timer = setTimeout(look, 120); };
  const types = ['focusin', 'focusout', 'keyup', 'pointerup', 'input'];
  for (const type of types) doc.addEventListener(type, soon, true);
  // The words are taken as they are about to change and as they change, at once: Enter right after the last letter leaves the
  // bullet before the wait above is over, and what was typed would go unseen.
  const now = ['beforeinput', 'input'];
  for (const type of now) doc.addEventListener(type, look, true);
  return () => { clearTimeout(timer); for (const type of types) doc.removeEventListener(type, soon, true); for (const type of now) doc.removeEventListener(type, look, true); };
}
/* While a bullet is written in (the owner, 7 December 2026: "waiting till I am on the next bullet gets in the way of
   fluidity"). paused(fn, ms): fn(uuid) runs once the words of the bullet being written in have stood still for ms, each time
   they change; fn(null) as no bullet is written in any more, or another one is. Only looks on. writingLine(uuid): where a line of the plugin's
   stands under the words of that bullet while it is written in, or null where it is not: { at, put(el) }. Logseq does not
   take the line away with its text box (seen 10 December 2026: it stood on under a bullet left by Escape or Return), so
   whoever puts one takes it away at fn(null). */
function paused(fn, ms = 1000) {
  const doc = host();
  let timer = 0, was = null, seen = null;   // was: the bullet fn last heard of. seen: the text box last looked at, and the words it then held
  const run = uuid => { try { fn(uuid); } catch (error) { console.error('Logseq Plugin: a pause in writing could not be read', error); } };
  const boxOf = target => target?.tagName === 'TEXTAREA' && target.closest('.ls-block[blockid]') ? target : null;
  const changed = box => {
    const block = box.closest('.ls-block[blockid]'), uuid = block.getAttribute('blockid').toLowerCase();
    seen = [box, box.value];
    clearTimeout(timer); timer = setTimeout(() => { if (writing()?.closest('.ls-block[blockid]') === block) { was = uuid; run(uuid); } }, box.value.trim() ? ms : 0);   // emptied: said at once, there is nothing to wait for
  };
  const onInput = event => { const box = boxOf(event.target); if (box) changed(box); };
  /* Logseq changes the words itself on some keys and the browser then says nothing (the owner, 10 December 2026, of a
     suggestion still standing under a bullet they had emptied: all the words selected and deleted come with no "input", nor
     does a bracket Logseq closes). So after each key the box is read too, and told from the words it held when last looked at. */
  const onKey = event => {
    const box = boxOf(event.target);
    if (!box) return;
    if (seen?.[0] !== box) { seen = [box, box.value]; return; }
    if (seen[1] !== box.value) changed(box);
  };
  // No bullet written in any more, or another one (Return makes the next bullet and the keys go straight into it): said as the writing stopping.
  const onMove = event => {
    const box = event.type === 'focusin' ? boxOf(event.target) : null;
    if (box && seen?.[0] !== box) seen = [box, box.value];
    setTimeout(() => { if (!was) return; const now = writing(); if (now?.closest('.ls-block[blockid]')?.getAttribute('blockid').toLowerCase() === was) return; was = null; if (!now) clearTimeout(timer); run(null); }, 150);
  };
  doc.addEventListener('input', onInput, true); doc.addEventListener('keyup', onKey, true); doc.addEventListener('focusout', onMove, true); doc.addEventListener('focusin', onMove, true);
  return () => { clearTimeout(timer); doc.removeEventListener('input', onInput, true); doc.removeEventListener('keyup', onKey, true); doc.removeEventListener('focusout', onMove, true); doc.removeEventListener('focusin', onMove, true); };
}
function writingLine(uuid) {
  const box = writing(), block = box?.closest('.ls-block[blockid]');
  if (!block || block.getAttribute('blockid').toLowerCase() !== String(uuid).toLowerCase()) return null;
  const row = box.closest('.block-row'), holder = row?.parentElement;
  return holder ? { at: holder.querySelector(':scope > .lk-typing'), put: el => row.after(el) } : null;
}
const KEY_CODES = { '.': 'Period', ',': 'Comma', enter: 'Enter' };
function key(combo, fn) {
  const parts = combo.toLowerCase().split('+'), code = parts.pop(), want = { mod: parts.includes('mod'), ctrl: parts.includes('ctrl'), shift: parts.includes('shift'), alt: parts.includes('alt') };
  const onKey = event => {
    // mod: Cmd or Ctrl; ctrl: Ctrl alone, Cmd not held (Cmd-Return is Logseq's for a task's status)
    const mod = want.ctrl ? event.ctrlKey && !event.metaKey : event.metaKey || event.ctrlKey;
    if (event.code !== (KEY_CODES[code] || (code.length === 1 ? 'Key' + code.toUpperCase() : code)) || mod !== (want.mod || want.ctrl) || event.shiftKey !== want.shift || event.altKey !== want.alt) return;
    if (fn(event) === false) return;
    event.preventDefault(); event.stopPropagation();
  };
  host().addEventListener('keydown', onKey, true);
  return () => host().removeEventListener('keydown', onKey, true);
}
/* A bullet's note, as Workflowy draws one (the owner, 16 December 2026: "add a subtitle to bullets so they are always seen like
   in workflowy", "make it look like workflowy", "it should not dissappear when folded", "don't put Notes"). It is the property
   Note, one of words: Logseq draws it as a row of the bullet's properties, and NOTE draws that row as the bullet's second
   line: no name before it, smaller and grey, right under the words and before any other property. The plugin draws the note's
   words itself under every bullet (spots), folded ones too, where Logseq draws no properties; Logseq's row shows only while
   the note is written in, right over those words.
     note.row               Logseq's row for the note, as a selector
     note.owner(box)        the uuid of the bullet whose note is being written in that box, or null
     note.spots()           the bullets on screen, for the note drawn under their words: { uuid, at, put(el) }
     note.opening(uuid, on) a bullet marked while its note is opened to be written in
     note.bullet(el), note.lineOf(el), note.shown(noteUuid)   the bullet an element stands in; the bullet whose drawn note
                            was pressed; whether Logseq draws a note now
     note.letterAt(line, x, y)   how many letters of a drawn note stand before a point on screen
     note.folded(uuid), note.fold(uuid, on)   whether a bullet is folded, and folding or unfolding it
     note.firstUnder(uuid)  the first bullet a bullet shows under it, '' where it shows none */
const NOTE_ROW = '.property-pair[data-property-title="note" i]';
const NOTE_OPEN = 'data-lk-note-open', NOTE_PANEL = '> .ls-block-content-indent > .ls-block-properties';
const NOTE_WRITING = `.ls-block[blockid]:has(> .ls-block-content-indent ${NOTE_ROW} textarea)`, NOTE_UP = `.ls-block[blockid]:is([${NOTE_OPEN}], :has(> .ls-block-content-indent ${NOTE_ROW} textarea))`;
/* The note is drawn by the plugin under every bullet, open or folded (.lk-note-line, right under the words, before the line of
   properties): Logseq's own row stands under that line, and is drawn again in two steps as every property is shown (p a), which
   made the note flash and the bullet jump. The drawn line never leaves its place: while the note is written in it holds the words
   as they are typed, out of sight, and Logseq's box lies right over it, taken out of the flow and hung on the line
   (anchor-name), so nothing moves as a note is opened, typed in or left (the owner, 16 December 2026: "the subtitle on a node is
   extremely buggy": it rose 9 px as it opened, and all under it 36, as the line of properties went). From the press until the
   box is there (NOTE_OPEN, marked by the part: a box out of sight takes no caret), and after it goes, Logseq's row is seen
   through and the line shows. */
const NOTE_CSS = `
:is(#lk-none, html) :is(#lk-none, body) .ls-block[blockid] ${NOTE_PANEL} > .properties-panel > div > ${NOTE_ROW} { display: none !important; }
:is(#lk-none, html) :is(#lk-none, body) ${NOTE_UP} ${NOTE_PANEL} > .properties-panel > div > ${NOTE_ROW} { display: flex !important; position: absolute !important; position-anchor: --lk-note; position-visibility: always; top: anchor(top); left: anchor(left); width: anchor-size(width) !important; min-height: 0 !important; padding: 0 !important; margin: 0 !important; z-index: 1; opacity: 0; pointer-events: none; }   /* a note just begun, empty, shows too: the empty properties kept out of sight are not it (a note left empty is taken off) */
:is(#lk-none, html) :is(#lk-none, body) ${NOTE_WRITING} ${NOTE_PANEL} > .properties-panel > div > ${NOTE_ROW} { opacity: 1; pointer-events: auto; }
${NOTE_UP} { anchor-scope: --lk-note; }   /* the same bullet may be on screen twice, in the sidebar too */
${NOTE_UP} > .block-main-container .lk-note-line { anchor-name: --lk-note; }
${NOTE_WRITING} > .block-main-container .lk-note-line { visibility: hidden; }
${NOTE_ROW} > .property-key-panel { display: none !important; }
:is(#lk-none, html) :is(#lk-none, body) ${NOTE_ROW} :is(.property-value-container, .property-value, .ls-block) { flex: 1 1 100% !important; width: 100% !important; min-width: 0; }   /* as wide as the line, so a long note breaks where it did */
${NOTE_ROW} .property-value-container, ${NOTE_ROW} .property-value-inner, ${NOTE_ROW} [id^="ls-property-"] { min-height: 0 !important; padding: 0 !important; margin: 0 !important; }
${NOTE_ROW} .property-block-container .block-control-wrap { display: none !important; }
${NOTE_ROW} .property-block-container .block-row { gap: 0 !important; }
${NOTE_ROW} .property-block-container :is(.block-content, .block-title-wrap, textarea), .lk-note-line { font-family: inherit !important; font-size: var(--lk-note-size) !important; line-height: var(--lk-note-lead) !important; color: var(--lk-off) !important; }   /* the face of the bullet's own words, not a property's (the owner: "a san-serif") */
.lk-note-line { display: block; min-height: var(--lk-note-lead); white-space: pre-wrap; overflow-wrap: anywhere; cursor: text; margin: 4px 0 4px; }   /* where Logseq's own row stands under an open bullet (measured in Logseq 2.0.4) */
.lk-note-line :is(b, i) { color: var(--lk-text); }   /* what is marked stands out of the grey (the owner, 16 December 2026: "maybe bolded items or italisized items should be darker too") */
.lk-note-line b { font-weight: inherit; }   /* darker only: bold under a bullet that is not looked less like a subtitle (the owner, 16 December 2026) */
.lk-note-line i { font-style: italic; }
.lk-note-line code { font-size: .92em; padding: 0 3px; border-radius: 3px; background: color-mix(in srgb, var(--lk-text) 7%, transparent); color: inherit; }
.lk-note-line mark { color: inherit; border-radius: 2px; }
.lk-note-line a { color: inherit; cursor: pointer; text-decoration: underline; text-decoration-color: var(--lk-link); text-decoration-thickness: var(--lk-link-width); text-underline-offset: 3px; }
.lk-note-line a.lk-tag { text-decoration: none; }
:root { --lk-note-size: 14px; --lk-note-lead: 20px; }`;
const note = {
  row: NOTE_ROW,
  CSS: NOTE_CSS,
  owner(box) {
    const row = box?.closest?.(NOTE_ROW);
    return row ? row.closest('.ls-block[blockid]')?.getAttribute('blockid')?.toLowerCase() || null : null;
  },
  spots() {
    const own = (block, selector) => [...block.querySelectorAll(selector)].find(el => el.closest('.ls-block[blockid]') === block);
    return [...host().querySelectorAll('.ls-block[blockid]')].filter(block => !block.closest(NOTE_ROW)).map(block => {
      const main = own(block, '.block-main-content');
      if (!main) return null;
      return { uuid: block.getAttribute('blockid').toLowerCase(), at: own(block, '.lk-note-line'), put: el => main.after(el) };
    }).filter(Boolean);
  },
  // The first bullet a bullet shows under it, before which Return makes the next one; '' where it has none or is folded.
  firstUnder(uuid) {
    const block = host().querySelector(`.ls-block[blockid="${String(uuid).toLowerCase()}"]`);
    if (!block || block.getAttribute('haschild') !== 'true' || block.getAttribute('data-collapsed') === 'true') return '';
    return block.querySelector(':scope > .block-children-container .ls-block[blockid]')?.getAttribute('blockid') || '';
  },
  // A bullet marked as its note is opened, so that Logseq's row is there to take the caret; unmarked once it has it.
  opening(uuid, on) { for (const block of host().querySelectorAll(`.ls-block[blockid="${String(uuid).toLowerCase()}"]`)) block.toggleAttribute(NOTE_OPEN, !!on); },
  bullet: el => el?.closest?.('.ls-block[blockid]')?.getAttribute('blockid')?.toLowerCase() || null,   // the bullet an element stands in
  lineOf: el => { const line = el?.closest?.('.lk-note-line'); return line ? line.closest('.ls-block[blockid]')?.getAttribute('blockid')?.toLowerCase() || null : null; },   // the bullet whose drawn note was pressed
  letterAt(line, x, y) {
    const spot = host().caretRangeFromPoint(x, y);
    if (!spot || !line.contains(spot.startContainer)) return line.textContent.length;
    const before = host().createRange(); before.selectNodeContents(line); before.setEnd(spot.startContainer, spot.startOffset);
    return before.toString().length;
  },
  inside: (el, uuid) => !!el?.closest?.(`.ls-block[blockid="${String(uuid).toLowerCase()}"]`),   // whether an element stands within that bullet (under it too)
  shown: uuid => !!host().querySelector(`${NOTE_ROW} .ls-block[blockid="${String(uuid).toLowerCase()}"]`),   // whether Logseq draws that note now
  folded(uuid) { const block = host().querySelector(`.ls-block[blockid="${String(uuid).toLowerCase()}"]`); return !!block && (block.getAttribute('data-collapsed') === 'true' || block.matches(CLOSED_LONE)); },
  /* Folded or unfolded as a press on the arrow before it does: Logseq's own call (setBlockCollapsed) changes what the graph
     holds but leaves a bullet on screen open once its note has been written in (tried in Logseq 2.0.4, 16 December 2026). */
  async fold(uuid, on) {
    const block = [...host().querySelectorAll(`.ls-block[blockid="${String(uuid).toLowerCase()}"]`)].find(el => el.querySelector(':scope > .block-main-container > .block-control-wrap .block-control'));
    if (!block) return logseq.Editor.setBlockCollapsed(String(uuid), !!on);
    if ((block.getAttribute('data-collapsed') === 'true') === !!on) return;
    block.querySelector(':scope > .block-main-container > .block-control-wrap .block-control').click();
    for (let i = 0; i < 20 && (block.getAttribute('data-collapsed') === 'true') !== !!on; i++) await new Promise(done => host().defaultView.setTimeout(done, 25));
  },
};
const TAG_LIST = '.ui__popover-content[data-editor-popup-ref="page-search-hashtag"]';
// Logseq's list of tags out of sight, its holder and all in it, which would catch the presses meant for ours.
const TAGGING = `${TAG_LIST}, [data-base-ui-portal]:has(${TAG_LIST}) { opacity: 0 !important; } ${TAG_LIST}, ${TAG_LIST} *, [data-base-ui-portal]:has(${TAG_LIST}), [data-base-ui-portal]:has(${TAG_LIST}) * { pointer-events: none !important; }`;
/* Logseq's list of tags, the one that opens on "#" while writing. It stays Logseq's, drawn out of sight, and what it holds is
   handed on: show({ rows: [{ name, press() }], typed, at }) at every change of it, and show(null) as it goes;
   press() takes that line as a press on it does, and at is the field being typed in. show() answers whether its own list stands, so that one let go while
   Logseq's is still open is asked for again. Gives back what takes it away. */
function tagList(show) {
  const doc = host();
  let last = '', open = false;
  const off = watch(() => {
    const list = doc.querySelector(TAG_LIST);
    if (!list) { if (open) { open = false; last = ''; show(null); } return; }
    const rows = [...list.querySelectorAll('a.menu-link')].map(el => ({ name: (el.querySelector('.flex-row.items-start') || el).textContent.trim(), press: () => el.click() })).filter(row => row.name);
    const from = doc.activeElement, words = typeof from?.value === 'string' ? from.value.slice(0, from.selectionStart) : '', typed = words.slice(words.lastIndexOf('#') + 1);
    const now = rows.map(row => row.name).join('\n') + '|' + typed;
    open = true;
    if (!rows.length) return;
    if (now === last && show()) return;
    if (show({ rows, typed, at: from || list })) last = now;
  });
  return () => { off(); show(null); };
}
/* A press on a node's cell under "Tags" in one of Logseq's tables (a click, or Enter on the cell) calls open(cell, uuid) in
   place of Logseq's flat list of tags. A tag in the cell is Logseq's own: a press on it goes where it went. Gives back what
   hands the cell back to Logseq. */
function tagCells(open) {
  const doc = host();
  const at = target => {
    const cell = target.closest?.('.ls-table-row .ls-table-cell');
    if (!cell || target.closest('a, button')) return null;
    const row = cell.closest('.ls-table-row'), table = row.closest('.ls-table'), column = cell.parentElement, strip = column?.parentElement, uuid = row.getAttribute('blockid');
    const heads = table?.querySelector('.ls-table-header > .flex-row:not(.sticky-columns)')?.children;
    if (!uuid || !heads || !strip || strip.classList.contains('sticky-columns') || heads[[...strip.children].indexOf(column)]?.textContent.trim() !== 'Tags') return null;
    return { cell, uuid: uuid.toLowerCase() };
  };
  const hear = event => {
    const key = event.type === 'keydown';
    if (key ? event.key !== 'Enter' || event.metaKey || event.ctrlKey || event.shiftKey : event.button !== 0) return;
    const found = at(event.target);
    if (!found) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (key || event.type === 'click') open(found.cell, found.uuid);
  };
  const types = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'keydown'];
  for (const type of types) doc.addEventListener(type, hear, true);
  return () => { for (const type of types) doc.removeEventListener(type, hear, true); };
}
/* Logseq's own bar for the rows ticked in one of its tables (a tag's page, a property's page: "Selected: 3", Copy, Set property…)
   gets one more word. A press hands run({ ids, bar }) the ids of the ticked nodes. Logseq draws only the rows on screen, so each
   row's tick is kept as it passes; when the count kept differs from the bar's own "Selected: N" (every row ticked at once in a
   long table) the table is walked once from top to bottom to read the rest and put back where it stood. A count that still
   differs changes nothing and says so. Gives back what takes the word away. */
function tableBar(word, run) {
  const BAR = '.ls-table-actions', TABLE = '.ls-table', ROW = '.ls-table-row', TICK = 'label[data-table-row-select]', doc = host(), win = doc.defaultView;
  const known = new WeakMap();
  const idOf = label => { const n = parseInt(label.getAttribute('for') || '', 10); return Number.isFinite(n) ? n : null; };
  const ticked = label => !!label.querySelector('[aria-checked="true"], [data-state="checked"]');
  const read = table => { const map = known.get(table) || known.set(table, new Map()).get(table); for (const label of table.querySelectorAll(`${ROW} ${TICK}`)) { const id = idOf(label); if (id != null) map.set(id, ticked(label)); } return map; };
  const picked = table => [...read(table)].filter(([, on]) => on).map(([id]) => id);
  const said = bar => { const n = parseInt((bar.querySelector('.selection-count')?.textContent || '').replace(/\D+/g, ''), 10); return Number.isFinite(n) ? n : null; };
  async function walk(table) {
    let scroller = table; while (scroller && scroller !== doc.body && !(/(auto|scroll)/.test(win.getComputedStyle(scroller).overflowY) && scroller.scrollHeight > scroller.clientHeight + 4)) scroller = scroller.parentElement;
    if (!scroller || scroller === doc.body) return;
    const was = scroller.scrollTop, step = Math.max(120, Math.round(scroller.clientHeight * 0.7)), frame = () => new Promise(done => win.requestAnimationFrame(() => win.setTimeout(done, 30)));
    const top = () => table.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    for (let y = Math.max(0, top() - 40), end = top() + table.scrollHeight; y <= end; y += step) { scroller.scrollTop = y; await frame(); read(table); if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) break; }
    scroller.scrollTop = was; await frame();
  }
  const press = async bar => {
    const table = bar.closest(TABLE); if (!table) return;
    const want = said(bar); let ids = picked(table);
    if (want != null && ids.length !== want) { await walk(table); ids = picked(table); }
    if (want != null && ids.length !== want) { G.say(`${word.replace(/…$/, '')} could not tell which ${want} rows are ticked (it read ${ids.length}). Nothing was changed.`, 'warning'); return; }
    if (ids.length) run({ ids, bar });
  };
  const off = watch(() => {
    for (const table of doc.querySelectorAll(TABLE)) read(table);
    for (const bar of doc.querySelectorAll(BAR)) {
      if (bar.querySelector('.lk-table-word')) continue;
      const like = [...bar.querySelectorAll('button')].find(button => button.textContent.trim().length > 1), button = doc.createElement('button');
      button.type = 'button'; button.className = `${like?.className || ''} lk-table-word`; button.textContent = word;
      button.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); press(bar); });
      (like?.parentElement || bar).appendChild(button);
    }
  });
  return () => { off(); for (const button of doc.querySelectorAll('.lk-table-word')) button.remove(); };
}
/* What the window remembers on this Mac: its local storage, which is Logseq's own window's and so stands here. One keeper for
   every part. kept: one small thing by its name. keptParts: many small things under one name (a time for each node seen, a
   choice for each list), each written by itself under name/key with the moment it was written, so a change never writes the
   whole again; past most, the ones written longest ago are let go, so it stays small however long the plugin is used. A store
   that is full or closed remembers nothing, and nothing is said. */
const stored = () => { try { return host().defaultView.localStorage; } catch (error) { return null; } };
function kept(name, fallback = null) {
  return {
    get() { let raw; try { raw = stored()?.getItem(name); return raw == null ? fallback : JSON.parse(raw); } catch (error) { return typeof raw === 'string' && raw ? raw : fallback; } },   // a value kept as plain words before the keeper (Search's 'start') is answered as those words
    set(value) { try { stored()?.setItem(name, JSON.stringify(value)); } catch (error) { /* not remembered */ } },
    drop() { try { stored()?.removeItem(name); } catch (error) { /* nothing to take away */ } },
  };
}
function keptParts(name, most = 300) {
  const head = `${name}/`, key = part => head + String(part);
  const all = () => { const at = stored(), out = []; try { for (let i = 0; i < (at?.length || 0); i++) { const one = at.key(i); if (one?.startsWith(head)) out.push(one); } } catch (error) { /* none */ } return out; };
  let count = -1;
  const trim = () => {
    const at = stored(), rows = all().map(one => { try { return [one, Number(JSON.parse(at.getItem(one))?.at) || 0]; } catch (error) { return [one, 0]; } }).sort((a, b) => a[1] - b[1]);
    const keep = Math.floor(most * .9);
    for (const [one] of rows.slice(0, Math.max(0, rows.length - keep))) at.removeItem(one);
    count = Math.min(rows.length, keep);
  };
  return {
    get(part, fallback = null) { try { const raw = stored()?.getItem(key(part)); return raw == null ? fallback : JSON.parse(raw).v; } catch (error) { return fallback; } },
    set(part, value) {
      try {
        const at = stored(); if (!at) return;
        if (count < 0) count = all().length;
        if (at.getItem(key(part)) == null) count++;
        at.setItem(key(part), JSON.stringify({ v: value, at: Date.now() }));
        if (count > most) trim();
      } catch (error) { /* not remembered */ }
    },
    drop(part) { try { const at = stored(); if (at?.getItem(key(part)) != null) { at.removeItem(key(part)); if (count > 0) count--; } } catch (error) { /* nothing to take away */ } },
    keys: () => all().map(one => one.slice(head.length)),
  };
}
/* Three calls that Logseq's documentation leaves out, each tried in the running Logseq (2.0.2, 27 November 2026).
   search: Logseq's own search, asked for the ids of what it finds, in its order; it answered { blocks: [{ id, … }], … }. null
   where it does not answer.
   makeProperty: a property of the person's own, as Logseq's own "new property" makes it (the documented upsertProperty makes one
   that belongs to the plugin): "upsert nodes" made a user.property/…; answers { ident, uuid }, or null where none was made.
   makeTag: a tag of the person's own. Logseq's createTag makes one that belongs to the plugin (plugin.class/…); a page made
   with the option class, which createPage's documentation does not list, is the person's (user.class/…), the same as "New
   tag" in Logseq's own list. Answers its uuid. */
async function search(words, limit = 40) {
  try { const found = await logseq.App.search(String(words), { limit, 'search-limit': limit }); return (found?.blocks || []).map(block => block.id); }
  catch (error) { console.warn('Logseq Plugin: Logseq’s search did not answer', error); return null; }
}
async function makeProperty(name, type, many) {
  await logseq.Editor.upsertNodes([{ operation: 'add', entityType: 'property', id: `lk-new-${Date.now()}`, data: { title: name, 'property-type': type, ...(many ? { 'property-cardinality': 'many' } : {}) } }], {});
  const found = (await G.read.q(`[:find ?i ?u ?c :where [?p :block/title ?t] [(= ?t ${JSON.stringify(name)})] [?p :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.property")] [?p :block/uuid ?u] [?p :block/created-at ?c]]`)).sort((a, b) => b[2] - a[2])[0];
  return found ? { ident: String(found[0]).replace(/^:/, ''), uuid: String(found[1]) } : null;
}
const makeTag = async name => String((await logseq.Editor.createPage(name, {}, { redirect: false, class: true }))?.uuid || '');
// A command in Logseq's palette and a line of Logseq's keyboard settings (Keymap), where its key is given or changed. Logseq
// lists there only a command that names its keys, so one without any names none: it reads "Unset".
const said = new Map();   // the plugin's own commands, for a place that lists them (the corner)
/* The keys the plugin gives are letters one after another ("g d"), so they are Logseq's "non-editing" kind: active when no
   bullet is being written (its commands guide; tried in Logseq 2.0.2, 27 November 2026: the key ran its command outside a
   bullet, and typed in a bullet it stayed letters). A command the plugin gives no key is left as it was, so that a key the
   person gives it in Logseq's Keymap works wherever they are. */
const command = (name, label, run, keys, mode = 'non-editing') => { said.set(name, { name, label, run }); return logseq.App.registerCommandPalette({ key: name, label, keybinding: keys ? { mode, binding: keys } : { binding: [] } }, run); };
const commands = () => { const keys = new Map(palette().map(one => [one.id.split('/').pop(), one.key])); return [...said.values()].map(one => ({ ...one, key: keys.get(one.name) || '' })); };
/* Logseq's own commands, as its palette lists them, each { id, label, key, run }: the key it has (as the Mac's marks, "⌘⇧K",
   or two letters one after another, "g j"); run as its palette runs it, by its id (a plugin's own by its action). The plugin's
   own lines are left out: commands() has them. Read from the app's state, which it hands to a plugin in the same window.
   The palette's state keeps each command's first key: a key changed in Logseq's keyboard settings is in the graph's config
   (:shortcuts), where an empty one means none. keysRead() reads that; what it last read stands over the state's. */
const LOGSEQ_NAMES = {   // the English name of each of Logseq's commands: the app hands its commands to a plugin, not its dictionary
  'auto-complete/complete': 'Auto-complete: Choose selected item',
  'auto-complete/meta-complete': 'Auto-complete: Cmd + Enter to choose selected item',
  'auto-complete/next': 'Auto-complete: Select next item',
  'auto-complete/prev': 'Auto-complete: Select previous item',
  'auto-complete/shift-complete': 'Auto-complete: Open selected item in sidebar',
  'command-palette/toggle': 'Search commands',
  'editor/add-comment': 'Add comment',
  'editor/add-property': 'Add property',
  'editor/add-property-deadline': 'Add task deadline to selected block',
  'editor/add-property-icon': 'Add icon',
  'editor/add-property-priority': 'Add task priority to selected block',
  'editor/add-property-status': 'Add task status to selected block',
  'editor/add-reaction': 'Add reaction',
  'editor/backspace': 'Backspace / Delete backwards',
  'editor/backward-kill-word': 'Delete a word backwards',
  'editor/backward-word': 'Move cursor backward a word',
  'editor/beginning-of-block': 'Move cursor to the beginning of a block',
  'editor/bold': 'Bold',
  'editor/clear-block': 'Delete entire block content',
  'editor/collapse-block-children': 'Collapse',
  'editor/copy': 'Copy (copies either selection, or block reference)',
  'editor/copy-embed': 'Copy a block embed pointing to the current block',
  'editor/copy-page-url': 'Copy page url',
  'editor/copy-text': 'Copy selections as text',
  'editor/cut': 'Cut',
  'editor/cycle-todo': 'Rotate the TODO state',
  'editor/delete': 'Delete / Delete forwards',
  'editor/delete-selection': 'Delete selected blocks',
  'editor/down': 'Move cursor down / Select down',
  'editor/end-of-block': 'Move cursor to the end of a block',
  'editor/escape-editing': 'Escape editing',
  'editor/expand-block-children': 'Expand',
  'editor/follow-link': 'Follow link under cursor',
  'editor/forward-kill-word': 'Delete a word forwards',
  'editor/forward-word': 'Move cursor forward a word',
  'editor/highlight': 'Highlight',
  'editor/indent': 'Indent block',
  'editor/insert-link': 'HTML Link',
  'editor/insert-youtube-timestamp': 'Insert youtube timestamp',
  'editor/italics': 'Italics',
  'editor/jump': 'Jump to a property key or value',
  'editor/kill-line-after': 'Delete line after cursor position',
  'editor/kill-line-before': 'Delete line before cursor position',
  'editor/left': 'Move cursor left / Open selected block at beginning',
  'editor/move-block-down': 'Move block down',
  'editor/move-block-up': 'Move block up',
  'editor/move-blocks': 'Move blocks to',
  'editor/new-block': 'Create new block',
  'editor/new-line': 'New line in current block',
  'editor/open-edit': 'Edit selected block',
  'editor/open-link-in-sidebar': 'Open link in sidebar',
  'editor/open-selected-blocks-in-sidebar': 'Open selected block(s) in sidebar',
  'editor/outdent': 'Outdent block',
  'editor/paste-text-in-one-block-at-point': 'Paste text into one block at point',
  'editor/quick-add': 'Quick add',
  'editor/redo': 'Redo',
  'editor/right': 'Move cursor right / Open selected block at end',
  'editor/select-all-blocks': 'Select all blocks',
  'editor/select-block-down': 'Select block below',
  'editor/select-block-up': 'Select block above',
  'editor/select-down': 'Select content below',
  'editor/select-parent': 'Select parent block',
  'editor/select-up': 'Select content above',
  'editor/set-tags': 'Set tags for selected block(s)',
  'editor/strike-through': 'Strikethrough',
  'editor/toggle-block-children': 'Toggle expand/collapse',
  'editor/toggle-display-hidden-properties': 'Toggle display hidden properties',
  'editor/toggle-number-list': 'Toggle number list',
  'editor/toggle-open-blocks': 'Toggle open blocks (collapse or expand all blocks)',
  'editor/undo': 'Undo',
  'editor/up': 'Move cursor up / Select up',
  'editor/zoom-in': 'Zoom in editing block / Forwards otherwise',
  'editor/zoom-out': 'Zoom out editing block / Backwards otherwise',
  'go/all-graphs': 'Go to all graphs',
  'go/all-pages': 'Go to all pages',
  'go/backward': 'Backwards',
  'go/electron-find-in-page': 'Find text in page',
  'go/electron-jump-to-the-next': 'Jump to the next match to your Find bar search',
  'go/electron-jump-to-the-previous': 'Jump to the previous match to your Find bar search',
  'go/flashcards': 'Toggle flashcards',
  'go/forward': 'Forwards',
  'go/graph-view': 'Go to graph view',
  'go/home': 'Go to home',
  'go/journals': 'Go to journals',
  'go/keyboard-shortcuts': 'Go to keyboard shortcuts',
  'go/next-journal': 'Go to next journal',
  'go/prev-journal': 'Go to previous journal',
  'go/search': 'Search pages and blocks',
  'go/search-in-page': 'Search blocks in page',
  'go/search-themes': 'Search themes',
  'go/tomorrow': 'Go to tomorrow',
  'graph/add': 'Add a graph',
  'graph/db-add': 'Add a DB graph',
  'graph/db-save': 'Save the current db to the disk (~/logseq/graphs/your-current-graph)',
  'graph/export-as-html': 'Export public graph pages as HTML',
  'graph/open': 'Select graph to open',
  'graph/remove': 'Remove a graph',
  'misc/copy': 'Copy',
  'misc/export-block-data': 'Export block EDN data',
  'misc/export-graph-ontology-data': 'Export graph\'s tags and properties EDN data',
  'misc/export-page-data': 'Export page EDN data',
  'misc/import-edn-data': 'Import EDN data',
  'page/toggle-favorite': 'Add to/remove from favorites',
  'pdf/close': 'PDF: Close current pdf doc',
  'pdf/find': 'PDF: Search text of current pdf doc',
  'pdf/next-page': 'PDF: Next page of current pdf doc',
  'pdf/previous-page': 'PDF: Previous page of current pdf doc',
  'publish/open-dialog': 'Open publish dialog for current page',
  'search/re-index': 'Rebuild search index',
  'shell/run': 'Run git command',
  'sidebar/clear': 'Clear all in the right sidebar',
  'sidebar/close-top': 'Closes the top item in the right sidebar',
  'sidebar/open-today-page': 'Open today\'s page in the right sidebar',
  'ui/clear-all-notifications': 'Clear all notifications',
  'ui/customize-appearance': 'Customize appearance',
  'ui/goto-plugins': 'Go to plugins dashboard',
  'ui/highlight-recent-blocks': 'Toggle highlight recent blocks',
  'ui/install-plugin-from-github': 'Install plugin from GitHub release',
  'ui/install-plugins-from-file': 'Install plugins from plugins.edn',
  'ui/select-theme-color': 'Select available theme colors',
  'ui/toggle-brackets': 'Toggle whether to display brackets',
  'ui/toggle-contents': 'Toggle Contents in sidebar',
  'ui/toggle-document-mode': 'Toggle document mode',
  'ui/toggle-help': 'Toggle help',
  'ui/toggle-left-sidebar': 'Toggle left sidebar',
  'ui/toggle-right-sidebar': 'Toggle right sidebar',
  'ui/toggle-settings': 'Toggle settings',
  'ui/toggle-theme': 'Toggle between dark/light theme',
  'ui/toggle-wide-mode': 'Toggle wide mode',
  'window/close': 'Close window'
};
const MARK = { mod: '⌘', meta: '⌘', cmd: '⌘', shift: '⇧', alt: '⌥', opt: '⌥', option: '⌥', ctrl: '⌃', control: '⌃', enter: '↩', return: '↩', tab: '⇥', escape: '⎋', esc: '⎋', backspace: '⌫', delete: '⌦', space: 'Space', up: '↑', down: '↓', left: '←', right: '→' };
const keyMarks = spelling => {
  if (typeof spelling !== 'string' || !spelling.trim() || /disabled/i.test(spelling)) return '';
  return spelling.split('|')[0].trim().split(/\s+/).map(step => { const parts = step.split('+').filter(Boolean); if (parts.length < 2 && step.length === 1) return step;
    return parts.map(part => MARK[part.toLowerCase()] || (part.length === 1 ? part.toUpperCase() : part)).join(''); }).join(' ');
};
const nameOf = id => { const words = id.split('/').pop().replace(/-/g, ' '); return words.charAt(0).toUpperCase() + words.slice(1); };
let changedKeys = {};
async function keysRead() {
  try { const all = await logseq.App.getCurrentGraphConfigs('shortcuts'); changedKeys = all && typeof all === 'object' && !Array.isArray(all) ? all : {}; }
  catch (error) { changedKeys = {}; }
}
// Every line of the palette once, the plugin's among them, with the key in force.
function palette() {
  let all = [];
  try { all = host().defaultView.logseq.api.get_state_from_store('command-palette/commands') || []; } catch (error) { all = []; }
  const seen = new Set(), out = [];
  for (const one of Array.isArray(all) ? all : []) {
    const id = String(one?.id ?? '').replace(/^:/, '');
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const set = Object.hasOwn(changedKeys, id) ? [].concat(changedKeys[id])[0] : one.shortcut;
    out.push({ id, one, key: keyMarks(set) });
  }
  return out;
}
const logseqCommands = () => palette().filter(({ id }) => !/(^|[/.])lk-/.test(id)).map(({ id, one, key }) => {
  const action = typeof one.action === 'function' ? one.action : null;
  return { id, label: LOGSEQ_NAMES[id] || (typeof one.desc === 'string' && one.desc) || nameOf(id), key,
    run: () => (/[A-Z]/.test(id) && action) ? action() : logseq.App.invokeExternalCommand('logseq.' + id) };
});
/* Logseq's own search, as a section of the right sidebar (the owner, 2 December 2026: "keep the native sidebar", beside the
   plugin's own Search there). Logseq makes it only from its search window, on Cmd-Enter (Ctrl-Enter away from the Mac), with
   the words typed (read in its own code: cmdk-state consume-open-search-sidebar-keydown!, then sidebar-add-block! :search), and
   its plugin API has no call for it. So its search window is opened by its own command, the words are put in as typed, and
   the key is handed to it; within a moment the section stands in the sidebar, or the window is closed again and it says so.
   Answers whether the section came. Nothing is written to the graph. */
async function nativeSideSearch(words = '') {
  const doc = host(), win = doc.defaultView, mac = /Mac/.test(win.navigator.platform || '');
  const before = doc.querySelectorAll('#right-sidebar .sidebar-item').length;
  const input = () => doc.querySelector('.cp__cmdk input, #ls-dialog-cmdk input, [data-cmdk-input], .cmdk input');
  Promise.resolve(logseq.App.invokeExternalCommand('logseq.go/search')).catch(() => {});   // Logseq answers this call late or never: the window is watched for instead
  let box = null;
  for (let i = 0; i < 30 && !(box = input()); i++) await new Promise(r => win.setTimeout(r, 50));
  if (!box) return false;
  if (words) { box.focus(); doc.execCommand('selectAll'); doc.execCommand('insertText', false, String(words)); await new Promise(r => win.setTimeout(r, 120)); }
  box.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, metaKey: mac, ctrlKey: !mac, bubbles: true, cancelable: true }));
  for (let i = 0; i < 30; i++) {
    await new Promise(r => win.setTimeout(r, 50));
    if (doc.querySelectorAll('#right-sidebar .sidebar-item').length > before || doc.querySelector('#right-sidebar .cp__cmdk, #right-sidebar [class*="cmdk"]')) {
      // Logseq's window can stand on after it handed the search over: closed, and the keys put in the sidebar's line
      for (let j = 0; j < 10; j++) {
        await new Promise(r => win.setTimeout(r, 60));
        const left = [...doc.querySelectorAll('[role="dialog"] input')].find(one => !one.closest('#right-sidebar') && one.closest('[class*="cmdk"]'));
        if (!left) break;
        left.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
      }
      const line = doc.querySelector('#right-sidebar [class*="cmdk"] input'); line?.focus(); line?.select();   // Logseq puts its last words back: chosen, so what is typed takes their place
      return true;
    }
  }
  if (input()) box.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
  return false;
}
// Logseq's own search in the sidebar: each group marked with its name (data-lk-group), so the sheet (CALM.search) can leave some out.
function nativeSearchGroups() {
  return watch(() => { for (const head of host().querySelectorAll('#right-sidebar .cp__cmdk [class*="h-8"] > .font-bold')) { const group = head.closest('[class*="border-b"]'), name = (head.textContent || '').trim(); if (group && group.dataset.lkGroup !== name) group.dataset.lkGroup = name; } });
}
/* The plugins Logseq runs, each { id, title, version }, as Update plugins took them before the rebuild (0.5.17, the owner,
   26 November 2026: "u p is still not working. look to pre 0.6.0 to find it correctly used").
   market() (async): the ones Logseq installed itself, from its marketplace or a GitHub release, read from Logseq's own list of
   installed plugins (iir), each with the repository its releases come from. mine(): the ones it loads from a folder.
   updates(list) hands each plugin of market() to Logseq's own updater, the one "Check update" on its card uses, one after
   another, this plugin last; Logseq fetches the newest release and, if it is newer, puts it in and loads the plugin again.
   It answers { updated: [{ title, version, to }], same, failed: [{ title, why }] }.
   reload(ids) has Logseq load the folder ones again, this plugin last: its own code ends there. What keep() is given outlives
   that reload for a minute, for took() to hand to the plugin's next run, once. */
const LOADED = 'lk.plugins-before';
const repoOf = entry => {
  const address = typeof entry?.repository === 'string' ? entry.repository : entry?.repository?.url;
  return entry?.repo || /github\.com[/:]([^/]+\/[^/]+?)(\.git)?\/?$/.exec(address || '')?.[1] || '';
};
const listed = filter => {
  const core = host().defaultView.LSPluginCore;
  return core ? [...core.registeredPlugins.values()].filter(filter).map(one => ({ id: one.id, title: one.options?.title || one.options?.name || one.id, version: one.options?.version || '' })) : [];
};
async function fromRelease() {
  let installed = {};
  try { installed = await logseq.App.getStateFromStore('plugin/installed-plugins') || {}; } catch (error) { return new Map(); }
  return new Map(Object.values(installed).filter(entry => entry?.iir && entry.id).map(entry => [entry.id, entry]));
}
// Logseq's updater answers on its own channel and says the outcome itself; the answer for one plugin, or null after a minute.
function asked(apis, pkg) {
  return new Promise(resolve => {
    let timer = null;
    const done = said => { apis.removeListener('lsp-updates', heard); clearTimeout(timer); resolve(said); };
    const heard = (a, b) => { const said = b || a; if (said?.payload?.id === pkg.id && !said['only-check']) done(said); };
    apis.addListener('lsp-updates', heard);
    timer = setTimeout(() => done(null), 60000);
    Promise.resolve(apis.doAction(['updateMarketPlugin', { ...pkg, 'only-check': false }])).catch(error => done({ status: 'error', payload: { id: pkg.id, 'error-code': String(error?.message || error) } }));
  });
}
const plugins = {
  async market() {
    const release = await fromRelease();
    return listed(one => release.has(one.id) && !one.disabled).map(one => { const entry = release.get(one.id); return { ...one, repo: repoOf(entry), name: entry.name, theme: !!entry.theme, effect: !!entry.effect }; });
  },
  mine: () => listed(one => !one.isInstalledInLocalDotRoot && !one.isWebPlugin),
  async updates(list) {
    const out = { updated: [], same: [], failed: [] }, apis = host().defaultView.apis, own = logseq.baseInfo.id;
    if (!list.length) return out;
    if (!apis?.doAction) { out.failed = list.map(one => ({ ...one, why: 'this Logseq lends plugins no updater' })); return out; }
    for (const one of [...list.filter(p => p.id !== own), ...list.filter(p => p.id === own)]) {
      if (!one.repo) { out.failed.push({ ...one, why: 'it names no GitHub repository to update from' }); continue; }
      if (one.id === own) plugins.keep({ list: [], market: out });   // a newer copy of this plugin ends this code: the next run says it
      const said = await asked(apis, { id: one.id, repo: one.repo, version: one.version, title: one.title, name: one.name, theme: one.theme, effect: one.effect });
      const payload = said?.payload || {}, code = String(payload['error-code'] || payload.errorCode || '');
      if (one.id === own && said?.status !== 'completed') plugins.took();   // no newer copy came: nothing waits to be said
      if (said?.status === 'completed') out.updated.push({ ...one, to: payload['installed-version'] || payload.installedVersion || '' });
      else if (/no-new-version|up.to.date|latest/i.test(code)) out.same.push(one);
      else out.failed.push({ ...one, why: said ? code.replace(/^[\s:[]+|\]$/g, '') || 'Logseq refused' : 'no answer from Logseq' });
    }
    return out;
  },
  async reload(ids) {
    const core = host().defaultView.LSPluginCore, own = logseq.baseInfo.id;
    for (const id of ids.filter(one => one !== own)) { try { await core.reload(id); } catch (error) { console.error(`Logseq Plugin: ${id} could not be reloaded`, error); } }
    if (ids.includes(own)) await core.reload(own);
  },
  // The plugin loaded again by Logseq, as Update plugins does it: every part stops and the ones switched on start (Preferences, after a switch).
  again() { return host().defaultView.LSPluginCore.reload(logseq.baseInfo.id); },
  keep(what) { kept(LOADED).set({ at: Date.now(), ...what }); },
  took() { const note = kept(LOADED), what = note.get(); note.drop(); return what && Date.now() - what.at < 60000 ? what : null; },
};
/* What a sidebar section and a page of the plugin's own share: the elements Logseq gave, each drawn once (draw gives back what
   clears it) and cleared when it goes. ref(React): the element of a view, drawn as it comes and cleared as it leaves. */
function holders(title, draw) {
  const drawn = new Map();   // the element Logseq gave -> what clears it
  const fill = holder => {
    if (drawn.has(holder)) return;
    holder.replaceChildren(); holder.className = 'lk-section';
    try { drawn.set(holder, draw(holder) || (() => {})); } catch (error) { console.error(`Logseq Plugin: ${title} could not be drawn`, error); }
  };
  const clear = holder => { const off = drawn.get(holder); drawn.delete(holder); try { off?.(); } catch (error) { /* gone with its element */ } };
  return { fill,
    gone() { for (const one of [...drawn.keys()]) if (!one.isConnected) clear(one); },
    again() { for (const holder of [...drawn.keys()]) if (holder.isConnected) { clear(holder); fill(holder); } },
    ref(React) { const ref = React.useRef(null); React.useEffect(() => { const holder = ref.current; if (holder) fill(holder); return () => { if (holder) clear(holder); }; }, []); return ref; },
    off() { for (const holder of [...drawn.keys()]) { clear(holder); holder.replaceChildren(); } } };
}
function section(name, title, draw, path) {
  const E = logseq.Experiments, React = E?.React;
  if (!React?.createElement || !E.registerSidebarRenderer) return { open() { G.say(`${title} cannot be shown: this Logseq lends plugins no sidebar section`, 'warning'); }, close() {}, off() {} };
  const held = holders(title, draw);
  /* Logseq heads a plugin's section with the section's own address and a puzzle: its name and its own drawing are put there, and
     put back whenever Logseq draws the head again. And a section left open while the plugin is loaded again keeps the element
     Logseq gave the plugin's earlier copy, with nothing behind it that answers a press (the walk, 25 November 2026): it is taken
     over and drawn afresh. */
  const offWatch = watch(() => {
    const head = host().getElementById('_sidebar.' + name);
    if (!head) return;
    if (head.textContent !== title) head.textContent = title;
    const lines = path ? [...(head.parentElement?.querySelectorAll('.ui__icon svg path') || [])] : [];
    lines.forEach((line, i) => { const d = i ? '' : path; if (line.getAttribute('d') !== d) line.setAttribute('d', d); });
    const holder = head.closest('.sidebar-item')?.querySelector('.lk-section');
    if (holder) {
      held.fill(holder);
      // The ground the section stands on, for a piece of it that stays in view while the rest scrolls under it.
      // A section lies flat on the sidebar, so its own ground may be none: the first ground painted under it is the one.
      let ground = 'rgba(0, 0, 0, 0)';
      for (let at = head.closest('.sidebar-item'); at && /^(rgba\(0, 0, 0, 0\)|transparent)$/.test(ground); at = at.parentElement) ground = holder.ownerDocument.defaultView.getComputedStyle(at).backgroundColor;
      if (holder.style.getPropertyValue('--lk-ground') !== ground) holder.style.setProperty('--lk-ground', ground);
    }
    held.gone();
  });
  const View = () => React.createElement('div', { ref: held.ref(React), className: 'lk-section' });
  E.registerSidebarRenderer(name, { title, render: () => React.createElement(View) });
  // close: the section taken out of the sidebar by its own ×; answers once it is gone.
  const close = async () => {
    const find = () => host().getElementById('_sidebar.' + name);
    find()?.closest('.sidebar-item')?.querySelector('.item-actions .ls-icon-x')?.closest('button')?.click();
    await until(() => !find(), 1500);
  };
  return { open: () => logseq.Editor.openInRightSidebar('_sidebar.' + name), close, off() { offWatch(); held.off(); } };
}
/* A page of the plugin's own in Logseq's main view, at its own address: Logseq hosts it and draw(el) fills it (and gives back
   what clears it). A page left on screen while the plugin is loaded again keeps the element given to the earlier copy: it is
   taken over and drawn afresh, as a sidebar section is. Opened while it is already the page on screen, it is drawn afresh:
   what changed since it was drawn shows (the owner, 6 December 2026). Answers { open(), at() }. */
function page(name, title, draw) {
  const E = logseq.Experiments, React = E?.React, path = '/' + name;
  if (!React?.createElement || !E.registerRouteRenderer) return { open() { G.say(`${title} cannot be shown: this Logseq lends plugins no page`, 'warning'); }, at: () => false, off() {} };
  const held = holders(title, draw);
  const offWatch = watch(() => {
    const holder = host().querySelector(`.lk-page[data-page="${name}"] > .lk-section`);
    if (holder) held.fill(holder);
    held.gone();
  });
  const View = () => React.createElement('div', { className: 'lk-page', 'data-page': name }, React.createElement('h1', { className: 'lk-page-title' }, title), React.createElement('div', { ref: held.ref(React), className: 'lk-section' }));
  E.registerRouteRenderer(name, { name, path, render: () => React.createElement(View) });
  const at = () => host().defaultView.location.hash.split('?')[0] === '#' + path;
  return { at, open() { if (at()) held.again(); else host().defaultView.location.hash = '#' + path; }, off() { offWatch(); held.off(); } };
}
/* Logseq 2.0.2 draws a plugin's toolbar button only when it is in its list of pinned ones, otherwise set from the puzzle icon's
   menu. So the button pins itself: into Logseq's state (which redraws the toolbar) and its preferences file. One at a time. */
let pinning = Promise.resolve();
function toolbar(name, title, path, run) {
  const model = `lk_${name.replace(/\W/g, '_')}`;
  logseq.provideModel({ [model]: run });
  logseq.App.registerUIItem('toolbar', { key: name, template: `<a class="button" data-on-click="${model}" title="${G.esc(title)}" aria-label="${G.esc(title)}"><svg class="tabler-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${G.esc(path)}"/></svg></a>` });
  pinning = pinning.then(async () => {
    const id = `${logseq.baseInfo?.id || 'nodus'}:${name}`, where = ['plugin/preferences', 'pinnedToolbarItems'];
    const pinned = await logseq.App.getStateFromStore?.(where);
    if (!Array.isArray(pinned) || pinned.includes(id)) return;
    await logseq.App.setStateFromStore?.(where, [...pinned, id]);
    await host().defaultView.LSPluginCore?.saveUserPreferences?.({ pinnedToolbarItems: [...pinned, id] });
  }).catch(error => console.warn('Logseq Plugin: a toolbar button could not be pinned', error));
}
// to: a node's uuid, or a page's name where the words gave only a name.
async function open(to, side = false) {
  if (!side) return logseq.App.pushState('page', { name: to });
  const uuid = G.read.UUID.test(to) ? to : (await logseq.Editor.getPage(to).catch(() => null))?.uuid;
  if (uuid) return logseq.Editor.openInRightSidebar(uuid);
}

/* Out of Logseq: the right-click items, the clipboard, a file, the print window, the graph's pictures. */
/* Lines of the plugin's own in Logseq's menu at the top right, over Settings, drawn as its own lines are. Gives back what
   stops it. */
function topMenu(lines) {
  const doc = host();
  const add = () => {
    for (const menu of doc.querySelectorAll('.ui__dropdown-menu-content')) {
      if (menu.querySelector('.lk-topitem')) continue;
      const rows = [...menu.querySelectorAll(':scope > [role="menuitem"]')], settings = rows.find(one => one.textContent.trim() === 'Settings');
      if (!settings || !rows.some(one => one.textContent.trim() === 'Plugins')) continue;   // the top right menu is the one with both
      for (const line of lines) {
        const el = settings.cloneNode(false); el.removeAttribute('id'); el.classList.add('lk-topitem'); el.innerHTML = `<span class="flex items-center gap-1 w-full">${icon(line.icon, 16)}<div></div></span>`; el.querySelector(':scope > span > div').textContent = line.word;   // its word as text, never as markup
        el.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); menu.dispatchEvent(new (doc.defaultView.KeyboardEvent)('keydown', { key: 'Escape', code: 'Escape', bubbles: true })); line.take(); });
        settings.before(el);
      }
    }
  };
  const off = watch(add, { at: '.ui__dropdown-menu-content' });   // the one watcher, at once and only when such a menu came or changed
  return () => { off(); for (const el of doc.querySelectorAll('.lk-topitem')) el.remove(); };
}
/* Logseq's own menus, a line at a time: where a line stands, what it says, and leaving hidden ones out. isHidden(where, name)
   says which; offer(at, where, name) is asked for a right-click on a line. A right press on a line is kept from Logseq, which
   would take it as choosing the line. Gives back { again() }, to look once more after the list of hidden lines changed. */
const MENUS = [
  { where: 'Right-click menus', box: '.ls-context-menu-content, .ui__context-menu-content', row: '[role="menuitem"], [role="menuitemcheckbox"]' },
  { where: '··· menus', box: '.ui__dropdown-menu-content:not(.ls-context-menu-content), .ui__dropdown-menu-sub-content', row: '[role="menuitem"], [role="menuitemcheckbox"]' },
  { where: 'The / menu', box: '#ui__ac:not(.cp__select #ui__ac)', row: '.menu-link-wrap' },   // not the lists of Logseq's selectors (Set Status, a property's choices), which share its id: a name hidden in the / menu left them without it
];
const KEYS_SHOWN = '.shui-shortcut-combo, .ui__dropdown-menu-shortcut, .ui__context-menu-shortcut, .keyboard-shortcut, kbd, svg';
const RULES = '.ui__dropdown-menu-separator, .ui__context-menu-separator, .menu-separator, [role="separator"], hr';
const lineName = row => { if (row.dataset?.lkName) return row.dataset.lkName; const copy = row.cloneNode(true); for (const el of copy.querySelectorAll(KEYS_SHOWN)) el.remove(); return (copy.textContent || '').replace(/\s+/g, ' ').trim(); };
/* Logseq's own menus dressed as the plugin's are (the owner, 4 December 2026: "red and delete should be in more spot like
   when you right click a page name"): a line that deletes is red, as it is in every menu of the plugin's; the lines the plugin
   put in (OWN_LINES, kept by menuItem) stand as one group under a dividing line; and in a page's menu Delete page stands last,
   under a line of its own. Only how the lines are drawn and where they stand on screen changes (an order given in the style):
   no line is moved in Logseq's markup, which Logseq redraws as it pleases. An arrow key so still walks Logseq's order. */
const OWN_LINES = new Set(), WAS_NAMED = new Map(), DELETES = /^Delete\b/;
function menuDress(base) {
  const set = (el, name, value) => { if (value == null) { if (el.hasAttribute(name)) el.removeAttribute(name); } else if (el.getAttribute(name) !== value) el.setAttribute(name, value); };
  const dress = () => {
    for (const box of host().querySelectorAll('.ls-context-menu-content, .ui__context-menu-content, .ui__dropdown-menu-content')) {
      if (box.closest('.lk-menu')) continue;
      for (const row of box.querySelectorAll('[role="menuitem"]')) {
        const name = row.dataset.lkName || lineName(row), goes = DELETES.test(name), own = OWN_LINES.has(name);
        set(row, 'data-lk-goes', goes ? '' : null); set(row, 'data-lk-own', own ? '' : null);
        if (name === 'Delete page' && row.parentElement.children.length > 1) set(row.parentElement, 'data-lk-ordered', '');   // only the lines' own holder is ordered, and only where the line stands among others
      }
    }
  };
  base.style('menu-dress', `
:is(.ui__dropdown-menu-content, .ui__context-menu-content, .ls-context-menu-content) [role="menuitem"][data-lk-goes] { color: var(--lk-going) !important; }
[role="menuitem"]:is([data-lk-own], [data-lk-goes]) { position: relative; }
[role="menuitem"][data-lk-own]:not([data-lk-hidden]), [data-lk-ordered] > [role="menuitem"][data-lk-goes]:not([data-lk-hidden]) { margin-top: 11px; }   /* the room and the line of Logseq's own dividing line as the plugin draws it (floats, above): 5 over, 1, 5 under, 9 in from each side */
[role="menuitem"][data-lk-own]:not([data-lk-hidden])::before, [data-lk-ordered] > [role="menuitem"][data-lk-goes]:not([data-lk-hidden])::before { content: ""; position: absolute; left: 9px; right: 9px; top: -6px; height: 1px; background: var(--lk-hair); pointer-events: none; }
[role="menuitem"][data-lk-own]:not([data-lk-hidden]) ~ [role="menuitem"][data-lk-own] { margin-top: 0; }
[role="menuitem"][data-lk-own]:not([data-lk-hidden]) ~ [role="menuitem"][data-lk-own]::before { content: none; }
[data-lk-ordered] { display: flex; flex-direction: column; }
[data-lk-ordered] > [data-lk-own] { order: 1; }
[data-lk-ordered] > [data-lk-goes] { order: 2; }`);
  base.onStop(watch(dress, { at: '.ls-context-menu-content, .ui__context-menu-content, .ui__dropdown-menu-content' }));
  base.onStop(() => { for (const el of host().querySelectorAll('[data-lk-goes], [data-lk-own], [data-lk-ordered]')) { el.removeAttribute('data-lk-goes'); el.removeAttribute('data-lk-own'); el.removeAttribute('data-lk-ordered'); } });
}
function menuLines(base, isHidden, offer) {
  const doc = host(), win = doc.defaultView, nameOf = lineName;
  const hiddenNow = (where, name) => isHidden(where, name) || (WAS_NAMED.has(name) && isHidden(where, WAS_NAMED.get(name)));   // a line the plugin renamed stays hidden under the name it was hidden by
  const mark = (el, out) => { if (out !== el.hasAttribute('data-lk-hidden')) el.toggleAttribute('data-lk-hidden', out); };
  const found = target => {
    for (const place of MENUS) {
      const box = target.closest?.(place.box), row = box && target.closest(place.row);
      if (!row || !box.contains(row) || row.closest('.lk-menu')) continue;
      const name = nameOf(row); if (name && name.length <= 80) return { where: place.where, name, row };
    }
    return null;
  };
  /* A menu's dividing lines: one between two groups that still show, none at the top or the foot, never two together. A group
     shows when something of it is drawn: a line left out, a group whose lines are all left out, or a part Logseq or a style
     hides draws nothing (the owner, 30 November 2026: "if menu items are removed, remove the line too"; a line stood at the
     top of a bullet's menu, over nothing). */
  const drawn = el => !el.hasAttribute('data-lk-hidden') && el.getClientRects().length > 0 && el.offsetHeight > 0;
  const rules = holder => { let seen = false, last = null; for (const child of holder.children) { if (child.matches(RULES)) { const out = !seen || !!last; mark(child, out); if (!out) last = child; continue; } if (!drawn(child)) continue; seen = true; last = null; } if (last) mark(last, true); };
  const pass = () => {
    for (const place of MENUS) for (const box of doc.querySelectorAll(place.box)) {
      for (const row of box.querySelectorAll(place.row)) mark(row, hiddenNow(place.where, nameOf(row)));
      for (const holder of new Set([...box.querySelectorAll(RULES)].map(one => one.parentElement))) rules(holder);
    }
    // The / menu's group names (Format, Heading, Task status) go with their lines: a name over nothing drawn is left out.
    for (const holder of new Set([...doc.querySelectorAll('#ui__ac .menu-link-wrap')].map(one => one.parentElement))) {
      let label = null, any = false;
      const close = () => { if (label) mark(label, !any); };
      for (const child of holder.children) { if (child.matches('.menu-link-wrap')) { if (!child.hasAttribute('data-lk-hidden')) any = true; } else { close(); label = child; any = false; } }
      close();
    }
    // The / menu lights its own line: never one left out, so Enter cannot take it.
    if (litOut()) walk(way);
  };
  /* The lit line is walked on, a line at a time, until it is one that shows: lines left out may stand together (a whole group,
     or the first lines of the menu), and one step from a line left out landed on the next one left out, which Enter then
     took (seen in Logseq 2.0.3, 3 December 2026: Node reference and Node embed hidden, Node embed lit). The way is the way
     of the person's last arrow, down where there was none. */
  const litOut = () => !!doc.querySelector('#ui__ac .chosen')?.closest('[data-lk-hidden]') && !!doc.querySelector('#ui__ac .menu-link-wrap:not([data-lk-hidden])');
  const arrow = key => { const code = key === 'ArrowDown' ? 40 : 38; (doc.activeElement || doc.body).dispatchEvent(new win.KeyboardEvent('keydown', { key, code: key, keyCode: code, which: code, bubbles: true })); };
  let walking = false, way = 'ArrowDown';
  const walk = key => {
    if (walking) return;
    walking = true;
    let left = 80;   // never more steps than a menu has lines
    const step = () => { if (!litOut() || !left--) { walking = false; return; } arrow(key); win.setTimeout(step, 40); };
    step();
  };
  const onArrow = event => {
    if (!event.isTrusted) return;
    const moved = event.key === 'ArrowDown' || event.key === 'ArrowUp';
    way = event.key === 'ArrowUp' ? 'ArrowUp' : 'ArrowDown';   // any other key (a letter typed) starts from the top again
    if (moved && doc.querySelector('#ui__ac')) win.setTimeout(() => { if (litOut()) walk(event.key); }, 60);
  };
  const onRight = event => { if (event.button !== 2 || !found(event.target)) return; event.preventDefault(); event.stopImmediatePropagation(); };
  const onMenu = event => {
    const line = found(event.target); if (!line) return;
    event.preventDefault(); event.stopImmediatePropagation();
    offer({ x: event.clientX, y: event.clientY, from: line.row }, line.where, line.name);
    [...doc.querySelectorAll('.lk-menu')].pop()?.classList.add('lk-over');   // over Logseq's menu, which keeps the pointer to itself
  };
  base.style('hidden', '[data-lk-hidden] { display: none !important; } .lk-menu.lk-over { pointer-events: auto !important; z-index: var(--lk-z-top) !important; }');
  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) base.listen(doc, type, onRight, true);
  base.listen(doc, 'contextmenu', onMenu, true);
  base.listen(doc, 'keydown', onArrow, true);
  // The one watcher, at once (a hidden line must not show for a frame), and only when one of these menus came or changed.
  base.onStop(watch(pass, { at: MENUS.map(place => place.box).join(', ') }));
  base.onStop(() => { for (const el of doc.querySelectorAll('[data-lk-hidden]')) el.removeAttribute('data-lk-hidden'); });
  return { again: pass };
}
/* The list of properties Logseq opens to add or change one (P on a bullet, Add property in its menu) starts with the properties of
   the node's tags (beside/propmenu.js says why). Logseq's list stays alphabetical and keeps its own keys; above it stands a short list of
   ours, each line a press that chooses that line of Logseq's, the arrow keys going through ours and on into Logseq's. */
const PM_DIALOG = '.ls-property-dialog', PM_INPUT = 'input[placeholder*="property" i]', PM_ROW = '.menu-link-wrap';
const PM_CSS = `
.lk-pm { padding: 2px 4px 4px; border-bottom: 1px solid var(--lk-hair); margin-bottom: 4px; font-size: var(--lk-line-size); }
.lk-pm-head { padding: 2px 8px; font-size: var(--lk-small); color: var(--lk-off); user-select: none; }
.lk-pm-row { display: flex; align-items: center; gap: 8px; width: 100%; min-height: var(--lk-line-h); padding: 3px 8px 4px; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-text); font: inherit; text-align: left; cursor: pointer; }
.lk-pm-row.lit { background: var(--lk-lit); }
.lk-pm-row .lk-pm-tag { margin-left: auto; font-size: var(--lk-small); color: var(--lk-off); }
${PM_DIALOG}.lk-pm-has .ls-property-key { height: auto !important; }   /* Logseq fixes the list at 286 high and its scrolling list at 250: both grow, and the one scrolling list holds ours and Logseq's */
${PM_DIALOG}.lk-pm-has .item-results-wrap { max-height: min(440px, calc(var(--available-height, 520px) - 92px)) !important; }   /* as high as the room Logseq gives the box, less its line to type in: the box then never scrolls itself */
${PM_DIALOG}.lk-pm-on .menu-link.chosen, ${PM_DIALOG}.lk-pm-on .menu-link .chosen { background: transparent !important; }`;
function tagFirstProperties(base) {
  base.style('propmenu', PM_CSS);
    const doc = host();
    let st = null;   // the dialog on screen: { dialog, uuid, props: [{ title, tag }] | null, lit, box }
    const low = text => String(text || '').trim().toLowerCase();
    const rows = () => st ? [...st.dialog.querySelectorAll(PM_ROW)] : [];
    const input = () => st?.dialog.querySelector(PM_INPUT);
    const typed = () => low(input()?.value).split(/\s+/).filter(Boolean);
    // The lines of Logseq's list now on screen, by their words: what a line of ours chooses.
    const theirs = title => rows().find(row => low(row.innerText).endsWith(low(title)) && low(row.innerText).length <= low(title).length + 3);
    const shown = () => st?.props ? st.props.filter(one => { const words = typed(); return theirs(one.title) && words.every(word => low(one.title).includes(word)); }) : [];
    const draw = () => {
      if (!st?.props) return;
      // Ours stands first inside Logseq's own scrolling list, so the two scroll as one.
      const list = shown(), inside = rows()[0]?.parentElement;
      if (!list.length || !inside) { st.box?.remove(); st.box = null; st.dialog.classList.remove('lk-pm-on', 'lk-pm-has'); st.lit = -1; return; }
      if (!st.box || st.box.parentElement !== inside) { st.box?.remove(); st.box = doc.createElement('div'); st.box.className = 'lk-pm'; inside.insertBefore(st.box, inside.firstChild); delete st.box.dataset.key; }
      const key = JSON.stringify(list.map(one => one.title));
      if (st.box.dataset.key !== key) {
        st.box.dataset.key = key;
        st.box.innerHTML = `<div class="lk-pm-head">${G.esc(list[0].tag ? 'On ' + list[0].tag : 'On its tag')}</div>` + list.map((one, i) => `<button type="button" class="lk-pm-row" data-i="${i}" tabindex="-1"><span>${G.esc(one.title)}</span>${list.some(other => other.tag !== one.tag) ? `<span class="lk-pm-tag">${G.esc(one.tag)}</span>` : ''}</button>`).join('');
        st.lit = st.lit >= list.length ? 0 : st.lit;
      }
      st.dialog.classList.add('lk-pm-has'); st.dialog.classList.toggle('lk-pm-on', st.lit >= 0);
      [...st.box.querySelectorAll('.lk-pm-row')].forEach((row, i) => row.classList.toggle('lit', i === st.lit));
    };
    const choose = i => {
      const one = shown()[i], row = one && theirs(one.title);
      if (!row) return;
      const target = row.querySelector('a.menu-link') || row.firstElementChild || row;
      for (const type of ['mousedown', 'mouseup', 'click']) target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: doc.defaultView }));
    };
    const onFrame = () => {
      const dialog = doc.querySelector(PM_DIALOG);
      if (!dialog) { if (st) { st.box?.remove(); st = null; } return; }
      if (st && st.dialog !== dialog) { st.box?.remove(); st = null; }
      if (!st) {
        st = { dialog, uuid: '', props: null, lit: 0, box: null };
        const mine = st;
        (async () => {
          try {
            const uuid = await actingNode();
            mine.uuid = uuid;
            const props = uuid ? await G.read.tagProps(uuid) : [];
            if (st === mine) { mine.props = props; draw(); }
          } catch (error) { console.warn('Logseq Plugin: the properties of its tag could not be read', error); }
        })();
      } else draw();
    };
    base.onStop(watch(onFrame));
    base.onStop(() => { st?.box?.remove(); st?.dialog.classList.remove('lk-pm-on', 'lk-pm-has'); st = null; });
    // Typing narrows ours as it narrows Logseq's, and the first of ours is lit again.
    base.listen(doc, 'input', event => { if (st && event.target.closest?.(PM_DIALOG)) { st.lit = shown().length ? 0 : -1; draw(); } }, true);
    // The mouse lights a line only by moving: a list that opens under a resting mouse keeps its first line lit (the browser
    // tells of a mouse "over" what appears under it, and of a move to where it already is).
    let mouseAt = '';
    base.listen(doc, 'mousemove', event => {
      const now = `${event.clientX},${event.clientY}`, moved = mouseAt && now !== mouseAt; mouseAt = now;
      const row = moved && st && event.target.closest?.('.lk-pm-row'); if (row && st.lit !== Number(row.dataset.i)) { st.lit = Number(row.dataset.i); draw(); }
    });
    base.listen(doc, 'mousedown', event => { const row = st && event.target.closest?.('.lk-pm-row'); if (!row) return; event.preventDefault(); event.stopPropagation(); choose(Number(row.dataset.i)); }, true);
    base.listen(doc, 'keydown', event => {
      if (!st?.box?.isConnected || !event.target.closest?.(PM_DIALOG) || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const n = shown().length, mine = () => { event.preventDefault(); event.stopPropagation(); draw(); };
      if (event.key === 'ArrowDown' && st.lit >= 0) { st.lit = st.lit + 1 < n ? st.lit + 1 : -1; mine(); }   // past the last of ours: on into Logseq's list, at its first line
      else if (event.key === 'ArrowUp' && st.lit > 0) { st.lit -= 1; mine(); }
      else if (event.key === 'ArrowUp' && st.lit === 0) mine();
      else if (event.key === 'ArrowUp' && st.lit === -1 && rows().findIndex(row => row.querySelector('.chosen')) <= 0) { st.lit = n - 1; mine(); }   // up from Logseq's first line: onto our last
      else if (event.key === 'Enter' && st.lit >= 0) { const i = st.lit; mine(); choose(i); }
    }, true);
}
/* The button after a value in a bullet's line of properties, with the icon a page's row has for it (the owner, 30 November 2026:
   "why don't you use the icons used on a page with properties", and "there is also a calendar icon"): a + after a node, a
   calendar after a day or a time, a chevron after a choice. A press on a node or a day would go to its page, and the line has no
   room beside the value to press for changing it, as a page's rows have, so the button asks for the value's own editor. An
   address has a pencil. It is drawn as the line is, and goes with the plugin. */
const VALUE_BUTTONS = [['node', '.property-value-inner[data-type="node"]:not(.empty-value)', 'plus', 'Add or change'], ['day', '.property-value-inner:is([data-type="date"], [data-type="datetime"]):not(.empty-value)', 'calendar', 'Change the day'],
  ['choice', '.property-value-inner[data-type="default"]:has(.select-item):not(.empty-value)', 'chevron-down', 'Choose another'], ['address', '.property-value-inner[data-type="url"]:not(.empty-value)', 'pencil', 'Change the address']];
function valueButtons(base) {
  const doc = host(), win = doc.defaultView;
  const draw = () => {
    for (const pill of doc.querySelectorAll(`${PILLS_AREA} .bottom-property-pill`)) {
      if (pill.closest('.lk-editor')) continue;
      const mine = pill.querySelector(':scope > .lk-edit'), kind = VALUE_BUTTONS.find(one => pill.querySelector(`.bottom-property-content ${one[1]}`));
      if (!kind) { mine?.remove(); continue; }
      if (mine?.dataset.kind === kind[0]) continue;
      mine?.remove();
      const button = doc.createElement('button');
      button.type = 'button'; button.className = 'lk-edit'; button.dataset.kind = kind[0]; button.title = kind[3]; button.setAttribute('aria-label', kind[3]); button.tabIndex = -1;
      button.innerHTML = icon(kind[2], 14);
      pill.appendChild(button);
    }
  };
  base.onStop(watch(draw));
  base.listen(doc, ['pointerdown', 'mousedown'], event => { if (event.target.closest?.('.lk-edit')) { event.preventDefault(); event.stopPropagation(); } }, true);   // the bullet keeps the keys
  base.listen(doc, 'click', event => {
    const button = event.target.closest?.('.lk-edit');
    if (!button) return;
    event.preventDefault(); event.stopPropagation();
    // The press Logseq takes for the value's own area (not on its link): its editor opens.
    const area = button.closest('.bottom-property-pill')?.querySelector('.bottom-property-content .jtrigger');
    if (area) area.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, view: win }));
  }, true);
  base.onStop(() => { for (const el of doc.querySelectorAll('.lk-edit')) el.remove(); });
}
/* The bullets a key or a list acts on, read from the screen: the one being written (the text box in focus inside a bullet), else the
   ones selected. Logseq's getCurrentBlock and getSelectedBlocks go on answering with the bullet last written or selected on
   another page, long after (tried in Logseq 2.0.2, 29 November 2026: the same bullet after Escape and after going to another
   page), so a key pressed with nothing chosen would have acted on a bullet out of sight. */
function actingBlocks() {
  const doc = host(), active = doc.activeElement, editing = active?.tagName === 'TEXTAREA' ? active.closest('.ls-block[blockid]') : null;
  if (editing) return [editing.getAttribute('blockid')];
  return [...doc.querySelectorAll('.ls-block.selected[blockid]')].map(block => block.getAttribute('blockid'));
}
/* The node a list is acting on: the bullet being written, else the first selected, else the page on screen. */
async function actingNode() {
  const [first] = actingBlocks();
  if (first) return String(first);
  const page = await logseq.Editor.getCurrentPage().catch(() => null);
  return page?.uuid ? String(page.uuid) : '';
}
/* A line a plugin put in Logseq's bullet menu says what it will do now: as the menu opens, its words (named: the fixed name Logseq
   knows it by) become words(), for the bullet the menu opened on. The fixed name stays on the line (data-lk-name), so a line hidden
   by name stays hidden. */
function menuLineWords(base, named, words) {
  const relabel = () => {
    const doc = host();
    for (const row of doc.querySelectorAll('.ls-context-menu-content [role="menuitem"], .ui__context-menu-content [role="menuitem"]')) {
      const was = row.dataset.lkName || row.textContent.replace(/\s+/g, ' ').trim();
      if (was !== named) continue;
      row.dataset.lkName = named;
      const word = words(), walker = doc.createTreeWalker(row, 4);   // the text inside the line, wherever Logseq put it
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        const now = text.nodeValue.trim();
        if (now && now !== word && (now === named || now === word || /^(Hide|Show) /.test(now))) { text.nodeValue = text.nodeValue.replace(now, word); break; }
      }
    }
  };
  base.onStop(watch(relabel, { at: '.ls-context-menu-content, .ui__context-menu-content' }));
}
function menuItem(label, run, { page = true, was = '' } = {}) {
  OWN_LINES.add(label); if (was) WAS_NAMED.set(label, was);   // was: the name the line had before, by which someone may have hidden it
  logseq.Editor.registerBlockContextMenuItem(label, event => run({ uuid: event?.uuid }));
  if (page) logseq.App.registerPageMenuItem?.(label, event => run({ page: event?.page }));
}
const keep = settings => {
  const done = logseq.updateSettings(settings);
  try { Object.assign(logseq.settings, settings); } catch (error) { /* Logseq's own copy follows a moment later */ }   // what is read next is what was just kept
  return done;
};
// The clipboard refuses words while another app is in front (Chromium: "Document is not focused"), as after a long run left alone.
function front(ms) {
  const doc = host(), view = doc.defaultView;
  if (doc.hasFocus()) return Promise.resolve(true);
  return new Promise(done => {
    const end = got => { clearTimeout(timer); view.removeEventListener('focus', back); done(got); };
    const back = () => end(true), timer = setTimeout(() => end(false), ms);
    view.addEventListener('focus', back);
  });
}
async function copy(text) {
  try { await host().defaultView.navigator.clipboard.writeText(text); return true; } catch (error) { console.warn('Logseq Plugin: the clipboard could not be reached', error); return false; }
}
/* An export out of a graph and into one, by the two calls Logseq's documentation leaves out (export_edn and import_edn; tried
   in Logseq 2.0.2, 3 December 2026).
   ednOut(options): the export, in Transit. Logseq hands back an object of its own making rather than plain data; the export
   stands in it as one string, found by how it opens.
   ednIn(transit): Logseq checks the whole graph as it would stand after, and writes all of it or nothing; a refusal is thrown
   in Logseq's own words ("The Imported EDN has 2 validation error(s)"). One Undo takes the whole of it back.
   workerLog(): what Logseq's desktop app wrote today into the log it keeps in the open graph's folder
   (db-worker-node-YYYYMMDD.log): after a refused import, the things it called invalid. '' where there is none to read.
   copyFile(from, to): a file copied by Logseq's own bridge, never over one that is there; answers 'copied', 'there' (a file
   of that name stands already) or 'missing' (no file to copy). */
async function ednOut(options) {
  /* Asked of Logseq's own window, not through the plugin API's proxy: a call through the proxy is given up after ten seconds
     (libs, LSPlugin.caller.ts), while a whole graph may take longer, and an import given up on would still be written. The
     options are made an object of Logseq's own window, which is the only kind its code reads. */
  const view = host().defaultView, got = await view.logseq.api.export_edn(view.JSON.parse(JSON.stringify(options)));
  let found = '';
  const look = (value, depth) => { if (found || depth > 4) return; if (typeof value === 'string') { if (value.startsWith('["^ "')) found = value; } else if (value && typeof value === 'object') for (const key of Object.keys(value)) look(value[key], depth + 1); };
  look(got, 0);
  if (!found) throw new Error('Logseq handed back no export');
  return found;
}
const ednIn = transit => host().defaultView.logseq.api.import_edn(String(transit));
const served = path => 'assets://' + String(path).split('/').map(encodeURIComponent).join('/');
async function workerLog() {
  let folder = '';
  try { folder = String((await logseq.App.getCurrentGraph())?.path || ''); } catch (error) { return ''; }
  if (!folder.startsWith('/')) return '';
  const now = new Date(), two = n => String(n).padStart(2, '0');
  try { const got = await fetch(served(`${folder.replace(/\/$/, '')}/db-worker-node-${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}.log`)); return got.ok ? await got.text() : ''; } catch (error) { return ''; }
}
/* A graph Logseq calls invalid, mended by Logseq itself. Its plugin API has no call that takes a mark off a bullet which is not
   one of its properties, so two things of Logseq's own are asked for (tried in Logseq 2.0.2, 3 December 2026):
   graphBackup(): the backup Logseq's desktop app makes of the open graph (its db-export, forced), into the graph's own backup
   folder; answers the file's path, '' where none was made.
   graphRepair(): the function behind Logseq's "(Dev) Validate current graph" (frontend.handler.common.developer), which
   mends what it can and says what it found in a notice of its own. ground/imports.js looks first that it has nothing else
   to do in the graph than what is asked of it. Logseq's Undo does not take it back: the backup is the way back. */
async function graphBackup() {
  const apis = host().defaultView.apis, url = String((await logseq.App.getCurrentGraph())?.url || '');
  if (!apis?.doAction || !url) return '';
  const got = await apis.doAction(['db-export', url, true]);
  try { const said = typeof got === 'string' ? G.edn.fromTransit(got) : null; return said?.get?.(G.edn.K('created?')) === true ? String(said.get(G.edn.K('path')) || '') : ''; } catch (error) { return ''; }
}
async function graphRepair() {
  const run = host().defaultView.frontend?.handler?.common?.developer?.validate_db;
  if (typeof run !== 'function') throw Object.assign(new Error('this Logseq lends no repair'), { plain: true });
  await run();
}
async function copyFile(from, to) {
  const apis = host().defaultView.apis;
  if (!apis?.doAction) throw new Error('this Logseq lends plugins no way to copy a file');
  const there = async path => { try { return !!await apis.doAction(['stat', path]); } catch (error) { return false; } };
  if (!String(from).startsWith('/') || !String(to).startsWith('/') || !(await there(from))) return 'missing';
  if (await there(to)) return 'there';
  await apis.doAction(['copyFile', null, from, to]);
  return 'copied';
}
/* In Logseq's desktop window a download from a plugin goes nowhere (seen 29 October 2026), so a file is written through the
   bridge Logseq's own exports use: its folder window, then writeFile, then the file shown in the Finder. */
async function save(name, text, folder = '') {
  const apis = host().defaultView.apis;
  if (!apis?.doAction) throw new Error('this Logseq lends plugins no way to save a file');
  const picked = await apis.doAction(['showOpenDialog', { title: `Save ${name}`, message: `Choose the folder for ${name}`, buttonLabel: 'Save here', properties: ['openDirectory', 'createDirectory'], ...(folder ? { defaultPath: folder } : {}) }]);
  const dir = picked && !picked.canceled && picked.filePaths?.[0];
  if (!dir) return null;
  const at = one => `${String(dir).replace(/\/$/, '')}/${one}`;
  const free = await G.export.freeName(name, async one => { try { return !!await apis.doAction(['stat', at(one)]); } catch (error) { return false; } });
  await apis.doAction(['writeFile', null, at(free), text]);
  try { apis.doAction(['openFileInFolder', at(free)]); } catch (error) { /* the file is saved all the same */ }
  return { path: at(free), folder: String(dir) };
}
const settled = (doc, ms = 4000) => new Promise(resolve => {
  const loading = [...doc.images].filter(image => !image.complete);
  let left = loading.length;
  if (!left) return resolve();
  const one = () => { if (--left <= 0) resolve(); };
  for (const image of loading) { image.addEventListener('load', one); image.addEventListener('error', one); }
  setTimeout(resolve, ms);
});
// The page stands in a frame of Logseq's own page, off the screen: the plugin's own frame is hidden and prints nothing.
function print(html) {
  return new Promise((resolve, reject) => {
    const doc = host(), frame = doc.createElement('iframe');
    frame.className = 'lk-print'; frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;height:1000px;border:0;';
    doc.body.appendChild(frame);
    const page = frame.contentDocument;
    page.open(); page.write(html); page.close();
    settled(page).then(() => setTimeout(() => {
      let failed = null;
      try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (error) { failed = error; }   // answers when the print window closes
      setTimeout(() => { frame.remove(); if (failed) reject(failed); else resolve(); }, 500);
    }, 150));
  });
}
/* Logseq serves a graph's files on its assets:// address. Each picture is read once into the page itself, so the preview and
   the printed page both carry it. A file that cannot be read keeps its address. */
const read = new Map();
async function pictures(files) {
  let folder = '';
  try { folder = String((await logseq.App.getCurrentGraph())?.path || ''); } catch (error) { folder = ''; }
  const at = file => folder ? `assets://${encodeURI(folder.replace(/\/$/, ''))}/${file}` : file, out = new Map();
  await Promise.all([...new Set(files)].map(async file => {
    const address = at(file);
    if (!read.has(address)) {
      try {
        const blob = await (await fetch(address)).blob();
        read.set(address, await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(blob); }));
      } catch (error) { console.warn('Logseq Plugin: a picture could not be read', file, String(error?.message || error)); }
    }
    out.set(file, read.get(address) || address);
  }));
  return file => out.get(file) || at(file);
}
// Logseq draws a query as a table: its columns, and the rows' order, are read from the screen when it is drawn there.
function queryShown(uuid) {
  const block = host().querySelector(`.ls-block[blockid="${uuid}"]`), table = block?.querySelector('.ls-table');
  if (!table) return null;
  const columns = [...table.querySelectorAll('.ls-table-header .ls-table-header-cell [title]')].map(cell => cell.getAttribute('title')).filter(Boolean);
  const ids = [...new Set([...table.querySelectorAll('[blockid]')].map(row => row.getAttribute('blockid').toLowerCase()))], count = Number(block.querySelector('.ls-view-head')?.textContent.match(/\((\d+)\)/)?.[1]);
  return { columns: columns.length ? columns : null, order: ids.length && ids.length === count ? ids : null };   // only when every row is drawn
}
// Logseq's header moves the window when pressed: a real press there never reaches the page, whatever is drawn over it.
function dragBand() {
  const doc = host();
  let bottom = 0;
  for (const el of doc.querySelectorAll('.drag-region, #head')) if (doc.defaultView.getComputedStyle(el).webkitAppRegion === 'drag') { const box = el.getBoundingClientRect(); if (box.top < 100 && box.width > 300) bottom = Math.max(bottom, box.bottom); }
  return Math.round(bottom) || 48;
}
/* Logseq's graphs. Its plugin API opens none, so the line of Logseq's own list of graphs (the one under the graph's name at the
   top of the left sidebar) is pressed for the person, with that list unseen while it is open. A bullet being written is closed
   first, so its words are saved in the graph they were typed in. */
const graphs = {
  list() {
    let all = [];
    try { all = host().defaultView.logseq.api.get_state_from_store(['me', 'repos']) || []; } catch (error) { all = []; }
    return (Array.isArray(all) ? [...all] : []).filter(one => one?.url && one.root).map(one => String(one.url));
  },
  async current() { try { return String((await logseq.App.getCurrentGraph())?.url || ''); } catch (error) { return ''; } },
  async open(url) {
    const doc = host(), view = doc.defaultView, wait = ms => new Promise(resolve => view.setTimeout(resolve, ms));
    const item = () => doc.querySelector(`.repos-list [role="menuitem"][title="${view.CSS.escape(url)}"]`);
    // Long enough for what is written on leaving a bullet (write/sure.js) to land before the graph is gone.
    if (writing()) { await logseq.Editor.exitEditingMode(); await wait(900); }
    const unseen = doc.createElement('style'); unseen.textContent = '.repos-list { opacity: 0 !important; animation: none !important; }'; doc.head.appendChild(unseen);
    try {
      const opener = doc.querySelector('.cp__graphs-selector a');
      if (!item() && opener) { opener.click(); for (let i = 0; i < 40 && !item(); i++) await wait(25); }
      const line = item();
      if (line) line.click();
      else doc.querySelector('.repos-list')?.dispatchEvent(new view.KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
      for (let i = 0; i < 40 && doc.querySelector('.repos-list'); i++) await wait(25);
      return !!line;
    } finally { unseen.remove(); }
  },
};
function graphChanged(fn) {
  graphEar();
  heardGraph.add(fn);
  return () => { heardGraph.delete(fn); };
}

// One of Logseq's own icons, drawn as Logseq draws it (its tablerIcons hand back a React element), else from the icon font it loads.
const pascal = id => String(id).replace(/(^|[-_ ])(\w)/g, (m, s, c) => c.toUpperCase());
function markup(el) {
  if (el == null || el === false) return '';
  if (Array.isArray(el)) return el.map(markup).join('');
  if (typeof el !== 'object') return G.esc(String(el));
  if (typeof el.type === 'function') return markup(el.type(el.props || {}));
  const { children, ...props } = el.props || {};
  const attrs = Object.entries(props).filter(([, v]) => v != null && v !== false && typeof v !== 'function' && typeof v !== 'object')
    .map(([k, v]) => ` ${k === 'className' ? 'class' : /^(viewBox|xmlns)$/.test(k) ? k : k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${G.esc(String(v))}"`).join('');
  return `<${el.type}${attrs}>${markup(children)}</${el.type}>`;
}
function icon(id, size = 18) {
  const drawn = host().defaultView?.tablerIcons?.['Icon' + pascal(id)];
  if (drawn) { try { return markup(drawn({ size })); } catch (error) { /* the font below */ } }
  return `<i class="ti ti-${G.esc(String(id).replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([a-zA-Z])([0-9])/g, '$1-$2').toLowerCase())}" aria-hidden="true"></i>`;
}
// A status's icon in Logseq's own colour for it (its class for the icon carries the colour; an icon's own colour wins).
function statusIcon(found) {
  if (!found?.id) return '';
  const drawn = found.type === 'emoji' ? `<em-emoji id="${G.esc(found.id)}" size="1em"></em-emoji>` : icon(found.id);
  return `<span class="lk-status-icon ls-icon-${G.esc(found.id)}"${found.color ? ` style="color: ${G.esc(found.color)}"` : ''}>${drawn}</span>`;
}

// Logseq's folded bullets: the words of each (its own, not a child's), where a note after them stands. Logseq marks a bullet
// folded (data-collapsed) only when it has bullets under it; one folded with none (any property makes a bullet foldable) has only
// its closed dot to say so.
const CLOSED_LONE = '.ls-block[blockid][haschild="false"]:has(> .block-main-container > .block-control-wrap .bullet-container.bullet-closed)';
function foldedSpots() {
  const own = (block, selector) => [...block.querySelectorAll(selector)].find(el => el.closest('.ls-block[blockid]') === block);
  return [...host().querySelectorAll(`.ls-block[blockid][data-collapsed="true"], ${CLOSED_LONE}`)].map(block => {
    const words = own(block, '.block-title-wrap'), file = !words && own(block, '.block-head-wrap a.asset-ref');
    if (!words && !file) return null;
    return { uuid: block.getAttribute('blockid').toLowerCase(), at: own(block, '.lk-held-note'), put: el => words ? words.append(el) : file.after(el), bare: on => block.toggleAttribute('data-lk-bare', !!on) };
  }).filter(Boolean);
}
/* A $ typed in a bullet stays one $. Logseq 2.0.2 puts $$ for a $ typed with nothing selected, always, with no setting for it
   (read in its own code, frontend/handler/editor.cljs, keydown-not-matched-handler: (= "$" key) inserts "$$"), so an amount
   typed as $97.10 opened maths to the line's end (the owner, 2 December 2026). The $ is put in as typed, through the editor's
   own insert, so Logseq hears it as typing and its Undo takes it back; with words selected Logseq's own wrapping stays. */
// How far Logseq's main view is scrolled, read (top left out) or set: a page of the plugin's drawn again where it stood.
function scrolled(top) { const box = host().querySelector('#main-content-container'); if (!box) return 0; if (top != null) box.scrollTop = top; return box.scrollTop; }
/* A press on the empty value of a property that takes a node, in a bullet's own rows of properties. Logseq's list for it
   ("Set <property>") finds nothing once a letter is typed, a name it lists included (seen in 2.0.3, the plugin off as well; the
   owner, 5 December 2026: "search to fill property does not work"), so the press is given to fn(uuid, name, at) in its place:
   uuid the bullet's, name the property's as written, at the place pressed. fn answers false to leave the press to Logseq. */
function emptyValue(base, fn) {
  const found = event => {
    const empty = event.target?.closest?.('.jtrigger')?.querySelector?.('.empty-text-btn') && event.target.closest('.jtrigger');
    if (!empty || empty.classList.contains('property-k')) return null;
    let row = empty.parentElement, key = null;
    for (let i = 0; i < 5 && row && !row.classList.contains('ls-block'); i++, row = row.parentElement) { const keys = row.querySelectorAll('a.property-k'); if (keys.length === 1) { key = keys[0]; break; } if (keys.length > 1) break; }
    const uuid = empty.closest('.ls-block[blockid]')?.getAttribute('blockid');
    return key && uuid ? { uuid, name: key.textContent.trim(), at: empty } : null;
  };
  let mine = null;   // the press being taken, from its first event to its click
  const on = event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.type !== 'click') { const hit = found(event); mine = hit && fn(hit.uuid, hit.name, hit.at, true) !== false ? hit : null; }
    if (!mine) return;
    event.preventDefault(); event.stopPropagation();
    if (event.type === 'click') { const hit = mine; mine = null; fn(hit.uuid, hit.name, hit.at, false); }
  };
  for (const type of ['pointerdown', 'mousedown', 'click']) base.listen(host(), type, on, true);
}
/* Whether this copy of the plugin has been let go (loaded again, or switched off): a listener it left on Logseq's page, for a
   box that was open at that moment, takes itself off at its next call and does nothing more. */
const gone = () => !window.parent;
// Use the physical letter on Mac even when Option produces a symbol or a dead key.
function linkShortcut(event) {
  const { code, metaKey, ctrlKey, altKey, shiftKey } = event;
  const key = /^(Key[A-Z]|Digit[0-9])$/.test(code) ? code.slice(-1) : code;
  if (!/^F([1-9]|1[0-9]|2[0-4])$/.test(key) &&
      (!(metaKey || ctrlKey || altKey) || !/^([A-Z0-9]|Space|BracketLeft|BracketRight|Slash|Backslash|Comma|Period|Minus|Equal|Backquote|Quote|Semicolon)$/.test(key))) return '';
  return [metaKey && 'Cmd', ctrlKey && 'Ctrl', altKey && 'Option', shiftKey && 'Shift', key].filter(Boolean).join('+');
}
function hyperLink(base) {
  const MOD = /^(Meta|Control|Alt|AltGraph|Shift|OS|Hyper|Super|CapsLock)$/;
  const editor = () => {
    const box = host().activeElement;
    return box?.tagName === 'TEXTAREA' && /^edit-block/.test(box.id || '') ? box : null;
  };
  const binding = () => String(G.setting('linkShortcut') || '').replace(/\s/g, '').toLowerCase();
  function open(box) {
    const win = () => host().defaultView;
    for (const key of ['[', '[']) {   // typed as two keys, so Logseq pairs them and opens its list
      const down = new (win().KeyboardEvent)('keydown', { key, code: 'BracketLeft', bubbles: true, cancelable: true });
      if (box.dispatchEvent(down)) host().execCommand('insertText', false, key);
      box.dispatchEvent(new (win().KeyboardEvent)('keyup', { key, code: 'BracketLeft', bubbles: true }));
    }
  }
  let armed = null;
  base.listen(host(), 'keydown', event => {
    const box = editor();
    if (!box || event.isComposing || event.defaultPrevented) { armed = null; return; }
    const shortcut = binding();
    if (shortcut === 'hyper') {
      if (!MOD.test(event.key)) armed = null;
      else if (!armed && event.metaKey && event.ctrlKey && event.altKey && event.shiftKey) armed = { box, at: Date.now() };
      return;
    }
    armed = null;
    if (!shortcut || linkShortcut(event).toLowerCase() !== shortcut) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (!event.repeat) open(box);
  }, true);
  base.listen(host(), 'keyup', event => {
    if (!armed || !MOD.test(event.key)) return;
    const { box, at } = armed; armed = null;
    if (!event.isComposing && Date.now() - at <= 1500 && box === editor() && binding() === 'hyper') open(box);
  }, true);
}
function singleDollar(base) {
  return base.listen(host(), 'keydown', event => {
    if (event.key !== '$' || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
    const box = event.target;
    if (!box || box.tagName !== 'TEXTAREA' || !/^edit-block/.test(box.id || '') || box.selectionStart !== box.selectionEnd) return;
    event.preventDefault(); event.stopImmediatePropagation();
    host().execCommand('insertText', false, '$');
  }, true);
}
// Bullets on screen by their uuids, wherever shown and not being written in: each { uuid, at, put(el) }; at, what the plugin
// put after its words before (.lk-pending); put(el) places el right after its words.
/* Where a bullet's own line stands on screen, for something put beside it (Auto-fill's menu): the words being written, else
   its line (the selected one first, where the bullet shows in more than one place); null where it is not on screen. */
function bulletBox(uuid) {
  const doc = host(), win = doc.defaultView, id = String(uuid || '').toLowerCase(), active = doc.activeElement;
  const writing = active?.tagName === 'TEXTAREA' ? active.closest('.ls-block[blockid]') : null;
  const blocks = writing?.getAttribute('blockid').toLowerCase() === id ? [writing]
    : [...doc.querySelectorAll('.ls-block[blockid]')].filter(block => block.getAttribute('blockid').toLowerCase() === id).sort((a, b) => b.classList.contains('selected') - a.classList.contains('selected'));
  for (const block of blocks) {
    const line = block === writing ? active : [...block.querySelectorAll('.block-content-wrapper')].find(el => el.closest('.ls-block[blockid]') === block) || block.querySelector(':scope > .block-main-container');
    const box = line?.getBoundingClientRect();
    if (box?.height && box.bottom > 0 && box.top < win.innerHeight) return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
  }
  return null;
}
function bulletSpots(uuids) {
  const want = new Set([...uuids].map(u => String(u).toLowerCase()));
  if (!want.size) return [];
  const own = (block, selector) => [...block.querySelectorAll(selector)].find(el => el.closest('.ls-block[blockid]') === block);
  return [...host().querySelectorAll('.ls-block[blockid]')].filter(block => want.has(block.getAttribute('blockid').toLowerCase())).map(block => {
    const words = own(block, '.block-title-wrap');
    if (!words) return null;
    /* values: the bullet's properties that are drawn with a value, each by its name and its element (a value just filled gets
       its way back after it; left, for one drawn as a row: where its words end); marks: those ways back standing now; under(el): el set on a line of its own under the properties,
       or after the words where the bullet shows no property (true where it went under them). */
    const mine = el => el.closest('.ls-block[blockid]') === block, holder = own(block, '.positioned-properties.block-below');
    const values = [...block.querySelectorAll('.positioned-properties.block-below .bottom-property-pill')].filter(el => mine(el) && !el.querySelector('.empty-value') && el.getClientRects().length).map(el => ({ name: (el.querySelector('.property-k')?.textContent || '').trim(), el }));
    /* A property of words stands as a row under the line: its value is drawn there, so the way back goes after its words
       (left: where they end, from the row's edge), not on a line of the plugin's own beside the row. */
    for (const row of block.querySelectorAll(`:scope > .ls-block-content-indent > .ls-block-properties .property-pair.property-panel-row:not(${NO_VALUE})`)) {
      if (!mine(row) || !row.getClientRects().length) continue;
      const name = (row.querySelector('.property-k')?.textContent || '').trim(), inner = row.querySelector('.property-value-inner');
      if (!name || !inner || values.some(one => one.name === name)) continue;
      const walk = inner.ownerDocument.createTreeWalker(inner, 4), range = inner.ownerDocument.createRange(); let end = 0;
      for (let node = walk.nextNode(); node; node = walk.nextNode()) { if (!node.textContent.trim()) continue; range.selectNodeContents(node); end = Math.max(end, range.getBoundingClientRect().right); }
      values.push({ name, el: row, left: end ? Math.round(end - row.getBoundingClientRect().left) : null });
    }
    return { uuid: block.getAttribute('blockid').toLowerCase(), at: own(block, '.lk-pending'), note: own(block, '.lk-filled'), put: el => words.append(el), values,
      marks: [...block.querySelectorAll('.bottom-property-pill > .lk-fill-undo, .property-pair > .lk-fill-undo')].filter(mine), under: el => {
        (holder || words).append(el);
        /* Under the properties it is one more line of them: at the pitch of the line's own, not lower by the line's foot and
           the holder's gap (measured, so it holds with the calm look on or off), and the foot comes after it instead. */
        const line = holder?.querySelector('.bottom-properties-pills-strip'), row = line?.closest('.bottom-properties-row');
        if (line?.getClientRects().length && row) {
          const strip = line.getBoundingClientRect(), box = row.getBoundingClientRect(), top = el.getBoundingClientRect().top, up = Math.round(top - strip.bottom), foot = Math.max(0, Math.round(box.bottom - strip.bottom));
          if (up > 0 && up < 24) { el.style.margin = `${-up}px 0 ${foot}px`; el.style.setProperty('--lk-foot-end', `${strip.height < 1 ? -Math.round(box.height + (top - box.bottom) - up) : foot}px`); }   // --lk-foot-end: its foot once it has closed, so the bullet ends where it will stand without it (no line of properties: no height at all)
        }
        return !!holder;
      } };
  }).filter(Boolean);
}
// The bullets marked bare that are no longer folded (all of them, when the plugin stops) lose the mark.
function unbare(all) {
  for (const block of host().querySelectorAll('.ls-block[data-lk-bare]')) if (all || !block.matches(CLOSED_LONE)) block.removeAttribute('data-lk-bare');
}
/* A folded bullet that holds nothing to show (marked data-lk-bare by beside/folded.js) is drawn as one not folded: no ring round
   its dot, no arrow, since unfolding it would show nothing (the owner's review, 29 November 2026). */
const FOLDED = `.ls-block:not([data-collapsed="true"]) > .block-main-container .lk-held-note { display: none; }
.ls-block[data-lk-bare][haschild="false"] > .block-main-container > .block-control-wrap .bullet-container.bullet-closed { background-color: transparent !important; }
.ls-block[data-lk-bare][haschild="false"]:has(> .block-main-container > .block-control-wrap .bullet-closed) > .block-main-container > .block-control-wrap > .block-control { visibility: hidden !important; pointer-events: none !important; }
.block-head-wrap > a.asset-ref + .lk-held-note { margin-right: auto; align-self: center; flex: none; }`;
/* An address opened as the Mac opens it, through Logseq's own call. An app's address (message://) Logseq's call may refuse: the
   window's own open takes that one. Never a file's (file:, assets:): the window's own open would show the file inside Logseq's
   window, so a refused file is said instead. Never a script's or data's address, whatever Logseq would do with it. */
const openUrl = url => {
  const at = String(url || '').trim(), scheme = (at.match(/^([a-z][a-z0-9+.-]*):/i)?.[1] || '').toLowerCase();
  if (!scheme || ['javascript', 'data', 'vbscript', 'blob'].includes(scheme)) { G.say('That address was not opened: it is not one a browser or an app opens.', 'warning'); return Promise.resolve(false); }
  return Promise.resolve(logseq.App.openExternalLink(at)).then(() => true, error => {
    if (scheme === 'file' || scheme === 'assets') { console.warn('Logseq Plugin: Logseq did not open a file', error); G.say('The file was not opened: Logseq refused it. Open it from Finder.', 'warning'); return false; }
    host().defaultView.open(at); return true;
  });
};
/* A web address held by a plain-text property stands in Logseq as bare text, cut off at the edge (the owner, 27 November
   2026). Its row says it very short in the look of every web link, and Cmd-click opens it (Ctrl away from the Mac); a plain
   press stays Logseq's. Nothing of Logseq's words is changed: the element is marked, and the stylesheet draws the short form
   in their place. */
const STRING = ':is(.property-pair, .bottom-property-pill) .property-value-inner[data-type="string"] > .ls-string';
/* Logseq's "Show hidden properties" / "Collapse hidden properties" button, found by its words (its classes differ between
   Logseq's pages), marked so the stylesheet draws the plugin's mark for it in place of the words: "hidden" while the hidden
   properties are hidden (a folded bullet), "shown" once they are (a plain bullet). The words stay in the page, unseen. */
const HIDDEN_TOGGLE = /^(Show|Collapse) hidden properties$/;
const TOGGLE_LABEL = 'button[aria-label$="hidden properties"]';
function hiddenToggles(base) {
  const doc = host();
  let keptSize = '';   // the property names' size last read beside a mark, for a mark that has none beside it
  /* Logseq's "Toggle display hidden properties" (p a) shows every property of the selected bullet as rows, the empty and the
     hidden ones too; pressed with no bullet selected, those of every bullet. Which bullets, read from Logseq's own state and
     noted for the stylesheet (CALM.pills): data-lk-all on each such bullet, data-lk-all-props on the body for all of them. */
  const everyProperty = () => {
    const kept = state('ui/show-empty-and-hidden-properties?'), on = !!kept?.['show?'], every = on && kept.mode === 'global';
    const ids = new Set(on && kept.mode === 'block' ? [].concat(kept.ids || []).map(id => String(id).toLowerCase()) : []);
    if (doc.body.hasAttribute('data-lk-all-props') !== every) doc.body.toggleAttribute('data-lk-all-props', every);
    for (const block of doc.querySelectorAll('.ls-block[data-lk-all]')) if (!ids.has((block.getAttribute('blockid') || '').toLowerCase())) block.removeAttribute('data-lk-all');
    for (const id of ids) for (const block of doc.querySelectorAll(`.ls-block[blockid="${id.replace(/[^\w-]/g, '')}"]:not([data-lk-all])`)) block.setAttribute('data-lk-all', '');
  };
  const mark = () => {
    everyProperty();
    for (const area of doc.querySelectorAll('.ls-properties-area, .bottom-properties-row, .bottom-properties-pills-strip, .bottom-property-content, .bottom-property-pill, .page-properties, .block-properties, .ls-sidebar-page-properties')) {
      /* Most areas hold no such button, and this pass runs on every change to the page: an area is read through only when its
         words, or a button's label in it, say so (measured 4 December 2026: it was the plugin's largest cost while typing). */
      if (!(area.textContent || '').includes('hidden properties') && !area.matches(TOGGLE_LABEL) && !area.querySelector(TOGGLE_LABEL)) continue;
      for (const el of [area, ...area.querySelectorAll('button, a, span, div')]) {   // the area itself may be the button (a bullet's capsule)
        const said = (el.textContent || '').trim() || (el.matches('button') ? el.getAttribute('aria-label') || '' : '');   // the small button beside Add property has no words, only its label
        if (!HIDDEN_TOGGLE.test(said) || [...el.children].some(child => HIDDEN_TOGGLE.test((child.textContent || '').trim()))) continue;   // the deepest element that holds the words
        const to = el.closest('button') || el, state = /^Show/.test(said) ? 'hidden' : 'shown';
        if (to.dataset.lkHiddenToggle !== state) to.dataset.lkHiddenToggle = state;
        // the mark stands as large as the property names round it (the owner, 2 December 2026)
        const name = k => !k.closest('[data-lk-hidden-toggle]') && !HIDDEN_TOGGLE.test((k.textContent || '').trim()) && (k.textContent || '').trim();
        const near = [...area.querySelectorAll('.property-k')].find(name) || [...area.querySelectorAll('.property-key-inner')].find(name);   // a name's own words first: its row may be larger
        const size = near ? getComputedStyle(near).fontSize : '';
        if (size && to.style.getPropertyValue('--lk-toggle-size') !== size) to.style.setProperty('--lk-toggle-size', size);
        // and as tall as a property's row, so the lines keep one spacing (the owner, 2 December 2026)
        // a name's own line (its key), not its row: in a narrow place the value stands under the name, and the row is two lines tall
        const row = near?.closest('.bottom-property-pill, .property-key-panel') || near?.closest('.property-pair'), tall = row && !row.contains(to) ? Math.round(row.getBoundingClientRect().height) + 'px' : '';
        if (tall && tall !== '0px' && to.style.getPropertyValue('--lk-toggle-row') !== tall) to.style.setProperty('--lk-toggle-row', tall);
        /* First on its line under a bullet (no property before it on that line: a task, its properties hidden or shown), the mark
           keeps one place whether the properties are hidden or shown (the owner, 3 December 2026: "it jumps"): a line's height,
           the size it had beside the names, and no room of the box's own above it. Its bullets start one line on while all is
           hidden. Beside other properties (a line of pills) it keeps the spacing above. */
        const blk = to.closest('.ls-block'), mine = blk && !to.closest('.ls-page-title') ? [...blk.querySelectorAll(':scope > .block-main-container :is(.bottom-property-pill, .property-pair), :scope > .ls-block-content-indent :is(.bottom-property-pill, .property-pair)')].filter(one => !one.contains(to)) : null;
        const at = to.getBoundingClientRect(), alone = mine && at.height > 0 && !mine.some(one => { const r = one.getBoundingClientRect(); return r.height > 0 && r.left < at.left && r.bottom > at.top + 2 && r.top < at.bottom - 2; });   // nothing before it on its line: the empty properties it brings come after it, and it leads them as it leads the line alone (0.42.4)
        const box = to.closest('.ls-properties-area, .block-properties, .bottom-properties-row, .positioned-properties.block-below');
        if (size) keptSize = size;
        if (alone) {
          const words = blk.querySelector(':scope > .block-main-container :is(.block-content, .block-title-wrap)'), lead = words ? getComputedStyle(words).lineHeight : '';
          const line = /px$/.test(lead) ? Math.round(parseFloat(lead)) + 'px' : '';
          if (line && to.style.getPropertyValue('--lk-toggle-row') !== line) to.style.setProperty('--lk-toggle-row', line);
          const sized = size || keptSize;
          if (sized && to.style.getPropertyValue('--lk-toggle-size') !== sized) to.style.setProperty('--lk-toggle-size', sized);
          if (box && box.dataset.lkToggleLead !== '1') box.dataset.lkToggleLead = '1';
          if (box) { const only = near ? '' : '1'; if ((box.dataset.lkToggleOnly || '') !== only) { if (only) box.dataset.lkToggleOnly = only; else delete box.dataset.lkToggleOnly; } }
        } else if (box) { delete box.dataset.lkToggleLead; delete box.dataset.lkToggleOnly; }
      }
    }
  };
  const off = watch(mark, { words: true });
  const view = doc.defaultView;
  const letGo = event => { const to = event.target.closest?.('[data-lk-hidden-toggle]'); if (to && event.detail > 0) view.setTimeout(() => { if (doc.activeElement && to.contains(doc.activeElement)) doc.activeElement.blur(); else if (doc.activeElement === to) to.blur(); }, 0); };
  base.listen(doc, 'click', letGo, true);
  /* p a shows the change in one frame (calm review in action, 5 December 2026). Logseq draws it in two steps a few frames
     apart: first the rows emptied (or only the empty ones), the bullet a line shorter and the bullets under it up, then the new
     rows and the bullets back down. From Logseq's first change to a bullet the keys were meant for (the selected ones, or
     every one), its properties stay out of sight at the height it had; once nothing has changed in it for 40 ms (at most half
     a second) they show, as they now stand, at once. Nothing is held if Logseq changes nothing. */
  let p = 0, armed = null;
  const STEADY = 'data-lk-steady', typing = () => !!doc.activeElement?.matches('textarea, input, [contenteditable="true"]');
  const free = () => { if (!armed) return; armed.stop?.(); view.clearTimeout(armed.timer); for (const [block] of armed.tall) if (block.hasAttribute(STEADY)) { block.removeAttribute(STEADY); block.style.removeProperty('min-height'); } armed = null; };
  /* Between its two steps Logseq leaves a bullet with no rows at all, and the second step can come later than 40 ms after the
     first (about 65 in the test Logseq, 7 December 2026): let go in between, the bullet stood a line short for a frame, the
     bullets under it up and back (84, 60, 84), which is what the holding is there to spare. A held bullet that has a line of
     properties and no rows is not done: it is waited for a little longer, still within the half second. */
  const ROWS_AREA = ':scope > .ls-block-content-indent > .ls-block-properties', LINE = ':scope > .block-main-container .positioned-properties.block-below';
  const whole = () => [...armed.tall.keys()].every(block => !block.hasAttribute(STEADY) || !block.isConnected || !block.querySelector(LINE) || !!block.querySelector(ROWS_AREA));
  const quiet = () => { view.clearTimeout(armed.timer); armed.timer = view.setTimeout(free, Date.now() > armed.until ? 0 : whole() ? 40 : 160); };
  const heardToggle = changes => {
    if (!armed) return;
    let hit = false;
    for (const change of changes) { const block = change.target.nodeType === 1 && change.target.closest?.('.ls-block[blockid]'); const at = block && armed.tall.get(block); if (at == null) continue; hit = true; if (!block.hasAttribute(STEADY)) { block.style.setProperty('min-height', at + 'px'); block.setAttribute(STEADY, ''); } }
    if (hit) quiet();
  };
  const keyed = event => {
    if (event.key === 'a' && p && Date.now() - p < 1000 && !typing() && !event.metaKey && !event.ctrlKey && !event.altKey) {
      free();
      const ids = actingBlocks(), blocks = ids.length ? ids.flatMap(id => [...doc.querySelectorAll(`.ls-block[blockid="${id}"]`)]) : [...doc.querySelectorAll('#main-content-container .ls-block[blockid], #right-sidebar .ls-block[blockid]')];
      const tall = new Map(blocks.map(block => [block, Math.round(block.getBoundingClientRect().height)]));
      armed = { tall, until: Date.now() + 500, stop: watch(heardToggle, { changes: true }) };
      armed.timer = view.setTimeout(free, 400);   // Logseq changed nothing: nothing was held
    }
    p = event.key === 'p' && !typing() ? Date.now() : 0;
  };
  base.listen(doc, 'keydown', keyed, true);
  base.onStop(free);
  base.style('steady-toggle', `.ls-block[${STEADY}] > .block-main-container .positioned-properties.block-below, .ls-block[${STEADY}] > .ls-block-content-indent > .ls-block-properties { visibility: hidden !important; }`);
  /* The owner, 2 December 2026: Logseq's own P for properties (--lk-kind-property, the mark Favorites and Recent use) at a mark's
     size, then a bullet the size of Logseq's (its dot, with the ring of a folded bullet while the hidden properties are hidden),
     standing on the edge the property names start on; no words. The words stay in the page for a screen reader (aria-label). */
  base.style('hidden-toggles', `
html body [data-lk-hidden-toggle][data-lk-hidden-toggle] { flex: none !important; max-width: none !important; font-size: 0 !important; line-height: 0 !important; color: transparent !important; display: inline-flex !important; align-items: center !important; justify-content: flex-start !important; --lk-toggle-box: calc(var(--lk-toggle-size, 13px) * 1.05); gap: calc(var(--lk-toggle-size, 13px) * .3) !important; width: auto !important; min-width: 0 !important; height: var(--lk-toggle-row, var(--lk-toggle-box)) !important; min-height: 0 !important; align-self: flex-start !important; cursor: pointer; padding: 0 !important; margin: 0 !important; border: 0 !important; background: none !important; box-shadow: none !important; }
html body [data-lk-hidden-toggle][data-lk-hidden-toggle][data-lk-hidden-toggle][data-lk-hidden-toggle] > * { display: none !important; }   /* weightier than any rule that shows a property's name (an opened row's .lk-editor one showed its words: the owner, 7 December 2026, "dont put the text here") */
html body [data-lk-hidden-toggle][data-lk-hidden-toggle]::before { content: '' !important; flex: none; position: static !important; display: block !important; width: var(--lk-toggle-box); height: var(--lk-toggle-box); margin-left: calc(var(--lk-toggle-box) * -.2);   /* the P's stem stands 5 of 16 into its box: drawn back so the stem stands on the names' edge */ background: var(--lk-quiet); -webkit-mask: var(--lk-kind-property) center / contain no-repeat; mask: var(--lk-kind-property) center / contain no-repeat; }
html body [data-lk-hidden-toggle][data-lk-hidden-toggle]::after { content: '' !important; flex: none; position: static !important; inset: auto !important; margin: 0 !important; display: block !important; width: var(--lk-toggle-box); height: var(--lk-toggle-box); border-radius: 50%; --lk-toggle-dot: calc(var(--lk-toggle-box) * .1875); background: radial-gradient(circle, var(--lk-bullet) var(--lk-toggle-dot), transparent calc(var(--lk-toggle-dot) + .5px)); }   /* the dot as Logseq's: 6 of 16 across */
html body [data-lk-hidden-toggle="hidden"][data-lk-hidden-toggle]::after { background: radial-gradient(circle, var(--lk-bullet) var(--lk-toggle-dot), transparent calc(var(--lk-toggle-dot) + .5px)), var(--lk-bullet-ring); }
html body [data-lk-hidden-toggle][data-lk-hidden-toggle]:focus:not(:focus-visible), html body [data-lk-hidden-toggle][data-lk-hidden-toggle]:focus:not(:focus-visible)::after { outline: none !important; box-shadow: none !important; }   /* no ring left after a press with the pointer (the owner, 3 December 2026: "a selection outline that gets stuck") */
html body [data-lk-hidden-toggle][data-lk-hidden-toggle]:focus-visible { outline: 2px solid var(--lk-line) !important; outline-offset: 2px; border-radius: var(--lk-corner-tick) !important; }   /* reached by Tab, it shows where the keys are */
html body [data-lk-toggle-lead="1"]:has([data-lk-hidden-toggle]) { margin-top: 0 !important; padding-top: 0 !important; }   /* the mark leads the box: no room above it, hidden or shown, so it never moves when pressed
html body [data-lk-toggle-only="1"]:has([data-lk-hidden-toggle]) { margin-bottom: 0 !important; padding-bottom: 0 !important; min-height: 0 !important; gap: 0 !important; }   /* only the mark in it: its line is the only room, so the bullets under it start one line on */
:is(.property-key-panel, .bottom-property-content, .bottom-property-pill):has(> [data-lk-hidden-toggle]) { justify-content: flex-start !important; text-align: left !important; }
html body :is(.bottom-properties-pills-strip, .bottom-properties-row) > [data-lk-hidden-toggle][data-lk-hidden-toggle] { align-self: center !important; }
html body .lk-editor [data-lk-hidden-toggle][data-lk-hidden-toggle][data-lk-hidden-toggle] { display: inline-flex !important; grid-template-columns: none !important; width: auto !important; align-self: flex-start !important; align-items: center !important; height: var(--lk-line-h, 28px) !important; font-size: 0 !important; line-height: 0 !important; gap: calc(var(--lk-toggle-size, 13px) * .3) !important; }   /* in a node opened in place the rows round it are laid in two columns at the rows' size (OPENED): the P stood over its dot, and its unseen words kept their width between the two (the owner's recording, 4 December 2026). One line, as tall as a row, the dot right after the P */   /* in a bullet's line of properties: on the line's middle, as the properties beside it */
`);
  base.onStop(() => { off(); for (const el of doc.querySelectorAll('[data-lk-hidden-toggle]')) { delete el.dataset.lkHiddenToggle; el.style.removeProperty('--lk-toggle-size'); el.style.removeProperty('--lk-toggle-row'); } for (const el of doc.querySelectorAll('[data-lk-toggle-only], [data-lk-toggle-lead]')) { delete el.dataset.lkToggleOnly; delete el.dataset.lkToggleLead; } doc.body.removeAttribute('data-lk-all-props'); for (const el of doc.querySelectorAll('.ls-block[data-lk-all]')) el.removeAttribute('data-lk-all'); });
}
function addresses(base) {
  const doc = host(), view = doc.defaultView, mac = /Mac|iPhone|iPad/.test(view.navigator.platform);
  const mark = () => {
    for (const el of doc.querySelectorAll(STRING)) {
      const url = el.textContent.trim(), short = G.words.shortAddress(url);
      if (!short) { if (el.dataset.lkShort) { delete el.dataset.lkShort; el.removeAttribute('title'); } continue; }
      if (el.dataset.lkShort !== short) el.dataset.lkShort = short;
      if (el.title !== url) el.title = url;
    }
  };
  const on = event => {
    const el = event.target.closest?.('[data-lk-short]');
    if (!el || event.button !== 0 || !(mac ? event.metaKey : event.ctrlKey)) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (event.type === 'click') openUrl(el.textContent.trim());
  };
  const off = watch(mark, { words: true });   // words: an address edited in place
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) base.listen(view, type, on, true);
  base.onStop(() => { off(); for (const el of doc.querySelectorAll('[data-lk-short]')) { delete el.dataset.lkShort; el.removeAttribute('title'); } });
}

/* Where the plugin's lists stand, Logseq's own for the same thing are taken away: its Linked references and its two-way
   property tabs. Only where the plugin's stand (:has), so a plugin that failed to draw leaves Logseq's in place. */
const HIDES_TAGS = `.ls-page-title .ls-block:has(> .lk-place:not(:empty)) > .is-page-title-row .block-tags, .ls-block-right:has(> .lk-place:not(:empty)) > .block-tags { display: none !important; }
/* A journal day's title says no tag, as a page whose place is drawn says none at its title (the owner's screenshot, 27 November
   2026: Logseq's own "Journal" at the date's right end, under the pointer, lower than the date and nearly its size). The journals
   feed draws no place, so the tag Journal is left out there and on a day's own page in every state; a tag the person gave the
   day stays. */
${PAGE}.is-journals .ls-page-title .ls-block-right :is(.block-tag:has(a.tag[data-ref="journal"]), .block-tags:has(> .block-tag:only-child a.tag[data-ref="journal"])) { display: none !important; }
.ls-block-right > .lk-place { align-self: flex-start; }
/* The title and the path at its right end stand on one level, the path's middle on the title's, for as long as both fit (the
   owner, 27 November 2026); where they do not, the path drops under the title and starts on its edge. Logseq stacks the row by
   the window's width: here it stacks by what fits. The space before the path is the row's gap, so none of it goes under. */
.block-row:has(> .ls-block-right > .lk-place-end) { flex-direction: row !important; flex-wrap: wrap !important; column-gap: 14px !important; row-gap: 0 !important; }
.block-row:has(> .ls-block-right > .lk-place-end) > :not(.ls-block-right) { flex: 1 1 auto !important; width: auto !important; min-width: 0; }
.block-row > .ls-block-right:has(> .lk-place-end) { align-self: center !important; max-width: 100%; margin-left: 0 !important; gap: 0 !important; }`;
const HIDES = `
${PAGE}:has(.lk-relpage) .references, ${PAGE}:has(.lk-relpage) .ls-bidirectional-properties { display: none !important; }
${PAGE} :is(.unlinked-references, .fade-in:has(> .unlinked-references)) { display: none !important; }   /* Logseq's Unlinked references, under every page (the owner, 27 November 2026: "Remoe unlinked references") */
.lk-open ${PAGE} .references, .lk-open ${PAGE} .unlinked-references, .lk-open ${PAGE} .ls-bidirectional-properties { display: none !important; }`;
/* A property of words that holds no words. Logseq writes an empty value the moment such a property is pressed, and keeps it
   when nothing is typed or the words are taken out again (seen with the plugin off, 2.0.4, 7 December 2026): the row then
   is not one of its empty rows, so "Address: –" stood under the bullet at rest and the count of empty ones fell by one
   though nothing was filled (the owner, 7 December 2026: "fix all five"). Such a row is an empty one wherever the plugin asks. */
const WORDLESS = ':has(> .property-value-container .property-block-container > .ls-block.is-blank[haschild="false"]:only-child)';
const NO_VALUE = `:is(.property-panel-row-empty, ${WORDLESS})`;
/* A node's empty properties where they are kept out of sight: a bullet's quiet line of properties, and the rows of a node
   opened in place. The rows stay Logseq's own; nothing is put among them.
     touch.fillEmpty(row)     shows that row and opens Logseq's own way of filling it; left empty, the row goes again
     touch.emptySlots()       every bullet on the screen whose own line can carry the count of its empty properties, after its
                              tags: [{ uuid, rows: [{ name, row }] (the empty ones drawn for it), mark (the count standing
                              there, or null), put(el) }] */
const PROP_ROW = '.bottom-property-pill, .property-pair.property-panel-row', EMPTY_ROW = `:has(.empty-value), .property-panel-row-empty, .property-pair${WORDLESS}`;
const drawn = el => el.getClientRects().length > 0;
/* The count of a bullet's empty properties stands at the right end of the bullet's own line, after its tags, which all stand
   a little further left for it (the owner, 4 December 2026, drawing a line down the right edge: "put the p2, or maybe just a
   number on the right of the tag ... just moving the tags a little to the left"). SLOT is that line; a value written as bullets
   has none of its own. */
const SLOT = ':scope > .block-main-container .block-main-content';
const slotOf = block => [...block.querySelectorAll(SLOT)].find(el => el.closest('.ls-block[blockid]') === block) || null;
/* Every empty row, shown or kept out of sight: with Logseq's "Toggle display hidden properties" on, the empty rows are all shown,
   and the ones on screen were left out of the list while those Logseq hides when empty were in it (the owner's picture, 3 December
   2026: Account missing from Empty here, Reference listed). */
const emptyRows = block => {
  const seen = new Set();   // a property Logseq draws twice (in the line and, with every property shown, as a row) is one property
  return [...block.querySelectorAll(PROP_ROW)].filter(row => row.parentElement.closest('.ls-block[blockid]') === block && row.matches(EMPTY_ROW) && drawn(row.parentElement))
    .map(row => ({ row, name: row.querySelector('.property-k')?.textContent.trim() })).filter(one => one.name && !seen.has(one.name) && seen.add(one.name));
};
function emptySlots() {
  const out = [];
  for (const block of host().querySelectorAll(':is(#main-content-container, #right-sidebar, .lk-editor) .ls-block[blockid]')) {
    if (block.closest(PROP_ROW)) continue;
    const holder = slotOf(block);
    if (!holder) continue;
    /* It stands right after the bullet's tags, wherever they go: at the end of its line, under words too long to leave them room
       (the sidebar), or after a page's tag path, its middle level with theirs. Where no tags show, at the right end of the line. */
    const tags = [...holder.querySelectorAll('.block-row > .ls-block-right')].find(el => el.closest('.ls-block[blockid]') === block && el.getClientRects().length && el.getBoundingClientRect().width > 0);
    const at = tags || holder, mark = [...holder.children, ...holder.querySelectorAll('.ls-block-right > .lk-empty-count')].find(el => el.classList.contains('lk-empty-count') && el.closest('.ls-block[blockid]') === block) || null;
    if (mark && mark.parentElement !== at) at.appendChild(mark);
    out.push({ uuid: block.getAttribute('blockid').toLowerCase(), rows: emptyRows(block), mark, put: el => at.appendChild(el) });
  }
  return out;
}
function fillEmpty(row) {
  const doc = row.ownerDocument, win = doc.defaultView;
  row.setAttribute('data-lk-fill', '');
  const press = row.querySelector('.empty-value button') || row.querySelector('.empty-value :is(.empty-text-btn, .jtrigger)') || (row.matches(WORDLESS) ? row.querySelector('.property-block-container .block-content') : null);   // a value of no words is Logseq's own bullet: a press on it opens it
  if (press) {
    // A button (a day, a number) opens on the click; words open only on the whole press.
    if (press.tagName !== 'BUTTON') for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) press.dispatchEvent(new (type.startsWith('pointer') ? win.PointerEvent : win.MouseEvent)(type, { bubbles: true, cancelable: true, button: 0 }));
    press.click();
  } else row.querySelector('[role="checkbox"], input, [tabindex]')?.focus();
  // A number's box comes with the press and takes no keys by itself.
  win.setTimeout(() => { if (!row.contains(doc.activeElement) && !busy()) row.querySelector('input:not([type="checkbox"]), textarea')?.focus({ preventScroll: true }); }, 250);
  const since = Date.now();
  let asked = false;   // whether Logseq opened a list or a calendar for it
  const timer = win.setInterval(() => {
    if (row.isConnected && busy()) { asked = true; return; }
    const inside = row.contains(doc.activeElement), empty = !!row.querySelector('.empty-value') || row.matches(NO_VALUE);
    if (row.isConnected && (Date.now() - since < 900 || (inside && !(asked && empty && !doc.activeElement.matches('input, textarea'))))) return;
    if (inside) doc.activeElement.blur();
    row.removeAttribute('data-lk-fill');
    win.clearInterval(timer);
  }, 250);
}
// The name of each tag Logseq wrote with its # (a bullet's tags folded to two and a count, and a tag in a table's cell), noted on
// it for the stylesheet.
function tagNames() {
  const doc = host(), FOLDED = '.block-tags.cursor-pointer > .block-tag a.tag, .ls-table-row .property-value-inner a.tag';
  const mark = () => {
    for (const tag of doc.querySelectorAll(FOLDED)) { const said = (tag.textContent || '').trim(), name = said.startsWith('#') ? said.slice(1) : ''; if (name) { if (tag.dataset.lkName !== name) tag.dataset.lkName = name; } else if (tag.dataset.lkName != null) delete tag.dataset.lkName; }
    for (const tag of doc.querySelectorAll('a.tag[data-lk-name]')) if (!tag.matches(FOLDED)) delete tag.dataset.lkName;
  };
  const off = watch(mark, { words: true });
  return () => { off(); for (const tag of doc.querySelectorAll('a.tag[data-lk-name]')) delete tag.dataset.lkName; };
}
/* On a page, a link to that same page is its words alone: it leads nowhere (the owner's marked page, 26 November 2026). With
   it the marks' one look at the page is started: the names of folded tags. */
function here() {
  const doc = host(), el = doc.createElement('style'); el.id = 'lk-here'; doc.head.appendChild(el);
  const offTags = tagNames();
  const quote = text => String(text).replace(/["\\]/g, '\\$&');
  const set = async () => {
    try {
      const page = await logseq.Editor.getCurrentPage(), names = new Set();
      if (page && !page.page) for (const name of [page.title, page.name, page.originalName]) if (name) names.add(String(name).toLowerCase());
      const plain = `{ text-decoration: none !important; }`;
      el.textContent = [...[...names].flatMap(name => [`#main-content-container a.page-ref[data-ref="${quote(name)}"]:not(.lk-editor *) ${plain}`, `#main-content-container a.lk-node[data-to="${quote(name)}" i]:not(.lk-editor *) ${plain}`]),
        ...(page && !page.page && page.uuid ? [`#main-content-container a.lk-node[data-to="${quote(String(page.uuid).toLowerCase())}"]:not(.lk-editor *) ${plain}`] : [])].join('\n');
    } catch (error) { el.textContent = ''; }
  };
  set();
  const off = logseq.App.onRouteChanged(() => set());
  return () => { try { off?.(); } catch (error) { /* gone with the plugin */ } offTags(); el.remove(); };
}
/* A PDF quote's page, after its bullet and quiet (the owner, 1 December 2026: "just have the quote as bullet, no yellow dot and
   page number", "the page number could still be right after bullet but more subtle"): Logseq's coloured dot and bold "P2"
   (its .prefix-link) are only hidden, and "p. 2" stands first in the words in their place. A press on it is played on Logseq's own
   page number, which opens the PDF at the quote as before. */
function quotePages() {
  const doc = host(), win = doc.defaultView, PAGE = ':scope > .prefix-link > .hl-page', EVENTS = ['pointerdown', 'mousedown', 'mouseup', 'click'];
  const mark = () => {
    for (const page of doc.querySelectorAll('.block-title-wrap > .prefix-link > .hl-page')) {
      const wrap = page.parentElement.parentElement, n = /\d+/.exec(page.textContent || '')?.[0];
      if (!n) continue;
      let el = [...wrap.children].find(child => child.classList.contains('lk-quote-page'));
      if (!el) { el = doc.createElement('span'); el.className = 'lk-quote-page'; wrap.insertBefore(el, wrap.firstChild); }
      if (el.textContent !== `p. ${n}`) el.textContent = `p. ${n}`;
      if (wrap.getAttribute('data-lk-page') !== n) wrap.setAttribute('data-lk-page', n);
    }
    for (const wrap of doc.querySelectorAll('[data-lk-page]')) {
      if (wrap.querySelector(PAGE)) continue;
      wrap.removeAttribute('data-lk-page');
      for (const el of wrap.querySelectorAll(':scope > .lk-quote-page')) el.remove();
    }
  };
  const press = event => {
    const el = event.target?.closest?.('.lk-quote-page');
    if (!el) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (event.type !== 'click') return;
    // Logseq opens the PDF on a press of its own page number (it may take the mouse's down or up rather than the click), so the whole press is played on it.
    const page = el.parentElement?.querySelector(PAGE);
    if (page) for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) page.dispatchEvent(new (type.startsWith('pointer') ? win.PointerEvent : win.MouseEvent)(type, { bubbles: true, cancelable: true, view: win, button: 0, buttons: type.endsWith('down') ? 1 : 0, pointerType: 'mouse', isPrimary: true, shiftKey: event.shiftKey }));
  };
  for (const type of EVENTS) win.addEventListener(type, press, true);
  const off = watch(mark);
  return () => {
    off();
    for (const type of EVENTS) win.removeEventListener(type, press, true);
    for (const wrap of doc.querySelectorAll('[data-lk-page]')) { wrap.removeAttribute('data-lk-page'); for (const el of wrap.querySelectorAll(':scope > .lk-quote-page')) el.remove(); }
  };
}
const AREA = ':is(#main-content-container, #right-sidebar)', OUT = ':not(.lk-editor *)';
/* A bullet's properties in every state (the owner's recording, 4 December 2026: "how properties are shown in different view
   (pages, bullets, zoomed in bullets, etc) and the relationship between hidden ones"). Logseq draws those that hold a number,
   a node or a day in the line under the words, and those that hold words as rows under that line. Three states:
     at rest     what holds a value: the line, then the rows. Nothing empty: the count after the tags says how many there are
                 (node/empty.js), and a press on it fills one
     pressed     Logseq's own P mark pressed (it stands only where Logseq offers it: zoomed in, in the sidebar): the empty ones
                 show too, in the line and as rows, and the hidden ones under them. Logseq keeps that for the bullet wherever
                 it is drawn, also on its page, where it offers no mark to close it again: there the bullet stays at rest
     every one   "Toggle display hidden properties" (p a): Logseq lists every property as a row, so the line, which would say
                 some of them a second time, is left to those rows
   The rows are written as the line is: the names' size and the values', the line's left edge, and a line's height each
   (the sheet that writes them, ROWS, is ground/touch-look.js's). */
const BULLET = `${AREA} .ls-block[blockid]${OUT}`, ROWS_OF = '> .ls-block-content-indent > .ls-block-properties';
const PRESSED = ':has(> .block-main-container [data-lk-hidden-toggle="shown"])';
const PILLS = `${AREA} .ls-block .positioned-properties.block-below`, PILLS_AREA = `:is(#main-content-container, #right-sidebar) .ls-block .positioned-properties.block-below`;
/* Properties that take a line of their own, where the rest run across the page (the owner, 5 December 2026, asked how some
   could stand vertical, then of a list of names and a rule for text: "add both"). A row says its property's name itself
   (Logseq's data-property-title), so the named rows need only a rule; a property of the line says none, so a pass marks it by
   the name it shows. Names are met whatever their capitals. A property of words is always a row: one with words is Logseq's
   bullet in a row (.property-block-container), one with none its empty text place (.ls-empty-text-property). */
const OWN_LINE = 'data-lk-own-line';
const ownLineNames = names => [...new Set((names || []).map(name => String(name).trim().toLowerCase()).filter(Boolean))];
function ownLineCss(names, text) {
  const HOLDER = `${BULLET} ${ROWS_OF} > .properties-panel > div`, named = ownLineNames(names).map(name => `[data-property-title="${name.replace(/["\\]/g, '\\$&')}" i]`).join(', ');
  /* They come after the ones that share lines, in their own order: where a tag's first property was one of words it stood alone
     above the line of the others, and one in the middle cut that line in two (the owner, 5 December 2026, of that picture:
     "shouldn't horizonal row be first?"). */
  const ALONE = '{ flex-basis: 100%; order: 1; }';
  return [named && `${HOLDER}:has(> .property-pair:is(${named})) ${ALONE}`, named && `${PILLS}${OUT} .bottom-property-pill[${OWN_LINE}] ${ALONE}`,
    text && `${HOLDER}:has(> .property-pair :is(.property-block-container, .ls-empty-text-property)) ${ALONE}`].filter(Boolean).join('\n');
}
function ownLines(base, names) {
  const doc = host(), wanted = new Set(ownLineNames(names));
  if (!wanted.size) return;
  const draw = () => { for (const pill of doc.querySelectorAll(`${PILLS_AREA} .bottom-property-pill`)) { const own = wanted.has((pill.querySelector('a.property-k')?.textContent || '').trim().toLowerCase()); if (own !== pill.hasAttribute(OWN_LINE)) pill.toggleAttribute(OWN_LINE, own); } };
  base.onStop(watch(draw));
  base.onStop(() => { for (const pill of doc.querySelectorAll(`[${OWN_LINE}]`)) pill.removeAttribute(OWN_LINE); });
}
const COMING = 'data-lk-coming', WRITING_IN = 'data-lk-filling';
/* While the values found on leaving a bullet are written (one change of Logseq's each), what they add stays out of sight, so
   the line does not grow and shuffle once per value (calm review in action, 5 December 2026: four steps over a quarter second,
   "···" between). holdProperties(uuid) -> done(): the bullet's properties held back while its values are written: what was not on show as it began (a property's pill or row,
   or the line or panel that holds them) is kept out of sight until done(), which shows it all in one frame, once Logseq has
   drawn the last value (no change to the bullet for 150 ms, at most a second). An empty property is often there already, unseen
   (the empty ones are hidden), and is shown by its value: it counts as not on show. */
function holdProperties(uuid) {
  const doc = host(), view = doc.defaultView, ITEMS = '.bottom-property-pill, .property-pair, .positioned-properties.block-below, .ls-block-properties';
  const blocks = () => [...doc.querySelectorAll(`.ls-block[blockid="${uuid}"]`)];
  const own = block => [...block.querySelectorAll(ITEMS)].filter(el => el.closest('.ls-block') === block);
  const had = new WeakSet(blocks().flatMap(own).filter(el => el.getClientRects().length));   // on show as it began (an empty property's pill is there already, unseen)
  let last = Date.now();
  const mark = () => { for (const block of blocks()) { if (!block.hasAttribute(WRITING_IN)) block.setAttribute(WRITING_IN, ''); for (const el of own(block)) if (!had.has(el) && !el.hasAttribute(COMING)) { el.setAttribute(COMING, ''); last = Date.now(); } } };
  const heard = changes => { if (changes.some(change => change.target.nodeType === 1 && change.target.closest?.(`.ls-block[blockid="${uuid}"]`))) { last = Date.now(); mark(); } };
  mark();
  const stop = watch(heard, { changes: true });
  return async () => {
    const until = Date.now() + 1000;
    while (Date.now() < until && Date.now() - last < 150) await new Promise(r => view.setTimeout(r, 50));
    stop();
    for (const el of doc.querySelectorAll(`[${COMING}]`)) el.removeAttribute(COMING);
    for (const el of doc.querySelectorAll(`[${WRITING_IN}]`)) el.removeAttribute(WRITING_IN);
  };
}
const TOASTS = '.ui__toaster-viewport', TOAST = `${TOASTS} .ui__toast`;
/* On the main page the path of a page's tags stands at the right end of its title's line, where Logseq keeps a page's own
   tags; anywhere else (the sidebar, a page opened in a row) there is no such room and it stands under the title (pageHead).
   A press in it is not a press on the title, which would start writing there. */
function titleEnd(el, name) {
  if (!el.closest('#main-content-container') || el.closest('.lk-open')) return null;
  const row = el.querySelector(':scope > .page-inner .ls-page-title .ls-block > .is-page-title-row');
  const spot = row?.querySelector('.ls-block-right');
  if (!spot) return null;
  let end = [...spot.children].find(child => child.classList.contains(name));
  if (!end) { end = host().createElement('div'); end.className = name; for (const type of ['mousedown', 'pointerdown']) end.addEventListener(type, event => event.stopPropagation()); spot.append(end); }
  return end;
}
/* Each notice is timed as it comes: after stay ms its own x is pressed, Logseq's way out, an error too. It is held while the
   pointer or the keys are on the notices, and while it waits behind the ones Logseq shows. A notice the plugin asked to keep
   until it is closed (G.say with stays, its words in G.say.kept) is never timed: it waits for the person. -> off() */
/* A question that ends in taking something away (Logseq's "Are you sure you want to permanently delete this page?") has its yes
   in the red a taking-away is shown in everywhere else, not the ink of a plain yes (the owner, 2 December 2026). The dialog's own
   words decide: its title says delete, remove or discard. */
function destroying() {
  const doc = host();
  return watch(() => { for (const box of doc.querySelectorAll('.ui__alert-dialog-content')) box.classList.toggle('lk-destroys', /\b(delete|remove|erase|discard)/i.test(box.querySelector('.ui__alert-dialog-title')?.textContent || '')); });
}
/* A dot at the top left of the main area while the keys are free: no bullet, field or box is being written in, so Logseq's
   two-key shortcuts (g o, u p, t p) work; it fades while one is (the owner, 6 December 2026: "add a small dot in top left
   corner when the cursor is not active and one can press double character shortcuts"). Drawn as Logseq's header's own
   ::before (CALM.ready), so nothing is put among Logseq's own elements; the html element carries data-lk-ready. */
function ready(at = 'left') {
  const doc = host(), root = doc.documentElement;
  root.setAttribute('data-lk-ready-at', ['left', 'center', 'right'].includes(at) ? at : 'left');
  const show = () => root.toggleAttribute('data-lk-ready', !doc.activeElement?.matches('textarea, input, select, [contenteditable="true"], [contenteditable=""]'));
  const later = () => doc.defaultView.requestAnimationFrame(show);   // after the focus has moved
  doc.addEventListener('focusin', later, true); doc.addEventListener('focusout', later, true);
  show();
  return () => { doc.removeEventListener('focusin', later, true); doc.removeEventListener('focusout', later, true); root.removeAttribute('data-lk-ready'); root.removeAttribute('data-lk-ready-at'); };
}
/* A finished task faint, in the outline, in Logseq's tables and in the plugin's own lists and tables (Relations, Todo, a
   tag's list), its own line only, a canceled one as a done one (the owner,
   6 December 2026: "Fade completed or cancelled tasks"; "i didn't say cross them out, just fade them"). read() answers the finished tasks (G.read.finished), asked again when
   the graph changes; each block of one carries data-lk-done (CALM.finished), and a day Logseq calls overdue on a bullet not
   finished carries data-lk-late (CALM.overdue). */
function finished(read) {
  const doc = host(); let now = new Map(), stopped = false;
  const mark = () => {
    const route = (/#\/page\/([0-9a-f-]{36})/i.exec(doc.defaultView.location.hash) || [])[1]?.toLowerCase() || '';
    for (const el of doc.querySelectorAll('.ls-block[blockid], .lk-row[data-uuid], .lk-trow[data-uuid]')) {
      const id = String(el.getAttribute('blockid') || el.dataset.uuid).toLowerCase(), want = now.get(id) || null;
      if (el.getAttribute('data-lk-done') !== want) { if (want) el.setAttribute('data-lk-done', want); else el.removeAttribute('data-lk-done'); }
      // The task opened itself, whole, is not faint (the owner, 6 December 2026: "if I open a finished todo, the properties should
      // not be faded"): the bullet the main view is zoomed into, the one a sidebar item shows, the one opened in a row of a list.
      const opened = !!want && el.classList.contains('ls-block') && (
        (id === route && !!el.closest('#main-content-container')) ||
        String(el.closest('.lk-open')?.closest('.lk-row')?.dataset.uuid || '').toLowerCase() === id ||
        el.closest('.sidebar-item.item-type-block')?.querySelector('.ls-block[blockid]') === el);
      if (el.hasAttribute('data-lk-opened') !== opened) el.toggleAttribute('data-lk-opened', opened);
    }
    // A day Logseq calls overdue (its .overdue) is marked late unless its own bullet is finished: Logseq marks it on a done task too.
    for (const el of doc.querySelectorAll('.overdue')) { const late = !el.closest('.ls-block[blockid]')?.hasAttribute('data-lk-done'); if (el.hasAttribute('data-lk-late') !== late) el.toggleAttribute('data-lk-late', late); }
  };
  const fetch = () => read().then(map => { if (stopped) return; now = map; mark(); }).catch(error => console.error('Logseq Plugin: the finished tasks could not be read', error));
  const off = watch(mark), offChanged = changed(fetch);
  fetch();
  return () => { stopped = true; off(); offChanged(); for (const el of doc.querySelectorAll('[data-lk-done], [data-lk-late], [data-lk-opened]')) { el.removeAttribute('data-lk-done'); el.removeAttribute('data-lk-late'); el.removeAttribute('data-lk-opened'); } };
}
/* A notice of more than a short line (over LONG letters, or more than two lines as drawn) is a card instead of a capsule: its
   words from the left, in a narrow box with a 10-point corner at the bottom right (data-lk-long). Each notice stays long enough to be read: a fifth of a
   second and more for each word (READ a word), at least `stay`, at most UPTO (the owner, 6 December 2026: "the notification
   capsule can get too big with multiple line and often appears way too fast"). A notice that says something failed (Logseq's
   error notice) waits to be closed. */
const LONG = 90, READ = 300, UPTO = 15000;
function notices({ stay }) {
  const doc = host(), win = doc.defaultView, timed = new WeakSet(), timers = new Set();
  const time = (toast, wait) => {
    const id = win.setTimeout(() => {
      timers.delete(id);
      if (!toast.isConnected) return;
      if (toast.matches('[data-limited]') || toast.closest(TOASTS)?.matches(':hover, :focus-within')) return time(toast, stay);
      toast.querySelector('.ui__toast-close')?.click();
    }, wait);
    timers.add(id);
  };
  const kept = toast => { const words = toast.textContent; return [...G.say.kept].some(one => words.includes(one)); };
  const long = toast => { const text = toast.querySelector('.ui__toast-description') || toast; return (text.textContent || '').trim().length > LONG || text.getBoundingClientRect().height > 44; };   // two lines of 20
  const first = toast => {
    const words = (toast.textContent || '').trim().split(/\s+/).filter(Boolean).length;
    if (long(toast)) toast.setAttribute('data-lk-long', '');
    if (toast.matches('[data-type="error"], .error') || kept(toast)) return;
    time(toast, Math.min(UPTO, Math.max(stay, words * READ)));
  };
  const off = watch(() => { for (const toast of doc.querySelectorAll(TOAST)) if (!timed.has(toast)) { timed.add(toast); first(toast); } });
  return () => { off(); for (const id of timers) win.clearTimeout(id); timers.clear(); };
}
/* A bar under the words of one of Logseq's notices, filled to share (0 to 1), with a line of words under it (the owner, 6
   December 2026: "add a progress bar for the download"). The notice is found by its words (said with G.say, asked to stay);
   the bar is drawn in it and changed in place, so the notice does not blink; where the notice is gone (closed), nothing is
   drawn. share null takes the bar away (before the notice is said anew). Answers whether it was found. */
function progress(words, share, under = '') {
  const toast = [...host().querySelectorAll('.ui__toast')].find(one => (one.textContent || '').includes(words));
  if (!toast) return false;
  if (share == null) { toast.querySelector('.lk-progress')?.remove(); return true; }   // taken out before Logseq puts other words in the notice: it would trip over a piece it did not draw
  const text = toast.querySelector('.ui__toast-body') || toast;   // under the words and their icon, not inside the words' own line
  let bar = toast.querySelector('.lk-progress');
  if (!bar) {
    bar = host().createElement('div'); bar.className = 'lk-progress';
    bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
    bar.style.cssText = 'margin: 6px 0 2px 28px; box-sizing: border-box;';   // in line with the words, past the icon
    bar.innerHTML = '<div style="height: 4px; border-radius: 2px; overflow: hidden; background: color-mix(in srgb, currentColor 15%, transparent);"><div class="lk-progress-fill" style="height: 100%; width: 0; border-radius: 2px; background: currentColor; opacity: .7; transition: width .15s linear;"></div></div><div class="lk-progress-words" style="margin-top: 4px; font-size: .85em; opacity: .7; font-variant-numeric: tabular-nums;"></div>';
    text.appendChild(bar);
  }
  const pct = Math.max(0, Math.min(100, Math.round(share * 100)));
  bar.setAttribute('aria-valuenow', String(pct));
  bar.querySelector('.lk-progress-fill').style.width = pct + '%';
  bar.querySelector('.lk-progress-words').textContent = under;
  return true;
}
/* A page in the sidebar: its properties stand open, and its name in the section's head opens the page. Logseq draws the
   properties shut behind "Open properties", and shut again after the section is folded, opened or redrawn, so the press is
   made for the person whenever they are shut: never while one of Logseq's own lists or menus is open (a press would close the
   list under a bullet being written), and at most twice a minute for one section. A page whose properties the person hid by
   hand is left hidden until they open them again (the owner, 7 December 2026: "allow properties to hide though as option,
   just not be default"). Gives back what stops it. */
function sidePages(within = SIDE_PAGE) {
  // hidden: the pages whose properties the person hid, remembered on this Mac across restarts (the owner, 7 December 2026:
  // "make it remember hidden after restart too")
  const doc = host(), pressed = new WeakMap(), hidden = keptParts('lk-side-hidden-properties', 500);
  const shut = box => box.children.length === 1 ? box.querySelector(':scope > div:first-child > button:only-child') : null;
  // The person's own press on Logseq's Hide or Open (ours are not trusted events): hiding is remembered for the page, opening forgets it.
  const onToggle = event => {
    const button = event.isTrusted && event.target.closest?.(`${within} .ls-sidebar-page-properties > div:first-child > button:only-child`);
    const uuid = button && sidePage(button);
    if (!uuid) return;
    const box = button.closest('.ls-sidebar-page-properties');
    if (shut(box)) hidden.drop(uuid); else hidden.set(uuid, 1);
  };
  // What each page is, for the mark in its head: read once a page, from its ident (a tag's names a class, a property's a property).
  const kinds = new Map();
  const kindOf = uuid => {
    if (!kinds.has(uuid)) {
      kinds.set(uuid, '');
      Promise.resolve(logseq.Editor.getPage(uuid)).then(page => {
        const ident = String(page?.ident || '');
        kinds.set(uuid, /\.class\//.test(ident) ? 'tag' : /\.property\//.test(ident) ? 'property' : 'page'); run();
      }).catch(() => kinds.delete(uuid));
    }
    return kinds.get(uuid);
  };
  const marks = () => {
    for (const title of doc.querySelectorAll(`${within} .sidebar-item-header .page-title`)) {
      const uuid = sidePage(title), kind = uuid ? kindOf(uuid) : '';
      if (kind && title.dataset.lkKind !== kind) title.dataset.lkKind = kind;
    }
  };
  const off = watch(() => {
    marks();
    if (busy()) return;
    const now = Date.now();
    for (const box of doc.querySelectorAll(`${within} .ls-sidebar-page-properties`)) {
      const press = shut(box), times = (pressed.get(box) || []).filter(at => now - at < 60000);
      if (!press || times.length >= 2 || hidden.get(sidePage(box) || '-')) continue;
      pressed.set(box, [...times, now]); press.click();
    }
  });
  // Before Logseq takes the press to fold the section; the arrow beside the name still folds it.
  const onName = event => {
    const name = event.button ? null : event.target.closest?.(`${SIDE_PAGE} .sidebar-item-header .page-title > span:last-child`);
    const uuid = name && sidePage(name);
    if (!uuid) return;
    event.preventDefault(); event.stopPropagation(); open(uuid, event.shiftKey);
  };
  doc.addEventListener('click', onName, true); doc.addEventListener('click', onToggle, true);
  return () => { off(); doc.removeEventListener('click', onName, true); doc.removeEventListener('click', onToggle, true); for (const title of doc.querySelectorAll('.page-title[data-lk-kind]')) if (title.closest(SIDE_PAGE)) delete title.dataset.lkKind; };
}
// Logseq's own state, by its name in its store; null where it cannot be read.
const state = id => { try { return host().defaultView.logseq.api.get_state_from_store(id); } catch (error) { return null; } };
const sideOpen = () => !!state('ui/sidebar-open?');
const setOpen = on => logseq.App.setRightSidebarVisible(!!on);
/* fn() asked once a frame until it answers something, or until ms have passed. The first asking waits two frames: Logseq draws
   its sidebar a frame after its list changes, and until then a section's place in the list is not its place on screen. */
const until = (fn, ms) => new Promise(done => {
  const view = host().defaultView, end = Date.now() + ms;
  const next = then => view.requestAnimationFrame(() => view.setTimeout(then, 16));
  const look = () => { const got = fn(); if (got || Date.now() > end) return done(got || null); next(look); };
  next(() => next(look));
});
// The uuid of the page (or bullet) the main view shows; '' where it shows none (the journals, a page of the plugin's own).
async function mainPage() {
  if (!/#\/page\//.test(host().defaultView.location.hash)) return '';
  const page = await logseq.Editor.getCurrentPage().catch(() => null);
  return String(page?.uuid || '').toLowerCase();
}
// Logseq's right sidebar: whether it is open, and opening or shutting it (Search puts it back as it was).
const sidebar = { isOpen: sideOpen, setOpen };
const ownVersion = () => logseq.baseInfo?.version || '';
G.touch = { note, paused, ownVersion, writingLine, progress, ready, finished, menuDress, emptyValue, gone, scrolled, hyperLink, linkShortcut, ednOut, ednIn, workerLog, copyFile, graphBackup, graphRepair, hiddenToggles, quotePages, TAGGING, openPage: mainPage, file, pdfText, fileInto, kept, keptParts, search, makeProperty, makeTag, addresses, sideKinds, sideNav, notices, destroying, goes, menuLines, topMenu, menuItem, menuLineWords, valueButtons, ownLineCss, ownLines, holdProperties, actingBlocks, actingNode, tagFirstProperties, keep, copy, front, save, print, settled, pictures, queryShown, dragBand, graphChanged, graphs, sidebar, glide, sidePages, here, emptySlots, fillEmpty, busy, floating, titleEnd, tagCells, hushTags, watch, changed, writing, writingIn, edit, digs, once, seat, names, plugins, tableBar, pages, hold, HELD, starting, pageFoot, pageUnder, pageHead, editor, open, openUrl, left, tagList, key, command, commands, logseqCommands, keysRead, keepPlace, setDown, section, page, toolbar, icon, statusIcon, HIDES, HIDES_TAGS, PAGE, foldedSpots, bulletSpots, bulletBox, singleDollar, nativeSideSearch, nativeSearchGroups, unbare, FOLDED, handOver, leave, mayShow, joined, endPresses, unshown, at: { WORDLESS, NO_VALUE, BULLET, ROWS_OF, PRESSED, AREA, OUT, TOASTS, TOAST, PILLS, SIDE_PAGE, WRITING_IN, COMING, NOTE_ROW } };
})();
