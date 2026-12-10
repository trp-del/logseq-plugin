/* TENDING: Ontology. Your tags as an outline, each under the tag it sits under, and your properties in a table, on a page of
   their own and in a section of the right sidebar. A tag and a property are nodes like any other, so each row is the one line
   (node/line.js). Nothing opens under a row (the owner, 25 November 2026: "don't show the whole tag page in ontology under a
   tag nor property page"): a press on a name goes to its page (on the page a tag's name selects it instead, since 0.27.0, and shows its properties at the right), Shift in the sidebar, Enter too, where a property's kind and
   what it takes are set with Logseq's own controls; a press beside the name, or the arrow keys, selects the row, which shows
   a tag's lines.
   Four tabs: three as before the rebuild (the owner, 26 November 2026, "As before" and then "yes" to the old row of actions, tick
   boxes and tabs): Tags, Properties and History; and To tidy (since 0.51.0, below). Every row has a tick box; the row of actions under the tabs says what can be
   done with the ticked rows and waits faintly until it can be: for tags Merge…, Move up a level, Move under…, Rename and
   Delete, for properties Merge… and Rename. Each is written at once, through ground/write.js, and Logseq's own Undo takes it
   back (the faded arrow), counted in the steps the writes answer; where Logseq refuses one write of several, what was written
   before it keeps its arrow and its line in History. A delete asks first, in red, counting what goes with the tag or the
   property, and offers no Undo where Undo would not bring all of it back: the one shared delete (node/ask.js), the same
   from the row of actions as from a row's menu in any place. History lists what was changed here, newest first, kept on this computer for 30 days; its newest line carries
   the Undo arrow while that change is still the last change to the graph (the library's arrow, which goes at the next change
   as every arrow does). Every other line has an Undo of its own where its change still stands whole, and else says why (ways,
   below; F84 of the rundown). A change taken
   back whole with its arrow, wherever the arrow stands, loses its line: History says what was changed and still stands.
   Properties are the table they were before the rebuild (the owner, 26 November 2026, "I like before version"; node/table.js):
   Property, On tags (▾ puts it on a tag or takes it off), Holds (▾ changes the tags a node value must have), Filled ("2 of 6"),
   sorted by a press on a column's name, least filled first at the start.
   Property groups, as 0.5.17 had them (the owner, 28 November 2026: "B. Groups, as in 0.5.17"): named groups, for order only,
   kept on this computer for each graph and never written to the graph (core/groups.js decides, the table draws them). New
   group, the line at the table's foot, makes one; a press on a group's name or Enter on its line renames it; a property or a
   group dragged onto a group's line (or onto a row in it) goes into it, onto a row in no group out of every group; a
   property's right-click Move to group… and Tab and Shift-Tab do the same with the keys; the group's right-click Take the
   group away (or Delete on its line) takes it away, what it held going up a level. Each of these has the Undo arrow, which
   puts back what was kept; folding has none. */
