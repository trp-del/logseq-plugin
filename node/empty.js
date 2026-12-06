/* NODE: how many of a node's properties are empty. A node's empty properties are kept out of sight; every bullet on the screen
   that has some says how many at the right end of its own line, after its tags: a faint number, there without the pointer, so
   a long outline is read at a glance (the owner, 4 December 2026: "just a number on the right of the tag", drawn as one line
   down the right edge). A press lists them, and the one chosen is filled with Logseq's own list, calendar or box. Until
   0.40.4 a mark stood after the words instead ("P 3"), there only under the pointer.
     G.empty.start(base)   stands it, whichever parts run; G.empty.CSS its rules */
(function () {
const G = window.PluginDoor;
const CSS = `.lk-empty-count { position: absolute; right: 0; top: 2px; display: inline-flex; align-items: center; justify-content: center; min-width: 12px; height: 20px; margin: 0; padding: 0 2px; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-quiet); font: inherit; font-size: var(--lk-small); line-height: 20px; font-variant-numeric: tabular-nums; cursor: pointer; opacity: .5; transition: opacity var(--lk-fade-hover), background-color var(--lk-fade); }
.lk-empty-count[data-quiet] { opacity: 0; }   /* not said at rest: there as the pointer comes onto its place */
.lk-empty-count:hover { opacity: 1; background: var(--lk-wash); }
.lk-empty-count:focus { outline: none; }   /* the list closed gives it the keys back: it goes faint again, as before the press */`;
function start(base, { atRest = true } = {}) {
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
     (those Logseq hides while empty, set to Hide empty value), which ask for their value as Pick nodes does (G.pick.value) and,
     once written, are shown by Logseq (the owner, 29 November 2026: "can the plus allow properties that are hidden when empty
     appear as well?"). One already on the screen is offered once, by its row. A task's own Priority, Scheduled and Deadline,
     whichever is not set, come after those under their own heading: the number does not count them. Nor does it count a
     hidden property, which has a row only while Logseq shows the hidden ones: those rows are listed under "Hidden". Nor, since
     0.51.0, one seldom filled on the bullet's tags (fewer than 1 in 10 of at least 10 of their notes: core/tags.js seldom; the
     owner agreed, 6 December 2026, "ok agree"), so a bullet with only those empty says nothing: they are listed under
     "Seldom filled". */
  const list = (spot, where) => {
    const drawn = new Map(spot.rows.map(one => [one.name, one])), task = new Set(spot.own.map(prop => prop.title)), hid = new Set(spot.hidden || []), rare = new Set((spot.seldom || []).map(prop => prop.title));
    const inRow = one => ({ word: one.name, face: 'prop', take: () => setTimeout(() => G.touch.fillEmpty(one.row), 0) }), asked = prop => ({ word: prop.title, face: 'prop', take: () => setTimeout(() => fill(spot.uuid, prop, where), 0) });
    const here = [...spot.rows.filter(one => !task.has(one.name) && !hid.has(one.name) && !rare.has(one.name)).map(inRow), ...spot.given.filter(prop => !drawn.has(prop.title)).map(asked)];
    const seldom = (spot.seldom || []).map(prop => drawn.has(prop.title) ? inRow(drawn.get(prop.title)) : asked(prop));   // filled in few of the tag's notes: not counted, offered last
    const unseen = spot.rows.filter(one => !task.has(one.name) && hid.has(one.name)).map(inRow);   // hidden ones, on the screen only while Logseq shows them
    const own = spot.own.map(prop => drawn.has(prop.title) ? inRow(drawn.get(prop.title)) : asked(prop));   // a task's own, also where Logseq draws their rows (its hidden properties shown)
    G.menu(where, [...(here.length ? [{ group: 'Empty here' }, ...here] : []), ...(seldom.length ? [{ group: 'Seldom filled' }, ...seldom] : []), ...(unseen.length ? [{ group: 'Hidden' }, ...unseen] : []), ...(own.length ? [{ group: 'Task' }, ...own] : [])]);
  };
  /* The count. It says how many properties the bullet's tags give it that it holds nothing in, at rest (the owner, 4 December
     2026: "with a large outline of bullets I would have no idea unless i went and hovered over each thing"), and is the same
     number under the pointer (the owner's recording of 0.41.0, where a task's 2 became 5 as the pointer came: "the number
     changes when I hover over it"). A task's own Priority, Scheduled and Deadline are not in it, or every task would say 2 for
     ever: they are in the list, and a task with nothing else empty has no number (the owner, 4 December 2026, of one that
     was there only under the pointer: "that 3 is invisible until I hover", and chose that it never show). With atRest off
     (Preferences, "How many of a bullet's properties are empty...") no number is said at rest: each is there under the
     pointer only (data-quiet).
       known  uuid -> { given, own } as read (G.read.emptiesOf), null while it is read; was: what was known before the graph
              changed, said until the new reading is in, so no number goes and comes back at every change */
  const known = new Map(), wanted = new Set(); let was = new Map(), asking = 0;
  const ask = uuid => {
    known.set(uuid, null); wanted.add(uuid);
    if (!asking) asking = view.setTimeout(() => {
      asking = 0; const uuids = [...wanted]; wanted.clear();
      G.read.emptiesOf(uuids).then(got => { for (const u of uuids) known.set(u, got.get(u) || { given: [], own: [], hidden: [], seldom: [] }); count(); }, () => { for (const u of uuids) known.delete(u); });
    }, 40);
  };
  const facts = uuid => { if (!known.has(uuid)) ask(uuid); return known.get(uuid) || was.get(uuid) || null; };
  const press = event => {
    const mark = event.currentTarget, slot = G.touch.emptySlots().find(one => one.mark === mark), got = slot && facts(slot.uuid);
    event.preventDefault(); event.stopPropagation();
    if (slot) list({ uuid: slot.uuid, rows: slot.rows, given: got?.given || [], own: got?.own || [], hidden: got?.hidden || [], seldom: got?.seldom || [] }, mark);
  };
  function count() {
    for (const slot of G.touch.emptySlots()) {
      /* The same number whatever Logseq draws of the bullet just now (the owner's recording, 4 December 2026, where it went
         3, 6, 7 as the hidden properties and then every property were shown): each empty property once, by its name, and a
         task's own never, drawn as rows or not. A hidden property is never counted either: it was, while its row was shown
         (the owner's two pictures of 4 December 2026, a bullet's 2 that read 3 with the hidden ones shown). */
      const got = facts(slot.uuid), task = new Set((got?.own || []).map(prop => prop.title)), hid = new Set([...(got?.hidden || []), ...(got?.seldom || []).map(prop => prop.title)]), rows = slot.rows.filter(one => !task.has(one.name) && !hid.has(one.name)), named = new Set(rows.map(one => one.name));
      const n = rows.length + (got?.given || []).filter(prop => !named.has(prop.title)).length;
      let mark = slot.mark;
      if (!n) { mark?.remove(); continue; }
      if (!mark) {
        mark = doc.createElement('button'); mark.type = 'button'; mark.className = 'lk-empty-count'; mark.tabIndex = -1;
        for (const type of ['pointerdown', 'mousedown']) mark.addEventListener(type, event => { event.preventDefault(); event.stopPropagation(); });   // the bullet keeps the keys
        mark.addEventListener('click', press);
        slot.put(mark);
      }
      const said = String(n), words = `${n} empty ${n === 1 ? 'property' : 'properties'}`;
      if (mark.textContent !== said) { mark.textContent = said; mark.title = words; mark.setAttribute('aria-label', words); mark.toggleAttribute('data-wide', said.length > 1); }
      mark.toggleAttribute('data-quiet', !atRest);
    }
  }
  base.onStop(G.touch.watch(count));
  base.onStop(G.touch.changed(() => { was = new Map([...was, ...[...known].filter(([, got]) => got)]); known.clear(); count(); }));
  base.onStop(() => { view.clearTimeout(asking); for (const el of doc.querySelectorAll('.lk-empty-count')) el.remove(); });
}
G.empty = { start, CSS };
})();
