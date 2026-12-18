/* PAGE: pages imported from another graph, step by step (the owner, 3 December 2026: "dead simple and very clear if there are
   issues and how to deal with the issues … almost hold my hand through the process"; of the first version, "I have no idea
   what any of what the page means"; of the second, "the commands are confusing and why can't I import the pages of a whole
   graph here into another"). So: three commands that say what they do, the page in the plainest words, one thing to do at a
   time, and a whole graph taken as well as a page. core/imports.js decides what an import would do; ground/imports.js reads
   and writes.
     Copy this page to another graph         (Logseq's command list; Copy to another graph in a page's menu)
     Copy this whole graph to another graph  (the command list; a press on the page too)
     Import from a graph               (the page: what is ready, a place to paste, what was imported before)
   After a copy the page says which graph to open, each a press: the graph opens and the preview of the copy stands there.
   Preview changes nothing: it says what will be added (green), what is already here and not changed, where there is a
   choice (each with the choice in force, always one that changes nothing here), and what is left out. Import writes all of it
   or nothing; the line after says what was added, with Undo.
   Where Logseq would refuse every import because the graph itself holds something it calls invalid (its "validation
   error"), that is said first and alone, with the one thing to press: Repair, where all that is wrong is the mark Logseq
   leaves on pasted text; else each thing by name, with a way to it. Where Logseq refuses an import for something on a page
   coming in, the page is named, and the rest can be imported without it. */
