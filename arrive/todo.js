/* ARRIVING: Todo. Your open tasks in one list, in a section of the right sidebar and on a page of its own: Today (what is due today or was due before
   it), Coming up, Any time. A line at the top adds a task to today's journal. The rows are the one line (node/line.js): the
   circle sets a status, a press opens the task in place, and a task that is done leaves the list. */
(function () {
const G = window.PluginDoor;
const ENDED = /^(done|canceled|cancelled)$/;
const doneNames = () => String(G.setting('finishedNames') || '').split(',').map(name => name.trim()).filter(Boolean);   // statuses that count as done (Calm look's setting)
const CHECK = 'M5 12l5 5l10 -10';   // a checkmark, as Logseq's own line icons are drawn
G.part({
  settings: [{ key: 'todoPickOn', type: 'boolean', default: true, title: 'Offer a pick for the day', description: 'The first time Todo opens on a new day, while Now is empty, it offers what is overdue, what is due today and each project’s next step under “What for today?”. A press on a line adds it to Now; Done puts the pick away until tomorrow. Nothing is added for you.' }],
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
/* Now's word at a task's right end, past its day (the owner, 16 December 2026: "A, the word Now"): room kept for it on every row,
   so nothing moves when it comes; it shows under the pointer or on the line in focus, grey to add, in the chosen blue to take out. */
.lk-todo .lk-rows > .lk-row { position: relative; padding-right: 38px; }
.lk-todo .lk-row > .lk-end { position: absolute; right: 0; top: 4px;   /* 4: on the baseline of the day beside it (measured: at 2 it stood 2 higher) */ line-height: 24px; padding: 0; border: 0; background: none; font: inherit; font-size: var(--lk-small); color: var(--lk-off); cursor: pointer; visibility: hidden; }
.lk-todo .lk-row:hover > .lk-end, .lk-todo .lk-row:focus-within > .lk-end { visibility: visible; }
.lk-todo .lk-row > .lk-end:hover { color: var(--lk-text); }
.lk-todo .lk-row > .lk-end.lk-on, .lk-todo .lk-row > .lk-end.lk-on:hover { color: var(--lk-chosen); }
.lk-todo .lk-row[data-open="1"] > .lk-end { display: none; }
.lk-todo .lk-add .lk-field { padding-left: 22px; background: linear-gradient(var(--lk-off), var(--lk-off)) no-repeat 3px 50% / 11px 1.2px, linear-gradient(var(--lk-off), var(--lk-off)) no-repeat 8px 50% / 1.2px 11px; }`);
    const PRIORITIES = ['Urgent', 'High', 'Medium', 'Low'];
    const refused = what => error => G.write.refused(what, error, 'The task was not changed.');
    // What is listed (the statuses left out), how it is grouped and sorted and where a task's day stands are kept for the next
    // time, on this Mac, by the one keeper of what the window remembers.
    const kept = { by: G.touch.kept('lk.todo-by', 'day'), sort: G.touch.kept('lk.todo-sort', 'day'), out: G.touch.kept('lk.todo-out', []), ended: G.touch.kept('lk.todo-ended', []), dayAt: G.touch.kept('lk.todo-date-at', 'end'), shows: G.touch.kept('lk.todo-shows', 'All open'), nowOnly: G.touch.kept('lk.todo-now-only', false), pick: G.touch.kept('lk.todo-pick', null) };   // shows: the words of the first choice as last drawn, so they stand from the first moment
    /* Now (the owner, 16 December 2026): a task in it holds the checkbox property Now, ticked. Put in or taken out from the word at
       its right end, the key n, or its right-click; finishing it takes it out. Every Todo drawn reads again after a change. */
    /* The day's pick (the owner's page "Todo: projects and now", idea 7; "finish the two Todo ideas", 17 December 2026): offered
       from the first time Todo is read on a new day with nothing in Now, until Done is pressed or the day ends. A day that
       begins with tasks in Now offers none. Kept on this Mac: { day, on }. */
    const pickOn = (today, nowEmpty) => { let at = kept.pick.get(); if (!at || at.day !== today) { at = { day: today, on: nowEmpty }; kept.pick.set(at); } return !!at.on && G.setting('todoPickOn') !== false; };
    const lists = new Set(), shared = { plan: { projects: new Map(), of: new Map(), now: new Set() }, idOf: new Map() };
    const projectsNow = () => [...shared.plan.projects.values()];
    let pointed = null;   // the row of a Todo under the pointer, for the key n pressed outside the list's own lines
    const inNow = async uuid => { const [one] = await G.read.byUuids([uuid]); return !!one && (await G.read.plans([one.id])).now.has(one.id); };
    const flipNow = async (uuid, want) => {
      const on = want ?? !(await inNow(uuid));
      await G.undo.after(uuid, G.write.setNow(uuid, on)).catch(refused(on ? 'The task could not be added to Now' : 'The task could not be taken out of Now'));
      for (const list of lists) list.again();
    };
    // The key n where no line of Todo has the keys: the task under the pointer in a Todo, else the tasks selected on a page.
    G.touch.command('lk-todo-now', 'Add to Now, or take out', async () => {
      if (pointed?.isConnected && pointed.dataset.uuid) return flipNow(pointed.dataset.uuid);
      const chosen = G.touch.actingBlocks();
      if (!chosen.length) return;
      const tasks = (await G.read.byUuids(chosen)).filter(node => node.status).map(node => node.uuid);
      if (!tasks.length) return;
      const on = !(await Promise.all(tasks.map(inNow))).every(Boolean);   // several: all put in, unless all are in already
      for (const uuid of tasks) await flipNow(uuid, on);
    }, 'n');
    /* Is project on the page in view (a tag's page too), or on the bullet selected: ticked, or the tick taken off (the owner, 16
       December 2026: "Is project"). The checkbox shows on the page, so no message says it. */
    G.touch.command('lk-is-project', 'Is project: tick or untick this page', async () => {
      const uuid = await G.touch.actingNode();
      if (!uuid) return;
      const [one] = await G.read.byUuids([uuid]), plans = await G.read.plans([]);
      const on = !(one && plans.isProject && (await G.read.q(`[:find ?b :where [?b :block/uuid #uuid "${String(uuid).toLowerCase()}"] [?b :${plans.isProject} true]]`)).length);
      await G.undo.after(uuid, G.write.setIsProject(uuid, on)).catch(refused(on ? 'It could not be made a project' : 'It could not be taken out of the projects'));
      for (const list of lists) list.again();
    });
    /* Finishing a task takes it out of Now (the owner, 16 December 2026: "yes, untick Now when it's done"): after any change,
       a task still ticked whose status is a finished one is unticked. */
    base.onStop(G.node.follow(async () => {
      const statuses = await G.read.statuses(), doneSet = new Set(doneNames().map(name => name.toLowerCase()));
      const shut = statuses.filter(status => ENDED.test(status.name) || doneSet.has(status.title.toLowerCase())).map(status => status.id);
      for (const uuid of await G.read.nowFinished(shut).catch(() => [])) await G.write.setNow(uuid, false).catch(error => console.warn('Logseq Plugin: a finished task stayed in Now', error));
    }));
    // The one list, drawn the same in the sidebar's section and on the page of its own.
    const draw = holder => {
      const doc = holder.ownerDocument;
      holder.classList.add('lk-todo');
      holder.innerHTML = '<div class="lk-time" hidden></div><div class="lk-todo-view"><div><button type="button" class="lk-change" data-of="show"></button><button type="button" class="lk-change" data-of="by"></button></div></div><div class="lk-rel"></div>';
      const timeEl = holder.children[0], viewEl = holder.children[1];
      // A day said in the words ("by friday") becomes the task's Deadline and leaves the words; it is said at the line's right before Return.
      const offAdd = G.node.adder(holder, 'Add or find a todo', async words => {
        const read = G.todo.dayIn(words, G.days.number(new Date())), rest = read ? read.words : words;
        // A project said after "for" puts the new task in it, as a day said becomes its Deadline (core/todo.js projectIn).
        const named = G.todo.projectIn(rest, projectsNow()), made = await G.write.addTask(named ? named.words : rest, read ? read.day : 0);
        if (named && made) await G.write.taskOf(made, named.project.id).catch(refused('The task was added, but not put in its project'));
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
      const BY = { day: 'By day', project: 'By project', page: 'By page', parent: 'By parent', tag: 'By tag', priority: 'By priority', status: 'By status' };
      let by = BY[kept.by.get()] ? kept.by.get() : 'day', sort = kept.sort.get() === 'name' ? 'name' : 'day', out = new Set([].concat(kept.out.get() || [])), ended = new Set([].concat(kept.ended.get() || []));   // ended: the finished statuses listed all the same
      let dayAt = kept.dayAt.get() === 'start' ? 'start' : 'end';   // where a task's day stands: 'start' or 'end' of its line
      let held = new Set();   // every open task, listed or not
      let nowOnly = kept.nowOnly.get() === true;   // Show: Now only
      let plan = { projects: new Map(), of: new Map(), now: new Set() }, idOf = new Map();   // the last reading's projects and Now; uuid -> id
      /* The two choices say their words from the first moment, as last drawn: they came only with the first reading, and the
         field beside them gave them 90 points of its width a third of a second after the page opened. */
      { const [showEl, byEl] = viewEl.firstElementChild.children, shows = out.size || ended.size ? String(kept.shows.get() || 'All open') : 'All open';
        showEl.textContent = nowOnly ? 'Now' : shows; showEl.classList.toggle('on', nowOnly || shows !== 'All open'); byEl.textContent = BY[by]; byEl.classList.toggle('on', by !== 'day' || sort !== 'day'); }
      /* What the graph holds is asked for when it may have changed (the list reads again by itself at a change), when what is
         listed or how it is grouped is chosen, and when the day turns over. Narrowing the list to the words typed asks nothing:
         it shapes the last reading again (narrow says so in fresh, which the list's next reading takes; the list reads at once). */
      let got = null, fresh = true;
      const gather = async () => {
        const [all, statuses] = await Promise.all([G.read.tasks(doneNames(), [...ended]), G.read.statuses()]);
        const titleOf = new Map(statuses.map(status => [status.id, status.title])), listed = all.filter(task => !out.has(titleOf.get(task.status) || ''));
        // Where each task sits: its page, then the bullet it is under. Said under a task's words, except what the group's own heading says.
        const [sits, plans] = await Promise.all([G.read.where(listed.map(task => task.id)), G.read.plans(all.map(task => task.id))]);
        // The names of the nodes linked in a task's words and in the words of where it sits: a link reads as its name, never as its id.
        const names = await G.read.names([...new Set([...listed.map(task => task.words), ...[...sits.values()].flat().map(step => step.words), ...[...plans.projects.values()].map(project => project.words)].flatMap(G.words.named))]);
        /* By project, a project's head says how far along it is ("2 of 6 done"): its finished tasks are counted, read only for
           that grouping, and lightly (their status and their project, nothing else of them). */
        const doneSet = new Set(doneNames().map(name => name.toLowerCase())), shut = statuses.filter(status => ENDED.test(status.name) || doneSet.has(status.title.toLowerCase()));
        const over = by === 'project' && shut.length && plans.projects.size ? await G.read.shutTasks(shut.map(status => status.id)).catch(() => []) : [];
        const overOf = over.length ? (await G.read.plans(over.map(([id]) => id))).of : new Map(), dropped = new Set(shut.filter(status => /^cancel/.test(status.name)).map(status => status.id));
        const finished = over.map(([id, status]) => ({ id, state: dropped.has(status) ? 'out' : 'done', project: overOf.get(id) || 0 }));
        return { all, statuses, titleOf, listed, sits, names, plans, finished };
      };
      const read = async () => {
        if (fresh || !got) { const asked = got = gather(); asked.catch(() => { if (got === asked) got = null; }); }   // a reading that failed is not kept
        fresh = true;
        const { all, statuses, titleOf, listed, sits, names, plans, finished } = await got, today = G.days.number(new Date());
        held = new Set(all.map(task => task.uuid)); plan = plans; idOf = new Map(all.map(task => [task.uuid, task.id])); shared.plan = plans; shared.idOf = idOf;
        /* Every status in the menu, in Logseq's order (the owner, 6 December 2026: "let us see more statuses"): the open ones
           listed unless left out, the finished ones (Done, Canceled, those named in Calm look) only once ticked. */
        const doneSet = new Set(doneNames().map(name => name.toLowerCase())), isEnded = status => ENDED.test(status.name) || doneSet.has(status.title.toLowerCase());
        const open = statuses.map(status => ({ ...status, ended: isEnded(status) }));
        const typedIn = G.todo.holding(nowOnly ? listed.filter(task => plans.now.has(task.id)) : listed, typed, names);
        const endedIds = new Set(open.filter(status => status.ended).map(status => status.id));   // the finished statuses: a task in one is never late   // the tasks the typed words leave in the list
        // The strip of time: every task the list shows that has a day, a late one in red; a press on a dot goes to its line (F254).
        const dots = typedIn.filter(task => task.day).map(task => ({ day: task.day, title: G.words.plain(task.words, names), uuid: task.uuid, late: task.day < today && !endedIds.has(task.status) }));
        timeEl.hidden = dots.length < 5;   // a strip of two or three dots says less than the lines under it
        if (dots.length >= 5) G.timeline.strip(timeEl, dots, today, dot => { const line = holder.querySelector(`.lk-row[data-uuid="${dot.uuid}"] > .lk-line`); if (line) { line.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); line.focus({ preventScroll: true }); } });
        const on = status => status.ended ? ended.has(status.title) : !out.has(status.title);
        const left = open.filter(status => !status.ended && !on(status)), shown = open.filter(on), more = shown.filter(status => status.ended);
        const [showEl, byEl] = viewEl.firstElementChild.children;
        showEl.textContent = nowOnly ? 'Now' : left.length ? (shown.length <= 2 ? shown.map(status => status.title).join(', ') : `${shown.length} statuses`) : more.length ? (more.length <= 2 ? `All open, ${more.map(status => status.title).join(', ')}` : `${shown.length} statuses`) : 'All open'; showEl.classList.toggle('on', nowOnly || !!(left.length || more.length)); if (!nowOnly && kept.shows.get() !== showEl.textContent) kept.shows.set(showEl.textContent);
        byEl.textContent = BY[by]; byEl.classList.toggle('on', by !== 'day' || sort !== 'day');
        showEl.lkOpen = open;
        /* A task's project (the owner, 16 December 2026): said under its words in place of the page it sits on, so what a task
           is for shows without grouping by it; a group that already says it (By project, a page that is the project) does not. */
        const projectOf = task => plans.projects.get(plans.of.get(task.id)) || null;
        // Not said again under a task whose own words link it: "Call the bank about Refinance review" needs no second Refinance review.
        const said = (project, task) => G.words.named(task.words).includes(project.uuid) ? [] : [{ uuid: project.uuid, words: project.words }];
        const place = (task, at) => { const project = projectOf(task);
          if (by === 'page') return at.slice(1);
          if (by === 'parent') return [];
          if (by === 'project') return at.slice(0, 1).filter(step => !step.day && step.uuid !== project?.uuid);
          return project ? said(project, task) : at.slice(0, 1).filter(step => !step.day); };   // a journal is only a day, and a task says one day: its own
        // ended: a finished task listed all the same (Done ticked in Show) is never late, its day never red (the owner, 7 December 2026: "it keeps dates red when they have been completed").
        const tasks = typedIn.map(task => { const at = sits.get(task.id) || []; return { ...task, ended: endedIds.has(task.status), at, where: place(task, at) }; });
        /* Now first, in every grouping: the tasks picked, whatever their status, each saying its project (or its page); the rest
           grouped as chosen under it, the picked ones not again (the owner, 16 December 2026). */
        const picked = tasks.filter(task => plans.now.has(task.id)), rest = tasks.filter(task => !plans.now.has(task.id));
        const nowList = G.todo.now(picked.map(task => { const project = projectOf(task); return { ...task, where: project ? said(project, task) : task.at.slice(0, 1).filter(step => !step.day) }; }), today);
        const projectName = task => projectOf(task) ? G.words.plain(projectOf(task).words, names) : '';
        // The day's pick stands first, and what it offers is not said again in the groups under it; not while words narrow the list.
        const offered = !nowOnly && !typed && pickOn(today, !all.some(task => plans.now.has(task.id))) ? G.todo.pick(rest.map(task => { const project = projectOf(task); return { ...task, where: project ? said(project, task) : task.at.slice(0, 1).filter(step => !step.day) }; }), today, projectName) : null;
        const inPick = new Set((offered?.rows || []).map(row => row.uuid)), remain = offered ? rest.filter(task => !inPick.has(task.uuid)) : rest;
        const grouped = () => {
          const rest = remain;
          if (nowOnly) return [];
          if (by === 'day') return G.todo.groups(rest, today, sort);
          if (by === 'project') {
            // How far along: every task of the project, open or finished (a finished one listed all the same is not counted twice).
            const nameOfId = id => plans.projects.has(id) ? G.words.plain(plans.projects.get(id).words, names) : '', counted = new Set(finished.map(one => one.id));
            const notes = G.todo.progress([...all.filter(task => !counted.has(task.id)).map(task => ({ state: 'open', project: plans.of.get(task.id) || 0 })), ...finished], one => nameOfId(one.project));
            // While words narrow the list every task found shows: the next step alone would hide what was looked for.
            return G.todo.by('project', rest, today, projectName, [], sort, typed ? null : { note: key => notes.get(key) || '' });
          }
          if (by === 'status') return G.todo.by('status', rest, today, task => titleOf.get(task.status) || '', statuses.map(status => status.title), sort);
          if (by === 'tag') return G.todo.by('tag', rest, today, task => task.tag && task.tag !== 'Task' ? task.tag : '', [], sort);
          if (by === 'priority') return G.todo.by('priority', rest, today, task => task.priority, PRIORITIES, sort);
          if (by === 'parent') return G.todo.by('parent', rest, today, task => G.todo.under('parent', task, names), [], sort);
          return G.todo.by('page', rest, today, task => G.todo.under('page', task, names), [], sort);
        };
        return [...(offered ? [offered] : []), ...(nowList ? [nowList] : []), ...grouped()];
      };
      // A task's right-click: its priority and its deadline, each from a short list, with the way back at the task's line.
      const more = (row, at) => {
        const uuid = row.dataset.uuid, change = write => G.undo.after(uuid, write);
        const task = async () => (await G.read.tasks(doneNames())).find(one => one.uuid === uuid) || {};
        const today = G.days.number(new Date());
        return [{ gap: true },
          { word: 'Priority…', take: async () => { const now = (await task()).priority; G.menu(at, [...PRIORITIES.map(word => ({ word, on: word === now, take: () => change(G.write.setPriority(uuid, word)).catch(refused('The priority could not be set')) })),
            ...(now ? [{ gap: true }, { word: 'Remove priority', take: () => change(G.write.setPriority(uuid, '')).catch(refused('The priority could not be taken off')) }] : [])]); } },
          { word: 'Project…', take: async () => {
            // Your projects, the most used first; picking one puts the task under Task of, where it stays (the owner, 16 December 2026).
            const counts = new Map(); for (const id of plan.of.values()) counts.set(id, (counts.get(id) || 0) + 1);
            const list = [...plan.projects.values()].sort((a, b) => (counts.get(b.id) || 0) - (counts.get(a.id) || 0) || String(a.words).localeCompare(String(b.words)));
            const has = plan.of.get(idOf.get(uuid)) || 0;
            if (!list.length) return void G.menu(at, [{ word: 'No projects yet: tag a page Project' }]);
            G.menu(at, [...list.map(project => ({ word: G.words.plain(project.words), on: project.id === has, take: () => change(G.write.taskOf(uuid, project.id)).catch(refused('The project could not be set')) })),
              ...(has ? [{ gap: true }, { word: 'Remove project', take: () => change(G.write.taskOf(uuid, 0)).catch(refused('The project could not be taken off')) }] : [])]); } },
          { word: 'Deadline…', take: async () => { const now = await task(), has = now.dayFrom === 'Deadline' ? now.day : 0;
            G.menu(at, [...[['Today', today], ['Tomorrow', G.days.shift(today, 1)], ['Next week', G.todo.nextWeek(today)]].map(([word, to]) => ({ word, value: G.days.short(to, today) || '', on: has === to, take: () => change(G.write.setDeadline(uuid, to)).catch(refused('The deadline could not be set')) })),
              ...(has ? [{ gap: true }, { word: 'Remove deadline', take: () => change(G.write.setDeadline(uuid, 0)).catch(refused('The deadline could not be taken off')) }] : [])]); } },
          { gap: true }, { word: plan.now.has(idOf.get(uuid)) ? 'Take out of Now' : 'Add to Now', value: 'n', take: () => flipNow(uuid) }];
      };
      if (!holder.closest('.lk-page')) G.node.arrive(holder, holder.lastElementChild);   // in the sidebar, what is under Todo does not jump when the tasks come in
      // Now: the word at a task's right end and the key n on its line put it in or take it out (the owner, 16 December 2026).
      const isNow = uuid => plan.now.has(idOf.get(uuid));
      const end = { word: row => held.has(row.uuid) ? { word: 'Now', on: isNow(row.uuid), title: isNow(row.uuid) ? 'Take out of Now (n)' : 'Add to Now (n)' } : null, press: row => flipNow(row.dataset.uuid) };
      const key = (row, event) => { if (event.key !== 'n' || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !held.has(row.dataset.uuid)) return false; flipNow(row.dataset.uuid); return true; };
      const list = G.node.listing(holder.lastElementChild, read, { few: 30, none: () => nowOnly ? 'Nothing in Now' : 'No open tasks', dayStart: () => dayAt === 'start', more, end, key, leaves: uuid => !held.has(uuid),
        // In the day's pick a press on a task's line adds it to Now (its circle and its right-click are as everywhere); Done in its head puts the pick away for the day.
        press: row => { if (row.closest('.lk-list')?.dataset.key !== 'todo:pick' || !held.has(row.dataset.uuid)) return false; flipNow(row.dataset.uuid, true); return true; },
        act: one => { if (one?.key !== 'todo:pick') return; kept.pick.set({ day: G.days.number(new Date()), on: false }); for (const each of lists) each.again(); } });
      lists.add(list);
      const onPoint = event => { pointed = event.target.closest?.('.lk-todo .lk-row') || null; };
      const onLeave = () => { pointed = null; };
      holder.addEventListener('mouseover', onPoint); holder.addEventListener('mouseleave', onLeave);
      const narrow = anew => {   // anew: the graph was written to (a task added), so it is read again
        const now = field.value.trim().toLowerCase(), said = G.todo.dayIn(field.value, G.days.number(new Date())), named = G.todo.projectIn(said ? said.words : field.value, projectsNow());
        hint.textContent = [named ? G.words.plain(named.project.words) : '', said ? G.days.short(said.day) : ''].filter(Boolean).join(', ');   // a project said stands before the day   // a day is written one way everywhere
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
          ...(out.size || ended.size ? [{ gap: true }, { word: 'All open', take: () => { out = new Set(); ended = new Set(); kept.out.set([]); kept.ended.set([]); list.again(); } }] : []),
          { gap: true }, { word: 'Now only', on: nowOnly, take: () => { nowOnly = !nowOnly; kept.nowOnly.set(nowOnly); list.again(); } }]);
      };
      viewEl.addEventListener('click', onView);
      // The day turns over while the window stays open: read again when it does.
      let today = G.days.number(new Date());
      const tick = doc.defaultView.setInterval(() => { const now = G.days.number(new Date()); if (now !== today) { today = now; list.again(); } }, 60000);
      return () => { lists.delete(list); holder.removeEventListener('mouseover', onPoint); holder.removeEventListener('mouseleave', onLeave); if (pointed && holder.contains(pointed)) pointed = null; sized?.disconnect(); doc.defaultView.clearInterval(tick); viewEl.removeEventListener('click', onView); field.removeEventListener('input', onTyped); field.removeEventListener('keyup', onTyped); offAdd(); list.off(); };
    };
    // In the sidebar from Logseq's ··· menu; in the middle of the window, a page of its own, from the command or g then d.
    const section = G.touch.section('lk-todo', 'Todo', draw, CHECK), page = G.touch.page('lk-todo-page', 'Todo', draw);
    base.onStop(section.off); base.onStop(page.off);
    G.touch.command('lk-todo', 'Todo', page.open, 'g d');
    G.touch.command('lk-todo-side', 'Todo in the sidebar', section.open);
  },
});
})();
