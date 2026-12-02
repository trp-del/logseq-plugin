#!/usr/bin/env node
/* Puts what a check needs into the graph the Logseq on a debugging port has open (real Logseq: see real.js):
     node tools/virtual/real-seed.js [--port 9333]
   A page "Plugin test: folded" holding one folded bullet with a task, a picture, a video and a text file under it, and a
   bullet with nothing under it. The files are written into the graph's assets folder under the nodes' uuids. */
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const { transit, K, U } = require('../ontology-graph.js');
const uuid = text => { const h = require('node:crypto').createHash('sha1').update(text).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const PAGE = 'Plugin test: folded';
const png = () => { // a 64 x 40 white PNG, so a picture's edge can be seen against the page
  const w = 64, h = 40, raw = Buffer.alloc((w * 3 + 1) * h, 255); for (let y = 0; y < h; y++) raw[y * (w * 3 + 1)] = 0;
  const crc = b => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let r = 0xffffffff; for (const x of b) r = t[(r ^ x) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]), sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body)); return Buffer.concat([len, body, sum]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
};
const FILES = [['photo', 'png', png()], ['clip', 'mp4', Buffer.from('not a real video')], ['notes', 'txt', Buffer.from('some notes')]];
const asset = ([name, type]) => ({ 'block/title': name, 'block/uuid': U(uuid(PAGE + name)), 'build/keep-uuid?': true, 'build/properties': { 'logseq.property.asset/type': type, 'logseq.property.asset/checksum': 'virtual-' + name, 'logseq.property.asset/size': 10 } });
const map = () => ({ properties: {}, classes: {}, 'pages-and-blocks': [{ page: { 'block/title': PAGE, 'block/uuid': U(uuid(PAGE)), 'build/keep-uuid?': true }, blocks: [
  { 'block/title': 'Unfolding, even when no children, add space', 'block/uuid': U(uuid(PAGE + 'folded')), 'build/keep-uuid?': true, 'block/collapsed?': true, 'build/children': [
    { 'block/title': 'Drag items in the ontology outline', 'build/properties': { 'logseq.property/status': K('logseq.property/status.doing') } }, ...FILES.map(asset)] },
  { 'block/title': 'A bullet with nothing under it' },
  // for the property list, the buttons after values and the sweep: a bullet with two tags (their properties are the test graph's)
  { 'block/title': 'Tagged bill test', 'block/uuid': U(uuid(PAGE + 'tagged')), 'build/keep-uuid?': true },
  // for the + on a task: a task with a child (its Deadline is set after the import, below)
  { 'block/title': 'Parent with child', 'block/uuid': U(uuid(PAGE + 'parent')), 'build/keep-uuid?': true, 'build/properties': { 'logseq.property/status': K('logseq.property/status.todo') }, 'build/children': [{ 'block/title': 'The child' }] }] }] });
const FOLDED = uuid(PAGE + 'folded');
module.exports = { PAGE, FILES, FOLDED };
if (require.main === module) (async () => {
  const at = process.argv.indexOf('--port'), port = at > 0 ? Number(process.argv[at + 1]) : 9333, { chromium } = require('playwright');
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`), page = browser.contexts()[0].pages().find(p => /index\.html/.test(p.url()));
  const graph = await page.evaluate(() => window.logseq.api.get_current_graph());
  const assets = path.join(graph.path, 'assets'); fs.mkdirSync(assets, { recursive: true });
  for (const [name, type, bytes] of FILES) fs.writeFileSync(path.join(assets, `${uuid(PAGE + name)}.${type}`), bytes);
  const said = await page.evaluate(async body => { const api = window.logseq.api; if (await api.get_page(body.page)) return 'already there'; await api.import_edn(body.transit); return 'put in'; }, { transit: transit(map()), page: PAGE });
  await page.evaluate(async () => {   // what the import cannot say: two tags and a Deadline (found by their words; the import does not keep a block's uuid)
    const api = window.logseq.api, one = async q => (await api.datascript_query(q))[0]?.[0];
    const tagged = await one('[:find ?u :where [?b :block/title "Tagged bill test"] [?b :block/uuid ?u]]'), parent = await one('[:find ?u :where [?b :block/title "Parent with child"] [?b :block/uuid ?u]]');
    for (const name of ['Bills', 'Bill payment']) {
      if (await one(`[:find ?t :where [?b :block/uuid #uuid "${tagged}"] [?b :block/tags ?t] [?t :block/title "${name}"]]`)) continue;
      await api.add_block_tag(tagged, await one(`[:find ?u :where [?t :block/title "${name}"] [?t :db/ident ?i] [(namespace ?i) ?ns] [(= ?ns "user.class")] [?t :block/uuid ?u]]`));
    }
    if (!(await one(`[:find ?d :where [?b :block/uuid #uuid "${parent}"] [?b :logseq.property/deadline ?d]]`))) await api.upsert_block_property(parent, 'logseq.property/deadline', Date.UTC(2026, 10, 30));   // a Deadline is a datetime
  });
  console.log(`${said}: “${PAGE}” in ${graph.name}`); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
