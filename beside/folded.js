/* BESIDE: what a folded bullet holds, said after its words while it is folded, small and grey, as before the rebuild (0.5.17; the
   owner chose it back on 26 November 2026). Only what asks something of you (the owner, 24 November 2026: "just do tasks and
   assets and due dates. nothing more"): an open circle with the number of unfinished tasks under it at any depth, or done of all
   ("1/3") once some are done, the circle ticked when all are; an envelope with the number of bullets tagged Email under it at any depth
   (the owner, 16 December 2026: "we should at emails as part of the items to count"); the pictures, documents, videos and other files
   right under it, each an icon with its number; the nearest day an unfinished task is due ("due Oct 19", "was due Oct 12" once passed). Nothing leads it (the
   owner, 10 December 2026: "Remove the arrow"; a ↳ did), and the files are the plugin's own small drawings (look.file): a
   document, a PDF among them, a rectangle with the paragraph mark; a video the play triangle.
   A folded bullet that holds nothing unfolding would show (no bullet under it, only empty or hidden properties) is marked bare,
   and is drawn as one not folded (touch.FOLDED). */
(function () {
const G = window.PluginDoor, D = G.days;
const due = (day, today = D.number(new Date())) => day === today ? 'due today' : `${day < today ? 'was due' : 'due'} ${D.short(day, today)}`;
const shows = held => held && (held.task || held.done || held.email || held.image || held.doc || held.video || held.file || held.due);
const said = held => {
  const words = [];
  if (held.done) words.push(`${held.done} of ${held.task + held.done} tasks under it done`); else if (held.task) words.push(`${held.task} unfinished ${held.task === 1 ? 'task' : 'tasks'} under it`);
  if (held.email) words.push(`${held.email} ${held.email === 1 ? 'email' : 'emails'}`);
  if (held.image) words.push(`${held.image} ${held.image === 1 ? 'picture' : 'pictures'}`);
  if (held.doc) words.push(`${held.doc} ${held.doc === 1 ? 'document' : 'documents'}`);
  if (held.video) words.push(`${held.video} ${held.video === 1 ? 'video' : 'videos'}`);
  if (held.file) words.push(`${held.file} ${held.file === 1 ? 'file' : 'files'}`);
  if (held.due) words.push(due(held.due));
  return words.join(' · ');
};
function html(held) {
  const pair = (name, n) => `<span class="lk-pair">${G.touch.icon(name, 14)}<span>${n}</span></span>`, parts = [];
  if (held.done) parts.push(pair(held.task ? 'circle' : 'circle-check', `${held.done}/${held.task + held.done}`)); else if (held.task) parts.push(pair('circle', held.task));
  if (held.email) parts.push(pair('mail', held.email));   // after the tasks, as they are counted the same way: at any depth
  // The pictures, PDFs, videos and other files right under it are one: each kind's icon, side by side, then all of them counted
  const kinds = ['image', 'doc', 'video', 'file'].filter(key => held[key]), total = kinds.reduce((sum, key) => sum + held[key], 0);
  if (total) parts.push(`<span class="lk-pair lk-assets">${kinds.map(key => G.look.file(key, 14)).join('')}<span>${total}</span></span>`);
  if (held.due) parts.push(`${parts.length ? '<span class="lk-sep" aria-hidden="true">·</span>' : ''}<span>${G.esc(due(held.due))}</span>`);
  return parts.join('');
}
G.part({
  key: 'folded', title: 'Folded summary', about: 'After a folded bullet’s words: its unfinished tasks, its emails, the files right under it and the nearest day due.',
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
        el.addEventListener('contextmenu', event => { event.preventDefault(); event.stopPropagation(); G.menu(el, [{ word: 'Hide folded summary', take: () => toggle(spot.uuid) }]); });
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
       toggle ... because one would not know if something is hidden"): Hide folded summary, or Show folded summary
       while it is hidden. Logseq takes one fixed name for a plugin's line, so the line's words are changed as the menu opens,
       for the bullet it opened on; the fixed name stays on the line (data-lk-name), so a line hidden by name stays hidden. */
    const LINE = 'Hide or show folded summary';
    G.touch.menuItem(LINE, asked => { if (asked?.uuid) toggle(asked.uuid); }, { page: false, was: 'Hide or show the info at the end' });
    const words = () => { const [uuid] = G.touch.actingBlocks(); return uuid && hidden(uuid) ? 'Show folded summary' : 'Hide folded summary'; };
    G.touch.menuLineWords(base, LINE, words);   // the words are changed in the ground, which alone knows Logseq's menu
    base.onStop(G.touch.watch(draw));
    // What a folded bullet holds (statuses, days, files) is not changed by bullets' words alone (F88).
    base.onStop(G.touch.changed(what => { if (what?.words) return; held.clear(); draw(); }));
    base.onStop(() => { stopped = true; for (const el of G.host().querySelectorAll('.lk-held-note')) el.remove(); G.touch.unbare(true); });
  },
});
})();
