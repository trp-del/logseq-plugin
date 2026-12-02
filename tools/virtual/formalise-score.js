#!/usr/bin/env node
/* Scores the formalising preview on the messy bullets (tools/messy-graph.js) in real Logseq: node tools/virtual/formalise-score.js [--port 9333]
   Loads the plugin from this folder, asks write/formalise.js for each bullet's proposals (it writes nothing) and compares them with
   what a careful person would fill in. Right, missed and wrong are counted; wrong is the one that matters most. */
const path = require('node:path'), ROOT = path.resolve(__dirname, '..', '..');
const { BULLETS } = require('../messy-graph.js');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const at = process.argv.indexOf('--port'), port = at > 0 ? Number(process.argv[at + 1]) : 9333, { chromium } = require('playwright');
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`), page = browser.contexts()[0].pages().find(p => /index\.html/.test(p.url()));
  await page.evaluate(async url => { const core = window.LSPluginCore; try { await core.reload?.('logseq-plugin'); } catch (e) { /* registered below */ } if (!core.registeredPlugins?.get?.('logseq-plugin')) await core.register({ url }, true); }, ROOT);
  const frame = () => page.frames().find(f => f.url().includes('logseq-plugin'));
  for (let i = 0; i < 60 && !(await frame()?.evaluate(() => window.PluginDoor?.formalise && window.PluginDoor?.started?.length).catch(() => 0)); i++) await sleep(500);
  let right = 0, missed = 0, wrong = 0, history = 0;
  for (const [, tag, words, , expect] of BULLETS) {
    const got = await frame().evaluate(async w => {
      const G = window.PluginDoor, esc = s => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      const [[u] = []] = await G.read.q(`[:find ?u :where [?b :block/title "${esc(w)}"] [?b :block/uuid ?u]]`);
      let found; try { found = u && await G.formalise.proposals(String(u)); } catch (e) { return { error: String(e?.message || e) + ' ' + String(e?.stack || '').slice(0, 300) }; }
      if (!found) return {};
      return Object.fromEntries(found.got.map(v => [found.facts.props.find(p => p.ident === v.ident)?.title, (v.how === 'money' ? String(v.value) : v.label) + (v.how === 'last' ? ' (last time)' : '')]));
    }, words);
    const marks = [];
    for (const [p, v] of Object.entries(expect)) { const g = (got[p] || '').replace(' (last time)', ''); if (g === v) { right++; marks.push(`ok ${p}=${v}`); } else if (!got[p]) { missed++; marks.push(`missed ${p}=${v}`); } else { wrong++; marks.push(`WRONG ${p}: ${got[p]} (should be ${v})`); } }
    for (const [p, v] of Object.entries(got)) if (!(p in expect) && / \(last time\)$/.test(v)) { history++; marks.push(`history (for the person to judge) ${p}: ${v}`); }
    for (const [p, v] of Object.entries(got)) if (!(p in expect) && !/ \(last time\)$/.test(v)) { wrong++; marks.push(`WRONG ${p}: ${v} (should be empty)`); }
    console.log(`${tag ? '#' + tag : '(no tag)'}  ${words}\n    ${marks.join('\n    ') || 'nothing, as expected'}`);
  }
  console.log(`\n${right} right, ${missed} missed, ${wrong} wrong (of ${right + missed} values a person would fill); ${history} offered from history beyond those`);
  await browser.close(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
