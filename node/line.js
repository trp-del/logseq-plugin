/* NODE: the one line any node is shown as, wherever a list shows it.
     G.line.html(node, { names, statuses, tagShown, day, said })   (day: words for the day, drawn after the bullet as Relations
                                                        has it; said: the tags the list's head says for every row)
     G.line.html(node, { names, statuses, tagShown })   the line's markup: bullet, status circle if a task, words, tag, a count
                                                        at its end where the node has one (node.count), and
                                                        after them node.why: values of the node that a search matched
     G.line.marked(words, names)                        words alone with their marks and links, every line of them
     G.line.act(event, row)                             what a press or a key on a line does; true when it took the event
     G.line.menu(at, row, more)                         the line's right-click menu (a table's row too, node/table.js)
     G.line.pickTags(at, uuid, typing, after)           the tags as an outline, the node's own ticked; uuid may be several nodes'
   A row is the list's element for one node (data-uuid, data-page when the node is a page); the line stands in it. */
(function () {
const G = window.PluginDoor, W = G.words;
const MARK = { b: 'b', i: 'i', code: 'code', del: 'del', mark: 'mark' };
// Words drawn with their marks and links, all lines of them: links are a[data-to] and a[data-href], pressed by whoever draws them.
function marked(words, names) {
  return W.parts(words, names).map(part => {
    const text = G.esc(part.text);
    const to = part.uuid ? `data-to="${G.esc(part.uuid)}"` : `data-to="${G.esc(part.name || '')}"`;
    let inner = part.kind === 'link' ? `<a class="lk-node" ${to}>${text}</a>`
      : part.kind === 'tag' ? `<a class="lk-tag" ${to}>${text}</a>`
      : part.kind === 'url' ? `<a class="lk-url" data-href="${G.esc(part.href)}" title="${G.esc(part.href)}">${text}</a>` : text;
    for (const mark of [...(part.marks || [])].reverse()) inner = `<${MARK[mark]}>${inner}</${MARK[mark]}>`;
    return inner;
  }).join('');
}
function wordsHtml(words, names) {
  const { line, more } = W.firstLine(words), html = marked(line, names);
  return (html || '<span class="lk-none">Empty</span>') + (more ? '<span class="lk-off"> …</span>' : '');
}
function statusHtml(node, statuses) {
  const s = node.status && statuses.find(one => one.id === node.status);
  if (!s) return '';
  return `<button type="button" class="lk-status" title="${G.esc(s.title)}" aria-label="Status: ${G.esc(s.title)}">${G.touch.statusIcon(s.icon) || G.esc(s.title)}</button>`;
}
/* The tags a line says after its words: its tag, where the list's head does not say it for every row (tagShown), and every
   other tag the node holds that the head does not say (said: the tags the head says once for all its rows): so a tag set on a
   row shows on the row. Logseq's own Task tag is never said on a line that shows its status circle: the circle says it. A
   place that blanks a row's tag (Ontology's own rows) gets none. */
function tagsHtml(node, tagShown, circle, said = []) {
  if (!node.tag) return '';
  const rest = (node.tags || []).map(tag => tag.title).filter(title => title && title !== node.tag);
  return [...(tagShown ? [node.tag] : []), ...rest].filter(title => !(title === 'Task' && circle) && !said.includes(title)).map(title => `<span class="lk-apart"> </span><span class="lk-tag">${G.esc(title)}</span>`).join('');   // a wide space the line lets go of where a tag starts a line (an en space stayed, as a line of its own or an indent)
}
const tellHtml = node => node.tell ? `\u2004<span class="lk-tell">${G.esc(node.tell)}</span>` : '';
function html(node, { names, statuses, tagShown, day, said }) {
  const circle = statusHtml(node, statuses);
  const kind = node.tag === 'Tag' ? 'tag' : node.tag === 'Property' ? 'property' : node.isPage ? 'page' : '';   // what the node is, for the mark a list may draw in place of the bullet (a line keeps its bullet)
  // a file's type stands right after its name, before the words it was found by (the words inside it, 10 December 2026)
  return `<span class="lk-bul${node.holds ? ' lk-folded' : ''}"${kind ? ` data-lk-kind="${kind}"` : ''}${node.file ? ` data-lk-file="${G.esc(node.file)}"` : ''} aria-hidden="true"></span>${day == null ? '' : `<span class="lk-dayin">${G.esc(day)}</span>`}${circle}<span class="lk-words">${wordsHtml(node.words, names)}${tagsHtml(node, tagShown, !!circle, said || [])}${node.file ? tellHtml(node) : ''}${(node.why || []).map(value => ` <span class="lk-why">${G.esc(value)}</span>`).join('')}${node.file ? '' : tellHtml(node)}${node.lacks ? `\u2004<button type="button" class="lk-lacks" data-lacks="${G.esc(node.lacks)}" title="Give it a ${G.esc(node.lacks)}">no ${G.esc(node.lacks)}?</button>` : ''}${(node.under || []).length ? `<span class="lk-sits lk-under"><span class="lk-role">${G.esc(node.under[0].label)}</span> ${node.under.slice(0, 2).map(step => `<a class="lk-step" data-to="${G.esc(step.uuid)}">${G.esc(W.plain(step.words, names))}</a>`).join('<span class="lk-off">, </span>')}${node.under.length > 2 ? `<span class="lk-off"> and ${node.under.length - 1 - 1} more</span>` : ''}</span>` : ''}${(node.where || []).length ? `<span class="lk-sits">${node.where.map(step => `<a class="lk-step" data-to="${G.esc(step.uuid)}">${G.esc(step.day ? G.days.short(step.day) : W.plain(step.words, names))}</a>`).join('<span class="lk-off"> › </span>')}</span>` : ''}</span>${node.count ? `<span class="lk-num">${Number(node.count)}</span>` : ''}`;
}

const ended = status => /^(done|canceled|cancelled)$/.test(status.name);
// A line's circle shows a status at once, ahead of the graph telling of it; lkDone says when it showed a task finished.
function mark(row, status) {
  const line = row.querySelector(':scope > .lk-line'), circle = line?.querySelector(':scope > .lk-status');
  if (!circle) return;
  circle.innerHTML = G.touch.statusIcon(status.icon) || G.esc(status.title); circle.title = status.title; circle.setAttribute('aria-label', `Status: ${status.title}`);
  line.lkHtml = null;   // drawn again from the graph at the next reading
  row.lkDone = ended(status) ? Date.now() : 0;
}
function setStatus(row, status) {
  mark(row, status);
  G.undo.after(row.dataset.uuid, G.write.setStatus(row.dataset.uuid, status.title)).catch(error => { G.write.refused('The status could not be set', error); row.dispatchEvent(new (row.ownerDocument.defaultView.CustomEvent)('lk-closed', { bubbles: true })); });
}
// The statuses as a menu's lines, the row's own lit; a press sets it.
const statusItems = (row, statuses, now) => statuses.map(s => ({ word: s.title, icon: G.touch.statusIcon(s.icon), on: s.id === now, take: () => setStatus(row, s) }));
async function pickStatus(at, row) {
  const statuses = await G.read.statuses(), now = Number(row.dataset.status) || 0;
  G.menu(at, statusItems(row, statuses, now));
}
/* "New tag: …" is two steps of Logseq's Undo, the tag made and the tag put on the node, and the arrow takes back both. Where
   the second is refused the new tag stands alone: the arrow is set for that one step, and the refusal says so. */
async function fresh(uuid, words, under = null) {
  const made = await G.write.newTag(words);
  if (under) await G.write.placeTag(made, under.uuid);
  try { await G.write.tag(uuid, made); }
  catch (error) { G.undo.mark(uuid, 1); if (error && typeof error === 'object') error.left = `The tag “${words}” was made all the same; the Undo arrow takes it away.`; throw error; }
  return 2;
}
// The person's tags as an outline, the node's own ticked: a press puts a tag on the node or takes it off.
// typing: the list has a line to type in, and words no tag has make a new one, as Logseq's own list of tags does (a row's
// Tags… and a table's Tags cell both type: the same list, started the same way, in every place).
// uuid may be several nodes' (an array): a tag all of them have is ticked, and a press takes it off them all; any other is put
// on each that lacks it. after(): called once a tag was put on or made, where the caller has more to do (the next page to ask).
// The line that makes a tag: under a tag where "parent/name" was typed, else saying that it can be.
const makes = (words, under) => under ? { word: `New tag: ${words} under ${under.tag.title}` } : { word: `New tag: ${words}`, note: 'parent/name puts it under a tag' };
async function pickTags(at, uuid, typing = true, after = null) {
  const failed = error => G.write.refused('The tag could not be changed', error);
  if (Array.isArray(uuid) && uuid.length === 1) [uuid] = uuid;
  if (Array.isArray(uuid)) {
    const nodes = (await Promise.all(uuid.map(one => G.read.node(one)))).filter(Boolean); if (!nodes.length) return;
    const [tags, owns] = await Promise.all([G.read.tags(), Promise.all(nodes.map(node => G.read.tagsOf(node.id)))]), sets = owns.map(own => new Set(own));
    const each = async work => { for (let i = 0; i < nodes.length; i++) await work(nodes[i].uuid, sets[i]); };   // no notice once done: the tag stands on the lines (the owner, 6 December 2026)
    G.menu(at, [...G.tags.tree(tags).map(({ tag, depth }) => { const all = sets.every(set => set.has(tag.id)); return { word: tag.title, tag, depth, face: 'tag', on: all,
      take: () => { if (!all) G.recent.note(tag.title); return each((one, set) => all ? G.write.untag(one, tag.uuid) : set.has(tag.id) ? null : G.write.tag(one, tag.uuid)).then(() => all || after?.()).catch(failed); } }; })],
    { find: `Set Tags of ${nodes.length} nodes`, make: (words, under) => ({ ...makes(words, under), take: () => G.write.newTag(words).then(async made => { if (under) await G.write.placeTag(made, under.tag.uuid); await each(one => G.write.tag(one, made)); }).then(() => after?.()).catch(failed) }) });
    return;
  }
  const node = await G.read.node(uuid);
  if (!node) return;
  const [tags, own] = await Promise.all([G.read.tags(), G.read.tagsOf(node.id)]), has = new Set(own);
  G.menu(at, [...G.tags.tree(tags).map(({ tag, depth }) => ({ word: tag.title, tag, depth, face: 'tag', on: has.has(tag.id),
    take: () => { if (!has.has(tag.id)) G.recent.note(tag.title); return G.undo.after(uuid, has.has(tag.id) ? G.write.untag(uuid, tag.uuid) : G.write.tag(uuid, tag.uuid)).then(() => has.has(tag.id) || after?.()).catch(failed); } }))],
  typing ? { find: 'Set Tags', make: (words, under) => ({ ...makes(words, under), take: () => G.undo.after(uuid, fresh(uuid, words, under?.tag).then(steps => steps + (under ? 1 : 0))).then(() => after?.()).catch(failed) }) } : {});
}
/* A property's value asked for and written on one node, as Pick nodes asks for it (G.pick.value): the value written gets the
   Undo arrow after the line's words, as a status or a tag does. before: the steps a new option's page took. */
/* The row stays where it was pressed while the list is drawn anew for the change (F237: a day given through "no Completed?" sent it
   967 px up, out of sight, with its arrow): it asks its list to hold it there (lk-hold, node/node.js). */
const hold = at => { const row = at?.from?.closest?.('.lk-row'); if (row) row.dispatchEvent(new (row.ownerDocument.defaultView.CustomEvent)('lk-hold', { bubbles: true })); };
const writeOne = (at, uuid) => prop => G.pick.value(at, prop, G.undo.written(uuid, () => hold(at))).catch(error => G.write.refused('The choices could not be read', error));
// Set property… on a line's own menu: the list of properties Pick nodes' Set property gives (G.pick.askProperty), then the value.
const setProperty = (at, uuid) => G.pick.askProperty(at, 'Set property', writeOne(at, uuid)).catch(error => G.write.refused('The properties could not be read', error));
// A property given to a node, as Logseq's own Add property gives one to a bullet: the properties its tags give and it has not
// filled first, then every other; then the value, asked for by the property's kind.
async function addProperty(at, uuid, only = '') {
  const node = await G.read.node(uuid);
  if (!node) return;
  const [{ props, byTag }, own, held] = await Promise.all([G.read.schema(), G.read.tagsOf(node.id), G.read.held([node.id])]), has = held.get(node.id) || {};
  const write = writeOne(at, uuid);
  if (only) { const prop = [...props.values()].find(one => one.title === only); if (prop) write(prop); return; }
  const given = [...new Set(own.flatMap(tag => byTag.get(tag) || []))].map(ident => props.get(ident)).filter(prop => prop && !has[prop.title]), first = new Set(given.map(prop => prop.ident));
  const rest = [...props.values()].filter(prop => !first.has(prop.ident)).sort((a, b) => a.title.localeCompare(b.title));
  G.menu(at, [...(given.length ? [{ group: 'From its tags' }, ...given.map(prop => ({ word: prop.title, face: 'prop', take: () => write(prop) })), { gap: true }] : []), ...rest.map(prop => ({ word: prop.title, face: 'prop', value: has[prop.title] ? 'has one' : '', take: () => write(prop) }))], { find: 'A property' });
}
async function menu(at, row, more) {
  const uuid = row.dataset.uuid, statuses = await G.read.statuses().catch(() => []), now = Number(row.dataset.status) || 0, face = row.closest('.lk-list, .lk-table')?.dataset.face || '';
  /* Whether the row is a tag or a property is asked of the node itself, so that Delete asks first in every place that shows one
     (Search, a page's Relations), not only where the list says what its rows are. A bullet is neither: only a page is asked after. */
  const what = face || row.dataset.page === '1' ? await G.ask.pageKind(uuid).catch(() => '') : '';   // 'tag' | 'property' | 'today' | 'page'; '' a bullet
  const kind = what === 'tag' || what === 'property' ? what : face === 'tag' ? 'tag' : face ? 'property' : '';
  G.menu(at, [
    { word: 'Open', take: () => G.touch.open(uuid) },
    { word: 'Open in sidebar', take: () => G.touch.open(uuid, true) },
    ...(kind ? [] : [{ gap: true }, { word: 'Tags…', take: () => pickTags(at, row.dataset.uuid) }, { word: 'Set property…', take: () => setProperty(at, row.dataset.uuid) }]),   // not on a tag or a property itself
    ...(statuses.length && !kind ? [{ gap: true }, { group: 'Status' }, ...statusItems(row, statuses, now)] : []),   // a tag or a property is no task: no Status there (the owner, 5 December 2026)
    ...((more && more(row, at)) || []),   // what the place itself offers for this row
    { gap: true },
    /* Delete. A bullet goes at the press, with the Undo arrow: Undo brings it back. A page asks first, in the red box under
       the line, as Logseq asks before it deletes a page: a tag or a property through the one way they are deleted from every
       place (G.ask.remove), any other page with where it goes (G.ask.page). */
    { word: kind || what || row.dataset.page === '1' ? 'Delete…' : 'Delete', goes: true, take: () => {
      if (kind) return void G.ask.remove(row, [uuid]);
      if (what || row.dataset.page === '1') return void G.ask.page(row, uuid);   // a page that could not be read is asked after again there, and nothing is deleted unread
      G.undo.after(uuid, G.write.remove(uuid, false)).then(() => row.dispatchEvent(new (row.ownerDocument.defaultView.CustomEvent)('lk-closed', { bubbles: true })), error => G.write.refused('It could not be deleted', error));
    } },
  ]);
}
// A press or a key on a closed line. The list calls this for every event in it; true says the line took it.
function act(event, row, more) {
  const target = event.target, line = target.closest('.lk-line');
  if (event.type === 'contextmenu') { if (!line) return false; event.preventDefault(); menu({ x: event.clientX, y: event.clientY, from: line }, row, more); return true; }
  if (event.type === 'click') {
    const status = target.closest('.lk-status');
    if (status && line) { pickStatus(status, row); return true; }
    const lacks = target.closest('.lk-lacks');
    if (lacks && line) { const spot = lacks.getBoundingClientRect(); addProperty({ x: spot.left, y: spot.bottom + 4, from: line }, row.dataset.uuid, lacks.dataset.lacks); return true; }
    const link = target.closest('a[data-to]');
    if (link && line) { G.touch.open(link.dataset.to, event.shiftKey); return true; }
    const url = target.closest('.lk-url');
    if (url && line) { G.touch.openUrl(url.dataset.href); return true; }
    if (target.closest('.lk-fold') && target.closest('.lk-row') === row) { G.node.toggle(row); return true; }
    // The bullet goes to its node, as Logseq's own does; in an open row of Relations it is the dot the row draws.
    const box = target === row && row.dataset.open ? row.getBoundingClientRect() : null;
    if ((line && target.closest('.lk-bul')) || (box && event.clientY - box.top < 28 && event.clientX - box.left >= 16 && event.clientX - box.left <= 36)) { G.touch.open(row.dataset.uuid, event.shiftKey); return true; }
    if (line) { if (event.shiftKey) G.touch.open(row.dataset.uuid, true); else G.node.toggle(row); return true; }
    return false;
  }
  if (event.type === 'keydown' && line && target === line) {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (event.shiftKey) G.touch.open(row.dataset.uuid, true); else G.node.toggle(row, true); return true; }
    if (event.key === 'ArrowRight' && !row.dataset.open) { event.preventDefault(); G.node.open(row, true, true); return true; }   // Right opens in place, Left closes (while the node is open the keys rest on it: node/node.js)
    if (event.key === 'ArrowLeft' && row.dataset.open) { event.preventDefault(); G.node.close(row, true); return true; }
  }
  return false;
}
G.line = { html, marked, act, menu, mark, ended, addProperty, pickTags };
G.line.CSS = `
/* A row: its day, the fold arrow, the line. A row's day stands at the line's right end, as it comes, and the list's box says so
   (lk-day-end); the line then reaches under the day, so its wash holds both. Each list's menu can put the day in front instead:
   a list of Relations then says it inside the line, after the bullet (lk-dayin), and keeps no column for it. A day that has
   passed is red. */
.lk-row { display: grid; grid-template-columns: var(--lk-daycol, 0px) 18px minmax(0, 1fr); align-items: start; padding-left: calc(var(--lk-depth, 0) * 18px); }
.lk-row > .lk-day { grid-column: 1; overflow: hidden; white-space: nowrap; font-size: var(--lk-small); color: var(--lk-quiet); font-variant-numeric: tabular-nums; line-height: 24px; padding-top: 2px; }
.lk-row > .lk-day.lk-late { color: var(--lk-going); }
.lk-row > .lk-fold { grid-column: 2; position: relative; z-index: 1; }   /* above the opened node, whose own margin reaches under it */
.lk-row > .lk-line, .lk-row > .lk-open { grid-column: 3; min-width: 0; }
.lk-day-end > :where(.lk-rows) > .lk-row { grid-template-columns: 18px minmax(0, 1fr) var(--lk-daycol, 0px); }
.lk-day-end > :where(.lk-rows) > .lk-row > .lk-fold { grid-column: 1; grid-row: 1; }
.lk-day-end > :where(.lk-rows) > .lk-row > .lk-day { grid-column: 3; grid-row: 1; z-index: 1; text-align: right; padding: 2px 0 0 0; align-self: baseline; }   /* its letters end on the list's own right edge, where the days of the head and the hairline over the lists end (they ended 6 short of it) */
.lk-day-end > :where(.lk-rows) > .lk-row > .lk-day.lk-late { color: var(--lk-going); }
.lk-day-end > :where(.lk-rows) > .lk-row > .lk-day:empty, .lk-day-end > :where(.lk-rows) > .lk-row[data-open="1"] > .lk-day { display: none; }
.lk-day-end > :where(.lk-rows) > .lk-row > .lk-line { grid-column: 2 / -1; grid-row: 1; align-self: baseline; padding-right: calc(var(--lk-daycol, 0px) + 6px); }
.lk-day-end > :where(.lk-rows) > .lk-row > .lk-open { grid-column: 2 / -1; }
.lk-row[data-open="1"] > .lk-line { display: none; }
.lk-row[data-open="soon"] > .lk-open { height: 0; padding-top: 0; padding-bottom: 0; overflow: hidden; visibility: hidden; }   /* Logseq is still filling it in: the line stays until it is whole, and the node takes no room at all until it rolls out (its own 6 of room under it pushed every row below down for a third of a second) */
.lk-fold { display: inline-flex; align-items: center; justify-content: center; width: var(--lk-mark-box); height: 24px; margin-top: 2px; padding: 0; border: 0; background: none; color: var(--lk-off); cursor: pointer; opacity: 0; transition: opacity var(--lk-fade); }   /* it comes under the pointer in the short fade, as every press that waits out of sight does */
.lk-fold svg { width: 14px; height: 14px; transition: transform var(--lk-fade); }
.lk-row:hover > .lk-fold, .lk-row:has(:focus-visible) > .lk-fold, .lk-row[data-open] > .lk-fold { opacity: 1; }
.lk-row[data-open] > .lk-fold svg, [aria-expanded="true"] > .lk-fold svg { transform: rotate(90deg); }
.lk-fold:hover { color: var(--lk-text); }
.lk-line { display: flex; align-items: baseline; gap: 4px; padding: 2px 6px 2px 0; border-radius: var(--lk-corner); line-height: 24px; cursor: default; }
.lk-line > :is(.lk-bul, .lk-status) { align-self: flex-start; }   /* the marks keep the line's first 24, the words and the day stand on one baseline */
.lk-line:focus-visible { outline: none; background: var(--lk-wash); }
.lk-line > .lk-bul { cursor: pointer; }
.lk-line > .lk-bul:hover::before { opacity: 1; box-shadow: 0 0 0 4.8px var(--lk-bullet-ring); }   /* it goes to its node, as Logseq's own */
.lk-bul { flex: none; width: 16px; height: 24px; display: inline-flex; align-items: center; justify-content: center; }
.lk-bul::before { content: ""; width: 6.4px; height: 6.4px; border-radius: 50%; background: var(--lk-bullet); opacity: .8; }
.lk-bul[data-lk-file]::before, .lk-line > .lk-bul[data-lk-file]:hover::before { width: 14px; height: 14px; border-radius: 0; opacity: 1; box-shadow: none; background: var(--lk-quiet); -webkit-mask: var(--lk-file) center / contain no-repeat; mask: var(--lk-file) center / contain no-repeat; }   /* a file found in Search: its drawing in the bullet's place (look.file) */
.lk-bul.lk-folded::before { box-shadow: 0 0 0 4.8px var(--lk-bullet-ring); }   /* it holds lines: the ring Logseq puts round a folded bullet, 16 across (the owner, 26 November 2026: the bullet as before the rebuild) */
.lk-status-icon { display: inline-flex; }
.lk-status-icon > .ti { font-size: 18px; line-height: 1; }   /* an icon picked in Logseq comes from its icon font, sized as text: the circles' 18 (27 November 2026: "Errorrs with size") */
/* A task carries one mark before its words, its status circle, standing where the bullet stands; its words keep the edge of every other line. */
.lk-status { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 24px; padding: 0; border: 0; background: none; color: var(--lk-quiet); cursor: pointer; }
.lk-status:hover { color: var(--lk-text); }   /* a circle that can be pressed says so under the pointer, as a fold arrow does */
.lk-words { min-width: 0; overflow-wrap: anywhere; }
.lk-words a.lk-node, .lk-words a.lk-url { color: inherit; cursor: pointer; text-decoration: underline; text-decoration-color: var(--lk-link); text-decoration-thickness: var(--lk-link-width); text-underline-offset: 3px; }
.lk-words a:is(.lk-node, .lk-url):hover { text-decoration-color: currentColor; }
.lk-words a.lk-url::after { content: "\\2197"; display: inline-block; margin-left: .2em; color: var(--lk-quiet); text-decoration: none; }
.lk-tag { font-family: var(--lk-tag-face); font-size: var(--lk-tag-size); font-style: normal; color: var(--lk-quiet); text-decoration: none; }
a.lk-tag { cursor: pointer; }
a.lk-tag:hover { color: var(--lk-text); }
.lk-none { color: var(--lk-quiet); }
.lk-off { color: var(--lk-off); }
/* A tick box on a line shows under the pointer or the keyboard, and stays once ticked (the owner, 25 November 2026). */
.lk-line > input.lk-tick { align-self: center; margin-right: 2px; opacity: 0; transition: opacity var(--lk-fade); }
.lk-row:is(:hover, :focus-within) > .lk-line > input.lk-tick, .lk-line > input.lk-tick:checked { opacity: 1; }
.lk-why { color: var(--lk-quiet); font-size: var(--lk-small); margin-left: .35em; }
.lk-tell { color: var(--lk-quiet); font-size: var(--lk-small); white-space: nowrap; }   /* kept whole: the wide space before it is where the line breaks */
.lk-dayin { flex: none; line-height: 1; width: var(--lk-dayin, 54px); margin: 0 2px 0 6px; overflow: hidden; white-space: nowrap; font-size: var(--lk-small); color: var(--lk-quiet); font-variant-numeric: tabular-nums; }
/* The tag and the value said after the words are set apart by a wide space, not a margin, so where one wraps to a line of its
   own it starts on the words' edge. Before a tag the space is an ordinary one made wide (lk-apart): where the tag goes to the
   next line the line lets go of it, as of any space; an en space was kept, and stood as a line of its own or an indent. */
.lk-apart { word-spacing: .25em; }
/* A run in another face or size inside the words (a tag, a value said after them, "no Topic?"), and the day and the count
   beside them, keep to the words' own line: they take no more height than the words do, so every row is one height. */
.lk-words :is(.lk-tag, .lk-why, .lk-tell, .lk-lacks) { line-height: 1; }
/* A tag after a line's words stays whole: where it does not fit after them it goes to the next line as one piece ("Bill" was
   left after the name and "payment" under it); only a tag longer than the whole line breaks, and then between its words. */
.lk-words > .lk-tag { display: inline-block; max-width: 100%; overflow-wrap: break-word; }
.lk-lacks { appearance: none; border: 0; background: none; padding: 0; font: inherit; font-size: var(--lk-small); white-space: nowrap; text-align: start; color: var(--lk-off); cursor: pointer; }
.lk-lacks:hover, .lk-lacks:focus-visible { color: var(--lk-text); outline: none; }
.lk-sits { display: block; font-size: var(--lk-small); line-height: 18px; color: var(--lk-quiet); margin: -2px 0 2px; }
.lk-sits a.lk-step { color: inherit; cursor: pointer; text-decoration: underline; text-decoration-color: var(--lk-hair); text-underline-offset: 3px; }
.lk-role { font-family: var(--lk-prop-face); font-size: .92em; margin-right: 2px; }
.lk-sits a.lk-step:hover { color: var(--lk-text); text-decoration-color: var(--lk-line); }
.lk-num { flex: none; line-height: 1; margin-left: auto; padding-left: 12px; font-size: var(--lk-small); color: var(--lk-off); font-variant-numeric: tabular-nums; }
/* In a narrow place (the sidebar) an outline steps in less, and an opened node takes the width of the list. A day put at the
   beginning of the line stays there, and gives up its room while the node is open. */
@container lk-list (max-width: 300px) {
  .lk-row { padding-left: calc(var(--lk-depth, 0) * 12px); }
  .lk-row[data-open="1"] { grid-template-columns: 0 18px minmax(0, 1fr); }
  .lk-row > .lk-day:empty, .lk-row[data-open="1"] > .lk-day { display: none; }
  /* Where the day stands at the right end it stays there, narrow or not. */
  .lk-day-end > :where(.lk-rows) > .lk-row { grid-template-columns: 18px minmax(0, 1fr) var(--lk-daycol, 0px); }
  .lk-day-end > :where(.lk-rows) > .lk-row > .lk-line { grid-column: 2 / -1; padding-right: calc(var(--lk-daycol, 0px) + 6px); }
  .lk-day-end > :where(.lk-rows) > .lk-row.lk-row > .lk-day.lk-day { grid-column: 3; grid-row: 1; padding: 2px 0 0 0; margin-top: 0; line-height: 24px; font-size: var(--lk-small); }   /* said twice over, past the rule that steps a task's day in under its circle */
  .lk-row[data-open="1"] { padding-left: 0; }
  .lk-more { margin-left: calc(18px + var(--lk-mark-box) + var(--lk-mark-gap)); }
  .lk-open > .lk-rel { margin-left: 8px; }
}
/* Narrower still (both sidebars open in a small window): a day beside the words left them a column a letter wide. The day goes
   under the words, on the words' edge, and the words have the line. */
@container lk-list (max-width: 200px) {
  .lk-day-end > :where(.lk-rows) > .lk-row { grid-template-columns: 18px minmax(0, 1fr); }
  .lk-day-end > :where(.lk-rows) > .lk-row > .lk-line { grid-column: 2; padding-right: 6px; }
  .lk-day-end > :where(.lk-rows) > .lk-row.lk-row > .lk-day.lk-day { grid-column: 2; grid-row: 2; text-align: left; padding: 0 0 2px calc(var(--lk-mark-box) + var(--lk-mark-gap)); line-height: 18px; }
  .lk-day-end > :where(.lk-rows) > .lk-row > .lk-day:empty { display: none; }
  /* A name breaks only between its words, and a tag goes whole to the next line, on the words' edge; only a word longer than
     the whole line breaks (at 700 with both sidebars open the words have 65): let run on, its letters were cut at the pane's edge. */
  .lk-words, .lk-words > .lk-tag { overflow-wrap: break-word; word-break: normal; }   /* Logseq's block says word-break: break-word, which is anywhere's */
  /* The words take the room first (F222, F227: 41 to 65 at 700 with both sidebars): the bullet, which stands 8 out into the arrow's
     column, gives that room to the words instead of leaving it empty before them (node.js), and the line ends where the list ends. */
  .lk-line, .lk-day-end > :where(.lk-rows) > .lk-row > .lk-line { padding-right: 0; }
}`;
})();
