/* NODE: the mark of empty properties under the pointer. A node's empty properties are kept out of sight; while the pointer is
   near the end of the words of a node that has some, a faint mark stands after them: the P that means property everywhere, and how many are
   empty (the owner, 4 December 2026: "do P number"; a + is kept for making something new). A press lists them, and the one chosen is filled with Logseq's own list, calendar
   or box. At rest, and while keys are typed, there is nothing, and the + takes no room (the owner, 26 November 2026, building
   it from the drawing of three ways).
     G.empty.start(base)   stands it, whichever parts run; G.empty.CSS its one rule */
(function () {
const G = window.PluginDoor;
const CSS = `.lk-plus.lk-empty-plus { position: fixed; z-index: 9; margin: 0; width: auto; padding: 0 4px 0 2px; gap: 1px; font: inherit; font-size: var(--lk-small); line-height: 20px; font-variant-numeric: tabular-nums; transition: opacity var(--lk-fade-hover), background-color var(--lk-fade); }
.lk-plus.lk-empty-plus.lk-gone { opacity: 0; pointer-events: none; }
@starting-style { .lk-plus.lk-empty-plus { opacity: 0; } }   /* it comes and goes in the fade the eye can follow */
.lk-empty-p { flex: none; width: 14px; height: 14px; background: currentColor; -webkit-mask: var(--lk-kind-property) center / contain no-repeat; mask: var(--lk-kind-property) center / contain no-repeat; }`;
function start(base) {
  const doc = G.host();
  let button = null, at = null, last = null, under = null;   // under: the element the pointer was on, and where it stood, when the mark came
  /* The mark comes only as the pointer comes near where it stands: on the line of the bullet's last words, from their last
     word to a little past their end; it fades in, and fades out as the pointer leaves that
     place (the owner's recording, 4 December 2026: "the appearance of the buttons is too jarring and happens when cursor is far
     away"; it came at once wherever the pointer was on the bullet, on its arrow or on its properties too).
       cand   where the mark of the node under the pointer would stand, known as the pointer comes onto an element
       dwell  the wait before it shows; going: the wait while it fades, after which it is taken off the page */
  const BEFORE = 72, AFTER = 96, LINE = 15, DWELL = 0, FADE = 180;   // no wait before it comes: a plain hover, at hover's speed (the owner, 4 December 2026: "return it to normal hover speed")
  let cand = null, px = -1, py = -1, dwell = 0, going = 0;
  const view = doc.defaultView;
  const off = () => { view.clearTimeout(dwell); view.clearTimeout(going); dwell = going = 0; button?.remove(); button = at = under = null; };
  const hide = () => { off(); last = cand = null; };   // at once: a scroll, a key, a press, the pointer gone from the window
  const fade = () => { view.clearTimeout(dwell); dwell = 0; if (!button || going) return; button.classList.add('lk-gone'); going = view.setTimeout(() => { going = 0; button?.remove(); button = at = under = null; }, FADE); };
  const close = () => !!cand && Math.abs(py - (cand.y + 11)) <= LINE && px >= cand.x - BEFORE && px <= cand.x + AFTER;
  /* The properties Logseq hides while empty (Hide empty value) have no row on the screen to fill: they are read from the graph,
     once for each node until the graph changes, and offered after the others; one chosen asks for its value as Pick nodes does
     (G.pick.value), and once written Logseq shows it (the owner, 29 November 2026: "can the plus allow properties that are hidden
     when empty appear as well?"). */
  const quiet = new Map();   // uuid -> [prop], or null while it is read
  const unseen = uuid => {
    if (quiet.has(uuid)) return quiet.get(uuid) || [];
    quiet.set(uuid, null);
    Promise.all([G.read.hiddenEmpties(uuid), G.read.taskEmpties(uuid)]).then(([given, own]) => [...given, ...own]).then(props => { quiet.set(uuid, props); if (at?.uuid === uuid) { at = { ...at, extra: props }; tell(); } else if (last?.isConnected && (!button || going)) consider(last); }, () => quiet.set(uuid, []));
    return [];
  };
  base.onStop(G.touch.changed(() => quiet.clear()));
  const written = G.undo.written, unread = error => G.write.refused('The choices could not be read', error);
  const fill = (uuid, prop) => (prop.builtin ? G.pick.builtin : G.pick.value)(button, prop, written(uuid)).catch(unread);
  /* An empty property that takes a node, pressed in the bullet's own rows: the plugin's list of nodes opens in place of
     Logseq's, whose search finds nothing (ground/touch.js emptyValue). Known by its name among the person's properties; a
     name two properties share, or a property of another kind, is left to Logseq. */
  /* The properties that take a node, by name: read at the start and again after each change to the graph. What was read last
     stays in use until the new reading is in, so a press right after a change is still taken. */
  let nodeProps = null, reading = false;
  const warm = () => { if (reading) return; reading = true; G.read.schema().then(({ props }) => { const seen = new Map(); for (const prop of props.values()) seen.set(prop.title, seen.has(prop.title) ? null : prop); nodeProps = new Map([...seen].filter(([, prop]) => prop && prop.type === 'node')); }).catch(() => {}).finally(() => { reading = false; }); };
  warm(); base.onStop(G.touch.changed(() => setTimeout(warm, 300)));
  base.listen(doc, 'pointerover', () => { if (!nodeProps) warm(); }, true);
  G.touch.emptyValue(base, (uuid, name, where, asking) => {
    const prop = nodeProps?.get(name);
    if (!prop) return false;
    if (asking) return true;
    G.pick.value(where, prop, written(uuid)).catch(unread);
  });
  const list = () => {
    const spot = at, named = new Set(spot.rows.map(one => one.name)), extra = (spot.extra || []).filter(prop => !named.has(prop.title));   // one already on the screen is offered once, by its row
    G.menu(button, [{ group: 'Empty here' }, ...spot.rows.map(one => ({ word: one.name, face: 'prop', take: () => setTimeout(() => { hide(); G.touch.fillEmpty(one.row); }, 0) })),
      ...extra.map(prop => ({ word: prop.title, face: 'prop', take: () => setTimeout(() => fill(spot.uuid, prop), 0) }))]);
  };
  // How many are empty: the rows on the screen, and those Logseq hides while empty that no row names.
  const tell = () => {
    if (!button || !at) return;
    const named = new Set(at.rows.map(one => one.name)), n = at.rows.length + (at.extra || []).filter(prop => !named.has(prop.title)).length, words = `${n} empty ${n === 1 ? 'property' : 'properties'}`;
    button.lastElementChild.textContent = String(n); button.title = words; button.setAttribute('aria-label', words);
  };
  const show = spot => {
    at = spot;
    view.clearTimeout(going); going = 0; button?.classList.remove('lk-gone');
    if (!button) {
      button = doc.createElement('button'); button.type = 'button'; button.className = 'lk-plus lk-empty-plus';
      button.innerHTML = '<span class="lk-empty-p" aria-hidden="true"></span><span class="lk-empty-n"></span>';
      for (const type of ['pointerdown', 'mousedown']) button.addEventListener(type, event => { event.preventDefault(); event.stopPropagation(); });   // the bullet keeps the keys
      button.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); list(); });
      doc.body.appendChild(button);
    }
    button.style.left = spot.x + 'px'; button.style.top = spot.y + 'px'; tell();
  };
  const menuOpen = () => !!doc.querySelector('.lk-menu');
  const consider = target => {
    const near = G.touch.busy() ? null : G.touch.emptiesAt(target, true), extra = near ? unseen(near.uuid) : [];
    cand = near && (near.rows.length || extra.length) ? { ...near, extra, el: target, top: target.getBoundingClientRect().top } : null;
    last = target; weigh();
  };
  // Near its place and stayed a moment: it comes. Away from it: it goes.
  const weigh = () => {
    if (!close()) { view.clearTimeout(dwell); dwell = 0; fade(); return; }
    if (button && !going && at && at.uuid === cand.uuid && at.x === cand.x && at.y === cand.y) return;
    const come = () => { dwell = 0; if (close()) { show(cand); under = { el: cand.el, top: cand.top }; } };
    if (!DWELL) come(); else if (!dwell) dwell = view.setTimeout(come, DWELL);
  };
  base.listen(doc, ['pointermove'], event => {
    if (event.buttons || menuOpen() || event.target.closest?.('.lk-empty-plus')) return;
    px = event.clientX; py = event.clientY;
    if (event.target !== last) consider(event.target); else weigh();
  }, { passive: true });
  base.listen(doc, ['keydown'], () => { if (!menuOpen()) hide(); }, { capture: true, passive: true });
  /* A scroll that moved what the + stands by takes it away; one that moved nothing of it (a scroll told a frame late, after the +
     came, or a place scrolled elsewhere) leaves it: it went at once, and the press meant for it found nothing (F268 in the walk). */
  base.listen(doc, ['scroll'], () => { if (!menuOpen() && (!under || !under.el.isConnected || Math.abs(under.el.getBoundingClientRect().top - under.top) > .5)) hide(); }, { capture: true, passive: true });
  base.listen(doc.documentElement, ['pointerleave'], () => { if (!menuOpen()) hide(); });
  base.listen(doc, ['pointerdown'], event => { if (!menuOpen() && !event.target.closest?.('.lk-empty-plus')) hide(); }, true);   // a press may go to another page: nothing is left standing there
  base.onStop(hide);
}
G.empty = { start, CSS };
})();
