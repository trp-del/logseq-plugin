#!/usr/bin/env node
/* Search's own index, timed in real Logseq on a test graph only: node tools/virtual/search-speed.js [--port 9333] [--n 10000]
   Puts n bullets of made-up words on a page "Search speed test" (once; they stay in the test graph), then times: building the
   index anew; looking up a common word, two words, three letters and a rare word; a whole search (G.read.search, which also
   asks the graph for exact names) beside Logseq's own search on the same words; and how long a bullet's new words take to be
   found after it is written (the index follows the change a moment after Logseq tells of it). */
const ROOT = require('node:path').resolve(__dirname, '..', '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
const arg = (name, fallback) => { const at = process.argv.indexOf(name); return at > 0 ? process.argv[at + 1] : fallback; };
(async () => {
  const port = Number(arg('--port', 9333)), n = Number(arg('--n', 10000)), { chromium } = require('playwright');
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`), page = browser.contexts()[0].pages().find(p => /index\.html/.test(p.url()));
  const graph = await page.evaluate(() => window.logseq.api.get_current_graph());
  if (!/Demo|Test/i.test(graph.name)) { console.error(`not a test graph: ${graph.name}`); process.exit(1); }
  await page.evaluate(async url => { const core = window.LSPluginCore; try { await core.reload?.('logseq-plugin'); } catch (e) { /* registered below */ } if (!core.registeredPlugins?.get?.('logseq-plugin')) await core.register({ url }, true); }, ROOT);
  const frame = () => page.frames().find(f => f.url().includes('logseq-plugin'));
  for (let i = 0; i < 60 && !(await frame()?.evaluate(() => window.PluginDoor?.found && window.PluginDoor?.started?.length).catch(() => 0)); i++) await sleep(500);
  const made = await frame().evaluate(async n => {
    const E = logseq.Editor, name = 'Search speed test';
    const have = (await logseq.DB.datascriptQuery(`[:find (count ?b) :where [?p :block/name "search speed test"] [?b :block/page ?p]]`))[0]?.[0] || 0;
    if (have >= n) return have;
    const p = await E.getPage(name) || await E.createPage(name, {}, { redirect: false });
    const W = 'invoice ledger quarterly renewal premium deposit statement balance meeting doctor appointment garden repair insurance policy travel ticket receipt subscription refund transfer'.split(' ');
    let seed = 7; const rnd = k => (seed = (seed * 1103515245 + 12345) % 2147483648) % k;
    for (let made = have; made < n; made += 200) {   // 200 at a time: 500 ran past Logseq's time for one call
      const batch = Array.from({ length: Math.min(200, n - made) }, (_, i) => ({ content: `${W[rnd(W.length)]} ${W[rnd(W.length)]} ${W[rnd(W.length)]} note ${made + i}${(made + i) % 997 === 0 ? ' zephyrine' : ''}` }));
      await E.appendBlockInPage(p.uuid, 'batch ' + made).then(b => E.insertBatchBlock(b.uuid, batch, { sibling: true }));
    }
    return n;
  }, n);
  await sleep(2000);
  const out = await frame().evaluate(async () => {
    const G = window.PluginDoor, t = async fn => { const a = performance.now(); const r = await fn(); return [Math.round((performance.now() - a) * 10) / 10, r]; };
    const [renew] = await t(() => G.found.renew());
    const looks = {};
    for (const words of ['invoice', 'invoice refund', 'led', 'zephyrine']) {
      const [ms, ids] = await t(() => G.found.find(words, 80));
      const [whole, nodes] = await t(() => G.read.search(words, 80));
      const [theirs, ids2] = await t(() => G.touch.search(words, 80));
      looks[words] = { index: ms, found: ids.length, search: whole, nodes: nodes.length, logseq: theirs, logseqFound: ids2 ? ids2.length : 'no answer' };
    }
    // a bullet's new words, found after the change is told
    const [[u]] = await G.read.q('[:find ?u :where [?p :block/name "search speed test"] [?b :block/page ?p] [?b :block/title ?t] [(clojure.string/ends-with? ?t "note 5")] [?b :block/uuid ?u]]');
    const word = 'quokka' + Date.now().toString(36), a = performance.now();
    await logseq.Editor.updateBlock(String(u), 'renewal ' + word);
    let seen = 0; for (let i = 0; i < 100 && !seen; i++) { await new Promise(r => setTimeout(r, 50)); if ((await G.found.find(word, 5)).length) seen = Math.round(performance.now() - a); }
    return { stats: G.found.stats(), renew, looks, followed: seen || 'not within 5 s' };
  });
  console.log(`${made} bullets on the speed page; the index holds ${out.stats.size} nodes`);
  console.log(`build anew: ${out.renew} ms   (an update after a change: ${out.stats.kept} ms)`);
  console.log('words             index ms  found   whole search ms  nodes   Logseq search ms  Logseq found');
  for (const [w, l] of Object.entries(out.looks)) console.log(`${w.padEnd(18)}${String(l.index).padStart(8)}  ${String(l.found).padStart(5)}   ${String(l.search).padStart(15)}  ${String(l.nodes).padStart(5)}   ${String(l.logseq).padStart(16)}  ${String(l.logseqFound).padStart(12)}`);
  console.log(`a bullet's new words found ${out.followed} ms after it was written`);
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
