/* PAGE: the copies kept before a delete for good (ground/backup.js), as a plain list on a page of the plugin's own (Deleted for
   good: backups, in Logseq's command list), newest first: what went, when, how many bullets. Kept 30 days. Each line has
   Restore, which first says what would come back and what would not (core/copies.js said) and asks, the keys waiting on
   Cancel; and Forget, which asks with the shared red question (node/ask.js), as the Recycle list does. */
(function () {
const G = window.PluginDoor;
G.part({
  key: 'backups', title: 'Deleted for good: backups', about: 'The copies kept before a delete for good: bring one back, or forget it.',
  start(base) {
    base.style('backups', `
.lk-backups { max-width: 46rem; margin: 0 auto; padding: 24px 16px 64px; }
.lk-backups-top { margin: 0 0 16px; color: var(--lk-quiet); font-size: var(--lk-line-size); }
.lk-backups-row { display: flex; align-items: center; gap: 8px; min-height: 32px; padding: 2px 0; border-top: 1px solid var(--lk-hair); }
.lk-backups-row .lk-bul { flex: none; }
.lk-backups-words { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lk-backups-when { color: var(--lk-off); font-size: var(--lk-small); margin-left: .5em; }
.lk-backups .lk-row > :is(.lk-backups-top, .lk-backups-row) { grid-column: 1 / -1; }
.lk-backups .lk-going-btn { color: var(--lk-going); }`);
    const two = n => String(n).padStart(2, '0');
    const when = at => { const d = new Date(at), today = G.days.number(new Date()); return `${G.days.short(G.days.number(d), today)}, ${two(d.getHours())}:${two(d.getMinutes())}`; };
    const n = (count, one) => `${count} ${one}${count === 1 ? '' : 's'}`;
    const draw = async el => {
      let rows = [], unread = null;
      try { rows = await G.backup.list(); } catch (error) { unread = G.write.refused('The copies could not be read', error, '', { quiet: true }); }
      const meta = row => [when(row.at), n(row.bullets, 'bullet'), row.restored ? 'brought back' : ''].filter(Boolean).join(' · ');
      el.innerHTML = `<div class="lk-backups"><div class="lk-row"><div class="lk-backups-top">${G.esc(unread || (rows.length ? 'Copies kept before a delete for good, for 30 days' : 'No copies are kept: nothing was deleted for good in the last 30 days'))}</div></div><div class="lk-backups-rows">${rows.map(row =>
        `<div class="lk-row"><div class="lk-backups-row" data-id="${G.esc(row.id)}"><span class="lk-bul" aria-hidden="true"></span><span class="lk-backups-words">${G.esc(row.title)}<span class="lk-backups-when">${G.esc(meta(row))}</span></span><button type="button" class="lk-btn lk-low lk-i-undo" data-do="restore">Restore</button><button type="button" class="lk-btn lk-low lk-going-btn lk-i-bin" data-do="forget">Forget</button></div></div>`).join('')}</div></div>`;
    };
    const ask = async (el, holder, press, row) => {
      press.disabled = true;
      let asked;
      try { asked = await G.backup.ask(row.id); } catch (error) { G.write.refused(`“${row.title}” could not be read`, error); press.disabled = false; return; }
      press.disabled = false;
      if (!asked.plan.steps.length) { G.say(`${asked.words} ${asked.note}`.trim()); return; }
      G.ask.gone(holder, { words: asked.words, note: asked.note, yes: 'Restore', calm: true, take: async () => {
        const done = await G.backup.restore(row.id);
        G.say(done.said, done.failed.length ? 'warning' : undefined);
        draw(el);
      } });
    };
    const open = el => {
      el.onclick = event => {
        const press = event.target.closest('[data-do]'), line = press?.closest('.lk-backups-row'), what = press?.dataset.do;
        if (!line || !what) return;
        const row = { id: line.dataset.id, title: line.querySelector('.lk-backups-words')?.firstChild?.textContent || 'this copy' };
        if (what === 'restore') ask(el, line.parentElement, press, row);
        else if (what === 'forget') G.ask.gone(line.parentElement, { words: `Forget the copy of ${row.title.replace(/^The /, 'the ')}?`, note: 'What it holds can no longer be brought back.', yes: 'Forget',
          take: async () => { try { await G.backup.forget(row.id); } catch (error) { G.write.refused('The copy was not forgotten', error); } draw(el); } });
      };
      // Enter on a press does what a press does, as Space does (Logseq's own ears would take it)
      el.onkeydown = event => {
        const press = event.key === 'Enter' && !event.shiftKey && !event.metaKey && !event.ctrlKey && !event.altKey && event.target.closest?.('.lk-backups-row [data-do]');
        if (!press || press !== event.target) return;
        event.preventDefault(); event.stopPropagation(); press.click();
      };
      draw(el);
    };
    const page = G.touch.page('lk-backups', 'Deleted for good: backups', open);
    base.onStop(page.off);
    G.touch.command('lk-backups', 'Deleted for good: backups', page.open);
    G.backup.list().catch(error => console.warn('Logseq Plugin: the copies could not be read at start', error));   // copies older than 30 days go
  },
});
})();
