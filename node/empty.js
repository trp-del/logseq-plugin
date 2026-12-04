/* NODE: how many of a node's properties are empty. A node's empty properties are kept out of sight; every bullet on the screen
   that has some says how many at the right end of its own line, after its tags: a faint number, there without the pointer, so
   a long outline is read at a glance (the owner, 4 December 2026: "just a number on the right of the tag", drawn as one line
   down the right edge). A press lists them, and the one chosen is filled with Logseq's own list, calendar or box. Until
   0.40.4 a mark stood after the words instead ("P 3"), there only under the pointer.
     G.empty.start(base)   stands it, whichever parts run; G.empty.CSS its rules */
(function () {
const G = window.PluginDoor;
const CSS = `.lk-empty-count { position: absolute; right: 0; top: 2px; display: inline-flex; align-items: center; justify-content: flex-end; min-width: 20px; height: 20px; margin: 0; padding: 0 4px; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-quiet); font: inherit; font-size: var(--lk-small); line-height: 20px; font-variant-numeric: tabular-nums; cursor: pointer; opacity: 0; transition: opacity var(--lk-fade-hover), background-color var(--lk-fade); }
.lk-empty-count:not([data-rest="0"]) { opacity: .5; }
.lk-empty-count:hover { opacity: 1; background: var(--lk-wash); }
.lk-empty-count:focus { outline: none; }   /* the list closed gives it the keys back: it goes faint again, as before the press */
.lk-empty-full, .lk-empty-count:hover > .lk-empty-rest { display: none; }
.lk-empty-count:hover > .lk-empty-full { display: inline; }`;
function start(base) {
  const doc = G.host(), view = doc.defaultView;
  const written = G.undo.written, unread = error => G.write.refused('The choices could not be read', error);
  const fill = (uuid, prop, where) => (prop.builtin ? G.pick.builtin : G.pick.value)(where, prop, written(uuid)).catch(unread);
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
  /* The list a press opens: the empty rows on the screen, each filled in its own place, then the properties with no row to fill
     (those Logseq hides while empty, set to Hide empty value; a task's Priority, Scheduled and Deadline), which ask for their
     value as Pick nodes does (G.pick.value) and, once written, are shown by Logseq (the owner, 29 November 2026: "can the plus
     allow properties that are hidden when empty appear as well?"). One already on the screen is offered once, by its row. */
  const list = (spot, where) => {
    const named = new Set(spot.rows.map(one => one.name)), extra = spot.extra.filter(prop => !named.has(prop.title));
    G.menu(where, [{ group: 'Empty here' }, ...spot.rows.map(one => ({ word: one.name, face: 'prop', take: () => setTimeout(() => G.touch.fillEmpty(one.row), 0) })),
      ...extra.map(prop => ({ word: prop.title, face: 'prop', take: () => setTimeout(() => fill(spot.uuid, prop, where), 0) }))]);
  };
  /* The count at rest. It counts what the bullet's tags give it and it holds nothing in (the owner, 4 December 2026: "with a
     large outline of bullets I would have no idea unless i went and hovered over each thing"). A task's own Priority, Scheduled
     and Deadline are not counted at rest (every task would say 2 for ever): they join the number, and the list, as the pointer
     comes onto it, and a task with nothing else empty shows its number only then.
       known  uuid -> { given, own } as read (G.read.emptiesOf), null while it is read; was: what was known before the graph
              changed, said until the new reading is in, so no number goes and comes back at every change */
  const known = new Map(), wanted = new Set(); let was = new Map(), asking = 0;
  const ask = uuid => {
    known.set(uuid, null); wanted.add(uuid);
    if (!asking) asking = view.setTimeout(() => {
      asking = 0; const uuids = [...wanted]; wanted.clear();
      G.read.emptiesOf(uuids).then(got => { for (const u of uuids) known.set(u, got.get(u) || { given: [], own: [] }); count(); }, () => { for (const u of uuids) known.delete(u); });
    }, 40);
  };
  const facts = uuid => { if (!known.has(uuid)) ask(uuid); return known.get(uuid) || was.get(uuid) || null; };
  const press = event => {
    const mark = event.currentTarget, slot = G.touch.emptySlots().find(one => one.mark === mark), got = slot && facts(slot.uuid);
    event.preventDefault(); event.stopPropagation();
    if (slot) list({ uuid: slot.uuid, rows: slot.rows, extra: [...(got?.given || []), ...(got?.own || [])] }, mark);
  };
  function count() {
    for (const slot of G.touch.emptySlots()) {
      const got = facts(slot.uuid), named = new Set(slot.rows.map(one => one.name));
      const rest = slot.rows.length + (got?.given || []).filter(prop => !named.has(prop.title)).length, full = rest + (got?.own || []).filter(prop => !named.has(prop.title)).length;
      let mark = slot.mark;
      if (!full) { mark?.remove(); continue; }
      if (!mark) {
        mark = doc.createElement('button'); mark.type = 'button'; mark.className = 'lk-empty-count'; mark.tabIndex = -1;
        mark.innerHTML = '<span class="lk-empty-rest"></span><span class="lk-empty-full"></span>';
        for (const type of ['pointerdown', 'mousedown']) mark.addEventListener(type, event => { event.preventDefault(); event.stopPropagation(); });   // the bullet keeps the keys
        mark.addEventListener('click', press);
        slot.put(mark);
      }
      const words = `${full} empty ${full === 1 ? 'property' : 'properties'}`;
      if (mark.dataset.rest !== String(rest)) { mark.dataset.rest = String(rest); mark.firstElementChild.textContent = rest ? String(rest) : ''; }
      if (mark.lastElementChild.textContent !== String(full)) { mark.lastElementChild.textContent = String(full); mark.title = words; mark.setAttribute('aria-label', words); }
    }
  }
  base.onStop(G.touch.watch(count));
  base.onStop(G.touch.changed(() => { was = new Map([...was, ...[...known].filter(([, got]) => got)]); known.clear(); count(); }));
  base.onStop(() => { view.clearTimeout(asking); for (const el of doc.querySelectorAll('.lk-empty-count')) el.remove(); });
}
G.empty = { start, CSS };
})();
