/* BESIDE: a bullet's note, as Workflowy has one (the owner, 16 December 2026: "Can we add a subtitle to bullets so they are
   always seen like in workflowy? maybe just make it notes property? ... I can access it with a modifier enter", then "make it
   look like workflowy", "it should not dissappear when folded", and "don't put Notes": no name before it). The note is the property Note (the owner, 16 December 2026: "actually just do Note"), one of
   words, made the first time it is asked for: it lives in the graph and stays without the plugin, as a plain property.
   It is drawn as the bullet's second line, small and grey, with no name before it (touch.note), folded too: the plugin draws
   its words under every bullet, and Logseq's own row stands in only while the note is written in.
   Ctrl-Return while writing a bullet puts the caret in its note, beginning one where there is none; Ctrl-Return in the note goes
   back to the bullet's words (the owner chose Ctrl, 16 December 2026: Shift-Return stays Logseq's new line in a bullet, Cmd-Return
   its task status, Option-Return takes the suggestions). Return in a note makes the next bullet; Shift-Return is a new line of the
   note (the owner, 16 December 2026, after 0.96.1 made Return a new line). A note left empty is taken off. A folded bullet is unfolded for its note to be written and folded again once the note
   is left. A press on a folded bullet's note opens it the same way. */
(function () {
const G = window.PluginDoor, T = () => G.touch.note;
G.part({
  key: 'notes', title: 'Notes under bullets', about: 'Ctrl-Return while writing a bullet writes its note: a second line under its words, small and grey, shown folded too. Ctrl-Return again goes back.',
  start(base) {
    base.style('notes', T().CSS);
    const refold = new Set();   // the bullets unfolded for their note to be written, to fold again once it is left
    let stopped = false;
    base.onStop(() => { stopped = true; });
    const wait = ms => new Promise(done => setTimeout(done, ms));
    // The caret into a bullet's note, the note begun where there is none; a folded bullet unfolded for it first.
    const into = async uuid => {
      try {
        const folded = T().folded(uuid);
        const back = await G.touch.setDown();
        let at = '';
        try { at = await G.write.note(uuid); } catch (error) { await back(); throw error; }
        if (folded) { refold.add(uuid); await T().fold(uuid, false); }
        for (let i = 0; i < 20 && !T().shown(at); i++) await wait(50);
        T().opening(uuid, true);
        await G.touch.edit(at);
        setTimeout(() => T().opening(uuid, false), 1500);   // by then the row holds the caret, which keeps it shown
      } catch (error) { console.warn('Logseq Plugin: the note could not be opened', error); G.say(error?.plain ? `The note was not opened: ${error.message}.` : 'The note could not be opened.', 'warning'); }
    };
    // Leaving a note: an empty one taken off, and a bullet unfolded for it folded again unless the caret stayed inside it.
    const left = async (owner, words) => {
      await wait(200);
      if (stopped) return;
      const now = G.touch.writing();
      if (now && T().owner(now) === owner) return;
      if (!String(words || '').trim()) await G.write.dropNote(owner).catch(error => console.warn('Logseq Plugin: an empty note stayed', error));
      const elsewhere = now && T().bullet(now) !== owner && T().inside(now, owner);
      if (refold.has(owner) && !elsewhere) { refold.delete(owner); await T().fold(owner, true).catch(() => {}); }
    };
    base.onStop(G.touch.key('ctrl+enter', event => {
      const box = G.touch.writing();
      if (!box || event.isComposing || event.repeat) return false;
      const owner = T().owner(box);
      if (owner) { G.touch.edit(owner); return true; }
      const uuid = T().bullet(box);
      if (!uuid) return false;
      into(uuid);
      return true;
    }));
    /* Return in a note makes the next bullet, as Return does at the end of a bullet's words: its first one under it where it
       shows bullets under it, else the next beside it (the owner, 16 December 2026: "enter should go and create a new bullet.
       If I want to add a new line, ill use shift-enter like the common hotkey"). Shift-Return stays Logseq's new line. */
    base.onStop(G.touch.key('enter', event => {
      const box = G.touch.writing(), owner = box && !event.isComposing && !G.touch.busy() ? T().owner(box) : null;
      if (!owner) return false;
      (async () => {
        try {
          const under = T().hasOpenChildren(owner);
          await G.touch.setDown();
          const made = await G.write.nextAfter(owner, under);
          if (made) await G.touch.edit(made);
        } catch (error) { console.warn('Logseq Plugin: no bullet after the note', error); G.say('The next bullet could not be made.', 'warning'); }
      })();
      return true;
    }));
    /* Which note is being written, looked at as the screen changes: Logseq takes the box away without a blur (Escape), so leaving
       is seen as the box no longer being a note's. */
    let open = null;   // { owner, words }
    const look = () => {
      const box = G.touch.writing(), owner = box ? T().owner(box) : null;
      if (open && open.owner !== owner) { const was = open; open = null; left(was.owner, was.words); }
      if (owner) open = { owner, words: box.value };
    };
    base.onStop(G.touch.watch(look, { words: true }));
    base.listen(G.host(), 'focusout', () => setTimeout(look, 0), true);
    base.listen(G.host(), 'input', look, true);
    // Each bullet's note, drawn by the plugin under its words.
    const words = new Map(), asked = new Set();
    let reading = null;
    const draw = () => {
      if (stopped) return;
      const missing = [];
      for (const spot of T().spots()) {
        if (!words.has(spot.uuid)) { if (!asked.has(spot.uuid)) missing.push(spot.uuid); if (spot.at) spot.at.remove(); continue; }
        const text = words.get(spot.uuid);
        if (!text) { if (spot.at) spot.at.remove(); continue; }
        if (spot.at?.textContent === text) continue;
        const el = spot.at || G.host().createElement('div');
        el.className = 'lk-note-line'; el.textContent = text;
        if (!spot.at) spot.put(el);
      }
      if (missing.length && !reading) {
        missing.forEach(uuid => asked.add(uuid));
        reading = G.read.notes(missing).then(found => { for (const uuid of missing) words.set(uuid, found.get(uuid)?.words.trim() || ''); }).catch(() => {}).finally(() => { reading = null; draw(); });
      }
    };
    base.onStop(G.touch.watch(draw));
    base.onStop(G.touch.changed(() => { words.clear(); asked.clear(); draw(); }));
    base.listen(G.host(), 'mousedown', event => {
      const uuid = event.button ? null : T().lineOf(event.target);
      if (!uuid) return;
      event.preventDefault(); event.stopPropagation();
      into(uuid);
    }, true);
    base.onStop(() => { for (const el of G.host().querySelectorAll('.lk-note-line')) el.remove(); for (const spot of T().spots()) T().opening(spot.uuid, false); });
  },
});
})();
