/* PAGE: a page brought in from another graph, step by step (the owner, 3 December 2026: "dead simple and very clear if there are
   issues and how to deal with the issues … almost hold my hand through the process"). core/imports.js decides what bringing it
   in would do; ground/imports.js reads and writes.
   In the graph the page is in: Import: copy this page for another graph (Logseq's command list, or Copy for another graph in
   the page's menu). In the graph it goes to: Import: bring in from another graph opens a page of the plugin's own, where the
   copy waits (an export pasted there is taken too). Check says, before anything is written: what comes in (green), what stands
   here already and is used or left as it is, where you have a say (each with the choice in force, which is always the one
   that changes nothing here), and what cannot come. Where Logseq would refuse the import because this graph itself holds
   something it calls invalid, that is said first, each such thing by name, with a way to it and the one mend there is.
   Import writes all of it or nothing; the line after says what came in, with Undo. */
(function () {
const G = window.PluginDoor;
const esc = text => G.esc(String(text ?? ''));
const n = (count, one, many = one + 's') => `${count} ${count === 1 ? one : many}`;
const few = (list, most = 4) => list.slice(0, most).map(one => `“${one}”`).join(', ') + (list.length > most ? ` and ${list.length - most} more` : '');
const CSS = `
.lk-imports { max-width: 46rem; margin: 0 auto; padding: 24px 16px 64px; font-size: var(--lk-line-size); line-height: var(--lk-line-lead); }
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
.lk-imports-part { display: flex; flex-direction: column; gap: 2px; padding: 8px 0 0; border-top: 1px solid var(--lk-hair); }
.lk-imports-label { color: var(--lk-quiet); font-size: var(--lk-small); font-weight: 600; }
.lk-imports-stop { font-weight: 600; }
.lk-imports-item { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; padding: 2px 0; }
.lk-imports-item > span { flex: 0 0 100%; }
.lk-imports-say { display: flex; flex-wrap: wrap; gap: 4px 8px; margin: 2px 0 0; }
.lk-imports-say .lk-btn[aria-pressed="true"] { background: var(--lk-lit); font-weight: 600; }
.lk-imports .lk-row > :is(.lk-imports-row) { grid-column: 1 / -1; }`;

G.part({
  key: 'imports', title: 'Import from another graph', about: 'A page copied in one graph and brought into another, with a look at what it would do first, and what to do where it cannot.',
  start(base) {
    base.style('imports', CSS);
    const two = v => String(v).padStart(2, '0');
    const when = at => { const d = new Date(at); return `${G.days.short(G.days.number(d), G.days.number(new Date()))}, ${two(d.getHours())}:${two(d.getMinutes())}`; };
    const dayName = day => G.days.short(Number(day), G.days.number(new Date())) || String(day);
    // What is on the page now: one export looked at (checked), or what came of bringing one in (result).
    const state = { checked: null, choices: {}, made: null, result: null, refused: null, busy: '', said: '' };

    const healthHtml = health => {
      if (!health || health.ok) return '';
      if (!health.count) return `<div class="lk-imports-part"><div class="lk-imports-stop">${esc(health.why)}</div></div>`;
      const items = health.items.map((item, i) => `<div class="lk-imports-item"><span>${esc(item.words)}</span>${item.uuid ? `<button type="button" class="lk-btn lk-low lk-i-go" data-do="open" data-uuid="${esc(item.uuid)}">Open</button>` : ''}${item.fix ? `<button type="button" class="lk-btn" data-do="mend" data-at="${i}">Take “${esc(item.fix.name)}” off it</button>` : ''}</div>`).join('');
      return `<div class="lk-imports-part"><div class="lk-imports-stop">Logseq will refuse this import, and every other, until this graph is mended.</div><div>Before it writes, Logseq checks the whole graph, and this graph holds ${health.count === 1 ? '1 thing' : health.count + ' things'} it calls invalid. That is the “validation error” it reports. Nothing is wrong with what you are bringing in.</div>${items || '<div>What they are could not be read here. Logseq wrote them into its own log in this graph’s folder (the file named db-worker-node with today’s date).</div>'}<div>Mend ${health.count === 1 ? 'it' : 'each'}, then check again. Logseq’s own “(Dev) Validate current graph” (with Developer mode on) finds them too, but it repairs by deleting what it cannot mend: export the graph first if you use it.</div><div class="lk-answers"><button type="button" class="lk-btn lk-i-reload" data-do="recheck">Check again</button></div></div>`;
    };
    const planHtml = made => {
      const parts = [];
      for (const stop of made.stops) parts.push(`<div class="lk-imports-part"><div class="lk-imports-stop">${esc(stop.words)}</div><div>${esc(stop.then)}</div></div>`);
      if (made.stops.length) return parts.join('');
      const comes = [];
      for (const page of made.news.pages.filter(one => !one.linked)) comes.push(`${page.day ? 'The journal day ' + dayName(page.day) : `The page “${page.title}”`}${page.bullets ? ', ' + n(page.bullets, 'bullet') : ''}`);
      for (const add of made.adds) comes.push(`${n(add.bullets, 'bullet')} on “${add.title}”, after what is there`);
      const linked = [...made.news.pages.filter(one => one.linked).map(one => one.title), ...made.news.named, ...made.news.days.map(dayName)];
      if (linked.length) comes.push(`${n(linked.length, 'empty page')} that ${linked.length === 1 ? 'is' : 'are'} linked or held as a value: ${few(linked)}`);
      if (made.news.tags.length) comes.push(`${n(made.news.tags.length, 'new tag')}: ${few(made.news.tags)}`);
      if (made.news.props.length) comes.push(`${n(made.news.props.length, 'new property', 'new properties')}: ${few(made.news.props)}`);
      if (comes.length) parts.push(`<div class="lk-imports-part"><div class="lk-imports-label">Comes in</div>${comes.map(line => `<div class="lk-coming">${esc(line)}</div>`).join('')}</div>`);
      for (const ask of made.asks) parts.push(`<div class="lk-imports-part"><div class="lk-imports-label">Your say</div><div>${esc(ask.words)}</div><div class="lk-imports-say" role="group" aria-label="${esc(ask.title)}">${ask.choices.map(choice => `<button type="button" class="lk-btn${choice.key === ask.chosen ? ' lk-i-tick' : ' lk-low'}" aria-pressed="${choice.key === ask.chosen}" data-do="say" data-ask="${esc(ask.key)}" data-choice="${esc(choice.key)}">${esc(choice.word)}</button>`).join('')}</div><div class="lk-ask-note">${esc(ask.choices.find(choice => choice.key === ask.chosen)?.note || '')}</div></div>`);
      const stays = [];
      if (made.same.length) stays.push(`${few(made.same)} ${made.same.length === 1 ? 'is' : 'are'} here already with every bullet of ${made.same.length === 1 ? 'it' : 'them'}: left as ${made.same.length === 1 ? 'it is' : 'they are'}.`);
      const used = [...made.used.tags, ...made.used.props].map(one => one.title);
      if (used.length) stays.push(`Used as ${used.length === 1 ? 'it stands' : 'they stand'} here, and not changed: ${few(used, 6)}.`);
      if (made.copies) stays.push(`${n(made.copies, 'thing')} in it ${made.copies === 1 ? 'has an id that is' : 'have ids that are'} taken here: ${made.copies === 1 ? 'it comes' : 'they come'} in as ${made.copies === 1 ? 'a copy' : 'copies'}, and what stands under ${made.copies === 1 ? 'that id' : 'those ids'} is not touched.`);
      if (stays.length) parts.push(`<div class="lk-imports-part"><div class="lk-imports-label">Stays as it is</div>${stays.map(line => `<div>${esc(line)}</div>`).join('')}</div>`);
      const not = [];
      if (made.left) not.push(`${n(made.left, 'value')} left out, as you chose.`);
      if (made.lost.length) not.push(`${n(made.lost.length, 'value')} ${made.lost.length === 1 ? 'points' : 'point'} at something that is in neither graph and ${made.lost.length === 1 ? 'is' : 'are'} left out (Logseq would refuse the whole import over ${made.lost.length === 1 ? 'it' : 'them'}): ${[...new Set(made.lost.map(one => `${one.property} on “${one.on}”`))].slice(0, 3).join(', ')}${made.lost.length > 3 ? ' and more' : ''}.`);
      if (made.broken.length) not.push(`${n(made.broken.length, 'bullet')} ${made.broken.length === 1 ? 'links' : 'link'} to something that is in neither graph; the link will read as an id: ${few(made.broken.map(words => words.length > 48 ? words.slice(0, 47) + '…' : words), 2)}.`);
      if (made.files.length) not.push(state.checked?.files?.length ? `${n(made.files.length, 'file')} ${made.files.length === 1 ? 'is' : 'are'} shown on it (${few(made.files, 3)}). After the import you can copy ${made.files.length === 1 ? 'it' : 'them'} over from the other graph’s folder with one press.` : `${n(made.files.length, 'file')} ${made.files.length === 1 ? 'is' : 'are'} shown on it (${few(made.files, 3)}). An export holds ${made.files.length === 1 ? 'its name' : 'their names'}, not the ${made.files.length === 1 ? 'file' : 'files'}: ${made.files.length === 1 ? 'it' : 'they'} will show as missing. To bring ${made.files.length === 1 ? 'it' : 'them'} too, copy the page with “Import: copy this page for another graph” instead of pasting.`);
      if (not.length) parts.push(`<div class="lk-imports-part"><div class="lk-imports-label">Does not come</div>${not.map(line => `<div>${esc(line)}</div>`).join('')}</div>`);
      return parts.join('');
    };
    const boxHtml = () => {
      if (state.busy) return `<div class="lk-ask" role="status"><div class="lk-ask-head">${esc(state.busy)}</div></div>`;
      if (state.result) {
        const r = state.result.receipt, first = r.open, files = r.files || [], can = files.filter(file => file.from).length;
        return `<div class="lk-ask" role="status"><div class="lk-ask-head">${esc(r.said)}</div>${state.said ? `<div>${esc(state.said)}</div>` : files.length ? `<div>${can ? `${n(files.length, 'file')} shown on it ${files.length === 1 ? 'is' : 'are'} still in the other graph’s folder.` : `${n(files.length, 'file')} shown on it did not come: an export holds only ${files.length === 1 ? 'its name' : 'their names'}.`}</div>` : ''}<div class="lk-answers">${first ? `<button type="button" class="lk-btn lk-i-go" data-do="open" data-uuid="${esc(first.uuid)}">Open “${esc(first.title)}”</button>` : ''}${can && !state.said ? `<button type="button" class="lk-btn" data-do="files">Copy the ${n(can, 'file')}</button>` : ''}<button type="button" class="lk-btn lk-low lk-i-undo" data-do="undo" data-id="${esc(r.id)}">Undo</button><button type="button" class="lk-btn lk-low" data-do="close">Done</button></div></div>`;
      }
      if (!state.checked) return '';
      const c = state.checked, made = state.made, what = c.title ? `“${c.title}”${c.from ? ' from ' + c.from : ''}` : 'The pasted export';
      if (state.refused) {
        const r = state.refused;
        return `<div class="lk-ask" role="alert"><div class="lk-ask-head">${esc(what)} was not brought in</div><div>${esc(r.words)} ${esc(r.then || '')}</div>${r.items.map(item => `<div class="lk-imports-item"><span>${esc(item.words)}</span>${item.uuid && r.ofGraph ? `<button type="button" class="lk-btn lk-low lk-i-go" data-do="open" data-uuid="${esc(item.uuid)}">Open</button>` : ''}</div>`).join('')}<div class="lk-answers"><button type="button" class="lk-btn lk-i-reload" data-do="recheck">Check again</button><button type="button" class="lk-btn lk-low" data-do="close">Close</button></div></div>`;
      }
      const well = !c.health || c.health.ok, can = well && !!made.map && !made.stops.length;
      return `<div class="lk-ask"><div class="lk-ask-head">${esc(what)}</div>${healthHtml(c.health)}${well ? '' : '<div class="lk-imports-part"><div class="lk-imports-label">Once the graph is mended</div></div>'}<div>${esc(G.imports.summary(made))}</div>${planHtml(made)}<div class="lk-answers"><button type="button" class="lk-accent" data-do="bring"${can ? '' : ' disabled'}>Import</button><button type="button" class="lk-btn lk-low" data-do="close">Cancel</button>${can ? '<span class="lk-ask-note">All of it is written, or nothing. One Undo takes it back.</span>' : ''}</div></div>`;
    };
    const draw = async el => {
      let waits = [], done = [], unread = '';
      try { [waits, done] = await Promise.all([G.carried.waiting(), G.carried.done()]); } catch (error) { unread = G.write.refused('What is kept could not be read', error, '', { quiet: true }); }
      const others = waits.filter(one => !one.here && !done.some(row => row.carried === one.id)), mine = waits.filter(one => one.here);
      const meta = row => [row.from || row.graph ? 'from ' + (row.from || row.graph) : '', row.bullets != null ? n(row.bullets, 'bullet') : '', when(row.at)].filter(Boolean).join(' · ');
      el.innerHTML = `<div class="lk-imports"><div class="lk-imports-top">Bring a page in from another graph. Nothing is written until you press Import.</div><div class="lk-imports-box">${boxHtml()}</div><div class="lk-imports-head">Waiting to be brought in</div>${unread ? `<div class="lk-imports-none">${esc(unread)}</div>` : ''}${others.map(row => `<div class="lk-row"><div class="lk-imports-row" data-id="${esc(row.id)}"><span class="lk-bul" aria-hidden="true"></span><span class="lk-imports-words">${esc(row.title)}<span class="lk-imports-when">${esc(meta(row))}</span></span><button type="button" class="lk-btn" data-do="check">Check</button><button type="button" class="lk-btn lk-low" data-do="forget">Forget</button></div></div>`).join('')}${others.length || unread ? '' : `<div class="lk-imports-none">Nothing is waiting. In the other graph, open the page and choose “Import: copy this page for another graph” in Logseq’s command list (or “Copy for another graph” in the page’s menu). Then come back here.${mine.length ? ` ${few(mine.map(one => one.title))} ${mine.length === 1 ? 'was' : 'were'} copied in this graph, and ${mine.length === 1 ? 'waits' : 'wait'} in the others.` : ''}</div>`}<div class="lk-imports-head">Or paste an export</div><textarea class="lk-imports-text" spellcheck="false" placeholder="What Logseq’s “Export page EDN data” copied" aria-label="An export to bring in"></textarea><div class="lk-answers"><button type="button" class="lk-btn" data-do="paste">Check</button></div>${done.length ? `<div class="lk-imports-head">Brought into this graph</div>${done.map(row => `<div class="lk-row"><div class="lk-imports-row" data-id="${esc(row.id)}"><span class="lk-bul" aria-hidden="true"></span><span class="lk-imports-words">${esc(row.title)}<span class="lk-imports-when">${esc(meta(row))}</span></span><button type="button" class="lk-btn lk-low lk-i-undo" data-do="undo">Undo</button><button type="button" class="lk-btn lk-low" data-do="letgo">Let go</button></div></div>`).join('')}` : ''}</div>`;
    };
    const open = el => {
      const box = () => el.querySelector('.lk-imports-box');
      const show = () => { const at = box(); if (at) at.innerHTML = boxHtml(); };
      const reset = () => { Object.assign(state, { checked: null, choices: {}, made: null, result: null, refused: null, busy: '', said: '' }); };
      const look = async source => {
        reset(); state.busy = 'Reading it, and this graph…'; show();
        try { state.checked = await G.carried.check(source); state.made = state.checked.made; }
        catch (error) { state.busy = ''; show(); G.write.refused('It cannot be brought in', error); return; }
        state.busy = ''; show(); box()?.scrollIntoView({ block: 'nearest' });
      };
      const recheck = async () => {
        if (!state.checked) return;
        state.busy = 'Checking this graph again…'; state.refused = null; show();
        try { state.checked.health = await G.carried.health(); } catch (error) { G.write.refused('The graph could not be checked', error); }
        state.busy = ''; show();
      };
      const undo = async (id, holder) => {
        const go = async () => { try { G.say(await G.carried.undo(id)); } catch (error) { G.write.refused('It could not be taken back', error); } reset(); draw(el); };
        if (state.result?.receipt.id === id && G.carried.whole(id)) return go();
        G.ask.gone(holder, { words: 'Take this import back?', note: 'The pages it made go to Logseq’s Recycle, and the bullets it added that still read the same are deleted. Tags and properties it made stay.', yes: 'Take back', take: go });
      };
      el.onclick = async event => {
        const press = event.target.closest('[data-do]'), what = press?.dataset.do;
        if (!what || state.busy) return;
        const line = press.closest('.lk-imports-row'), id = press.dataset.id || line?.dataset.id || '';
        if (what === 'check') look({ id });
        else if (what === 'paste') { const text = el.querySelector('.lk-imports-text')?.value || ''; if (text.trim()) look({ text }); else G.say('Paste an export first: what Logseq’s “Export page EDN data” copied in the other graph.'); }
        else if (what === 'forget') { try { await G.carried.dropped(id); } catch (error) { G.write.refused('It was not forgotten', error); } draw(el); }
        else if (what === 'letgo') { try { await G.carried.letGo(id); } catch (error) { G.write.refused('It was not let go', error); } draw(el); }
        else if (what === 'undo') undo(id, line?.parentElement || box());
        else if (what === 'close') { reset(); draw(el); }
        else if (what === 'open') G.touch.open(press.dataset.uuid);
        else if (what === 'recheck') recheck();
        else if (what === 'say') { state.choices[press.dataset.ask] = press.dataset.choice; state.made = state.checked.again(state.choices); show(); }
        else if (what === 'mend') {
          const item = state.checked?.health?.items?.[Number(press.dataset.at)];
          if (!item?.fix) return;
          try { await G.carried.mend(item.fix); G.say(`“${item.fix.name}” is taken off it. Logseq’s Undo puts it back.`); } catch (error) { G.write.refused('It was not mended', error); }
          recheck();
        }
        else if (what === 'files') { try { const got = await G.carried.files(state.result.receipt.id); state.said = [got.copied ? `${n(got.copied, 'file')} copied into this graph.` : '', got.there ? `${n(got.there, 'file')} already here.` : '', got.missing.length ? `Not found in the other graph’s folder: ${few(got.missing)}.` : ''].filter(Boolean).join(' ') || 'There was no file to copy.'; } catch (error) { G.write.refused('The files were not copied', error); } show(); }
        else if (what === 'bring') {
          const checked = state.checked, made = state.made;
          state.busy = 'Bringing it in…'; show();
          let got = null;
          try { got = await G.carried.bring(checked, made); } catch (error) { state.busy = ''; show(); G.write.refused('It was not brought in', error, 'Nothing was written.'); return; }
          state.busy = '';
          if (got.ok) { state.result = got; state.checked = null; await draw(el); }
          else { state.refused = got; if (got.ofGraph) state.checked.health = { ok: false, count: got.items.length, items: got.items, why: '' }; show(); }
        }
      };
      draw(el);
    };
    const page = G.touch.page('lk-imports', 'Import from another graph', open);
    base.onStop(page.off);
    const copy = async asked => {
      // what was pressed on; else the bullet being written or picked; else the page on screen (a bullet not yet in the graph names no page)
      const from = [...new Set([asked?.page, asked?.uuid, G.touch.actingNode(), G.touch.openPage()].filter(Boolean))];
      if (!from.length) { G.say('Open the page to copy first.', 'warning'); return; }
      try {
        let got = null, none = null;
        for (const at of from) { try { got = await G.carried.carry(at); break; } catch (error) { if (!error?.none) throw error; none = error; } }
        if (!got) throw none;
        G.say(`“${got.title}” is ready (${n(got.bullets, 'bullet')}${got.files ? ', ' + n(got.files, 'file') : ''}). Open the other graph and choose “Import: bring in from another graph”.`, 'success');
      } catch (error) { G.write.refused('The page was not copied', error); }
    };
    G.touch.command('lk-imports-copy', 'Import: copy this page for another graph', () => copy());
    G.touch.command('lk-imports', 'Import: bring in from another graph', page.open);
    G.touch.menuItem('Copy for another graph', copy);
  },
});
})();