(function () {
const G = window.PluginDoor;
const TREE = 'M3 12h2c3 0 3 -6 6 -6h1M3 12h2c3 0 3 6 6 6h1M12 6c2 0 2 -3 4 -3h4M12 6c2 0 2 3 4 3h4M12 18c2 0 2 -3 4 -3h4M12 18c2 0 2 3 4 3h4';   // one into two into four, on its side
const HISTORY = 'lk.ontology.history', DAYS30 = 30 * 864e5, GROUPS = 'lk.ontology.groups';
const TABS = [['tags', 'Tags', 'tag'], ['props', 'Properties', 'list'], ['tidy', 'To tidy', 'checklist'], ['history', 'History', 'history']];
const tabOf = { page: 'tags', side: 'tags' };   // the tab each place was left on, while Logseq runs
const sortOf = { page: { key: 'filled', dir: 1 }, side: { key: 'filled', dir: 1 } };   // how each place's table of properties was last sorted
// What a property holds, in words, as the table of 0.5.17 said it.
const KIND = { date: 'a date', datetime: 'a date', number: 'a number', checkbox: 'yes or no', url: 'a link' };
// What was changed here, by graph, newest first; each line its words as parts: [kind, text], kind '' (words), 'tag' or 'prop',
// and its way back (back): { puts: [what each thing was and is now] }, or { why: the words that say why it has none }.
const history = {
  all() { const all = G.touch.kept(HISTORY, {}).get(); return all && typeof all === 'object' ? all : {}; },
  read(graph) { const now = Date.now(); return (this.all()[graph] || []).filter(one => now - one.when < DAYS30); },
  add(graph, said, when = Date.now(), back = null) {
    const all = this.all(); all[graph] = [{ when, said, ...(back ? { back } : {}) }, ...this.read(graph)].slice(0, 300);
    G.touch.kept(HISTORY, {}).set(all);
    for (const heard of listeners) heard();
  },
  // A change taken back: its line goes.
  drop(graph, when) {
    const all = this.all(), was = all[graph] || [];
    all[graph] = was.filter(one => one.when !== when);
    if (all[graph].length === was.length) return;
    G.touch.kept(HISTORY, {}).set(all);
    for (const heard of listeners) heard();
  },
};
const listeners = new Set();
// The property groups, by graph: what core/groups.js decides, kept on this computer (the window's local storage).
/* Groups made in 0.5.17 are carried over once, for the graph they were made in, where none are kept for it yet: 0.5.17 kept them
   under 'structure-groups:' and the graph's name, in the same shape, in the storage this window shares with the plugin's frame.
   The old entry is left as it is. A graph's record stays, empty, once its last group is taken away, so it is not carried again. */
const OLD = 'structure-groups:';
const kept = {
  read(graph) {
    const all = G.touch.kept(GROUPS, {}).get(), now = all && typeof all === 'object' ? all[graph] : undefined;
    const carried = graph ? G.groups.carry(now, G.touch.kept(OLD + graph, null).get()) : null;
    if (carried) { this.write(graph, carried); return carried; }
    return G.groups.clean(now);
  },
  write(graph, g) { const was = G.touch.kept(GROUPS, {}).get(), all = was && typeof was === 'object' ? { ...was } : {}; all[graph] = g; G.touch.kept(GROUPS, {}).set(all); },
};
const saidHtml = said => said.map(([kind, text]) => kind ? `<span class="lk-${kind}">${G.esc(text)}</span>` : G.esc(text)).join('');
/* A line of History as columns (the owner, 4 December 2026: "organize it so both are clear and one is not faded"): what
   happened (its first word, with the word that completes it: Put on, Took off), the thing it happened to, and where or into
   what. Read from the line's words as they were kept, so the lines kept before read the same way. */
const JOINS = new Set([', ', ' and ']), ACT_ICON = { Took: 'x', Put: 'plus', Tagged: 'plus', Made: 'plus', Moved: 'move', Copied: 'copy', Renamed: 'rename', Merged: 'merge', Deleted: 'bin' };
const saidColumns = said => {
  const first = said[0] && !said[0][0] ? said[0][1].trim() : '', [verb, ...more] = first.split(' ');
  let i = said[0] && !said[0][0] ? 1 : 0; while (i < said.length && (said[i][0] || JOINS.has(said[i][1]) || / part of $/.test(said[i][1]))) i++;
  const thing = [...(more.length ? [['', `${more.join(' ')} `]] : []), ...said.slice(said[0] && !said[0][0] ? 1 : 0, i)]; let where = said.slice(i), act = verb || 'Changed';
  if (verb === 'Put' && where[0]?.[1] === ' on ') { act = 'Put on'; where = where.slice(1); }
  else if (verb === 'Took' && where[0]?.[1] === ' off ') { act = 'Took off'; where = [['', 'from '], ...where.slice(1)]; }
  else if (where[0] && !where[0][0]) where = [['', where[0][1].trimStart()], ...where.slice(1)];
  return { act, icon: ACT_ICON[verb] || 'rename', thing, where };
};
const names = (list, kind) => list.flatMap((one, i) => [...(i ? [['', i === list.length - 1 ? ' and ' : ', ']] : []), [kind, one]]);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
G.part({
  key: 'ontology', title: 'Ontology', about: 'Your tags and properties, on a page of their own and as an outline in the right sidebar. A press on a name goes to its page; a press beside it shows the tag’s lines; a line at the top makes a new tag.',
  start(base) {
    base.style('ontology', `
.lk-row[data-drop="into"] > .lk-line { background: var(--lk-lit); border-radius: var(--lk-corner); }
[data-drop="into"].lk-rel { box-shadow: inset 0 0 0 1.5px var(--lk-line); border-radius: var(--lk-corner); }
.lk-ontology { padding: 4px 4px 16px 22px; }
.lk-ontology > .lk-rel { position: relative; }
.lk-ontology .lk-rows > .lk-row[style*="overflow"] { overflow: visible !important; clip-path: inset(0 0 0 -40px); }   /* a row rolling shut or out keeps its tick box, which hangs left of it, as the table's rows do */
.lk-ontology .lk-row:not([data-kids="1"]) > .lk-fold { visibility: hidden; }   /* nothing opens under a tag or a property here; a tag with tags under it folds, as a bullet does */
.lk-ontology .lk-row[data-kids="1"]:not([data-shut="1"]) > .lk-fold svg { transform: rotate(90deg); }
.lk-ontology .lk-row[data-shut="1"] > .lk-fold svg { transform: none; }
.lk-ontology .lk-row[data-shut="1"] > .lk-line > .lk-bul::before { box-shadow: 0 0 0 4.8px var(--lk-bullet-ring); }   /* folded: the ring Logseq puts round a folded bullet */
.lk-ontology .lk-row:not([data-shut="1"]) > .lk-line > .lk-bul.lk-folded:not(:hover)::before { box-shadow: none; }   /* the ring says only that tags are folded away here, never that the tag's page has lines (the owner, 28 November 2026) */
.lk-ontology .lk-row.lk-chosen > .lk-line:is(:focus-visible, :hover) { background: var(--lk-wash); }   /* lit only where the keys or the pointer are: a row left chosen keeps its lines, not a wash (the owner's marked page, 26 Nov) */
/* A row as Ontology drew it before the rebuild (the owner, 26 November 2026: "I prefer this line style of before and non bold for
   all of these.. there should also be line with bullets like normal"): the name at the small size and in no tag bold, the count in
   a column at the area's right edge, the rows close; a hairline from each tag's bullet down along the tags under it, as Logseq's
   own outline has. */
.lk-ontology .lk-list > .lk-rows > .lk-row .lk-words { font-size: ${G.outline.SIZE}; font-weight: 400; }
.lk-ontology .lk-list > .lk-rows > .lk-row > .lk-line { padding-block: ${G.outline.PAD}px; line-height: ${G.outline.LEAD}px; }   /* a line of the one outline of tags (G.outline), as a menu of tags draws it */
.lk-ontology .lk-line > .lk-num { margin-left: auto; padding-left: 12px; color: var(--lk-quiet); }   /* the counts are read here (the number is the point, grammar.md): the quiet grey, never the grey of what is off or empty */
.lk-ontology .lk-list[data-face="tag"] > .lk-rows > .lk-row { padding-left: calc(var(--lk-depth, 0) * ${G.outline.STEP}px); }   /* the one outline of tags (G.outline): Logseq's own step between levels, so a fold arrow stands clear of the guide line of the tag above (the owner, 26 November 2026) */
.lk-ontology .lk-list[data-face="tag"] > .lk-rows > .lk-row:not([style*="--lk-depth: 0;"]) { background: ${G.outline.guides(25.5)} 0 0 / calc(var(--lk-depth, 0) * ${G.outline.STEP}px - 3px) 100% no-repeat; }   /* one hairline under each tag the row sits under, through its bullet's middle (25.5 in, a step) */
.lk-ontology .lk-line .lk-words { cursor: pointer; }
/* Where the outline is narrow (the right sidebar, as every list there, node/line.js), it steps in less: G.outline.NARROW, the
   least step at which a fold arrow still stands clear of the hairline of the tag above (the owner, 26 November 2026), so a tag's
   name has more room beside its count (F194, F182, F249 of the rundown). The arrow, the bullet and the words keep the page's
   distances to each other, the three standing on the edge the arrow's gutter ends on, as every narrow list's bullet does, and the
   hairline under each tag above runs through that tag's bullet (18 in from its row's edge). A name gives way between its words
   and is never cut: where a word of it cannot stand beside its count, the count goes after it on the next line, at the count's
   edge, as a wrapped tag goes to the next line. The page and its areas keep Logseq's own step, as do a menu of tags and
   Search's kinds. */
@container lk-list (max-width: 300px) {
  .lk-ontology.lk-map .lk-list[data-face="tag"] > .lk-rows > .lk-row > .lk-fold, .lk-ontology.lk-map .lk-list[data-face="tag"] > .lk-rows > .lk-row > .lk-line > .lk-bul { left: 0; margin-left: 0; }   /* an area of the page is often this narrow, and keeps Logseq's step: its arrow and bullet stay where its hairlines run (the narrow lists' step out left them 8 beside the lines) */
  .lk-ontology:not(.lk-map) .lk-list[data-face="tag"] > .lk-rows > .lk-row { padding-left: calc(var(--lk-depth, 0) * ${G.outline.NARROW}px); }
  .lk-ontology:not(.lk-map) .lk-list[data-face="tag"] > .lk-rows > .lk-row:not([style*="--lk-depth: 0;"]) { background: ${G.outline.guides(18, G.outline.NARROW)} 0 0 / calc(var(--lk-depth, 0) * ${G.outline.NARROW}px - ${G.outline.NARROW - 19}px) 100% no-repeat; }
  .lk-ontology:not(.lk-map) .lk-list[data-face="tag"] > .lk-rows > .lk-row > .lk-line { margin-left: -8px; }
  .lk-ontology:not(.lk-map) .lk-list[data-face="tag"] > .lk-rows > .lk-row > .lk-line > .lk-bul { left: 0; }
  .lk-ontology .lk-list[data-face="tag"] > .lk-rows > .lk-row > .lk-line { flex-wrap: wrap; row-gap: 0; }   /* on the page too: an area as narrow as this, with the tag's properties put away, broke a name inside a word (0.69.0) */
  .lk-ontology .lk-list[data-face="tag"] > .lk-rows > .lk-row > .lk-line > .lk-words { flex: 1 1 min-content; overflow-wrap: normal; word-break: normal; }   /* a name is never cut nor broken inside a word: where its longest word cannot stand beside the count, the count goes to the next line (F249) */
}
.lk-page { padding: 0 0 48px; }
.lk-page-title { font-size: var(--ls-page-title-size, 2rem); font-weight: 600; line-height: 1.25; margin: 0 0 18px; color: var(--lk-text); }
.lk-map { --lk-ground: var(--lk-paper); padding-left: 10px; display: flex; flex-wrap: wrap; align-items: center; column-gap: 8px; }
.lk-map > .lk-add { order: 1; flex: 1 1 180px; max-width: 362px; position: static; margin-left: 0; padding-left: 0; background: none; }   /* one line, no box: the same width as its underline */   /* on its own page the line that adds scrolls with the page */
.lk-map > .lk-props-show { order: 2; margin: 0 0 12px auto; font-size: var(--lk-line-size); }   /* beside the line where there is room, under it where there is not: never over it (found by hand); at the row of actions' size */
.lk-ontology:not([data-tab="tags"]) > .lk-props-show { display: none; }   /* the tag's properties stand on Tags only */
.lk-map > .lk-ask { flex: 0 0 100%; min-width: 0; margin-right: max(0px, calc(100% - 420px)); }   /* a box takes its line to itself: narrower than the line, it left room beside it, and the outline and the tag's properties were squeezed into it, one over the other (the owner's picture, 7 December 2026) */
.lk-map > .lk-rel { order: 6; flex: 0 0 100%; min-width: 0; }
.lk-ontology > .lk-onto-props { display: none; }
.lk-map.lk-has-props[data-tab="tags"] > .lk-rel { flex: 1 1 0; align-self: flex-start; }
.lk-map.lk-has-props[data-tab="tags"] > .lk-onto-props { display: block; order: 6; flex: 0 0 300px; min-width: 0; align-self: flex-start; position: sticky; top: 12px; margin-top: 22px; padding: 2px 0 10px 16px; border-left: 1px solid var(--lk-hair); font-size: var(--lk-line-size); max-height: calc(100vh - 120px); overflow-y: auto; }
.lk-op-head { display: flex; align-items: center; gap: 8px; padding: 2px 0 6px 0; }
.lk-op-title.lk-op-row { flex: 1 1 auto; min-width: 0; width: auto; font-weight: 600; overflow-wrap: anywhere; }
.lk-op-shut { flex: none; width: 22px; height: 22px; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-off); font-size: 16px; line-height: 1; cursor: pointer; }
.lk-op-shut:hover { background: var(--lk-wash); color: inherit; }
.lk-op-group { padding: 8px 8px 2px; font-size: var(--lk-small); color: var(--lk-off); user-select: none; }
.lk-op-row { display: flex; align-items: baseline; gap: 10px; width: 100%; padding: 3px 8px 4px; border: 0; border-radius: var(--lk-corner); background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.lk-op-row:hover, .lk-op-row:focus-visible { background: var(--lk-wash); outline: none; }
.lk-op-name { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
.lk-op-holds { flex: none; max-width: 40%; font-size: var(--lk-small); color: var(--lk-off); text-align: right; }
.lk-op-fill { flex: none; min-width: 44px; font-size: var(--lk-small); color: var(--lk-off); text-align: right; font-variant-numeric: tabular-nums; }
.lk-op-seldom .lk-op-name { color: var(--lk-off); }   /* seldom filled on this tag (core/tags.js seldom): its name as faint as what it holds */
.lk-op-note { margin-top: 10px; font-size: var(--lk-small); color: var(--lk-off); }
.lk-op-line { display: flex; align-items: center; }
.lk-op-line > .lk-op-row { flex: 1 1 auto; min-width: 0; width: auto; }
.lk-op-off { flex: none; width: 20px; height: 22px; margin-left: 2px; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-off); font-size: 15px; line-height: 1; cursor: pointer; opacity: 0; transition: opacity var(--lk-fade); }
.lk-op-line:hover > .lk-op-off, .lk-op-off:focus-visible { opacity: 1; }
.lk-op-off:hover { background: var(--lk-wash); color: inherit; }
.lk-op-add { display: flex; align-items: center; gap: 6px; width: 100%; margin-top: 2px; padding: 3px 8px 4px; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-off); font: inherit; text-align: left; cursor: pointer; }
.lk-op-add:hover, .lk-op-add:focus-visible { background: var(--lk-wash); color: inherit; outline: none; }
.lk-op-none { padding: 3px 8px 4px; color: var(--lk-off); }
.lk-op-hint { padding: 4px 8px; color: var(--lk-off); font-size: var(--lk-small); }
@keyframes lk-op-in { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }
.lk-op-fresh > * { animation: lk-op-in .2s ease-out both; }
@media (prefers-reduced-motion: reduce) { .lk-op-fresh > * { animation: none; } }
/* The tag's properties come in from the right and go out to it, the outline standing still (the owner, 8 December 2026: "make
   the properties pane have motion as it comes in and out"): only on the press, not when the page opens. */
@keyframes lk-props-in { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; } }
@keyframes lk-props-out { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateX(16px); } }
.lk-map.lk-props-coming[data-tab="tags"] > .lk-onto-props { animation: lk-props-in .18s ease-out .1s both; }   /* after the areas have mostly gone left: at once, they faded in over the last area as it passed (found by recording) */
.lk-map.lk-props-going[data-tab="tags"] > .lk-onto-props { animation: lk-props-out .14s ease-in both; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .lk-map > .lk-onto-props { animation: none !important; } }
.lk-map > .lk-rel { display: grid; grid-template-columns: repeat(2, minmax(232px, 340px)); justify-content: space-between; gap: 56px 44px; align-items: start; padding: 26px 26px 0 20px; container-type: normal; }   /* one left edge: the title, the line that adds and the top tags' dots (the owner's marked page, 26 Nov) */   /* the columns are counted as the areas are drawn */
.lk-map > .lk-rel > .lk-list { container: lk-list / inline-size; min-width: 0; }
.lk-joins { position: absolute; left: 0; top: 0; pointer-events: none; overflow: visible; }
.lk-joins { color: var(--lk-text); }
.lk-joins path { fill: none; stroke: currentColor; stroke-opacity: .5; stroke-width: 1; }   /* a hairline in the quiet grey, in light and dark alike */
.lk-ontology:not(.lk-map) > .lk-rel { padding-right: 20px; }   /* room at the right for the bracket of a tag's lines */
/* The tabs, as before the rebuild: an icon and a word each, the one in force in the ink with a line under it (the library's tab). */
.lk-onto-tabs { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 24px; margin: 0 0 14px; font-size: var(--lk-line-size); }
.lk-onto-tabs > .lk-tab { display: inline-flex; align-items: center; gap: 6px; padding: 3px 0 7px; line-height: 1.35; }
.lk-onto-tabs > .lk-tab svg, .lk-onto-acts .lk-btn svg { width: var(--lk-mark-box); height: var(--lk-mark-box); flex: none; }   /* a mark before a word: the library's box for one */
.lk-map > .lk-onto-tabs { order: 0; flex: 0 0 100%; }
.lk-ontology:is([data-tab="history"], [data-tab="tidy"]) > .lk-add { display: none; }   /* the one line to type in: New tag on Tags, Find a property on Properties */
.lk-ontology .lk-trow > .lk-ask-gone { grid-column: 1 / -1; box-sizing: border-box; max-width: min(420px, 100cqi); position: sticky; left: 0; }
.lk-ontology .lk-table { container-type: inline-size; }   /* what the question measures itself by: the room the table's box shows, past its tick boxes */   /* the question before a delete, under the whole of a table's row, and never wider than the room the table's box shows, nor carried out of it when the table scrolls sideways (F242 of the rundown) */
.lk-ontology:is([data-tab="history"], [data-tab="tidy"]) > :is(.lk-rel, .lk-onto-acts, .lk-ask) { display: none; }
.lk-ontology:not([data-tab="history"]) > .lk-history { display: none; }
.lk-ontology:not([data-tab="tidy"]) > .lk-tidy { display: none; }
/* To tidy: what does not hang together, each kind under its heading, the lines in a list with a hairline over it and under each
   line, as in the Properties tab (the owner, 7 December 2026, "yes" to that layout). */
.lk-tidy { max-width: 860px; font-size: var(--lk-line-size); line-height: var(--lk-line-lead); }
.lk-map > .lk-tidy { order: 7; flex: 0 0 100%; }
.lk-tidy-group + .lk-tidy-group { margin-top: 22px; }
.lk-tidy-head { margin: 0 0 6px; font-weight: 600; }
.lk-tidy-head > span { margin-left: 6px; color: var(--lk-quiet); font-weight: 400; font-variant-numeric: tabular-nums; }
.lk-tidy-list { border-top: 1px solid var(--lk-hair); }
.lk-tidy-row { display: flex; align-items: center; gap: 12px; box-sizing: border-box; min-height: 30px; padding: 3px 0; border-bottom: 1px solid var(--lk-hair); }
.lk-tidy-say { flex: 1; min-width: 0; }
.lk-tidy-to, .lk-tidy-quiet { color: var(--lk-quiet); }
.lk-tidy-on { margin-left: 6px; color: var(--lk-quiet); font-size: var(--lk-small); }
.lk-tidy-line { display: inline; padding: 2px 6px; margin: 0 -6px; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-text); font: inherit; text-align: left; cursor: pointer; -webkit-box-decoration-break: clone; box-decoration-break: clone; }   /* a name that opens its page: the wash past its words, its place in the line as plain words */
.lk-tidy-line:hover, .lk-tidy-line:focus-visible { background: var(--lk-wash); outline: none; }
.lk-tidy .lk-tidy-make, .lk-tidy .lk-tidy-not { flex: none; margin-left: auto; }
.lk-tidy .lk-tidy-make + .lk-tidy-not { margin-left: 0; }   /* the line's own press, then Not this at the line's end, both always on show (the owner, 10 December 2026: "don't have things appear on hover. always have them"; Not this came under the pointer before) */
.lk-tidy .lk-tidy-not { color: var(--lk-quiet); }
.lk-tidy .lk-tidy-make.lk-del { padding: 4px 12px; }
/* The arrow before a line shows the bullets the line is about, under it (the owner, 10 December 2026: "show the bullets you are
   referencing … as below you just unfold"): always on show, the thin arrow of every list, turned down while they show. A line
   with no bullets to show keeps the arrow's room, so the names stand on one edge. */
.lk-tidy-fold { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 24px; margin: 0 -8px 0 -4px; padding: 0; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-quiet); }
button.lk-tidy-fold { cursor: pointer; }
button.lk-tidy-fold:hover, button.lk-tidy-fold:focus-visible { color: var(--lk-text); background: var(--lk-wash); outline: none; }
.lk-tidy-fold svg { width: 14px; height: 14px; transition: transform var(--lk-fade); }
.lk-tidy-fold[aria-expanded="true"] svg { transform: rotate(90deg); }
.lk-tidy-under { padding: 2px 0 8px 14px; border-bottom: 1px solid var(--lk-hair); }
/* On the page a line's bullets stand in a panel at the right, as a tag's properties do on Tags, and wider than there (the
   owner, 10 December 2026: "the side panel could show much more bullets. go with that. the width can be bigger than the tags
   page since tidy up is just one column"). The panel takes two fifths of the page, 280 at least and 600 at most (a tag's
   properties take 300); the list keeps its full width where the window has room for both, so nothing in it moves as the
   panel comes, and in a narrower window it takes what is left. In the sidebar the bullets stay under their line. */
.lk-ontology > .lk-tidy-side { display: none; }
.lk-map.lk-tidy-open[data-tab="tidy"] > .lk-tidy { flex: 1 1 0; min-width: 0; align-self: flex-start; }
.lk-map.lk-tidy-open[data-tab="tidy"] > .lk-tidy-side { display: block; order: 7; flex: 0 0 clamp(280px, 40%, 600px); min-width: 0; box-sizing: border-box; align-self: flex-start; position: sticky; top: 12px; margin-left: 16px; padding: 0 0 10px 4px; border-left: 1px solid var(--lk-hair); font-size: var(--lk-line-size); max-height: calc(100vh - 120px); overflow-y: auto; }
.lk-tidy-side-head { display: flex; align-items: center; gap: 8px; margin: 0 0 6px; min-height: 30px; padding-left: 22px; }   /* its words on the edge of the lists' names under it, the room before them the lists' fold arrows' */
.lk-tidy-side-say { flex: 1; min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
.lk-tidy-side-shut { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-quiet); cursor: pointer; }
.lk-tidy-side-shut:hover, .lk-tidy-side-shut:focus-visible { color: var(--lk-text); background: var(--lk-wash); outline: none; }
.lk-tidy-side-shut svg { width: 14px; height: 14px; }
/* Where the list is narrow (beside the panel in a window that is not wide, or in the sidebar), a line's why goes under its
   names, whole, where before it broke off after a word or two beside them. */
.lk-tidy { container-type: inline-size; }
@container (max-width: 560px) { .lk-tidy-say > .lk-tidy-on { display: block; margin-left: 0; } }
.lk-tidy-row.lk-lit { background: var(--lk-wash); box-shadow: -6px 0 0 var(--lk-wash), 6px 0 0 var(--lk-wash); }   /* the line whose bullets the panel shows */
.lk-tidy-peek { flex: none; display: inline-flex; align-items: center; gap: 4px; box-sizing: border-box; min-width: 52px; height: 26px; margin: 0 -6px 0 0; padding: 0 8px; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-quiet); font: inherit; font-variant-numeric: tabular-nums; }   /* at the line's end, after Not this: the panel at the right, with how many bullets it holds */
button.lk-tidy-peek { cursor: pointer; }
button.lk-tidy-peek:hover, button.lk-tidy-peek:focus-visible { color: var(--lk-text); background: var(--lk-wash); outline: none; }
.lk-tidy-peek svg { flex: none; width: 15px; height: 15px; }
.lk-tidy-row.lk-lit .lk-tidy-peek { color: var(--lk-text); }
.lk-map.lk-tidy-coming > .lk-tidy-side { animation: lk-props-in .18s ease-out both; }
@media (prefers-reduced-motion: reduce) { .lk-map > .lk-tidy-side { animation: none !important; } }
.lk-tidy-under:empty { min-height: 28px; }
.lk-tidy-slot:empty { display: none; }
.lk-tidy-slot > .lk-ask { margin: 8px 0 12px; }
.lk-tidy-more { display: block; width: 100%; box-sizing: border-box; min-height: 30px; padding: 3px 0; border: 0; border-bottom: 1px solid var(--lk-hair); background: none; color: var(--lk-quiet); font: inherit; font-size: var(--lk-small); text-align: left; cursor: pointer; }
.lk-tidy-more:hover, .lk-tidy-more:focus-visible { color: var(--lk-text); outline: none; }
.lk-tidy-list > .lk-ask { margin: 8px 0 12px; }   /* what a press would change opens under its line */
.lk-tidy .lk-tag { font-family: var(--lk-tag-face); --lk-kind: var(--lk-kind-tag); }
.lk-tidy .lk-prop { --lk-kind: var(--lk-kind-property); }
.lk-tidy-say :is(.lk-tag, .lk-prop) { color: var(--lk-text); }   /* the names as dark as History's */
.lk-tidy :is(.lk-tag, .lk-prop)::before { content: ""; display: inline-block; width: 14px; height: 14px; vertical-align: -2px; margin-right: 2px; background: var(--lk-quiet); -webkit-mask: var(--lk-kind) center / 100% 100% no-repeat; mask: var(--lk-kind) center / 100% 100% no-repeat; }
/* The row of actions: what the ticked rows can take, each press waiting faintly until it can be pressed (disabled). */
.lk-onto-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; max-height: 120px; margin: 2px 0 10px; font-size: var(--lk-line-size); transition: opacity var(--lk-fade-show), max-height var(--lk-fade-show), margin var(--lk-fade-show), visibility 0s; }
.lk-onto-acts:not([data-on]) { max-height: 0; margin-top: 0; margin-bottom: 0; overflow: hidden; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity var(--lk-fade-show), max-height var(--lk-fade-show), margin var(--lk-fade-show), visibility 0s .28s; }   /* no row of actions until something is ticked: it opens and fades in, and closes the same way */
.lk-map > .lk-onto-acts { order: 4; flex: 0 0 100%; margin-left: -8px; }
.lk-onto-acts > .lk-said { margin: 0 8px; white-space: nowrap; font-weight: 400; }   /* no heavier than the tags it is about */
.lk-onto-acts > .lk-btn { gap: 8px; }
/* A tick box on every row, in one column at the area's left edge whatever the row's depth; drawn as the library's tick box
   (lk-tick). Hidden at rest: the pointer over that column shows the whole column, fading in (the owner, 6 December 2026: "Have
   checkboxes appear on hover but make sure it is only right above them. do whole column"), and once one is ticked every box
   stays. The keys show it too: Space ticks the row the keys are on. */
.lk-ontology .lk-rel :is(.lk-rows > .lk-row, .lk-trow) > input.lk-tick { opacity: 0; transition: opacity var(--lk-fade-show); }
.lk-ontology .lk-rel :is([data-ticks], .lk-table[data-ticks]) :is(.lk-rows > .lk-row, .lk-trow) > input.lk-tick, .lk-ontology[data-ticking] .lk-rel :is(.lk-rows > .lk-row, .lk-trow) > input.lk-tick, .lk-ontology .lk-rel input.lk-tick:is(:focus-visible, :checked) { opacity: 1; }
.lk-ontology .lk-rows > .lk-row { position: relative; }
.lk-ontology .lk-rows > .lk-row > input.lk-tick[type=checkbox] { position: absolute; grid-area: auto; left: -20px; top: ${G.outline.PAD + G.outline.LEAD / 2}px; margin: 0; transform: translateY(-50%); }   /* grid-area auto: placed against the row's own edge, not its indented column; its middle on the middle of the row's first line, whatever the tick box's size */
.lk-ontology .lk-rel { padding-left: 20px; }
/* A name renamed in place: the line gives way to a field with the name in it. */
.lk-row.lk-renaming > .lk-line { display: none; }
.lk-row > .lk-rename { grid-column: 2 / -1; box-sizing: border-box; width: auto; min-width: 0; height: var(--lk-line-h); margin: 0 0 0 calc(var(--lk-mark-box) + var(--lk-mark-gap)); padding: 0; border: 0; border-bottom: 1px solid var(--lk-text); border-radius: 0; background: none; box-shadow: none; outline: 0; color: var(--lk-text); font-size: var(--lk-words-size); }   /* the name where it stood, underlined while it is written, as before */
.lk-list[data-face="tag"] .lk-row > .lk-rename { font-family: var(--lk-tag-face); }
/* The merge, said once before it is made: the tags as tags, a few nodes as they will read. */
.lk-ask .lk-tag { font-family: var(--lk-tag-face); }
.lk-ask :is(.lk-tag, .lk-prop).lk-going { color: var(--lk-going); text-decoration: line-through; text-decoration-thickness: 1.5px; }   /* what goes, struck through in red, as anywhere a change is shown */
.lk-ask :is(.lk-tag, .lk-prop).lk-coming { color: var(--lk-coming); }
.lk-onto-acts > [data-act="merge"] svg { transform: rotate(180deg); }   /* two into one, downward, as the old mark had it */
.lk-ask .lk-merge-node { text-decoration: underline; text-decoration-color: var(--lk-link); text-underline-offset: 3px; }
.lk-map > .lk-ask { order: 5; }
.lk-ontology:not([data-tab="tags"]):not([data-tab="props"]) > .lk-merge { display: none; }
/* History: what was changed here, newest first. */
/* History in columns: when, what happened (a small picture before its word), to what, where or into what, and the way back
   at the end of the line. Each name in the face of its kind with the kind's mark before it; no word heavier or fainter than
   another but the hour and why a line has no way back; the day said once over its lines. */
.lk-history { display: grid; grid-template-columns: max-content max-content fit-content(36%) minmax(0, 1fr) fit-content(26%); column-gap: 20px; row-gap: 6px; align-items: baseline; max-width: 860px; font-size: var(--lk-line-size); line-height: var(--lk-line-lead); }
.lk-map > .lk-history { order: 7; flex: 0 0 100%; }
.lk-history > .lk-none { grid-column: 1 / -1; }
.lk-history-day { grid-column: 1 / -1; color: var(--lk-quiet); font-size: var(--lk-small); }
.lk-history-day:not(:first-child) { margin-top: 12px; }
.lk-history-line { display: contents; }
.lk-history-when { color: var(--lk-quiet); font-variant-numeric: tabular-nums; }
.lk-history-act { white-space: nowrap; }
.lk-history-act::before { content: ""; display: inline-block; width: 14px; height: 14px; vertical-align: -2px; margin-right: 6px; background: currentColor; -webkit-mask: var(--lk-ic) center / contain no-repeat; mask: var(--lk-ic) center / contain no-repeat; }
.lk-history :is(.lk-tag, .lk-prop) { color: var(--lk-text); }
.lk-history .lk-tag { font-family: var(--lk-tag-face); --lk-kind: var(--lk-kind-tag); }
.lk-history .lk-prop { --lk-kind: var(--lk-kind-property); }
.lk-history :is(.lk-tag, .lk-prop)::before { content: ""; display: inline-block; width: 14px; height: 14px; vertical-align: -2px; margin-right: 2px; background: var(--lk-quiet); -webkit-mask: var(--lk-kind) center / 100% 100% no-repeat; mask: var(--lk-kind) center / 100% 100% no-repeat; }
.lk-history-back { display: flex; justify-content: flex-end; min-width: 20px; }
.lk-history-back .lk-undo { margin: 0; }
.lk-history-why { color: var(--lk-quiet); font-size: var(--lk-small); text-align: right; }   /* why a line has no Undo */
/* The table of properties: across the page's whole width, its tick boxes on the same left edge as the tags' (node/table.js). */
.lk-ontology[data-tab="props"] > .lk-rel { display: block; padding-left: 0; }
.lk-ontology:not(.lk-map)[data-tab="props"] > .lk-rel { padding-right: 0; }
.lk-ontology .lk-table a.lk-prop { color: var(--lk-text); font-size: var(--lk-line-size); text-decoration: none; text-underline-offset: 3px; }   /* a property's name in its typewriter face is told already: the line under it comes only under the pointer (the owner, 4 December 2026) */
.lk-ontology .lk-table a.lk-prop:hover { text-decoration: underline; text-decoration-color: var(--lk-link); text-decoration-thickness: var(--lk-link-width); }
.lk-trow.lk-renaming > .lk-td:first-of-type > .lk-words { display: none; }
.lk-tgroup.lk-renaming > .lk-tgroup-words { display: none; }
.lk-tgroup > .lk-rename { box-sizing: border-box; width: auto; min-width: 0; height: 22px; margin: 0; padding: 0; border: 0; border-bottom: 1px solid var(--lk-text); border-radius: 0; background: none; box-shadow: none; outline: 0; color: var(--lk-text); font: inherit; font-weight: 500; }   /* the group's name where it stood, underlined while it is written, as a row's */
/* New group: the library's line that adds, at the table's foot, its words on the edge of the properties' names. */
.lk-groups-foot { padding: 12px 0 0 38px; }
.lk-groups-foot > .lk-add { position: static; max-width: 362px; margin-bottom: 0; }
.lk-map > .lk-groups-foot { order: 6; flex: 0 0 100%; }
.lk-trow .lk-td > .lk-rename { flex: 1 1 auto; box-sizing: border-box; width: auto; min-width: 0; height: 22px; margin: 0; padding: 0; border: 0; border-bottom: 1px solid var(--lk-text); border-radius: 0; background: none; box-shadow: none; outline: 0; color: var(--lk-text); font-family: var(--lk-prop-face); font-size: var(--lk-line-size); }`);
    // What was changed is told to History once, whichever place it was changed in; Move values tells its moves here too.
    /* uuid: the node the Undo arrow was just set after for this change. Its line of History carries the arrow too, while it is
       the newest line and the arrow stands; a change heard later lets the line go (the arrow itself goes by the library's own
       hearing, and another part may since have set one for the same node). */
    const graph = () => G.read.graph().catch(() => '');
    let standing = null;   // { uuid, when, set, graph }: the line of History the arrow that stands belongs to
    const did = async (said, uuid = '', back = null) => {
      const when = Date.now(), mine = uuid ? { uuid: String(uuid).toLowerCase(), when, set: when, graph: '' } : null;
      if (mine) standing = mine;
      const name = await graph();
      if (mine) mine.graph = name;
      history.add(name, said, when, back);
    };
    /* Each line of History keeps its way back (F84 of the rundown, 28 November 2026): a move, a rename, a property put on a tag or
       taken off, the tags a property's values must have. Its Undo writes back what was, and only where everything the change
       touched still stands as the change left it (a page given a tag from To tidy among them); where something was changed again since, the line says so. A change that
       Logseq's Undo alone can bring back (a merge, a property deleted) is taken back only while it is the last change, by the
       arrow; a tag deleted with what it held cannot be brought back; values moved are taken back from Move values' own line. */
    const LAST = 'undone only as the last change';
    const ways = {
      async ctx() { G.read.forget(); const tags = await G.read.tags(); return { tags, byUuid: new Map([...tags.values()].map(tag => [String(tag.uuid).toLowerCase(), tag])), props: await G.read.properties() }; },
      async read(puts, ctx) {   // what each thing the change touched is now; ctx: the tags and properties read once for many lines
        const { tags, byUuid, props } = ctx || await ways.ctx();
        const title = uuid => { const low = String(uuid).toLowerCase(); return byUuid.get(low)?.title ?? [...props.values()].find(prop => String(prop.uuid).toLowerCase() === low)?.title; };
        const now = [];
        for (const put of puts) {
          if (put.tag) { const tag = byUuid.get(String(put.tag).toLowerCase()); now.push(tag ? tag.parents.map(id => tags.get(id)?.uuid).filter(Boolean) : null); }
          else if (put.rename) now.push(title(put.rename) ?? null);
          else if (put.gives) now.push(await G.read.gives(put.gives));
          else if (put.range) now.push(await G.read.rangeOf(put.range));
          else if (put.tagged) now.push((await G.read.q(`[:find ?u :where [?p :block/uuid #uuid "${put.tagged}"] [?p :block/tags ?t] [?t :block/uuid ?u]]`)).map(([u]) => String(u).toLowerCase()));
          else now.push(null);
        }
        return now;
      },
      same: (a, b) => { const low = one => typeof one === 'string' ? one.toLowerCase() : one; if (!Array.isArray(a) || !Array.isArray(b)) return low(a) === low(b); const bb = b.map(low); return a.length === b.length && a.every(one => bb.includes(low(one))); },
      // Whether the change still stands whole: each thing as the change left it.
      async stands(puts, ctx) {
        const now = await ways.read(puts, ctx);
        return puts.every((put, i) => now[i] != null && (put.gives ? now[i].includes(put.prop) === put.on : put.tagged ? now[i].includes(String(put.with).toLowerCase()) : ways.same(now[i], put.now)));
      },
      async take(puts) {
        if (!(await ways.stands(puts))) throw Object.assign(new Error('it was changed again since, so it was not taken back'), { plain: true });
        for (const put of [...puts].reverse()) {
          if (put.tag) { const [first, ...more] = put.was; await G.write.moveTag(put.tag, first || '', put.now); for (const other of more) await G.write.moveTag(put.tag, other, []); }
          else if (put.rename) await G.write.rename(put.rename, put.was);
          else if (put.gives) { const [now] = await ways.read([put]); await G.write.tagProperties(put.gives, put.on ? now.filter(id => id !== put.prop) : [...now, put.prop]); }
          else if (put.range) await G.write.range(put.range, put.was);
          else if (put.tagged) await G.write.untag(put.tagged, put.with);   // a page given a tag from To tidy
        }
      },
    };
    base.onStop(G.touch.changed(() => { if (standing && Date.now() - standing.set > 2000) standing = null; }));
    /* A change taken back whole with its arrow, wherever the arrow stood (the row, History's line, the bottom right), loses its
       line in History: the library tells of the press once it has finished (G.undo.taken). Where the Undo stopped part of
       the way, the line stays. */
    base.onStop(G.undo.taken((uuid, whole) => { const mine = standing; if (!mine || mine.uuid !== uuid) return; standing = null; if (whole) history.drop(mine.graph, mine.when); }));
    G.tending = { did: said => did(said, '', { why: 'undone from Move values’ own line' }) };
    // A tag or a property deleted, from Ontology or from any other row that shows one: its line in History.
    base.onStop(G.ask.removed(({ kind, gone, arrow }) => did([['', 'Deleted '], ...names(gone, kind === 'tag' ? 'tag' : 'prop')], arrow, { why: arrow ? LAST : 'what it held cannot come back' })));
    /* One drawing for both places. In the sidebar: one outline. On the page: every top tag an area of its own, side by side,
       so the lines between tags run in the gaps and over the band above the areas. A drawing that fails is said in the console
       and left empty: the ground would otherwise try it again at every change of the page. */
    const draw = (holder, wide) => {
      try { return drawing(holder, wide); }
      catch (error) { console.error('Logseq Plugin: Ontology could not be drawn', error); holder.replaceChildren(); return () => {}; }
    };
    const drawing = (holder, wide) => {
      const doc = holder.ownerDocument;
      holder.classList.add('lk-ontology'); holder.classList.toggle('lk-map', wide);
      const place = wide ? 'page' : 'side';
      holder.dataset.tab = tabOf[place];
      holder.innerHTML = `<div class="lk-onto-tabs" role="tablist"></div><div class="lk-onto-acts"></div><div class="lk-rel"></div><aside class="lk-onto-props" aria-label="The tag’s properties"></aside><div class="lk-tidy"></div><aside class="lk-tidy-side" aria-label="The line’s bullets"></aside><div class="lk-history"></div>`;
      const tabsEl = holder.firstElementChild, acts = tabsEl.nextElementSibling, history_ = holder.lastElementChild;
      /* A new tag is made at the top. A name that exists is shown instead of made twice: nothing was written, so the line that
         adds is answered no steps and sets no Undo arrow (an arrow there would take back the last change made anywhere). */
      const offAdd = G.node.adder(holder, 'New tag, or parent/name', async name => {
        if (holder.dataset.tab !== 'tags') return '';
        // "parent/name" makes the tag under another (the owner, 4 December 2026): the parent by its name, or by the one tag the words find.
        const all = [...(await G.read.tags()).values()], named = words => all.find(tag => tag.title.trim().toLowerCase() === words.toLowerCase()), cut = name.indexOf('/');
        if (cut >= 0) {
          const over = name.slice(0, cut).trim(), child = name.slice(cut + 1).trim(), want = over.toLowerCase().split(/\s+/).filter(Boolean);
          const found = named(over) ? [named(over)] : all.filter(tag => G.tags.holds(tag.title.toLowerCase(), want));
          if (!over || !child) { G.say('Type the tag it goes under, a /, then the new tag’s name.'); return { keep: true }; }
          if (found.length !== 1) { G.say(found.length ? `${found.length} tags have “${over}” in their names: type more of the one it goes under.` : `No tag is called “${over}”.`); return { keep: true }; }
          const is = named(child); if (is) { showTag(is); return { uuid: is.uuid, steps: 0 }; }
          const made = await G.write.newTag(child);
          try { await G.write.placeTag(made, found[0].uuid); } catch (error) { if (error && typeof error === 'object') error.steps = 1; throw error; }
          return { uuid: made, steps: 2 };
        }
        const there = named(name);
        if (!there) return G.write.newTag(name);
        showTag(there);
        return { uuid: there.uuid, steps: 0 };
      }, 'The tag could not be made');
      /* On Properties the same line finds a property by its name: what is typed narrows the table, and Enter adds nothing. */
      const field = holder.querySelector(':scope > .lk-add .lk-field');
      let finding = '';
      const LINE = { tags: 'New tag, or parent/name', props: 'Find a property' };
      const lineFor = tab => { if (!field) return; field.value = ''; finding = ''; const words = LINE[tab] || ''; field.placeholder = words; field.setAttribute('aria-label', words); };
      const onFind = () => { if (holder.dataset.tab !== 'props') return; const words = field.value.trim().toLowerCase(); if (words !== finding) { finding = words; list.again(); } };
      const onFindKey = event => { if (holder.dataset.tab !== 'props') return; if (event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); } else if (event.key === 'Escape') holder.ownerDocument.defaultView.setTimeout(onFind, 0); };   // Escape empties the line (the line's own doing): the table is whole again
      field?.addEventListener('input', onFind);
      field?.parentElement.addEventListener('keydown', onFindKey, true);
      const plain = node => ({ ...node, tag: '', tagShown: false, dayShown: 0, day: 0 });
      const rel = holder.querySelector(':scope > .lk-rel');
      tabsEl.after(holder.querySelector(':scope > .lk-add'));   // the line that adds stands under the tabs
      G.moving?.last(holder);   // the lines of the moves of values not let go; none where Move values is switched off
      // A tag moved under another, or to the top: written at once; Logseq's own Undo takes it back. The row keeps the keys.
      /* One move at a time: a second Tab pressed before the outline has been drawn anew would be worked out from where the tag
         stood, not from where it stands (found by hand, 25 November 2026: Tab then Shift-Tab in quick succession left a tag under
         two parents). Until the first move shows, further moves are not taken. */
      let moving = false, waiting = null;   // waiting: the one key pressed while a move was still on its way, taken up when it shows
      const move = async (uuid, to) => {
        if (moving) return;
        moving = true;
        const view = doc.defaultView, done = () => { moving = false; view.clearTimeout(cap); rel.removeEventListener('lk-drawn', shown); if (waiting) { const [id, out] = waiting; waiting = null; view.setTimeout(() => step(id, out), 0); } };
        const shown = () => { if (!writing) { done(); rel.querySelector(`.lk-row[data-uuid="${uuid}"] > .lk-line`)?.focus({ preventScroll: true }); } };
        let writing = true; const cap = view.setTimeout(done, 4000);
        try {
          G.read.forget();
          const tags = await G.read.tags(), tag = [...tags.values()].find(one => one.uuid === uuid);
          if (!tag || to === uuid) { done(); return; }
          rel.addEventListener('lk-drawn', shown);
          const was = tag.parents.map(id => tags.get(id)?.uuid).filter(Boolean);
          const steps = await G.write.moveTag(uuid, to, was);
          if (!steps) { done(); return; }   // it stood there already: nothing was written, so no arrow and no line in History
          G.undo.mark(uuid, steps);   // the faded arrow beside the tag takes the whole move back
          const under = [...tags.values()].find(one => one.uuid === to);
          did(under ? [['', 'Moved '], ['tag', tag.title], ['', ' under '], ['tag', under.title]] : [['', 'Moved '], ['tag', tag.title], ['', ' to the top']], uuid, { puts: [{ tag: uuid, was, now: to ? [to] : [] }] });
          writing = false;
        } catch (error) { done(); if (error?.steps) G.undo.mark(uuid, error.steps); G.write.refused('The tag could not be moved', error); }
      };
      const isTag = row => row.closest('.lk-list')?.dataset.face === 'tag';
      /* The lines between tags, drawn as the released Ontology drew them (the owner, 25 November 2026: "I prefer the style of
         the connecting lines of the old ontology"). A tag is joined to another when its nodes hold, under one of your
         properties, nodes of the other. Each pair is one hairline of its own, in the quiet grey, from the edge of one area at
         its row to the edge of the other at its row, turning on a corner of 6: inside one area a bracket just outside its right
         edge; between neighbouring areas one soft curve across the gap; further apart up to the band above the row of areas,
         across, and down into the other from its left, short of its tick boxes; between rows of areas down the gap at the right of each. Lines never
         cross words. Only the lines of the tag under the pointer or the keys, and of the tags under it, are drawn. */
      let ids = new Map(), lit = '', joins = [], tagIndex = new Map();
      const NS = 'http://www.w3.org/2000/svg', R = 6, NARROW = 232, WIDE = 340, TICKS = 24;
      /* As many areas beside each other as fit at their narrowest, none wider than 340, the room left over in the gaps. Where a
         tag's properties stand at the right, they are one more column of the same row: the room left over is shared evenly by
         the gaps between the areas and the gap before the properties, so the lines between areas have their room and the
         properties do not stand hard against the last area with all the room on the other side (the owner, 5 December 2026,
         of the wide page: "give them enough space for lines but fix the imbalance"). No gap is wider than 240: with fewer
         areas than the page could hold, the row stays together at the left. */
      const GAP = 44, FAR = 240;
      let panelWide = 300;   // the properties' width when last shown
      const columns = () => {
        if (!wide) return;
        const view = doc.defaultView, px = value => parseFloat(value) || 0, css = view.getComputedStyle(rel), padL = px(css.paddingLeft), padR = px(css.paddingRight);
        const lists = rel.querySelectorAll(':scope > .lk-list[data-face="tag"]').length || 1, panel = holder.querySelector(':scope > .lk-onto-props'), beside = !!panel && view.getComputedStyle(panel).display !== 'none';
        const own = { flex: '', columnGap: '', justifyContent: '' };
        let n, top = WIDE;
        /* Beside the properties (their width, or the last one they had): as many areas as fit before them, the room left over
           shared by the gaps between the areas and the gap before the properties. */
        const all = view.getComputedStyle(holder), between = px(all.columnGap), row = holder.getBoundingClientRect().width - px(all.borderLeftWidth) - px(all.borderRightWidth) - px(all.paddingLeft) - px(all.paddingRight) - 1;
        if (beside) panelWide = panel.getBoundingClientRect().width;
        const besideOf = () => {
          /* Widths as drawn, to the fraction (clientWidth and offsetWidth round, half a pixel up at a width such as 1151.6, and then the
             properties went under the outline: the owner, 6 December 2026, "why are properties below. it should always be on right"),
             and a pixel to spare. */
          const span = row - panelWide - padL, inner = span - padR - between;   // span: from the first area's left edge to the properties' rule
          const m = Math.max(1, Math.min(lists, Math.floor((inner + GAP) / (NARROW + GAP))));
          const each = Math.max(NARROW, Math.min(WIDE, (inner - (m - 1) * GAP) / m)), gap = Math.floor(Math.min(FAR, (span - m * each) / m));
          const width = padL + m * each + (m - 1) * gap + gap - between;
          return { n: m, gap, each, flex: `0 0 ${Math.floor(css.boxSizing === 'border-box' ? width : width - padL - padR)}px` };
        };
        if (beside) {
          const at = besideOf(); n = at.n;
          if (at.gap >= GAP) { own.columnGap = `${at.gap}px`; own.justifyContent = 'start'; own.flex = at.flex; }
        } else {
          /* The tag's properties put away: the areas in the middle of the page, as far apart as beside the properties, and they move
             to the left as the properties come in (the owner, 8 December 2026: "they should be centered then can move to the left";
             until 0.70.2 they stood at the two edges of a wide page, "they are too far apart even though it is wide mode", and in
             0.70.2 where they stood beside the properties). Where more areas fit, more stand, no gap wider than FAR. */
          if (rel.style.flex) rel.style.flex = '';   // its whole line, measured as such
          const inner = rel.clientWidth - padL - padR, there = besideOf();
          n = Math.max(1, Math.min(lists, Math.floor((inner + GAP) / (NARROW + GAP))));
          const each = Math.max(NARROW, Math.min(WIDE, (inner - (n - 1) * GAP) / n)), gap = n === there.n ? there.gap : n > 1 ? Math.floor(Math.min(FAR, (inner - n * each) / (n - 1))) : 0;
          if (n > 1 && gap >= GAP) own.columnGap = `${gap}px`;
          own.justifyContent = 'center';
          if (n === there.n) top = Math.floor(there.each);   // as wide as beside them, so they only glide, the lines with them
        }
        for (const [name, value] of Object.entries(own)) if (rel.style[name] !== value) rel.style[name] = value;
        const want = `repeat(${n}, minmax(${NARROW}px, ${top}px))`;
        if (rel.style.gridTemplateColumns !== want) rel.style.gridTemplateColumns = want;
      };
      let glidingTill = 0;   // while the areas glide (the tag's properties coming or going), the lines are not drawn again where they end
      const lines = () => {
        if (Date.now() < glidingTill) return;
        columns();
        rel.querySelector(':scope > .lk-joins')?.remove();
        const me = ids.get(lit);
        if (!me) return;
        const near = G.tags.under(me, tagIndex), rowOf = new Map([...rel.querySelectorAll('.lk-list[data-face="tag"] > .lk-rows > .lk-row:not(.lk-gone)')].map(row => [ids.get(row.dataset.uuid), row]));
        const at = rel.getBoundingClientRect(), areas = [...rel.querySelectorAll('.lk-list[data-face="tag"] > .lk-rows')];
        const tops = [...new Set(areas.map(area => Math.round(area.getBoundingClientRect().top - at.top)))].sort((x, y) => x - y);
        const seat = row => { const r = (row.querySelector(':scope > .lk-line') || row).getBoundingClientRect(), area = row.parentElement, ar = area.getBoundingClientRect(); return { y: r.top - at.top + 14, l: ar.left - at.left - TICKS, r: ar.right - at.left, area: areas.indexOf(area), line: tops.indexOf(Math.round(ar.top - at.top)) }; };
        const pairs = new Map();
        const shown = id => G.tags.path(id, tagIndex).map(tag => rowOf.get(tag.id)).find(Boolean);   // a tag folded away: its lines stop at the nearest tag that shows
        for (const [from, , to] of joins) { if (from === to || !(near.has(from) || near.has(to))) continue; const a = shown(from), b = shown(to); if (a && b && a !== b) pairs.set(`${from}>${to}`, { a, b }); }
        if (!pairs.size) return;
        let lane = 0;
        const svg = doc.createElementNS(NS, 'svg'); svg.setAttribute('class', 'lk-joins'); svg.setAttribute('width', rel.scrollWidth); svg.setAttribute('height', rel.scrollHeight); svg.setAttribute('aria-hidden', 'true');
        for (const pair of pairs.values()) {
          let a = seat(pair.a), b = seat(pair.b), d;
          if (a.line > b.line || (a.line === b.line && a.area > b.area)) [a, b] = [b, a];
          if (a.area === b.area) { const x = a.r + 10 + (Math.abs(a.y - b.y) % 3) * 3, turn = b.y > a.y ? 1 : -1; d = `M${a.r} ${a.y} H${x - R} Q${x} ${a.y} ${x} ${a.y + turn * R} V${b.y - turn * R} Q${x} ${b.y} ${x - R} ${b.y} H${b.r}`; }
          else if (a.line === b.line && b.area === a.area + 1) { const mid = (a.r + b.l) / 2; d = `M${a.r} ${a.y} C${mid} ${a.y} ${mid} ${b.y} ${b.l} ${b.y}`; }
          else if (a.line === b.line) {
            const top = tops[a.line] - 26 + (lane++ % 5) * 4, x1 = a.r + 14, x2 = b.l - 14;
            d = `M${a.r} ${a.y} H${x1 - R} Q${x1} ${a.y} ${x1} ${a.y - R} V${top + R} Q${x1} ${top} ${x1 + R} ${top} H${x2 - R} Q${x2} ${top} ${x2} ${top + R} V${b.y - R} Q${x2} ${b.y} ${x2 + R} ${b.y} H${b.l}`;
          } else {
            const k = lane++ % 5, top = tops[b.line] - 26 + k * 4, x1 = a.r + 10 + k * 3, x2 = b.r + 10 + k * 3, turn = x2 > x1 ? 1 : x2 < x1 ? -1 : 0;
            const across = turn ? `Q${x1} ${top} ${x1 + turn * R} ${top} H${x2 - turn * R} Q${x2} ${top} ${x2} ${top + R}` : `V${top + R}`;
            d = `M${a.r} ${a.y} H${x1 - R} Q${x1} ${a.y} ${x1} ${a.y + R} V${top - (turn ? R : 0)} ${across} V${b.y - R} Q${x2} ${b.y} ${x2 - R} ${b.y} H${b.r}`;
          }
          const path = doc.createElementNS(NS, 'path'); path.setAttribute('d', d); svg.appendChild(path);
        }
        rel.appendChild(svg);
      };
      // The lines follow the rows: a question opening under one, a tag rolling shut, the sidebar opened, the window narrowed.
      const shape = () => [holder.clientWidth, rel.clientWidth, ...[...rel.querySelectorAll(':scope > .lk-list')].map(list => list.offsetHeight)].join();   // the page's own width too: on the page the outline's width is set from it
      const RO = doc.defaultView.ResizeObserver, sized = RO ? new RO(() => { if (!rel.isConnected) return; const now = shape(); if (now !== sized.was) { sized.was = now; lines(); } }) : null;
      sized?.observe(rel); if (wide) sized?.observe(holder);
      /* On the page, the properties of the tag selected stand at the right of the whole outline (the owner, 4 December 2026):
         its own first, then those each tag over it gives it, each with what it holds. A press on one goes to its page, Shift
         in the sidebar; the cross puts the list away until another tag is selected. */
      const propsEl = holder.querySelector(':scope > .lk-onto-props');
      // The list comes once the mouse lets go: a tag pressed to be dragged keeps the outline where it is until it is dropped.
      let propsShut = '', held = false;
      const onHold = () => { held = true; }, onLetGo = () => { if (!held) return; held = false; propsLater(); };
      rel.addEventListener('mousedown', onHold, true);
      for (const kind of ['mouseup', 'dragend']) doc.addEventListener(kind, onLetGo, true);
      // The list keeps its place at the right whether a tag is selected or not, so the outline never moves aside for it (the
      // owner, 4 December 2026: "make the transitions smoother"); what it says comes in softly when another tag is selected.
      const HINT = '<div class="lk-op-hint">Press a tag’s name to see its properties here.</div>';
      const propsOff = () => { if (propsEl.dataset.tag !== '') { propsEl.innerHTML = HINT; propsEl.dataset.tag = ''; } };
      /* The list can be put away and brought back (the owner, 7 December 2026: "also allow the propertiy area hide/show"): a press
         beside the line that adds, remembered on this Mac; put away, the outline takes the whole width. */
      const propsKept = G.touch.kept('lk.ontology-props-hidden', false);
      const propsShow = on => { holder.classList.toggle('lk-has-props', on); const at = holder.querySelector(':scope > .lk-props-show'); if (at) { at.textContent = on ? 'Hide properties' : 'Show properties'; at.setAttribute('aria-pressed', String(on)); } };
      if (wide) { propsShow(!propsKept.get()); propsOff(); }
      const soft = () => { propsEl.classList.remove('lk-op-fresh'); void propsEl.offsetWidth; propsEl.classList.add('lk-op-fresh'); };
      const propsOf = async () => {
        const id = wide ? ids.get(lit) : null, tag = id == null ? null : tagIndex.get(id), want = lit;
        if (held) return;
        if (!tag || propsShut === lit) return propsOff();
        const [{ props, byTag }, choices, pairs, holding] = await Promise.all([G.read.schema(), G.read.choices().catch(() => new Map()), G.read.tagPairs(), G.read.holding()]);
        if (want !== lit) return;
        // How filled each is on this tag: of the nodes that have the tag or one under it, how many hold something under it.
        const below = G.tags.under(id, tagIndex), nodes = new Set(pairs.filter(([one]) => below.has(one)).map(([, node]) => node));
        /* A property seldom filled on the tag (fewer than 1 in 10 of at least 10 of its nodes: core/tags.js seldom) says so, its
           name faint; the count of empty properties on a bullet leaves it out (the owner agreed, 6 December 2026, "ok agree"). */
        const rate = prop => { const has = new Set(holding.get(prop.ident) || []); let n = 0; for (const node of nodes) if (has.has(node)) n++; return { n, of: nodes.size }; };
        const fill = prop => { const r = rate(prop); return r.of ? `${r.n} of ${r.of}${G.tags.seldom(r) ? ', seldom' : ''}` : ''; };
        let rare = 0;
        const seen = new Set(), line = own => prop => `<div class="lk-op-line${G.tags.seldom(rate(prop)) && ++rare ? ' lk-op-seldom' : ''}"><button type="button" class="lk-op-row" data-to="${G.esc(prop.uuid)}"><span class="lk-op-name">${G.esc(prop.title)}</span><span class="lk-op-holds">${G.esc(holdsWords({ type: prop.type, range: prop.range.filter(one => tagIndex.has(one)), choice: (choices.get(prop.ident) || []).length > 0 }))}</span><span class="lk-op-fill" title="How many of the tag’s nodes hold it">${fill(prop)}</span></button>${own ? `<button type="button" class="lk-op-off" data-off="${G.esc(prop.uuid)}" data-title="${G.esc(prop.title)}" aria-label="Take ${G.esc(prop.title)} off ${G.esc(tag.title)}" title="Take off ${G.esc(tag.title)}">×</button>` : ''}</div>`;
        const parts = G.tags.path(id, tagIndex).map((one, i) => {
          const list = (byTag.get(one.id) || []).map(ident => props.get(ident)).filter(prop => prop && !prop.hidden && !seen.has(prop.ident) && seen.add(prop.ident));
          return i ? (list.length ? `<div class="lk-op-group">From ${G.esc(one.title)}</div>${list.map(line(false)).join('')}` : '')
            : `<div class="lk-op-group">Properties</div>${list.length ? list.map(line(true)).join('') : '<div class="lk-op-none">None of its own</div>'}<button type="button" class="lk-op-add">${G.touch.icon('plus', 14)}<span>Add property…</span></button>`;
        });
        propsEl.innerHTML = `<div class="lk-op-head"><button type="button" class="lk-op-title lk-op-row" data-to="${G.esc(tag.uuid)}" title="Open the tag’s page">${G.esc(tag.title)}</button></div>${parts.join('')}${rare ? `<div class="lk-op-note">Seldom: filled in fewer than 1 in 10 of the tag’s notes. A bullet’s count of empty properties leaves ${rare === 1 ? 'it' : 'them'} out.</div>` : ''}`;
        if (propsEl.dataset.tag !== tag.uuid) soft();
        propsEl.dataset.tag = tag.uuid;
      };
      const propsLater = () => propsOf().catch(error => console.error('Logseq Plugin: the tag’s properties could not be read', error));
      const onProps = event => {
        if (event.target.closest('.lk-op-shut')) { propsShut = lit; return propsOff(); }
        const off = event.target.closest('.lk-op-off')?.dataset.off, add = event.target.closest('.lk-op-add');
        if (off) {   // taken off only at a second press, on the line that says what goes (the owner, 4 December 2026: not "with just an accidental click")
          const at = event.target.closest('.lk-op-off'), title = at.dataset.title, tagUuid = propsEl.dataset.tag, tag = tagIndex.get(ids.get(tagUuid));
          return void G.menu(at, [{ group: `${title} on ${tag?.title || 'the tag'}` }, { word: `Take ${title} off ${tag?.title || 'the tag'}`, icon: G.touch.icon('x', 14), take: () => give(tagUuid, off, false, title) }, { word: 'Keep it', take: () => {} }], {});
        }
        if (add) return void addTo(add, propsEl.dataset.tag);
        const to = event.target.closest('.lk-op-row')?.dataset.to; if (to) G.touch.open(to, event.shiftKey);
      };
      // A property put on the tag or taken off it from that list: one write, with its Undo arrow and its line in History.
      const give = (tagUuid, propUuid, on, title) => once_('The tag’s properties could not be changed', async () => {
        const tag = tagIndex.get(ids.get(tagUuid)), prop = await G.read.node(propUuid);
        if (!tag || !prop) return;
        const now = await G.read.reach(tag.id), has = now.props.includes(prop.id);
        if (has === on) return;
        await G.undo.after(propUuid, G.write.tagProperties(tag.uuid, on ? [...now.props, prop.id] : now.props.filter(one => one !== prop.id)));
        did(on ? [['', 'Put '], ['prop', title], ['', ' on '], ['tag', tag.title]] : [['', 'Took '], ['prop', title], ['', ' off '], ['tag', tag.title]], propUuid, { puts: [{ gives: tag.uuid, prop: prop.id, on }] });
        G.read.forget(); propsLater();
      });
      const addTo = async (at, tagUuid) => {
        const tag = tagIndex.get(ids.get(tagUuid)); if (!tag) return;
        const { props, byTag } = await G.read.schema(), has = new Set(G.tags.path(tag.id, tagIndex).flatMap(one => byTag.get(one.id) || []));
        const all = [...props.values()].filter(prop => !prop.hidden && !has.has(prop.ident)).sort((a, b) => a.title.localeCompare(b.title));
        G.menu(at, all.map(prop => ({ word: prop.title, face: 'prop', take: () => give(tagUuid, prop.uuid, true, prop.title) })), { find: `Add a property to ${tag.title}` });
      };
      propsEl.addEventListener('click', onProps);
      const light = uuid => { if (uuid === lit) return; lit = uuid; propsShut = ''; lines(); propsLater(); };
      /* A row is selected by a press beside its name or by the arrow keys: its lines show, and stay until another row is
         selected. Nothing opens under a tag or a property here (the owner, 25 November 2026: "don't show the whole tag page in
         ontology under a tag nor property page"): a press on the name goes to its page, Shift in the sidebar, Enter too. */
      const select = row => {
        for (const was of rel.querySelectorAll('.lk-row.lk-chosen')) if (was !== row) was.classList.remove('lk-chosen');
        row?.classList.add('lk-chosen');
        light(row && isTag(row) ? row.dataset.uuid : '');
      };
      const onFocus = event => { const row = event.target.closest?.('.lk-rows > .lk-row'); if (row && row.closest('.lk-rel') === rel) select(row); };
      rel.addEventListener('focusin', onFocus);
      /* The pointer over a list's column of tick boxes, within a box's width either side of them, shows that whole column; away
         from it, the column fades again. */
      let ticksAt = null;
      const tickShow = at => { if (at === ticksAt) return; ticksAt?.removeAttribute('data-ticks'); ticksAt = at; at?.setAttribute('data-ticks', ''); };
      const onTickMove = event => {
        const x = event.clientX, y = event.clientY;   // the boxes stand left of the rows, outside a list's own box: found by where they are
        for (const list of rel.querySelectorAll('.lk-list, .lk-table')) {
          const tick = list.querySelector('input.lk-tick:not(.lk-tick-all)'); if (!tick) continue;
          const box = tick.getBoundingClientRect(), all = list.getBoundingClientRect();
          if (y >= all.top && y <= all.bottom && Math.abs(x - (box.left + box.width / 2)) <= box.width) return tickShow(list);
        }
        tickShow(null);
      };
      const onTickLeave = () => tickShow(null);
      holder.addEventListener('pointermove', onTickMove);
      holder.addEventListener('pointerleave', onTickLeave);
      rel.addEventListener('lk-drawn', () => { const row = lit && rel.querySelector(`.lk-row[data-uuid="${lit}"]`); if (row) row.classList.add('lk-chosen'); for (const list of rel.querySelectorAll(':scope > .lk-list')) sized?.observe(list); lines(); propsLater(); });
      /* A tag dragged onto another is put under it, the same write as Move under… (the owner, 29 November 2026: "drag items in the
         ontology outline"), with its Undo arrow and its line in History; dragged onto the empty ground of the outline it goes to
         the top. Not onto itself or a tag under it, nor under the tag it is under already. Tags only, on the Tags tab. */
      let dragging = null, marked = null;
      const unmark = () => { marked?.removeAttribute('data-drop'); marked = null; };
      const tagRow = target => { const row = target.closest?.('.lk-row[data-uuid]'); return row && rel.contains(row) && isTag(row) ? row : null; };
      const fits = to => {
        const from = ids.get(dragging), at = to ? ids.get(to) : null;
        if (from == null || (to && at == null)) return false;
        if (!to) return (tagIndex.get(from)?.parents.length || 0) > 0;   // to the top: only where it sits under one
        return to !== dragging && !G.tags.path(at, tagIndex).some(one => one.id === from) && !tagIndex.get(from)?.parents.includes(at);
      };
      const drawn = () => { if (holder.dataset.tab !== 'tags') return; for (const line of rel.querySelectorAll('.lk-list[data-face="tag"] .lk-row[data-uuid] > .lk-line')) line.draggable = true; };
      rel.addEventListener('lk-drawn', drawn); drawn();
      rel.addEventListener('dragstart', event => {
        const row = holder.dataset.tab === 'tags' && event.target.closest?.('.lk-line') ? tagRow(event.target) : null;
        if (!row) return;
        dragging = row.dataset.uuid; event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', dragging);
      });
      rel.addEventListener('dragover', event => {
        if (!dragging) return;
        const row = tagRow(event.target), to = row ? row.dataset.uuid : '';
        if (!fits(to)) { unmark(); return; }
        event.preventDefault(); event.dataTransfer.dropEffect = 'move';
        const mark = row || rel;
        if (marked !== mark) unmark();
        marked = mark; mark.dataset.drop = 'into';
      });
      rel.addEventListener('dragleave', event => { if (!rel.contains(event.relatedTarget)) unmark(); });
      rel.addEventListener('drop', event => {
        const uuid = dragging, row = tagRow(event.target), to = row ? row.dataset.uuid : '';
        unmark(); dragging = null;
        if (!uuid || !(() => { dragging = uuid; const ok = fits(to); dragging = null; return ok; })()) return;
        event.preventDefault(); move(uuid, to);
      });
      rel.addEventListener('dragend', () => { unmark(); dragging = null; });
      /* One step in or out for a tag, worked out from the tags as last read (core/tags.js), never from the rows drawn: on the
         page a top tag is the first row of an area of its own, and Tab still puts it under the top tag before it, as in the
         sidebar. */
      const step = (uuid, out) => {
        const id = ids.get(uuid), to = id == null ? null : G.tags.step(id, tagIndex, out);
        if (to == null) return;
        const under = to ? tagIndex.get(to)?.uuid : '';
        if (under != null) move(uuid, under);
      };
      // A tag that is there already, shown: the tags it sits under unfolded and its row selected (the line that adds brings it into view).
      const showTag = tag => {
        const view = doc.defaultView;
        for (const one of G.tags.path(tag.id, tagIndex).slice(1)) if (G.folds.shut(one.title)) G.folds.set(one.title, false);
        const find = (tries = 0) => {
          const row = rel.querySelector(`.lk-list[data-face="tag"] > .lk-rows > .lk-row[data-uuid="${tag.uuid}"]`);
          if (row) select(row);
          else if (tries < 10 && holder.isConnected) view.setTimeout(() => find(tries + 1), 150);
        };
        list.again(); find();
      };
      // ---- what each tab lists, and the rows ticked in it
      const picked = { tags: new Set(), props: new Set() };
      /* The tags folded are the ones folded in every list of tags (G.folds, by name): one memory. What Ontology kept for itself
         before (by a tag's id, under a name of its own) is handed to it once, when the tags are first read, and let go. */
      let folds = G.touch.kept('lk.ontology-folded', null);
      let info = new Map();   // uuid -> { title, id, count, depth, parents, kids } of each row drawn, as last read
      const pickedNow = () => holder.dataset.tab === 'props' ? picked.props : picked.tags;
      const read = async () => {
        const tab = holder.dataset.tab;
        if (tab !== 'tags') return [];   // properties are a table of their own (below), History a list of its own
        const tags = await G.read.tags(), tree = G.tags.tree(tags);
        ids = new Map(tree.map(row => [row.tag.uuid, row.tag.id])); tagIndex = tags;
        const [tagNodes, pairs] = await Promise.all([G.read.byUuids(tree.map(row => row.tag.uuid)), G.read.tagPairs()]);
        const depth = new Map(tree.map(row => [row.tag.uuid, row.depth])), counts = G.tags.counts(tags, pairs);
        joins = await G.read.relations();
        const kidsOf = new Set([...tags.values()].flatMap(one => one.parents));   // the tags that have tags under them, worked out once
        if (folds) { const was = folds.get(); if (Array.isArray(was)) for (const row of tree) if (was.includes(row.tag.uuid)) G.folds.set(row.tag.title, true); folds.drop(); folds = null; }
        // A folded tag hides the tags under it, as a folded bullet hides its children: the one outline of tags (G.outline) decides.
        const allRows = tagNodes.map(node => { const tag = tags.get(ids.get(node.uuid)); return { ...plain(node), depth: depth.get(node.uuid) || 0, count: counts.get(tag?.id) || 0 }; });
        const shown = G.outline.state(tagNodes.map((node, i) => ({ depth: allRows[i].depth, name: tags.get(ids.get(node.uuid))?.title || '' }))), tagRows = allRows.filter((row, i) => !shown[i].hidden);
        info = new Map(tree.map(({ tag, depth: d }) => [tag.uuid, { title: tag.title, id: tag.id, count: counts.get(tag.id) || 0, depth: d, parents: tag.parents, kids: kidsOf.has(tag.id) }]));
        for (const uuid of [...picked.tags]) if (!info.has(uuid)) picked.tags.delete(uuid);
        if (!wide) return tagRows.length ? [{ key: 'ontology:tags', kind: 'group', name: '', tag: '', face: 'tag', rows: tagRows }] : [];
        const areas = [];   // each top tag with the tags under it
        for (const row of tagRows) { if (!row.depth || !areas.length) areas.push([]); areas[areas.length - 1].push(row); }
        return areas.map(rows => ({ key: `ontology:area:${rows[0].uuid}`, kind: 'group', name: '', tag: '', face: 'tag', rows }));
      };
      // What Ontology adds to a row's right-click menu. Move values… only on a property, and only where that part runs. The menu's Delete… is the shared one.
      const more = (row, at) => {
        const uuid = row.dataset.uuid, values = take => G.moving ? [{ word: 'Move values…', take }] : [];
        if (!isTag(row)) { const lines = values(async () => { const prop = [...(await G.read.properties()).values()].find(one => one.uuid.toLowerCase() === uuid); if (prop) G.moving?.ask(holder, { from: prop.ident }); }); return lines.length ? [{ gap: true }, ...lines] : []; }
        // not on a tag (the owner, 7 December 2026: "the move value doesnt make sense on tag section")
        return [{ gap: true },
          { word: 'Add child tag…', take: () => child(at, uuid) },
          { word: 'Move under…', take: () => under(at, [uuid]) },   // the same word and the same list as the row of actions
          ...((info.get(uuid)?.depth || 0) > 0 ? [{ word: 'Move to the top', take: () => move(uuid, '') }] : [])];
      };
      const opts = { few: 2000,
        ticks: { on: () => holder.dataset.tab !== 'history', has: uuid => pickedNow().has(uuid), flip(uuid, row, on, event) { if (on) pickedNow().add(uuid); else pickedNow().delete(uuid); run(uuid, on, event, '.lk-rows > .lk-row[data-uuid]'); bar(); } },
        press(row, event) {
          // On the page a press on a tag's name selects it, which shows its properties at the right (the owner, 4 December
          // 2026); its page is a press on its name over that list, Enter, or the press with Shift, Cmd or Ctrl held.
          const shows = wide && isTag(row) && !(event.shiftKey || event.metaKey || event.ctrlKey);
          if (event.target.closest('.lk-words') && !shows) G.touch.open(row.dataset.uuid, event.shiftKey);
          else row.querySelector(':scope > .lk-line')?.focus({ preventScroll: true });
          return true;
        },
        // As in any outline: Tab puts a tag under the tag above it at its level, Shift-Tab takes it out one level. Space ticks; with Shift, the run from the row ticked last.
        key(row, event) {
          if (event.key === ' ') { const set = pickedNow(), uuid = row.dataset.uuid; if (!set.delete(uuid)) set.add(uuid); const tick = row.querySelector(':scope > .lk-tick'); if (tick) tick.checked = set.has(uuid); row.classList.toggle('lk-picked', set.has(uuid)); run(uuid, set.has(uuid), event, '.lk-rows > .lk-row[data-uuid]'); bar(); return true; }   // Shift-Space a run, as Shift with a press
          if ((event.metaKey || event.ctrlKey) && (event.key === 'ArrowUp' || event.key === 'ArrowDown') && isTag(row) && row.dataset.kids === '1') { fold(row.dataset.uuid, event.key === 'ArrowUp'); return true; }   // Logseq's own keys for folding
          if (event.key === 'Escape' && pickedNow().size) { clear(); return true; }
          if (event.key === 'Enter') { G.touch.open(row.dataset.uuid, event.shiftKey); return true; }   // nothing opens under the row
          if (event.key !== 'Tab' || !isTag(row)) return false;
          if (moving) waiting = [row.dataset.uuid, event.shiftKey]; else step(row.dataset.uuid, event.shiftKey);
          return true;
        },
        more };
      const NONE = { tags: 'No tags of your own yet', props: 'No properties of your own yet', history: '' };
      // ---- the table of properties
      const tagLink = id => { const tag = tagIndex.get(id); return tag ? `<a class="lk-tag" data-to="${G.esc(String(tag.uuid).toLowerCase())}">${G.esc(tag.title)}</a>` : ''; };
      const tagList = ids => ids.slice(0, 3).map(tagLink).join('<span class="lk-sep">, </span>') + (ids.length > 3 ? ` <span class="lk-off">and ${ids.length - 3} more</span>` : '');
      const holds = row => row.type === 'node' ? (row.range.length ? tagList(row.range) : 'any node') : G.esc(row.choice ? 'a choice' : KIND[row.type] || 'words');
      const holdsWords = row => row.type === 'node' ? (row.range.length ? row.range.map(id => tagIndex.get(id)?.title || '').join(', ') : 'any node') : row.choice ? 'a choice' : KIND[row.type] || 'words';
      const readProps = async () => {
        const [tags, pairs, { props, byTag }, held, choices, name] = await Promise.all([G.read.tags(), G.read.tagPairs(), G.read.schema(), G.read.holding(), G.read.choices().catch(() => new Map()), graph()]);
        tagIndex = tags; graphName = name; groupsNow = kept.read(name);
        const fill = G.tags.filled(tags, pairs, byTag, held);
        const rows = [...props.values()].map(prop => { const f = fill.get(prop.ident) || { on: [], filled: 0, of: 0 }; return { uuid: String(prop.uuid).toLowerCase(), ident: prop.ident, title: prop.title, type: prop.type, range: prop.range.filter(id => tags.has(id)), choice: (choices.get(prop.ident) || []).length > 0, on: f.on, filled: f.filled, of: f.of, held: new Set(held.get(prop.ident) || []).size }; });
        info = new Map(rows.map(row => [row.uuid, { title: row.title, count: row.held, row }]));
        for (const uuid of [...picked.props]) if (!info.has(uuid)) picked.props.delete(uuid);
        const found = finding ? rows.filter(row => finding.split(/\s+/).every(word => row.title.toLowerCase().includes(word))) : rows;
        tableOpts.none = rows.length && !found.length ? `No property has “${finding}” in its name` : NONE.props;
        return found;
      };
      // A ▾ in a cell: the tags, as an outline, with a tick at each one that carries the property (On tags) or that its node values
      // must have (Holds). A press puts the tag in or takes it out, written at once; Logseq's own Undo takes it back.
      const onTags = async (at, uuid) => {
        const row = info.get(uuid)?.row;
        if (!row) return;
        const carries = new Set(row.on);
        G.menu(at, [{ group: `Tags that give ${row.title}` }, ...G.tags.tree(tagIndex).map(({ tag, depth }) => ({ word: tag.title, depth, face: 'tag', on: carries.has(tag.id), take: () => once_(`${row.title} could not be changed`, async () => {
          const [now, prop] = await Promise.all([G.read.reach(tag.id), G.read.node(uuid)]);
          if (!prop) return;
          const off = now.props.includes(prop.id);
          await G.undo.after(uuid, G.write.tagProperties(tag.uuid, off ? now.props.filter(id => id !== prop.id) : [...now.props, prop.id]));
          did(off ? [['', 'Took '], ['prop', row.title], ['', ' off '], ['tag', tag.title]] : [['', 'Put '], ['prop', row.title], ['', ' on '], ['tag', tag.title]], uuid, { puts: [{ gives: tag.uuid, prop: prop.id, on: !off }] });
        }) }))], { find: 'A tag' });
      };
      const nodeTags = async (at, uuid) => {
        const row = info.get(uuid)?.row;
        if (!row || row.type !== 'node') return;
        const has = new Set(row.range), set = (ids, said) => once_(`${row.title} could not be changed`, async () => { await G.undo.after(uuid, G.write.range(uuid, ids)); did(said, uuid, { puts: [{ range: uuid, was: row.range, now: ids }] }); });
        G.menu(at, [{ group: `What ${row.title} holds` }, { word: 'Any node', on: !has.size, take: () => { if (has.size) set([], [['', 'Let '], ['prop', row.title], ['', ' hold any node']]); } }, { gap: true },
          ...G.tags.tree(tagIndex).map(({ tag, depth }) => ({ word: tag.title, depth, face: 'tag', on: has.has(tag.id), take: () => has.has(tag.id)
            ? set(row.range.filter(id => id !== tag.id), [['', 'Let '], ['prop', row.title], ['', ' hold nodes of '], ...(row.range.length > 1 ? names(row.range.filter(id => id !== tag.id).map(id => tagIndex.get(id)?.title || ''), 'tag') : [['', 'any tag']])])
            : set([...row.range, tag.id], [['', 'Let '], ['prop', row.title], ['', ' hold nodes of '], ...names([...row.range, tag.id].map(id => tagIndex.get(id)?.title || ''), 'tag')]) }))], { find: 'A tag' });
      };
      // Each column keeps room to read its names: where the page is narrower than the four, the table scrolls sideways (the owner,
      // 28 November 2026: "tag columns in table disappeared").
      const COLUMNS = [
        { key: 'name', word: 'Property', width: 'minmax(120px, 1fr)', min: 120, by: row => row.title.toLowerCase(), cell: row => `<span class="lk-words"><a class="lk-prop" data-to="${row.uuid}">${G.esc(row.title)}</a></span>` },
        { key: 'on', word: 'On tags', width: 'minmax(130px, 1.5fr)', min: 130, by: row => row.on.length ? (tagIndex.get(row.on[0])?.title || '').toLowerCase() : '￿', cell: row => `<span class="lk-words">${row.on.length ? tagList(row.on) : '<span class="lk-off">No tag</span>'}</span><button type="button" class="lk-change" data-cell="on" aria-label="Tags that give ${G.esc(row.title)}" title="Put ${G.esc(row.title)} on a tag…"></button>` },
        { key: 'holds', word: 'Holds', width: 'minmax(110px, 1.5fr)', min: 110, by: row => holdsWords(row).toLowerCase(), cell: row => `<span class="lk-words">${holds(row)}</span>${row.type === 'node' ? `<button type="button" class="lk-change" data-cell="holds" aria-label="What ${G.esc(row.title)} holds" title="Node tags of ${G.esc(row.title)}…"></button>` : ''}` },
        { key: 'filled', word: 'Filled', width: 'minmax(84px, 100px)', min: 84, end: true, by: row => row.of ? row.filled / row.of : 0, cell: row => row.of ? `${row.filled} of ${row.of}` : plural(row.held, 'node') },
      ];
      const tableOpts = { columns: COLUMNS, read: readProps, face: 'prop', none: NONE.props, sort: sortOf[place], sorted: sort => { sortOf[place] = tableOpts.sort = sort; }, tie: row => row.title,   // none: what the table says with no rows, set at each reading
        ticks: { has: uuid => picked.props.has(uuid), flip(uuid, row, on, event) { if (on) picked.props.add(uuid); else picked.props.delete(uuid); run(uuid, on, event, '.lk-trow[data-uuid]'); bar(); } },
        key: (row, event) => { if (event.key === 'Tab' && groupsNow.list.length && !event.metaKey && !event.ctrlKey && !event.altKey) { step_({ ident: identOf(row.dataset.uuid), uuid: row.dataset.uuid }, event.shiftKey); return true; } return opts.key(row, event); },
        more: (row, at) => [...more(row, at), ...(groupsNow.list.length ? [{ gap: true }, { word: 'Move to group…', take: () => toGroup(at, row.dataset.uuid) }] : [])],
        press(row, event) { const cell = event.target.closest('.lk-change[data-cell]'); if (!cell) return false; (cell.dataset.cell === 'on' ? onTags : nodeTags)(cell, row.dataset.uuid); return true; } };
      /* ---- the property groups (core/groups.js), kept on this computer for the graph that is open. Every change but a fold goes
         through regroup: written, the table drawn again, and the Undo arrow set where the change shows (after the property's
         name, or after the group's name and count), whose press puts back what was kept before, each group left folded or
         open as it is by then. */
      let graphName = '', groupsNow = G.groups.clean(null);
      const regroup = (change, at) => {
        const name = graphName, before = kept.read(name), next = change(before);
        if (!next || next === before) return false;
        kept.write(name, next); groupsNow = next; list.again();
        standing = null;   // the arrow now stands for this change, not for History's newest line
        G.undo.own(at, () => {
          const now = kept.read(name), open = new Map(now.list.map(one => [one.id, one.open]));
          const back = { ...before, list: before.list.map(one => open.has(one.id) ? { ...one, open: open.get(one.id) } : one) };
          kept.write(name, back); if (graphName === name) groupsNow = back;
          if (holder.isConnected) list.again();
        });
        return true;
      };
      const groupKey = id => `lk-group-${id}`;
      const identOf = uuid => info.get(uuid)?.row?.ident;
      const groupOf = ident => groupsNow.of[ident] ?? null;
      const titleOf = id => groupsNow.list.find(one => one.id === id)?.name || '';
      const putProp = (uuid, to) => { const ident = identOf(uuid); return !!ident && groupOf(ident) !== (to ?? null) && regroup(g => G.groups.put(g, [ident], to ?? null), uuid); };
      const putGroup = (id, under) => regroup(g => G.groups.inside(g, id, under ?? null), groupKey(id));
      const takeAway = id => { const was = groupsNow.list.find(one => one.id === id); if (was) regroup(g => G.groups.drop(g, id), was.under ? groupKey(was.under) : groupKey(id)); };
      // A group's name in place: the line gives way to a field with the name in it; Enter writes it, Escape or a press elsewhere leaves it.
      const renameGroup = id => {
        const line = rel.querySelector(`.lk-tgroup[data-group="${id}"]`), was = titleOf(id);
        if (!line || line.querySelector('.lk-rename')) return;
        const field = doc.createElement('input'); field.type = 'text'; field.className = 'lk-field lk-rename'; field.value = was; field.spellcheck = false; field.setAttribute('aria-label', `New name for the group ${was}`);
        line.classList.add('lk-renaming'); line.appendChild(field); field.focus(); field.select();
        let left = false;
        const leave = () => { if (left) return; left = true; field.remove(); line.classList.remove('lk-renaming'); };
        field.addEventListener('keydown', event => {
          event.stopPropagation();
          if (event.key === 'Escape') { event.preventDefault(); leave(); line.focus({ preventScroll: true }); }
          if (event.key !== 'Enter') return;
          event.preventDefault();
          const name = field.value.trim();
          leave(); line.focus({ preventScroll: true });
          if (name && name !== was) regroup(g => G.groups.rename(g, id, name), groupKey(id));
        });
        for (const type of ['click', 'mousedown', 'contextmenu', 'dragstart']) field.addEventListener(type, event => event.stopPropagation());
        field.addEventListener('blur', leave);
      };
      // The groups as an outline in a menu: where a property or a group can go. Indented only where a group stands in another.
      const groupLines = (on, take, leaveOut = null) => { const all = G.groups.tree(groupsNow).filter(one => !leaveOut || !G.groups.within(groupsNow, one.id, leaveOut)), deep = all.some(one => one.depth); return all.map(one => ({ word: one.name, ...(deep ? { depth: one.depth } : {}), on: on === one.id, take: () => take(one.id) })); };
      const toGroup = (at, uuid) => {
        const ident = identOf(uuid), row = info.get(uuid)?.row;
        if (!ident || !groupsNow.list.length) return;
        G.menu(at, [{ group: `Put ${row.title} in` }, ...groupLines(groupOf(ident), id => putProp(uuid, id)), { gap: true }, { word: 'No group', on: groupOf(ident) == null, take: () => putProp(uuid, null) }]);
      };
      const intoGroup = (at, id) => {
        const was = groupsNow.list.find(one => one.id === id);
        if (!was) return;
        G.menu(at, [{ group: `Move ${was.name} into` }, ...groupLines(was.under, to => putGroup(id, to), id), { gap: true }, { word: 'The top', on: was.under == null, take: () => putGroup(id, null) }]);
      };
      const step_ = (what, out) => regroup(g => G.groups.step(g, what, out), what.group ? groupKey(what.group) : what.uuid);
      const groupsOpts = {
        layout: sorted => G.groups.layout(groupsNow, sorted, row => row.ident, !!finding),
        fold(id, open) { const name = graphName, g = kept.read(name), next = G.groups.fold(g, id, open); if (next !== g) kept.write(name, next); groupsNow = next; },
        press(id) { renameGroup(id); return true; },
        key(id, event) {
          if (event.key === 'Enter') { renameGroup(id); return true; }
          if (event.key === 'Tab') { step_({ group: id }, event.shiftKey); return true; }
          if (event.key === 'Delete' || event.key === 'Backspace') { takeAway(id); return true; }
          return false;
        },
        more: (id, at) => [{ word: 'Rename', take: () => renameGroup(id) }, { word: 'Move into…', take: () => intoGroup(at, id) }, { gap: true }, { word: 'Take the group away', take: () => takeAway(id) }],
        can(what, to) {
          if (what.group) { const was = groupsNow.list.find(one => one.id === what.group); return !!was && (was.under ?? null) !== (to ?? null) && !(to && G.groups.within(groupsNow, to, what.group)); }
          const ident = identOf(what.uuid); return !!ident && groupOf(ident) !== (to ?? null);
        },
        drop: (what, to) => what.group ? putGroup(what.group, to) : putProp(what.uuid, to),
      };
      tableOpts.groups = groupsOpts;
      /* New group, at the table's foot: the library's line that adds. A name that is there already is that group, made again never.
         It stands on Properties only: made with the table and taken away with it, so no other tab holds a second line to type in. */
      let foot = null, offFoot = () => {};
      const footOff = () => { offFoot(); offFoot = () => {}; foot?.remove(); foot = null; };
      const footOn = () => {
        if (foot) return;
        foot = doc.createElement('div'); foot.className = 'lk-groups-foot'; rel.after(foot);
        offFoot = G.node.adder(foot, 'New group', async name => {
          const there = G.groups.named(kept.read(graphName), name);
          if (there) { rel.querySelector(`.lk-tgroup[data-group="${there.id}"]`)?.scrollIntoView({ block: 'nearest' }); return { uuid: '', steps: 0 }; }
          const id = `g${Date.now().toString(36)}`;
          regroup(g => G.groups.make(g, name, id), groupKey(id));
          return { uuid: '', steps: 0 };   // nothing written to the graph: the arrow stands after the new group's name
        }, 'The group could not be made');
      };
      const table = () => { footOn(); return G.table(rel, tableOpts); };
      const mount = tab => { if (tab !== 'props') footOff(); return tab === 'props' ? table() : G.node.listing(rel, read, { ...opts, none: NONE[tab] }); };
      lineFor(holder.dataset.tab);
      let list = mount(holder.dataset.tab);
      // Folding a tag, kept on this Mac: a press on its arrow, or Cmd-Up and Cmd-Down on its row.
      const fold = (uuid, on) => {
        const title = info.get(uuid)?.title;
        if (!title) return;
        G.folds.set(title, on ?? !G.folds.shut(title));
        list.again(true);   // what is under the tag rolls shut or out, as a bullet's does
        doc.defaultView.setTimeout(() => rel.querySelector(`.lk-row[data-uuid="${uuid}"] > .lk-line`)?.focus({ preventScroll: true }), 120);
      };
      const marks = () => { for (const row of rel.querySelectorAll('.lk-list[data-face="tag"] > .lk-rows > .lk-row')) { const one = info.get(row.dataset.uuid); row.dataset.kids = one?.kids ? '1' : ''; row.dataset.shut = one && G.folds.shut(one.title) ? '1' : ''; } };
      rel.addEventListener('lk-drawn', marks);
      rel.addEventListener('click', event => {
        const row = event.target.closest?.('.lk-fold')?.closest('.lk-row');
        if (!row || row.dataset.kids !== '1' || row.closest('.lk-rel') !== rel) return;
        event.preventDefault(); event.stopImmediatePropagation(); fold(row.dataset.uuid);
      }, true);

      // ---- the tabs
      const tabs = () => {
        const html = TABS.map(([key, word, icon]) => `<button type="button" class="lk-tab${holder.dataset.tab === key ? ' on' : ''}" data-kind="" data-tab="${key}" role="tab" aria-selected="${holder.dataset.tab === key}">${G.touch.icon(icon, 16)}${word}</button>`).join('');
        if (tabsEl.lkHtml !== html) { tabsEl.innerHTML = html; tabsEl.lkHtml = html; }
      };
      const show = tab => {
        if (tab === holder.dataset.tab) return;
        tabOf[place] = holder.dataset.tab = tab;
        lineFor(tab);
        holder.querySelector('.lk-merge')?.remove();   // under the row of actions, or under a line of To tidy
        tabs(); list.off(); list = mount(tab); lit = ''; lines(); bar(); past(); tidyNow();
      };
      tabsEl.addEventListener('click', event => { const tab = event.target.closest('[data-tab]'); if (tab) show(tab.dataset.tab); });

      /* A tick with Shift held ticks every row between it and the row ticked last, or lets them all go, as Finder picks a run of
         files (the owner, 6 December 2026: "yes do 7"). The rows as they stand on screen, across areas; a folded tag's rows are not among them. */
      let lastTick = '';
      const run = (uuid, on, event, rows) => {
        if (event?.shiftKey && lastTick && lastTick !== uuid) {
          const all = [...rel.querySelectorAll(rows)], a = all.findIndex(one => one.dataset.uuid === lastTick), b = all.findIndex(one => one.dataset.uuid === uuid), set = pickedNow();
          if (a >= 0 && b >= 0) for (const one of all.slice(Math.min(a, b), Math.max(a, b) + 1)) {
            if (on) set.add(one.dataset.uuid); else set.delete(one.dataset.uuid);
            one.classList.toggle('lk-picked', on); const tick = one.querySelector(':scope > .lk-tick'); if (tick) tick.checked = on;
          }
        }
        lastTick = uuid;
      };
      // ---- the row of actions: what the ticked rows can take, faint until it can be pressed
      const ICON = { merge: 'arrow-merge', up: 'arrow-up', under: 'corner-down-right', rename: 'pencil', delete: 'trash', values: 'corner-down-right' };
      const press = (act, word, can, title = '', cls = '') => `<button type="button" class="lk-btn lk-low${cls}" data-act="${act}"${can ? '' : ' disabled'}${title ? ` title="${G.esc(title)}"` : ''}>${G.touch.icon(ICON[act], 16)}${G.esc(word)}</button>`;
      const bar = () => {
        const tab = holder.dataset.tab, set = pickedNow(), n = set.size;
        let html = '';
        if (tab === 'tags') {
          const rows = [...set].map(uuid => info.get(uuid)).filter(Boolean), top = rows.every(one => !one.depth);
          html = `<b class="lk-said">${n ? `${plural(n, 'tag')} picked` : 'Tick tags, then'}</b>` + press('merge', 'Merge…', n > 1, n > 1 ? '' : 'Tick two or more to merge them')
            + press('up', 'Move up a level', n > 0 && !top, n && top ? 'Already at the top' : '') + press('under', 'Move under…', n > 0)
            + press('rename', 'Rename', n === 1) + press('delete', 'Delete', n > 0, '', ' lk-going-btn');   // the library's red for a press that takes away
        } else if (tab === 'props') {
          html = `<b class="lk-said">${n ? `${plural(n, 'property', 'properties')} picked` : 'Tick properties, then'}</b>` + press('merge', 'Merge…', n > 1, n > 1 ? '' : 'Tick two or more to merge them') + press('rename', 'Rename', n === 1)
            + (G.moving ? press('values', 'Move values…', n === 1, n === 1 ? '' : 'Tick one to move its values') : '');   // only in this row, once a property is ticked (the owner, 7 December 2026: "should only appear when items are tagged"); never on Tags
        }
        if (html && n) html += `<button type="button" class="lk-btn lk-low lk-pick-x" data-act="clear" aria-label="Let them go" title="Let them go">${G.touch.icon('x', 14)}</button>`;
        /* The row comes only once something is ticked, and goes when nothing is (the owner, 6 December 2026: "action bar of
           selected tags to only appear upon selection"); going, it keeps its words while it fades. */
        const on = !!(html && n);
        if (on && acts.lkHtml !== html) { acts.innerHTML = html; acts.lkHtml = html; }
        acts.toggleAttribute('data-on', on);
        holder.toggleAttribute('data-ticking', on);
      };
      const clear = () => { pickedNow().clear(); for (const row of rel.querySelectorAll('.lk-picked')) { row.classList.remove('lk-picked'); const tick = row.querySelector(':scope > .lk-tick'); if (tick) tick.checked = false; } bar(); };
      /* One change at a time, made of one write or of many. work(made) counts as it goes: made.steps, the steps of Logseq's
         Undo written so far (a write that answers its steps is added as answered); made.at, the row the Undo arrow stands
         after; made.said(), the line for History, said of what was written; made.undo, false where Undo would not bring back
         all that went. Where Logseq refuses one write of several, what was written before it still gets its arrow and its
         line in History, and the refusal says so. */
      let busy = false;
      const once_ = async (what, work) => {
        if (busy) return;
        busy = true; acts.toggleAttribute('data-busy', true);
        const made = { steps: 0, at: '', said: null, undo: true, puts: [], why: '' };   // puts, why: the line's way back in History
        let failed = null;
        try { await work(made); } catch (error) { failed = error; made.steps += Number(error?.steps) || 0; }
        if (made.steps > 0 || made.back?.length) {
          const arrow = made.undo && made.at;
          if (arrow && made.back?.length) G.undo.own(made.at, putBack(made));   // a change of many writes: its own way back (merged)
          else if (arrow) G.undo.mark(made.at, made.steps); else G.undo.clear();   // no arrow where it would not bring all of it back, nor an older one left standing
          const said = made.said?.();
          if (said) did(said, arrow ? made.at : '', made.why ? { why: made.why } : made.puts.length ? { puts: made.puts } : null);
        }
        if (failed) G.write.refused(what, failed, (made.steps > 0 || made.back?.length) && made.undo && !failed.left ? 'What was written before that stays: the Undo arrow takes it back.' : '');
        busy = false; acts.removeAttribute('data-busy'); G.read.forget(); list.again();
        return made.steps > 0 && !failed;   // whether it was written whole: To tidy then says so
      };
      // The words of a line of History for several things, the last of them only begun where a write was refused part of the way.
      const partly = (verb, done, part, kind, tail) => !done.length && !part ? null : [['', `${verb} `], ...names(done, kind), ...(part ? [['', done.length ? ' and part of ' : 'part of '], [kind, part]] : []), ...tail];
      const fresh = async () => { G.read.forget(); const tags = await G.read.tags(); return { tags, byUuid: new Map([...tags.values()].map(tag => [tag.uuid, tag])) }; };
      // Up one level: from under its tag to under that tag's own, or to the top.
      // The tag a tag sits under is the one the outline shows it under (core/tags.js), where it has several.
      const up = uuids => once_('The tags could not all be moved', async made => {
        const { tags, byUuid } = await fresh(), moved = [];
        made.said = () => moved.length ? [['', 'Moved '], ...names(moved, 'tag'), ['', ' up a level']] : null;
        for (const uuid of uuids) {
          const tag = byUuid.get(uuid), to = tag ? G.tags.step(tag.id, tags, true) : null;
          if (to == null) continue;
          if (!made.at) made.at = uuid;   // where the arrow stands, should this very move be refused with steps left written
          const was = tag.parents.map(id => tags.get(id)?.uuid).filter(Boolean), steps = await G.write.moveTag(uuid, to ? tags.get(to).uuid : '', was);
          if (steps) { made.steps += steps; made.at = uuid; moved.push(tag.title); made.puts.push({ tag: uuid, was, now: to ? [tags.get(to).uuid] : [] }); }
        }
        clear();
      });
      /* A new tag made under this one: its name is typed in a menu at the row, and Enter or the + line makes it. A name that is a
         tag already is shown instead of made twice. The Undo arrow beside the new tag takes back both writes (made, put under). */
      const child = async (at, uuid) => {
        const { tags, byUuid } = await fresh(), parent = byUuid.get(uuid);
        if (!parent) return;
        const make = words => once_('The tag could not be made', async made => {
          const name = String(words || '').trim();
          if (!name) return;
          const there = [...tags.values()].find(tag => tag.title.trim().toLowerCase() === name.toLowerCase());
          if (there) { G.say(`There is a tag named ${there.title} already`, 'info'); showTag(there); return; }
          const made_ = await G.write.newTag(name), fresh_ = typeof made_ === 'object' ? made_ : { uuid: made_, steps: 1 };
          if (!fresh_.uuid) throw new Error('Logseq made no tag');
          made.steps += fresh_.steps ?? 1; made.at = String(fresh_.uuid).toLowerCase();
          made.said = () => [['', 'Made '], ['tag', name], ['', ' under '], ['tag', parent.title]];
          made.steps += await G.write.moveTag(made.at, parent.uuid, []);
          if (G.folds.shut(parent.title)) G.folds.set(parent.title, false);   // the new tag shows under its parent at once
        });
        G.menu(at, [{ group: `New tag under ${parent.title}` }], { find: 'Name of the new tag', make: words => ({ word: `New tag “${words}” under ${parent.title}`, take: () => make(words) }), enter: make });
      };
      // Under a tag chosen from the whole tree, or to the top. The picked tags, and the tags under them, are not offered.
      const under = async (at, uuids) => {
        const { tags, byUuid } = await fresh(), moving_ = uuids.map(uuid => byUuid.get(uuid)).filter(Boolean);
        if (!moving_.length) return;
        const below = new Set(moving_.flatMap(tag => [...G.tags.under(tag.id, tags)])), others = new Map([...tags].filter(([id]) => !below.has(id)));
        const to = target => once_('The tags could not all be moved', async made => {
          const now = await fresh(), moved = [];
          made.said = () => moved.length ? [['', 'Moved '], ...names(moved, 'tag'), ...(target ? [['', ' under '], ['tag', target.title]] : [['', ' to the top']])] : null;
          for (const tag of moving_) {
            const was = now.byUuid.get(tag.uuid);
            if (!was || (target ? was.parents.length === 1 && now.tags.get(was.parents[0])?.uuid === target.uuid : !was.parents.length)) continue;
            if (!made.at) made.at = tag.uuid;
            const before = was.parents.map(id => now.tags.get(id)?.uuid).filter(Boolean), steps = await G.write.moveTag(tag.uuid, target?.uuid || '', before);
            if (steps) { made.steps += steps; made.at = tag.uuid; moved.push(tag.title); made.puts.push({ tag: tag.uuid, was: before, now: target ? [target.uuid] : [] }); }
          }
          clear();
        });
        const one = moving_.length === 1 ? moving_[0] : null;
        G.menu(at, [{ group: one ? `Move ${one.title} under` : `Move ${moving_.length} picked tags under` }, ...G.tags.tree(others).map(({ tag, depth }) => ({ word: tag.title, depth, face: 'tag', on: !!one && one.parents.includes(tag.id), take: () => to(tag) })),
          { gap: true }, { word: 'The top', take: () => to(null) }], { find: 'A tag' });
      };
      // The name in place: the row's line gives way to a field; Enter writes it, Escape or a press elsewhere leaves it.
      const rename = uuid => {
        const row = rel.querySelector(`:is(.lk-rows > .lk-row, .lk-trow)[data-uuid="${uuid}"]`), was = info.get(uuid)?.title || '';
        if (!row || row.querySelector('.lk-rename')) return;
        const field = doc.createElement('input'); field.type = 'text'; field.className = 'lk-field lk-rename'; field.value = was; field.spellcheck = false; field.setAttribute('aria-label', `New name for ${was}`);
        row.classList.add('lk-renaming'); (row.classList.contains('lk-trow') ? row.querySelector(':scope > .lk-td') : row).appendChild(field); field.focus(); field.select();
        const kind = isTag(row) ? 'tag' : 'prop';
        let gone = false;
        const leave = () => { if (gone) return; gone = true; field.remove(); row.classList.remove('lk-renaming'); };
        field.addEventListener('keydown', event => {
          event.stopPropagation();
          if (event.key === 'Escape') { event.preventDefault(); leave(); (row.querySelector(':scope > .lk-line') || row).focus({ preventScroll: true }); }
          if (event.key !== 'Enter') return;
          event.preventDefault();
          const name = field.value.trim();
          leave();
          if (!name || name === was) return;
          once_('It could not be renamed', async made => { made.at = uuid; made.said = () => [['', 'Renamed '], [kind, was], ['', ' to '], [kind, name]]; await G.write.rename(uuid, name); made.steps = 1; made.puts.push({ rename: uuid, was, now: name }); clear(); });
        });
        for (const type of ['click', 'mousedown', 'contextmenu']) field.addEventListener(type, event => event.stopPropagation());
        field.addEventListener('blur', leave);
      };
      /* A tag or a property is deleted by the one shared way (node/ask.js remove), from the row of actions as from any row's
         menu: the red question under the first ticked row that is drawn counts what truly goes. What follows a delete, however
         it was started, is heard below (G.ask.removed): the ticks go and the list is read again. */
      const remove = uuids => { const row = uuids.map(uuid => rel.querySelector(`:is(.lk-rows > .lk-row, .lk-trow)[data-uuid="${uuid}"]`)).find(Boolean); if (row) G.ask.remove(row, uuids); };
      const offRemoved = G.ask.removed(({ gone }) => { clear(); G.read.forget(); list.again(); if (holder.dataset.tab === 'tidy' && holder.isConnected && gone?.length) G.say(`Deleted ${gone.join(', ')}.`, 'success'); });
      acts.addEventListener('click', event => {
        const at = event.target.closest('[data-act]');
        if (!at || at.disabled || busy) return;
        const act = at.dataset.act, uuids = [...pickedNow()], tab = holder.dataset.tab;
        if (act === 'clear') clear();
        else if (act === 'up') up(uuids);
        else if (act === 'under') under(at, uuids);
        else if (act === 'rename') rename(uuids[0]);
        else if (act === 'delete') remove(uuids);
        else if (act === 'values') G.read.properties().then(all => { const prop = [...all.values()].find(one => one.uuid.toLowerCase() === uuids[0]); if (prop) G.moving?.ask(holder, { from: prop.ident }); });
        else if (act === 'merge') (tab === 'props' ? mergeProps : mergeTags)(uuids).catch(error => G.write.refused('The merge could not be read', error, 'Nothing was changed.'));
      });

      // ---- a merge, said once before it is made (the owner, 24 November 2026, of the box before: "Confusing")
      /* The merge's box stands under the row of actions; asked from a line of To tidy, under that line (the box was hidden on that
         tab until 0.67.3, so Merge… there showed nothing). */
      let askAt = null, askNot = null;
      const box = () => {
        let el = holder.querySelector('.lk-merge:not(.lk-gone)');
        if (!el) { el = doc.createElement('div'); el.className = 'lk-ask lk-merge'; }
        if (holder.dataset.tab === 'tidy' && askAt?.isConnected) { const after = askAt.nextElementSibling?.matches('.lk-tidy-under') ? askAt.nextElementSibling : askAt; if (el.previousElementSibling !== after) after.after(el); }   // under the line, and under its bullets where they show
        else if (el.parentElement !== holder) acts.after(el);
        return el;
      };
      const ask = (html, keys) => {
        const el = box(), fresh = !el.dataset.asking; el.dataset.asking = 'merge'; el.innerHTML = html;
        if (holder.dataset.tab === 'tidy' && askNot) { const no = askNot; el.querySelector('.lk-answers')?.insertAdjacentHTML('beforeend', '<button type="button" class="lk-btn lk-low" data-do="not">Not this</button>'); keys = { ...keys, not: () => { close(); no(); } }; }   // asked from To tidy: its line can be put away for good
        const rolled = fresh ? G.node.comes(el) : Promise.resolve();
        const close = () => { el.removeEventListener('keydown', onKey); el.onclick = null; delete el.dataset.asking; G.node.goes(el); };
        const onKey = event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); } else if (event.key === 'Enter' && !event.target.matches('button')) { event.preventDefault(); keys.yes?.(); } };
        el.addEventListener('keydown', onKey);
        el.onclick = event => { const does = event.target.closest('[data-do]')?.dataset.do; if (does === 'leave') close(); else if (does && keys[does]) keys[does](event.target.closest('[data-do]')); };
        el.querySelector('[data-do="yes"]:not([disabled])')?.focus({ preventScroll: true });
        rolled.then(() => { if (el.isConnected && el.dataset.asking) el.scrollIntoView({ block: 'nearest' }); });
        return close;
      };
      const answers = (yes, can, other) => `<div class="lk-answers"><button type="button" class="lk-accent" data-do="yes"${can ? '' : ' disabled'}>${G.esc(yes)}</button><button type="button" class="lk-btn lk-low" data-do="leave">Cancel</button>${other ? `<button type="button" class="lk-btn lk-low" data-do="other">${G.esc(other)}</button>` : ''}</div>`;
      const wordsOf = async nodes => { const named = await G.read.names(nodes.flatMap(node => G.words.named(G.words.firstLine(node.words).line))); return node => G.words.plain(G.words.firstLine(node.words).line, named) || 'Untitled'; };
      // Tags: the one with the most nodes is kept unless another is chosen; the others' nodes, child tags, properties, the
      // values and links that point at them and the bullets on their pages go to it, and then they are deleted.
      /* Tags that are not there any more (deleted or made again elsewhere since the list was drawn) are never merged: the person is
         told, nothing is written, and the list is read again (F264 of the rundown). Answers whether all are there. */
      const stillThere = async (uuids, titles) => {
        const { byUuid } = await fresh(), gone = uuids.filter(uuid => !byUuid.has(uuid));
        if (!gone.length) return true;
        const named = gone.map(uuid => titles.get(uuid) || rel.querySelector(`.lk-row[data-uuid="${uuid}"] .lk-words`)?.textContent.trim() || 'A tag');
        G.write.refused('Nothing was merged', Object.assign(new Error(`${named.map(one => `“${one}”`).join(' and ')} ${named.length === 1 ? 'is' : 'are'} not in the graph any more: deleted or made again elsewhere since the list was drawn`), { plain: true }), 'The list is read again: tick the tags once more.');
        clear(); G.read.forget(); list.again();
        return false;
      };
      const mergeTags = async uuids => {
        if (!(await stillThere(uuids, new Map()))) return;
        const { tags, byUuid } = await fresh(), chosen = uuids.map(uuid => byUuid.get(uuid)).filter(Boolean);
        if (chosen.length < 2) return;
        const reach = new Map(await Promise.all(chosen.map(async tag => [tag.uuid, await G.read.reach(tag.id)])));
        chosen.sort((a, b) => reach.get(b.uuid).live.length - reach.get(a.uuid).live.length || a.title.localeCompare(b.title));
        let kept = chosen[0];
        const draw_ = async () => {
          // what the box counts and shows: the nodes not in Logseq's Recycle (before 0.67.3 it counted those too, and took its
          // examples from them, so it could show none); the merge itself moves every one
          const gone = chosen.filter(tag => tag !== kept), nodes = await G.read.byUuids(gone.flatMap(tag => reach.get(tag.uuid).live).slice(0, 4)), say = await wordsOf(nodes);
          const n = new Set(gone.flatMap(tag => reach.get(tag.uuid).live)).size, goneOf = uuid => gone.find(tag => reach.get(tag.uuid).tagged.includes(uuid));
          const close = ask(`<div class="lk-ask-head">Merge ${saidHtml(names(gone.map(tag => tag.title), 'tag'))} into <span class="lk-tag">${G.esc(kept.title)}</span></div>
${nodes.length ? `<div class="lk-ask-rows">${nodes.map(node => `<div class="lk-ask-line"><span class="lk-merge-node">${G.esc(say(node))}</span> <span class="lk-tag lk-going">${G.esc(goneOf(node.uuid)?.title || '')}</span> <span class="lk-tag lk-coming">${G.esc(kept.title)}</span></div>`).join('')}</div>` : ''}
<div class="lk-ask-note">${n} tagged · links to ${saidHtml(names(gone.map(tag => tag.title), 'tag'))} will point to <span class="lk-tag">${G.esc(kept.title)}</span></div>${answers('Merge', true, chosen.length === 2 ? 'Use the other name' : 'Use another name…')}`, {
            other: at => { if (chosen.length === 2) { kept = chosen.find(tag => tag !== kept); draw_(); } else G.menu(at, chosen.map(tag => ({ word: tag.title, face: 'tag', on: tag === kept, take: () => { kept = tag; draw_(); } }))); },
            yes: async () => { close(); if (!(await stillThere(chosen.map(tag => tag.uuid), new Map(chosen.map(tag => [tag.uuid, tag.title]))))) return; once_('The tags could not all be merged', async made => {
              const done = []; let part = '';
              made.at = kept.uuid; made.why = LAST; made.said = () => partly('Merged', done, part, 'tag', [['', ' into '], ['tag', kept.title]]);
              made.back = [];
              for (const tag of gone) {
                const before = made.back.length;
                try { await mergeNodes(tag, kept, made); } catch (error) { if (made.back.length > before) part = tag.title; throw error; }
              }
              for (const tag of gone) {
                const before = made.steps;
                try { await mergeTag(tag, kept, made); } catch (error) { if (made.steps > before || made.back.some(one => one.gone === tag.uuid)) part = tag.title; throw error; }
                done.push(tag.title);
              }
              clear();
            }); },
          });
        };
        await draw_();
      };
      /* A merge is made in two parts. First what points at each tag that goes, as many writes as there are nodes: links in words,
         values, the tags a property's values must have, the nodes' own tags, the bullets on its page. Each is kept as it was
         (made.back), and the Undo arrow puts these back with writes of its own: Logseq's Undo keeps only about 230 steps (tried in
         Logseq 2.0.2, 28 November 2026: of 300 steps 227 went back), and a merge of 152 nodes was 300 (F54 of the rundown). Then the
         tags themselves (their properties, child tags and pages): few steps (made.steps), taken back first, with Logseq's Undo. */
      const mergeNodes = async (gone, kept, made) => {
        const { props } = await G.read.schema(), r = await G.read.reach(gone.id), link = new RegExp(`\\[\\[${gone.uuid}\\]\\]`, 'gi');
        for (const one of r.named) { const words = one.words.replace(link, `[[${kept.uuid}]]`); if (words !== one.words) { await G.write.setWords(one.uuid, words); made.back.push({ gone: gone.uuid, words: one.uuid, was: one.words, now: words }); } }   // links in the words follow
        for (const one of r.held) { const raws = [...new Set(one.raws.map(raw => raw === gone.id ? kept.id : raw))], many = !!props.get(one.ident)?.many; if (await G.write.setValues(one.uuid, one.ident, raws, { ref: true, many })) made.back.push({ gone: gone.uuid, values: one.uuid, ident: one.ident, was: one.raws, id: gone.id, many }); }
        for (const one of r.ranges) { await G.write.range(one.uuid, [...new Set(one.ids.map(id => id === gone.id ? kept.id : id))]); made.back.push({ gone: gone.uuid, range: one.uuid, was: one.ids, id: gone.id }); }
        G.read.forget();
        const now = await G.read.reach(gone.id), has = new Set((await G.read.reach(kept.id)).tagged);
        for (const uuid of now.tagged) { const added = !has.has(uuid); if (added) { await G.write.tag(uuid, kept.uuid); has.add(uuid); } await G.write.untag(uuid, gone.uuid); made.back.push({ gone: gone.uuid, node: uuid, kept: kept.uuid, added }); }
        for (const uuid of now.bullets) { await G.write.toPage(uuid, kept.uuid); made.back.push({ gone: gone.uuid, bullet: uuid }); }
      };
      // The way back of a merge: Logseq's Undo for the tags themselves, newest first, then what pointed at them, as it was.
      const putBack = made => async () => {
        const pause = ms => new Promise(done => doc.defaultView.setTimeout(done, ms));
        for (let done = 0; done < made.steps; done++) {
          if (done && G.touch.writing()) throw Object.assign(new Error(`Undo stopped after ${done} of ${made.steps} steps, so that the words you began to write are not taken back. The merged tags stay merged.`), { plain: true });
          await G.write.undo(); await pause(350);
        }
        G.read.forget();
        const number = new Map();
        for (const uuid of new Set(made.back.map(one => one.gone).filter(Boolean))) {
          const id = await G.write.tagBack(uuid);
          if (!id) throw Object.assign(new Error('the merged tag did not come back, so its nodes stay under the tag they were merged into'), { plain: true });
          number.set(uuid, id);
        }
        const now = one => raw => raw === one.id ? number.get(one.gone) : raw, changed = [];
        for (const one of [...made.back].reverse()) {
          if (one.node) { await G.write.tag(one.node, one.gone); if (one.added) await G.write.untag(one.node, one.kept); }
          else if (one.bullet) await G.write.toPage(one.bullet, one.gone);
          else if (one.range) await G.write.range(one.range, one.was.map(now(one)));
          else if (one.values) await G.write.setValues(one.values, one.ident, one.was.map(now(one)), { ref: one.ref ?? true, many: one.many });
          else if (one.tagProps) await G.write.tagProperties(one.tagProps, one.was);
          else if (one.words) { if (one.now == null || String((await G.read.q(`[:find ?t :where [?b :block/uuid #uuid "${one.words}"] [?b :block/title ?t]]`))[0]?.[0]) === one.now) await G.write.setWords(one.words, one.was); else changed.push(one.words); }   // words changed since the merge are left as they are
        }
        if (changed.length) G.say(`${changed.length} ${changed.length === 1 ? 'bullet was' : 'bullets were'} changed after the merge and ${changed.length === 1 ? 'keeps its' : 'keep their'} words, linking the kept tag.`, 'warning');
      };
      // One tag merged into another: the tag itself, once what pointed at it has gone over (mergeNodes). Each write is counted as it
      // is made (made.steps), so a merge refused part of the way still knows how many steps of Logseq's Undo take back what it wrote.
      const mergeTag = async (gone, kept, made) => {
        G.read.forget();
        const now = await G.read.reach(gone.id);
        // Never deleted while a node still holds it: Logseq would take it off that node, and the kept tag would not be on it.
        if (now.tagged.length) throw Object.assign(new Error(`${now.tagged.length} ${now.tagged.length === 1 ? 'node still holds' : 'nodes still hold'} “${gone.title}”, so it was not deleted`), { plain: true });
        const keptProps = (await G.read.reach(kept.id)).props, more_ = now.props.filter(id => !keptProps.includes(id));
        if (more_.length) { await G.write.tagProperties(kept.uuid, [...keptProps, ...more_]); made.steps++; }
        G.read.forget();
        const tags = await G.read.tags(), keptTag = tags.get(kept.id), goneTag = tags.get(gone.id);
        for (const kid of [...tags.values()].filter(one => one.parents.includes(gone.id))) {
          if (kid.id === kept.id) { const up = G.tags.parent(goneTag, tags); made.steps += await G.write.moveTag(kept.uuid, up && up.id !== kept.id ? up.uuid : '', [gone.uuid]); }   // the kept tag stood under the other: it takes its place, under the tag the other is shown under (G.tags.parent, F95)
          else made.steps += await G.write.moveTag(kid.uuid, kid.parents.includes(kept.id) || G.tags.under(kid.id, tags).has(kept.id) ? '' : keptTag.uuid, [gone.uuid]);
        }
        await G.write.remove(gone.uuid, true); made.steps++;
      };
      /* Properties: the one most nodes hold is kept unless another is chosen; the others' values go into it and the tags that gave
         them give it. The properties are decided together (core/move.js merge), each on what the kept one will hold once the
         ones before it are in: a node that holds a value under two of them gets both, and no value is left under no property.
         A node the kept property would give a second value to, where it takes one, keeps its own under the property it stood
         under; so does a value that has bullets written under it; the box says how many of each. The merged property stays,
         empty, as before the rebuild: a property deleted and brought back by Logseq's Undo comes back as another item, and what
         pointed at it would not follow (found by hand, 26 November 2026). */
      const mergeProps = async uuids => {
        const [{ props: schema, byTag }, all] = await Promise.all([(G.read.forget(), G.read.schema()), G.read.properties()]);
        const chosen = uuids.map(uuid => [...all.values()].find(prop => prop.uuid === uuid)).filter(Boolean).map(prop => schema.get(prop.ident) && { ...schema.get(prop.ident), uuid: prop.uuid });
        if (chosen.length < 2 || chosen.some(prop => !prop)) return;
        const holders = new Map(await Promise.all(chosen.map(async prop => [prop.ident, await G.read.holders(prop.ident)])));
        chosen.sort((a, b) => holders.get(b.ident).length - holders.get(a.ident).length || a.title.localeCompare(b.title));
        let kept = chosen[0];
        const draw_ = async () => {
          const gone = chosen.filter(prop => prop !== kept), plans = G.move.merge({ kept, held: holders.get(kept.ident), gone: gone.map(prop => ({ prop, nodes: holders.get(prop.ident) })) });
          const refused = plans.find(({ made }) => made.refused && made.rows.length === 0 && made.refused.includes('different'))?.made.refused || '';
          const rows = plans.flatMap(({ prop, made }) => made.rows.filter(row => !row.skip).map(row => ({ prop, row }))), leftFor = why => plans.reduce((n, { made }) => n + (made.left.find(one => one.why === why)?.n || 0), 0);
          const changed = new Set(rows.map(one => one.row.uuid)).size, own = leftFor('one'), under_ = leftFor('under'), keeps = n => `${plural(n, 'node')} ${n === 1 ? 'keeps its' : 'keep their'} own`;
          const nodes = await G.read.byUuids(rows.slice(0, 4).map(one => one.row.uuid)), say = await wordsOf(nodes), few = (values, cls) => values.map(value => `<span class="${cls}">${G.esc(value.text || '—')}</span>`).join(', ');
          const close = ask(`<div class="lk-ask-head">Merge ${saidHtml(names(gone.map(prop => prop.title), 'prop'))} into <span class="lk-prop">${G.esc(kept.title)}</span></div>
${!refused && rows.length ? `<div class="lk-ask-rows">${rows.slice(0, 4).map(({ prop, row }, i) => `<div class="lk-ask-row"><div class="lk-ask-words">${G.esc(nodes[i] ? say(nodes[i]) : row.words || 'Untitled')}</div><div><span class="lk-prop">${G.esc(prop.title)}</span> ${few(row.goes, 'lk-going')}</div><div><span class="lk-prop">${G.esc(kept.title)}</span> ${[few(row.stays, ''), few(row.comes, 'lk-coming')].filter(Boolean).join(', ') || '—'}</div></div>`).join('')}${rows.length > 4 ? `<div class="lk-ask-more">and ${rows.length - 4} more</div>` : ''}</div>` : ''}
<div class="lk-ask-note">${refused ? G.esc(refused) : `${plural(changed, 'node')}${own ? ` · ${keeps(own)}, as ${G.esc(kept.title)} takes one value` : ''}${under_ ? ` · ${keeps(under_)}, as a value that has bullets written under it stays where it is` : ''}`}</div>${answers('Merge', !refused, chosen.length === 2 ? 'Use the other name' : 'Use another name…')}`, {
            other: at => { if (chosen.length === 2) { kept = chosen.find(prop => prop !== kept); draw_(); } else G.menu(at, chosen.map(prop => ({ word: prop.title, face: 'prop', on: prop === kept, take: () => { kept = prop; draw_(); } }))); },
            yes: () => { if (refused) return; close(); once_('The properties could not all be merged', async made => {
              const done = []; let part = '';
              made.at = kept.uuid; made.why = LAST; made.said = () => partly('Merged', done, part, 'prop', [['', ' into '], ['prop', kept.title]]);
              const REF = ['node', 'date', 'asset'].includes(kept.type);
              /* Each write is kept as it was before (made.back), and the Undo arrow writes it back: a merge of a few hundred holders
                 was up to three steps of Logseq's Undo a node, past the about 230 Logseq keeps (F54 of the rundown). */
              made.back = [];
              const raws = list => new Map(list.map(node => [node.uuid, node.values.map(value => value.raw)]));
              const keptNow = raws(holders.get(kept.ident));
              for (const { prop, made: planned } of plans) {
                const before = made.back.length, goneWas = raws(holders.get(prop.ident));
                try {
                  for (const row of planned.rows.filter(one => !one.skip)) {
                    if (row.comes.length) {
                      const next = [...row.stays, ...row.comes].map(value => value.raw), was = keptNow.get(row.uuid) || [];
                      if (await G.write.setValues(row.uuid, kept.ident, next, { ref: REF, many: kept.many })) { made.back.push({ values: row.uuid, ident: kept.ident, was, ref: REF, many: kept.many }); keptNow.set(row.uuid, next); }
                    }
                    if (await G.write.setValues(row.uuid, prop.ident, [], {})) made.back.push({ values: row.uuid, ident: prop.ident, was: goneWas.get(row.uuid) || [], ref: REF, many: prop.many });
                  }
                  // The tags that gave the merged property give the kept one.
                  for (const [tagId, idents] of byTag) if (idents.includes(prop.ident)) {
                    const tag = tagIndex.get(tagId), now = (await G.read.reach(tagId)).props, keptId = (await G.read.node(kept.uuid))?.id, propId = (await G.read.node(prop.uuid))?.id;
                    if (!tag || !keptId) continue;
                    await G.write.tagProperties(tag.uuid, [...new Set(now.filter(id => id !== propId).concat(keptId))]); made.back.push({ tagProps: tag.uuid, was: now });
                  }
                } catch (error) { if (made.back.length > before) part = prop.title; throw error; }
                done.push(prop.title);
              }
              clear();
            }); },
          });
        };
        await draw_();
      };

      // ---- History: what was changed here, newest first
      /* To tidy (core/tags.js tidy; the owner agreed, 6 December 2026, "ok agree"): tags no note holds, tags one note holds,
         properties seldom filled on a tag, properties no note holds. Each says why it is there; a press on a name opens its
         page (with Shift, in the sidebar), where it is merged, taken off or deleted as anywhere. Read again as the graph changes. */
      const tidy_ = holder.querySelector(':scope > .lk-tidy');
      /* Each kind of To tidy, by its heading. The grey line of why under each went (the owner, 7 December 2026: "the grey
         explanation lines under each heading are noise, remove them"): each line says its own why. */
      /* The headings in everyday words (the owner, 10 December 2026: "Language needs to be clearer. Things like 'Tags that may
         stand in the wrong place' should be something clearer. What does values that don't fit mean?"). "Values that don’t fit"
         was two things, now each under its own heading: pages held under a property that asks for a tag they lack (misfits),
         and a text property whose values are all amounts or all days (kinds). */
      const TIDY = { empty: 'Unused tags', once: 'Tags used only once', seldom: 'Properties rarely filled in', never: 'Unused properties',
        wants: 'Properties worth adding to a tag', tagTwins: 'Possible duplicate tags', propTwins: 'Possible duplicate properties',
        places: 'Tags that may belong under another tag', moves: 'Properties that may belong on another tag', misfits: 'Pages missing the tag their property expects',
        kinds: 'Text properties that hold numbers or dates', same: 'Possible duplicate values', not: 'Said no to' };
      // the kinds only to look at, after those with a press: four lines, and the rest at a press (the owner's yes to the layout)
      const LOOK = new Set(['empty', 'once', 'seldom', 'never', 'not']), SHOWN = 4, opened = new Set();
      /* Values that may be the same (core/same.js; the owner, 7 December 2026: "build 3"): written another way, one letter off,
         shortened ("Amex"), or meaning nearly the same to the meaning model. */
      const WHY_SAME = { spelled: 'nearly the same spelling', shortened: 'one is a short form of the other', meaning: 'similar meaning', bullets: 'used on similar bullets' };
      /* A line of To tidy, drawn with the plugin's own parts (the owner, 7 December 2026, "yes" to that layout, after "why did you
         suddenly use a macos butoon where that is used nowhere in thi sui"): what changes, said once as "this → that", each name
         opening its page; why right after it, small and grey (the owner: "the reasons on the right are too far from the names");
         and at the line's end the press, as in Ontology's row of actions, which first opens a box with examples of what it changes. */
      const PANEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M14.5 4.5v15"/></svg>';
      const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6l-6 6"/></svg>';
      const itemOf = (kind, i) => (kind === 'wants' ? wanted : kind === 'same' ? sames : hangs[kind] || tidyGroups.find(g => g.kind === kind)?.items)?.[Number(i)];
      const shown = new Set();   // the lines whose bullets show under them, by what the line names (keyOf): in the sidebar
      let chosen = '';   // on the page: the one line whose bullets the panel at the right shows, by what it names
      // at: 'kind i' of a line that has bullets to show: the arrow before it, and under it the room for them while they show
      const row = (say, why, act = '', at = '') => {
        const one = at ? itemOf(...at.split(' ')) : null, key = one && bulletsKnown(at.split(' ')[0], one) !== 0 ? keyOf(at.split(' ')[0], one) : '', open = !!key && (wide ? chosen === key : shown.has(key));   // no arrow where the line is known to have no bullets
        const say_ = `<span class="lk-tidy-say">${say}${why ? ` <span class="lk-tidy-on">${why}</span>` : ''}</span>`;
        /* On the page the press that shows the line's bullets stands at the line's right end, a panel opening at the right
           with how many bullets there are (the owner, 10 December 2026: "having a chevron at the left side seems like it would
           unfold. at something on the right side end"). In the sidebar the bullets do unfold under the line: the arrow at the
           left stays there. A line with no bullets has the same room empty, so Not this stands in one column. */
        if (wide) {
          const n = one ? bulletsKnown(at.split(' ')[0], one) : null;
          const peek = key ? `<button type="button" class="lk-tidy-peek" data-show="${at}" data-key="${G.esc(key)}" aria-expanded="${open}" aria-label="Its bullets" title="${open ? 'Hide its bullets' : 'Show its bullets at the right'}">${PANEL}${n ? `<span>${n}</span>` : ''}</button>` : '<span class="lk-tidy-peek"></span>';
          return `<div class="lk-tidy-row${open ? ' lk-lit' : ''}">${say_}${act}${peek}</div>`;
        }
        return `<div class="lk-tidy-row">${key ? `<button type="button" class="lk-tidy-fold" data-show="${at}" data-key="${G.esc(key)}" aria-expanded="${open}" aria-label="Its bullets" title="${open ? 'Hide its bullets' : 'Show its bullets'}">${CHEV}</button>` : '<span class="lk-tidy-fold"></span>'}${say_}${act}</div>${open ? `<div class="lk-rel lk-tidy-under" data-under="${G.esc(key)}"></div>` : ''}`;
      };
      const arrow = ' <span class="lk-tidy-to">→</span> ';
      const notBy = (kind, i) => `<button type="button" class="lk-btn lk-low lk-tidy-not" data-not="${kind} ${i}">Not this</button>`;
      // a line's own press, which first opens a box that says what it would change, then Not this (the owner, 7 December 2026:
      // "I cannot say no or not this for tags it views as similar"); both always on show since 10 December 2026
      const mendBy = (icon, data, words) => { const [, at, v] = data.match(/data-(fit|want|same|off|del)="([^"]*)"/) || [], [kind, i] = at === 'want' ? ['wants', v] : at === 'same' ? ['same', v] : v.split(' ');
        return `<button type="button" class="${icon === 'bin' ? 'lk-del' : `lk-btn lk-low lk-i-${icon}`} lk-tidy-make" ${data}>${words}</button>${kind ? notBy(kind, i) : ''}`; };
      const quiet = words => `<span class="lk-tidy-quiet">${words}</span>`;
      const chip = (kind, title) => `<span class="lk-${kind}">${G.esc(title || '')}</span>`;
      const open_ = (uuid, inner) => `<button type="button" class="lk-tidy-line" data-to="${G.esc(String(uuid || '').toLowerCase())}">${inner}</button>`;
      const sameLine = (one, i) => row(open_(one.go.uuid, `“${G.esc(one.go.title)}”`) + arrow + open_(one.keep.uuid, `“${G.esc(one.keep.title)}”`), `under ${G.esc(one.prop?.title || 'a property')} · ${WHY_SAME[one.why]}`, mendBy('merge', `data-same="${i}"`, 'Merge…'), `same ${i}`);
      /* The properties a tag's bullets keep saying in words (core/wants.js; the owner, 7 December 2026: "build 5"). */
      const KIND = { number: 'a number', date: 'a day', node: 'a page' };
      const wantLine = (one, i) => row(chip('prop', one.title) + arrow + tagSpan(one.tag), `${one.n} of ${one.of} bullets mention ${one.type === 'number' ? 'an amount' : one.type === 'date' ? 'a day' : `a ${G.esc(one.title)}`}${one.ident ? ' · the property exists already' : ''}`, mendBy('plus', `data-want="${i}"`, 'Add…'), `wants ${i}`);
      let wanted = [], wantNotes = [];
      const findWants = async (tags, props, byTag) => {
        const [notes, links] = await Promise.all([G.read.tagNotes(), G.read.tagLinks()]);
        wantNotes = notes.map(n => ({ ...n, links: links.get(n.id) || [] }));   // the box before Add… shows a few of them
        return G.wants.wants({ tags, notes: wantNotes, byTag, props, today: G.days.number(new Date()) });
      };
      const addWant = one => { let whole = false; return once_('The property could not be added', async made => {
        made.at = String(one.tag.uuid).toLowerCase();
        made.said = () => [['', 'Added '], ['prop', one.title], ['', ' to '], ['tag', one.tag.title]];
        let ident = one.ident;
        if (!ident) { const got = await G.write.newProperty(one.title, one.type, false, one.range); made.steps += 1 + (one.range.length ? 1 : 0); ident = got.ident; }
        const id = (await G.read.q(`[:find ?p :where [?p :db/ident :${ident}]]`))[0]?.[0], gives = await G.read.gives(one.tag.uuid);
        if (!id) throw Object.assign(new Error(`“${one.title}” could not be read once made`), { plain: true });
        if (!gives.includes(id)) { await G.write.tagProperties(one.tag.uuid, [...gives, id]); made.steps++; }
        whole = true;
      }).then(() => { if (whole) G.say(`${one.tag.title} has the property ${one.title} now: Auto-fill fills it from the words of the bullets you leave.`, 'success'); }); };
      let sames = [];
      const findSame = async props => {
        const values = await G.read.valuePages(), all = [...values.values()].flat(), vecs = new Map();
        if (all.length && await G.sense.ready().catch(() => false)) { const got = await G.sense.vectors(all.map(v => v.title)); all.forEach((v, i) => { if (got[i]) vecs.set(v.id, got[i]); }); }
        const out = [];
        for (const [ident, list] of values) for (const one of G.same.pairs(list, { vec: id => vecs.get(id), cosine: G.embed.cosine })) out.push({ ...one, ident, prop: props.get(ident) });
        return out;
      };
      const makeOne = one => { let whole = false; return once_('The two values could not be made one', async made => {
        made.at = one.keep.uuid; made.why = LAST; made.back = [];
        made.said = () => [['', 'Merged '], ['', `“${one.go.title}”`], ['', ' into '], ['', `“${one.keep.title}”`]];
        await mergeNodes({ id: one.go.id, uuid: one.go.uuid, title: one.go.title }, { id: one.keep.id, uuid: one.keep.uuid, title: one.keep.title }, made);
        await G.write.remove(one.go.uuid, true); made.steps++; whole = true;
      }).then(() => { if (whole) G.say(`“${one.go.title}” is now “${one.keep.title}” on every bullet that held it. Ontology’s History takes it back.`, 'success'); }); };
      /* Whether the tags and properties hang together (core/coherence.js; the owner, 7 December 2026: "i need help with
         organizing and tidying ontology and properties and whether there is coherence", and all four ways when asked):
         tags or properties that may be one, a tag that reads like another branch, a property on the wrong tag, values that
         do not fit. Each line opens what it names, and its one button mends it (with History and the Undo arrow). */
      let hangs = { tagTwins: [], propTwins: [], places: [], moves: [], misfits: [] }, schemaNow = { props: new Map(), tags: new Map() }, waitingKinds = false;
      const findFits = async (tags, pairs, props, byTag, held) => {
        const [values, texts] = await Promise.all([G.read.valuePages(), G.read.textValues()]), vecs = new Map(), list = [...tags.values()];
        if (list.length && await G.sense.ready().catch(() => false)) { const got = await G.sense.vectors(list.map(t => t.title)); list.forEach((t, i) => { if (got[i]) vecs.set(t.id, got[i]); }); }
        let built = await G.kinds.built({ wait: false }).catch(() => null);
        // drawn again once the notes' meanings are made, and again after a change once they are read anew: until 0.68.0 only the
        // first time, so a tag in the wrong place showed only if the bullets had not changed since
        if (!waitingKinds) { waitingKinds = true; G.kinds.built({ wait: true }).then(got => { waitingKinds = false; if (got && got.R !== built?.R) tidyNow().catch(() => {}); }, () => { waitingKinds = false; }); }
        const C = G.coherence;
        const { alike, places } = C.mutual(built ? C.misplaced({ tags, notes: built.R.notes }) : []);
        return { tagTwins: C.tagDoubles({ tags, pairs, vec: id => vecs.get(id), cosine: G.embed.cosine, alike, notes: built?.R.notes }), propTwins: C.propDoubles({ props, held }),
          places, moves: C.placement({ tags, byTag, pairs, held }),
          misfits: C.misfits({ tags, pairs, props, values, texts, isDay: text => !!G.days.typed(text) }) };
      };
      const tagSpan = tag => open_(tag?.uuid, chip('tag', tag?.title));
      const propSpan = prop => open_(prop?.uuid, chip('prop', prop?.title));
      const both = (a, b, word) => a === b ? `${plural(a, word)} each` : `${a} and ${plural(b, word)}`;
      const few = list => list.slice(0, 3).map(v => `“${G.esc(v.title)}”`).join(', ') + (list.length > 3 ? ` and ${list.length - 3} more` : '');   // the property merge's box says values so too
      const pages = list => list.slice(0, 3).map(v => open_(v.uuid, `“${G.esc(v.title)}”`)).join(', ') + (list.length > 3 ? ` <span class="lk-tidy-quiet">and ${list.length - 3} more</span>` : '');
      const fitLines = {
        tagTwins: (one, i) => row(tagSpan(one.go) + arrow + tagSpan(one.keep), `${WHY_SAME[one.why]} · ${both(one.go.under.size, one.keep.under.size, 'bullet')}`, mendBy('merge', `data-fit="tagTwins ${i}"`, 'Merge…'), `tagTwins ${i}`),
        propTwins: (one, i) => row(propSpan(one.go) + arrow + propSpan(one.keep), `${WHY_SAME[one.why]} · filled in on ${both(one.go.holders.size, one.keep.holders.size, 'bullet')}`, mendBy('merge', `data-fit="propTwins ${i}"`, 'Merge…'), `propTwins ${i}`),
        places: (one, i) => { const tag = schemaNow.tags.get(one.tag), to = schemaNow.tags.get(one.to), up = G.tags.parent(tag, schemaNow.tags);
          return row(tagSpan(tag) + arrow + `under ${tagSpan(to)}`, `${one.n} of its ${one.of} bullets read like the bullets of ${G.esc(to?.title || '')}${up ? `, not of ${G.esc(up.title)}` : ''}`, mendBy('move', `data-fit="places ${i}"`, 'Move…'), `places ${i}`); },
        moves: (one, i) => { const prop = schemaNow.props.get(one.ident), to = schemaNow.tags.get(one.to), from = one.from.map(id => schemaNow.tags.get(id)).filter(Boolean);
          return row(propSpan(prop) + arrow + tagSpan(to), one.way === 'up' ? `every tag under it has it: ${from.map(tag => G.esc(tag.title)).join(', ')}` : `it is on ${G.esc(from[0]?.title || '')}, but only bullets tagged ${G.esc(to?.title || '')} fill it in, ${one.n} of ${one.of}`, mendBy('move', `data-fit="moves ${i}"`, 'Move…'), `moves ${i}`); },
        misfits: (one, i) => { const prop = schemaNow.props.get(one.ident), under = `held under ${G.esc(prop?.title || '')}`, at = `misfits ${i}`;
          if (one.way === 'kind') return row(propSpan(prop), `${one.n} of its ${one.of} values are ${one.kind === 'number' ? 'amounts · as a number property they could be added up' : 'dates · as a date property they could be sorted'}`, notBy('misfits', i), at);
          const range = one.range.map(id => schemaNow.tags.get(id)).filter(Boolean), lines = [], asks = range.map(tag => G.esc(tag.title)).join(' or ');
          if (one.untagged.length) lines.push(range.length === 1 ? row(pages(one.untagged) + arrow + tagSpan(range[0]), `${under}, which expects pages tagged ${asks}`, mendBy('plus', `data-fit="misfits ${i}"`, 'Tag…'), at)
            : row(pages(one.untagged), `${under}, which expects pages tagged ${asks}`, notBy('misfits', i), at));
          if (one.other.length) lines.push(row(pages(one.other), `${under}, which expects pages tagged ${asks} · these have another tag`, one.untagged.length ? '' : notBy('misfits', i), one.untagged.length ? '' : at));
          return lines.join(''); },
      };
      // a kind under its heading, a hairline over its list and under each line, as in the Properties tab
      const group = (key, lines, n) => { if (!n) return ''; const all = !LOOK.has(key) || opened.has(key) || lines.length <= SHOWN + 1;
        return `<div class="lk-tidy-group" data-kind="${key}"><div class="lk-tidy-head">${TIDY[key]}<span>${n}</span></div><div class="lk-tidy-list">${(all ? lines : lines.slice(0, SHOWN)).join('')}${all ? '' : `<button type="button" class="lk-tidy-more" data-more="${key}">${lines.length - SHOWN} more</button>`}</div></div>`; };
      const fitGroup = key => group(key, hangs[key].map(fitLines[key]), hangs[key].length);
      // "Values that don’t fit" under two plain headings: pages missing a tag (misfits), text that is numbers or dates (kinds)
      const misfitGroup = key => { const lines = hangs.misfits.map((one, i) => (one.way === 'kind') === (key === 'kinds') ? fitLines.misfits(one, i) : '').filter(Boolean); return group(key, lines, lines.length); };
      const identId = async ident => (await G.read.q(`[:find ?p :where [?p :db/ident :${ident}]]`))[0]?.[0];
      const mend = (key, one) => {
        if (key === 'tagTwins') return mergeTags([one.go.uuid, one.keep.uuid]);
        if (key === 'propTwins') return mergeProps([one.go.uuid, one.keep.uuid]);
        /* Each change says that it was made, in the message at the bottom (the owner, 10 December 2026: "Have confirmation of
           actions"): the line it was pressed on goes from the list, which alone did not say whether it was done or put away. */
        const done = words => ok => { if (ok) G.say(`${words} Ontology’s History takes it back.`, 'success'); };
        if (key === 'seldom') return once_('The property could not be taken off', async made => {
          const id = await identId(one.ident), had = await G.read.gives(one.on.uuid);
          made.at = String(one.on.uuid).toLowerCase(); made.said = () => [['', 'Took '], ['prop', one.title], ['', ' off '], ['tag', one.on.title]];
          if (id && had.includes(id)) { await G.write.tagProperties(one.on.uuid, had.filter(x => x !== id)); made.steps++; made.puts.push({ gives: one.on.uuid, prop: id, on: false }); }
        }).then(done(`${one.title} is off ${one.on.title}; what was filled in stays.`));
        if (key === 'places') { const tagNow = schemaNow.tags.get(one.tag), toNow = schemaNow.tags.get(one.to); return once_('The tag could not be moved', async made => {
          const { tags } = await fresh(), tag = tags.get(one.tag), to = tags.get(one.to);
          if (!tag || !to) return;
          const was = tag.parents.map(id => tags.get(id)?.uuid).filter(Boolean);
          made.at = tag.uuid; made.said = () => [['', 'Moved '], ['tag', tag.title], ['', ' under '], ['tag', to.title]];
          const steps = await G.write.moveTag(tag.uuid, to.uuid, was);
          if (steps) { made.steps += steps; made.puts.push({ tag: tag.uuid, was, now: [to.uuid] }); }
        }).then(done(`${tagNow?.title || 'The tag'} stands under ${toNow?.title || 'its new tag'} now.`)); }
        if (key === 'moves') { const propNow = schemaNow.props.get(one.ident), toNow = schemaNow.tags.get(one.to); return once_('The property could not be moved', async made => {
          const prop = schemaNow.props.get(one.ident), to = schemaNow.tags.get(one.to), id = await identId(one.ident);
          if (!prop || !to || !id) return;
          made.at = String(to.uuid).toLowerCase(); made.said = () => [['', 'Moved '], ['prop', prop.title], ['', ' to '], ['tag', to.title]];
          const onTo = await G.read.gives(to.uuid);
          if (!onTo.includes(id)) { await G.write.tagProperties(to.uuid, [...onTo, id]); made.steps++; made.puts.push({ gives: to.uuid, prop: id, on: true }); }
          for (const from of one.from.map(t => schemaNow.tags.get(t)).filter(Boolean)) {
            const had = await G.read.gives(from.uuid);
            if (had.includes(id)) { await G.write.tagProperties(from.uuid, had.filter(x => x !== id)); made.steps++; made.puts.push({ gives: from.uuid, prop: id, on: false }); }
          }
        }).then(done(`${propNow?.title || 'The property'} is on ${toNow?.title || 'its new tag'} now.`)); }
        if (key === 'misfits') { const rangeNow = schemaNow.tags.get(one.range[0]); return once_('The pages could not all be tagged', async made => {
          const range = schemaNow.tags.get(one.range[0]), prop = schemaNow.props.get(one.ident);
          if (!range) return;
          made.said = () => [['', 'Tagged '], ['tag', range.title], ['', ' on '], ['', plural(made.steps, 'page')], ['', ' under '], ['prop', prop?.title || '']];
          for (const page of one.untagged) { await G.write.tag(page.uuid, range.uuid); made.steps++; made.at ||= page.uuid; made.puts.push({ tagged: page.uuid, with: range.uuid }); }
        }).then(done(`${plural(one.untagged.length, 'page')} tagged ${rangeNow?.title || ''}.`)); }
      };
      /* Every kind has a press of its own, not only Not this (the owner, 10 December 2026: "Add the ability to act on sections
         like Tags one note holds and not just have 'Not this'"): an unused tag or property, and a tag used once, Delete… (the
         one shared delete, with its red question); a property rarely filled in on a tag, Take off… that tag. */
      const tidyLine = (one, kind, i) => one.on ? row(propSpan(one) + ` ${quiet('on')} ` + tagSpan(one.on), `filled in on ${one.n} of its ${one.of} bullets`, mendBy('minus', `data-off="${kind} ${i}"`, 'Take off…'), `${kind} ${i}`)
        : row(open_(one.uuid, chip(one.what === 'tag' ? 'tag' : 'prop', one.title)), kind === 'once' ? 'on 1 bullet' : kind === 'empty' ? 'on no bullet' : 'not filled in anywhere', mendBy('bin', `data-del="${kind} ${i}"`, 'Delete…'), kind === 'once' ? `${kind} ${i}` : '');
      /* The bullets a line is about, shown under it at a press on its arrow: [{ name, ids | uuids }], one list, or two with a
         name each where the line sets two things side by side. */
      let facts = { pairs: [], held: new Map() };
      const tagBullets = id => { const under = G.tags.under(id, schemaNow.tags); return [...new Set(facts.pairs.filter(([tag]) => under.has(tag)).map(([, node]) => node))]; };
      const wantSays = (one, note) => { const X = G.extract, today = G.days.number(new Date()); return one.type === 'number' ? X.money(note.text).find(m => !m.bare)?.label : one.type === 'date' ? X.dates(note.text, today)[0]?.label : (one.range.some(r => note.links.includes(r)) ? '' : null); };
      const bulletsOf = async (kind, one) => {
        const filled = ident => facts.held.get(ident) || [];
        if (kind === 'tagTwins') return [one.go, one.keep].map(tag => ({ name: tag.title, ids: [...tag.under] }));
        if (kind === 'propTwins') return [one.go, one.keep].map(prop => ({ name: prop.title, ids: [...prop.holders] }));
        if (kind === 'same') return Promise.all([one.go, one.keep].map(async value => ({ name: `“${value.title}”`, uuids: (await G.read.reach(value.id)).held.filter(h => h.ident === one.ident).map(h => h.uuid) })));
        if (kind === 'places') return [{ name: '', ids: tagBullets(one.tag) }];
        if (kind === 'moves') { const mine = new Set(one.from.flatMap(tagBullets)); return [{ name: '', ids: filled(one.ident).filter(id => mine.has(id)) }]; }
        if (kind === 'misfits') {
          if (one.way === 'kind') return [{ name: '', ids: filled(one.ident) }];
          return [{ name: '', ids: misfitHolders(one) }];
        }
        if (kind === 'wants') return [{ name: '', ids: wantNotes.filter(note => note.tags.includes(one.tag.id) && wantSays(one, note) != null).map(note => note.id) }];
        if (kind === 'once') return [{ name: '', ids: tagBullets(one.id) }];
        if (kind === 'seldom') { const mine = new Set(tagBullets(one.on.id)); return [{ name: '', ids: filled(one.ident).filter(id => mine.has(id)) }]; }
        return [];
      };
      // the bullets that hold the pages a property expects another tag of: each page read with the bullets that hold it (read.valuePages)
      const misfitHolders = one => [...new Set([...one.untagged, ...one.other].flatMap(page => [...(page.holders || [])]))];
      // how many bullets a line has to show, where that is known without asking the graph (null where it is not)
      const bulletsKnown = (kind, one) => { const filled = ident => facts.held.get(ident) || [], among = (ident, tags) => { const mine = new Set(tags.flatMap(tagBullets)); return filled(ident).filter(id => mine.has(id)).length; };
        return kind === 'moves' ? among(one.ident, one.from) : kind === 'seldom' ? among(one.ident, [one.on.id]) : kind === 'places' ? tagBullets(one.tag).length : kind === 'once' ? tagBullets(one.id).length
          : kind === 'tagTwins' ? one.go.under.size + one.keep.under.size : kind === 'propTwins' ? one.go.holders.size + one.keep.holders.size : kind === 'misfits' ? (one.way === 'kind' ? filled(one.ident).length : misfitHolders(one).length)
          : kind === 'same' ? (one.go.holders?.size || 0) + (one.keep.holders?.size || 0) : kind === 'wants' ? wantNotes.filter(note => note.tags.includes(one.tag.id) && wantSays(one, note) != null).length : null; };   // every line its count at the line's end (the owner, 10 December 2026: "fix 4")
      const unders = new Map();   // what shows under a line -> its list (G.node.listing)
      // The bullets of a line as lists that unfold in place. now(): the line as the list has it at that moment (it is read again as the graph changes).
      const bulletsRead = (key, kind, now) => async () => {
          const out = [], one = now();
          if (!one) return out;
          for (const [n, list] of (await bulletsOf(kind, one)).entries()) {
            const nodes = (list.uuids ? await G.read.byUuids(list.uuids) : [...(await G.read.describe(list.ids)).values()]).filter(Boolean), sits = await G.read.where(nodes.filter(node => !node.isPage).map(node => node.id));
            out.push({ key: `tidy:${key}:${n}`, kind: 'group', name: list.name || '', tag: '', rows: nodes.map(node => ({ ...node, tagShown: true, dayShown: node.day, where: node.isPage ? [] : (sits.get(node.id) || []).filter(step => !step.day).slice(0, 2) })) });
          }
          return out.some(list => list.name) ? out : out.filter(list => list.rows.length);
      };
      const mountUnder = el => {
        const key = el.dataset.under, at = el.previousElementSibling?.querySelector('[data-show]')?.dataset.show, [kind, i] = at ? at.split(' ') : [], one = at ? itemOf(kind, i) : null;
        if (!one) return;
        unders.set(key, G.node.listing(el, bulletsRead(key, kind, () => one), { few: 5, none: 'No bullets' }));
      };
      /* The panel at the right of the page: one line's bullets at a time, twenty-five of each list before "Show more", the
         panel scrolling by itself beside the list. It stands outside what To tidy draws anew, so a bullet opened in it stays
         open while the list changes; it shuts with its ×, with a second press on the line's arrow, and when its line goes. */
      const side_ = holder.querySelector(':scope > .lk-tidy-side');
      let sideList = null;
      const SHUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      const lineOf = key => [...tidy_.querySelectorAll('[data-show][data-key]')].find(el => el.dataset.key === key) || null;
      const sideShut = () => {
        if (!chosen) return;
        chosen = ''; sideList?.off(); sideList = null; side_.textContent = '';
        holder.classList.remove('lk-tidy-open', 'lk-tidy-coming');
      };
      const sideShow = (key, kind, said) => {
        const fresh = !chosen;
        sideList?.off(); chosen = key;
        side_.innerHTML = `<div class="lk-tidy-side-head"><span class="lk-tidy-side-say">${G.esc(said)}</span><button type="button" class="lk-tidy-side-shut" aria-label="Close" title="Close">${SHUT}</button></div><div class="lk-rel"></div>`;
        side_.scrollTop = 0;
        const now = () => { const at = lineOf(key)?.dataset.show; return at ? itemOf(...at.split(' ')) : null; };
        sideList = G.node.listing(side_.lastElementChild, bulletsRead(key, kind, now), { few: 25, none: 'No bullets' });
        holder.classList.add('lk-tidy-open');
        if (fresh) { holder.classList.add('lk-tidy-coming'); setTimeout(() => holder.classList.remove('lk-tidy-coming'), 400); }   // it comes in from the right once; from line to line it only changes what it shows
      };
      side_.addEventListener('click', event => { if (event.target.closest('.lk-tidy-side-shut')) { const fold = lineOf(chosen); sideShut(); litLine(fold, false); tidyHtml = render(); } });
      const litLine = (fold, on) => { if (!fold) return; fold.setAttribute('aria-expanded', String(on)); fold.title = on ? 'Hide its bullets' : wide ? 'Show its bullets at the right' : 'Show its bullets'; if (wide) fold.closest('.lk-tidy-row').classList.toggle('lk-lit', on); };
      const dropUnders = () => { for (const one of unders.values()) one.off(); unders.clear(); };
      /* Not this (the owner, 7 December 2026: "how do you say no to something", then "yes build it"): a line put away stays away,
         in this graph, on this Mac; the lines said no to are listed last, each with Bring back. A line is known by what it names,
         by uuid, so it stays away however the list is read again. */
      let nos = [];
      const noKept = async () => G.touch.kept(`lk.tidy-not/${await graph()}`, []);
      const sorted = (...uuids) => uuids.map(u => String(u || '').toLowerCase()).sort().join(' ');
      const keyOf = (kind, one) => {
        const tag = id => String(schemaNow.tags.get(id)?.uuid || id).toLowerCase();
        if (kind === 'tagTwins' || kind === 'propTwins') return `${kind} ${sorted(one.go.uuid, one.keep.uuid)}`;
        if (kind === 'same') return `same ${one.ident} ${sorted(one.go.uuid, one.keep.uuid)}`;
        if (kind === 'places') return `places ${tag(one.tag)} ${tag(one.to)}`;
        if (kind === 'moves') return `moves ${one.ident} ${one.way} ${tag(one.to)}`;
        if (kind === 'misfits') return `misfits ${one.ident} ${one.way}`;
        if (kind === 'wants') return `wants ${String(one.tag.uuid).toLowerCase()} ${one.type} ${String(one.title).toLowerCase()}`;
        return `${kind} ${String(one.uuid || '').toLowerCase()}${one.on ? ` ${String(one.on.uuid || '').toLowerCase()}` : ''}`;
      };
      const unwanted = () => {
        const no = new Set(nos.map(n => n.key)), keep = kind => one => !no.has(keyOf(kind, one));
        wanted = wanted.filter(keep('wants')); sames = sames.filter(keep('same'));
        for (const kind of Object.keys(hangs)) hangs[kind] = hangs[kind].filter(keep(kind));
        /* What a Not this teaches (core/coherence.js taught; the owner, 7 December 2026, "yes build 2"): two tags said not to be
           one keep the tags they stand under apart; a tag said not to go under a tag keeps the tags beside it from going there. */
        const byUuid = new Map([...schemaNow.tags.values()].map(tag => [String(tag.uuid).toLowerCase(), tag.id])), idOf = uuid => byUuid.get(uuid);
        const noPairs = [], noMoves = [];
        for (const one of nos) { const [kind, ...rest] = String(one.key).split(' ');
          if (kind === 'tagTwins' && idOf(rest[0]) != null && idOf(rest[1]) != null) noPairs.push([idOf(rest[0]), idOf(rest[1])]);
          if (kind === 'places' && idOf(rest[0]) != null && idOf(rest[1]) != null) noMoves.push([idOf(rest[0]), idOf(rest[1])]); }
        if (noPairs.length || noMoves.length) {
          const t = G.coherence.taught({ tags: schemaNow.tags, noPairs, noMoves });
          hangs.tagTwins = hangs.tagTwins.filter(one => !t.twin(one.go.id, one.keep.id));
          hangs.places = hangs.places.filter(one => !t.move(one.tag, one.to));
        }
        tidyGroups = tidyGroups.map(g => ({ ...g, items: g.items.filter(keep(g.kind)) })).filter(g => g.items.length);
      };
      const sayNo = async (kind, one, said) => { const kept = await noKept(), key = keyOf(kind, one); nos = [...kept.get().filter(n => n.key !== key), { key, kind, said, at: Date.now() }]; kept.set(nos); shown.delete(key); unwanted(); drawTidy(); G.say('Put away under “Said no to”, at the end of To tidy.'); };
      const bringBack = async i => { const kept = await noKept(), one = nos[i]; if (!one) return; nos = kept.get().filter(n => n.key !== one.key); kept.set(nos); await tidyNow(); };
      const saidOn = el => { const say = el?.querySelector('.lk-tidy-say')?.cloneNode(true); say?.querySelector('.lk-tidy-on')?.remove(); return say ? say.textContent.replace(/\s+/g, ' ').trim() : ''; };
      const noLine = (one, i) => row(G.esc(one.said), G.esc(TIDY[one.kind === 'misfits' && / kind$/.test(one.key) ? 'kinds' : one.kind] || ''), `<button type="button" class="lk-btn lk-low lk-i-undo lk-tidy-make" data-back="${i}">Bring back</button>`);
      /* Before a press of To tidy writes anything, a box under its line shows what it would change, with examples, as the merge's
         box does (the owner, 7 December 2026: "are there example of what merge or move or tag would actually mean like elsewhere
         used in the ui", and "yes" to such a box for Move, Tag, Add and the value merge). Its first press does what the line's
         press did before. */
      const mark_ = (kind, title, how = '') => `<span class="lk-${kind}${how ? ` ${how}` : ''}">${G.esc(title || '')}</span>`;
      const rowsOf = (list, more = 0) => list.length ? `<div class="lk-ask-rows">${list.map(line => `<div class="lk-ask-line">${line}</div>`).join('')}${more > 0 ? `<div class="lk-ask-more">and ${more} more</div>` : ''}</div>` : '';
      const saidOf = async uuids => { const nodes = await G.read.byUuids(uuids), say = await wordsOf(nodes); return nodes.map(node => `<span class="lk-merge-node">${G.esc(say(node))}</span>`); };
      const look = async (key, one) => {
        const show = (head, rows, note, yes, run, other) => { const close = ask(`<div class="lk-ask-head">${head}</div>${rows}${note ? `<div class="lk-ask-note">${note}</div>` : ''}${answers(yes, true, other?.[0])}`, { yes: () => { close(); run(); }, ...(other ? { other: other[1] } : {}) }); };
        const names_ = (kind, list, how) => list.map(title => mark_(kind, title, how)).join(' ');
        if (key === 'places') {   // a tag under another: its bullets stand under the new branch, and take that branch's properties
          const { tags } = await fresh(), tag = tags.get(one.tag), to = tags.get(one.to);
          if (!tag || !to) return;
          const { byTag } = await G.read.schema(), was = tag.parents.map(id => tags.get(id)).filter(Boolean), r = await G.read.reach(tag.id);
          const given = ids => new Set([...ids].flatMap(id => byTag.get(id) || [])), before = given(G.tags.above(tag.id, tags)), after = given(new Set([tag.id, ...G.tags.above(to.id, tags)]));
          const title = ident => schemaNow.props.get(ident)?.title || ident, gain = [...after].filter(i => !before.has(i)).map(title), lose = [...before].filter(i => !after.has(i)).map(title);
          const parents = `${names_('tag', was.map(p => p.title), 'lk-going')} ${mark_('tag', to.title, 'lk-coming')}`;
          const rows = (await saidOf(r.live.slice(0, 4))).map(words => `${words} ${mark_('tag', tag.title)} ${parents}`);
          const props = `${gain.length ? ` · they get ${names_('prop', gain, 'lk-coming')}` : ''}${lose.length ? ` · they lose ${names_('prop', lose, 'lk-going')}, and what is filled in stays` : ''}`;
          return show(`Move ${mark_('tag', tag.title)} under ${mark_('tag', to.title)}`, rowsOf(rows, r.live.length - rows.length),
            `${plural(r.live.length, 'bullet')} keep ${mark_('tag', tag.title)}, which stands under ${mark_('tag', to.title)}${was.length ? ` in place of ${names_('tag', was.map(p => p.title))}` : ''}${props}`, 'Move', () => mend(key, one));
        }
        if (key === 'moves') {   // a property to another tag: the tags that give it, before and after
          const prop = schemaNow.props.get(one.ident), to = schemaNow.tags.get(one.to), from = one.from.map(id => schemaNow.tags.get(id)).filter(Boolean);
          if (!prop || !to) return;
          const rows = [`${mark_('tag', to.title)} gives ${mark_('prop', prop.title, 'lk-coming')}`];
          if (one.way === 'up') for (const kid of from) rows.push(`${mark_('tag', kid.title)} gives ${mark_('prop', prop.title, 'lk-going')} <span class="lk-ask-more">and has it from ${G.esc(to.title)}</span>`);
          else {
            const up = from[0], below = G.tags.under(to.id, schemaNow.tags), keeps = up ? [...G.tags.under(up.id, schemaNow.tags)].filter(id => id !== up.id && !below.has(id)) : [];   // the other tags under it, which had it from it
            if (up) rows.push(`${mark_('tag', up.title)} gives ${mark_('prop', prop.title, 'lk-going')}`);
            for (const id of keeps.slice(0, 3)) rows.push(`${mark_('tag', schemaNow.tags.get(id)?.title)} <span class="lk-ask-more">has it no more</span>`);
            if (keeps.length > 3) rows.push(`<span class="lk-ask-more">and ${keeps.length - 3} more tags</span>`);
          }
          return show(`Move ${mark_('prop', prop.title)} to ${mark_('tag', to.title)}`, rowsOf(rows),
            one.way === 'up' ? `The bullets of every tag under ${mark_('tag', to.title)} keep it and what is filled in` : `Only bullets of ${mark_('tag', to.title)} fill it, ${one.n} of ${one.of}; what is filled in stays`, 'Move', () => mend(key, one));
        }
        if (key === 'misfits') {   // the pages a property holds, given the tag it asks for
          const range = schemaNow.tags.get(one.range[0]), prop = schemaNow.props.get(one.ident);
          if (!range) return;
          const rows = one.untagged.slice(0, 5).map(page => `<span class="lk-merge-node">“${G.esc(page.title)}”</span> ${mark_('tag', range.title, 'lk-coming')}`);
          return show(`Tag ${plural(one.untagged.length, 'page')} ${mark_('tag', range.title)}`, rowsOf(rows, one.untagged.length - rows.length),
            `Pages held under ${mark_('prop', prop?.title)}, which asks for ${mark_('tag', range.title)}`, 'Tag', () => mend(key, one));
        }
        if (key === 'same') {   // two values made one: the bullets holding the one that goes, and the links that point at it
          let now = one;
          const draw = async () => {
            const r = await G.read.reach(now.go.id), held = r.held.filter(h => h.ident === now.ident), rows = (await saidOf(held.slice(0, 4).map(h => h.uuid))).map(words => `${words} ${mark_('value lk-going', `“${now.go.title}”`)} ${mark_('value lk-coming', `“${now.keep.title}”`)}`);
            show(`Merge “${G.esc(now.go.title)}” into “${G.esc(now.keep.title)}”`, rowsOf(rows, held.length - rows.length),
              `${plural(held.length, 'bullet')} under ${mark_('prop', now.prop?.title || 'a property')}${r.named.some(n => n.words.toLowerCase().includes(`[[${String(now.go.uuid).toLowerCase()}]]`)) ? ` · links to “${G.esc(now.go.title)}” will point to “${G.esc(now.keep.title)}”` : ''}`, 'Merge', () => makeOne(now),
              ['Use the other name', () => { now = { ...now, go: now.keep, keep: now.go }; draw().catch(() => {}); }]);
          };
          return draw();
        }
        if (key === 'seldom') {   // a property taken off a tag: the bullets of the tag that fill it in keep what they hold
          const [list] = await bulletsOf('seldom', one), some = [...(await G.read.describe(list.ids.slice(0, 4))).values()].map(node => node.uuid), rows = (await saidOf(some)).map(words => `${words} ${mark_('prop', one.title)} <span class="lk-ask-more">stays filled in</span>`);
          return show(`Take ${mark_('prop', one.title)} off ${mark_('tag', one.on.title)}`, rowsOf(rows, list.ids.length - rows.length),
            `${one.n} of ${plural(one.of, 'bullet')} tagged ${mark_('tag', one.on.title)} fill it in; they keep what is filled in. Other bullets of ${mark_('tag', one.on.title)} no longer show it as empty.`, 'Take off', () => mend(key, one));
        }
        if (key === 'wants') {   // a property added to a tag: a few of its bullets and what Auto-fill would read from them
          const says = note => wantSays(one, note);
          const mine = wantNotes.filter(note => note.tags.includes(one.tag.id) && says(note) != null), rows = mine.slice(0, 4).map(note => `<span class="lk-merge-node">${G.esc(note.text)}</span> ${mark_('prop', one.title, 'lk-coming')}${says(note) ? ` <span class="lk-coming">${G.esc(says(note))}</span>` : ''}`);
          return show(`Add ${mark_('prop', one.title)} to ${mark_('tag', one.tag.title)}`, rowsOf(rows, mine.length - rows.length),
            `${one.n} of ${one.of} bullets say it · Auto-fill fills it from their words${one.ident ? ` · the property ${mark_('prop', one.title)} is there already` : ''}`, 'Add', () => addWant(one));
        }
      };
      const tidyNow = async () => {
        if (holder.dataset.tab !== 'tidy') return;
        if (tidyBusy()) { tidyLater(); return; }   // not drawn again under an open box
        const turn = (tidy_.lkTurn || 0) + 1; tidy_.lkTurn = turn;
        const [tags, pairs, { props, byTag }, held] = await Promise.all([G.read.tags(), G.read.tagPairs(), G.read.schema(), G.read.holding()]);
        if (tidy_.lkTurn !== turn) return;
        const groups = G.tags.tidy({ tags, pairs, byTag, props, held });
        wanted = await findWants(tags, props, byTag).catch(error => { console.error('Logseq Plugin: the properties bullets keep saying could not be read', error?.message); return []; });
        sames = await findSame(props).catch(error => { console.error('Logseq Plugin: values that may be the same could not be read', error?.message); return []; });
        const fitsNow = await findFits(tags, pairs, props, byTag, held).catch(error => { console.error('Logseq Plugin: whether the tags and properties hang together could not be read', error?.message); return null; });
        if (tidy_.lkTurn !== turn) return;
        hangs = fitsNow || { tagTwins: [], propTwins: [], places: [], moves: [], misfits: [] }; schemaNow = { props, tags }; facts = { pairs, held };
        nos = (await noKept()).get(); if (!Array.isArray(nos)) nos = [];
        if (tidyBusy()) { tidyLater(); return; }   // a box opened, or is being made, while this was read
        tidyGroups = groups; unwanted(); drawTidy();
      };
      /* Not drawn again while a box is open under its line, nor while one is being made after a press: drawn then, the line went
         and the box showed at the top of the page (found 8 December 2026). making: when the last press began (ten seconds at most). */
      let making = 0;
      const tidyBusy = () => !!tidy_.querySelector('.lk-ask[data-asking], .lk-ask-gone') || Date.now() - making < 10000;
      const tidyLater = () => { clearTimeout(tidyWait); tidyWait = setTimeout(() => tidyNow().catch(() => {}), 1500); };
      // the kinds with a press first, then those only to look at (the owner's yes to the layout, 7 December 2026)
      let tidyGroups = [];
      /* Drawn anew only where what it says changed: the bullets shown under a line, and a bullet opened among them, stay as they
         are while the graph changes round them (a bullet written in there is such a change). */
      let tidyHtml = null;
      const render = () => [fitGroup('tagTwins'), fitGroup('propTwins'), group('same', sames.map(sameLine), sames.length), fitGroup('places'), fitGroup('moves'), misfitGroup('misfits'), misfitGroup('kinds'),
        group('wants', wanted.map(wantLine), wanted.length), ...tidyGroups.map(g => group(g.kind, g.items.map((one, i) => tidyLine(one, g.kind, i)), g.items.length)), group('not', nos.map(noLine), nos.length)].join('') || '<div class="lk-none">Nothing to tidy.</div>';
      const drawTidy = () => {
        const html = render();
        if (html === tidyHtml && tidy_.firstChild) return;
        dropUnders(); tidyHtml = html; tidy_.innerHTML = html;
        for (const el of tidy_.querySelectorAll('.lk-tidy-under')) mountUnder(el);
        if (chosen && !lineOf(chosen)) { sideShut(); tidyHtml = render(); }   // its line went (mended, said no to, or no longer so)
      };
      tidy_.addEventListener('click', event => {
        if (event.target.closest('.lk-ask, .lk-tidy-under')) return;   // the box answers its own presses, and so do the bullets shown under a line
        const fold = event.target.closest('[data-show]');
        if (fold) {   // the line's bullets, shown under it and put away again, the rest of the list left as it stands
          const [kind, i] = fold.dataset.show.split(' '), one = itemOf(kind, i), line = fold.closest('.lk-tidy-row');
          if (!one) return;
          const key = keyOf(kind, one);
          if (wide) {   // on the page: in the panel at the right, one line at a time
            const was = chosen;
            if (was) litLine(lineOf(was), false);
            if (was === key) sideShut(); else { sideShow(key, kind, saidOn(line)); litLine(fold, true); }
            tidyHtml = render();
            return;
          }
          if (shown.delete(key)) { unders.get(key)?.off(); unders.delete(key); if (line.nextElementSibling?.matches('.lk-tidy-under')) line.nextElementSibling.remove(); }
          else { shown.add(key); const el = doc.createElement('div'); el.className = 'lk-rel lk-tidy-under'; el.dataset.under = key; line.after(el); mountUnder(el); }
          litLine(fold, shown.has(key));
          tidyHtml = render();
          return;
        }
        const del = event.target.closest('[data-del]');
        if (del) {   // the one shared delete: its red question, under the line, counts what goes
          const [kind, i] = del.dataset.del.split(' '), one = itemOf(kind, i), line = del.closest('.lk-tidy-row');
          if (!one) return;
          let slot = line.nextElementSibling?.matches('.lk-tidy-slot') ? line.nextElementSibling : null;
          if (!slot) { slot = doc.createElement('div'); slot.className = 'lk-tidy-slot'; line.after(slot); }
          making = Date.now();
          G.ask.remove(slot, [String(one.uuid).toLowerCase()]).finally(() => { making = 0; });
          return;
        }
        const more = event.target.closest('[data-more]');
        if (more) { opened.add(more.dataset.more); drawTidy(); return; }
        const back = event.target.closest('[data-back]');
        if (back) { back.disabled = true; bringBack(Number(back.dataset.back)).catch(() => {}); return; }
        const not = event.target.closest('[data-not]');
        if (not) { const [kind, i] = not.dataset.not.split(' '), one = itemOf(kind, i); if (one) sayNo(kind, one, saidOn(not.closest('.lk-tidy-row'))).catch(() => {}); return; }
        const pressed = event.target.closest('[data-fit], [data-want], [data-same], [data-off]');
        if (pressed) {
          const [key, i] = pressed.dataset.fit ? pressed.dataset.fit.split(' ') : pressed.dataset.off ? pressed.dataset.off.split(' ') : pressed.dataset.want ? ['wants', pressed.dataset.want] : ['same', pressed.dataset.same];
          const one = itemOf(key, i);
          if (!one) return;
          askAt = pressed.closest('.lk-tidy-row'); const said = saidOn(askAt); askNot = () => sayNo(key, one, said).catch(() => {});
          making = Date.now();
          (key === 'tagTwins' || key === 'propTwins' ? mend(key, one) : look(key, one)).catch(error => G.write.refused('What it would change could not be read', error, 'Nothing was changed.'));
          // made once its box shows (or nothing came of the press)
          const made = () => { if (tidy_.querySelector('.lk-ask[data-asking]') || Date.now() - making >= 10000) making = 0; else setTimeout(made, 150); };
          setTimeout(made, 150);
          return;
        }
        const to = event.target.closest('[data-to]')?.dataset.to;
        if (to) G.touch.open(to, event.shiftKey);
      });
      let tidyWait = 0;
      const offTidy = G.touch.changed(() => { if (holder.dataset.tab !== 'tidy' || !holder.isConnected) return; clearTimeout(tidyWait); tidyWait = setTimeout(() => tidyNow().catch(() => {}), 600); });
      const past = async () => {
        if (holder.dataset.tab !== 'history') return;
        const lines = history.read(await graph()), today = G.days.number(new Date());
        const dayOf = ms => { const day = G.days.number(new Date(ms)); return day === today ? 'Today' : G.days.short(day, today); }, hour = ms => { const at = new Date(ms); return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`; };
        const name = await graph(), turn = (history_.lkTurn || 0) + 1; history_.lkTurn = turn;
        let said = '', day = '';
        for (const one of lines) {
          const on = dayOf(one.when), c = saidColumns(one.said);
          if (on !== day) { day = on; said += `<div class="lk-history-day">${G.esc(on)}</div>`; }   // the day once, over its lines
          said += `<div class="lk-history-line"><span class="lk-history-when">${hour(one.when)}</span><span class="lk-history-act lk-i-${c.icon}">${G.esc(c.act)}</span><span class="lk-history-what">${saidHtml(c.thing)}</span><span class="lk-history-where">${saidHtml(c.where)}</span><span class="lk-history-back"></span></div>`;
        }
        history_.innerHTML = lines.length ? said : '<div class="lk-none">Nothing has been changed yet.</div>';
        const backs = [...history_.querySelectorAll('.lk-history-back')];   // each line's last column: its way back, or why it has none
        // The newest line, where it is the change the Undo arrow stands for: the library's arrow at its end, while it stands.
        const arrowed = lines.length && standing && standing.when === lines[0].when;
        if (arrowed) G.undo.beside(backs[0], standing.uuid);
        // Every other line: its own Undo where its change still stands whole, else why not (F84).
        let ctx = null;
        const say = (words, why) => { const el = doc.createElement('span'); el.className = 'lk-history-why'; el.textContent = why; words.appendChild(el); };
        for (const [i, one] of lines.entries()) {
          if (i === 0 && arrowed) continue;
          const words = backs[i];
          if (!words) continue;
          if (!one.back) { say(words, 'no way back was kept'); continue; }
          if (one.back.why) { say(words, one.back.why); continue; }
          let whole = false; try { ctx ||= await ways.ctx(); whole = await ways.stands(one.back.puts, ctx); } catch (error) { whole = false; }
          if (history_.lkTurn !== turn) return;   // drawn again meanwhile
          if (!whole) { say(words, 'changed since'); continue; }
          G.undo.line(words, async () => { await ways.take(one.back.puts); history.drop(name, one.when); });
        }
      };
      listeners.add(past);
      tabs(); bar(); past(); tidyNow();
      rel.addEventListener('lk-drawn', bar);
      let offSide = null;
      if (wide) {
        /* Move values… stood here on every tab until 0.69.0; it is in Properties' row of actions now. In the sidebar stood here
           until 0.69.1 (the owner, 7 December 2026: "remove \"In the side\""): the command Ontology in the sidebar opens it there. */
        const shown = doc.createElement('button'); shown.type = 'button'; shown.className = 'lk-btn lk-props-show';
        /* In: shown at once and slides in. Out: slides out first, then put away (and the outline, where the page is narrow, takes
           the room). A second press while it moves finishes the first at once. */
        const still = () => doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let moving = 0, gliding = 0;
        /* The areas glide from where they stood to where they stand (to the left as the properties come in, back to the middle as
           they go), each by its own way where more or fewer fit on a row. */
        const glide = change => {
          const areas = [...rel.querySelectorAll(':scope > .lk-list[data-face="tag"]')];
          if (still()) { change(); return; }
          const was = new Map(areas.map(l => [l, l.getBoundingClientRect()]));
          change();
          clearTimeout(gliding);
          const ways = new Set();
          for (const l of areas) { const a = was.get(l), b = l.getBoundingClientRect(), dx = Math.round(a.left - b.left), dy = Math.round(a.top - b.top); ways.add(`${dx} ${dy}`); l.style.transition = 'none'; l.style.transform = dx || dy ? `translate(${dx}px, ${dy}px)` : ''; }
          /* The lines between a tag and its kin in other areas go with them (the owner's recording, 8 December 2026: "the lines
             don't move with the tags, there is a delay"): drawn where the areas end, they glide the same way; where the areas go
             different ways, they are put away until the areas stand. */
          glidingTill = Date.now() + 240;
          const joins = rel.querySelector(':scope > .lk-joins');
          if (joins) { joins.style.transition = 'none'; if (ways.size === 1) joins.style.transform = areas[0]?.style.transform || ''; else joins.style.opacity = '0'; }
          void rel.offsetWidth;
          for (const l of [...areas, ...(joins && ways.size === 1 ? [joins] : [])]) if (l.style.transform) { l.style.transition = 'transform .18s ease-out'; l.style.transform = ''; }
          gliding = setTimeout(() => { glidingTill = 0; for (const l of areas) l.style.transition = ''; lines(); }, 220);   // the lines between areas drawn again where they now stand
        };
        const settle = () => { clearTimeout(moving); moving = 0; if (holder.classList.contains('lk-props-going')) { holder.classList.remove('lk-props-going'); glide(() => { propsShow(false); lines(); }); } holder.classList.remove('lk-props-coming'); };
        const flip = () => {
          settle();
          const on = !holder.classList.contains('lk-has-props'); propsKept.set(!on);
          if (on) { glide(() => { propsShow(true); lines(); }); if (!still()) { holder.classList.add('lk-props-coming'); moving = setTimeout(settle, 320); } return; }
          const at = holder.querySelector(':scope > .lk-props-show'); if (at) { at.textContent = 'Show properties'; at.setAttribute('aria-pressed', 'false'); }
          if (still()) { propsShow(false); lines(); return; }
          holder.classList.add('lk-props-going'); moving = setTimeout(settle, 150);
        };
        shown.addEventListener('click', flip); (holder.querySelector(':scope > .lk-add') || holder.firstElementChild).after(shown);
        propsShow(holder.classList.contains('lk-has-props'));
        offSide = () => { shown.removeEventListener('click', flip); shown.remove(); };
      }
      return () => { dropUnders(); sideList?.off(); holder.removeEventListener('pointermove', onTickMove); holder.removeEventListener('pointerleave', onTickLeave); holder.removeAttribute('data-ticking'); for (const kind of ['mouseup', 'dragend']) doc.removeEventListener(kind, onLetGo, true); footOff(); sized?.disconnect(); offSide?.(); offRemoved(); field?.removeEventListener('input', onFind); field?.parentElement.removeEventListener('keydown', onFindKey, true); offAdd(); list.off(); listeners.delete(past); offTidy(); clearTimeout(tidyWait); };
    };
    const section = G.touch.section('lk-ontology', 'Ontology', holder => draw(holder, false), TREE);
    const page = G.touch.page('lk-ontology', 'Ontology', holder => draw(holder, true));
    base.onStop(section.off); base.onStop(page.off); base.onStop(() => { delete G.tending; });
    G.touch.command('lk-ontology', 'Ontology', page.open, 'g o');
    G.touch.command('lk-ontology-side', 'Ontology in the sidebar', section.open);
  },
});
})();
