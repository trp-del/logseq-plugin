/* NODE: a list's timeline. Under a list's head, where its View asks for it: a hairline with a dot for each node on its day, from
   the first node's month to today, a tick and a name at each month's start, today a short upright line. A press on a dot
   narrows the list to its week and puts the cursor on it; Left and Right walk on, each dot named, Enter opens the node; a drag
   across the line narrows to any span of days. Laid out by a property, there is a lane for each of its three most held values
   and one for the others; a lane's name narrows the list to it. Escape lets go of the lane, then of the span. Taller piles a
   week's dots into a column. The deciding is core/time.js; the look is the one the plugin had before the rebuild. */
(function () {
const G = window.PluginDoor, T = G.time;
const setting = key => { const view = G.listview.viewOf(key); return { how: view.timeline || '', tall: !!view.tall }; };
// What the list's shape needs to know of its timeline: the span and the lane it is narrowed to.
function narrowing(state, list) {
  const view = state.view, { how } = setting(list.key), span = view.spans.get(list.key) || null;
  if (!how) return { span: null, lane: null, lanes: null };
  const lanes = how !== 'line' ? T.lanesBy(list.rows, how) : null, at = view.lanes.get(list.key);
  return { span, lanes, lane: lanes && at != null ? { of: lanes.laneOf, at } : null };
}
function keep(state, box, made, today) {
  const list = box.lkList, key = list.key, view = state.view, { how, tall } = setting(key), doc = box.ownerDocument;
  let el = box.querySelector(':scope > .lk-time');
  if (!made || !how || made.dots.length < 2 || box.querySelector(':scope > .lk-list-head')?.getAttribute('aria-expanded') === 'false') { el?.remove(); return; }
  const lanes = how !== 'line' ? T.lanesBy(list.rows, how) : null, laneAt = view.lanes.get(key), lit = view.lit.get(key) ?? null;
  const dots = made.dots.map(dot => ({ ...dot, lane: lanes ? lanes.laneOf(dot.row) : 0 }));
  const laid = T.layout({ dots, lanes: lanes ? lanes.names.map((name, i) => ({ name, count: lanes.counts[i] })) : null, pick: view.spans.get(key) || null, lit, tall, today });
  const n = lanes ? lanes.names.length : 1, esc = G.esc, parts = [];
  if (laid.pick) parts.push(`<span class="lk-time-pick" style="left:${laid.pick.left}%;width:max(4px, ${laid.pick.width}%)"></span>`);
  for (let i = 0; i < n; i++) parts.push(`<span class="lk-time-rule" style="--lane:${i}"></span>`);
  parts.push(...months(laid));
  parts.push('<span class="lk-time-month lk-time-end" style="left:100%">​</span>', `<span class="lk-time-today" style="left:${laid.today}%"><span>today</span></span>`);
  for (const dot of laid.dots) {
    parts.push(`<a role="button" class="lk-time-dot${dot.off ? ' off' : ''}${dot.lit ? ' at' : ''}" data-i="${dot.i}" data-day="${dot.day}" style="left:${dot.left}%;--lane:${dot.lane};--pile:${dot.pile}" title="${esc(`${T.words(dot.day)}: ${dot.title}`)}" aria-label="${esc(T.words(dot.day))}"></a>`);
    if (dot.lit) parts.push(`<span class="lk-time-name${dot.left > 60 ? ' end' : ''}" style="left:${dot.left}%;--lane:${dot.lane};--pile:${dot.pile}"><span class="lk-day">${esc(T.words(dot.day))}</span> ${esc(dot.title)}</span>`);
  }
  for (const pile of laid.more) parts.push(`<span class="lk-time-more" style="left:${pile.left}%;--lane:${pile.lane};--pile:5">+${pile.n}</span>`);
  const names = lanes ? lanes.names.map((name, i) => `<a role="button" class="lk-time-lane${laneAt === i ? ' on' : laneAt != null ? ' off' : ''}" data-lane="${i}" style="--lane:${i}" title="${esc(name)}">${esc(name)} <span class="lk-time-count">${lanes.counts[i]}</span></a>`).join('') : '';
  const html = `<span class="lk-time-year">${laid.year}</span>${names}<div class="lk-time-track" data-start="${laid.start}" data-end="${laid.end}">${parts.join('')}</div>`;
  if (!el) {
    el = doc.createElement('div'); el.tabIndex = 0; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Where in time the nodes fall');
    (box.querySelector(':scope > .lk-pickbar') || box.firstElementChild).after(el);
    wire(state, box, el);
  }
  el.className = `lk-time${tall ? ' lk-time-tall' : ''}${lanes ? ' lk-time-laned' : ''}${lit != null ? ' lk-time-named' : ''}`;
  el.style.setProperty('--lanes', String(n));
  el.lkDots = dots;
  if (el.lkHtml !== html) { el.innerHTML = html; el.lkHtml = html; }
  settle(el);
}
/* A month's name on the line, with what settle needs to say it or leave it out: its month, its year, its name alone. */
function months(laid, yearFirst) {
  const from = new Date(laid.start);
  return laid.months.map((month, i) => {
    const at = new Date(from.getFullYear(), from.getMonth() + i, 1), bare = month.name.split(' ')[0], year = yearFirst && i === 0 && bare;
    return `<span class="lk-time-month" data-m="${at.getMonth()}" data-y="${at.getFullYear()}" data-name="${G.esc(bare)}"${year ? ' data-year=""' : ''} style="left:${month.left}%">${year ? G.esc(`${bare} ${at.getFullYear()}`) : G.esc(month.name) || '\u200b'}</span>`;   // a month left unnamed keeps a line's height, so its tick crosses the line as the others do
  });
}
/* No words of a timeline drawn over each other or past its edge (F252), read from where they stand, again whenever the line's width
   changes: the word today turns to the side of its tick that has room and stands after the year; a month's name is said every
   second, third, fourth, sixth or twelfth month, the fewest left out that leaves every name clear of the next (January always among
   them), and the first month said in a later year carries its year. The first month's name always stays; every month keeps its tick. */
function settle(el) {
  const track = el.querySelector(':scope > .lk-time-track'), view = el.ownerDocument.defaultView;
  if (!el.lkSized && view.ResizeObserver) { el.lkSized = new view.ResizeObserver(() => { if (!el.isConnected) return el.lkSized.disconnect(); if (el.clientWidth !== el.lkWide) settle(el); }); el.lkSized.observe(el); }
  if (!track) return;
  el.lkWide = el.clientWidth;
  const word = el.querySelector('.lk-time-today > span'), all = [...track.querySelectorAll('.lk-time-month[data-m]')], named = all.filter(m => m.dataset.name);
  const yearEl = el.querySelector(':scope > .lk-time-year') || track.querySelector('.lk-time-month[data-year]'), first = new Date(Number(track.dataset.start) || Date.now()).getFullYear();
  if (word) { word.classList.remove('lk-time-after'); word.style.left = ''; }
  for (const m of all) m.classList.remove('lk-time-hush');
  const edge = el.getBoundingClientRect();
  if (!edge.width) return;
  const over = (a, b, gap) => a.left < b.right + gap && b.left < a.right + gap && a.top < b.bottom && b.top < a.bottom;
  if (word) {
    let r = word.getBoundingClientRect(), y = yearEl?.getBoundingClientRect();
    if (r.left < edge.left - 0.5 || (y && over(r, y, 6))) {
      word.classList.add('lk-time-after'); r = word.getBoundingClientRect();
      if (y && over(r, y, 6)) word.style.left = `${parseFloat(view.getComputedStyle(word).left) + y.right + 6 - r.left}px`;
    }
  }
  // Each name measured alone and with its year; then the fewest left out.
  const later = named.map(m => m.dataset.year == null ? m : null).filter(Boolean);
  for (const m of later) m.textContent = `${m.dataset.name} ${m.dataset.y}`;
  const withYear = named.map(m => m.getBoundingClientRect().right);
  for (const m of later) m.textContent = m.dataset.name;
  const boxes = named.map(m => m.getBoundingClientRect());
  const fixed = [word?.getBoundingClientRect(), named[0] && named[0] === all[0] ? boxes[0] : null, el.querySelector(':scope > .lk-time-year')?.getBoundingClientRect()].filter(Boolean);
  const pick = step => {
    const out = [];
    let year = first, clear = true;
    named.forEach((m, i) => {
      if (i === 0 && m === all[0]) { out.push([i, false]); year = Number(m.dataset.y); return; }   // where the line starts
      if (Number(m.dataset.m) % step) return;
      const said = Number(m.dataset.y) !== year, box = { left: boxes[i].left, right: said ? withYear[i] : boxes[i].right, top: boxes[i].top, bottom: boxes[i].bottom };
      if (box.right > edge.right + 0.5 || fixed.some(f => over(box, f, 6))) return;   // past the edge, or on today or the year: that one alone is left out
      const last = out[out.length - 1];
      if (last && (last[1] ? withYear[last[0]] : boxes[last[0]].right) + 6 > box.left) { clear = false; return; }
      out.push([i, said]); year = Number(m.dataset.y);
    });
    return { out, clear };
  };
  let got = pick(1);
  for (const step of [2, 3, 4, 6, 12]) { if (got.clear) break; got = pick(step); }
  const kept = new Map(got.out);
  named.forEach((m, i) => { m.classList.toggle('lk-time-hush', !kept.has(i)); m.textContent = kept.get(i) || m.dataset.year != null ? `${m.dataset.name} ${m.dataset.y}` : m.dataset.name; });
}
// A drag across the line narrows the list to the days under it.
function wire(state, box, el) {
  const doc = el.ownerDocument, key = box.lkList.key, view = state.view;
  let drag = null;
  // The page is listened to only while a drag is on: from the press down on the line to the press let go. Nothing of a timeline
  // stays on Logseq's page once it has gone.
  const letGo = () => { doc.removeEventListener('mousemove', move); doc.removeEventListener('mouseup', up); };
  el.addEventListener('mousedown', event => { const track = event.button === 0 && event.target.closest('.lk-time-track'); if (track && !event.target.closest('.lk-time-dot')) { drag = { track, x: event.clientX, moved: false, band: null }; doc.addEventListener('mousemove', move); doc.addEventListener('mouseup', up); } });
  const move = event => {
    if (!drag) return;
    if (!drag.moved && Math.abs(event.clientX - drag.x) < 5) return;
    if (!drag.moved) { drag.moved = true; drag.band = drag.track.querySelector('.lk-time-pick') || drag.track.insertAdjacentElement('afterbegin', doc.createElement('span')); drag.band.className = 'lk-time-pick'; }
    const r = drag.track.getBoundingClientRect(), a = Math.max(0, Math.min(drag.x, event.clientX) - r.left), b = Math.min(r.width, Math.max(drag.x, event.clientX) - r.left);
    drag.band.style.left = `${a}px`; drag.band.style.width = `${Math.max(4, b - a)}px`;
  };
  const up = event => {
    letGo();
    if (!drag) return;
    const { track, x, moved } = drag; drag = null;
    if (!moved) return;
    const r = track.getBoundingClientRect(), start = Number(track.dataset.start), end = Number(track.dataset.end);
    const from = T.dayAt(start, end, (Math.min(x, event.clientX) - r.left) / r.width), to = T.dayAt(start, end, (Math.max(x, event.clientX) - r.left) / r.width);
    view.spans.set(key, [from, to]); view.lit.delete(key); el.lkHtml = ''; state.redraw();
  };
}
function act(state, event) {
  const target = event.target, el = target.closest?.('.lk-time'), box = el?.closest('.lk-list'), view = state.view;
  if (!el || !view || !box || box.parentElement !== state.el) return false;
  const key = box.lkList.key, dots = el.lkDots || [], again = () => { state.redraw(); box.querySelector(':scope > .lk-time')?.focus({ preventScroll: true }); };
  if (event.type === 'click') {
    const dot = target.closest('.lk-time-dot'), lane = target.closest('.lk-time-lane');
    if (dot) { event.preventDefault(); const i = Number(dot.dataset.i); view.spans.set(key, T.week(Number(dot.dataset.day))); view.lit.set(key, i); again(); return true; }
    if (lane) { event.preventDefault(); const i = Number(lane.dataset.lane); if (view.lanes.get(key) === i) view.lanes.delete(key); else view.lanes.set(key, i); again(); return true; }
    return true;
  }
  if (event.type !== 'keydown') return false;
  const lit = view.lit.get(key);
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    if (!dots.length) return true;
    const next = lit == null ? (event.key === 'ArrowRight' ? 0 : dots.length - 1) : Math.max(0, Math.min(dots.length - 1, lit + (event.key === 'ArrowRight' ? 1 : -1)));
    event.preventDefault(); view.lit.set(key, next); view.spans.set(key, T.week(dots[next].day)); again(); return true;
  }
  if (event.key === 'Enter' && lit != null && dots[lit]) { event.preventDefault(); const row = box.querySelector(`.lk-row[data-uuid="${dots[lit].uuid}"]`); if (row) { G.node.open(row); row.scrollIntoView({ block: 'nearest' }); } else G.touch.open(dots[lit].uuid); return true; }
  if (event.key === 'Escape' && (view.lanes.has(key) || view.spans.has(key) || lit != null)) { event.preventDefault(); if (view.lanes.has(key)) view.lanes.delete(key); else { view.spans.delete(key); view.lit.delete(key); } again(); return true; }
  return false;
}
/* A plain strip for a place that is not a list of Relations (Todo, Search): one line, a dot for each { day, title, late }, a late one
   in red, today its short upright line, and under the line one row of words: the months, the first with its year, and today. The dot
   under the pointer is named at once, as a list's lit dot is: its day in grey, then its words, from the dot on as far as the line
   has room, cut where it ends; the months give way to it while it shows. A press on a dot answers pressed(dot). Nothing is narrowed and nothing is dragged. */
function strip(el, dots, today, pressed) {
  const laid = T.layout({ dots, today }), esc = G.esc, parts = ['<span class="lk-time-rule" style="--lane:0"></span>', ...months(laid, true)];
  parts.push(`<span class="lk-time-today" style="left:${laid.today}%"><span>today</span></span>`);
  for (const dot of laid.dots) parts.push(`<a role="button" class="lk-time-dot${dots[dot.i].late ? ' late' : ''}" data-i="${dot.i}" style="left:${dot.left}%;--lane:0;--pile:${dot.pile}" aria-label="${esc(`${T.words(dot.day)}: ${dot.title}`)}"></a>`);
  const html = `<div class="lk-time-track" data-start="${laid.start}">${parts.join('')}</div>`;
  el.className = 'lk-time lk-time-strip'; el.style.setProperty('--lanes', '1'); el.lkDots = dots; el.lkToday = today;
  if (el.lkHtml !== html) { el.innerHTML = html; el.lkHtml = html; }
  else if (el.querySelector('.lk-time-name')) el.classList.add('lk-time-named');   // drawn again under the pointer: the name it shows stays
  settle(el);
  if (el.lkWired) return;
  el.lkWired = true;
  el.addEventListener('click', event => { const dot = event.target.closest('.lk-time-dot'); if (dot) pressed(el.lkDots[Number(dot.dataset.i)]); });
  const name = dot => {
    const track = el.querySelector(':scope > .lk-time-track'), one = dot && el.lkDots[Number(dot.dataset.i)];
    let tag = track?.querySelector(':scope > .lk-time-name');
    if (!one) { tag?.remove(); el.classList.remove('lk-time-named'); return; }
    tag ||= track.appendChild(el.ownerDocument.createElement('span'));
    tag.className = 'lk-time-name';
    tag.innerHTML = `<span class="lk-day">${esc(G.days.short(one.day, el.lkToday))}</span> ${esc(one.title)}`;   // the day as the task's line says it
    // From the dot on, as far as the line has room; a name longer than the room left after the dot stands back towards the start.
    const x = dot.offsetLeft + dot.offsetWidth / 2, wide = track.clientWidth;
    tag.style.left = `${Math.max(0, Math.min(x - 8, wide - tag.offsetWidth))}px`;
    el.classList.add('lk-time-named');
  };
  el.addEventListener('mouseover', event => name(event.target.closest('.lk-time-dot')));
  el.addEventListener('mouseleave', () => name(null));
}
G.timeline = { keep, act, narrowing, setting, strip };
G.timeline.CSS = `
.lk-time { position: relative; margin: 8px 0 6px; padding-top: 16px; --lk-time-row: 18px; outline: none; }
.lk-time.lk-time-tall { --lk-time-row: 60px; }
.lk-time.lk-time-tall.lk-time-laned { --lk-time-row: 40px; }
.lk-time.lk-time-laned { padding-left: 6.5rem; }
.lk-time-year { position: absolute; top: 0; left: 0; padding-left: calc(var(--lk-mark-box) + var(--lk-mark-gap) - 18px);   /* on the head's words' edge */ font-size: var(--lk-small); line-height: 14px; color: var(--lk-quiet); }
.lk-time-track { position: relative; height: calc(var(--lanes, 1) * var(--lk-time-row) + 18px); cursor: crosshair; user-select: none; touch-action: none; }
.lk-time-rule { position: absolute; left: 0; right: 0; top: calc((var(--lane) + 1) * var(--lk-time-row) - 9px); height: 1px; background: var(--lk-line); pointer-events: none; }
.lk-time-month { position: absolute; bottom: 0; padding-left: 3px; font-size: var(--lk-small); line-height: 14px; color: var(--lk-quiet); pointer-events: none; white-space: nowrap; }
.lk-time-month::before { content: ""; position: absolute; left: 0; top: -17px; height: 8px; border-left: 1px solid var(--lk-line); }
.lk-time-today { position: absolute; top: calc(var(--lanes, 1) * var(--lk-time-row) - 17px); height: 16px; border-left: 1.2px solid var(--lk-text); pointer-events: none; }
.lk-time-today > span { position: absolute; top: calc(-16px - var(--lanes, 1) * var(--lk-time-row) + 17px); right: -4px;   /* on the year's line: back up the track's 16 and the tick's own top */ font-size: var(--lk-small); line-height: 14px; color: var(--lk-text); white-space: nowrap; }
.lk-time-pick { position: absolute; top: 0; height: calc(var(--lanes, 1) * var(--lk-time-row)); background: var(--lk-wash); border-radius: 3px; pointer-events: none; box-shadow: inset 0 0 0 1px var(--lk-line); }
.lk-time-dot { position: absolute; top: calc((var(--lane, 0) + 1) * var(--lk-time-row) - 12.5px - var(--pile, 0) * 9px); width: 7px; height: 7px; margin-left: -3.5px; box-sizing: border-box; border-radius: 50%; background: var(--lk-text); opacity: .75; cursor: pointer; }
.lk-time-dot:hover { opacity: 1; box-shadow: 0 0 0 3px var(--lk-wash); }
.lk-time-dot.off { opacity: .22; }
.lk-time-dot.late { background: var(--lk-going); opacity: 1; }
/* A strip over a list (Todo's, Search's) is its line and one row of words under it: the months, the first with its year, and the
   word today under its tick (F85: 52 high on 27 November 2026, 47 after, 31 now). The line stands 3 down, today's tick reaching 5
   above it and 1 short of the words. */
.lk-time.lk-time-strip { --lk-time-row: 12px; padding-top: 5px; }
.lk-time-strip .lk-time-track { height: calc(var(--lk-time-row) + 14px); cursor: default; }
.lk-time-strip .lk-time-month::before { top: -13px; }
.lk-time-strip .lk-time-today > span { top: 17px; }
.lk-time-strip .lk-time-name { top: calc(var(--lk-time-row) - 2px); max-width: 100%; box-sizing: border-box; transform: none; }
.lk-time-strip.lk-time-named .lk-time-month { color: transparent; }
/* A word that would stand on another or past the edge (settle): today after its tick, a month's name left out, its tick kept. */
.lk-time-today > span.lk-time-after { right: auto; left: 3px; }
.lk-time-month.lk-time-hush { color: transparent; }
.lk-time-dot.at { opacity: 1; box-shadow: 0 0 0 2px var(--lk-paper), 0 0 0 3.2px var(--lk-text); }
.lk-time-more { position: absolute; top: calc((var(--lane, 0) + 1) * var(--lk-time-row) - 16px - var(--pile, 0) * 9px); transform: translateX(-50%); font-size: var(--lk-small); line-height: 12px; color: var(--lk-quiet); pointer-events: none; }
.lk-time-name { position: absolute; top: calc((var(--lane, 0) + 1) * var(--lk-time-row) - 31px - var(--pile, 0) * 9px); transform: translateX(-8px); max-width: 60%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--lk-small); line-height: 16px; padding: 0 4px; background: var(--lk-paper); color: var(--lk-text); border-radius: 3px; pointer-events: none; z-index: 1; }
.lk-time-name .lk-day { color: var(--lk-quiet); }
.lk-time-name.end { transform: translateX(calc(-100% + 8px)); }
.lk-time-named .lk-time-today > span { visibility: hidden; }
.lk-time-lane { position: absolute; left: calc(var(--lk-mark-box) + var(--lk-mark-gap) - 18px); top: calc(16px + (var(--lane) + 1) * var(--lk-time-row) - 17px); width: 6rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--lk-small); line-height: 16px; color: var(--lk-quiet); cursor: pointer; }
.lk-time-lane:hover, .lk-time-lane.on { color: var(--lk-text); }
.lk-time-lane.off { opacity: .55; }
.lk-time-count { color: var(--lk-off); }`;
})();
