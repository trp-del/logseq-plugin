/* ARRIVING: Todo. Your open tasks in one list, in a section of the right sidebar and on a page of its own: Today (what is due today or was due before
   it), Coming up, Any time. A line at the top adds a task to today's journal. The rows are the one line (node/line.js): the
   circle sets a status, a press opens the task in place, and a task that is done leaves the list. */
(function () {
const G = window.PluginDoor;
const ENDED = /^(done|canceled|cancelled)$/;
const doneNames = () => String(G.setting('finishedNames') || '').split(',').map(name => name.trim()).filter(Boolean);   // statuses that count as done (Calm look's setting)
const CHECK = 'M5 12l5 5l10 -10';   // a checkmark, as Logseq's own line icons are drawn
G.part({
  key: 'todo', title: 'Todo', about: 'Your open tasks, in the right sidebar and on a page of their own. Todo in Logseq’s ··· menu opens the sidebar’s; g then d opens the page.',
  start(base) {
    /* As before the rebuild (the owner, 25 November 2026): the words a size smaller than a page's, each group under a small bold word, a
       task's day at the right end and red once it has passed, the line on top with a + that adds a task and narrows the list
       to what is typed. */
    base.style('todo', `
.lk-todo { padding: 4px 4px 16px 10px; font-size: var(--lk-line-size); line-height: var(--lk-line-lead); }
.lk-todo .lk-list { margin-top: 14px; }
.lk-todo .lk-rows > .lk-row + .lk-row { margin-top: 10px; }   /* room between one task and the next (the owner, 6 December 2026, marked in red between the tasks) */
.lk-todo > .lk-time { margin: 0 0 2px; }
.lk-todo .lk-add { align-items: baseline; flex-wrap: wrap; }
/* The line's words are never cut: the line is at least as wide as they are, and where the two choices find no room beside it
   (the sidebar, a narrow window) they go under it, at its right end (F169: "Add or fin"). */
.lk-todo .lk-add .lk-field { flex: 1 0 auto; field-sizing: content; max-width: 100%; }
/* Narrower than 200 (both sidebars open in a small window) the words take the room first: a row reaches the page's own edge, over
   the list's 4 of room at its right ("Vanguard", 58.9, broke inside the word on a line of 58). */
@container lk-list (max-width: 200px) { .lk-todo .lk-rows > .lk-row { margin-right: -4px; } }
.lk-todo-hint { flex: none; margin-left: 8px; color: var(--lk-off); font-size: var(--lk-small); white-space: nowrap; }
.lk-todo-hint:empty { display: none; }
/* On its own page the list keeps a reading width and stands in the middle. */
.lk-page[data-page="lk-todo-page"] { max-width: var(--lk-list-page); --lk-ground: var(--lk-page); }   /* the line on top, which stays in view, on the page's own ground: the rows scrolled under it showed through it */
/* What is listed and how it is grouped: two quiet words at the end of the line on top, since they change every group. */
.lk-todo-view { flex: 0 1 auto; min-width: 0; max-width: 100%; margin-left: auto; }
.lk-todo-view > div { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 2px; }   /* where the two do not fit side by side (both sidebars open in a small window), the second goes under the first, inside the page (F222: By day ran 6 past the main page) */
.lk-todo-view .lk-change.on { color: var(--lk-text); }   /* a choice other than the usual one is in the words' ink */
.lk-todo .lk-add .lk-field { padding-left: 22px; background: linear-gradient(var(--lk-off), var(--lk-off)) no-repeat 3px 50% / 11px 1.2px, linear-gradient(var(--lk-off), var(--lk-off)) no-repeat 8px 50% / 1.2px 11px; }`);
    const PRIORITIES = ['Urgent', 'High', 'Medium', 'Low'];
    const refused = what => error => G.write.refused(what, error, 'The task was not changed.');
    // What is listed (the statuses left out), how it is grouped and sorted and where a task's day stands are kept for the next
    // time, on this Mac, by the one keeper of what the window remembers.
    const kept = { by: G.touch.kept('lk.todo-by', 'day'), sort: G.touch.kept('lk.todo-sort', 'day'), out: G.touch.kept('lk.todo-out', []), ended: G.touch.kept('lk.todo-ended', []), dayAt: G.touch.kept('lk.todo-date-at', 'end'), shows: G.touch.kept('lk.todo-shows', 'All open') };   // shows: the words of the first choice as last drawn, so they stand from the first moment
    // The one list, drawn the same in the sidebar's section and on the page of its own.
    const draw = holder => {
      const doc = holder.ownerDocument;
      holder.classList.add('lk-todo');
      holder.innerHTML = '<div class="lk-time" hidden></div><div class="lk-todo-view"><div><button type="button" class="lk-change" data-of="show"></button><button type="button" class="lk-change" data-of="by"></button></div></div><div class="lk-rel"></div>';
      const timeEl = holder.children[0], viewEl = holder.children[1];
      // A day said in the words ("by friday") becomes the task's Deadline and leaves the words; it is said at the line's right before Return.
      const offAdd = G.node.adder(holder, 'Add or find a todo', async words => {
        const read = G.todo.dayIn(words, G.days.number(new Date())), made = await G.write.addTask(read ? read.words : words, read ? read.day : 0);
        doc.defaultView.setTimeout(() => narrow(true), 0);   // the line empties without a key: the list is whole again with the new task in it, and the day said at its right goes
        return made;
      }, 'The task could not be added');
      const field = holder.firstElementChild.firstElementChild, hint = doc.createElement('span'); hint.className = 'lk-todo-hint'; field.after(hint); hint.after(viewEl);
      /* Where the line has less room than its words need (both sidebars open in a small window), they read "Add or find", whole,
         and never "Add or find a t" cut at the field's end. */
      const WORDS = 'Add or find a todo', SHORT = 'Add or find', measure = doc.createElement('canvas').getContext('2d');
      const fit = () => { const line = field.parentElement, look = doc.defaultView.getComputedStyle(field), room = line.clientWidth - (parseFloat(doc.defaultView.getComputedStyle(line).paddingLeft) || 0);
        measure.font = `${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
        const want = room < measure.measureText(WORDS).width + (parseFloat(look.paddingLeft) || 0) + (parseFloat(look.paddingRight) || 0) ? SHORT : WORDS;
        if (field.placeholder !== want) field.placeholder = want; };
      const sized = doc.defaultView.ResizeObserver ? new doc.defaultView.ResizeObserver(fit) : null; sized?.observe(field.parentElement); fit();
      // What is typed in that line narrows the list to the tasks holding every word of it (G.todo.holding: a link is read as the
      // name of its node, so a task is found by a name it links); Return still adds it as a new task.
      let typed = '';
      const BY = { day: 'By day', page: 'By page', parent: 'By parent', tag: 'By tag', priority: 'By priority', status: 'By status' };
      let by = BY[kept.by.get()] ? kept.by.get() : 'day', sort = kept.sort.get() === 'name' ? 'name' : 'day', out = new Set([].concat(kept.out.get() || [])), ended = new Set([].concat(kept.ended.get() || []));   // ended: the finished statuses listed all the same
      let dayAt = kept.dayAt.get() === 'start' ? 'start' : 'end';   // where a task's day stands: 'start' or 'end' of its line
      let held = new Set();   // every open task, listed or not
      /* The two choices say their words from the first moment, as last drawn: they came only with the first reading, and the
         field beside them gave them 90 points of its width a third of a second after the page opened. */
      { const [showEl, byEl] = viewEl.firstElementChild.children, shows = out.size || ended.size ? String(kept.shows.get() || 'All open') : 'All open';
        showEl.textContent = shows; showEl.classList.toggle('on', shows !== 'All open'); byEl.textContent = BY[by]; byEl.classList.toggle('on', by !== 'day' || sort !== 'day'); }
      /* What the graph holds is asked for when it may have changed (the list reads again by itself at a change), when what is
         listed or how it is grouped is chosen, and when the day turns over. Narrowing the list to the words typed asks nothing:
         it shapes the last reading again (narrow says so in fresh, which the list's next reading takes; the list reads at once). */
      let got = null, fresh = true;
      const gather = async () => {
        const [all, statuses] = await Promise.all([G.read.tasks(doneNames(), [...ended]), G.read.statuses()]);
        const titleOf = new Map(statuses.map(status => [status.id, status.title])), listed = all.filter(task => !out.has(titleOf.get(task.status) || ''));
        // Where each task sits: its page, then the bullet it is under. Said under a task's words, except what the group's own heading says.
        const sits = await G.read.where(listed.map(task => task.id));
        // The names of the nodes linked in a task's words and in the words of where it sits: a link reads as its name, never as its id.
        const names = await G.read.names([...new Set([...listed.map(task => task.words), ...[...sits.values()].flat().map(step => step.words)].flatMap(G.words.named))]);
        return { all, statuses, titleOf, listed, sits, names };
      };
      const read = async () => {
        if (fresh || !got) { const asked = got = gather(); asked.catch(() => { if (got === asked) got = null; }); }   // a reading that failed is not kept
        fresh = true;
        const { all, statuses, titleOf, listed, sits, names } = await got, today = G.days.number(new Date());
        held = new Set(all.map(task => task.uuid));
        /* Every status in the menu, in Logseq's order (the owner, 6 December 2026: "let us see more statuses"): the open ones
           listed unless left out, the finished ones (Done, Canceled, those named in Calm look) only once ticked. */
        const doneSet = new Set(doneNames().map(name => name.toLowerCase())), isEnded = status => ENDED.test(status.name) || doneSet.has(status.title.toLowerCase());
        const open = statuses.map(status => ({ ...status, ended: isEnded(status) }));
        const typedIn = G.todo.holding(listed, typed, names);
        const endedIds = new Set(open.filter(status => status.ended).map(status => status.id));   // the finished statuses: a task in one is never late   // the tasks the typed words leave in the list
        // The strip of time: every task the list shows that has a day, a late one in red; a press on a dot goes to its line (F254).
        const dots = typedIn.filter(task => task.day).map(task => ({ day: task.day, title: G.words.plain(task.words, names), uuid: task.uuid, late: task.day < today && !endedIds.has(task.status) }));
        timeEl.hidden = dots.length < 5;   // a strip of two or three dots says less than the lines under it
        if (dots.length >= 5) G.timeline.strip(timeEl, dots, today, dot => { const line = holder.querySelector(`.lk-row[data-uuid="${dot.uuid}"] > .lk-line`); if (line) { line.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); line.focus({ preventScroll: true }); } });
        const on = status => status.ended ? ended.has(status.title) : !out.has(status.title);
        const left = open.filter(status => !status.ended && !on(status)), shown = open.filter(on), more = shown.filter(status => status.ended);
        const [showEl, byEl] = viewEl.firstElementChild.children;
        showEl.textContent = left.length ? (shown.length <= 2 ? shown.map(status => status.title).join(', ') : `${shown.length} statuses`) : more.length ? (more.length <= 2 ? `All open, ${more.map(status => status.title).join(', ')}` : `${shown.length} statuses`) : 'All open'; showEl.classList.toggle('on', !!(left.length || more.length)); if (kept.shows.get() !== showEl.textContent) kept.shows.set(showEl.textContent);
        byEl.textContent = BY[by]; byEl.classList.toggle('on', by !== 'day' || sort !== 'day');
        showEl.lkOpen = open;
        // ended: a finished task listed all the same (Done ticked in Show) is never late, its day never red (the owner, 7 December 2026: "it keeps dates red when they have been completed").
        const tasks = typedIn.map(task => { const at = sits.get(task.id) || []; return { ...task, ended: endedIds.has(task.status), at, where: by === 'page' ? at.slice(1) : by === 'parent' ? [] : at.slice(0, 1).filter(step => !step.day) }; });   // a journal is only a day, and a task says one day: its own
        if (by === 'day') return G.todo.groups(tasks, today, sort);
        if (by === 'status') return G.todo.by('status', tasks, today, task => titleOf.get(task.status) || '', statuses.map(status => status.title), sort);
        if (by === 'tag') return G.todo.by('tag', tasks, today, task => task.tag && task.tag !== 'Task' ? task.tag : '', [], sort);
        if (by === 'priority') return G.todo.by('priority', tasks, today, task => task.priority, PRIORITIES, sort);
        if (by === 'parent') return G.todo.by('parent', tasks, today, task => G.todo.under('parent', task, names), [], sort);
        return G.todo.by('page', tasks, today, task => G.todo.under('page', task, names), [], sort);
      };
      // A task's right-click: its priority and its deadline, each from a short list, with the way back at the task's line.
      const more = (row, at) => {
        const uuid = row.dataset.uuid, change = write => G.undo.after(uuid, write);
        const task = async () => (await G.read.tasks(doneNames())).find(one => one.uuid === uuid) || {};
        const today = G.days.number(new Date());
        return [{ gap: true },
          { word: 'Priority…', take: async () => { const now = (await task()).priority; G.menu(at, [...PRIORITIES.map(word => ({ word, on: word === now, take: () => change(G.write.setPriority(uuid, word)).catch(refused('The priority could not be set')) })),
            ...(now ? [{ gap: true }, { word: 'Remove priority', take: () => change(G.write.setPriority(uuid, '')).catch(refused('The priority could not be taken off')) }] : [])]); } },
          { word: 'Deadline…', take: async () => { const now = await task(), has = now.dayFrom === 'Deadline' ? now.day : 0;
            G.menu(at, [...[['Today', today], ['Tomorrow', G.days.shift(today, 1)], ['Next week', G.todo.nextWeek(today)]].map(([word, to]) => ({ word, value: G.days.short(to, today) || '', on: has === to, take: () => change(G.write.setDeadline(uuid, to)).catch(refused('The deadline could not be set')) })),
              ...(has ? [{ gap: true }, { word: 'Remove deadline', take: () => change(G.write.setDeadline(uuid, 0)).catch(refused('The deadline could not be taken off')) }] : [])]); } }];
      };
      if (!holder.closest('.lk-page')) G.node.arrive(holder, holder.lastElementChild);   // in the sidebar, what is under Todo does not jump when the tasks come in
      const list = G.node.listing(holder.lastElementChild, read, { few: 30, none: 'No open tasks', dayStart: () => dayAt === 'start', more, leaves: uuid => !held.has(uuid) });
      const narrow = anew => {   // anew: the graph was written to (a task added), so it is read again
        const now = field.value.trim().toLowerCase(), said = G.todo.dayIn(field.value, G.days.number(new Date()));
        hint.textContent = said ? G.days.short(said.day) : '';   // a day is written one way everywhere
        if (now !== typed) { typed = now; fresh = anew === true; list.again(); }
      };
      const onTyped = () => narrow(false);
      field.addEventListener('input', onTyped); field.addEventListener('keyup', onTyped);
      const onView = event => {
        const button = event.target.closest('button'); if (!button) return;
        if (button.dataset.of === 'by') return void G.menu(button, [{ group: 'Group by' }, ...Object.entries(BY).map(([key, word]) => ({ word: word.slice(3, 4).toUpperCase() + word.slice(4), on: key === by, take: () => { by = key; kept.by.set(by); list.again(); } })),
          { gap: true }, { group: 'Sort by' }, ...[['day', 'Day'], ['name', 'Name']].map(([key, word]) => ({ word, on: key === sort, take: () => { sort = key; kept.sort.set(sort); list.again(); } })),
          { gap: true }, ...G.listview.dayPlaces(dayAt === 'start', start => { dayAt = start ? 'start' : 'end'; kept.dayAt.set(dayAt); list.again(); })]);
        const open = button.lkOpen || [], on = status => status.ended ? ended.has(status.title) : !out.has(status.title);
        const flip = status => {   // the last one listed cannot be left out
          const title = status.title, last = open.filter(on).length <= 1 && on(status);
          if (status.ended) { if (ended.has(title)) { if (!last) ended.delete(title); } else ended.add(title); kept.ended.set([...ended]); }
          else { if (out.has(title)) out.delete(title); else if (!last) out.add(title); kept.out.set([...out]); }
          list.again();
        };
        const line = status => ({ word: status.title, icon: G.touch.statusIcon(status.icon), on: on(status), take: () => flip(status) });
        const fin = open.filter(status => status.ended);
        G.menu(button, [{ group: 'Show' }, ...open.filter(status => !status.ended).map(line), ...(fin.length ? [{ gap: true }, ...fin.map(line)] : []),
          ...(out.size || ended.size ? [{ gap: true }, { word: 'All open', take: () => { out = new Set(); ended = new Set(); kept.out.set([]); kept.ended.set([]); list.again(); } }] : [])]);
      };
      viewEl.addEventListener('click', onView);
      // The day turns over while the window stays open: read again when it does.
      let today = G.days.number(new Date());
      const tick = doc.defaultView.setInterval(() => { const now = G.days.number(new Date()); if (now !== today) { today = now; list.again(); } }, 60000);
      return () => { sized?.disconnect(); doc.defaultView.clearInterval(tick); viewEl.removeEventListener('click', onView); field.removeEventListener('input', onTyped); field.removeEventListener('keyup', onTyped); offAdd(); list.off(); };
    };
    // In the sidebar from Logseq's ··· menu; in the middle of the window, a page of its own, from the command or g then d.
    const section = G.touch.section('lk-todo', 'Todo', draw, CHECK), page = G.touch.page('lk-todo-page', 'Todo', draw);
    base.onStop(section.off); base.onStop(page.off);
    G.touch.command('lk-todo', 'Todo', page.open, 'g d');
    G.touch.command('lk-todo-side', 'Todo in the sidebar', section.open);
  },
});
})();
