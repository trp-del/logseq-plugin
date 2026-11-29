/* What the virtual Logseq checks: each [name, async page => boolean]. */
module.exports = [
  ['the plugin loaded into the page', page => page.evaluate(() => !!document.querySelector('style[id^="lk-style-"]'))],
  ['a folded bullet shows its note', page => page.evaluate(() => !!document.querySelector('.ls-block[data-collapsed="true"] .lk-held-note'))],
  ['the note counts the task, the picture, the video and the file', page => page.evaluate(() => { const t = document.querySelector('.lk-held-note')?.title || ''; return /unfinished task/.test(t) && /picture/.test(t) && /video/.test(t) && /file/.test(t); })],
  ['the note has a video icon', page => page.evaluate(() => !!document.querySelector('.lk-held-note .ti-video, .lk-held-note svg.tabler-icon-video, .lk-held-note [class*="video"]'))],
  ['a photo has a thin grey outline', page => page.evaluate(() => { const s = getComputedStyle(document.getElementById('photo')); return s.outlineStyle === 'solid' && parseFloat(s.outlineWidth) === 1; })],
];
