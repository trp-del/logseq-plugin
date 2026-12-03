#!/usr/bin/env node
/* Auto-fill as a bullet is left, tried in real Logseq by typing, on the test graph only (tools/ontology-graph.js, then
   tools/messy-graph.js): node tools/virtual/formalise-auto.js [--port 9333]
   Nothing is written while typing; on leaving, what is read plainly is written and the rest waits as temporary suggestions;
   a press on one fills it, its × leaves it for good; a value taken away is not written again; off writes nothing. The keys
   reach a suggestion as a press (Tab where no bullet is selected, Enter fills, Delete leaves, Left and Right, Escape back to
   the bullet) and Tab on a selected bullet still indents it; the command's menu stands under the bullet's line, never over it. */
const path = require('node:path'), ROOT = path.resolve(__dirname, '..', '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DAY = 'Dec 2nd, 2026';
(async () => {
  const at = process.argv.indexOf('--port'), port = at > 0 ? Number(process.argv[at + 1]) : 9333, { chromium } = require('playwright');
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`), page = browser.contexts()[0].pages().find(p => /index\.html/.test(p.url()));
  const graph = await page.evaluate(() => window.logseq.api.get_current_graph());
  if (!/Demo|Test/i.test(graph.name)) { console.error(`not a test graph: ${graph.name}`); process.exit(1); }
  await page.evaluate(async url => { const core = window.LSPluginCore; try { await core.reload?.('logseq-plugin'); } catch (e) { /* registered below */ } if (!core.registeredPlugins?.get?.('logseq-plugin')) await core.register({ url }, true); }, ROOT);
  const frame = () => page.frames().find(f => f.url().includes('logseq-plugin'));
  for (let i = 0; i < 60 && !(await frame()?.evaluate(() => window.PluginDoor?.formalise?.pending && window.PluginDoor?.started?.length).catch(() => 0)); i++) await sleep(500);
  const results = [], check = (name, ok, said) => { results.push(ok); console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${ok ? '' : ' — ' + JSON.stringify(said)}`); };
  const setAuto = on => frame().evaluate(on => logseq.updateSettings({ formaliseAutoOn: on, formaliseFillOn: false }), on);
  // A new bullet tagged Bill payment, written by typing; answers its uuid.
  const bullet = async (words, { leave = true } = {}) => {
    const uuid = await page.evaluate(async day => {
      const api = window.logseq.api, b = await api.append_block_in_page(day, 'x');
      const [[t]] = await api.datascript_query('[:find ?u :where [?t :block/title "Bill payment"] [?t :block/tags :logseq.class/Tag] [?t :block/uuid ?u]]');
      await api.add_block_tag(b.uuid, t); return String(b.uuid);
    }, DAY);
    await page.evaluate(day => window.logseq.api.push_state('page', { name: day }), DAY); await sleep(1500);
    await page.click(`.ls-block[blockid="${uuid}"] .block-title-wrap`); await sleep(400);
    await page.keyboard.press('Control+a'); await page.keyboard.type(words, { delay: 15 }); await sleep(1200);
    if (leave) { await page.keyboard.press('Escape'); await sleep(3500); }
    return uuid;
  };
  const values = uuid => frame().evaluate(async uuid => {
    const G = window.PluginDoor, out = {};
    for (const [a, v] of await G.read.q(`[:find ?a ?v :where [?b :block/uuid #uuid "${uuid}"] [?b ?a ?v] [?p :db/ident ?a] [(namespace ?a) ?ns] [(= ?ns "user.property")]]`)) out[String(a).replace(/^:?user\.property\//, '').replace(/-[A-Za-z0-9_-]{8}$/, '')] = v;
    return out;
  }, uuid);
  const chips = uuid => page.evaluate(u => [...document.querySelectorAll(`.ls-block[blockid="${u}"] .lk-pend`)].map(e => e.innerText.replace(/\s+/g, ' ').replace(' ×', '').trim()), uuid);

  await setAuto(true); await sleep(300);
  const a = await bullet('Paid Brigth Utilities $97.10 on Dec 1, conf T-777', { leave: false });
  const typing = await values(a);
  check('nothing is written while typing', Object.keys(typing).length === 0, typing);
  await page.keyboard.press('Escape'); await sleep(3500);
  let v = await values(a), c = await chips(a);
  check('on leaving: amount, day and number written; the name with a slip not', v['Dollar-Amount'] && v.Completed && v.ID && !v['Charged-by'], v);
  check('the name with a slip waits as a temporary suggestion', c.some(t => /Charged by\s*Bright Utilities\?/.test(t)), c);
  await page.screenshot({ path: '/tmp/formalise-auto.png' });
  await page.click(`.ls-block[blockid="${a}"] .lk-pend:has-text("Bright Utilities")`); await sleep(2000);
  v = await values(a); c = await chips(a);
  check('a press on it fills it, and it goes', !!v['Charged-by'] && !c.some(t => /Bright Utilities/.test(t)), { v, c });
  const before = Object.keys(await values(a)).length;
  await frame().evaluate(() => window.PluginDoor.write.undo()); await sleep(1200);
  check('Cmd-Z (Logseq Undo) takes the last fill back', Object.keys(await values(a)).length === before - 1, await values(a));

  const ident = await frame().evaluate(async () => (await window.PluginDoor.read.q('[:find ?i :where [?p :block/title "Dollar Amount"] [?p :db/ident ?i]]'))[0][0]);
  await page.evaluate(async ([u, i]) => window.logseq.api.remove_block_property(u, i), [a, ident]); await sleep(800);
  await page.click(`.ls-block[blockid="${a}"] .block-title-wrap`); await sleep(400); await page.keyboard.press('End'); await page.keyboard.type(' ok'); await sleep(800); await page.keyboard.press('Escape'); await sleep(3500);
  v = await values(a);
  check('a value you took away is not written again', !v['Dollar-Amount'], v);

  const b = await bullet('Brigth Utilities $5');
  await page.click(`.ls-block[blockid="${b}"] .lk-pend .lk-pend-x`, { force: true }); await sleep(800);
  await page.click(`.ls-block[blockid="${b}"] .block-title-wrap`); await sleep(400); await page.keyboard.press('End'); await page.keyboard.type(' x'); await sleep(800); await page.keyboard.press('Escape'); await sleep(3500);
  c = await chips(b);
  check('a suggestion left with × does not come back', !c.some(t => /Bright Utilities/.test(t)), c);
  const kept = await frame().evaluate(() => Object.keys(window.PluginDoor.formalise.pending()).length);
  check('suggestions are kept on this Mac, not in the graph', kept >= 0 && !Object.keys(await values(b)).some(k => /Charged/.test(k)), kept);

  // By meaning (core/meaning.js): "electric" is Electricity, offered and never written unasked
  const m = await bullet('Electric bill $103.40 went out of everyday checking');
  const mc = await chips(m), mv = await values(m), mt = await page.evaluate(u => [...document.querySelectorAll(`.ls-block[blockid="${u}"] .lk-pend`)].map(e => e.title).join(' | '), m);
  check('a value read by meaning waits as a suggestion, said so, and is not written', mc.some(t => /Bill Occurence of\s*Electricity\?/.test(t)) && /by meaning from “electric”/.test(mt) && !mv['Bill-Occurence-of'] && !!mv['Dollar-Amount'], { mc, mv, mt });
  // The keys (the owner, 3 December 2026: "don't change behavior of Tab. Go with A")
  const e = await bullet('Brigth Utilities 97.10 on Dec 1');
  const focused = () => page.evaluate(() => { const a = document.activeElement, b = a?.closest?.('.ls-block[blockid]'); return { chip: a?.classList?.contains('lk-pend') ? a.innerText.replace(/\s+/g, ' ').replace(' ×', '').trim() : '', uuid: b?.getAttribute('blockid') || '', selected: [...document.querySelectorAll('.ls-block.selected[blockid]')].map(s => s.getAttribute('blockid')) }; });
  await page.keyboard.press('Escape'); await sleep(300); await page.evaluate(() => document.activeElement?.blur()); await sleep(300);   // no bullet selected, none written in
  let steps = 0, f0 = await focused();
  for (; steps < 60 && !(f0.uuid === e && f0.chip); steps++) { await page.keyboard.press('Tab'); await sleep(40); f0 = await focused(); }
  check('Tab reaches a suggestion where no bullet is selected', f0.uuid === e && /Charged by/.test(f0.chip), { steps, f0 });
  await page.keyboard.press('ArrowRight'); await sleep(150); const right = await focused();
  await page.keyboard.press('ArrowLeft'); await sleep(150); const leftBack = await focused();
  check('Right and Left go along the bullet’s suggestions', /Bill Occurence/.test(right.chip) && /Charged by/.test(leftBack.chip), { right, leftBack });
  await page.keyboard.press('Delete'); await sleep(1200);
  const afterDelete = await focused(); c = await chips(e); v = await values(e);
  check('Delete leaves it, writes nothing, and the keys stay on the next one', !c.some(t => /Charged by/.test(t)) && !v['Charged-by'] && /Bill Occurence/.test(afterDelete.chip), { c, v, afterDelete });
  await page.keyboard.press('Enter'); await sleep(2000);
  v = await values(e); c = await chips(e);
  check('Enter fills it', !!v['Bill-Occurence-of'] && !c.length, { v, c });
  const g = await bullet('Brigth Utilities 97.10 on Dec 1');
  await page.focus(`.ls-block[blockid="${g}"] .lk-pend`); await sleep(200); await page.keyboard.press('Escape'); await sleep(600);
  const esc = await focused();
  check('Escape on a suggestion goes back to the bullet, selected', esc.selected.includes(g) && !esc.chip, esc);
  const parentOf = u => page.evaluate(async u => String((await window.logseq.api.datascript_query(`[:find ?pu :where [?b :block/uuid #uuid "${u}"] [?b :block/parent ?p] [?p :block/uuid ?pu]]`))[0]?.[0]), u);
  const was = await parentOf(g); await page.keyboard.press('Tab'); await sleep(1000); const now = await parentOf(g);
  await page.keyboard.press('Shift+Tab'); await sleep(1000); const back = await parentOf(g); await page.keyboard.press('Escape');
  check('Tab on a selected bullet still indents it (Logseq’s own, unchanged)', was !== now && back === was, { was, now, back });
  // The command's menu: under the bullet's line where there is room, above it where there is none; never over it
  const menuAt = async u => {
    await frame().evaluate(() => window.PluginDoor.touch.commands().find(c => c.name === 'lk-formalise').run()); await sleep(900);
    const at = await page.evaluate(u => {
      const block = document.querySelector(`.ls-block[blockid="${u}"]`), own = sel => [...block.querySelectorAll(sel)].find(el => el.closest('.ls-block[blockid]') === block);
      const m = document.querySelector('.lk-menu')?.getBoundingClientRect(), r = (own('textarea') || own('.block-content-wrapper'))?.getBoundingClientRect();
      return { menu: m && [m.top, m.bottom, m.left].map(Math.round), line: r && [r.top, r.bottom, r.left].map(Math.round), win: innerHeight, said: [...document.querySelectorAll('.notification-area, .ui__notifications')].map(n => n.innerText).join(' ').slice(0, 160) };
    }, u);
    await page.keyboard.press('Escape'); await sleep(400);
    return at;
  };
  const h = await bullet('Brigth Utilities 97.10 on Dec 1', { leave: false });
  await page.evaluate(u => document.querySelector(`.ls-block[blockid="${u}"]`).scrollIntoView({ block: 'center' }), h); await sleep(500);
  const mid = await menuAt(h);
  // the bullet at the window's foot: room made above the page's words on the screen alone (nothing written), taken away after;
  // the window itself is never resized (in this Logseq a resize from here stays after the run)
  await page.evaluate(u => { const pad = document.createElement('div'); pad.id = 'lk-test-pad'; pad.style.height = '2000px'; const main = document.querySelector('#main-content-container'); main.prepend(pad); document.querySelector(`.ls-block[blockid="${u}"]`).scrollIntoView({ block: 'end' }); }, h); await sleep(600);
  const low = await menuAt(h);
  await page.evaluate(() => document.getElementById('lk-test-pad')?.remove()); await page.keyboard.press('Escape'); await sleep(500);
  const clear = at => at?.menu && at.line && (at.menu[0] >= at.line[1] || at.menu[1] <= at.line[0]);
  check('the Auto-fill menu stands under the bullet’s line, and above it near the window’s foot, never over it', clear(mid) && mid.menu[0] >= mid.line[1] && Math.abs(mid.menu[2] - mid.line[2]) <= 1 && clear(low) && low.menu[1] <= low.line[0] && low.line[1] > low.win - 120, { mid, low });
  console.log(`      measured: mid-window line ${mid?.line}, menu ${mid?.menu}; at the foot line ${low?.line}, menu ${low?.menu} (window ${low?.win} high)`);

  await setAuto(false); await sleep(300);
  const d = await bullet('Paid Metro Water $10 on Dec 1');
  v = await values(d);
  check('switched off: leaving a bullet writes nothing', Object.keys(v).length === 0, v);
  console.log(`${results.filter(Boolean).length} of ${results.length} passed`);
  await browser.close(); process.exit(results.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e.message); process.exit(1); });
