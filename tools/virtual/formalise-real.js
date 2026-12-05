#!/usr/bin/env node
/* Auto-fill's writes, tried in real Logseq on the messy test graph (tools/messy-graph.js), never on a real graph:
     node tools/virtual/formalise-real.js [--port 9333]
   Off writes nothing; on, Fill all writes each value; Undo takes them all back; a value the person put in meanwhile stays; words
   changed since they were read stop the write; the menu lists the values. */
const path = require('node:path'), ROOT = path.resolve(__dirname, '..', '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BULLET = 'Paid Bright Utilities $97.10 on Dec 1, conf BU-1201';
(async () => {
  const at = process.argv.indexOf('--port'), port = at > 0 ? Number(process.argv[at + 1]) : 9333, { chromium } = require('playwright');
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`), page = browser.contexts()[0].pages().find(p => /index\.html/.test(p.url()));
  await page.evaluate(async url => { const core = window.LSPluginCore; try { await core.reload?.('logseq-plugin'); } catch (e) { /* registered below */ } if (!core.registeredPlugins?.get?.('logseq-plugin')) await core.register({ url }, true); }, ROOT);
  const frame = () => page.frames().find(f => f.url().includes('logseq-plugin'));
  for (let i = 0; i < 60 && !(await frame()?.evaluate(() => window.PluginDoor?.formalise && window.PluginDoor?.started?.length).catch(() => 0)); i++) await sleep(500);
  const graph = await page.evaluate(() => window.logseq.api.get_current_graph());
  if (!/Demo|Test/i.test(graph.name)) { console.error(`not a test graph: ${graph.name}`); process.exit(1); }
  const run = (fn, arg) => frame().evaluate(fn, arg);
  const setup = async w => run(async w => {
    const G = window.PluginDoor;
    const [[u] = []] = await G.read.q(`[:find ?u :where [?b :block/title "${w.replace(/"/g, '\\"')}"] [?b :block/uuid ?u]]`);
    const found = await G.formalise.proposals(String(u));
    window.__f = { uuid: String(u), found };
    return found.got.map(v => v.ident);
  }, w);
  const held = () => run(async () => { const G = window.PluginDoor, { uuid, found } = window.__f; const out = {}; for (const v of found.got) out[v.ident.replace(/^user\.property\//, '').replace(/-[\w]{8}$/, '')] = (await G.read.under(uuid, v.ident)).held.length; return out; });
  const results = [];
  const check = (name, ok, said) => { results.push(ok); console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${ok ? '' : ' — ' + JSON.stringify(said)}`); };

  const idents = await setup(BULLET);
  await run(() => logseq.updateSettings({ formaliseFillOn: false })); await sleep(300);
  let wrote = await run(async () => { const { uuid, found } = window.__f; return window.PluginDoor.formalise.fill(uuid, found.facts, found.got); });
  let h = await held();
  check('filling off: nothing written', wrote === 0 && Object.values(h).every(n => n === 0), { wrote, h });

  await run(() => logseq.updateSettings({ formaliseFillOn: true })); await sleep(300);
  wrote = await run(async () => { const { uuid, found } = window.__f; return window.PluginDoor.formalise.fill(uuid, found.facts, found.got); });
  h = await held();
  check(`filling on: Fill all writes each of the ${idents.length} values`, wrote >= idents.length && Object.values(h).every(n => n === 1), { wrote, h });

  for (let i = 0; i < wrote; i++) { await run(() => window.PluginDoor.write.undo()); await sleep(400); }
  h = await held();
  check('Undo, a step for each, takes every value back', Object.values(h).every(n => n === 0), h);

  const amount = idents.find(i => /Dollar-Amount/.test(i));
  await run(async ident => { const { uuid } = window.__f; await logseq.Editor.upsertBlockProperty(uuid, ident, 1); }, amount); await sleep(400);
  wrote = await run(async () => { const { uuid, found } = window.__f; return window.PluginDoor.formalise.fill(uuid, found.facts, found.got); });
  const kept = await run(async ident => { const G = window.PluginDoor, { uuid } = window.__f; const [v] = (await G.read.under(uuid, ident)).held; const [[n] = []] = await G.read.q(`[:find ?n :where [${v} :logseq.property/value ?n]]`); return n; }, amount);
  check('a value the person put in meanwhile stays (the amount stays 1)', kept === 1 && wrote === idents.length - 1, { kept, wrote });
  for (let i = 0; i < wrote + 1; i++) { await run(() => window.PluginDoor.write.undo()); await sleep(400); }

  wrote = await run(async () => { const { uuid, found } = window.__f; return window.PluginDoor.formalise.fill(uuid, { ...found.facts, kept: (found.facts.kept ?? found.facts.text) + ' (older)' }, found.got); });
  h = await held();
  check('words changed since they were read: nothing written', wrote === 0 && Object.values(h).every(n => n === 0), { wrote, h });

  await page.evaluate(() => window.logseq.api.push_state('page', { name: 'Dec 1st, 2026' })); await sleep(2000);
  await page.click(`text=${BULLET}`); await sleep(600); await page.keyboard.press('Escape'); await sleep(500);
  await run(() => window.PluginDoor.touch.commands().find(c => c.name === 'lk-formalise').run()); await sleep(1500);
  const lines = await page.evaluate(() => [...document.querySelectorAll('.lk-menu .lk-item')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  check('the menu lists each value with where it was read, and Fill all', lines.some(l => /Charged by: Bright Utilities/.test(l)) && lines.some(l => /^Fill all/.test(l)), lines);
  await page.screenshot({ path: '/tmp/formalise-menu.png' });
  await page.keyboard.press('Escape');
  await run(() => logseq.updateSettings({ formaliseFillOn: false }));
  console.log(`${results.filter(Boolean).length} of ${results.length} passed`);
  await browser.close(); process.exit(results.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e.message); process.exit(1); });