(function () {
const G = window.PluginDoor;
const esc = text => G.esc(String(text ?? ''));
const n = (count, one, many = one + 's') => `${count} ${count === 1 ? one : many}`;
const few = (list, most = 4) => list.slice(0, most).map(one => `“${one}”`).join(', ') + (list.length > most ? ` and ${list.length - most} more` : '');
const CSS = `
.lk-imports { max-width: var(--lk-list-page); padding: 24px 0 64px 10px; font-size: var(--lk-line-size); line-height: var(--lk-line-lead); }
.lk-imports-top { margin: 0 0 16px; color: var(--lk-quiet); }
.lk-imports-head { margin: 24px 0 4px; color: var(--lk-quiet); font-size: var(--lk-small); font-weight: 600; }
.lk-imports-row { display: flex; align-items: center; gap: 8px; min-height: 32px; padding: 2px 0; border-top: 1px solid var(--lk-hair); }
.lk-imports-words { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lk-imports-when { color: var(--lk-off); font-size: var(--lk-small); margin-left: .5em; }
.lk-imports-none { color: var(--lk-quiet); padding: 4px 0; border-top: 1px solid var(--lk-hair); }
.lk-imports-text { display: block; box-sizing: border-box; width: 100%; min-height: 84px; margin: 0 0 8px; padding: 8px; border: 1px solid var(--lk-line); border-radius: var(--lk-corner); background: none; color: inherit; font-family: var(--lk-prop-face); font-size: var(--lk-small); line-height: 1.45; resize: vertical; box-shadow: none; }
.lk-imports-text:focus { border-color: var(--lk-text); outline: none; box-shadow: none; }
.lk-imports-text::placeholder { color: var(--lk-off); }
.lk-imports .lk-ask { max-width: none; margin: 0 0 8px; }
.lk-imports-part { display: flex; flex-direction: column; gap: 4px; padding: 8px 0 0; border-top: 1px solid var(--lk-hair); }
.lk-imports-label { color: var(--lk-quiet); font-size: var(--lk-small); font-weight: 600; }
.lk-imports-stop { font-weight: 600; }
.lk-imports-item { display: flex; align-items: baseline; gap: 8px; padding: 2px 0; }
.lk-imports-item > span { flex: 1; min-width: 0; }
.lk-imports-item > .lk-btn { flex: none; }
.lk-imports-say { display: flex; flex-wrap: wrap; gap: 4px 8px; margin: 2px 0 0; }
.lk-imports-say .lk-btn[aria-pressed="true"] { background: var(--lk-lit); font-weight: 600; }
.lk-imports .lk-row > :is(.lk-imports-row) { grid-column: 1 / -1; }`;

G.part({
  key: 'imports', title: 'Import from a graph', about: 'A page, or every page of a graph, copied in one graph and imported into another, with a preview of what it would do first, and what to do where it cannot.',
  start(base) {
    base.style('imports', CSS);
    const two = v => String(v).padStart(2, '0');
    const when = at => { const d = new Date(at); return `${G.days.short(G.days.number(d), G.days.number(new Date()))}, ${two(d.getHours())}:${two(d.getMinutes())}`; };
    const dayName = day => G.days.short(Number(day), G.days.number(new Date())) || String(day);
    const called = row => row.whole ? `All of ${row.from || row.graph || row.title}` : row.title;
    // What is on the page now: a copy just made here (copied), one export previewed (checked), or what came of importing one (result).
    const state = { copied: null, checked: null, choices: {}, made: null, result: null, refused: null, busy: '', said: '', which: false, here: '' };
    let pending = null, arrived = null, current = null;   // pending: the copy sent on its way to another graph; arrived: it, once that graph answers; current: the page on screen
    // Logseq asked while a graph is still opening may never answer: nothing waits on it for ever
    const within = (asked, ms) => Promise.race([asked, new Promise((resolve, reject) => setTimeout(() => reject(Object.assign(new Error('Logseq did not answer'), { plain: true, then: 'Press Preview again.' })), ms))]);
    const opener = item => item.uuid ? `<button type="button" class="lk-btn lk-low lk-i-go" data-do="open" data-uuid="${esc(item.uuid)}">Open</button>` : '';

    // The graph itself is what Logseq refuses: said alone, with the one thing to press.
    const healthHtml = health => {
      if (!health || health.ok) return '';
      if (!health.count) return `<div class="lk-imports-part"><div class="lk-imports-stop">${esc(health.why)}</div></div>`;
      const marks = health.items.filter(item => item.leftover), rest = health.items.filter(item => !item.leftover);
      if (marks.length && !rest.length) {
        const k = marks.length;
        return `<div class="lk-imports-part"><div class="lk-imports-stop">One repair is needed before anything can be imported</div>
<div>${n(k, 'bullet')} in this graph ${k === 1 ? 'carries' : 'carry'} a hidden leftover mark. Logseq puts it on the first line of some pasted text, and then refuses every import while it is there. That is the “validation error”. The mark does nothing, and removing it leaves your text exactly as it is.</div>
<div class="lk-answers"><button type="button" class="lk-accent" data-do="repair">Repair</button><button type="button" class="lk-btn lk-low" data-do="which" aria-expanded="${state.which}">${state.which ? 'Hide' : 'Show'} the ${n(k, 'bullet')}</button></div>
<div class="lk-ask-note">Repair first saves a backup of this graph, then has Logseq remove the mark.</div>
${state.which ? marks.map(item => `<div class="lk-imports-item"><span>${esc(item.words)}</span>${opener(item)}</div>`).join('') : ''}</div>`;
      }
      const c = health.count;
      return `<div class="lk-imports-part"><div class="lk-imports-stop">This graph has ${n(c, 'problem')} that ${c === 1 ? 'stops' : 'stop'} every import</div>
<div>Before it imports anything, Logseq checks the whole graph, and refuses while something in it is not as it expects. That is the “validation error”. Nothing is wrong with what you are importing.</div>
${rest.map(item => `<div class="lk-imports-item"><span>${esc(item.words)}</span>${opener(item)}${item.fix ? `<button type="button" class="lk-btn" data-do="mend" data-at="${health.items.indexOf(item)}">Remove “${esc(item.fix.name)}”</button>` : ''}</div>`).join('')}
${marks.length ? `<div>${n(marks.length, 'bullet')} also ${marks.length === 1 ? 'carries' : 'carry'} a leftover mark from pasted text, which can be repaired here once the rest is fixed.</div>` : ''}
${health.items.length ? '' : '<div>Which ones could not be read here. Logseq lists them in its own log, in this graph’s folder (the file named db-worker-node with today’s date).</div>'}
<div>${rest.some(item => item.fix) ? 'Use the button beside each one, then press Check again. ' : ''}Where there is no button, Logseq has a repair of its own: turn on Developer mode (Settings, Advanced), then run “(Dev) Validate current graph” from the command list. Export the graph first, because that repair deletes what it cannot fix.</div>
<div class="lk-answers"><button type="button" class="lk-btn lk-i-reload" data-do="recheck">Check again</button></div></div>`;
    };
    const sayHtml = ask => `<div class="lk-imports-part"><div class="lk-imports-label">Your choice</div><div>${esc(ask.words)}</div><div class="lk-imports-say" role="group" aria-label="${esc(ask.title)}">${ask.choices.map(choice => `<button type="button" class="lk-btn${choice.key === ask.chosen ? ' lk-i-tick' : ' lk-low'}" aria-pressed="${choice.key === ask.chosen}" data-do="say" data-ask="${esc(ask.key)}" data-choice="${esc(choice.key)}">${esc(choice.word)}</button>`).join('')}</div><div class="lk-ask-note">${esc(ask.choices.find(choice => choice.key === ask.chosen)?.note || '')}</div></div>`;
    const planHtml = made => {
      const parts = [];
      for (const stop of made.stops) parts.push(`<div class="lk-imports-part"><div class="lk-imports-stop">${esc(stop.words)}</div><div>${esc(stop.then)}</div></div>`);
      if (made.stops.length) return parts.join('');
      const comes = [], fresh = made.news.pages.filter(one => !one.linked);
      if (fresh.length > 6) comes.push(`${n(fresh.length, 'page')}, with ${n(fresh.reduce((sum, one) => sum + one.bullets, 0), 'bullet')}: ${few(fresh.map(one => one.day ? dayName(one.day) : one.title), 5)}`);
      else for (const page of fresh) comes.push(`${page.day ? 'The journal day ' + dayName(page.day) : `The page “${page.title}”`}${page.bullets ? ', with ' + n(page.bullets, 'bullet') : ''}`);
      const adds = made.adds;
      if (adds.length > 6) comes.push(`${n(adds.reduce((sum, one) => sum + one.bullets, 0), 'bullet')} at the end of ${n(adds.length, 'page')}: ${few(adds.map(one => one.title), 5)}`);
      else for (const add of adds) comes.push(`${n(add.bullets, 'bullet')} at the end of “${add.title}”`);
      const linked = [...made.news.pages.filter(one => one.linked).map(one => one.day ? dayName(one.day) : one.title), ...made.news.named, ...made.news.days.map(dayName)];
      if (linked.length) comes.push(`${n(linked.length, 'empty page')} that ${linked.length === 1 ? 'is' : 'are'} linked to: ${few(linked)}`);
      if (made.news.tags.length) comes.push(`${n(made.news.tags.length, 'new tag')}: ${few(made.news.tags)}`);
      if (made.news.props.length) comes.push(`${n(made.news.props.length, 'new property', 'new properties')}: ${few(made.news.props)}`);
      if (comes.length) parts.push(`<div class="lk-imports-part"><div class="lk-imports-label">Will be added</div>${comes.map(line => `<div class="lk-coming">${esc(line)}</div>`).join('')}</div>`);
      /* Where you have a choice. A few pages already here are asked one by one; many (a whole graph) are asked once for all,
         and those with nothing to add are not asked at all. */
      const pages = made.asks.filter(ask => ask.kind === 'page'), many = pages.length > 3, withNew = pages.filter(ask => ask.choices.some(choice => choice.key === 'add'));
      for (const ask of made.asks) if (ask.kind !== 'page' || !many) parts.push(sayHtml(ask));
      if (many && withNew.length) {
        const all = state.choices['page:*'] === 'skip' ? 'skip' : 'add', to = made.adds.filter(one => !one.fresh), one = withNew.length === 1;
        parts.push(`<div class="lk-imports-part"><div class="lk-imports-label">Your choice</div><div>${n(withNew.length, 'page')} already in this graph ${withNew.length === 1 ? 'has' : 'have'} bullets it does not have yet: ${esc(few(withNew.map(ask => ask.title), 5))}.</div><div class="lk-imports-say" role="group" aria-label="Pages already in this graph"><button type="button" class="lk-btn${all === 'add' ? ' lk-i-tick' : ' lk-low'}" aria-pressed="${all === 'add'}" data-do="all" data-choice="add">Add only the bullets ${one ? 'it does' : 'they do'} not have</button><button type="button" class="lk-btn${all === 'skip' ? ' lk-i-tick' : ' lk-low'}" aria-pressed="${all === 'skip'}" data-do="all" data-choice="skip">Skip ${one ? 'this page' : 'these pages'}</button></div><div class="lk-ask-note">${all === 'add' ? `${n(to.reduce((sum, each) => sum + each.bullets, 0), 'bullet')} go at the end of ${one ? 'that page' : 'those pages'}. Nothing on ${one ? 'it' : 'them'} is changed.` : one ? 'That page is not changed.' : 'Those pages are not changed.'}</div></div>`);
      }
      const stays = [], idle = many ? pages.length - withNew.length : 0;
      const quiet = made.same.length + idle;
      if (quiet) stays.push(`${n(quiet, 'page')} ${quiet === 1 ? 'is' : 'are'} already here with nothing new to add, so ${quiet === 1 ? 'it is' : 'they are'} skipped${made.same.length && quiet <= 6 ? ': ' + few(made.same, 6) : ''}.`);
      const used = [...made.used.tags, ...made.used.props].map(one => one.title);
      if (used.length) stays.push(`The tags and properties of the same name here are used: ${few(used, 6)}.`);
      if (made.copies) stays.push(`${n(made.copies, 'item')} ${made.copies === 1 ? 'has an id that is' : 'have ids that are'} already used in this graph, so ${made.copies === 1 ? 'it is' : 'they are'} added as ${made.copies === 1 ? 'a copy' : 'copies'}. What is already here is not touched.`);
      if (stays.length) parts.push(`<div class="lk-imports-part"><div class="lk-imports-label">Already here, not changed</div>${stays.map(line => `<div>${esc(line)}</div>`).join('')}</div>`);
      const not = [];
      if (made.omitted.length) not.push(`${few(made.omitted.map(one => /^\d{8}$/.test(one) ? dayName(one) : one))} ${made.omitted.length === 1 ? 'is' : 'are'} left out, because Logseq refused something on ${made.omitted.length === 1 ? 'it' : 'them'}.`);
      if (made.recycled) not.push(`${n(made.recycled, 'page')} in the other graph’s Recycle ${made.recycled === 1 ? 'stays' : 'stay'} there.`);
      if (made.left) not.push(`${n(made.left, 'value')} skipped, as you chose.`);
      if (made.lost.length) not.push(`${n(made.lost.length, 'value')} ${made.lost.length === 1 ? 'points' : 'point'} at something that is in neither graph (Logseq would refuse the whole import over ${made.lost.length === 1 ? 'it' : 'them'}): ${[...new Set(made.lost.map(one => `${one.property} on “${one.on}”`))].slice(0, 3).join(', ')}${made.lost.length > 3 ? ' and more' : ''}.`);
      if (made.broken.length) not.push(`${n(made.broken.length, 'bullet')} ${made.broken.length === 1 ? 'links' : 'link'} to something that is in neither graph, so the link will show as a code: ${few(made.broken.map(words => words.length > 48 ? words.slice(0, 47) + '…' : words), 2)}.`);
      if (made.files.length) not.push(state.checked?.files?.length ? `The ${n(made.files.length, 'file')} (${few(made.files, 3)}) ${made.files.length === 1 ? 'is' : 'are'} not copied yet. After the import, one button copies ${made.files.length === 1 ? 'it' : 'them'} over.` : `The ${n(made.files.length, 'file')} (${few(made.files, 3)}) will show as missing: a pasted export has only ${made.files.length === 1 ? 'its name' : 'their names'}. To import ${made.files.length === 1 ? 'it' : 'them'} too, use “Copy this page to another graph” in the other graph instead of pasting.`);
      if (not.length) parts.push(`<div class="lk-imports-part"><div class="lk-imports-label">Left out</div>${not.map(line => `<div>${esc(line)}</div>`).join('')}</div>`);
      return parts.join('');
    };
    const boxHtml = () => {
      if (state.busy) return `<div class="lk-ask" role="status"><div class="lk-ask-head">${esc(state.busy)}</div></div>`;
      if (state.copied) {
        const c = state.copied, others = G.graphs.order(G.touch.graphs.list()).filter(url => url !== state.here);
        return `<div class="lk-ask" role="status"><div class="lk-ask-head">${c.whole ? `Every page of ${esc(c.title)} is copied` : `“${esc(c.title)}” is copied`} (${[c.whole ? n(c.pages, 'page') : '', n(c.bullets, 'bullet'), c.files ? n(c.files, 'file') : ''].filter(Boolean).join(', ')})</div>
${others.length ? `<div>Now open the graph to import it into:</div><div class="lk-imports-say">${others.map(url => `<button type="button" class="lk-btn lk-i-go" data-do="go" data-url="${esc(url)}">${esc(G.graphs.name(url))}</button>`).join('')}</div><div class="lk-ask-note">It opens with a preview. Nothing is imported until you press Import there.</div>` : '<div>Now open the graph to import it into, and choose “Import from a graph” in Logseq’s command list there.</div>'}
<div class="lk-answers"><button type="button" class="lk-btn lk-low lk-i-tick" data-do="close">Done</button></div></div>`;
      }
      if (state.result) {
        const r = state.result.receipt, first = r.open, files = r.files || [], can = files.filter(file => file.from).length;
        return `<div class="lk-ask" role="status"><div class="lk-ask-head">${esc(r.said)}</div>${state.said ? `<div>${esc(state.said)}</div>` : files.length ? `<div>${can ? `The ${n(files.length, 'file')} ${files.length === 1 ? 'is' : 'are'} still in the other graph’s folder.` : `The ${n(files.length, 'file')} did not come: a pasted export has only ${files.length === 1 ? 'its name' : 'their names'}.`}</div>` : ''}<div class="lk-answers">${first ? `<button type="button" class="lk-btn lk-i-go" data-do="open" data-uuid="${esc(first.uuid)}">Open “${esc(first.title)}”</button>` : ''}${can && !state.said ? `<button type="button" class="lk-btn" data-do="files">Copy the ${n(can, 'file')}</button>` : ''}<button type="button" class="lk-btn lk-low lk-i-undo" data-do="undo" data-id="${esc(r.id)}">Undo</button><button type="button" class="lk-btn lk-low" data-do="close">Done</button></div></div>`;
      }
      if (!state.checked) return '';
      const c = state.checked, made = state.made, what = c.title ? (c.whole ? `Every page of ${c.from || c.title}` : `“${c.title}”${c.from ? ' from ' + c.from : ''}`) : 'Pasted export';
      if (state.refused) {
        const r = state.refused, hit = r.mine?.length ? G.imports.culprits(made, r.mine) : { keys: [], titles: [], unknown: 0 };
        return `<div class="lk-ask" role="alert"><div class="lk-ask-head">${esc(what)} was not imported</div><div>${esc(r.words)} ${esc(r.then || '')}</div>${r.items.slice(0, 8).map(item => `<div class="lk-imports-item"><span>${esc(item.words)}</span>${r.ofGraph ? opener(item) : ''}</div>`).join('')}${r.items.length > 8 ? `<div class="lk-ask-note">and ${r.items.length - 8} more</div>` : ''}
${hit.keys.length ? `<div>${hit.keys.length === 1 ? 'It is on the page' : 'They are on the pages'} ${esc(few(hit.titles.map(one => /^\d{8}$/.test(one) ? dayName(one) : one)))}. You can import everything else now, and fix ${hit.keys.length === 1 ? 'that page' : 'those pages'} in the other graph later.</div>` : ''}
<div class="lk-answers">${hit.keys.length ? `<button type="button" class="lk-btn" data-do="rest">Leave ${hit.keys.length === 1 ? 'that page' : `those ${hit.keys.length} pages`} out</button>` : ''}<button type="button" class="lk-btn${hit.keys.length ? ' lk-low' : ''} lk-i-reload" data-do="recheck">Check again</button><button type="button" class="lk-btn lk-low" data-do="close">Close</button></div></div>`;
      }
      const well = !c.health || c.health.ok, can = well && !!made.map && !made.stops.length;
      // while the graph must be repaired first, that is all there is to read: what the import will do comes after
      if (!well) return `<div class="lk-ask"><div class="lk-ask-head">${esc(what)}</div>${healthHtml(c.health)}<div class="lk-answers"><button type="button" class="lk-btn lk-low" data-do="close">Cancel</button></div></div>`;
      return `<div class="lk-ask"><div class="lk-ask-head">${esc(what)}</div><div>${esc(G.imports.summary(made))}</div>${planHtml(made)}<div class="lk-answers"><button type="button" class="lk-accent" data-do="bring"${can ? '' : ' disabled'}>Import</button><button type="button" class="lk-btn lk-low" data-do="close">Cancel</button>${can ? '<span class="lk-ask-note">Everything is added, or nothing is. Undo takes it out again.</span>' : ''}</div></div>`;
    };
    const draw = async el => {
      let waits = [], done = [], unread = '';
      try { [waits, done, state.here] = await Promise.all([G.carried.waiting(), G.carried.done(), G.touch.graphs.current()]); } catch (error) { unread = G.write.refused('What is kept could not be read', error, '', { quiet: true }); }
      const others = waits.filter(one => !one.here && !done.some(row => row.carried === one.id));
      const meta = row => [!row.whole && (row.from || row.graph) ? 'from ' + (row.from || row.graph) : '', row.whole && row.pages != null ? n(row.pages, 'page') : '', row.bullets != null ? n(row.bullets, 'bullet') : '', when(row.at)].filter(Boolean).join(' · ');
      const line = (row, presses) => `<div class="lk-row"><div class="lk-imports-row" data-id="${esc(row.id)}"><span class="lk-bul" aria-hidden="true"></span><span class="lk-imports-words">${esc(called(row))}<span class="lk-imports-when">${esc(meta(row))}</span></span>${presses}</div></div>`;
      el.innerHTML = `<div class="lk-imports"><div class="lk-imports-top">Import pages from another graph. Nothing changes until you press Import.</div><div class="lk-imports-box">${boxHtml()}</div>
<div class="lk-imports-head">Ready to import into this graph</div>${unread ? `<div class="lk-imports-none">${esc(unread)}</div>` : ''}${others.map(row => line(row, '<button type="button" class="lk-btn" data-do="check">Preview</button><button type="button" class="lk-btn lk-low" data-do="forget">Forget</button>')).join('')}${others.length || unread ? '' : '<div class="lk-imports-none">Nothing yet. Open the other graph and copy from there: “Copy this page to another graph” or “Copy this whole graph to another graph”, in Logseq’s command list.</div>'}
<div class="lk-imports-head">Or paste an export</div><textarea class="lk-imports-text" spellcheck="false" placeholder="Paste what Logseq’s “Export page EDN data” copied" aria-label="An export to import"></textarea><div class="lk-answers"><button type="button" class="lk-btn" data-do="paste">Preview</button></div>
<div class="lk-imports-head">Copy from this graph</div><div class="lk-imports-none">To copy one page, open it and choose “Copy this page to another graph” in Logseq’s command list.</div><div class="lk-answers"><button type="button" class="lk-btn" data-do="copyall">Copy this whole graph</button></div>
${done.length ? `<div class="lk-imports-head">Imported earlier</div>${done.map(row => line(row, '<button type="button" class="lk-btn lk-low lk-i-undo" data-do="undo">Undo</button><button type="button" class="lk-btn lk-low" data-do="letgo">Forget</button>')).join('')}` : ''}</div>`;
    };
    const reset = () => { Object.assign(state, { copied: null, checked: null, choices: {}, made: null, result: null, refused: null, busy: '', said: '', which: false }); };
    const open = el => {
      const box = () => el.querySelector('.lk-imports-box');
      const show = () => { const at = box(); if (at) at.innerHTML = boxHtml(); };
      const look = async source => {
        reset(); state.busy = 'Reading it, and checking this graph…'; show();
        try { state.checked = await within(G.carried.check(source), 180000); state.made = state.checked.made; }
        catch (error) { state.busy = ''; show(); G.write.refused('It cannot be imported', error); return; }
        state.busy = ''; show(); box()?.scrollIntoView({ block: 'nearest' });
      };
      const recheck = async () => {
        if (!state.checked) return;
        state.busy = 'Checking this graph again…'; state.refused = null; show();
        try { state.checked.health = await G.carried.health(); } catch (error) { G.write.refused('The graph could not be checked', error); }
        state.busy = ''; show();
      };
      const undo = async (id, holder) => {
        const go = async () => { try { G.say(await G.carried.undo(id)); } catch (error) { G.write.refused('It could not be undone', error); } reset(); draw(el); };
        if (state.result?.receipt.id === id && G.carried.whole(id)) return go();
        G.ask.gone(holder, { words: 'Undo this import?', note: 'The pages it made go to Logseq’s Recycle, and the bullets it added are deleted unless you changed them since. Tags and properties it made stay.', yes: 'Undo it', take: go });
      };
      current = { look, redraw: () => draw(el), el };
      el.onclick = async event => {
        const press = event.target.closest('[data-do]'), what = press?.dataset.do;
        if (!what || state.busy) return;
        const line = press.closest('.lk-imports-row'), id = press.dataset.id || line?.dataset.id || '';
        if (what === 'check') look({ id });
        else if (what === 'paste') { const text = el.querySelector('.lk-imports-text')?.value || ''; if (text.trim()) look({ text }); else G.say('Paste an export first: what Logseq’s “Export page EDN data” copied in the other graph.'); }
        else if (what === 'forget') { try { await G.carried.dropped(id); } catch (error) { G.write.refused('It was not forgotten', error); } draw(el); }
        else if (what === 'letgo') { try { await G.carried.letGo(id); } catch (error) { G.write.refused('It was not forgotten', error); } draw(el); }
        else if (what === 'undo') undo(id, line?.parentElement || box());
        else if (what === 'close') { reset(); draw(el); }
        else if (what === 'open') G.touch.open(press.dataset.uuid);
        else if (what === 'recheck') recheck();
        else if (what === 'which') { state.which = !state.which; show(); }
        else if (what === 'say') { state.choices[press.dataset.ask] = press.dataset.choice; state.made = state.checked.again(state.choices); show(); }
        else if (what === 'all') { if (press.dataset.choice === 'skip') state.choices['page:*'] = 'skip'; else delete state.choices['page:*']; state.made = state.checked.again(state.choices); show(); }
        else if (what === 'rest') {
          const hit = G.imports.culprits(state.made, state.refused?.mine || []);
          state.choices.omit = [...new Set([...(state.choices.omit || []), ...hit.keys])];
          state.made = state.checked.again(state.choices); state.refused = null; show();
        }
        else if (what === 'copyall') copyAll();
        else if (what === 'go') {
          const url = press.dataset.url;
          pending = { id: state.copied?.id, at: Date.now() };
          if (!(await G.touch.graphs.open(url))) { pending = null; G.say(`${G.graphs.name(url)} was not opened: Logseq’s list of graphs does not show it. Open it yourself, then choose “Import from a graph” there.`, 'warning'); }
        }
        else if (what === 'repair') {
          state.busy = 'Saving a backup, then repairing…'; show();
          try {
            const got = await G.carried.repair();
            state.checked.health = got.health; state.which = false;
            if (got.changed) G.say(`The repair ran, but ${n(got.changed, 'thing')} in the graph ${got.changed === 1 ? 'reads' : 'read'} differently afterwards. The backup saved first is here: ${got.backup}`, 'warning', true);
            else if (got.ok) G.say(`Repaired: the mark is off ${n(got.repaired, 'bullet')}, and your text is as it was. A backup was saved first, in this graph’s backup folder.`, 'success');
            else G.say('Logseq’s repair ran, but this graph still has problems.', 'warning');
          } catch (error) { G.write.refused('The graph was not repaired', error); }
          state.busy = ''; show();
        }
        else if (what === 'mend') {
          const item = state.checked?.health?.items?.[Number(press.dataset.at)];
          if (!item?.fix) return;
          try { await G.carried.mend(item.fix); G.say(`“${item.fix.name}” is removed from it. Logseq’s Undo puts it back.`); } catch (error) { G.write.refused('It was not removed', error); }
          recheck();
        }
        else if (what === 'files') { try { const got = await G.carried.files(state.result.receipt.id); state.said = [got.copied ? `${n(got.copied, 'file')} copied into this graph.` : '', got.there ? `${n(got.there, 'file')} already here.` : '', got.missing.length ? `Not found in the other graph’s folder: ${few(got.missing)}.` : ''].filter(Boolean).join(' ') || 'There was no file to copy.'; } catch (error) { G.write.refused('The files were not copied', error); } show(); }
        else if (what === 'bring') {
          const checked = state.checked, made = state.made;
          state.busy = 'Importing…'; show();
          let got = null;
          try { got = await G.carried.bring(checked, made); } catch (error) { state.busy = ''; show(); G.write.refused('It was not imported', error, 'Nothing was changed.'); return; }
          state.busy = '';
          if (got.ok) { state.result = got; state.checked = null; await draw(el); }
          else { state.refused = got; if (got.ofGraph) state.checked.health = { ok: false, count: got.items.length, items: got.items, why: '' }; show(); }
        }
      };
      const want = arrived; arrived = null;
      draw(el).then(() => { if (want?.id) look({ id: want.id }); });
      return () => { if (current?.el === el) current = null; };
    };
    const page = G.touch.page('lk-imports', 'Import from a graph', open);
    base.onStop(page.off);
    // The page shows what was copied, and which graph to open: there or already there, it is drawn anew.
    const shown = () => { if (page.at() && current) current.redraw(); else page.open(); };
    const copy = async asked => {
      // what was pressed on; else the bullet being written or picked; else the page on screen (a bullet not yet in the graph names no page)
      const from = [...new Set([asked?.page, asked?.uuid, await G.touch.actingNode(), await G.touch.openPage()].filter(one => typeof one === 'string' && one))];
      if (!from.length) { G.say('Open the page to copy first.', 'warning'); return; }
      try {
        let got = null, none = null;
        for (const at of from) { try { got = await G.carried.carry(at); break; } catch (error) { if (!error?.none) throw error; none = error; } }
        if (!got) throw none;
        reset(); state.copied = got; shown();
      } catch (error) { G.write.refused('The page was not copied', error); }
    };
    async function copyAll() {
      reset(); state.busy = 'Copying every page of this graph…'; shown();
      try { state.copied = await G.carried.carryGraph(); } catch (error) { G.write.refused('The graph was not copied', error); }
      state.busy = ''; shown();
    }
    // Another graph is open. Where a copy was sent on its way here, the page opens with its preview; else the page, if shown, reads this graph.
    base.onStop(G.touch.graphChanged(async () => {
      const want = pending && Date.now() - pending.at < 120000 ? pending : null;
      pending = null; reset();
      if (!want) { if (page.at() && current) current.redraw(); return; }
      await G.carried.ready();   // only once the graph answers is anything asked of it
      if (page.at() && current) { await current.redraw(); current.look({ id: want.id }); } else { arrived = want; page.open(); }   // opened: it previews what arrived as it is drawn
    }));
    G.touch.command('lk-imports-copy', 'Copy this page to another graph', () => copy());
    G.touch.command('lk-imports-copy-all', 'Copy this whole graph to another graph', () => copyAll());
    G.touch.command('lk-imports', 'Import from a graph', page.open);
    G.touch.menuItem('Copy to another graph…', copy, { was: 'Copy to another graph' });
  },
});
})();
