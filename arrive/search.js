/* ARRIVING: Search, a section of the right sidebar (the owner, 26 November 2026: "search can be sidebar", its results opening in
   the main view), grown into what Find did (the owner's choices of 26 November 2026 on "What Search gains from Find": all seven
   as Find did them). The first step of a walk: the kind of thing, who it was with, roughly when, then the thread from there.
   - Nothing typed: the kinds in the graph, most held first, each with how many nodes it holds (counting the kinds under it),
     "more" for all of them as an outline; under them the pages opened last.
   - Letters typed: under the line, the choices they light (a kind that "cons" spells, with its count; with a kind taken, a value
     its nodes hold that "mei" begins, Dr. Mei Chen under Provider). Tab takes the lit choice as a piece of the line.
   - Plain words: Logseq's own search answers, the nodes that hold the words first, then the ones that hold them in a value (said
     after the words), then the rest of what Logseq found; the kinds among them are the choices.
   - A kind taken: its nodes, newest first, and above them what they hold to narrow by, each value with how many hold it (Provider,
     Topic …), then the months. A value or a month pressed or taken by Tab becomes a piece; words then narrow further.
     Of many nodes the first 120 are given to the list, with how many wait (a group's waits); the list's next(group) brings 120 more.
   - One line, no ways to switch between: "Consultation with Mei Chen around Aug 2026" typed there is read as a kind, a value
     and a time, each said over what it read; the time shows as a strip of months, and the nodes just outside it follow under
     "Near". Words that name no time and no kind with something else are plain words, and so is a sentence that finds nothing.
     With a kind, letters that read as a time are one only while it holds nodes of that kind or has some near it: "may" with
     Person taken still finds Maya.
     Tab puts the lit choice's name in place of the letters that lit it.
   - A row: the fold arrow, or Right, opens the node in place under its line, brief (the owner, 3 December 2026: a compact
     preview, not the Relations dig): the node itself without its Relations, as a menu's look shows it, at most 320 high and
     scrolled within; a press on the line, or Enter, goes to the node in the main view, Shift to the sidebar; right-click is
     the line's own menu.
   - The words are looked up in the plugin's own index (ground/found.js), built a few seconds after start, not in Logseq's.
     Escape  empties the words, then lets go of the pieces, then of the line     Backspace on an empty line  takes the last piece off
     Cmd-Enter  adds the words as a bullet at the end of today's journal     Option-Enter  makes a page of them
   Two Searches (the owner, 1 December 2026): Cmd-K opens the quick one, a centred popover with words only (no kinds, values, months or
   sentences: Logseq's answer, the nodes that hold the words first, ten rows in one list). Everything above is the full one, in the
   right sidebar, opened by the Search key (Logseq's plugin settings, mod+shift+k at first), which also carries words typed in the quick one over. */
