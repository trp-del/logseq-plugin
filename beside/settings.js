/* PAGE: Preferences (it was "Plugin settings", too near Logseq's own Plugins and Settings; the owner, 3 December 2026: "a simple
   and easy to understand ... settings panel, organized logically"). One page, in groups by what a thing is for: each feature
   is a line with its switch, its name and one sentence saying what it does, and its own options stand under it, indented.
   Hidden menu items come last, each brought back by a press. Found in the commands (a space in Search), in Logseq's top
   right menu, and by g then , outside a bullet. */
(function () {
const G = window.PluginDoor, H = G.hidden;
// The groups, in the order they stand, each with the features it holds; a feature named in none goes under Other.
const GROUPS = [
  ['Finding and moving', ['search', 'corner', 'todo', 'split', 'graphs', 'glide', 'keys'], 'search'],
  ['Pages and relations', ['relations', 'through', 'place', 'folded'], 'link'],
  ['Writing', ['formalise', 'sure', 'where', 'placing', 'kind', 'propmenu', 'headings', 'dollar'], 'pencil'],
  ['Tags and properties', ['ontology', 'moving'], 'tag'],
  ['Deleting and graphs', ['recycle', 'backups', 'imports', 'export'], 'trash'],
  ['Appearance', ['calm', 'hidden'], 'eye'],
  ['Upkeep and other apps', ['update', 'diagnose', 'outside'], 'settings'],
];
G.part({
  key: 'settings', title: 'Preferences', about: 'One page: each feature on or off with what it does, its options, and the menu items you have hidden.',
  start(base) {
    /* Laid out as the Mac's System Settings (the owner, 3 December 2026: "design it like a macos settings panel"): the groups in a
       list at the left, the one chosen at the right as rounded boxes, a feature a box, its name and what it does at the left
       of each row and its switch at the right, its own options as further rows of the same box. In a narrow place the list
       stands over the boxes. */
    base.style('settings', `
.lk-set-mac { container-type: inline-size; max-width: 52rem; margin: 0; padding: 0 16px 64px 0; font-size: var(--lk-line-size); line-height: var(--lk-line-lead); }
.lk-set-cols { display: flex; align-items: flex-start; gap: 24px; }
.lk-set-side { flex: none; width: 13.5rem; display: flex; flex-direction: column; gap: 2px; position: sticky; top: 8px; }
.lk-set-side button { display: flex; align-items: center; gap: 8px; width: 100%; padding: 5px 8px; border: 0; border-radius: 7px; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.lk-set-side button:hover { background: color-mix(in srgb, var(--lk-text) 5%, transparent); }
.lk-set-side button[aria-current="true"] { background: color-mix(in srgb, var(--lk-text) 10%, transparent); font-weight: 500; }
.lk-set-side button > :first-child { flex: none; width: 22px; height: 22px; display: inline-flex; align-items: center; justify-content: center; border-radius: 6px; background: color-mix(in srgb, var(--lk-text) 9%, transparent); color: var(--lk-quiet); }
.lk-set-side button > span:last-child { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lk-set-pane { flex: 1; min-width: 0; }
.lk-set-pane h2 { margin: 4px 0 12px; font-size: 1.15em; font-weight: 600; }
.lk-set-box { margin: 0 0 14px; border: 1px solid var(--lk-hair); border-radius: 10px; background: color-mix(in srgb, var(--lk-text) 3%, transparent); overflow: hidden; }
.lk-set-row { display: flex; align-items: center; gap: 14px; padding: 9px 12px; cursor: default; }
label.lk-set-row { cursor: pointer; }
.lk-set-row + .lk-set-row { border-top: 1px solid var(--lk-hair); }
.lk-set-row > span:first-child { flex: 1; min-width: 0; }
.lk-set-row b { display: block; font-weight: 500; }
.lk-set-row small { display: block; margin-top: 1px; color: var(--lk-quiet); font-size: var(--lk-small); line-height: 1.4; }
.lk-set-row.lk-set-own { padding-left: 26px; }
.lk-set-row.lk-set-own b { font-weight: 400; }
.lk-set-row.lk-set-off b { color: var(--lk-quiet); }
.lk-set-row input[type=text] { flex: none; width: 11rem; max-width: 45%; padding: 3px 8px; border: 1px solid var(--lk-hair); border-radius: 6px; outline: 0; background: color-mix(in srgb, var(--lk-text) 4%, transparent); color: inherit; font: inherit; text-align: right; }
.lk-set-row input[type=text]:focus { border-color: var(--lk-line); }
.lk-set-row > small { flex: none; margin: 0; }
/* The switch: a pill with a knob, as the Mac's. */
.lk-switch { flex: none; appearance: none; -webkit-appearance: none; position: relative; width: 36px; height: 21px; margin: 0; border: 0; border-radius: 11px; background: color-mix(in srgb, var(--lk-text) 22%, transparent); cursor: pointer; transition: background .15s; }
.lk-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 17px; height: 17px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0, 0, 0, .3); transition: transform .15s; }
.lk-switch:checked { background: #0a84ff; }
.lk-switch:checked::after { transform: translateX(15px); }
.lk-switch:focus-visible { outline: 2px solid var(--lk-line); outline-offset: 2px; }
.lk-set-own .lk-switch { transform: scale(.86); transform-origin: right center; }
.lk-set-note { color: var(--lk-quiet); font-size: var(--lk-small); padding: 0 2px 12px; }
.lk-set-box > .lk-set-note { padding: 10px 12px; }
@container (max-width: 34rem) { .lk-set-cols { flex-direction: column; gap: 14px; } .lk-set-side { position: static; width: 100%; flex-direction: row; flex-wrap: wrap; } .lk-set-side button { width: auto; } }
@media (prefers-reduced-motion: reduce) { .lk-switch, .lk-switch::after { transition: none; } }`);
    let changed = false, chosen = 0;
    // A switch never set reads as its default.
    const on = (key, fallback) => { const value = G.setting(key); return typeof value === 'boolean' ? value : fallback; };
    // What a row says under its name: the description's first whole sentences, up to about a line and a half; "Off unless switched on." is left out (the switch shows it).
    const short = text => { const all = String(text || '').replace(/^Off unless switched on\.\s*/, '').match(/[^.]+(?:\.(?!\s|$)[^.]*)*\.?/g) || []; let said = ''; for (const one of all) { if (said && (said + one).length > 150) break; said += one; if (said.length >= 70) break; } return said.trim(); };
    const words = (title, about) => `<span><b>${G.esc(title)}</b><small>${G.esc(short(about))}</small></span>`;
    const own = (part, live) => (part.settings || []).map(one => {
      if (one.type === 'boolean') return `<label class="lk-set-row lk-set-own${live ? '' : ' lk-set-off'}">${words(one.title, one.description)}<input type="checkbox" role="switch" class="lk-switch" data-key="${G.esc(one.key)}"${on(one.key, one.default === true) ? ' checked' : ''}></label>`;
      if (one.type === 'string') return `<label class="lk-set-row lk-set-own${live ? '' : ' lk-set-off'}">${words(one.title, one.description)}<input type="text" data-text="${G.esc(one.key)}" value="${G.esc(G.setting(one.key) ?? one.default ?? '')}" spellcheck="false" autocomplete="off"></label>`;
      return '';
    }).join('');
    const feature = part => {
      const live = G.on(part.key);
      return `<div class="lk-set-box"><label class="lk-set-row${live ? '' : ' lk-set-off'}">${words(part.title, part.about)}<input type="checkbox" role="switch" class="lk-switch" data-key="${G.esc(part.key + 'On')}" data-part="1"${live ? ' checked' : ''}></label>${own(part, live)}</div>`;
    };
    const draw = el => {
      const parts = G.parts.filter(part => part.key !== 'settings'), by = new Map(parts.map(part => [part.key, part])), placed = new Set(GROUPS.flatMap(([, keys]) => keys));
      const hidden = H.list(G.setting('hiddenItems'));
      const panes = [...GROUPS.map(([name, keys, icon]) => ({ name, icon, list: keys.map(key => by.get(key)).filter(Boolean) })), { name: 'Other', icon: 'dots', list: parts.filter(part => !placed.has(part.key)) }].filter(pane => pane.list.length)
        .map(pane => ({ ...pane, html: pane.list.map(feature).join('') }));
      panes.push({ name: 'Hidden menu items', icon: 'eye-off', html: `<div class="lk-set-note">Right-click a line in one of Logseq’s menus and choose Hide. It is brought back from here.</div><div class="lk-set-box">${hidden.length ? hidden.map(one => `<div class="lk-set-row"><span><b>${G.esc(one.name)}</b></span><small>${G.esc(one.where)}</small><button type="button" class="lk-btn lk-low lk-i-undo" data-back="${G.esc(one.word)}">Bring back</button></div>`).join('') : '<div class="lk-set-note">Nothing is hidden.</div>'}</div>` });
      chosen = Math.max(0, Math.min(chosen, panes.length - 1));
      const pane = panes[chosen];
      el.innerHTML = `<div class="lk-set-mac"><div class="lk-set-cols"><nav class="lk-set-side" aria-label="Preferences">${panes.map((one, i) => `<button type="button" data-pane="${i}"${i === chosen ? ' aria-current="true"' : ''}><span aria-hidden="true">${G.touch.icon(one.icon, 15)}</span><span>${G.esc(one.name)}</span></button>`).join('')}</nav>
<div class="lk-set-pane"><h2>${G.esc(pane.name)}</h2>${changed ? '<div class="lk-set-note">A feature switched on or off changes the next time the plugin is loaded (restart Logseq, or run Update plugins).</div>' : ''}${pane.html}</div></div></div>`;
      el.onclick = async event => {
        const to = event.target.closest('[data-pane]');
        if (to) { chosen = Number(to.dataset.pane) || 0; draw(el); el.querySelector('[aria-current="true"]')?.focus(); return; }
        const word = event.target.closest('[data-back]')?.dataset.back;
        if (word == null) return;
        await G.touch.keep({ hiddenItems: H.drop(G.setting('hiddenItems'), word) }); G.hiding?.again(); draw(el);
      };
      el.onchange = async event => {
        const data = event.target.dataset || {};
        if (data.text) { await G.touch.keep({ [data.text]: event.target.value.trim() }); return; }   // words are kept as typed; the row is not drawn anew under the keys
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
