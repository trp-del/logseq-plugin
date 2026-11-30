/* BESIDE: what a folded bullet holds, said after its words while it is folded, small and grey, as before the rebuild (0.5.17; the
   owner chose it back on 26 November 2026). Only what asks something of you (the owner, 24 November 2026: "just do tasks and
   assets and due dates. nothing more"): an open circle with the number of unfinished tasks under it at any depth, or done of all
   ("1/3") once some are done, the circle ticked when all are; the pictures, PDFs and other files right under it, each an icon with
   its number; the nearest day an unfinished task is due ("due Oct 19", "was due Oct 12" once passed). A ↳ leads it.
   A folded bullet that holds nothing unfolding would show (no bullet under it, only empty or hidden properties) is marked bare,
   and is drawn as one not folded (touch.FOLDED). */
(function () {
const G = window.PluginDoor, D = G.days;
const due = (day, today = D.number(new Date())) => day === today ? 'due today' : `${day < today ? 'was due' : 'due'} ${D.short(day, today)}`;
const shows = held => held && (held.task || held.done || held.image || held.pdf || held.video || held.file || held.due);
const said = held => {
  const words = [];
  if (held.done) words.push(`${held.done} of ${held.task + held.done} tasks under it done`); else if (held.task) words.push(`${held.task} unfinished ${held.task === 1 ? 'task' : 'tasks'} under it`);
  if (held.image) words.push(`${held.image} ${held.image === 1 ? 'picture' : 'pictures'}`);
  if (held.pdf) words.push(`${held.pdf} ${held.pdf === 1 ? 'PDF' : 'PDFs'}`);
  if (held.video) words.push(`${held.video} ${held.video === 1 ? 'video' : 'videos'}`);
  if (held.file) words.push(`${held.file} ${held.file === 1 ? 'file' : 'files'}`);
  if (held.due) words.push(due(held.due));
  return words.join(' · ');
};
function html(held) {
  const pair = (name, n) => `<span class="lk-pair">${G.touch.icon(name, 14)}<span>${n}</span></span>`, parts = ['<span class="lk-lead" aria-hidden="true">↳</span>'];
  if (held.done) parts.push(pair(held.task ? 'circle' : 'circle-check', `${held.done}/${held.task + held.done}`)); else if (held.task) parts.push(pair('circle', held.task));
  // The pictures, PDFs, videos and other files right under it are one: each kind's icon, side by side, then all of them counted
  const kinds = [['image', 'photo'], ['pdf', 'file-type-pdf'], ['video', 'video'], ['file', 'file']].filter(([key]) => held[key]), total = kinds.reduce((sum, [key]) => sum + held[key], 0);
  if (total) parts.push(`<span class="lk-pair lk-assets">${kinds.map(([, name]) => G.touch.icon(name, 14)).join('')}<span>${total}</span></span>`);
  if (held.due) parts.push(`${parts.length > 1 ? '<span class="lk-sep" aria-hidden="true">·</span>' : ''}<span>${G.esc(due(held.due))}</span>`);
  return parts.join('');
}
G.part({
  key: 'folded', title: 'What a folded bullet holds', about: 'After a folded bullet’s words: its unfinished tasks, the files right under it and the nearest day due.',
  start(base) {
    base.style('folded', `${G.touch.FOLDED}
.lk-held-note { display: inline-flex; align-items: baseline; gap: .25em; margin-left: .5em; white-space: nowrap; user-select: none; cursor: default; font-size: var(--lk-small); color: var(--lk-quiet); font-weight: 400; }
.lk-held-note .lk-pair > :not(:last-child) { align-self: center; width: 14px; height: 14px; }
.lk-held-note .lk-assets { gap: .1em; }
.lk-held-note .lk-pair { display: inline-flex; align-items: baseline; gap: .15em; }
.lk-held-note .lk-pair + .lk-pair { margin-left: .35em; }
.lk-held-note .lk-sep { margin: 0 .1em; }`);
    const held = new Map(), asked = new Set();
    /* A bullet's note put away (the owner, 29 November 2026: "hide the bullet end information per bullet"): a right-click on the
       note offers Hide, and the line in a bullet's own right-click menu brings it back (it hides it as well). Kept on this
       computer, by the bullet; nothing in the graph changes. */
    const away = G.touch.keptParts('lk.folded-hidden', 300);
    const hidden = uuid => away.get(String(uuid).toLowerCase(), false) === true;
    const toggle = uuid => { const key = String(uuid).toLowerCase(); if (hidden(key)) away.drop(key); else away.set(key, true); draw(); };
    let stopped = false;
    const draw = () => {
      if (stopped) return;
      const missing = [];
      G.touch.unbare();
      for (const spot of G.touch.foldedSpots()) {
        if (!held.has(spot.uuid)) { if (!asked.has(spot.uuid)) missing.push(spot.uuid); continue; }   // a bare mark stays while it is read again: no ring that comes and goes
        const now = held.get(spot.uuid), key = JSON.stringify(now);
        spot.bare(now?.bare);
        if (!shows(now) || hidden(spot.uuid)) { spot.at?.remove(); continue; }
        if (spot.at?.dataset.held === key) continue;
        spot.at?.remove();
        const el = G.host().createElement('span');
        el.className = 'lk-held-note'; el.contentEditable = 'false'; el.dataset.held = key; el.title = said(now); el.innerHTML = html(now);
        for (const type of ['mousedown', 'pointerdown', 'click']) el.addEventListener(type, event => event.stopPropagation());
        el.addEventListener('contextmenu', event => { event.preventDefault(); event.stopPropagation(); G.menu(el, [{ word: 'Hide the info at the end', take: () => toggle(spot.uuid) }]); });
        spot.put(el);
      }
      if (missing.length) read(missing);
    };
    /* A read that fails is said once and left: the bullets are asked about again when the screen or the graph next changes
       (draw runs then), never at once, which went round without end while the graph could not be read. */
    let failing = false;
    const read = async uuids => {
      for (const uuid of uuids) asked.add(uuid);
      let found = null;
      try { found = await G.read.folded(uuids); }
      catch (error) { if (!failing) console.error('Logseq Plugin: what a folded bullet holds could not be read', error); failing = true; }
      for (const uuid of uuids) asked.delete(uuid);
      if (stopped || !found) return;
      failing = false;
      for (const uuid of uuids) held.set(uuid, found.get(uuid) || null);
      draw();
    };
    /* The line in a bullet's right-click menu says what it will do for that bullet (the owner, 30 November 2026: "has to be a
       toggle ... because one would not know if something is hidden"): Hide the info at the end, or Show the info at the end
       while it is hidden. Logseq takes one fixed name for a plugin's line, so the line's words are changed as the menu opens,
       for the bullet it opened on; the fixed name stays on the line (data-lk-name), so a line hidden by name stays hidden. */
    const LINE = 'Hide or show the info at the end';
    G.touch.menuItem(LINE, asked => { if (asked?.uuid) toggle(asked.uuid); }, { page: false });
    const relabel = () => {
      const doc = G.host();
      for (const row of doc.querySelectorAll('.ls-context-menu-content [role="menuitem"], .ui__context-menu-content [role="menuitem"]')) {
        const was = row.dataset.lkName || row.textContent.replace(/\s+/g, ' ').trim();
        if (was !== LINE) continue;
        row.dataset.lkName = LINE;
        const [uuid] = G.touch.actingBlocks();
        const word = uuid && hidden(uuid) ? 'Show the info at the end' : 'Hide the info at the end';
        const walker = doc.createTreeWalker(row, 4);   // the text inside the line, wherever Logseq put it
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
          const now = text.nodeValue.trim();
          if ((now === LINE || /^(Hide|Show) the info at the end$/.test(now)) && now !== word) { text.nodeValue = text.nodeValue.replace(now, word); break; }
        }
      }
    };
    base.onStop(G.touch.watch(relabel, { at: '.ls-context-menu-content, .ui__context-menu-content' }));
    base.onStop(G.touch.watch(draw));
    // What a folded bullet holds (statuses, days, files) is not changed by bullets' words alone (F88).
    base.onStop(G.touch.changed(what => { if (what?.words) return; held.clear(); draw(); }));
    base.onStop(() => { stopped = true; for (const el of G.host().querySelectorAll('.lk-held-note')) el.remove(); G.touch.unbare(true); });
  },
});
})();
