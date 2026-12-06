// Records an action in the test Logseq, to see how the screen MOVES (the owner, 5 December 2026: "you looked at screen
// statically, not in action"). Frames from Chrome's screencast, and, every animation frame, where the visible lines sit and
// which element has the keys. Reports lines that jumped, things that flashed, and how long until the page was still.
//   const L = await open({ width: 1280, height: 820, scale: 1 }); const got = await record(L, "name", async () => { ...the action... }, { dir, ms: 2500 });
// Then strip.py lays the frames side by side.
const fs = require('fs');
const { sleep } = require('./look.js');
exports.record = async ({ page, cdp }, name, act, { ms = 2500, dir } = {}) => {
  fs.mkdirSync(dir, { recursive: true });
  await page.evaluate(() => {
    const W = window, doc = document, key = el => el.getAttribute('blockid') || el.dataset.uuid || el.dataset.key || null;
    const pick = () => [...doc.querySelectorAll('#main-content-container .ls-block[blockid], #right-sidebar .ls-block[blockid], .lk-row[data-uuid], .lk-row[data-key], .lk-untagged-row, .lk-recycle-row')]
      .filter(el => el.getClientRects().length).slice(0, 400);
    const scroller = doc.querySelector('#main-content-container');
    W.__rec = { t0: performance.now(), samples: [], focus: [], last: performance.now(), adds: [], on: true };
    const R = W.__rec;
    R.mo = new MutationObserver(list => { R.last = performance.now(); for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1 && n.getClientRects && !n.closest?.('.lk-rec-skip')) R.adds.push({ t: performance.now() - R.t0, el: n }); });
    R.mo.observe(doc.body, { childList: true, subtree: true, attributes: true, characterData: true });
    const tick = () => {
      if (!R.on) return;
      const now = performance.now() - R.t0, sc = scroller ? scroller.scrollTop : 0, row = {};
      for (const el of pick()) { const k = key(el); if (!k) continue; const r = el.getBoundingClientRect(); const head = el.matches('.ls-block') ? el.querySelector(':scope > .block-main-container')?.getBoundingClientRect() || r : r; row[k] = [Math.round(head.left), Math.round(head.top + sc), (el.querySelector('.block-title-wrap, .lk-line, .lk-untagged-name, .lk-recycle-words')?.textContent || '').trim().slice(0, 24)]; }
      R.samples.push({ t: now, row });
      const a = doc.activeElement; R.focus.push({ t: now, el: a ? a.tagName + '.' + String(a.className).split(' ')[0] + (a.closest?.('.ls-block[blockid]') ? '@' + a.closest('.ls-block[blockid]').getAttribute('blockid').slice(0, 6) : '') : 'none' });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const frames = [];
  const onFrame = async f => { frames.push({ t: f.metadata.timestamp, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); };
  cdp.on('Page.screencastFrame', onFrame);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1 });
  const start = Date.now() / 1000;
  await sleep(150);
  let note = '';
  try { note = (await act()) || ''; } catch (e) { note = 'ACTION FAILED: ' + String(e.message).slice(0, 160); }
  await sleep(ms);
  await cdp.send('Page.stopScreencast'); cdp.off('Page.screencastFrame', onFrame);
  const got = await page.evaluate(() => {
    const R = window.__rec; R.on = false; R.mo.disconnect();
    // flashes: added elements that were gone again within 200 ms of being drawn
    const flashes = R.adds.filter(a => a.el.isConnected === false && a.el.getClientRects).map(a => a.t).length;
    return { samples: R.samples, focus: R.focus, still: Math.round(R.last - R.t0), flashes };
  });
  // jumps: a line whose page position (scroll added back) changed between two frames
  const moves = new Map();
  for (let i = 1; i < got.samples.length; i++) {
    const a = got.samples[i - 1].row, b = got.samples[i].row;
    for (const k of Object.keys(b)) if (a[k]) { const dx = b[k][0] - a[k][0], dy = b[k][1] - a[k][1]; if (Math.abs(dx) > 1 || Math.abs(dy) > 1) { const m = moves.get(k) || { words: b[k][2], first: Math.round(got.samples[i].t), steps: 0, dx: 0, dy: 0 }; m.steps++; m.dx += dx; m.dy += dy; moves.set(k, m); } }
  }
  const focus = got.focus.map(f => f.el).filter((f, i, all) => i === 0 || f !== all[i - 1]);
  frames.forEach((f, i) => fs.writeFileSync(`${dir}/${name}-${String(i).padStart(3, '0')}.jpg`, Buffer.from(f.data, 'base64')));
  const times = frames.map(f => Math.round((f.t - start) * 1000));
  fs.writeFileSync(`${dir}/${name}.json`, JSON.stringify({ times, note }, null, 0));
  return { name, note, frames: frames.length, still: got.still, flashes: got.flashes, moved: [...moves.values()].map(m => `"${m.words}" ${m.dy > 0 ? '+' : ''}${m.dy}${m.dx ? ' x' + m.dx : ''} in ${m.steps} steps from ${m.first} ms`), focus };
};
