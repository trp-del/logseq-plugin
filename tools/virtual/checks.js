/* What the virtual Logseq checks: each [name, async page => boolean]. */
module.exports = [
  ['an email address is in the ink, underlined, with the envelope after it, in a bullet and in a property (the owner, 14 December 2026: "1, envelope with ↗")', page => page.evaluate(() => {
    const box = document.createElement('div');
    box.innerHTML = '<p><a id="mail-a" href="mailto:jordan.lee@example.com">jordan.lee@example.com</a></p><div class="property-value-inner"><a id="mail-b" class="external-link" href="mailto:jordan.lee@example.com">jordan.lee@example.com</a></div><p><a id="web-a" class="external-link" href="https://example.com">example.com</a></p>';
    document.body.appendChild(box);
    const look = id => { const a = document.getElementById(id), s = getComputedStyle(a), after = getComputedStyle(a, '::after'); return { color: s.color, ink: getComputedStyle(document.body).color, line: s.textDecorationLine, content: after.content, mask: after.webkitMaskImage || after.maskImage }; };
    const a = look('mail-a'), b = look('mail-b'), web = look('web-a');
    box.remove();
    const envelope = x => x.line.includes('underline') && x.content === '""' && /svg/.test(x.mask) && !/rgb\(0, 0, 238\)|rgb\(42, 108, 207\)/.test(x.color);
    const ok = envelope(a) && envelope(b) && web.content === '"↗"';
    if (!ok) console.error('email link: ' + JSON.stringify({ a, b, web }));
    return ok;
  })],
  ['the plugin loaded into the page', page => page.evaluate(() => !!document.querySelector('style[id^="lk-style-"]'))],
  ['a folded bullet shows its note', page => page.evaluate(() => !!document.querySelector('.ls-block[data-collapsed="true"] .lk-held-note'))],
  ['the note counts the task, the picture, the video and the file', page => page.evaluate(() => { const t = document.querySelector('.lk-held-note')?.title || ''; return /unfinished task/.test(t) && /picture/.test(t) && /video/.test(t) && /file/.test(t); })],
  ['the assets are one group with a single count', page => page.evaluate(() => { const a = document.querySelector('.lk-held-note .lk-assets'); return !!a && a.lastElementChild.textContent === '3'; })],
  ['a photo has a thin grey outline', page => page.evaluate(() => { const s = getComputedStyle(document.getElementById('photo')); return s.outlineStyle === 'solid' && parseFloat(s.outlineWidth) === 1; })],
  ['the list of tags on # stands while its words are typed, and the next takes its place with no fade', async page => {
    const sleep = ms => new Promise(done => setTimeout(done, ms));
    const draw = names => page.evaluate(names => {
      let list = document.querySelector('[data-editor-popup-ref="page-search-hashtag"]');
      if (!list) { list = document.createElement('div'); list.className = 'ui__popover-content'; list.dataset.editorPopupRef = 'page-search-hashtag'; document.body.appendChild(list); }
      list.innerHTML = names.map(name => `<a class="menu-link"><div class="flex-row items-start">${name}</div></a>`).join('');
    }, names);
    await page.evaluate(() => { const box = document.createElement('textarea'); box.id = 'tag-typing'; document.body.appendChild(box); box.focus(); });
    await page.keyboard.type('Words #'); await draw(['Company', 'Continuant', 'Cover Letter']); await sleep(400);
    const menu = () => page.evaluate(() => { const m = document.querySelector('.lk-menu.lk-tagging'); return m ? { lines: m.querySelectorAll('.lk-item').length, swapped: m.classList.contains('lk-swapped') } : null; });
    const opened = await menu();
    await page.keyboard.type('c'); const typing = await menu();   // before Logseq's list has changed
    await draw(['Company', 'Cover Letter']); await sleep(400); const next = await menu();
    const words = await page.evaluate(() => document.activeElement.value);
    await page.evaluate(() => { document.querySelector('[data-editor-popup-ref="page-search-hashtag"]').remove(); }); await sleep(400);
    const gone = await menu(); await page.evaluate(() => document.getElementById('tag-typing').remove());
    return !!opened && opened.lines === 3 && !opened.swapped && !!typing && !!next && next.lines === 2 && next.swapped && words === 'Words #c' && !gone;
  }],
  ['in a list offered while writing, Right and Left open and shut the lit tag, and words that name no tag make one', async page => {
    const frame = page.frames().find(f => f.url().includes('plugin.html'));
    await page.evaluate(() => { const box = document.createElement('textarea'); box.id = 'fold-typing'; document.body.appendChild(box); box.focus(); });
    await frame.evaluate(() => { const G = window.PluginDoor, box = G.host().getElementById('fold-typing'), t = (word, depth) => ({ word, depth, face: 'tag', take() {} });
      G.folds.set('Zebra parent', true);
      G.menu(box, [t('Zebra parent', 0), t('Zebra child', 1), t('Other', 0)], { quiet: true, narrow: true, make: words => ({ word: 'New tag: ' + words, take() { window.__made = words; } }) }); });
    const shown = () => page.evaluate(() => [...document.querySelectorAll('.lk-menu .lk-item')].filter(r => !r.hidden).map(r => r.innerText.trim()).join('|'));
    const shut = await shown();
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight'); const open = await shown();
    await page.keyboard.press('ArrowLeft'); const again = await shown();
    await page.keyboard.press('ArrowLeft'); const stands = await page.evaluate(() => !!document.querySelector('.lk-menu'));   // nothing to fold: the list still stands
    await page.keyboard.type('quagga'); const offered = await shown();
    await page.keyboard.press('Enter'); const made = await frame.evaluate(() => window.__made);
    await frame.evaluate(() => window.PluginDoor.folds.set('Zebra parent', false)); await page.evaluate(() => document.getElementById('fold-typing').remove());
    return shut === 'Zebra parent|Other' && open === 'Zebra parent|Zebra child|Other' && again === shut && stands && offered === 'New tag: quagga' && made === 'quagga';
  }],
];