(function () {
const G = window.PluginDoor, S = G.search, R = G.sentence;
const LOOK = 'M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M21 21l-6 -6';   // a magnifier, as Logseq's own line icons are drawn
const FEW = { kind: 3, value: 3, month: 4, op: 8 };   // what a line of choices shows before its "more", as Find did
const QUICK = 10;   // the rows the quick Search (Cmd-K) shows: words only, no kinds, values or months
const STEP = 120;   // the rows of a kind that are read for the list at a time; the rest wait behind the list's own Show more
G.part({
  key: 'search', title: 'Search', about: 'A section of the right sidebar to search your notes: kinds, values and months to narrow by, words or a whole sentence in one line, opening in the main view or in place. A key for it is set in Logseq’s plugin settings.',
  settings: [{ key: 'searchKey', type: 'string', default: 'mod+shift+k', title: 'Search key', description: 'The key that opens Search in the sidebar and closes it again; from the quick Search it takes the words there along. For example mod+shift+k or Cmd-Shift-K (mod is Cmd on a Mac). Empty: none. A change takes effect after the plugin is reloaded.' }],
  start(base) {
    base.style('search', `
.lk-search-pop { position: fixed; left: 50%; top: max(10vh, 60px); transform: translateX(-50%); z-index: var(--lk-z-top); width: min(640px, 76vw); max-height: 78vh; overflow: auto; padding: 14px 18px 18px; border-radius: var(--lk-corner-float); background: var(--lk-glass); -webkit-backdrop-filter: var(--lk-glass-blur); backdrop-filter: var(--lk-glass-blur); color: var(--lk-text); box-shadow: var(--lk-float-shadow), 0 0 0 .5px var(--lk-line); }
.lk-search-pop[data-on="0"], .lk-search-pop.lk-search[data-on="0"] { display: none; }   /* shut: out of sight (the flex rule below must not bring it back) */
.lk-search { padding: 4px 4px 16px 10px; font-size: var(--lk-line-size); line-height: var(--lk-line-lead); }
.lk-search .lk-add { flex-wrap: wrap; align-items: baseline; gap: 4px 8px; }
.lk-search .lk-add > .lk-field { flex: 1 1 8rem; min-width: 8rem; }
.lk-search-piece { flex: none; padding: 0; border: 0; background: none; color: var(--lk-text); font: inherit; cursor: pointer; }
.lk-search-piece:hover, .lk-search-piece:focus-visible { text-decoration: line-through; text-decoration-color: var(--lk-quiet); outline: none; }
.lk-search-piece .lk-prop { margin-right: 4px; }
.lk-search-read { display: flex; flex-wrap: wrap; gap: 4px 14px; padding: 8px 0 0; }
.lk-search-read[hidden], .lk-search-choices[hidden], .lk-search-none[hidden], .lk-search .lk-time[hidden] { display: none; }
.lk-search-read > span { display: inline-flex; flex-direction: column; }
.lk-search-read small { font-size: var(--lk-small); color: var(--lk-quiet); line-height: 1.2; }
.lk-search-choices { display: flex; flex-direction: column; gap: 8px; padding: 10px 0 4px; }
.lk-choice-line { display: flex; flex-direction: column; gap: 2px; }
.lk-choice-name[hidden] { display: none; }
.lk-choice-name { font-size: var(--lk-small); color: var(--lk-quiet); }
.lk-choice-name.lk-prop { font-size: var(--lk-small); }
.lk-choice-vals { display: flex; flex-wrap: wrap; gap: 0 10px; margin-left: -4px; }
.lk-choice-vals.lk-choice-tree { flex-direction: column; }
.lk-choice-tree > * { align-self: flex-start; }
.lk-choice-tree > .lk-choice[hidden] { display: none; }
.lk-choice > .lk-outline-fold { vertical-align: -2px; }   /* the outline's own arrow (G.outline), on the line of a choice's words */
.lk-choice { padding: 1px 4px; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-text); font: inherit; text-align: left; cursor: pointer; }
.lk-choice[data-face="tag"] { font-family: var(--lk-tag-face); font-size: var(--lk-tag-size); }
.lk-choice small { margin-left: 4px; color: var(--lk-quiet); font-family: var(--lk-words-face, inherit); font-size: var(--lk-small); font-variant-numeric: tabular-nums; }
.lk-choice:hover, .lk-choice:focus-visible, .lk-choice.lit { background: var(--lk-lit); outline: none; }
.lk-choice-more { padding: 1px 4px; border: 0; background: none; color: var(--lk-quiet); font: inherit; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.lk-choice-more:hover { color: var(--lk-text); }
.lk-search .lk-list { margin-top: 0; }
.lk-search .lk-row > .lk-open { --lk-open-shift: 0px; }   /* an opened row's words exactly where its line's stood */
.lk-search .lk-rows { margin-left: -12px; }   /* the dots out near the edge of the line and the group's name */
.lk-search-choices + .lk-search-none, .lk-search-choices:not([hidden]) ~ .lk-rel { margin-top: 8px; }
.lk-search .lk-search-none { color: var(--lk-quiet); padding: 8px 0 0; }
.lk-search-pop { animation: lk-pop-in .12s ease-out; }   /* the one recipe of a floating box (look.js): glass, the float corner, the float shadow and its faint ring, the short fade */
@keyframes lk-pop-in { from { opacity: 0; transform: translateX(-50%) translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .lk-search-pop { animation: none; } }
.lk-search-pop.lk-search { display: flex; flex-direction: column; overflow: hidden; padding: 10px 12px 8px; }   /* the line above and the keys below stay; only the list between them scrolls */
.lk-search-pop.lk-search > * { flex: none; }
.lk-search-pop.lk-search > .lk-rel { flex: 0 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.lk-search-pop.lk-search > .lk-add { position: static; background: none; }
.lk-search-pop.lk-search > .lk-add { margin: 0 0 4px; padding: 4px 14px 10px; border-bottom: 1px solid var(--lk-hair); }
.lk-search-pop.lk-search .lk-add > .lk-field { padding: 2px 0; font-size: 1.18em; border: 0; box-shadow: none; background: none; }
.lk-search-pop .lk-rel { padding-top: 6px; }
/* Two edges in the pop-up (the owner, 2 December 2026, the measured review): what is typed starts where the found lines' words
   start, and a group's name, the line saying nothing was found and the keys start where the lines' marks do. The keys stand at
   the box's foot, the room the box keeps (it does not jump while words are typed) above them. */
.lk-search-pop.lk-search > .lk-add { padding-left: 26px; }   /* typed words at 38 from the box's edge, where a found line's words start (measured) */
.lk-search-pop .lk-list-head { padding-left: 8px; }   /* a group's name at 22, where a line's mark starts */
.lk-search-pop .lk-search-none { padding-left: 10px; }   /* at 22 */
.lk-search-pop.lk-search > .lk-search-hint { margin-top: auto !important; padding-left: 10px; }   /* at 22, at the box's foot */
.lk-search-pop .lk-row > .lk-line { min-height: var(--lk-line-h) !important; padding-top: 2px !important; padding-bottom: 2px !important; }   /* 28 high, as a menu's line */
.lk-search .lk-row > .lk-line { border-radius: var(--lk-corner, 6px); }
.lk-search:not(.lk-search-pop) .lk-row > .lk-line .lk-words { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }   /* a found line two lines at most in the sidebar's width: its kind and where it matched stay in sight */
.lk-search .lk-row > .lk-line.lk-cur { background: color-mix(in srgb, var(--lk-text) 6%, transparent); }
.lk-search .lk-cmd-mark { flex: none; margin-right: 6px; color: var(--lk-quiet); font-size: var(--lk-line-size, 15px); line-height: 1; }
.lk-search .lk-cmds { max-height: 420px; overflow-y: auto; margin-top: 4px; }
.lk-search .lk-cmd { display: flex; justify-content: space-between; gap: 16px; padding: 3px 9px 4px; border-radius: var(--lk-corner, 6px); cursor: pointer; }
.lk-search .lk-cmd.lk-cmd-gap { margin-top: 6px; border-top: 1px solid var(--lk-hair); border-radius: 0 0 var(--lk-corner, 6px) var(--lk-corner, 6px); padding-top: 7px; }
.lk-search .lk-cmd.lk-cur { background: color-mix(in srgb, var(--lk-text) 6%, transparent); }
.lk-search .lk-cmd .lk-key { color: var(--lk-off); font-size: var(--lk-small); white-space: nowrap; }
.lk-search-pop .lk-row > .lk-line { padding-top: 4px; padding-bottom: 4px; }
.lk-search.lk-busy .lk-rel { opacity: .55; transition: opacity .12s .15s; }
.lk-search .lk-rel[data-lk-brief] .lk-open { max-height: 320px; overflow-y: auto; overscroll-behavior: contain; }   /* a found node opened in place stays a preview: the list goes on under it */
.lk-search .lk-search-make { color: var(--lk-quiet); }
.lk-search .lk-search-hint { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 8px; padding: 8px 8px 0; border-top: 1px solid var(--lk-hair); color: var(--lk-off); font-weight: 400; font-size: var(--lk-small); letter-spacing: .01em; }
.lk-search .lk-search-hint .lk-key, .lk-search .lk-search-make .lk-key { margin-right: 3px; color: color-mix(in srgb, var(--lk-text) 46%, transparent); font-size: var(--lk-small); font-weight: 400; letter-spacing: 0; }   /* a hint, very quiet (the owner, 2 December 2026): what it does at 56% (4.6:1), its key a mark at 46% (3.3:1, as an icon needs) */
/* What a node is, in the mark before its words (look.js, data-lk-kind): a page the diamond, a tag the #, a property the P; a line keeps its bullet. */
.lk-search .lk-bul[data-lk-kind]::before { width: var(--lk-mark-box); height: var(--lk-mark-box); border-radius: 0; background: var(--lk-off); opacity: 1; box-shadow: none; -webkit-mask: var(--lk-kind) center / 100% 100% no-repeat; mask: var(--lk-kind) center / 100% 100% no-repeat; }`);
    // The key set in the plugin's settings (mod+shift+k at first), through Logseq's own keys, so the key sheet and the list of commands show it.
    // Written with + or with - between its keys ("mod+shift+k", "Cmd-Shift-K": the owner's Mac held "mod-shift-k", 11 December
    // 2026, and the key was never set: Logseq's own Cmd-Shift-K ran in its place)
    const asked = String(G.setting('searchKey') || '').trim().toLowerCase().replace(/\s+/g, '').replace(/(?<=[a-z0-9])-(?=[a-z0-9])/g, '+').replace(/\b(cmd|command|ctrl|control|meta)\b/g, 'mod').replace(/\b(option|opt)\b/g, 'alt');
    const mac = /Mac/i.test(G.host().defaultView.navigator.platform || '');
    const told = text => `<span class="lk-key">${text}</span>`;   // a key told as the plugin tells one: faint, small, no box (look.js)
    const caps = combo => combo.split('+').map(part => mac ? ({ mod: '⌘', shift: '⇧', alt: '⌥' }[part] || part.toUpperCase()) : ({ mod: 'Ctrl', shift: 'Shift', alt: 'Alt' }[part] || (part.length === 1 ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1))));
    const hint = asked ? told(caps(asked).join(mac ? '' : '+')) : '';
    const journalKey = mac ? '⌘' : '⌃', pageKey = '⌥';   // the keys as the Mac draws them, everywhere (the owner, 2 December 2026)
    const boxes = new Set();   // every drawn Search (the sidebar's section; one at a time in practice)
    const plain = async nodes => { const names = await G.read.names(nodes.flatMap(node => G.words.named(node.words))); return nodes.map(node => ({ ...node, plain: G.words.plain(node.words, names) })); };
    // A kind's nodes with what each holds, read once a kind is taken and kept until the graph changes.
    const kept = new Map();
    const kindNodes = async tag => {
      if (!kept.has(tag.id)) kept.set(tag.id, (async () => {
        const [tags, props] = await Promise.all([G.read.tags(), G.read.properties()]), nodes = await plain(await G.read.tagged([...G.tags.under(tag.id, tags)])), held = await G.read.held(nodes.map(node => node.id));
        // Days are left to the months, as Find left them; a tick narrows nothing worth a line.
        const dated = new Set([...props.values()].filter(prop => /^(date|datetime|checkbox)$/.test(prop.type)).map(prop => prop.title));
        return nodes.map(node => { const h = Object.fromEntries(Object.entries(held.get(node.id) || {}).filter(([name]) => !dated.has(name))); return { ...node, held: h, values: Object.values(h).flat() }; }).sort((a, b) => (b.day || 0) - (a.day || 0) || a.plain.localeCompare(b.plain));
      })().catch(error => { kept.delete(tag.id); throw error; }));
      return kept.get(tag.id);
    };
    const kindCounts = async () => { const [tags, pairs] = await Promise.all([G.read.tags(), G.read.tagPairs()]); return { tags, counts: G.tags.counts(tags, pairs) }; };
    const byNorm = (list, key) => new Map(list.map(one => [R.norm(key(one)), one]));
    // Words are found in a node's words as a person reads them (plain); a row shows them as Logseq keeps them.
    const asRead = nodes => nodes.map(node => ({ ...node, shown: node.words, words: node.plain })), asKept = nodes => nodes.map(node => ({ ...node, words: node.shown }));
    const shown = (nodes, words) => asKept(S.narrow(asRead(nodes), words));
    const draw = (holder, mode = 'full') => {
      const quick = mode === 'quick';   // Cmd-K: words only, a short flat list; the sidebar's Search does the rest
      const doc = holder.ownerDocument, win = doc.defaultView;
      holder.classList.add('lk-search');
      G.inside.start();   // the words inside the graph's files, read in the background the first time (ground/inside.js)
      holder.innerHTML = '<div class="lk-add"><span class="lk-search-pieces" style="display:contents"></span><input class="lk-field" type="text" placeholder="" spellcheck="false" autocomplete="off" aria-label="Search"></div><div class="lk-search-read" hidden></div><div class="lk-time" hidden></div><div class="lk-search-choices" hidden></div><div class="lk-search-none" hidden>Nothing holds these words</div><div class="lk-rel" data-lk-brief="1"></div>' + (quick ? `<div class="lk-search-hint"><span>${told('␣')} commands</span><span>${told('⇧↩')} in sidebar</span><span>${told(journalKey + '↩')} to journal</span><span>${told(pageKey + '↩')} new page</span>${hint ? `<span>${hint} full search</span>` : ''}</div>` : '');
      const field = holder.querySelector('.lk-field'), piecesEl = holder.querySelector('.lk-search-pieces'), readEl = holder.querySelector('.lk-search-read'),
        timeEl = holder.querySelector('.lk-time'), choicesEl = holder.querySelector('.lk-search-choices'), noneEl = holder.querySelector('.lk-search-none'), rel = holder.querySelector('.lk-rel');
      const box = { quick, at: 0, busy: 0, holder, field, sentence: false, picks: [], text: '', more: new Set(), lit: null, choices: [], timer: 0, turn: 0, asked: '', upTo: new Map() };
      boxes.add(box);
      // Keys typed in the quick Search stay in it: Logseq's own keys (a bullet being written, Up, Down, Enter) would otherwise act on the bullet under it.
      const keep = event => event.stopPropagation();
      if (quick) holder.addEventListener('keydown', keep);
      const tagOf = () => box.picks.find(pick => pick.kind === 'tag')?.tag || null;
      // The lines of choices, each { key, name, face, items: [{ label, count, take, depth }] }; the lit one is the first that the letters begin.
      let paint = [];   // what an answer draws above its rows, drawn only when no later letter has overtaken it
      const drawChoices = (lines, trail) => paint.push(() => drawChoicesNow(lines, trail));
      const drawChoicesNow = (lines, trail) => {
        box.choices = lines; box.lit = null;
        const want = trail.join(' ');
        if (want) for (const line of lines) { const item = line.items.find(one => R.norm(one.label).split(/[\s.]+/).some((part, i, all) => all.slice(i).join(' ').startsWith(want)) || R.norm(one.label).includes(want)); if (item) { box.lit = item; break; } }
        choicesEl.hidden = !lines.length;
        choicesEl.replaceChildren(...lines.map(line => {
          const el = doc.createElement('div'); el.className = 'lk-choice-line';
          const name = doc.createElement('div'); name.className = 'lk-choice-name' + (line.face === 'prop' ? ' lk-prop' : ''); name.textContent = line.name; name.hidden = line.kind === 'kind';   // the kinds say what they are
          const all = box.more.has(line.key), few = FEW[line.kind] || 3, lit = box.lit && line.items.includes(box.lit);
          let items = all ? line.items : line.items.slice(0, few);
          if (!all && lit && !items.includes(box.lit)) items = [...items.slice(0, few - 1), box.lit];   // the lit one always shows
          const vals = doc.createElement('div'); vals.className = 'lk-choice-vals' + (all && line.tree ? ' lk-choice-tree' : '');
          for (const item of items) {
            const b = doc.createElement('button'); b.type = 'button'; b.className = 'lk-choice' + (item === box.lit ? ' lit' : ''); b.dataset.face = line.face === 'tag' ? 'tag' : '';
            if (all && line.tree) { b.classList.add('lk-outline-line'); b.style.paddingLeft = `${(item.depth || 0) * G.outline.STEP}px`; b.style.setProperty('--lk-d', item.depth || 0); b.insertAdjacentHTML('beforeend', G.outline.ARROW + G.outline.BULLET); }   // the one outline of tags: a level steps in as in Ontology and a menu of tags, with its bullet and hairlines (F81)
            b.append(item.label); if (item.count != null) { const n = doc.createElement('small'); n.textContent = item.count; b.append(n); }
            b.lkTake = item.take; vals.append(b);
          }
          if (line.items.length > few) { const more = doc.createElement('button'); more.type = 'button'; more.className = 'lk-choice-more'; more.textContent = all ? 'fewer' : 'more'; more.lkMore = line.key; vals.append(more); }
          if (all && line.tree) { vals.lkNames = items; foldUp(vals); }
          el.append(name, vals); return el;
        }));
      };
      // All the kinds are an outline, folded as every list of tags is (G.outline, G.folds); what is folded stays folded.
      const foldUp = vals => G.outline.fold([...vals.querySelectorAll('.lk-choice')], vals.lkNames.map(item => ({ depth: item.depth, name: item.label })));
      const fold = (button, on = !button.classList.contains('lk-shut')) => {
        const vals = button.closest('.lk-choice-tree');
        if (!vals || !button.classList.contains('lk-kids')) return false;
        G.folds.set(vals.lkNames[[...vals.querySelectorAll('.lk-choice')].indexOf(button)].label, on); foldUp(vals); return true;
      };
      const drawPieces = () => {
        piecesEl.replaceChildren(...box.picks.map((pick, i) => {
          const b = doc.createElement('button'); b.type = 'button'; b.className = 'lk-search-piece'; b.title = 'Take it off'; b.dataset.i = i;
          if (pick.kind === 'tag') { const t = doc.createElement('span'); t.className = 'lk-tag'; t.textContent = pick.tag.title; b.append(t); }
          else if (pick.kind === 'value') { const p = doc.createElement('span'); p.className = 'lk-prop'; p.textContent = pick.prop; b.append(p, pick.label); }
          else b.append(pick.label);
          return b;
        }));
        field.placeholder = quick ? 'Search' : tagOf() ? 'Words, a value, a month' : box.picks.length ? 'Words' : '';   // the section's head says Search, as Logseq's own heads say what a section is: the empty line does not say it again
      };
      // What a sentence read, said over what it read (kind, the property's name, page, when).
      const drawRead = picks => paint.push(() => drawReadNow(picks));
      const drawReadNow = picks => {
        readEl.hidden = !picks.length;
        readEl.replaceChildren(...picks.map(pick => {
          const el = doc.createElement('span'), note = doc.createElement('small'), what = doc.createElement('span');
          note.textContent = pick.kind === 'tag' ? 'kind' : pick.kind === 'value' ? pick.prop : pick.kind === 'page' ? 'page' : 'when';
          if (pick.kind === 'tag') { what.className = 'lk-tag'; what.textContent = pick.tag.title; } else what.textContent = pick.kind === 'page' ? pick.title : pick.label;
          el.append(note, what); return el;
        }));
      };
      const take = item => { item.take(); };
      // Taking a choice: as a piece, or in a sentence in place of the letters that lit it.
      const takeAs = (pick, label) => () => {
        if (box.sentence) {
          const words = field.value.replace(/\s+$/, ''), trail = R.read(words, box.names || {}).trail, cut = trail.length ? words.toLowerCase().lastIndexOf(trail[0]) : -1;
          field.value = (cut >= 0 ? words.slice(0, cut) : words + (words ? ' ' : '')) + label + ' ';
        } else {
          box.picks = box.picks.filter(one => !(one.kind === pick.kind && (pick.kind !== 'value' || one.prop === pick.prop)));
          box.picks.push(pick); if (pick.kind === 'tag') box.picks.sort((a, b) => (b.kind === 'tag') - (a.kind === 'tag'));
          field.value = '';
        }
        box.text = field.value; box.more.clear(); box.rolls = true; again(); field.focus();
      };
      const kindLine = (key, list, counts, tree) => ({ key, kind: 'kind', name: 'Kind', face: 'tag', tree, items: list.map(one => ({ label: one.tag.title, count: counts.get(one.tag.id) ?? one.count, depth: one.depth, take: takeAs({ kind: 'tag', tag: one.tag }, one.tag.title) })) });
      /* type: and kind: (the owner, 10 December 2026: "when I type `type:` or `kind:` the file formats appear and I can type to
         select one"): while one is being typed, the types or kinds of the graph's files stand as choices, most held first, those
         the letters begin; the first is lit, and Tab or Enter (or a press) puts it in the line. The quick Search offers them too,
         though it shows no kinds or values: they were asked for by typing. */
      const takeOp = (op, word) => () => {
        const now = S.fileOp(field.value) || op, text = field.value.slice(0, now.at) + `${now.key}:${word} `;
        field.value = text; box.text = text; box.more.clear(); box.rolls = true; again(); field.focus(); field.setSelectionRange(text.length, text.length);
      };
      const opLine = async op => {
        const items = S.fileChoices(op.key, op.typed, await G.read.allFiles()).map(one => ({ label: one.label, count: one.count, take: takeOp(op, one.word) }));
        return items.length ? [{ key: 'op', kind: 'op', name: op.key === 'type' ? 'Type' : 'Kind', face: '', items }] : [];
      };
      const opNow = () => !tagOf() && !box.picks.length ? S.fileOp(box.text) : null;
      const valueLines = (nodes, taken) => {
        const { props, months } = S.choices(nodes), lines = [];
        for (const one of props) if (!taken.some(pick => pick.kind === 'value' && pick.prop === one.prop)) lines.push({ key: `v:${one.prop}`, kind: 'value', name: one.prop, face: 'prop', items: one.values.map(value => ({ label: value.label, count: value.count, take: takeAs({ kind: 'value', prop: one.prop, label: value.label }, value.label) })) });
        if (months.length > 1 && !taken.some(pick => pick.kind === 'month' || pick.kind === 'when')) lines.push({ key: 'when', kind: 'month', name: 'When', items: months.map(month => ({ label: month.label, count: month.count, take: takeAs({ kind: 'month', key: month.key, label: month.label }, month.label) })) });
        return lines;
      };
      const groupsOf = (rows, near = []) => {
        if (!quick && !tagOf() && !box.sentence && rows.length && rows[0].score != null) {   // plain words: one ranked list; what Logseq found loosely is left out (the owner, 2 December 2026: no "Less likely")
          const likely = rows.filter(row => row.score >= S.LIKELY);
          return likely.length ? [{ key: 'search:found', kind: 'group', name: '', tag: '', rows: likely, waits: rows.waits || 0 }] : [];
        }
        if (quick || tagOf() || box.sentence) return [...(rows.length ? [{ key: 'search:found', kind: 'group', name: '', tag: '', rows, waits: rows.waits || 0 }] : []), ...(near.length ? [{ key: 'search:near', kind: 'group', name: 'Near', tag: '', rows: near, waits: near.waits || 0 }] : [])];
        const groups = new Map();
        for (const row of rows) { const name = row.tag || (row.isPage ? 'Pages' : 'Lines'); if (!groups.has(name)) groups.set(name, []); groups.get(name).push(row); }
        const order = name => name === 'Lines' ? 2 : name === 'Pages' ? 1 : 0;
        return [...groups].sort((a, b) => order(a[0]) - order(b[0])).map(([name, list]) => ({ key: `search:${name}`, kind: 'group', name, tag: '', rows: list }));
      };
      // A line found in a note says where it sits, so two lines of the same words are told apart; a journal is the day at the end.
      // Of many rows the first are read (STEP of them, and STEP more at each Show more past them); how many wait is said with them.
      const placed = async (rows, tagShown, key = '') => {
        const some = rows.slice(0, box.upTo.get(key) || STEP), sits = await G.read.where(some.filter(node => !node.isPage).map(node => node.id));
        // a file found by the words inside it says those words in the place of where it sits: the sidebar's two lines hold one or the other
        const out = some.map(node => ({ ...node, tagShown, dayShown: node.day, where: node.isPage || (!quick && node.where === 'inside') ? [] : (sits.get(node.id) || []).filter(step => !step.day).slice(0, 2) }));
        out.waits = rows.length - some.length;
        return out;
      };
      // Plain words, no kind: Logseq's own search; what holds the words first, then what holds them in a value, said after its words.
      const searched = async typed => {
        // type: and kind: ask for files only: Logseq's search is asked the other words, and not at all where every side asks for files
        const words = typed.split(/\s+/).filter(word => !S.isOp(word)).join(' ').trim(), onlyFiles = S.ask(typed).groups.every(group => group.must.some(S.isOp));
        const nodes = onlyFiles || !words ? [] : await plain(await G.read.search(words, 80)), values = await G.read.values(nodes.map(node => node.id));
        const all = nodes.map(node => ({ ...node, values: values.get(node.id) || [], shown: node.words, words: node.plain }));
        // One ranked list (core/search.js ranked; the owner, 2 December 2026): a page named so first, then a name that starts so, a
        // whole word, a value that holds it (said after the words), a line's words; what scores under S.LIKELY is less likely.
        // A node another points at through a property is found through it (the owner, 2 December 2026: "does this pick up nodes and
        // property values?"): the bills Charged by Bright Utilities come with Bright Utilities, the name said after their words.
        const named = S.ranked(all, words).filter(node => node.score >= 80).slice(0, 5), seen = new Set(all.map(node => node.id)), through = [];
        const holders = named.length ? [...new Set((await G.read.holdersOfMany(named.map(node => node.id))).map(([holder]) => holder))].filter(id => !seen.has(id)).slice(0, 40) : [];
        if (holders.length) {
          const found = await plain([...(await G.read.describe(holders)).values()]), held = await G.read.values(found.map(one => one.id));
          for (const one of found) through.push({ ...one, values: held.get(one.id) || [], shown: one.words, words: one.plain });
        }
        /* Files asked for by their kind or type (the owner, 10 December 2026: "search for files in search, as simple as `pdf` or
           kind and type, use both"): "pdf", "documents", "pictures", "docx", with other words narrowing by the file's name, each
           side of an OR by itself. They come after a page named so and before lines. Every file found, by its name too, says
           what it is: its drawing in place of the bullet and its type after its name. */
        /* A file is found by the words written in it too (the owner, 10 December 2026: "Searching withing files would be good"):
           its words are read once, in the background (ground/inside.js), and a file whose words hold every word asked comes
           after the lines that hold them in their own words, the words around them said after its name. */
        const files = await G.read.allFiles(), types = new Set(files.map(file => file.type)), fileOf = new Map(files.map(file => [file.id, file])), asked = new Set(), within = new Map();
        const has = (file, word) => file.title.toLowerCase().includes(word) || G.inside.of(file).includes(word), inWords = (file, words) => words.some(word => G.inside.of(file).includes(word));
        for (const group of S.ask(typed).groups) {
          const want = group.must.length ? S.fileAsk(group.must, types) : null;
          if (want) {
            for (const file of files) if (asked.size < 60 && S.fileFits(want, file, word => G.inside.of(file).includes(word)) && !group.not.some(word => has(file, word))) {
              asked.add(file.id);
              if (inWords(file, want.rest)) within.set(file.id, G.inside.near(file, want.rest));
            }
          } else if (group.must.length) for (const file of files) if (within.size < 60 && !within.has(file.id) && group.must.every(word => has(file, word)) && inWords(file, group.must) && !group.not.some(word => has(file, word))) within.set(file.id, G.inside.near(file, group.must));
        }
        const fresh = [...new Set([...asked, ...within.keys()])].filter(id => !seen.has(id) && !through.some(one => one.id === id)), more = fresh.length ? await plain([...(await G.read.describe(fresh)).values()]) : [];
        const filed = node => fileOf.has(node.id) ? { ...node, file: S.fileKind(fileOf.get(node.id).type), tell: fileOf.get(node.id).type, asFile: asked.has(node.id), inside: within.get(node.id) || '' } : node;
        return S.ranked([...all, ...through, ...more.map(one => ({ ...one, values: [], shown: one.words, words: one.plain }))].map(filed), words).map(({ asFile, inside, ...node }) => ({ ...node, words: node.shown }));
      };
      const readPieces = async () => {
        const text = box.text.trim(), tag = tagOf(), rest = box.picks.filter(pick => pick.kind !== 'tag'), want = S.tokens(text);
        drawRead([]); paint.push(() => { timeEl.hidden = true; });
        if (tag) {
          const base = (await kindNodes(tag)).filter(node => S.holds(node, rest));
          // Letters that read as a time are one only while it holds nodes of the kind: "may" with Person taken still finds Maya.
          const said = R.read(text, {}), got = S.taken(asRead(base), text, said), time = got.time;
          drawChoices(valueLines(base, rest.concat(time ? [time] : [])), time ? said.trail : want);
          if (time) drawRead([time]);
          return { rows: await placed(asKept(got.rows), false, 'search:found'), near: await placed(asKept(got.near), false, 'search:near') };
        }
        const op = opNow(), opLines = op ? await opLine(op) : [];
        if (quick) {   // the quick Search: Logseq's own answer, the nodes that hold the words in their own words, best first, a few
          drawChoices(opLines, op ? [op.typed || opLines[0]?.items[0]?.label || ''] : []);
          if (!text) return { rows: await placed((await G.read.recent(8)).filter(Boolean), true), recent: true };
          // ranked as the sidebar's Search is, values and the nodes that point at a node named so among them (the owner, 2 December 2026)
          return { rows: await placed((await searched(text)).filter(node => node.score >= S.LIKELY).slice(0, QUICK), true) };
        }
        const { tags, counts } = await kindCounts();
        if (!text) {
          const top = [...tags.values()].filter(one => counts.get(one.id)).sort((a, b) => counts.get(b.id) - counts.get(a.id) || a.title.localeCompare(b.title));
          const all = box.more.has('kinds') ? G.tags.tree(tags).filter(one => counts.get(one.tag.id)).map(one => ({ tag: one.tag, depth: one.depth })) : top.map(tag => ({ tag }));
          drawChoices(top.length ? [kindLine('kinds', all, counts, true)] : [], []);
          const recent = (await G.read.recent(8)).filter(Boolean);
          return { rows: await placed(recent, true), recent: true };
        }
        if (op) { drawChoices(opLines, [op.typed || opLines[0]?.items[0]?.label || '']); return { rows: await placed(await searched(text), true) }; }
        const found = await searched(text), spelled = S.kinds(tags, text), among = S.kindsAmong(found.filter(node => node.score >= S.LIKELY)), titled = new Map([...tags.values()].map(one => [one.title, one]));
        const kinds = [...spelled.map(one => ({ tag: one })), ...among.filter(one => titled.has(one.title) && !spelled.some(s => s.title === one.title)).map(one => ({ tag: titled.get(one.title), count: one.count }))];
        drawChoices(kinds.length ? [kindLine('kinds', kinds, new Map(spelled.map(one => [one.id, counts.get(one.id) || 0])), false)] : [], want);
        return { rows: await placed(found, true) };   // one list: each line says its kind after its words
      };
      const readSentence = async () => {
        const text = box.text, [{ tags, counts }, pages] = await Promise.all([kindCounts(), G.read.pageNames()]);
        const kinds = byNorm([...tags.values()], one => one.title);
        const names = { kinds, pages: byNorm(pages.filter(page => !kinds.has(R.norm(page.title))), page => page.title), values: null };
        let read = R.read(text, names);
        const tag = read.picks.find(pick => pick.kind === 'tag')?.tag;
        let base = null;
        if (tag) {
          base = await kindNodes(tag);
          names.values = new Map();
          for (const node of base) for (const [prop, words] of Object.entries(node.held)) for (const label of words) if (!names.values.has(R.norm(label))) names.values.set(R.norm(label), { prop, label });
          read = R.read(text, names);
        }
        box.names = names;
        const values = read.picks.filter(pick => pick.kind === 'value'), page = read.picks.find(pick => pick.kind === 'page');
        let picks = read.picks, time = picks.find(pick => pick.kind === 'when'), words = read.words.join(' ');
        let nodes;
        if (base) {
          nodes = base.filter(node => S.holds(node, values));
          if (page) { const name = R.norm(page.title); nodes = nodes.filter(node => R.norm(node.plain).includes(name) || node.values.some(value => R.norm(value) === name)); }
          // As with a kind taken: a time that holds none of the kind's nodes was no time, and its letters narrow as words.
          if (time && !S.within(shown(nodes, words), time)) { words = `${words} ${text.slice(time.at, time.end)}`.trim(); picks = picks.filter(pick => pick !== time); time = null; }
          drawChoices(valueLines(nodes, values.concat(time ? [time] : [])), read.trail);
        } else if (page) {
          const pagesById = pages.find(one => one.uuid === page.uuid), at = pagesById ? await G.read.pointingAt(pagesById.id) : { links: [], mentions: [] };
          const found = [...at.links.map(link => link.node), ...at.mentions], held = await G.read.held(found.map(node => node.id));
          nodes = (await plain([...new Map(found.map(node => [node.uuid, node])).values()])).map(node => { const h = held.get(node.id) || {}; return { ...node, held: h, values: Object.values(h).flat() }; }).sort((a, b) => (b.day || 0) - (a.day || 0));
          drawChoices([kindLine('kinds', S.kindsAmong(nodes).filter(one => kinds.has(R.norm(one.title))).map(one => ({ tag: kinds.get(R.norm(one.title)), count: one.count })), new Map(), false)].filter(line => line.items.length), read.trail);
        } else if (words) {
          nodes = await searched(words);
          drawChoices([], []);
        } else {
          const spelled = read.trail.length ? S.kinds(tags, read.trail.join(' ')) : [];
          drawChoices(spelled.length ? [kindLine('kinds', spelled.map(one => ({ tag: one })), counts, false)] : [], read.trail);
          nodes = [];
        }
        drawRead(picks); box.want = S.tokens(words);
        if (base || page) nodes = shown(nodes, words);
        let near = [];
        if (time) ({ rows: nodes, near } = S.within(nodes, time) || { rows: [], near: [] });
        const dots = [...nodes, ...near].filter(node => node.day).map(node => ({ day: node.day, title: node.plain || '', uuid: node.uuid }));
        paint.push(() => { timeEl.hidden = !time || !dots.length; });
        if (time && dots.length) paint.push(() => G.timeline.strip(timeEl, dots, G.days.number(new Date()), dot => { const line = holder.querySelector(`.lk-row[data-uuid="${dot.uuid}"] > .lk-line`); if (line) { line.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); line.focus({ preventScroll: true }); } }));
        return { rows: await placed(nodes, !tag, 'search:found'), near: await placed(near, !tag, 'search:near') };
      };
      // One line, no ways to switch between (the owner, 26 November 2026: "one unified search like the original find"): words that
      // name a time together with something else, or a kind with something else, are read as a sentence; the rest as plain words.
      const asSentence = async () => {
        if (quick || box.picks.length || !box.text.trim() || S.ask(box.text).bool || S.tokens(box.text).some(S.isOp)) return false;   // type: and kind: are read as written too   // OR, NOT, a minus or quotes: plain words, read as written
        const [{ tags }, pages] = await Promise.all([kindCounts(), G.read.pageNames()]);
        const kinds = byNorm([...tags.values()], one => one.title);
        return R.sentenceLike(R.read(box.text, { kinds, pages: byNorm(pages.filter(page => !kinds.has(R.norm(page.title))), page => page.title), values: null }));
      };
      const read = async () => { holder.classList.add('lk-busy'); box.busy++; try { return await readNow(); } finally { if (!--box.busy) holder.classList.remove('lk-busy'); } };
      const readNow = async () => {
        const turn = ++box.turn, mine = paint = [];
        const asked = JSON.stringify([box.text.trim(), box.picks.map(pick => [pick.kind, pick.tag?.id, pick.prop, pick.label, pick.key])]);
        if (asked !== box.asked) { box.asked = asked; box.upTo.clear(); }   // other words or pieces: the first rows again
        drawPieces();
        const sentence = await asSentence();
        if (turn !== box.turn) return [];
        box.sentence = sentence;
        let got = sentence ? await readSentence() : await readPieces();
        if (sentence && !got.rows.length && !got.near?.length && turn === box.turn) { mine.length = 0; box.sentence = false; got = await readPieces(); }   // a sentence that finds nothing is plain words
        if (turn !== box.turn) return [];   // a later letter has overtaken this answer: the list drops it too
        const over = box.rolls ? [readEl, timeEl, choicesEl].map(el => [el, el.offsetHeight]) : [];
        box.rolls = false;
        for (const job of mine) job();
        for (const [el, was] of over) G.node.resize(el, was);
        noneEl.hidden = !!(got.rows.length || got.near?.length) || got.recent || !(box.text.trim() || box.picks.length);
        if (got.recent) return got.rows.length ? [{ key: 'search:recent', kind: 'group', name: 'Recently opened', tag: '', rows: got.rows }] : [];
        return groupsOf(got.rows, got.near || []);
      };
      // Where a result's day stands, chosen from a result's right-click and kept on this Mac.
      const at = G.touch.kept('lk.search-date-at', 'end');   // through the one keeper (ground/touch.js)
      const dayStart = () => at.get() === 'start';
      const more = () => [{ gap: true }, ...G.listview.dayPlaces(dayStart(), start => { at.set(start ? 'start' : 'end'); for (const one of boxes) if (one.holder.isConnected) one.again(); })];
      if (!quick) G.node.arrive(holder, rel);   // what is under Search does not jump when its choices and lines come in (the quick one's lines come at once)
      const list = G.node.listing(rel, read, { few: 8, dayStart, more, next: group => { box.upTo.set(group.key, (box.upTo.get(group.key) || STEP) + STEP); again(); }, press: (row, event) => { G.touch.open(row.dataset.uuid, event.shiftKey); if (quick) pop.close({ opened: true }); return true; },
        key: (row, event) => { if (event.key !== 'Enter') return false; G.touch.open(row.dataset.uuid, event.shiftKey); if (quick) pop.close({ opened: true }); return true; } });
      // Every typed word found in a row is marked, by the list's own marker (G.node.hit), in the one look of every list.
      const mark = () => { const want = box.sentence ? box.want || [] : S.wanted(box.text); for (const words of rel.querySelectorAll('.lk-line > .lk-words')) G.node.hit(words, want); };
      rel.addEventListener('lk-drawn', mark);
      // The row Enter opens, marked: the first, or the one the arrows (quick Search) or the pointer moved to.
      const rows = () => [...rel.querySelectorAll('.lk-row > .lk-line')].filter(line => !line.parentElement.parentElement.closest('.lk-row'));
      const current = () => { const all = rows(); box.at = Math.max(0, Math.min(box.at, all.length - 1)); all.forEach((line, i) => line.classList.toggle('lk-cur', i === box.at)); all[box.at]?.scrollIntoView({ block: 'nearest' }); };
      rel.addEventListener('lk-drawn', current);
      const onHover = event => { const line = event.target.closest('.lk-row > .lk-line'), at = line ? rows().indexOf(line) : -1; if (at >= 0 && at !== box.at) { box.at = at; current(); } };
      if (quick) rel.addEventListener('mouseover', onHover);
      const again = () => list.again();
      box.take = tag => { box.picks = tag ? [{ kind: 'tag', tag }] : []; box.text = ''; field.value = ''; box.more.clear(); again(); field.focus(); };
      box.again = () => { kept.clear(); again(); };
      box.put = text => { field.value = text; box.text = text; again(); field.focus(); field.setSelectionRange(text.length, text.length); };   // words carried over from the quick Search
      const onInput = () => { box.text = field.value; box.at = 0; win.clearTimeout(box.timer); box.timer = win.setTimeout(again, tagOf() ? 0 : quick ? 60 : 140); };
      const make = async () => {
        const name = field.value.trim(); if (!name || tagOf()) return;
        try { G.touch.open(await G.write.newPage(name)); if (quick) pop.close({ opened: true }); } catch (error) { G.write.refused(`“${name}” could not be made`, error, 'Try again, or choose another name.'); }
      };
      // Words put at the end of today's journal as a bullet (Cmd-Enter); the quick Search lets go, the full one empties its line.
      const note = async () => {
        const words = field.value.trim(); if (!words) return;
        try {
          await G.write.addToday(words); G.say('Added to today’s journal', 'success');
          field.value = ''; box.text = '';
          if (quick) pop.close({ restore: true }); else again();
        } catch (error) { G.write.refused('That could not be added to today’s journal', error, 'Try again.'); }
      };
      const onKey = event => {
        const first = () => rows()[box.at] || rel.querySelector('.lk-row > .lk-line');
        if (event.key === 'Tab' && !event.shiftKey) {
          if (box.lit) { event.preventDefault(); take(box.lit); }
          else { const choice = choicesEl.querySelector('.lk-choice'); if (choice) { event.preventDefault(); choice.focus(); } }
          return;
        }
        if (quick && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) { event.preventDefault(); box.at += event.key === 'ArrowDown' ? 1 : -1; if (box.at < 0) box.at = rows().length - 1; else if (box.at >= rows().length) box.at = 0; current(); return; }
        if (event.key === 'ArrowDown') { const line = first(); if (line) { event.preventDefault(); line.focus(); } return; }
        if (event.key === 'Enter' && event.altKey) { event.preventDefault(); make(); return; }   // a new page of the words
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) { event.preventDefault(); note(); return; }   // a bullet of the words in today's journal
        if (event.key === 'Enter' && !event.shiftKey && box.lit && box.choices.some(line => line.kind === 'op') && S.fileOp(field.value)) { event.preventDefault(); take(box.lit); return; }   // type:p and Enter: type:pdf
        if (event.key === 'Enter') { const row = first()?.parentElement; if (row) { event.preventDefault(); G.touch.open(row.dataset.uuid, event.shiftKey); if (quick) pop.close({ opened: true }); } return; }
        if (event.key === 'Backspace' && !field.value && box.picks.length) { event.preventDefault(); box.picks.pop(); box.more.clear(); box.rolls = true; again(); return; }
        if (event.key === 'Escape') {
          event.preventDefault(); event.stopPropagation();
          if (field.value) { field.value = ''; box.text = ''; again(); } else if (box.picks.length) { box.picks = []; box.more.clear(); again(); } else if (quick) pop.close({ restore: true }); else field.blur();
        }
      };
      // The choices: a press takes one; Left and Right walk a line, Up and Down go between lines; Escape goes back to the words.
      const onChoice = event => {
        const choice = event.target.closest('.lk-choice'), more = event.target.closest('.lk-choice-more');
        if (event.type === 'click') {
          if (choice) { if (event.target.closest('.lk-outline-fold') && fold(choice)) return; choice.lkTake(); return; }
          if (more) { if (box.more.has(more.lkMore)) box.more.delete(more.lkMore); else box.more.add(more.lkMore); again(); }
          return;
        }
        if (!choice) return;
        if ((event.metaKey || event.ctrlKey) && (event.key === 'ArrowUp' || event.key === 'ArrowDown') && fold(choice, event.key === 'ArrowUp')) { event.preventDefault(); event.stopPropagation(); return; }   // Logseq's own keys for folding
        const all = [...choicesEl.querySelectorAll('.lk-choice')].filter(one => !one.hidden), at = all.indexOf(choice), lines = [...choicesEl.querySelectorAll('.lk-choice-line')], line = choice.closest('.lk-choice-line'), li = lines.indexOf(line);
        let to = null;
        if (event.key === 'ArrowRight') to = all[at + 1];
        else if (event.key === 'ArrowLeft') to = all[at - 1];
        else if (event.key === 'ArrowDown') to = lines[li + 1]?.querySelector('.lk-choice') || (rel.querySelector('.lk-row > .lk-line'));
        else if (event.key === 'ArrowUp') to = lines[li - 1]?.querySelector('.lk-choice') || field;
        else if (event.key === 'Escape' || (event.key === 'Tab' && event.shiftKey)) to = field;
        else if (event.key === 'Tab') { event.preventDefault(); choice.lkTake(); return; }
        if (to) { event.preventDefault(); event.stopPropagation(); to.focus(); }
      };
      const onPiece = event => { const piece = event.target.closest('.lk-search-piece'); if (!piece) return; box.picks.splice(Number(piece.dataset.i), 1); box.more.clear(); box.rolls = true; again(); field.focus(); };
      /* Commands (the owner, 2 December 2026: "why not a space as first character"): a space first in the quick Search's line turns
         its list to the commands, as Alfred does: the plugin's own first, then every one of Logseq's, each with its key; the words
         narrow them, Up and Down move, Enter does the lit one. Deleting the space brings the notes back. */
      const cmdEl = doc.createElement('div'); cmdEl.className = 'lk-cmds'; cmdEl.hidden = true; rel.after(cmdEl);
      let cmds = [], cmdAt = 0, cmdOn = false, cmdMode = false;
      /* The space is taken into a mark before the line, ' as Alfred draws it (the owner, 2 December 2026): the line then holds only the words
         that narrow the commands. Backspace on an empty line, or Escape, takes the mark off and brings the notes back. */
      const cmdMark = doc.createElement('span'); cmdMark.className = 'lk-cmd-mark'; cmdMark.textContent = '>'; cmdMark.hidden = true; cmdMark.setAttribute('aria-hidden', 'true'); field.before(cmdMark);
      const inCmd = () => cmdMode;
      const setMode = on => { cmdMode = on; cmdMark.hidden = !on; field.setAttribute('aria-label', on ? 'Commands' : 'Search'); field.placeholder = on ? 'Command' : 'Search'; if (!on && cmdOn) showCmds(false); };
      box.leaveCmd = () => { if (cmdMode) { setMode(false); } };
      // The plugin's own commands by short names in a set order, then the rest of them, then every one of Logseq's.
      const LINES = { 'lk-search': 'Search', 'lk-search-side': 'Search in the sidebar', 'lk-todo-side': 'Todo', 'lk-ontology': 'Ontology', 'lk-ontology-side': 'Ontology in the sidebar', 'lk-untagged': 'Untagged pages', 'lk-recycle': 'Recycle', 'lk-update-plugins': 'Update plugins', 'lk-settings': 'Preferences' };
      const allCmds = () => {
        const mine = G.touch.commands().filter(one => one.name !== 'lk-todo'), named = Object.keys(LINES);
        const first = named.map(name => mine.find(one => one.name === name)).filter(Boolean).map(one => ({ word: LINES[one.name], also: one.label, key: one.key || '', run: one.run }));
        const rest = mine.filter(one => !named.includes(one.name)).map(one => ({ word: one.label, key: one.key || '', run: one.run }));
        const theirs = G.touch.logseqCommands().filter(one => one.label).sort((a, b) => a.id.localeCompare(b.id)).map((one, i) => ({ word: one.label, key: one.key || '', run: one.run, theirs: true, firstTheirs: i === 0 }));
        return first.concat(rest, theirs);
      };
      // Words no command is named by offer a new page of that name, as Logseq's own palette does not.
      const makePage = async words => {
        try {
          if ((await G.read.pageNamed(words))?.gone) return G.say(`“${words}” was not made: a page of that name is in the Recycle. Restore it there: Recycle, in the commands.`, 'warning');
          G.touch.open(await G.write.newPage(words));
        } catch (error) { G.write.refused(`“${words}” could not be made`, error, 'Try again, or choose another name.'); }
      };
      const drawCmds = () => {
        const typed = field.value.trim(), words = typed.toLowerCase();
        const rank = one => { const names = [one.word, one.also].filter(Boolean).map(w => w.toLowerCase()); return !words || names.some(w => w.startsWith(words)) ? 0 : names.some(w => w.split(/[\s:]+/).some(part => part.startsWith(words))) ? 1 : names.some(w => w.includes(words)) ? 2 : 3; };
        const found = allCmds().map((one, i) => ({ ...one, i, r: rank(one) })).filter(one => one.r < 3).sort((a, b) => a.r - b.r || a.i - b.i).slice(0, 40);
        const same = found.some(one => [one.word, one.also].filter(Boolean).some(w => w.toLowerCase() === words));
        cmds = typed && !same ? found.concat({ word: `New page “${typed}”`, key: '', run: () => makePage(typed), made: true }) : found;
        cmdAt = Math.max(0, Math.min(cmdAt, cmds.length - 1));
        cmdEl.replaceChildren(...cmds.map((one, i) => {
          const row = doc.createElement('div'); row.className = 'lk-cmd' + (i === cmdAt ? ' lk-cur' : '') + (words === '' && one.firstTheirs ? ' lk-cmd-gap' : ''); row.dataset.i = i;
          const word = doc.createElement('span'); word.textContent = one.word; row.append(word);
          if (one.key) { const key = doc.createElement('span'); key.className = 'lk-key'; key.textContent = one.key; row.append(key); }
          return row;
        }));
        cmdEl.querySelector('.lk-cur')?.scrollIntoView({ block: 'nearest' });
      };
      const showCmds = on => { cmdOn = on; cmdEl.hidden = !on; rel.hidden = on; if (on) noneEl.hidden = true; };
      const takeCmd = () => {
        const one = cmds[cmdAt]; if (!one) return;
        setMode(false); field.value = ''; box.text = '';
        pop.close({ opened: true });
        win.setTimeout(() => Promise.resolve().then(() => one.run()).catch(error => G.write.refused(`“${one.word}” could not be done`, error, 'Try it again.')), 60);
      };
      cmdEl.addEventListener('click', event => { const row = event.target.closest('.lk-cmd'); if (row) { cmdAt = Number(row.dataset.i) || 0; takeCmd(); } });
      const onInputQuick = event => {
        if (!cmdMode && field.value.startsWith(' ')) { field.value = field.value.slice(1); cmdAt = 0; setMode(true); }
        if (cmdMode) { win.clearTimeout(box.timer); showCmds(true); drawCmds(); return; }
        onInput(event);
      };
      const onKeyQuick = event => {
        // Tab and Shift-Tab walk the found lines as Down and Up do; the keys stay in the line (the keyboard review, 2 December 2026)
        if (event.key === 'Tab' && !event.shiftKey && box.lit && box.choices.some(line => line.kind === 'op') && S.fileOp(field.value)) { event.preventDefault(); take(box.lit); return; }   // a type or kind being typed: Tab takes the lit one
        if (event.key === 'Tab' && !event.altKey && !event.metaKey && !event.ctrlKey) { event.preventDefault(); onKey({ key: event.shiftKey ? 'ArrowUp' : 'ArrowDown', shiftKey: false, altKey: false, metaKey: false, ctrlKey: false, target: event.target, preventDefault: () => {}, stopPropagation: () => {} }); return; }
        if (inCmd()) {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); cmdAt += event.key === 'ArrowDown' ? 1 : -1; if (cmdAt < 0) cmdAt = cmds.length - 1; else if (cmdAt >= cmds.length) cmdAt = 0; drawCmds(); return; }
          if (event.key === 'Enter') { event.preventDefault(); if (!event.altKey && !event.metaKey && !event.ctrlKey) takeCmd(); return; }
          if (event.key === 'Backspace' && !field.value) { event.preventDefault(); setMode(false); box.text = ''; again(); return; }
          if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); if (field.value) { field.value = ''; cmdAt = 0; drawCmds(); } else { setMode(false); box.text = ''; again(); } return; }
        }
        onKey(event);
      };
      // Escape on a found line that is not open goes back to the line to type in (it stayed on the line: the keyboard review)
      const backUp = event => { if (event.key !== 'Escape' || event.defaultPrevented) return; const row = event.target.closest?.('.lk-row'); if (!row || row.querySelector(':scope > .lk-open')) return; event.preventDefault(); event.stopPropagation(); field.focus(); };
      rel.addEventListener('keydown', backUp);
      field.addEventListener('input', quick ? onInputQuick : onInput); field.addEventListener('keydown', quick ? onKeyQuick : onKey);
      choicesEl.addEventListener('click', onChoice); choicesEl.addEventListener('keydown', onChoice);
      piecesEl.addEventListener('click', onPiece);
      drawPieces();
      return () => {
        boxes.delete(box); win.clearTimeout(box.timer); holder.removeEventListener('keydown', keep);
        field.removeEventListener('input', quick ? onInputQuick : onInput); field.removeEventListener('keydown', quick ? onKeyQuick : onKey); rel.removeEventListener('keydown', backUp);
        choicesEl.removeEventListener('click', onChoice); choicesEl.removeEventListener('keydown', onChoice);
        piecesEl.removeEventListener('click', onPiece);
        rel.removeEventListener('lk-drawn', mark); rel.removeEventListener('lk-drawn', current); rel.removeEventListener('mouseover', onHover); list.off();
      };
    };
    /* Two Searches (the owner, 1 December 2026: "cmd-k opens a faster, more focused search, cmd-shift-k a more comprehensive search in
       the sidebar"). Quick: a centred popover over the page (Cmd-K), words only, drawn by draw(el, 'quick'); Escape with nothing
       typed, or a press outside, closes it. Full: a section of the right sidebar, everything Search does. */
    const pop = (() => {
      const doc = G.host();
      let el = null, clear = null, back = null, last = null;   // where the keys were; the words left in the line, kept a while
      const tall = G.touch.kept('lk.search-tall', 0);   // the height of the quick Search with its first list in
      const isOpen = () => !!el && el.isConnected && el.dataset.on === '1';
      const close = (how = {}) => {
        if (!el || el.dataset.on !== '1') return;
        const words = el.querySelector('.lk-field')?.value || '';
        last = words && !how.opened ? { words, at: Date.now() } : null;
        const keys = back; back = null;
        el.dataset.on = '0';
        const off = clear; clear = null; try { off?.(); } catch (error) { /* gone with its element */ }
        el.replaceChildren();
        if (how.restore && keys?.isConnected) try { keys.focus({ preventScroll: true }); } catch (error) { /* stays where it is */ }
      };
      const outside = event => { if (isOpen() && !el.contains(event.target)) close(); };
      const open = () => {
        if (isOpen()) return;
        back = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : null;
        if (!el) {
          el = doc.createElement('div'); el.className = 'lk-section lk-search-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Search');
          doc.body.appendChild(el);
          doc.addEventListener('mousedown', outside, true);
          /* The height kept is that of the list it opens with, the one of an empty line, whenever that list is drawn: where
             letters were typed before the first list came (a large graph), the first drawing is not that list. */
          el.addEventListener('lk-drawn', () => { if (el?.dataset.on === '1' && !el.querySelector('.lk-field')?.value && el.offsetHeight !== tall.get()) tall.set(el.offsetHeight); }, true);
        }
        el.dataset.on = '1';
        /* It does not show half drawn: it stays clear until the first list is in (at most 350 ms), then keeps that height as its least while
           words are typed, so the bottom never jumps up and down under the line (the owner, 1 December 2026, in a recording). */
        el.style.minHeight = ''; el.style.opacity = '0';
        let wait = null;
        /* Shown at the latest after 350 ms, but the height it keeps is the first list's, whenever that comes: where the list came
           later than that (a busy moment), the box kept the height it had empty, and its bottom went down with the list and up
           again at the first letters (seen once in the full run of 4 December 2026: 353 high, then 132 after two letters). */
        /* Where the first list comes later than that (a large graph: a second or more), the box is shown at the height its first
           list had the last time, kept on this Mac, so it does not stand small and then grow under the eye (measured on a graph of
           20,000 bullets, 8 December 2026: 95 high for a quarter of a second, then 353). */
        const show = late => { clearTimeout(wait); if (!el || el.dataset.on !== '1') return; if (late === true && !el.style.minHeight && tall.get() > 0) el.style.minHeight = tall.get() + 'px'; el.style.opacity = ''; };
        const drawn = () => {
          el?.removeEventListener('lk-drawn', drawn, true); show();
          if (!el || el.dataset.on !== '1') return;
          const high = Math.max(el.offsetHeight, parseFloat(el.style.minHeight) || 0);
          el.style.minHeight = high + 'px';
        };
        el.addEventListener('lk-drawn', drawn, true); wait = setTimeout(() => show(true), 350);
        try { clear = draw(el, 'quick') || null; } catch (error) { console.error('Logseq Plugin: Search could not be drawn', error); }
      };
      return { open, close, isOpen, recall: () => (last && Date.now() - last.at < 120000 ? last.words : ''), off() { close(); doc.removeEventListener('mousedown', outside, true); el?.remove(); el = null; } };
    })();
    base.onStop(pop.off);
    const warm = setTimeout(() => G.found.warm().catch(error => console.warn('Logseq Plugin: Search’s own index could not be built yet', error)), 3000);   // the first search finds it built
    base.onStop(() => clearTimeout(warm));
    const section = G.touch.section('lk-search', 'Search', holder => draw(holder, 'full'), LOOK);
    base.onStop(section.off);
    const onScreen = quick => [...boxes].find(one => one.quick === quick && one.holder.isConnected && one.field.offsetParent);   // on screen: a line not yet shown takes no keys
    const reach = async quick => { for (let tries = 0; tries < 20; tries++) { const box = onScreen(quick); if (box) return box; await new Promise(resolve => setTimeout(resolve, 100)); } return null; };
    // The quick Search, with its line ready for words.
    const focusQuick = async () => { const again = pop.recall(); pop.open(); const box = await reach(true); if (box) { if (again) box.put(again); box.field.focus(); box.field.select(); } };   // the words of a minute ago are there, selected
    // The full Search, in the sidebar: from its key, the command, or another place with a kind already taken (or words carried over).
    let before = null;   // what the key puts back when it takes Search away again: the sidebar as it was, and the keys where they were
    const focus = async (how = {}) => {
      if (!onScreen(false)) before = { shut: !G.touch.sidebar.isOpen(), keys: G.touch.keepPlace(), at: G.host().defaultView.location.hash };
      section.open();
      const box = await reach(false);
      if (!box) return;
      if (how.tag) box.take(how.tag); else if (how.text) box.put(how.text);
      box.field.focus(); if (!how.text) box.field.select();
    };
    const hide = async box => {
      const doc = box.holder.ownerDocument, keys = doc.activeElement, held = !keys || keys === doc.body || box.holder.contains(keys), was = before;
      before = null;
      await section.close();
      if (was?.shut) G.touch.sidebar.setOpen(false);
      if (held && was && was.at === doc.defaultView.location.hash) was.keys();
    };
    G.touch.command('lk-search', 'Search', () => { if (pop.isOpen()) pop.close({ restore: true }); else focusQuick(); });
    const sideSearch = () => {
      const quick = pop.isOpen() ? onScreen(true) : null, text = quick ? quick.field.value : '';
      if (quick) { pop.close({ opened: true }); focus({ text }); return; }   // words typed in the quick Search go on in the full one
      const box = onScreen(false); if (box && asked) hide(box); else focus();
    };
    G.touch.command('lk-search-side', 'Search in the sidebar', sideSearch, asked || undefined, 'global');
    /* A magnifier in Logseq's right toolbar, since Logseq's own search button is taken away (the owner, 2 December 2026: "there is
       no search icon"). It opens Search in the sidebar and, pressed again, takes it away (the owner, 6 December 2026: "the search
       in the toolbar should open sidebar search, not the command-k search"); Cmd-K keeps the quick one. */
    G.touch.toolbar('lk-search-button', 'Search', 'M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M21 21l-6 -6', () => {
      if (pop.isOpen()) return sideSearch();
      const box = onScreen(false); if (box) hide(box); else focus();
    });
    // Logseq's own search beside the plugin's in the sidebar, to be tried side by side (the owner, 2 December 2026); no key of its own until one is given in Logseq's Keymap.
    G.touch.command('lk-search-native-side', 'Search in the sidebar (Logseq’s own)', async () => { if (!(await G.touch.nativeSideSearch(''))) G.say('Logseq’s own search could not be opened in the sidebar. Open it with Logseq’s search, then Cmd-Enter.', 'warning'); });
    // The key is taken before Logseq sees it: Logseq's own mod+shift+k is "search in the current page" and would open over this.
    if (asked) base.onStop(G.touch.key(asked, () => { sideSearch(); }));
    G.arrive = { ...(G.arrive || {}), search: async id => focus({ tag: (await G.read.tags()).get(id) || null }) };
    base.onStop(() => { G.arrive = { ...(G.arrive || {}), search() {} }; });
    // Cmd-K opens the quick Search, centred; pressed again it closes.
    base.onStop(G.touch.key('mod+k', () => { if (pop.isOpen()) pop.close({ restore: true }); else focusQuick(); }));
    base.onStop(G.touch.changed(() => kept.clear()));
    base.onStop(G.inside.changed(() => { for (const one of boxes) if (one.holder.isConnected && one.text.trim()) one.again(); }));   // files read since: what they hold is found   // what is kept of a kind is forgotten; the list itself reads again at a change (node/node.js), once
  },
});
})();
