/* GROUND: the look on Logseq's screen, the second fenced file beside ground/touch.js. The plugin's stylesheets for what Logseq
   itself draws stand here; every behaviour stands in ground/touch.js. They were one file until 18 December 2026, when the
   sheets, a quarter of it, were set apart so that a change to how something looks and a change to how it behaves no longer
   meet in one place. The fence is the same: only these two files name Logseq's markup (tools/layers.js).
     touch.OPENED, touch.MARKS, touch.MENDS, touch.FILL   the stylesheets of a node opened in place (Logseq's own editor in the
                              plugin's look), of the marks on Logseq's own pages (a link, a tag, a property's name, a value's
                              mark), of Logseq's own controls set right, and of a row being filled kept in sight
     touch.HELD_PROPERTIES    auto-fill's values held out of sight while they come in (touch.holdProperties marks them)
     touch.CALM               Logseq's own screens quieted, one sheet for each piece the settings switch (beside/calm.js)
   Loaded right after ground/touch.js: the selectors both files use are written once there and handed over as touch.at. The
   sheets are added to touch under these names, so what uses them reads touch as before. */
(function () {
const G = window.PluginDoor;
const { WORDLESS, NO_VALUE, BULLET, ROWS_OF, PRESSED, AREA, OUT, TOASTS, TOAST, PILLS, SIDE_PAGE, WRITING_IN, COMING, NOTE_ROW } = G.touch.at, { PAGE } = G.touch;

/* Logseq's editor draws a node as a whole page: a wide margin under it, the path to it above, a large title. Opened in a row it
   stands as the row's own line: no margins of a page, the path left out, a page's title at the size of the words around it.
   A bullet's own fold arrow is left out too: it would stand exactly where the row's arrow stands, and the row's arrow, which
   closes the node, is the one a person means there (the walk, 25 November 2026: a press on the row's arrow reached Logseq's).
   A page's own arrow stays, in the place the line's bullet had: it unfolds what the page keeps folded (a tag's Extends and
   properties), and nothing else opens those. */
const ARROW = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='6 4 12 16'%3E%3Cpath d='M9 6l6 6l-6 6' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")";   // the one fold arrow, thin, as every list's (the owner's marked pages, 26 November 2026)
/* Every tick box Logseq draws, wherever it stands, takes the plugin's look (lk-tick, drawn alike): the page's ground, the edge,
   the check and the dash of "some ticked" in the text colour, no blue (the owner, 28 November 2026: "all checkboxes should look
   the same"). Logseq's own button, and the plain boxes of its older forms and of a plugin's settings. */
const TICKED = (() => {
  const button = 'html button.ui__checkbox', plain = ['html input.form-checkbox[type=checkbox]', 'html .cp__plugins-settings-inner input[type=checkbox]'];
  const each = after => plain.map(one => one + after).join(', ');
  const box = 'position: relative; box-sizing: border-box; width: var(--lk-mark-box) !important; min-width: var(--lk-mark-box) !important; height: var(--lk-mark-box) !important; padding: 0 !important; border: 1px solid var(--lk-text) !important; border-radius: var(--lk-corner-tick) !important; color: inherit !important; box-shadow: none !important; outline: none !important;';
  const check = 'content: ""; position: absolute; inset: 0; background: var(--lk-text); -webkit-mask: var(--lk-tick-mark) center / 9px 9px no-repeat; mask: var(--lk-tick-mark) center / 9px 9px no-repeat;';
  const dash = 'content: ""; position: absolute; left: 3px; right: 3px; top: 6.25px; height: 1.5px; border-radius: 1px; background: var(--lk-text);';
  return `
${button} { ${box} background: none !important; }
${button}:is([aria-checked="true"], [aria-checked="indeterminate"]) { background: var(--lk-paper) !important; }
${button} > * { display: none !important; }
${button}[aria-checked="true"]::before { ${check} }
${button}[aria-checked="indeterminate"]::before { ${dash} }
${each('')} { appearance: none !important; -webkit-appearance: none !important; flex: none; ${box} background: none !important; }
${each(':checked')} { background: var(--lk-paper) !important; }
${each(':checked::before')} { ${check} }
${each(':indeterminate::before')} { ${dash} }`;
})();
/* A bullet whose every property Logseq shows as rows ("Toggle display hidden properties", p a): noted by hiddenToggles. */
const EVERY = ':is(body[data-lk-all-props] .ls-block[blockid], .ls-block[blockid][data-lk-all])';
const OPENED = `
/* Where the plugin shows a node, a value being written (a number) shows where the caret is by the line under it, as the
   plugin's own fields do, not by Logseq's blue ring (F137). Logseq's own pages keep Logseq's field. */
.lk-editor input.ui__input { border: 0 !important; border-radius: 0 !important; background: transparent !important; box-shadow: none !important; outline: none !important; }
.lk-editor input.ui__input:focus { box-shadow: inset 0 -1px 0 var(--lk-line) !important; }
/* One form for every node (25 November 2026: "this does not look like a coherent system to dig"). Logseq draws a page's
   properties as rows, name then value, and a tagged bullet's as capsules in one clipped strip. Inside an opened node both are
   laid out as one kind of row: the names in one column as wide as the longest of them (--lk-keycol, set by the node's holder),
   the values in the next. Every row stays Logseq's own, so a press on a value opens Logseq's own list. A property with no
   value draws nothing. */
.lk-editor { --lk-keycol: 104px; --lk-gutter: 22px; }
.lk-editor .positioned-properties.block-below { overflow: visible !important; height: auto !important; max-height: none !important; margin: 0 !important; padding: 0 !important; gap: 0 !important; }
.lk-editor .bottom-properties-row { display: block !important; height: auto !important; max-height: none !important; overflow: visible !important; padding: 0 !important; transition: none !important; }
.lk-editor .bottom-properties-row > button { display: none !important; }
.lk-editor .bottom-properties-pills-strip { display: flex !important; flex-direction: column !important; align-items: stretch !important; gap: 0 !important; overflow: visible !important; width: 100% !important; }
.lk-editor :is(.bottom-property-pill, .property-pair.property-panel-row) { display: grid !important; grid-template-columns: calc(var(--lk-keycol) + var(--lk-gutter)) minmax(0, 1fr) !important; gap: 0 !important; align-items: start !important; min-height: var(--lk-line-h); height: auto !important; width: 100% !important; max-width: none !important; margin: 0; padding: 0 !important; border: 0 !important; border-radius: 0 !important; background: none !important; box-shadow: none !important; outline: 0 !important; overflow: visible !important; font-size: var(--lk-line-size) !important; line-height: 20px !important; transition: margin-bottom .14s ease; }
.lk-editor .bottom-property-pill::after { content: none !important; }
/* Logseq's own "Show hidden properties" capsule under a bullet's rows is drawn as the P and bullet mark (hiddenToggles). */
.lk-editor .bottom-property-pill > div:first-child { min-height: var(--lk-line-h); align-items: center; min-width: 0; }
.lk-editor .bottom-property-pill > div:first-child > .select-none { display: none !important; }
.lk-editor .bottom-property-pill .bottom-property-edit-icon, .lk-editor .property-panel-edit-btn { display: none !important; }
.lk-editor .bottom-property-pill:has(.empty-value), .lk-editor .property-pair.property-panel-row.property-panel-row-empty, .lk-editor .property-pair.property-panel-row${WORDLESS}:not(:focus-within), .lk-editor .ls-new-property { display: none !important; }
/* A property Logseq lists although it already stands in its own place (touch.once). */
:is(#lk-none, .lk-editor) .property-pair[data-lk-twice] { display: none !important; }
/* Pressed, Logseq's "Show hidden properties" brings the node's other properties: the person asked for all of them, so the ones
   with no value are listed too, to be filled here. */
.lk-editor:has(.bottom-property-hidden-toggle-btn > .ls-icon-chevron-up) :is(.bottom-property-pill:has(.empty-value), .property-pair.property-panel-row${NO_VALUE}) { display: grid !important; }
/* The empty ones of the line come after the mark that brought them, as on a page: among the others, in Logseq's order, they
   pushed the mark down from under the pointer that pressed it, which then stood on another property (seen 7 December 2026, a
   task opened in Todo: the mark 56 lower; the owner, 3 December 2026, of that mark on a page: "it jumps"). */
.lk-editor:has(.bottom-property-hidden-toggle-btn > .ls-icon-chevron-up) .bottom-properties-pills-strip > .bottom-property-pill:has(.empty-value) { order: 1; }
/* And with every property asked for (p a), Logseq lists each as a row, the empty ones too: they show, and the first ones, which
   would stand twice, are left to those rows. */
.lk-editor ${EVERY} > .ls-block-content-indent .property-pair.property-panel-row${NO_VALUE} { display: grid !important; }
.lk-editor ${EVERY}:has(> .ls-block-content-indent > .ls-block-properties .property-pair) > .block-main-container .positioned-properties.block-below { display: none !important; }
.lk-editor .property-key-panel { width: auto !important; min-width: 0 !important; min-height: var(--lk-line-h) !important; }
.lk-editor :is(.bottom-property-pill, .property-pair) .property-key-inner { min-width: 0; max-width: var(--lk-keycol); min-height: 0 !important; }
.lk-editor .property-pair .property-icon, .lk-editor .property-pair .property-panel-bullet { display: none !important; }
.lk-editor :is(.bottom-property-pill, .property-pair) .property-k { display: block !important; min-width: 0 !important; max-width: 100% !important;   /* a name longer than its column is cut with …, in a bullet's rows as in a page's: it ran on over its value (the owner's picture, 4 December 2026: "Symptomatic Occurence of" over "Vomiting") */ overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--lk-prop-face) !important; font-weight: var(--lk-prop-weight) !important; font-size: var(--lk-small) !important; line-height: 20px !important; letter-spacing: -.01em; color: var(--lk-quiet) !important; }
.lk-editor :is(.bottom-property-pill, .property-pair) .property-value-container { min-height: var(--lk-line-h) !important; display: flex !important; align-items: center !important; flex-wrap: wrap; overflow: visible !important; white-space: normal !important; min-width: 0; font-size: var(--lk-line-size) !important; line-height: 20px !important; padding: 0 !important; }
.lk-editor :is(.bottom-property-pill, .property-pair) .property-value-inner { background: none !important; }
.lk-editor .bottom-property-pill .property-value-inner [class*="multi-value"] { row-gap: 4px; padding-block: 2px; }   /* the first of two lines level with the property's name */
.lk-editor .ls-properties-area, .lk-editor .properties-panel { margin: 0 !important; padding: 0 !important; overflow: visible !important; border-radius: 0 !important; }
.lk-editor .ls-properties-area { display: block !important; }   /* Logseq drops these rows in a place narrower than 430px (the sidebar, a deep level); the rows here fit, so they stay */
.lk-editor .ls-block-content-indent { padding-left: 42px !important; }   /* a bullet's other properties start where its first ones do */
/* In a narrow place (a node opened in the sidebar's lists) there is no room for a column of names beside the values: a
   property's name stands on a line of its own and its values under it, each whole (the owner, 25 November 2026: "This is a
   sidebar and you need to account for that"). */
@container lk-list (max-width: 300px) {
  .lk-editor :is(.bottom-property-pill, .property-pair.property-panel-row) { grid-template-columns: minmax(0, 1fr) !important; }
  .lk-editor :is(.bottom-property-pill, .property-pair) .property-k { white-space: normal !important; width: auto !important; max-width: 100% !important; overflow-wrap: break-word; text-overflow: clip; }   /* a name on its own line goes on at its spaces, never cut at the node's edge ("Payment S") */
  .lk-editor :is(.bottom-property-pill, .property-pair) .property-key-inner { max-width: none; }
  .lk-editor :is(.bottom-property-pill, .property-pair.property-panel-row) > :last-child { padding-left: 0 !important; }   /* a value on its own line starts on its name's edge (26 November 2026: "the text must be aligned"); a node's arrow hangs before it, clear of the line, which stands further out here (node.js) */
}
/* A task opened from its line keeps the line's start (the owner, 26 November 2026, fault 31-33): its bullet, status circle and words
   stay where they stood ("there should be bullets before tasks circles", 26 November 2026), no priority mark added (the priority is set from the right-click, as on the line),
   the tag Task left out as the line leaves it out, and in a narrow place no line for "Show hidden properties". */
.lk-editor .block-left.positioned-properties { margin-left: 1px !important; margin-right: 1px !important; }
.lk-editor .block-left.positioned-properties :is(.ui__icon, .ui__icon svg) { width: 18px !important; height: 18px !important; }   /* the circle the line draws, 18 across, so the words stay where the line's stood */
.lk-list:not([data-viewed]) > .lk-rows > .lk-row > .lk-open > .lk-editor .block-left.positioned-properties { margin-left: 3px !important; margin-right: 1px !important; }   /* where Logseq's own bullet stands before it (Todo), measured to the line's */
.lk-list:not([data-viewed]) > .lk-rows > .lk-row > .lk-open > .lk-editor .block-main-container:has(.block-left.positioned-properties) > .block-control-wrap > .bullet-link-wrap { position: relative; left: 1px; }
.lk-editor .block-left.positioned-properties .ls-icon-color-wrap[style*="inherit"] { color: var(--lk-quiet) !important; }   /* a picked icon with no colour of its own keeps the line's grey, not the words' ink */
.lk-list:not([data-viewed]) > .lk-rows > .lk-row > .lk-open > .lk-editor .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container > .block-control-wrap .bullet { width: 6.4px !important; height: 6.4px !important; }   /* the line's dot keeps its size on opening (27 November 2026: "bullet that gets unfolded jumps") */
.lk-editor .block-main-content:has(.block-left.positioned-properties) .block-title-wrap { line-height: 24px !important; }   /* the line's 24: at Logseq's 21 the words rose past the circle on opening (27 November 2026: "the status icon shifts") */
.lk-editor .block-left.positioned-properties > .property-value-inner:has([class*="ls-icon-priority"]) { display: none !important; }
.lk-editor .block-tag:has(> div > a.tag[data-ref="task"]), .lk-editor .block-tag:has(a.tag[data-ref="task"]):not(:has(a.tag:not([data-ref="task"]))) { display: none !important; }
.lk-editor .ls-block-right:has(.block-tags):not(:has(a.tag:not([data-ref="task"]))) { display: none !important; }
.lk-editor .block-main-container:has(> div > div > .block-main-content .block-left.positioned-properties) .positioned-properties.block-below { margin-left: 25px !important; width: auto !important; }   /* a task's properties start under its words */
.lk-editor .ls-block:has(> .block-main-container > div > div > .block-main-content .block-left.positioned-properties) > .ls-block-content-indent > .ls-properties-area { margin-left: 25px !important; }   /* and the hidden ones, when shown, on the same edge (the owner's pictures of a consultation in Relations, 26 November 2026) */
/* (the toggle is kept in narrow lists too, as the P mark: it was hidden there before) */
/* A value that is words is a bullet of Logseq's: its words stand in the values' column, without the bullet. */
.lk-editor .property-pair .property-block-container { margin: 2px 0 0 !important; font-size: var(--lk-line-size) !important; }
.lk-editor .property-pair .property-block-container > .ls-block { padding-bottom: 0 !important; }   /* its words on the other values' baseline, and its row as high as theirs (28; 56 where the name stands over the value) */
.lk-editor .property-pair .property-block-container > .ls-block > .block-main-container > .block-control-wrap { display: none !important; }   /* the value's own bullet only: a line indented under it keeps its bullet (the owner, 28 November 2026) */
.lk-editor .property-pair .property-block-container > .ls-block > .block-main-container { gap: 0 !important; }
.lk-editor .property-pair .property-block-container .ls-block-content-indent { display: none !important; }
/* The arrow before a value that is a node: a press on it digs. The arrow stands in the gutter between the two columns, so the
   words of every value start on one line. */
.lk-editor :is(.bottom-property-pill, .property-pair) .property-value-inner[data-type="node"] { margin-left: -16px; overflow: visible !important; }
/* A value that is a node, with the tag said after it, keeps to the values' column: what does not fit ends in an ellipsis
   instead of being cut at the edge of the node. */
.lk-editor :is(.bottom-property-pill, .property-pair) .property-value-inner[data-type="node"] { min-width: 0; max-width: calc(100% + 16px); }
.lk-editor :is(.bottom-property-pill, .property-pair) .property-value-inner[data-type="node"] :is(.jtrigger, .select-item) { min-width: 0; max-width: 100% !important; }
.lk-editor :is(.bottom-property-pill, .property-pair) .property-value-inner[data-type="node"] a.page-ref { overflow: hidden; text-overflow: ellipsis; }
/* The value's box is Logseq's full width pulled 16 left for the arrow: it reaches the values' column's end, and a value with its tag
   that does not fit there goes on between its words, its tag whole, never cut with an ellipsis (F203, F186: "Chase Checking…" at 204
   of 220, its tag Bank Account cut away). */
.lk-editor :is(.bottom-property-pill, .property-pair) .property-value-inner[data-type="node"] { width: calc(100% + 16px) !important; }
/* The arrow stands in its own room before the name, and the name and its tag are two pieces on the value's line: the tag beside
   the name where it fits, else on the next line, whole, on the name's edge (it stood .5em in); the name's next lines on that edge
   too. Only the name is underlined, as a link is. */
:is(#lk-none, .lk-editor) :is(.bottom-property-pill, .property-pair) .property-value-inner[data-type="node"] a.page-ref { display: flex !important; flex-wrap: wrap; align-items: baseline; column-gap: .5em; white-space: normal !important; overflow-wrap: break-word; padding-left: 16px !important; text-decoration: none !important; }
:is(#lk-none, .lk-editor) :is(.bottom-property-pill, .property-pair) .property-value-inner[data-type="node"] a.page-ref > * { min-width: 0; text-decoration: underline; text-decoration-color: var(--lk-link); text-decoration-thickness: var(--lk-link-width); text-underline-offset: 3px; }
:is(#lk-none, .lk-editor) :is(.bottom-property-pill, .property-pair) .property-value-inner[data-type="node"] a.page-ref:hover > * { text-decoration-color: currentColor; }
.lk-editor :is(.bottom-property-pill, .property-pair) .property-value-inner[data-type="node"] a.page-ref::before { content: ""; display: inline-block; position: absolute; left: 0; top: 3px; width: 12px; height: 14px; margin: 0; background: var(--lk-off); -webkit-mask: ${ARROW} center / 8px 11px no-repeat; mask: ${ARROW} center / 8px 11px no-repeat; transition: transform .14s ease; cursor: pointer; }
.lk-editor :is(.bottom-property-pill, .property-pair) .property-value-inner[data-type="node"] a.page-ref:hover::before { background: var(--lk-text); }
@container lk-list (max-width: 300px) {
  .lk-editor .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container > .block-control-wrap { transform: translateX(-8px); }   /* the node's own dot, with the row's (node.js) */
}
/* Narrower than 200 the line's bullet keeps its place and the words come 8 closer to it (node.js); the node opened from it keeps
   Logseq's dot where the line's stood, not 8 left of it (it hopped as a task opened in Todo). */
@container lk-list (max-width: 200px) {
  .lk-editor .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container > .block-control-wrap { transform: none; }
}
/* A node dug into: its name already stands on the value's line, so only what it holds is shown under it. */
.lk-dugopen > .lk-editor .is-page-title-row { display: none !important; }
.lk-dugopen > .lk-editor .ls-page-title, .lk-dugopen > .lk-editor .ls-page-title .ls-block > div { margin: 0 !important; padding: 0 !important; min-height: 0 !important; }
.lk-editor ${PAGE} { padding: 0 !important; margin: 0 !important; }   /* Logseq pads it in the main page and insets it in the sidebar */
.lk-editor ${PAGE} > .page-inner { display: block !important; margin: 0 !important; }
.lk-editor ${PAGE} > :not(.page-inner) { display: none !important; }
.lk-editor .breadcrumb { display: none !important; }
.lk-editor:not(:has(.ls-page-title)) .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container > .block-control-wrap > .block-control { visibility: hidden !important; pointer-events: none !important; }
.lk-editor .ls-page-blocks { margin-top: 0 !important; min-height: 0 !important; }
/* A page opened from a line (Search, Relations, Todo): its name is one line, its bullets come straight under it, one step in,
   their dots clear of the line down the opened node's side; a bullet being typed keeps the size of the words around it (the
   owner's picture of "Doctors" opened in Search, 26 November 2026). */
.lk-editor .ls-page-title .is-page-title-row { min-height: 0 !important; padding-top: 0 !important; padding-bottom: 0 !important; }
.lk-editor .ls-page-title .ls-block-right:not(:has(* > *)) { display: none !important; }   /* Logseq's empty place for the page's tags, which stood as a blank second line */
.lk-row > .lk-open > .lk-editor:has(.ls-page-title) .ls-page-blocks { margin-left: 12px !important; }
.lk-editor textarea { font-size: inherit !important; }
.lk-editor .ls-page-blocks:has(.ls-block[blockid]) .block-add-button { display: none !important; }   /* Logseq's dot for a first bullet, only where there is none yet */
.lk-editor .ls-page-title-container, .lk-editor .ls-page-title-container :is(h1, .block-title-wrap, .ls-page-title-actions) { font-size: inherit !important; line-height: 24px !important; font-weight: inherit !important; min-height: 0 !important; margin: 0 !important; }   /* the words' own weight, as the row's line has them: a node does not change form as it opens (the owner, 1 December 2026) */
.lk-editor .is-page-title-row .ls-page-icon { display: none !important; }   /* nor does its icon come in before the words */
.lk-editor .ls-page-properties { margin: 2px 0 0 24px !important; }   /* a page's rows start where its title's words do */
.lk-dugopen > .lk-editor .ls-page-properties { margin: 0 !important; }
.lk-dugopen > .lk-editor .ls-page-blocks:not(:has(.ls-block[blockid])) { display: none !important; }   /* no empty line at every level: a first bullet is added in the node opened from a row */
.lk-editor ${PAGE} > .page-inner { margin-bottom: 0 !important; gap: 0 !important; }
.lk-editor .is-page-title-row > .block-control-wrap > .block-control { visibility: hidden !important; pointer-events: none !important; }   /* the row's own arrow closes it: one arrow, not two */
.lk-editor .ls-page-title-actions { display: none !important; }   /* no "Add icon" and "Set property" over the row above: the run of words below keeps them out (the owner, 28 November 2026: "propert and add icon is appearing in the relations part when unfolded") */
.lk-editor .is-page-title-row .ls-block-right { height: 24px !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; align-self: flex-start !important; }
.lk-editor .is-page-title-row .ls-block-right .block-tags { margin: 0 !important; padding-block: 0 !important; }
.lk-editor .is-page-title-row .block-row { min-height: 0 !important; align-items: flex-start !important; }
.lk-editor .is-page-title-row { margin-left: 0 !important; gap: 0 !important; }   /* the title's words stand where the line's words stood */
.lk-editor:has(.ls-page-title) { margin-left: -2px; }
.lk-dugopen > .lk-editor:has(.ls-page-title) { margin-left: 0; }
/* A page opened from a line of Relations: its name stays where the line's words stood (26 November 2026). */
.lk-list[data-viewed] > .lk-rows > .lk-row > .lk-open > .lk-editor:has(.ls-page-title) { margin-left: -6px; }
.lk-editor .ls-page-icon { align-self: flex-start !important; height: 24px !important; padding: 0 !important; margin: 0 !important; align-items: center !important; }
.lk-editor .ls-page-icon button { width: 20px !important; height: 24px !important; min-width: 0 !important; padding: 0 !important; }
.lk-editor .ls-page-icon :is(.ui__icon, svg) { width: 18px !important; height: 18px !important; font-size: 18px !important; }
.lk-editor .lsp-hook-ui-slot { display: none !important; }
/* The page's Relations stand inside Logseq's title block, whose own rules for a title's tags, properties and bullets would reach
   a node opened there: they are put back to a plain bullet's. */
.ls-page-title .lk-editor :is(.positioned-properties, .time-spent) { margin-top: 0 !important; }
.ls-page-title .lk-editor .block-tags { margin-top: 0 !important; min-height: 0 !important; }
.ls-page-title .lk-editor .block-main-container { gap: 4px !important; }
.ls-page-title .lk-editor .ls-block-right { margin-left: 0 !important; }
/* A page title's marks before its words (a task's circle, a day) stand level with the words, centred on the title's line, in
   the title's own size (the owner, 2 December 2026: "even out properties that are in front of node in a page header"). */
.ls-page-title .block-main-content:has(.block-left.positioned-properties):not(.lk-editor *) { display: flex !important; align-items: center !important; }
.ls-page-title .block-left.positioned-properties:not(.lk-editor *) { display: inline-flex !important; align-items: center !important; align-self: center !important; gap: 10px !important; margin: 0 12px 0 0 !important; padding: 0 !important; font-size: inherit !important; line-height: inherit !important; }
.ls-page-title .block-left.positioned-properties:not(.lk-editor *) :is(.property-value-inner, .jtrigger, a, .page-ref) { display: inline-flex !important; align-items: center !important; font-size: inherit !important; line-height: inherit !important; margin: 0 !important; }
.ls-page-title .block-left.positioned-properties:not(.lk-editor *) :is(.ui__icon, svg) { width: 1em !important; height: 1em !important; font-size: inherit !important; }
/* A node's block never grows wider than the node: Logseq lets its words' column take its widest word or name (min-width auto), and
   at 700 with both sidebars it stood 20 past the node's edge, its words, tags and values cut there. */
.lk-editor .block-main-container > :not(.block-control-wrap) { min-width: 0; }
/* A node opened from a row keeps its tag right after its title's words, where the closed line said it: Logseq lays the title's row
   as a column in a narrow place (the tag under the title, and for a page an empty line) and as a row at the wide window (the tag at
   the band's right end, 780 away), and shows a page title's tags only under the pointer (F224, F239). */
.lk-row > .lk-open > .lk-editor .ls-page-title-container .ls-block-right > .block-tags { opacity: 1; }
/* The title's words and its tag are laid as one run of words, as on the closed line: the tag follows the last word, on its baseline,
   and goes to the next line whole where it does not fit (F268: laid as two boxes, the tag stood on a line of its own under words that
   wrapped, the node grew by a line and its empty properties' + fell out of the window). */
.lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row { display: block !important; overflow-wrap: anywhere; }   /* only a word longer than the whole line breaks */
.lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .block-content-wrapper, .lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .block-content-wrapper > :not(.ls-page-title-actions), .lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .block-content-wrapper > .block-content > .block-content-inner, .lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .block-content-wrapper > .block-content > .block-content-inner > .block-head-wrap, .lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .block-content-wrapper > .block-content > .block-content-inner > .block-head-wrap > div { display: inline !important; }
.lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .ls-block-right, .lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .ls-block-right > *, .lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .ls-block-right :is(.block-tag, .block-tag > div, a.tag > span) { display: inline !important; height: auto !important; margin: 0 !important; padding: 0 !important; }
:is(#lk-none, .lk-row) > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .ls-block-right .block-tag + .block-tag { margin-left: 8px !important; }   /* two tags laid in the run stand apart as on a page (its 4 gap and a tag's 4 padding; they touched, "Bill paymentBills", 3 December 2026) */
:is(#lk-none, .lk-row) > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .ls-block-right { margin-left: .5em !important; }   /* over the rule below that sets a tag on the words' edge: here the tag follows the title, a gap before it */
.lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .ls-block-right a.tag { display: inline-block !important; max-width: 100%; text-align: start; overflow-wrap: break-word; }
.lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .ls-block-right :is(a.tag, a.tag > span) { white-space: normal !important; }   /* a tag stays whole; only one longer than the line goes on between its words */
.lk-row > .lk-open > .lk-editor :is(.ls-page-title-container, .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container) .block-row > .ls-block-right a.hash-symbol { display: none !important; }
/* In a list of Relations the row's own dot stays where it was while the node is open, before its day: Logseq's bullet for the
   node's first line is left out there. */
.lk-list[data-viewed] > .lk-rows > .lk-row[data-open="1"] > .lk-open > .lk-editor:not(:has(.ls-page-title)) .ls-page-blocks .blocks-list-wrap[data-level="0"] > .ls-block > .block-main-container > .block-control-wrap .bullet-container { visibility: hidden !important; }`;

/* The marks, on what Logseq itself draws. A property's name, a link to a node and a tag are written the one way the plugin
   writes them, on a page and in the sidebar (the owner, 25 November 2026: one way for each, in every place; no small picture
   before a property's name; an empty property is its name, fainter). A link and a tag are written so inside a node opened in
   place too; how that node's rows are laid out, and its property names, is OPENED's, above. Looks only: nothing of Logseq's
   is moved or taken away. */
const IN = ':is(#main-content-container, #right-sidebar, .lk-editor)', OWN = ':is(#main-content-container, #right-sidebar)';
/* Where a value is changed, said under the pointer (the owner, 27 November 2026: "it is not visually clear where I would
   click to edit"; chosen from three drawn ways): after a value that opens a list or the calendar, one mark, a small arrow
   down, a + where the property holds several, a calendar for a day. At rest there is nothing, and it takes no room. It is
   drawn by the stylesheet on Logseq's own piece round the value, so a press on it is a press on that piece and Logseq opens
   its own list or calendar. */
const VROWS = ':is(.property-pair, .bottom-property-pill)';
const ONE = '.property-value-inner:is([data-type="node"], [data-type="page"], [data-type="class"], [data-type="property"]) .jtrigger:not([class*="multi-value"]) > .select-item, .property-value-inner[data-type="default"] .jtrigger > .select-item .inline';
const SEVERAL = '.property-value-inner:not(.empty-value) [class*="multi-value"]';
const DAY = '.property-value-inner:is([data-type="date"], [data-type="datetime"]):not(.empty-value) > .jtrigger';
// A value that holds nothing: one Logseq says is empty, or words whose every line is blank and is not being written.
const BLANK = '.property-value-inner.empty-value:not(:has([role="checkbox"], .ls-placeholder, [placeholder], [data-placeholder])), .property-value-inner:has(.property-block-container [data-block-title=""]):not(:has(textarea, [data-block-title]:not([data-block-title=""]))):not(:has(.ls-placeholder, [placeholder], [data-placeholder]))';
/* One value's mark hangs after the piece that holds it (placed: 'after'). Several values and a day are held by a row of
   Logseq's own, which opens on a press past its last piece: there the mark is that row's last item ('last'). */
const valueMark = (rows, value, icon, placed = 'after') => {
  const on = `${rows} :is(${value})`, near = `${rows}:is(:hover, :focus-within) :is(${value})`;
  const look = `var(--lk-ic-${icon}) center / 14px 14px no-repeat`, wash = 'radial-gradient(circle closest-side, rgb(0 0 0 / .08) 98%, transparent)';
  return `
${placed === 'after' ? `${on} { position: relative; overflow: visible !important; }` : `${on} { overflow: visible !important; }`}
${on}::after { content: ""; width: 24px; height: 22px; opacity: 0; pointer-events: none; background: var(--lk-quiet); -webkit-mask: ${look}; mask: ${look}; ${placed === 'after' ? 'position: absolute; left: 100%; top: 50%; margin-top: -11px;' : 'flex: none; align-self: center; margin: -1px -24px -1px -4px;'} }
${near}::after { opacity: 1; pointer-events: auto; }
${near}:hover:not(:has(a:hover))::after { background: var(--lk-text); -webkit-mask: ${look}, ${wash}; mask: ${look}, ${wash}; }`;
};
const MARKS = `
${TICKED}
/* A tag that moves to a line of its own starts on the words' edge: the # and the × Logseq keeps room for before it hang there
   instead (26 November 2026: "the text must be aligned"). */
${IN} .block-tag { padding-left: 0 !important; margin-left: 0 !important; }
${IN} .block-tag > div { position: relative; }
${IN} .block-tag .hash-symbol { position: absolute !important; right: 100%; }
${IN} .block-row > .ls-block-right { margin-left: 0 !important; }
/* A task says it is one by its status circle: the word Task after it is left out (the owner, 26 November 2026). */
${IN} .ls-block:has(> .block-main-container .block-left.positioned-properties [class*="ls-icon-"]) > .block-main-container .block-tag:has(a.tag[data-ref="task"]) { display: none !important; }
${IN} .ls-block:has(> .block-main-container .block-left.positioned-properties [class*="ls-icon-"]) > .block-main-container .ls-block-right:has(a.tag[data-ref="task"]):not(:has(a.tag:not([data-ref="task"]))) { display: none !important; }   /* no empty line where it stood */
${OWN} a.property-k:not(.lk-editor a) { font-family: var(--lk-prop-face) !important; font-weight: var(--lk-prop-weight) !important; font-size: var(--lk-prop-size) !important; letter-spacing: -.01em; color: var(--lk-quiet) !important; }
${OWN} .property-key-inner > .property-icon { display: none !important; }
${IN} :is(.property-panel-row-empty, .property-pair${WORDLESS}:not(:focus-within), .bottom-property-pill:has(.empty-value)) a.property-k { color: var(--lk-off) !important; }
/* An empty property that shows holds a very faint dash where its value would be (the owner, 27 November 2026: "there should
   be some mark when property is empty to click on. it can be very very faint"; "the emptyines could also just be a line or
   dash"): one mark for every kind, on the values' own edge. It lies over Logseq's own press, which takes the click; Logseq's
   word for it stays unseen. A box to tick is its own mark. */
${IN} .empty-value :is(.empty-text-btn, .ui__button) { opacity: 0; }
${IN} :is(${BLANK}) { position: relative; margin-left: 0 !important; }
${IN} :is(${BLANK})::after { content: "\\2013"; position: absolute; left: 0; top: 0; line-height: 24px; pointer-events: none; color: var(--lk-off); opacity: .6; }
/* Before a bullet's words (and at its right end) an empty value is not drawn at all: there the status circle and the dot are
   the marks, and an empty Priority stood after the circle as a dash once the task was opened (the owner, 7 December 2026: "bullets
   are acting inconsistent", "dash is priority"). */
${IN} .positioned-properties > :is(${BLANK}), ${IN} .positioned-properties > :has(> :is(${BLANK})) { display: none !important; }
${IN} ${VROWS}:is(:hover, :focus-within) :is(${BLANK})::after { color: var(--lk-text); opacity: 1; }
${IN} a.page-ref { color: var(--lk-text) !important; text-decoration: underline !important; text-decoration-color: var(--lk-link) !important; text-decoration-thickness: var(--lk-link-width) !important; text-underline-offset: 3px; }
${IN} a.page-ref:hover { text-decoration-color: currentColor !important; }
${IN} .page-reference > .bracket { display: none !important; }
${IN} a.tag { font-family: var(--lk-tag-face) !important; font-size: var(--lk-tag-size); color: var(--lk-quiet) !important; text-decoration: none !important; opacity: 1; }   /* the quiet grey whole, as a tag in a list's line: Logseq lays .7 over it (2.57 : 1) */
${IN} a.tag:hover { color: var(--lk-text) !important; }
${IN} .ls-page-title-container .block-tags a.tag { font-size: var(--lk-words-size); }
${IN} .ls-page-title-container .ls-block-right > .block-tags { margin-top: 0 !important; align-self: center !important; }   /* its middle on the title's, as a page's place, not Logseq's drop that went with the larger size */   /* a tag at a title ("Tag", "Property") the words' size, as a page's place there, not the title's (the owner, 28 November 2026: "the tag in the title of a page is too big") */
${IN} .block-tag a.hash-symbol { opacity: 0; }
/* Three tags or more: Logseq folds them to two and a count, and writes each of the two with its # among its letters; a table's cell writes its tags so too. The name
   alone is noted on the tag (tagNames, below) and drawn in place of Logseq's words, cut short as Logseq cuts them; the two
   stand as far apart as two tags do. */
${IN} .block-tags.cursor-pointer { gap: calc(var(--spacing, .25rem) * 1); }
${IN} a.tag[data-lk-name] > * { display: none !important; }
${IN} a.tag[data-lk-name]::after { content: attr(data-lk-name); max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${IN} .block-tag:hover a.hash-symbol { opacity: .6; }
a.external-link { color: var(--lk-text) !important; text-decoration: underline !important; text-decoration-color: var(--lk-link) !important; text-decoration-thickness: var(--lk-link-width) !important; text-underline-offset: 3px; border-bottom: none !important; }   /* a web link is a link: the ink, underlined, never Logseq's blue, wherever Logseq draws it (a card over a link too); one line under it, not Logseq's second */
a.external-link:hover { text-decoration-color: currentColor !important; }
a.external-link:not(:has(img))::after { content: "\\2197"; display: inline-block; margin-left: .2em; color: var(--lk-quiet); text-decoration: none; }   /* the small arrow after it, as in the plugin's own lists */
.property-value-inner a.external-link::after { content: none !important; }   /* none in a property: its name says it is an address (the owner, 27 November 2026) */
/* An email address is a link like a web one: the ink, underlined, never Logseq's blue, and after it an envelope carrying the web
   link's arrow, in bullets and in properties alike (the owner, 14 December 2026: "emails shouldn't have this. propose a different
   icon than the arrow for regular external links, but that still shows movement but with an email", then "1, envelope with ↗").
   Known by its address (mailto:), whatever Logseq calls the link; the envelope is drawn by a mask, so it takes the quiet grey. */
a[href^="mailto:" i] { color: var(--lk-text) !important; text-decoration: underline !important; text-decoration-color: var(--lk-link) !important; text-decoration-thickness: var(--lk-link-width) !important; text-underline-offset: 3px; border-bottom: none !important; }
a[href^="mailto:" i]:hover { text-decoration-color: currentColor !important; }
a[href^="mailto:" i]:not(:has(img))::after, .property-value-inner a[href^="mailto:" i]:not(:has(img))::after { content: "" !important; display: inline-block; width: 1em; height: 1em; margin-left: .25em; vertical-align: -.14em; background-color: var(--lk-quiet); -webkit-mask: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 19h-8a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v6"/><path d="M3 7l9 6l9 -6"/><path d="M16 22l5 -5"/><path d="M21 21.5v-4.5h-4.5"/></svg>') center / contain no-repeat; mask: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 19h-8a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v6"/><path d="M3 7l9 6l9 -6"/><path d="M16 22l5 -5"/><path d="M21 21.5v-4.5h-4.5"/></svg>') center / contain no-repeat; text-decoration: none; }
${OWN} .ls-page-properties:not(.lk-editor *) { margin-left: 10px; }   /* a page's property names and Add property on the edge its title and its bullets stand on */
${OWN} .property-pair .property-panel-bullet:not(.lk-editor *), ${OWN} .property-pair .property-block-container > .ls-block > .block-main-container > .block-control-wrap:not(.lk-editor *) { display: none !important; }   /* no bullet before a value: the row says it is one; a line indented under the value is an outline's and keeps its bullet (the owner, 28 November 2026: "should have bullets for indndted bullets") */
${OWN} .property-pair .property-block-container:not(.lk-editor *) { margin-left: 0 !important; }   /* and none of the 20 Logseq pulls a value in words back by, to make room for that bullet */
${IN} .property-pair .property-block-container > .ls-block > .block-children-container { margin-left: 0 !important; }   /* the lines under a value stand from the value's words as a child from its parent's: Logseq's room for the parent's bullet, which a value has not, taken back */
/* In a narrow main page (both sidebars open in a small window) a page's own property has its name on one line and its value
   under it, as in a narrow sidebar and in a node opened in a narrow place: Logseq keeps a name 150 wide, which left a value
   no room at all, and it was not on screen. Narrow is told by the page title's own bullet, which Logseq already measures
   (its container "ls-block"); 300 is where an opened node's rows turn too, so the page at its usual widths reads as before. */
@container ls-block (max-width: 300px) {
  #main-content-container .ls-page-title .ls-page-properties:not(.lk-editor *) .property-pair.property-panel-row { display: block !important; padding-right: 0 !important; }
  #main-content-container .ls-page-title .ls-page-properties:not(.lk-editor *) .property-key-panel { width: auto !important; min-width: 0 !important; }
  #main-content-container .ls-page-title .ls-page-properties:not(.lk-editor *) .property-value-container { margin-left: 0; }
}
.ls-string[data-lk-short] { font-size: 0 !important; min-width: 0; }
.ls-string[data-lk-short]::before { content: attr(data-lk-short); font-size: var(--lk-line-size); color: var(--lk-text); text-decoration: underline; text-decoration-color: var(--lk-link); text-decoration-thickness: var(--lk-link-width); text-underline-offset: 3px; }
.ls-string[data-lk-short]:hover::before { text-decoration-color: currentColor; }
${IN} .bottom-property-pill .property-value-inner [class*="multi-value"] { flex-wrap: wrap !important; }   /* several values go on to a second line, never past the edge: their + stands after the last */
${valueMark(`${IN} ${VROWS}`, ONE, 'chevron')}
${valueMark(`${IN} ${VROWS}`, SEVERAL, 'plus', 'last')}
${valueMark(`${IN} .property-pair`, DAY, 'calendar', 'last')}
${valueMark('.lk-editor .bottom-property-pill', DAY, 'calendar', 'last')}
`;   /* a day under a bullet on Logseq's own page keeps Logseq's pencil unless that line is quieted (CALM.pills) */
/* Where one of Logseq's own controls does not do what it offers, set right with as little as will do it; Logseq still does the
   work. A property's "UI position" list reads the choice from the very element pressed, and a mouse press always lands on a
   piece inside the line, which carries none: with those pieces letting the press through, the line gets it and Logseq saves
   the choice (the owner, 26 November 2026: "this doesn't seem to work or actually change things when you use it"). */
const MENDS = `
.ls-property-ui-position-sub-pane [data-value] * { pointer-events: none !important; }
${PAGE} .ls-page-title .is-page-title-row :is(.flex-col, .block-main-content, .block-content-or-editor-wrap, .block-content-or-editor-inner, .block-row, .block-content-wrapper, .block-content) { min-width: 0 !important; }
.lk-page > .lk-page-title { padding: 2px 0 0 10px; }   /* a page of the plugin's own (Todo, Ontology, Preferences, the Recycle list) titled on Logseq's title edge and baseline, Calm or not: Logseq's page stands 8 in, its title row 2 more, its words 2 lower */
/* Ontology is always wide, whatever Logseq's own wide mode (t w) is set to (the owner, 5 December 2026:
   "make ontology the only view that is in wide view always"): its outline and a tag's properties stand beside each other and
   use the room. The width is the one Logseq's wide mode gives. */
/* So is a page that shows one of Logseq's tables (a tag's or a property's page, a page with a table view in it), as Ontology is
   (the owner, 17 December 2026: "can we make pages with tables always in wide mode just like we did for ontology"): columns need
   the room. Only the main page: the sidebar keeps its width. */
.cp__sidebar-main-content:is(:has(.lk-page[data-page="lk-ontology"]), :has(.ls-table)) { max-width: var(--ls-main-content-max-width-wide, 1440px) !important; }
`;   /* and a page's title stays inside its pane however narrow: Logseq's title row holds its words in boxes as wide as their longest
        word, which ran 11 px past the title's own edge and, with the right sidebar open and the main page 174 px wide, across the
        sidebar's edge line; let shrink, the words wrap inside, as Logseq already breaks a word too long for a line */
// A row being filled stays in sight: past every rule that keeps an empty one out of it.
const FILLING = '[data-lk-fill]'.repeat(8);
const FILL = `
/* The room at the right end of a bullet's own line for the count of its empty properties (node/empty.js): its tags stand that
   much further left, on every bullet alike, so they stay in one line down the page. */
:is(#main-content-container, #right-sidebar, .lk-editor) .ls-block[blockid] > .block-main-container .block-main-content { position: relative; padding-right: 14px; }
:is(#main-content-container, #right-sidebar, .lk-editor) .ls-block[blockid] > .block-main-container .block-main-content:has(> .lk-empty-count[data-wide], .ls-block-right > .lk-empty-count[data-wide]) { padding-right: 21px; }   /* ten or more: room for the second figure */
/* After its tags: as far from them as at the end of the line, its middle on theirs. */
.ls-block-right:has(> .lk-empty-count) { position: relative; }
.ls-block-right > .lk-empty-count { left: calc(100% + 5px); right: auto !important; top: 50% !important; transform: translateY(-50%); }
/* The way back after a value just filled (write/formalise.js): where the button after a value stands, in its place for that while. */
.bottom-property-pill:has(> .lk-fill-undo) { position: relative !important; overflow: visible !important; }
.bottom-property-pill > .lk-fill-undo { position: absolute; left: calc(100% + 2px); top: 50%; transform: translateY(-50%); margin: 0; }
.bottom-property-pill:has(> .lk-fill-undo) > .lk-edit { display: none !important; }
:is(#lk-none, html) .bottom-property-pill${FILLING} { display: flex !important; }
:is(#lk-none, html) .lk-editor :is(.bottom-property-pill, .property-pair)${FILLING} { display: grid !important; }
:is(#lk-none, html) .property-pair.property-panel-row${FILLING} { display: grid !important; }
/* But where the rows run across the page (CALM.pills) a row is a line of its own making, name then value: as Logseq's grid
   it had no width there, so while a property of words was being filled its name was gone, only the colon left, and the
   typing place stood a line lower, the bullets under it moving 60 down and 36 back (seen 7 December 2026). */
:is(#lk-none, html) :is(#main-content-container, #right-sidebar) .ls-block[blockid]:not(.lk-editor *) > .ls-block-content-indent > .ls-block-properties .property-pair.property-panel-row${FILLING} { display: flex !important; }
/* The same way back after a value that stands as a row (a property of words): right after its words, where --lk-undo-left says. */
.property-pair:has(> .lk-fill-undo) { position: relative !important; }
.property-pair > .lk-fill-undo { position: absolute; left: var(--lk-undo-left, 100%); top: 50%; transform: translateY(-50%); margin: 0 0 0 2px; }
`;
/* A page in the sidebar. :not([data-lk-split]), here and on the sidebar's list below, always holds now (Side-by-side pages, which
   set it, was taken out in 0.81.0): kept so that these rules weigh what they were tuned to weigh against Logseq's own. */
const PLAIN_SIDE = '#right-sidebar:not([data-lk-split]) .sidebar-item.item-type-page';
const AT_REST = `body:not([data-lk-all-props]) ${BULLET}:not([data-lk-all]):not(${PRESSED})`;
const LINE_SHOWS = ':has(> .block-main-container .positioned-properties.block-below :is(.bottom-property-content > .property-value-inner:not(.empty-value), .bottom-property-hidden-toggle-btn, .bottom-property-pill:focus-within, [data-lk-fill], .lk-filled))';
const ROW_SHOWS = `${ROWS_OF} > .properties-panel:first-child .property-pair:not(${NO_VALUE}):not(${NOTE_ROW}), ${ROWS_OF} .property-pair:not(${NOTE_ROW}):focus-within, ${ROWS_OF} [data-lk-fill]`;   // the note's row lies over its line and takes no room here (NOTE_CSS)
const ROWS = `
${BULLET} ${ROWS_OF} { font-size: 14px !important; margin: 4px 0 0 -3px !important; padding-bottom: 4px !important; }
body:not([data-lk-all-props]) ${BULLET}:not([data-lk-all])${LINE_SHOWS} ${ROWS_OF} { margin-top: -4px !important; }   /* right under the line, a line's height on: the line keeps 4 under it for what follows */
${BULLET} ${ROWS_OF} :is(.property-key-panel, .property-key-inner, .property-value-container) { min-height: 24px !important; }
${BULLET} ${ROWS_OF} .property-value-container .ls-block { padding-block: 0 !important; }
/* The rows read as the line above them does: "Name: value", one after another across the page with the line's own step
   (32) between them, on to the next line only when the page's width is used up. Logseq draws them as a table, one property
   to a line, names in one column: five lines for a task's five properties, four of them empty, where one line says it (the
   owner, 5 December 2026, of a task with every property shown: "Why aren't these horizontal … having that many lines for
   properties is cognitive taxing. many should be horizonal"). A value in words that needs the width takes a line of its own.
   The colon is the one Logseq gives a property of the line, with the same step on to the value. */
${BULLET} ${ROWS_OF} { display: block !important; }
${BULLET} ${ROWS_OF} > .properties-panel { display: flex !important; flex-wrap: wrap; align-items: flex-start; gap: 0 !important; margin-left: -32px; }   /* the step stands before each row and the first of a line gives it back: a row kept out of sight then leaves no gap behind */
${BULLET} ${ROWS_OF} > .properties-panel > div:has(> .property-pair) { display: flex !important; min-width: 0; max-width: 100%; }   /* Logseq's holder of a row stays a box: the list of empty properties asks whether it is drawn */
${BULLET} ${ROWS_OF} .property-pair.property-panel-row { display: flex !important; align-items: flex-start; column-gap: 4px !important; width: auto !important; min-width: 0; margin-left: 32px !important; }
${BULLET} ${ROWS_OF} .property-pair.property-panel-row > .property-key-panel { flex: none; width: auto !important; min-width: 0 !important; }
${BULLET} ${ROWS_OF} .property-pair.property-panel-row > .property-value-container { flex: 0 1 auto; width: auto !important; min-width: 0; }
${BULLET} ${ROWS_OF} .property-pair.property-panel-row > .property-value-container > .property-value { flex: 0 1 auto !important; min-width: 0; }
${BULLET} ${ROWS_OF} .property-pair.property-panel-row .property-value-container .ls-block { container-type: normal !important; }   /* a value in words is a bullet of its own, and Logseq measures a bullet as a container: that gives it no width of its own, and in a line it stood one letter wide */
${BULLET} ${ROWS_OF} .property-pair.property-panel-row .property-value-inner.empty-value { min-width: 16px; }   /* room to press an empty value: in a line it is only as wide as what it holds, and a text value with nothing in it holds nothing */
${BULLET} ${ROWS_OF} .property-pair.property-panel-row > .property-key-panel::after { content: ':'; align-self: center; color: var(--lk-quiet); font: 14px/20px Inter, sans-serif; }
${AT_REST} ${ROWS_OF} .property-pair${NO_VALUE}:not(:focus-within):not([data-lk-fill]) { display: none !important; }
/* A value in words ends where its words end: Logseq's bullet keeps room at its right (14 for the count of empty ones, which a
   value has none of, 4 and 4 for things it does not draw here), so the step to the next property was 54 after words and 32
   after anything else (measured 7 December 2026). */
${BULLET} ${ROWS_OF} .property-pair .property-block-container .block-main-content { padding-right: 0 !important; }
${BULLET} ${ROWS_OF} .property-pair .property-block-container .block-content-or-editor-inner { padding-right: 0 !important; }
${BULLET} ${ROWS_OF} .property-pair .property-block-container .block-row > :empty { display: none !important; }
${BULLET} ${ROWS_OF} .property-pair .property-block-container .ls-block > .ls-block-content-indent:empty { display: none !important; }   /* nor the room for bullets under it, where it has none: 45 wide, so a word or a dash stood in a box wider than itself */
${AT_REST} ${ROWS_OF} > .properties-panel ~ .properties-panel { display: none !important; }
${AT_REST}:not(:has(${ROW_SHOWS})) ${ROWS_OF} { height: 0 !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important; }   /* nothing to show: no room taken, as the line (the rows stay, for the count to find and fill) */
${AT_REST}[haschild="false"]:not([data-collapsed="true"]):has(${ROWS_OF}):not(${LINE_SHOWS}):not(:has(${ROW_SHOWS})) > .block-main-container > .block-control-wrap > .block-control { visibility: hidden !important; pointer-events: none !important; }   /* and no fold arrow where folding would hide nothing */
body:not([data-lk-all-props]) ${BULLET}:not([data-lk-all])${PRESSED} > .block-main-container .bottom-property-pill:has(.empty-value) { display: flex !important; }
body:not([data-lk-all-props]) ${BULLET}:not([data-lk-all])${PRESSED} > .block-main-container .bottom-property-pill:has(.empty-value) { order: 2; height: 24px !important; }   /* after the mark that brought them, so the mark stays under the pointer that pressed it (the owner, 3 December 2026, of that mark: "it jumps") */
${AREA} ${EVERY}${OUT}:has(${ROWS_OF} .property-pair) > .block-main-container .positioned-properties.block-below { display: none !important; }`;
const HELD_PROPERTIES = `\n:is(#lk-none, html) .ls-block[${WRITING_IN}] ${`[${COMING}]`.repeat(9)} { display: none !important; }`;   // over every other display of a pill or row (FILLING's included)
/* Logseq's own screens, quieted, as the plugin drew them before the rebuild (the owner, 25 November 2026, choosing each from a
   picture of both). One sheet for each thing, so each can be switched off on its own. Nothing here is inside an opened node:
   those rows are laid out by OPENED. */
const CALM = {

  /* Logseq's own search as a section of the right sidebar (the owner, 2 December 2026: "it needs to be calmer and use all the
     main elements from my design system"): no grey grounds or boxes; the line to type in as the plugin's find line, a hairline
     under it; a group's name the one form (13 px, semibold, quiet) with its count fainter; each line a menu's line (14 px on 21,
     28 high, 9 in, a corner of 6, the lit line in --lk-lit); the marks before the words the plugin's own, unboxed, in a box 16
     wide that ends 4 before them (a page's diamond, a bullet's dot, a tag's #); the typed letters a step heavier, not yellow;
     the page a line stands on small and faint above it; keys as faint marks with no box. A page made from the words and Logseq's
     commands are left out here: this is for finding notes (both stay in Logseq's own search window). */
  search: `
#right-sidebar .cp__cmdk__block, #right-sidebar .cp__cmdk__block .cp__cmdk { background: none !important; border: 0 !important; box-shadow: none !important; }
#right-sidebar .cp__cmdk .cp__cmdk-input-row { background: none !important; border: 0 !important; border-bottom: 1px solid var(--lk-hair) !important; margin: 0 0 6px; }
#right-sidebar .cp__cmdk .cp__cmdk-search-input { font-size: var(--lk-words-size) !important; line-height: var(--lk-line-lead) !important; font-weight: 400 !important; padding: 6px 9px !important; color: var(--lk-text) !important; }
#right-sidebar .cp__cmdk .cp__cmdk-search-input::placeholder { color: var(--lk-off) !important; }
#right-sidebar .cp__cmdk > div[style*="gray-02"] { background: none !important; min-height: 0 !important; }
#right-sidebar .cp__cmdk [class*="border-b"] { border: 0 !important; padding-bottom: 6px !important; }
#right-sidebar .cp__cmdk [class*="bg-gray-02"][class*="h-8"] { background: none !important; height: auto !important; padding: 4px 9px 2px !important; font-size: var(--lk-small) !important; color: var(--lk-quiet) !important; gap: 6px !important; justify-content: flex-start !important; }
#right-sidebar .cp__cmdk [class*="bg-gray-02"][class*="h-8"] .font-bold { font-weight: 600 !important; color: var(--lk-quiet) !important; padding: 0 !important; }
#right-sidebar .cp__cmdk [class*="bg-gray-02"][class*="h-8"] .rounded-full { font-size: var(--lk-small) !important; color: var(--lk-off) !important; padding: 0 !important; background: none !important; }
#right-sidebar .cp__cmdk [data-cmdk-item] { padding: 3px 9px 4px !important; min-height: var(--lk-line-h); border-radius: var(--lk-corner) !important; background: none !important; gap: 0 !important; transition: none !important; }
#right-sidebar .cp__cmdk [data-cmdk-item]:is([data-kb-highlighted="true"], [data-highlighted="true"], :hover) { background: var(--lk-lit) !important; }
#right-sidebar .cp__cmdk [data-cmdk-item] > .flex.items-start { gap: var(--lk-mark-gap) !important; align-items: flex-start !important; }
#right-sidebar .cp__cmdk .cp__cmdk-item-main-text { font-size: var(--lk-line-size) !important; line-height: var(--lk-line-lead) !important; font-weight: 400 !important; color: var(--lk-text) !important; gap: 4px !important; }
#right-sidebar .cp__cmdk .cp__cmdk-item-main-text .text-xs { font-size: var(--lk-small) !important; color: var(--lk-quiet) !important; }
#right-sidebar .cp__cmdk mark { background: none !important; color: var(--lk-text) !important; font-weight: 600 !important; padding: 0 !important; margin: 0 !important; border-radius: 0 !important; }
#right-sidebar .cp__cmdk .cp__cmdk-item-main-text:has(mark) { color: var(--lk-quiet) !important; }   /* as the plugin's own found letters (mark.lk-hit): the typed letters dark, the rest quieter */
#right-sidebar .cp__cmdk [data-cmdk-item] .w-5.h-5 { background: none !important; width: var(--lk-mark-box) !important; height: var(--lk-line-lead) !important; flex: none; color: var(--lk-quiet) !important; border-radius: 0 !important; }
#right-sidebar .cp__cmdk [data-cmdk-item] .w-5.h-5 .ui__icon svg { width: 14px; height: 14px; stroke-width: 1.6; }
#right-sidebar .cp__cmdk [data-cmdk-item] .w-5.h-5:has(:is(.ls-icon-file, .ls-icon-page, .ls-icon-point-filled, .ls-icon-hash)) .ui__icon { display: none !important; }
#right-sidebar .cp__cmdk [data-cmdk-item] .w-5.h-5:has(:is(.ls-icon-file, .ls-icon-page, .ls-icon-hash))::before { content: ''; width: var(--lk-mark-box); height: var(--lk-mark-box); background: var(--lk-quiet); -webkit-mask: var(--lk-kind-page) center / contain no-repeat; mask: var(--lk-kind-page) center / contain no-repeat; }
#right-sidebar .cp__cmdk [data-cmdk-item] .w-5.h-5:has(.ls-icon-hash)::before { -webkit-mask-image: var(--lk-kind-tag); mask-image: var(--lk-kind-tag); }
#right-sidebar .cp__cmdk [data-cmdk-item] .w-5.h-5:has(.ls-icon-point-filled)::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--lk-bullet); }
#right-sidebar .cp__cmdk .breadcrumb--search-result, #right-sidebar .cp__cmdk [data-cmdk-item] > div[class*="pl-8"] { font-size: var(--lk-small) !important; font-weight: 400 !important; color: var(--lk-off) !important; }
#right-sidebar .cp__cmdk [data-cmdk-item] > div[class*="pl-8"] { padding-left: calc(var(--lk-mark-box) + var(--lk-mark-gap)) !important; margin: 0 !important; }
#right-sidebar .cp__cmdk kbd, #right-sidebar .cp__cmdk .ui__button-shortcut-key, #right-sidebar .cp__cmdk [class*="shortcut"] :is(kbd, span) { background: none !important; border: 0 !important; box-shadow: none !important; color: var(--lk-off) !important; font-size: var(--lk-small) !important; padding: 0 1px !important; min-width: 0 !important; }
#right-sidebar .cp__cmdk [class*="border-b"]:has([data-cmdk-item] .ls-icon-new-page), #right-sidebar .cp__cmdk [data-lk-group="Commands"] { display: none !important; }
`,
  /* The two rows at the top of a bullet's right-click menu left out (the owner, 29 November 2026: "remove the color from menu",
     then the heading sizes too, which Cmd-1 to Cmd-6 do): the colours, a link for each, and the heading sizes, a button for each.
     Tried in Logseq 2.0.2. */
  colors: `
.ls-context-menu-content [data-keep-selection] > div:has(a[title="Yellow"]), .ls-context-menu-content [data-keep-selection] > div:has(button[title^="Heading"]) { display: none !important; }`,
  /* A picture's words under it and its edge (the owner, 29 November 2026: "make picture subtitle normal size, but still grey",
     "very thin grey outline around photos"). Logseq draws the words (asset-title-slot) at text-xs and 60% opacity: here they are
     the size of the page's words in the plugin's quiet grey, and a picture has a hairline round it. Tried in Logseq 2.0.2. */
  pictures: `
.asset-title-slot { font-size: inherit !important; line-height: inherit !important; opacity: 1 !important; color: var(--lk-off) !important; }
.asset-container img { outline: 1px solid var(--lk-hair); outline-offset: -1px; }`,
  /* A file in the graph (a PDF, a document) is a link like any other: the words' colour, underlined, with Logseq's book icon
     before it, and not Logseq's blue (the owner, 1 December 2026; as the plugin drew it before the rebuild). */
  files: `
${IN} a.asset-ref:not(a.page-ref *) { color: inherit !important; text-decoration: underline !important; text-decoration-color: var(--lk-link) !important; text-decoration-thickness: var(--lk-link-width) !important; text-underline-offset: .2em; }
${IN} a.asset-ref:not(a.page-ref *):hover { text-decoration-color: currentColor !important; }`,
  /* A quote from a PDF or a picture has a quotation mark for its bullet; its page stands after it, small and grey (quotePages). */
  quotes: `
${AREA} :is(.block-main-container:has(.block-content[data-type="annotation"]:not(.embed-block *)), .ls-block[data-block-title^="[["][data-block-title$="]]"] > .block-main-container:has(.block-title-wrap .hl-page)) > .block-control-wrap .bullet { display: flex; align-items: center; justify-content: center; width: 16px !important; height: 16px !important; background: none !important; color: var(--lk-quiet); }
${AREA} :is(.block-main-container:has(.block-content[data-type="annotation"]:not(.embed-block *)), .ls-block[data-block-title^="[["][data-block-title$="]]"] > .block-main-container:has(.block-title-wrap .hl-page)) > .block-control-wrap .bullet::before { content: "\\201C"; font: 19px/16px Georgia, "Times New Roman", serif; height: 16px; transform: translateY(.28em); }
${AREA} .block-title-wrap[data-lk-page] > .prefix-link { display: none !important; }
.lk-quote-page { display: inline-block; margin-right: .5em; font-size: var(--lk-small); color: var(--lk-off); font-variant-numeric: tabular-nums; white-space: nowrap; text-decoration: none; cursor: alias; user-select: none; }
.lk-quote-page:hover { color: var(--lk-text); }`,
  /* Logseq's time spent at the right end of a task's line ("16d1h"), left out (the owner, 28 November 2026: "remove the times"). */
  times: `
.time-spent { display: none !important; }`,
  /* Logseq's two lists under a journal day: today's queries (DOING) and Scheduled and Deadline (the owner, 27 November 2026). */
  today: `
#today-queries, .scheduled-or-deadlines { display: none !important; }`,
  /* A notice, Logseq's own or the plugin's, where Logseq draws a large card under the toolbar at the top right: a capsule as
     wide as its words at the bottom centre of the window, 48 up, the next ones peeking above it, fading in and out where it
     stands (the owner, 3 November 2026: it "gets in the way a lot"; 6 November: "make it capsule size", "do it at bottom";
     27 November: "add the capsule notification ... back"). */
  /* The dot in one of three places of the top bar (data-lk-ready-at; the owner, 6 December 2026, drew them): at the left after the
     menu button, in the middle, or at the right before Logseq's own buttons; always on the bar's middle line. */
  ready: `
html[data-lk-ready-at="left"] #head > .r::before, html[data-lk-ready-at="right"] #head > .r > :last-child::before, html[data-lk-ready-at="center"] #head::after { content: ''; flex: none; align-self: center; width: 6px; height: 6px; border-radius: 50%; background: var(--lk-quiet, #9b9a97); opacity: 0; transition: opacity var(--lk-fade-show, .28s ease); pointer-events: none; }
/* As far from what stands left of it as the right one is from the magnifier's glass, about 18 (the owner, 6 December 2026: "make
   left dot have same spacing next to sidebar as right has next to symbol"): from the left sidebar's edge 18, from the menu
   button's lines 9 more than its box leaves. */
html[data-lk-ready-at="left"] #head > .r::before { margin: 0 8px 0 9px; }
html[data-lk-ready-at="left"]:has(.ls-left-sidebar-open) #head > .r::before { margin-left: 18px; }
html[data-lk-ready-at="right"] #head > .r > :last-child::before { margin: 0 10px 0 0; }
html[data-lk-ready-at="center"] #head::after { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); }
html[data-lk-ready][data-lk-ready-at="left"] #head > .r::before, html[data-lk-ready][data-lk-ready-at="right"] #head > .r > :last-child::before, html[data-lk-ready][data-lk-ready-at="center"] #head::after { opacity: .7; }`,
  /* A Deadline or Scheduled day already past, on a bullet not finished, in a softer red than Todo's (the owner, 6 December 2026:
     "yes go ahead, softer red"), its line under it the same; marked by touch.finished (data-lk-late). */
  overdue: `
.overdue[data-lk-late] :is(.page-ref, .block-title-wrap) { color: color-mix(in srgb, var(--lk-going, #ce2c31) 70%, var(--lk-paper, #fff)) !important; text-decoration-color: color-mix(in srgb, var(--lk-going, #ce2c31) 35%, var(--lk-paper, #fff)) !important; }`,
  /* Finished tasks are not faded (the owner, 7 December 2026: "don't fade out done or completed todos"; from 0.53.0 to 0.64.2
     Done and Canceled were faint). touch.finished still marks them (data-lk-done), which keeps a past day on one plain. */
  finished: '',
  notices: `
${TOASTS} { inset: auto auto 48px 50% !important; transform: translateX(-50%); width: min(30rem, calc(100vw - 2rem)) !important; display: flex; flex-direction: column; align-items: center; }
${TOAST} { top: auto !important; bottom: 0 !important; left: auto !important; right: auto !important; width: max-content !important; max-width: 100%; transform-origin: center bottom !important;
  transform: translateY(calc(-1 * (var(--toast-index) * var(--peek) + var(--shrink) * var(--height)))) scale(var(--scale)) !important;
  border-radius: var(--lk-corner-round) !important; border-color: var(--lk-hair) !important; box-shadow: 0 2px 10px rgb(0 0 0 / .08) !important; transition: transform .25s ease, opacity .25s ease, height .15s ease !important; }
${TOAST}[data-expanded] { transform: translateY(calc(-1 * var(--offset-y))) !important; }
${TOAST}:is([data-starting-style], [data-ending-style]) { opacity: 0; transform: translateY(calc(-1 * (var(--toast-index) * var(--peek) + var(--shrink) * var(--height)))) scale(var(--scale)) !important; }
${TOAST} .ui__toast-content { padding: 8px 38px 8px 18px !important; gap: 0 !important; }
${TOAST} .ui__toast-content.untitled .ui__toast-body { padding-block: 0 !important; }
${TOAST} .ui__toast-text { align-items: center !important; gap: 8px !important; }
${TOAST} .ui__toast-description { font-size: var(--lk-line-size) !important; line-height: 20px !important; opacity: 1 !important; }
${TOAST} :is(.ui__toast-status-icon, .ui__toast-status-icon svg) { width: 16px !important; height: 16px !important; }
${TOAST} .ui__toast-content.untitled .ui__toast-header { top: 50% !important; right: 6px !important; transform: translateY(-50%); }
${TOAST} .ui__toast-close { width: 24px !important; height: 24px !important; }
${TOAST} .ui__toast-close svg { width: 14px; height: 14px; }
${TOASTS}:has(.ui__toast[data-lk-long]) { inset: auto 20px 20px auto !important; transform: none; width: 18rem !important; align-items: flex-end; }   /* a long one at the bottom right, narrower than a capsule (the owner, 6 December 2026: "it should be made narrower than a capsule and in the right corner"); a short one shown with it goes along */
${TOAST}[data-lk-long] { width: 100% !important; border-radius: 10px !important; }
${TOAST}[data-lk-long] .ui__toast-content { padding: 10px 38px 10px 14px !important; }
${TOAST}[data-lk-long] .ui__toast-text { align-items: flex-start !important; text-align: left; }
${TOAST}[data-lk-long] .ui__toast-status-icon { margin-top: 2px; }
${TOAST}[data-lk-long] .ui__toast-content.untitled .ui__toast-header { top: 8px !important; transform: none; }`,
  /* What floats over Logseq's own screens (its menus, pop-ups, lists to choose from, the question before a delete, its windows
     and settings) on the plugin's own surface, as before the rebuild (the owner chose the old floating surface and window back,
     26 November 2026): the Mac's glass with a 10-point corner, a hair-thin edge and one shadow; lines of the menu's size; keys
     as faint marks; the question small and in the middle, as the Mac asks; a window on the page's paper with a hairline. */
  floats: `
.ui__dialog-content:has(.cp__cmdk__modal), .cp__cmdk__modal { background: var(--lk-paper) !important; }
.ui__dialog-content:has(.cp__cmdk__modal) { overflow: hidden; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content, .ui__context-menu-sub-content, .ui__popover-content, .ui__select-content, .ui__multi-select-content) { background: var(--lk-glass) !important; -webkit-backdrop-filter: var(--lk-glass-blur) !important; backdrop-filter: var(--lk-glass-blur) !important; color: var(--lk-text) !important; border: .5px solid var(--lk-line) !important; border-radius: var(--lk-corner-float) !important; box-shadow: var(--lk-float-shadow) !important; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content, .ui__context-menu-sub-content, .ui__select-content) { padding: 5px !important; }
:is(.ui__dropdown-menu-item, .ui__dropdown-menu-sub-trigger, .ui__select-item, .ui__context-menu-content [role=menuitem]) { font-weight: 400 !important; font-size: var(--lk-line-size) !important; line-height: var(--lk-line-lead) !important; padding: 3px 9px 4px !important; box-sizing: border-box !important; height: var(--lk-line-h) !important; min-height: 0 !important; border-radius: var(--lk-corner) !important; color: var(--lk-text) !important; gap: 8px !important; }
.ui__dropdown-menu-sub-trigger[data-open]:not([data-highlighted], :hover) { background: var(--lk-wash) !important; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) :is(.ui__icon, i.ti) { font-size: 14px !important; width: 14px; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) svg.tabler-icon { width: 14px !important; height: 14px !important; stroke-width: 1.4 !important; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content, .ui__popover-content) :is(.ui__icon, i.ti) { color: var(--lk-quiet) !important; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content, .ui__popover-content, .ui__select-content) :focus-visible { outline: none !important; box-shadow: none !important; }
:is(.ui__dropdown-menu-separator, .ui__context-menu-separator, .ui__dropdown-menu-content [role=separator], .ui__context-menu-content [role=separator]) { background: var(--lk-hair) !important; height: 1px !important; margin: 5px 9px !important; }
:is(.ui__dropdown-menu-label, .ui__context-menu-label) { font-weight: 400 !important; color: var(--lk-quiet) !important; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) :is(.shui-shortcut-combo, .shui-shortcut-separate, .shui-shortcut-key) { background: none !important; border: 0 !important; box-shadow: none !important; padding: 0 !important; min-width: 0 !important; font: inherit !important; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) .shui-shortcut-combo { gap: 1px !important; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) .shui-shortcut-key { color: var(--lk-off) !important; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) .shui-shortcut-separator { display: none !important; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) .shui-shortcut-key { display: inline-flex !important; align-items: center; height: var(--lk-line-lead) !important; line-height: 18px !important; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) [role=menuitem] :is([data-shortcut-binding="delete"], [data-shortcut-binding="backspace"]) kbd.shui-shortcut-key.shui-shortcut-key { color: transparent !important; position: relative; width: 16px; overflow: hidden; white-space: nowrap; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) [role=menuitem] > span:has(.shui-shortcut-key) { display: flex !important; align-items: center; }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) [role=menuitem] :is([data-shortcut-binding="delete"], [data-shortcut-binding="backspace"]) kbd.shui-shortcut-key.shui-shortcut-key::after { content: "⌫"; position: absolute; inset: 0; text-align: right; color: var(--lk-off); }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) [role=menuitem]:is([data-highlighted], :hover) :is([data-shortcut-binding="delete"], [data-shortcut-binding="backspace"]) kbd.shui-shortcut-key.shui-shortcut-key::after { color: var(--lk-paper); }
:is(.ui__dropdown-menu-content, .ui__dropdown-menu-sub-content, .ui__context-menu-content) [data-shortcut-binding$="+click"] .shui-shortcut-key:last-child { text-transform: lowercase; margin-left: 3px; }
.ui__popover-content .cp__select { font-size: var(--lk-line-size) !important; }
.ui__popover-content .cp__select .input-wrap { background: transparent !important; padding: 4px 5px 0 !important; }
.ui__popover-content .cp__select-input { background: transparent !important; font-size: var(--lk-line-size) !important; padding: 4px 9px !important; border: 0 !important; box-shadow: inset 0 -1px 0 var(--lk-hair) !important; border-radius: 0 !important; }
.ui__popover-content .cp__select .menu-link-wrap { padding: 0 5px !important; }
.ui__popover-content .cp__select .menu-link { display: flex !important; padding: 3px 9px 4px !important; border-radius: var(--lk-corner) !important; }
.ui__popover-content .cp__select .menu-link, .ui__popover-content .cp__select .menu-link * { font-size: var(--lk-line-size) !important; line-height: var(--lk-line-lead) !important; }
.ui__popover-content .cp__select .menu-link svg { width: 14px !important; height: 14px !important; }
.ui__alert-dialog-content { width: 260px !important; max-width: 260px !important; padding: 18px 14px 14px !important; gap: 4px !important; text-align: center !important; background: var(--lk-glass) !important; -webkit-backdrop-filter: var(--lk-glass-blur) !important; backdrop-filter: var(--lk-glass-blur) !important; border: .5px solid var(--lk-line) !important; border-radius: var(--lk-corner-float) !important; box-shadow: var(--lk-float-shadow) !important; }
.ui__alert-dialog-header { text-align: center !important; }
.ui__alert-dialog-title { font-size: var(--lk-small) !important; line-height: 18px !important; font-weight: 600 !important; }
.ui__alert-dialog-title > span { flex-direction: column !important; gap: 6px !important; }
.ui__alert-dialog-title .ui__icon svg { width: 30px !important; height: 30px !important; stroke-width: 1.2 !important; color: var(--lk-quiet) !important; }
.ui__alert-dialog-main-content, .ui__alert-dialog-main-content p { font-size: var(--lk-small) !important; opacity: 1 !important; color: var(--lk-quiet) !important; }
.ui__alert-dialog-main-content p { margin: 0 0 8px !important; }
.ui__alert-dialog-footer { display: block !important; }
.ui__alert-dialog-footer > span:first-child:empty { display: none !important; }
.ui__alert-dialog-footer > span:first-child:not(:empty) { display: flex !important; justify-content: center !important; padding: 2px 0 12px !important; }   /* "Don't remind me again": a line of its own with room under it, where it stood against the first button (the owner's picture, 4 December 2026) */
.ui__alert-dialog-footer > span:first-child:not(:empty) label { gap: 6px !important; font-size: var(--lk-small) !important; cursor: pointer; }
.ui__alert-dialog-main-content { margin-bottom: 6px !important; }
.ui__alert-dialog-footer > span:last-child { display: flex !important; flex-direction: column-reverse !important; gap: 6px !important; width: 100% !important; }
.ui__alert-dialog-footer .ui__button { width: 100% !important; height: 28px !important; border-radius: 7px !important; border: 0 !important; font-size: var(--lk-small) !important; font-weight: 500 !important; box-shadow: none !important; }
.ui__alert-dialog-footer .ui__button.as-outline { background: var(--lk-wash) !important; color: var(--lk-text) !important; }
.ui__alert-dialog-footer .ui__button.as-solid { background: var(--lk-text) !important; color: var(--lk-paper) !important; }
.ui__alert-dialog-content.lk-destroys .ui__alert-dialog-footer .ui__button.as-solid { background: var(--lk-going) !important; color: #fff !important; }   /* the yes that takes something away is red */
.ui__alert-dialog-overlay { background: rgba(0,0,0,.14) !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
.ui__dialog-content { background: var(--lk-paper) !important; border: .5px solid var(--lk-line) !important; border-radius: var(--lk-corner-float) !important; box-shadow: var(--lk-float-shadow) !important; }
.cp__settings-inner > aside { background: transparent !important; box-shadow: inset -1px 0 0 var(--lk-hair) !important; }
.cp__settings-inner .settings-menu-item { background: transparent !important; border-radius: var(--lk-corner); }
.cp__settings-inner .settings-menu-item:is(.active, :hover) { background: var(--lk-wash) !important; }
.cp__settings-inner .settings-menu-link strong { font-weight: 400 !important; }
.cp__settings-inner .settings-menu-link .ui__icon { color: var(--lk-quiet) !important; }
.cp__settings-inner .cp__settings-modal-title { font-size: 20px !important; font-weight: 600 !important; }
.cp__settings-inner .cp__settings-category-title { font-weight: 600 !important; }
.cp__settings-inner .panel-wrap .ui__button[class~="bg-primary/90"] { background: color-mix(in srgb, var(--lk-text) 9%, transparent) !important; color: var(--lk-text) !important; box-shadow: none !important; border: 0 !important; border-radius: var(--lk-corner) !important; font-weight: 500 !important; }
.cp__settings-inner .panel-wrap .ui__button[class~="bg-primary/90"]:hover { background: color-mix(in srgb, var(--lk-text) 15%, transparent) !important; }
.cp__settings-inner .panel-wrap :is(select, [role=combobox], input:not([type=checkbox]):not([type=radio])) { background: transparent !important; border-color: var(--lk-hair) !important; box-shadow: none !important; }
.ui__popover-content .cp__select .menu-link { box-sizing: border-box !important; min-height: var(--lk-line-h) !important; align-items: center !important; }
.ui__popover-content .cp__select .menu-link .pt-1 { padding-top: 0 !important; display: inline-flex !important; align-items: center !important; }
.ui__popover-content .cp__select #ui__ac-inner > .menu-link-wrap { padding-left: calc(5px + var(--st-pad, 0px)) !important; }
.ui__popover-content .ls-property-dialog :is(.ls-property-add, .ls-property-add > *, .property-select) { flex: 1 1 auto !important; min-width: 0 !important; }
.ui__popover-content .ls-property-dialog .cp__select-main { width: 100% !important; }
.ui__popover-content .property-select .item-results-wrap { max-height: min(272px, 40vh) !important; }`,
  /* The top bar: Ontology, Todo, Logseq's own menu and the sidebar button. Home, back, forward and the plugins button go
     (Journals heads the left sidebar, Cmd [ and Cmd ] go back and forward, Plugins is in the menu). Icons a little finer. */
  bar: `
#head .r > .flex.items-center > button:has(.ls-icon-home), #head .r .toolbar-plugins-manager, #head .r .nav-left, #head .r .nav-right { display: none !important; }
#head svg.tabler-icon, #head .ui__icon svg { stroke-width: 1.75 !important; }
#head :is(button, a.button) { opacity: .7 !important; }
#head :is(button, a.button):hover { opacity: 1 !important; }`,
  /* A page's title a step smaller and tighter, so it heads the page without shouting over it. */
  title: `
${AREA} .ls-page-title-container${OUT} { font-size: 30px !important; line-height: 1.3 !important; }
${AREA} .ls-page-title-container${OUT} .block-content-or-editor-inner { font-size: inherit !important; line-height: inherit !important; }
${AREA} .ls-page-title-container${OUT} :is(.block-title-wrap, .editor-inner textarea) { font-weight: 600 !important; letter-spacing: -.015em; }
/* The plugin's own pages (Ontology, Todo, the Recycle list) title the same way as Logseq's. */
.lk-page > .lk-page-title { font-size: 30px; line-height: 1.3; letter-spacing: -.015em; color: inherit; }   /* in the ink of Logseq's own titles, which is the page's ink (the owner, 4 December 2026) */
#journals .journal-item { border-bottom-color: transparent !important; }`,
  /* A page's title without the presses Logseq shows over it under the pointer, "Add icon" and "Set property" ("Add tag
     property" on a tag's page) (the owner, 27 November 2026: "hide add property and set icon on a page"; 28 November: "get rid
     of add property and set icon on top of page", of a tag's and a property's page; then "remove configure", a property's
     page's last press). */
  actions: `
${AREA} .ls-page-title-actions${OUT} { display: none !important; }`,
  /* "Add property" under a page's properties: quiet words, a little apart from the rows, not a filled press. */
  add: `
${AREA} .ls-new-property${OUT} { margin-top: 10px !important; }
${AREA} .ls-new-property${OUT} button { background: none !important; box-shadow: none !important; border: 0 !important; color: var(--lk-quiet) !important; font-weight: 400 !important; padding-left: 0 !important; }
${AREA} .ls-new-property${OUT} button:hover { color: var(--lk-text) !important; }`,
  /* A bullet's properties under its words: one quiet line of names and values, wrapping, with space between them and no
     outline; the one being written has a capsule round it. Every one that holds something shows, so Logseq's Expand press
     goes; an empty one stays out of the line, as before the rebuild. */
  pills: `
${PILLS}${OUT}, ${PILLS}${OUT} .bottom-properties-row { height: auto !important; max-height: none !important; overflow: visible !important; }
${PILLS}${OUT} .bottom-properties-row > :not(.bottom-properties-pills-strip) { display: none !important; }
${PILLS}${OUT} .bottom-properties-pills-strip { flex-wrap: wrap !important; gap: 0 24px !important; max-width: none !important; overflow: visible !important; }
${PILLS}${OUT} .bottom-property-pill { background: transparent !important; padding-inline: 0 !important; overflow: visible !important; flex-wrap: wrap; max-width: 100%; height: auto !important; min-height: 24px; padding-block: 0 !important; }   /* never past the edge (a narrow sidebar): a value that does not fit beside its name goes under it, the line growing to hold it; a line of one row stays Logseq's 24, its words where they stood */
${PILLS}${OUT} .bottom-property-pill[data-lk-hidden-toggle] { height: var(--lk-toggle-row, var(--lk-toggle-box)) !important; min-height: 0 !important; }   /* the P mark is such a capsule too: it keeps the height hiddenToggles gives it, a line's, hidden or shown. The rule above had taken it (height: auto), so alone on its line the mark stood as tall as its drawing and 5.6 points higher than beside the empty properties it brings (the owner's pictures, 5 December 2026: "the property toggle is not even") */
${PILLS}${OUT} .bottom-property-pill:not(:focus-within)::after { box-shadow: none !important; border: 0 !important; }
${PILLS}${OUT} .bottom-property-pill:focus-within::after { inset: 1px -6px !important; border-radius: var(--lk-corner-round) !important; box-shadow: inset 0 0 0 1px var(--lk-line) !important; }
${PILLS}${OUT} .bottom-property-pill > div:first-child { color: var(--lk-quiet) !important; }
${PILLS}${OUT} .bottom-property-pill:has(.empty-value):not(:focus-within) { display: none !important; }
/* A line whose every property is empty (a box not ticked, a value taken out) shows nothing, so it takes no room either: Logseq's
   space round it went with it, which stood as a blank line under the words once the bullet was unfolded (the owner's review,
   29 November 2026: "Unfolding, even when no children, add space"). It keeps a box of no height, so the + of empty properties
   (node/empty.js) still finds its rows, and one being filled shows. With nothing under it and nothing to show, the bullet
   offers no fold arrow: folding it would hide nothing. */
${PILLS}${OUT}:not(:has(.bottom-property-content > .property-value-inner:not(.empty-value), .bottom-property-hidden-toggle-btn, .bottom-property-pill:focus-within, [data-lk-fill], .lk-filled)) { height: 0 !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important; }
${AREA} .ls-block[haschild="false"]:not([data-collapsed="true"]):has(> .block-main-container .positioned-properties.block-below):not(:has(> .ls-block-content-indent .ls-properties-area)):not(:has(> .block-main-container .positioned-properties.block-below :is(.bottom-property-content > .property-value-inner:not(.empty-value), .bottom-property-hidden-toggle-btn, [data-lk-fill], .lk-filled)))${OUT} > .block-main-container > .block-control-wrap > .block-control { visibility: hidden !important; pointer-events: none !important; }
${PILLS}${OUT} .bottom-property-pill input.ui__input { field-sizing: content; width: auto !important; min-width: 3ch; max-width: 40ch; height: 24px !important; padding: 0 2px !important; border: 0 !important; box-shadow: none !important; outline: none !important; background: transparent !important; }
/* A value that is a link (a day, a node, an address) goes to its page when pressed, and a property's line has no room beside it to
   press for changing it, as a page's rows have (the owner, 30 November 2026: "I cannot edit the completed date once it is
   set by clicking anywhere"). So a button of the plugin's own stands after such a value (valueButtons), with the icon a page's row has for it, faint, and only while
   the pointer or the keys are on the property. Its slot is always there, so the line does not move as it comes. Logseq's own pencil,
   drawn for days alone, is left out, so every value has the one. */
${PILLS}${OUT} .bottom-property-pill { position: relative !important; }
${PILLS}${OUT} .bottom-property-content { position: static !important; }   /* Logseq clips what sticks out of its value box: the pencil stands outside it, by the property */
${AREA} .ls-block .bottom-property-edit-icon${OUT} { display: none !important; }
/* One step between a bullet's properties, the button after a value standing in it (decided 3 December 2026, measured in Logseq
   2.0.2): Logseq's own step is 24, and a slot of 22 kept for the button made 46 after a day, a node or a choice and 24 after a
   number, with nothing seen in the wider ones. Now every step is 32, and the button, faint until pointed at, stands 2 after its
   value and 10 before the next name: the line does not move as it comes, and nothing it holds is covered. */
${PILLS}${OUT} .bottom-properties-pills-strip { column-gap: 32px !important; }
/* Logseq has the last property of the line take all the room left, so the button after its value stood at the row's far end:
   out of sight past the bullet's edge, or on Logseq's own button for hidden properties where that is shown (the owner, 4 December
   2026: the calendar button and the + of hidden properties overlap below the properties). The last property is as wide as
   what it holds, as the others are, and still gives way where the line is short. */
${PILLS}${OUT} .bottom-property-pill.bottom-property-pill-truncate { flex-grow: 0 !important; }
/* And the ones Logseq counts as past the end of a line that does not wrap are not past it here, where the line wraps: each that
   holds something shows (found 4 December 2026: with the empty ones brought by the P mark, Completed went and the mark moved
   into its place). */
${PILLS}${OUT} .bottom-property-pill.bottom-property-pill-after-truncate { display: flex !important; }
${PILLS}${OUT} .bottom-property-pill > .lk-edit { position: absolute; left: calc(100% + 2px); top: 50%; transform: translateY(-50%); margin: 0; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; padding: 0; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-off); opacity: 0; transition: opacity var(--lk-fade-hover), background-color var(--lk-fade); cursor: pointer; }
${PILLS}${OUT} .bottom-property-pill > .lk-edit svg { width: 14px; height: 14px; }
/* It comes as the pointer comes onto the value it stands after, not onto the property's name, which may be far from it, at the
   speed of a plain hover (the owner's recording, 4 December 2026: "the appearance of the buttons is too jarring
   and happens when cursor is far away"). The strip before it joins it to its value, so the way from one to the other is its own. */
${PILLS}${OUT} .bottom-property-pill > .lk-edit::before { content: ""; position: absolute; right: 100%; top: 0; bottom: 0; width: 6px; }
${PILLS}${OUT} .bottom-property-pill:has(> .bottom-property-content:hover) > .lk-edit, ${PILLS}${OUT} .bottom-property-pill:focus-within > .lk-edit, ${PILLS}${OUT} .bottom-property-pill > .lk-edit:is(:hover, :focus-visible) { opacity: 1; }
${PILLS}${OUT} .bottom-property-pill > .lk-edit:hover { background: var(--lk-wash); color: var(--lk-text); }
${valueMark(`${PILLS}${OUT} .bottom-property-pill`, DAY, 'calendar', 'last')}
${ROWS}`,
  /* The right sidebar, as it was before the rebuild (the owner, 25 November 2026: "the sidebar is not correctlt styled like pre 0.9
     version"; "you can keep same content of section in sidebar but remove asthetic stuff like shadow spacing lines, etc").
     What a section holds is Logseq's own, untouched. What goes is the dress: Logseq's row on top (Contents, Page graph, Help),
     the grey ground, each section's card (its shadow, its rounded corners, the band behind its head) and the room Logseq
     keeps round it. The sidebar stands on the page's own ground; a hairline parts it from the page (still Logseq's handle
     for its width: seven pixels to catch, the line darker under the pointer), and a thin line parts one section from the next. */
  side: `
#right-sidebar .cp__right-sidebar-topbar { display: none !important; }
#right-sidebar, #right-sidebar .cp__right-sidebar-inner, #right-sidebar .cp__right-sidebar-scrollable { background-color: transparent !important; }   /* the page's own ground shows through: the very same, not one a shade off */
#right-sidebar .sidebar-item-list > .sidebar-item, #right-sidebar .sidebar-item-list > .sidebar-item .sidebar-item-header { box-shadow: none !important; background: transparent !important; border-radius: 0 !important; }
#right-sidebar .sidebar-item-list > .sidebar-item .sidebar-item-header { box-sizing: border-box; min-height: 32px; }
#right-sidebar .sidebar-item-list > .sidebar-item ~ .sidebar-item { border-top: 1px solid var(--lk-line) !important; margin-top: 10px; padding-top: 6px; }
#right-sidebar .sidebar-item-list { padding-top: 8px !important; padding-bottom: 56px !important; }
#right-sidebar:not([data-lk-split]) .sidebar-item-list { height: calc(100vh + 8px) !important; }   /* Logseq sizes the list for its row on top (100vh less 48, 8 lifted): without the row it runs to the window's foot, not 56 short of it */
#right-sidebar .resizer { left: -3px !important; width: 7px !important; background: none !important; }
#right-sidebar .resizer::after { content: ""; position: absolute; top: 0; bottom: 0; left: 3px; width: 1px; background: var(--lk-hair); transition: background-color var(--lk-fade); }
#right-sidebar .resizer:is(:hover, :active, :focus)::after { background: var(--lk-line); }
/* A page in it: its name reads as the link it is; "Open properties" is pressed for the person; no room is held under its
   bullets (Logseq keeps 60px for them even when there is one). Logseq's press to hide them comes under the pointer, and
   once they are hidden by hand its "Open properties" stays on show (the owner, 7 December 2026: "allow properties to hide
   though as option, just not be default"). */
${SIDE_PAGE} .sidebar-item-header .page-title > span:last-child { cursor: pointer; text-decoration: underline; text-decoration-color: var(--lk-link); text-decoration-thickness: var(--lk-link-width); text-underline-offset: 3px; }
${SIDE_PAGE} .sidebar-item-header .page-title > span:last-child:hover { text-decoration-color: currentColor; }
/* Its head marks what it is as Favorites and Recent do, a page the diamond, a property the P, a tag the #, where Logseq drew its
   picture (the owner, 7 December 2026: "Icon of pages in sidebar are docs, not diamonds"). Logseq's picture stays until the
   kind is read. */
${SIDE_PAGE} .sidebar-item-header .page-title[data-lk-kind] > .icon-cp-container { display: none !important; }
${G.look.kind(`${SIDE_PAGE} .sidebar-item-header .page-title[data-lk-kind]`)}
${SIDE_PAGE} .ls-sidebar-page-properties:has(> :nth-child(2)) > div:first-child:has(> button:only-child) { opacity: 0; transition: opacity var(--lk-fade-show); }
${SIDE_PAGE}:hover .ls-sidebar-page-properties > div:first-child:has(> button:only-child), ${SIDE_PAGE} .ls-sidebar-page-properties > div:first-child:has(> button:only-child):focus-within { opacity: 1; }
${SIDE_PAGE} .sidebar-panel-content .ls-page-blocks { min-height: 0 !important; }
${SIDE_PAGE} .sidebar-panel-content > .cp__page-inner-wrap { margin-bottom: 8px !important; }
${SIDE_PAGE} .ls-sidebar-page-properties > hr { display: none !important; }
/* One edge in the sidebar: the words of every line of a page start where its properties' names start, and the marks (a fold
   arrow, a list's mark, the + of "Add property", a value's bullet) stand in the gutter before that edge (the owner, 25
   November 2026: "I see a lot of problems with alignment of elements"). */
${PLAIN_SIDE} .lk-relwrap { padding-left: 0; margin-left: 18px; }
${PLAIN_SIDE} .lk-place { margin-left: 10px !important; padding-left: 0 !important; }
${PLAIN_SIDE} .sidebar-panel-content > .page { margin-left: 0 !important; }   /* as much room on the left as on the right (26 November 2026: "the margins on right and left are not even") */
${PLAIN_SIDE} .ls-sidebar-page-properties .ls-new-property { margin-left: -2px; }
/* Where the sidebar is narrow a property has its name on one line and its values under it, as before the rebuild: beside a name
   150 wide a value would be broken into pieces. Wider, a property reads as it does on the page. */
${SIDE_PAGE} .sidebar-panel-content { container: lk-side / inline-size; }
${SIDE_PAGE} .page-inner > * { min-width: 0; }   /* Logseq's page is a grid whose column grew to its widest words (a tag's "Enable bidirectional properties", its Tag Properties sentence), 40 past the sidebar's edge: it keeps the sidebar's width, and the words wrap */
@container lk-side (max-width: 420px) {
  ${SIDE_PAGE} .ls-sidebar-page-properties .property-pair.property-panel-row { display: block !important; padding-right: 0 !important; }
  ${SIDE_PAGE} .ls-sidebar-page-properties .property-key-panel { width: auto !important; min-width: 0 !important; }
  ${SIDE_PAGE} .ls-sidebar-page-properties .property-k { white-space: normal; }   /* a name on its own line wraps as words do, never past the edge */
  ${PLAIN_SIDE} .ls-sidebar-page-properties .property-value-container { margin-left: 0; }   /* a value on its own line starts on its name's edge */
  ${PLAIN_SIDE} .ls-sidebar-page-properties .properties-panel { overflow: visible !important; }   /* Logseq clips the panel at its edge, which would hide a value's bullet in the gutter */
}`,
  /* Logseq's tables: the page's own ground under the column names, no lines between columns, a hairline under each row, the
     wash under the pointer; the words in the plugin's greys; a link as a link is everywhere; each tool Logseq's own icon; the
     view's name a word with a short bar under the one in force. */
  table: `
${AREA} .ls-table-header { background: var(--lk-paper) !important; border-top-color: transparent !important; border-bottom-color: var(--lk-hair) !important; }
${AREA} .ls-table-header-cell, ${AREA} .ls-table-rows .border-r { border-right-color: transparent !important; }
${AREA} .ls-table-header-cell { font-weight: 400 !important; font-family: var(--lk-prop-face); }
${AREA} .ls-table-header-cell button { color: var(--lk-quiet) !important; font-size: var(--lk-small); }
${AREA} .ls-table-header-cell:has(.ls-icon-arrow-up, .ls-icon-arrow-down) button { color: var(--lk-text) !important; }
${AREA} .ls-table-row { background: transparent !important; border-bottom-color: var(--lk-hair) !important; }
${AREA} .ls-table-row:hover { background: var(--lk-wash) !important; }
${AREA} :is(.ls-table-row, .ls-table-header) .sticky-columns { background: var(--lk-paper) !important; }
${AREA} .ls-table-row:hover .sticky-columns { background: color-mix(in srgb, var(--lk-text) 7%, var(--lk-paper)) !important; }
${AREA} .ls-table :is(.text-muted-foreground, .text-gray-500) { color: var(--lk-quiet) !important; }
${AREA} .ls-table-cell .page-reference > .bracket { display: none; }
/* Logseq hangs them 4 past the end of the name, which cuts what is there: they stand 1 inside it, the room their hairline
   needs (27 November 2026: "its cut off the right edge"). */
${AREA} .table-block-title > .absolute { right: 1px !important; border-radius: var(--lk-corner-round) !important; transition: background-color .14s ease, box-shadow .14s ease; }
${AREA} .table-block-title > .absolute button { background: transparent !important; border-radius: var(--lk-corner-round) !important; }
/* The buttons and their backing fade in and out as one (27 November 2026: "somewhat flashy, not smooth"). */
${AREA} .table-block-title > .absolute button { transition: opacity .14s ease !important; }
${AREA} .table-block-title > .absolute button:hover { background: var(--lk-wash) !important; }
/* They stand over the row's words: on the page's paper with a hairline round them, so the two never run into each other (26
   November 2026: "no background so they blend in with the text"). The backing comes and goes with the buttons, which Logseq shows only
   while the pointer is on the name (27 November 2026: "only appear when mouse is right there like the native behavior"). */
${AREA} .table-block-title > .absolute:has(button.opacity-100, button:focus-visible) { background: var(--lk-paper) !important; box-shadow: 0 0 0 1px var(--lk-line); }
${AREA} .table-block-title > .absolute button:first-child { width: auto !important; padding: 0 6px !important; font-size: var(--lk-small); font-weight: 400; color: var(--lk-quiet); }
${AREA} .table-block-title > .absolute button:first-child svg { display: none; }
${AREA} .table-block-title > .absolute button:first-child::before { content: "Open"; }
${AREA} .ls-view-head .views button[data-view-tab-id] { position: relative; height: auto !important; padding: 3px 8px 6px !important; font-weight: 400 !important; color: var(--lk-quiet) !important; }
${AREA} .ls-view-head .views button[data-view-tab-id]:not(.text-muted-foreground) { color: var(--lk-text) !important; }
${AREA} .ls-view-head .views button[data-view-tab-id]:not(.text-muted-foreground)::after { content: ""; position: absolute; left: 8px; right: 8px; bottom: 0; height: 1px; background: currentColor; }
${AREA} .ls-view-head .views button[data-view-tab-id] > :is(.ls-icon-color-wrap, .text-xs) { display: none !important; }
${AREA} .ls-view-head .views button[title="Add new view"] { width: auto !important; height: auto !important; padding: 3px 8px 6px !important; opacity: 1 !important; color: var(--lk-quiet) !important; font-size: var(--lk-small); font-weight: 400; }
${AREA} .ls-view-head .views button[title="Add new view"] > :is(.ui__icon, svg) { display: none !important; }
${AREA} .ls-view-head .views button[title="Add new view"]::after { content: "+ New view"; }
/* The tools are Logseq's own icons, without words, on one line (the owner, 28 November 2026, choosing from pictures: "B. Icons
   only, one line", in place of the word on each of 16 November): Logseq's own size and gaps, in the plugin's grey, the wash
   under the pointer. Logseq lays a page out as a grid that grows with the longest line in it, so where even the icons do not
   fit beside the views (both sidebars open) the line gives way inside the page instead of widening it. */
${AREA} .ls-view-head .view-actions :is(button.as-ghost, .view-action-type .select-item) { border-radius: var(--lk-corner-round) !important; color: var(--lk-text) !important; opacity: 1 !important; }
${AREA} .ls-view-head .view-actions :is(button.as-ghost, .view-action-type .select-item):hover { background: var(--lk-wash) !important; }
${AREA} .ls-view-head .view-actions :is(.ui__icon, svg) { width: 15px; height: 15px; }
${AREA} .ls-view-head { flex-wrap: wrap !important; row-gap: 2px; }
${AREA} .ls-view-head .views { flex-wrap: wrap; row-gap: 2px; }
${AREA} .ls-view-head .view-actions { flex-wrap: wrap; justify-content: flex-end; margin-left: auto; }`,
  /* The left sidebar quiet (the owner, on "A Leaner Logseq", 26 November 2026): no word over the top rows, a gap between the
     groups instead; the graph’s name alone, its up-down mark under the pointer. Where Logseq drew a picture before a line, the
     line has its mark (look.kind): the top rows (touch.sideNav) and the lines of Favorites and Recent. Logseq's press that
     chooses what the top rows show is kept unseen, and a right-click on a row opens its list at the pointer (the owner, 10 December 2026:
     "remove the show / hide button above Journals. Just have a right click button on the items"; from 28 November 2026 it faded in at the top left under the pointer).
     Recent stands in three groups, Pages, Properties and Tags (the owner, 27 November 2026: "we could split up recents by page,
     property, tag"); inside a group Logseq's own order holds. No word over a group: each line of Favorites and Recent has its
     kind's mark before its name instead, where Logseq drew its picture (the owner, 28 November 2026: "remove the sub headers and
     have page as diamon, property as two circle, one inside the other, and tag as hashtag", then "make property just P"; the marks are look.kind). Above
     them all, Logseq's own heads Favorites and Recent in Logseq's own look (the owner, 28 November 2026: "you can just make
     them the default look"); a press folds one, as in Logseq. */
  left: `
.left-sidebar-inner :is(.sidebar-navigations .item, .recent-item, .favorite-item) :is(.ui__icon, svg, .page-icon) { display: none !important; }
.left-sidebar-inner .sidebar-navigations .item { margin-left: 2px !important; }
.left-sidebar-inner :is(.recent-item, .favorite-item) > a { margin-left: 0 !important; }
.left-sidebar-inner ul:has(> li.recent-item[data-lk-kind]) { display: flex; flex-direction: column; }
.left-sidebar-inner li.recent-item { order: 1; }
.left-sidebar-inner li.recent-item[data-lk-kind="property"] { order: 2; }
.left-sidebar-inner li.recent-item[data-lk-kind="tag"] { order: 3; }
${G.look.kind('.left-sidebar-inner :is(.recent-item, .favorite-item)[data-lk-kind] > a')}
.left-sidebar-inner .sidebar-content-group:not(.favorites, .recent) > .sidebar-content-group-inner > .hd { display: none !important; }
${G.look.kind('.left-sidebar-inner .sidebar-navigations a.item[data-lk-kind]')}
.left-sidebar-inner .sidebar-content-group:has(.sidebar-navigations) > .sidebar-content-group-inner > .hd { display: flex !important; position: relative; height: 0; min-height: 0; padding: 0 !important; margin: 0 !important; overflow: visible; }
.left-sidebar-inner .sidebar-content-group:has(.sidebar-navigations) > .sidebar-content-group-inner > .hd > .a { display: none; }
.left-sidebar-inner .sidebar-content-group:has(.sidebar-navigations) > .sidebar-content-group-inner > .hd > .b { position: absolute; left: 4px; right: auto; top: -8px; opacity: 0; pointer-events: none; }   /* Logseq's press for its list of what to show: kept, unseen; a right-click on a row presses it (touch.sideNav; the owner, 10 December 2026) */
.lk-navline[data-highlighted] { background-color: hsl(var(--muted)); }
.left-sidebar-inner .sidebar-content-group { margin-top: 14px; }
.left-sidebar-inner .sidebar-content-group:is(.favorites, .recent) { margin-top: 24px; }
.left-sidebar-inner .sidebar-content-group:is(.favorites, .recent):not(.has-children) { display: none; }
.left-sidebar-inner .cp__graphs-selector .thumb { display: none !important; }
.left-sidebar-inner .cp__graphs-selector .ls-icon-selector { opacity: 0; }
.left-sidebar-inner .cp__graphs-selector:hover .ls-icon-selector { opacity: 1; }
`,
  /* Logseq's search button at the top left (Cmd-K opens the plugin's Search) and its ? at the bottom right (the corner holds the
     plugin's commands there) go (the owner, on "A Leaner Logseq", 26 November 2026). */
  chrome: `
#head button:has(.ls-icon-search) { display: none !important; }
.cp__sidebar-help-btn { display: none !important; }
`,
};
Object.assign(G.touch, { OPENED, MARKS, MENDS, FILL, HELD_PROPERTIES, CALM });
})();
