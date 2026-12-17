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
    const into = async (uuid, place) => {
      try {
        const folded = T().folded(uuid);
        const back = await G.touch.setDown();
        let at = '';
        try { at = await G.write.note(uuid); } catch (error) { await back(); throw error; }
        if (folded) { refold.add(uuid); await T().fold(uuid, false); }
        for (let i = 0; i < 20 && !T().shown(at); i++) await wait(50);
        opening = uuid; draw();   // a note just begun has its line, empty, for Logseq's box to lie on
        T().opening(uuid, true);
        await G.touch.edit(at, place);
        for (let i = 0; i < 60 && T().owner(G.touch.writing()) !== uuid; i++) await wait(25);
        opened(uuid);
      } catch (error) { opened(uuid); console.warn('Logseq Plugin: the note could not be opened', error); G.say(error?.plain ? `The note was not opened: ${error.message}.` : 'The note could not be opened.', 'warning'); }
    };
    const opened = uuid => { T().opening(uuid, false); if (opening === uuid) opening = null; look(); draw(); };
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
       If I want to add a new line, ill use shift-enter like the common hotkey"). Shift-Return stays Logseq's new line.
       The bullet is made with the caret still in the note, which Logseq saves as the caret goes on: putting the note down first
       took 0.2 s more (the owner, the same day: "the enter and creation of new node is slow"). What is typed until the new
       bullet has the caret is kept from the note and put in the bullet. */
    let ahead = null;   // the letters typed since Return, while the next bullet is made
    base.listen(G.host(), 'keydown', event => {
      if (ahead === null || event.isComposing || event.ctrlKey || event.metaKey) return;
      if (event.key.length === 1) ahead += event.key; else if (event.key === 'Backspace') ahead = ahead.slice(0, -1); else if (event.key !== 'Enter') return;
      event.preventDefault(); event.stopImmediatePropagation();
    }, true);
    base.onStop(G.touch.key('enter', event => {
      const box = G.touch.writing(), owner = box && !event.isComposing && !G.touch.busy() ? T().owner(box) : null;
      if (!owner) return false;
      if (ahead !== null) return true;
      ahead = '';
      (async () => {
        try {
          const made = await G.write.nextAfter(owner, T().firstUnder(owner));
          if (made) await G.touch.edit(made);
          for (let i = 0; made && i < 60 && T().bullet(G.touch.writing()) !== made.toLowerCase(); i++) await wait(10);
        } catch (error) { console.warn('Logseq Plugin: no bullet after the note', error); G.say('The next bullet could not be made.', 'warning'); }
        const typed = ahead; ahead = null;
        if (typed && G.touch.writing()) G.host().execCommand('insertText', false, typed);
      })();
      return true;
    }));
    /* Which note is being written, looked at as the screen changes: Logseq takes the box away without a blur (Escape), so leaving
       is seen as the box no longer being a note's. */
    let open = null, opening = null;   // { owner, words }; the bullet whose note is being opened
    const look = () => {
      const box = G.touch.writing(), owner = box ? T().owner(box) : null, was = open;
      open = owner ? { owner, words: box.value } : null;
      if (was && was.owner !== owner) { leftAs(was.owner, was.words.trim()); left(was.owner, was.words); }
      if (was?.owner !== owner || was?.words !== open?.words) draw();
    };
    base.onStop(G.touch.watch(look, { words: true }));
    base.listen(G.host(), 'focusout', () => setTimeout(look, 0), true);
    base.listen(G.host(), 'input', look, true);
    /* Each bullet's note, drawn by the plugin under its words. What is drawn stays until what the graph holds has been read again:
       taken away at each change, every note on screen blinked, and the lines under it with it. The words typed are drawn from the
       box itself, and stand after it is left until the graph holds them (Logseq saves a moment later), or 3 seconds. */
    const words = new Map(), fresh = new Set(), typed = new Map(), shown = new WeakMap();
    let reading = null;
    const leftAs = (uuid, text) => {
      const mine = { text }; typed.set(uuid, mine); fresh.delete(uuid);
      setTimeout(() => { if (typed.get(uuid) !== mine) return; typed.delete(uuid); fresh.delete(uuid); draw(); }, 3000);
    };
    const textOf = uuid => open?.owner === uuid ? open.words : typed.has(uuid) ? typed.get(uuid).text : words.get(uuid)?.words || '';
    // The note as it reads once left: its marks and links drawn (the owner, 16 December 2026: "it should allow md to be in formatted mode once out of there"). While it is written in, the words as typed, under the box.
    const drawn = uuid => { const kept = typed.has(uuid) ? null : words.get(uuid); return G.line.marked(kept ? kept.raw : textOf(uuid), kept?.names); };
    const draw = () => {
      if (stopped) return;
      const missing = new Set();
      for (const spot of T().spots()) {
        if (!fresh.has(spot.uuid)) missing.add(spot.uuid);
        const held = open?.owner === spot.uuid || opening === spot.uuid, text = textOf(spot.uuid);
        if (!text && !held) { if (spot.at) spot.at.remove(); continue; }
        const shows = !text || text.endsWith('\n') ? text + '\u200b' : text;   // an empty last line keeps its height
        const html = held ? G.esc(shows) : drawn(spot.uuid);
        if (spot.at && shown.get(spot.at) === html) continue;
        const el = spot.at || G.host().createElement('div');
        el.className = 'lk-note-line'; el.innerHTML = html; shown.set(el, html);
        if (!spot.at) spot.put(el);
      }
      if (missing.size && !reading) {
        missing.forEach(uuid => fresh.add(uuid));
        reading = G.read.notes([...missing]).then(found => {
          for (const uuid of missing) {
            const one = found.get(uuid), text = one?.words.trim() || '';
            words.set(uuid, { words: text, raw: one?.raw.trim() || '', names: one?.names });
            if (typed.get(uuid)?.text === text) typed.delete(uuid);
          }
        }).catch(() => {}).finally(() => { reading = null; draw(); });
      }
    };
    base.onStop(G.touch.watch(draw));
    base.onStop(G.touch.changed(() => { fresh.clear(); draw(); }));
    /* Words pasted into a note are the note's: put in where the caret is, as typed. Logseq took a paste beginning "- " as bullets
       of their own and made one under the bullet, the note left empty (the owner, 16 December 2026, with an Alfred snippet). A
       paste holding files, or no words, stays Logseq's. */
    base.listen(G.host(), 'paste', event => {
      const box = event.target, data = event.clipboardData;
      if (!box || box !== G.touch.writing() || !T().owner(box) || !data || data.files?.length) return;
      const text = G.words.pastedNote(data.getData('text/plain'));
      if (!text) return;
      event.preventDefault(); event.stopImmediatePropagation();
      G.host().execCommand('insertText', false, text);
    }, true);
    const linkAt = event => T().lineOf(event.target) ? event.target.closest('a[data-to], a[data-href]') : null;
    base.listen(G.host(), 'mousedown', event => {
      const uuid = event.button ? null : T().lineOf(event.target);
      if (!uuid) return;
      event.preventDefault(); event.stopPropagation();
      if (linkAt(event)) return;
      // the caret at the letter pressed (the owner, 16 December 2026: it stood "at the end each time")
      const line = event.target.closest('.lk-note-line');
      into(uuid, G.words.typedAt(textOf(uuid), T().letterAt(line, event.clientX, event.clientY)));
    }, true);
    // A press on a link in a note goes where it leads, as in a bullet's words (Shift: in the sidebar); anywhere else it opens the note.
    base.listen(G.host(), 'click', event => {
      const link = linkAt(event);
      if (!link) return;
      event.preventDefault(); event.stopPropagation();
      if (link.dataset.href) G.touch.openUrl(link.dataset.href); else G.touch.open(link.dataset.to, event.shiftKey);
    }, true);
    base.onStop(() => { for (const el of G.host().querySelectorAll('.lk-note-line')) el.remove(); for (const spot of T().spots()) T().opening(spot.uuid, false); });
  },
});
})();
