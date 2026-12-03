/* PAGE: Preferences (it was "Plugin settings", too near Logseq's own Plugins and Settings; the owner, 3 December 2026: "a simple
   and easy to understand ... settings panel, organized logically"). One page, in groups by what a thing is for: each feature
   is a line with its switch, its name and one sentence saying what it does, and its own options stand under it, indented.
   Hidden menu items come last, each brought back by a press. Found in the commands (a space in Search), in Logseq's top
   right menu, and by g then , outside a bullet. */
(function () {
const G = window.PluginDoor, H = G.hidden;
// The groups, in the order they stand, each with the features it holds; a feature named in none goes under Other.
const GROUPS = [
  ['Finding and moving around', ['search', 'corner', 'todo', 'split', 'graphs', 'glide', 'keys']],
  ['Pages and what points at them', ['relations', 'through', 'place', 'folded']],
  ['Writing', ['formalise', 'sure', 'where', 'placing', 'kind', 'propmenu', 'headings', 'dollar']],
  ['Tags and properties', ['ontology', 'moving']],
  ['Deleting, restoring and moving between graphs', ['recycle', 'backups', 'imports', 'export']],
  ['How Logseq looks', ['calm', 'hidden']],
  ['Upkeep and outside apps', ['update', 'diagnose', 'outside']],
];
G.part({
  key: 'settings', title: 'Preferences', about: 'One page: each feature on or off with what it does, its options, and the menu items you have hidden.',
  start(base) {
    base.style('settings', `
.lk-set-page { max-width: 40rem; margin: 0; padding: 0 16px 64px 0; font-size: var(--lk-line-size); line-height: var(--lk-line-lead); }
.lk-set-page h2:first-child { margin-top: 8px; }
.lk-set-page h2 { margin: 32px 0 6px; font-size: var(--lk-small); font-weight: 600; color: var(--lk-quiet); }
.lk-set-line { display: flex; align-items: flex-start; gap: 10px; padding: 6px 0; border-top: 1px solid var(--lk-hair); }
.lk-set-line > .lk-tick { margin-top: 5px; flex: none; }
.lk-set-line > span { flex: 1; min-width: 0; }
.lk-set-line b { font-weight: 500; display: block; }
.lk-set-line small { display: block; color: var(--lk-quiet); font-size: var(--lk-small); line-height: 1.4; }
.lk-set-line.lk-set-off b { color: var(--lk-quiet); }
.lk-set-own { margin-left: 26px; border-top-style: dashed; }
.lk-set-own input[type=text] { flex: none; width: 12rem; max-width: 45%; border: 0; border-bottom: 1px solid var(--lk-hair); outline: 0; background: none; color: inherit; font: inherit; padding: 2px 0; }
.lk-set-own input[type=text]:focus { border-bottom-color: var(--lk-line); }
.lk-set-back { align-items: center; }
.lk-set-back > small { flex: none; }
label.lk-set-line { cursor: pointer; }
.lk-set-note { color: var(--lk-quiet); padding: 6px 0; }`);
    let changed = false;
    // A switch never set reads as its default.
    const on = (key, fallback) => { const value = G.setting(key); return typeof value === 'boolean' ? value : fallback; };
    // What a line says under its name: the description's first whole sentences, up to about a line and a half; "Off unless switched on." is left out (the box shows it).
    const short = text => { const all = String(text || '').replace(/^Off unless switched on\.\s*/, '').match(/[^.]+(?:\.(?!\s|$)[^.]*)*\.?/g) || []; let said = ''; for (const one of all) { if (said && (said + one).length > 150) break; said += one; if (said.length >= 70) break; } return said.trim(); };
    const own = (part, live) => (part.settings || []).map(one => {
      if (one.type === 'boolean') return `<label class="lk-set-line lk-set-own${live ? '' : ' lk-set-off'}"><input type="checkbox" class="lk-tick" data-key="${G.esc(one.key)}"${on(one.key, one.default === true) ? ' checked' : ''}><span><b>${G.esc(one.title)}</b><small>${G.esc(short(one.description))}</small></span></label>`;
      if (one.type === 'string') return `<label class="lk-set-line lk-set-own${live ? '' : ' lk-set-off'}"><span><b>${G.esc(one.title)}</b><small>${G.esc(short(one.description))}</small></span><input type="text" data-text="${G.esc(one.key)}" value="${G.esc(G.setting(one.key) ?? one.default ?? '')}" spellcheck="false" autocomplete="off"></label>`;
      return '';
    }).join('');
    const feature = part => {
      const live = G.on(part.key);
      return `<label class="lk-set-line${live ? '' : ' lk-set-off'}"><input type="checkbox" class="lk-tick" data-key="${G.esc(part.key + 'On')}" data-part="1"${live ? ' checked' : ''}><span><b>${G.esc(part.title)}</b><small>${G.esc(short(part.about))}</small></span></label>${own(part, live)}`;
    };
    const draw = el => {
      const parts = G.parts.filter(part => part.key !== 'settings'), by = new Map(parts.map(part => [part.key, part])), placed = new Set(GROUPS.flatMap(([, keys]) => keys));
      const groups = [...GROUPS.map(([name, keys]) => [name, keys.map(key => by.get(key)).filter(Boolean)]), ['Other', parts.filter(part => !placed.has(part.key))]].filter(([, list]) => list.length);
      const hidden = H.list(G.setting('hiddenItems'));
      el.innerHTML = `<div class="lk-set-page">${changed ? '<div class="lk-set-note">A feature switched on or off changes the next time the plugin is loaded (restart Logseq, or run Update plugins).</div>' : ''}
${groups.map(([name, list]) => `<h2>${G.esc(name)}</h2>${list.map(feature).join('')}`).join('')}
<h2>Menu items you have hidden</h2>${hidden.length ? hidden.map(one => `<div class="lk-set-line lk-set-back"><span>${G.esc(one.name)}</span><small>${G.esc(one.where)}</small><button type="button" class="lk-btn lk-low lk-i-undo" data-back="${G.esc(one.word)}">Bring back</button></div>`).join('') : '<div class="lk-set-note">None. Right-click a line in one of Logseq’s menus and choose Hide; it is brought back from here.</div>'}</div>`;
      el.onclick = async event => {
        const word = event.target.closest('[data-back]')?.dataset.back;
        if (word == null) return;
        await G.touch.keep({ hiddenItems: H.drop(G.setting('hiddenItems'), word) }); G.hiding?.again(); draw(el);
      };
      el.onchange = async event => {
        const data = event.target.dataset || {};
        if (data.text) { await G.touch.keep({ [data.text]: event.target.value.trim() }); return; }   // words are kept as typed; the line is not drawn anew under the keys
        if (!data.key) return;
        await G.touch.keep({ [data.key]: event.target.checked }); if (data.part) changed = true; draw(el);
        el.querySelector(`[data-key="${data.key}"]`)?.focus();
      };
    };
    const page = G.touch.page('lk-settings', 'Preferences', el => { draw(el); });
    base.onStop(page.off);
    G.touch.command('lk-settings', 'Preferences', page.open, 'g ,');
  },
});
})();
