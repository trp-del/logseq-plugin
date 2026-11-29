#!/usr/bin/env node
/* A sweep for bugs in real Logseq: node tools/virtual/sweep.js [--port 9333] [--shot dir]
   Runs each of the plugin's commands and opens its surfaces, with errors and warnings of the page recorded, and says which
   command or step each came from. A clean sweep is no proof, but an error here is a bug to look at. */
const path = require('node:path'), fs = require('node:fs');
const arg = (name, fallback) => { const at = process.argv.indexOf(name); return at > 0 ? process.argv[at + 1] : fallback; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { chromium } = require('playwright'), port = arg('--port', '9333'), shots = arg('--shot', '');
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`), page = browser.contexts().flatMap(c => c.pages()).find(p => /index\.html/.test(p.url()));
  let step = 'start'; const found = [];
  const note = (kind, text) => { if (!/ResizeObserver|favicon|DevTools|Download the React|deprecat/i.test(text)) found.push(`[${step}] ${kind}: ${String(text).replace(/\s+/g, ' ').slice(0, 260)}`); };
  page.on('pageerror', e => note('pageerror', e.message)); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') note(m.type(), m.text()); });
  const frame = () => page.frames().find(f => f.url().includes('logseq-plugin'));
  const run = name => frame().evaluate(n => PluginDoor.touch.commands().find(c => c.name === n)?.run(), name);
  const reset = async () => { for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); await sleep(150); } };
  const home = async () => { await page.evaluate(n => window.logseq.api.push_state('page', { name: n }), 'Plugin test: folded'); await sleep(1800); };
  const shot = name => shots ? page.screenshot({ path: path.join(shots, name + '.png') }) : null;
  await page.evaluate(async () => { await window.LSPluginCore.reload?.('logseq-plugin'); });
  for (let i = 0; i < 60 && !(await frame()?.evaluate(() => window.PluginDoor?.started?.length).catch(() => 0)); i++) await sleep(500);
  await sleep(2000);
  for (const name of ['lk-relations-find', 'lk-recycle', 'lk-search', 'lk-todo', 'lk-todo-side', 'lk-ontology', 'lk-ontology-side', 'lk-export-page', 'lk-export-bullets', 'lk-export-md', 'lk-corner', 'lk-keys', 'lk-graphs', 'lk-settings']) {
    step = name; await home(); try { await run(name); } catch (error) { note('threw', error.message); }
    await sleep(2200); await shot('cmd-' + name); await reset(); await sleep(300);
  }
  // Ontology tabs and a few presses inside
  step = 'ontology tabs'; await home(); await run('lk-ontology'); await sleep(3000);
  for (const tab of ['Properties', 'History', 'Tags']) { step = 'ontology tab ' + tab; await page.click(`text=${tab}`, { timeout: 4000 }).catch(e => note('press failed', tab)); await sleep(1500); await shot('onto-' + tab); }
  step = 'ontology row press'; await page.locator('.lk-row .lk-line').first().click({ timeout: 4000 }).catch(() => {}); await sleep(1500); await reset();
  // the corner: type into it, run a line, and close
  step = 'corner typing'; await home(); await page.keyboard.press('Control+k'); await sleep(900); await page.keyboard.type('bill'); await sleep(2500); await shot('corner-typed'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Escape'); await sleep(500); await reset();
  step = 'corner Enter on a command'; await home(); await page.keyboard.press('Control+k'); await sleep(800); await page.keyboard.type('Show the keys'); await sleep(900); await page.keyboard.press('Enter'); await sleep(1800); await shot('keys-sheet'); await reset();
  // search in the sidebar, with words
  step = 'search typing'; await home(); await run('lk-search'); await sleep(2000); await page.keyboard.type('garden'); await sleep(3000); await shot('search-typed'); await reset();
  // todo
  step = 'todo page'; await home(); await run('lk-todo'); await sleep(3500); await shot('todo'); await reset();
  // headings on a page with nothing selected and with the page title focused
  step = 'heading keys with nothing selected'; await home(); await page.mouse.click(600, 600); await page.keyboard.press('Control+2'); await sleep(900); await page.keyboard.press('Control+0'); await sleep(600);
  // rapid open and close of the property list and the corner
  step = 'rapid property list'; await home(); const [[tagged]] = await page.evaluate(() => window.logseq.api.datascript_query('[:find ?u :where [?b :block/title "Tagged bill test"] [?b :block/uuid ?u]]'));
  for (let i = 0; i < 4; i++) { await page.click(`.ls-block[blockid="${tagged}"] .block-title-wrap`); await page.keyboard.press('Escape'); await page.keyboard.press('Control+Alt+p'); await sleep(350); await page.keyboard.press('Escape'); await sleep(250); await reset(); }
  step = 'rapid corner'; for (let i = 0; i < 6; i++) { await page.keyboard.press('Control+k'); await sleep(120); } await sleep(800); await reset();
  step = 'page properties list (a page, not a bullet)'; await page.evaluate(n => window.logseq.api.push_state('page', { name: n }), 'Streaming'); await sleep(2500); await page.keyboard.press('Control+Alt+p'); await sleep(1800); await shot('prop-page'); const pm = await page.evaluate(() => document.querySelector('.lk-pm')?.innerText.replace(/\s+/g, ' ').slice(0, 120) || 'no section'); console.log('page-level property list:', pm); await reset();
  console.log(found.length ? `${found.length} error/warning lines:\n` + [...new Set(found)].slice(0, 40).join('\n') : 'no errors or warnings in the sweep');
  process.exit(0);
})().catch(e => { console.error('sweep failed:', e.message); process.exit(1); });
