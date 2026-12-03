#!/usr/bin/env node
/* Messy bullets for the Ontology test graph (tools/ontology-graph.js, put in first): journal bullets written as a person writes in
   a hurry, lower case, short forms, typos, two amounts, links, values already set, no tag. Each has what a careful person would
   fill in (expect), so the formalising can be scored: node tools/virtual/formalise-score.js. Nothing in it is real.
     node tools/messy-graph.js [--port 9333]     puts the bullets into the graph Logseq has open (once; a second run says so)
     require('./messy-graph.js')                  { BULLETS } */
const { transit } = require('./ontology-graph.js');
// [journal day, tag ('' for none), words, values already set, expect: property -> value as it reads]
const BULLETS = [
  [20261201, 'Bill payment', 'Paid Bright Utilities $97.10 on Dec 1, conf BU-1201', {}, { 'Charged by': 'Bright Utilities', 'Dollar Amount': '97.1', Completed: 'Dec 1', ID: 'BU-1201' }],
  [20261201, 'Bill payment', 'pd bright utilities 97.10 today', {}, { 'Charged by': 'Bright Utilities', 'Dollar Amount': '97.1', Completed: 'Dec 1' }],
  [20261201, 'Bill payment', 'cloudline internet $60 + $5 late fee, done 12/1', {}, { 'Charged by': 'Cloudline Internet', 'Dollar Amount': '65', Completed: 'Dec 1' }],
  [20261201, 'Bill payment', 'Brigth Utilities $90', {}, { 'Charged by': 'Bright Utilities', 'Dollar Amount': '90' }],
  [20261201, 'Bill payment', 'Electric bill $103.40 went out of everyday checking', {}, { 'Dollar Amount': '103.4', 'Bill Occurence of': 'Electricity' }],   // by meaning: electric, Electricity
  [20261202, 'Bill payment', 'wifi $60 for the month', {}, { 'Dollar Amount': '60', 'Bill Occurence of': 'Internet' }],   // by meaning, from Internet's description (put below)
  [20261202, 'Bill payment', 'electric or internet, not sure which $40', {}, { 'Dollar Amount': '40' }],   // two named: none by meaning
  [20261201, 'Bill payment', 'Metro Water $142, already noted the amount', { 'Dollar Amount': 140 }, { 'Charged by': 'Metro Water' }],
  [20261201, 'Bill payment', 'Paid Northwind Rewards Card $250 from Everyday Checking', {}, { 'Dollar Amount': '250', 'Bill Occurence of': 'Northwind Rewards Card' }],
  [20261202, 'Bill payment', 'Bright Utilities 9/12 conf# BU-0912 eighty four twenty', {}, { 'Charged by': 'Bright Utilities', ID: 'BU-0912', Completed: 'Sep 12' }],
  [20261202, 'Bill payment', 'Evergreen Insurance installment, $302.50', {}, { 'Charged by': 'Evergreen Insurance', 'Dollar Amount': '302.5' }],
  [20261202, 'Bills', 'metro water qtrly, autopay OFF now', {}, { 'Charged by': 'Metro Water', 'Frequency Paid': 'Quarterly', 'Auto-pay': 'no' }],
  [20261202, 'Bills', 'Streamly, $15.99 a month, on auto pay w/ everyday checking', {}, { 'Charged by': 'Streamly', 'Frequency Paid': 'Monthly', 'Auto-pay': 'yes', 'Payment Source': 'Everyday Checking' }],
  [20261202, 'Bills', 'Sentinel Alarms yearly or monthly?? check', {}, { 'Charged by': 'Sentinel Alarms' }],
  [20261202, 'Bills', 'Bright Utilities — not autopay, I pay by hand', {}, { 'Charged by': 'Bright Utilities', 'Auto-pay': 'no' }],
  [20261202, 'Cancellation', 'Streamly cancel — got refund of 12.99 back to card', {}, { Refund: '12.99' }],
  [20261202, 'Cancellation', 'cancelled cloud backup plus, refund $4.99 maybe $5', {}, { Refund: '4.99' }],
  [20261202, 'Call', 'Called evergreen re: claim, they said refund maybe $200?? not sure', {}, {}],
  [20261202, 'Insurance Policy', 'renew home ins w/ Evergreen Insurance, member no. M-9917, yearly', {}, { 'Charged by': 'Evergreen Insurance', 'Membership Number': 'M-9917', 'Frequency Paid': 'Yearly' }],
  [20261202, 'Insurance Policy', 'Summit Mutual SM-2044 monthly', {}, { 'Charged by': 'Summit Mutual', 'Frequency Paid': 'Monthly' }],
  [20261202, '', 'need to call northwind bank about the card fee $35', {}, {}],
  [20261202, 'Bill payment', 'the bank and the water company both want $$ this week', {}, {}],
];
const day = d => ({ 'build/journal': d });
function map() {
  const pages = new Map();
  for (const [d, , words] of BULLETS) {
    if (!pages.has(d)) pages.set(d, []);
    pages.get(d).push({ 'block/title': words });
  }
  return { properties: {}, classes: {}, 'pages-and-blocks': [...pages].map(([d, blocks]) => ({ page: day(d), blocks })) };
}
module.exports = { BULLETS };
if (require.main === module) (async () => {
  const at = process.argv.indexOf('--port'), port = at > 0 ? Number(process.argv[at + 1]) : 9333, { chromium } = require('playwright');
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`), page = browser.contexts()[0].pages().find(p => /index\.html/.test(p.url()));
  const said = await page.evaluate(async body => {
    const api = window.logseq.api, one = async q => (await api.datascript_query(q))[0]?.[0];
    const esc = s => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    if (!(await one('[:find ?t :where [?t :block/title "Continuant"] [?t :block/tags :logseq.class/Tag]]'))) return 'put the Ontology test graph in first (tools/ontology-graph.js)';
    if (await one(`[:find ?b :where [?b :block/title "${esc(body.bullets[0][2])}"]]`)) return 'already there';
    await api.import_edn(body.transit);
    let tagged = 0;   // tags and values set already are added after the import (it takes neither here), the bullet found by its words
    for (const [, tag, words, held] of body.bullets) {
      const b = await one(`[:find ?u :where [?b :block/title "${esc(words)}"] [?b :block/uuid ?u]]`);
      for (const [title, v] of Object.entries(held)) { const ident = await one(`[:find ?i :where [?p :block/title "${esc(title)}"] [?p :block/tags :logseq.class/Property] [?p :db/ident ?i]]`); if (b && ident) await api.upsert_block_property(b, ident, v); }
      if (!tag) continue;
      const t = await one(`[:find ?u :where [?t :block/title "${esc(tag)}"] [?t :block/tags :logseq.class/Tag] [?t :block/uuid ?u]]`);
      if (b && t) { await api.add_block_tag(b, t); tagged++; }
    }
    // a description to read by meaning (core/meaning.js): "wifi" is Internet's only through it
    const internet = await one('[:find ?u :where [?n :block/title "Internet"] [?n :block/name _] [?n :block/uuid ?u]]');
    if (internet) await api.upsert_block_property(internet, 'logseq.property/description', 'Home wifi and broadband');
    return `put in: ${body.bullets.length} bullets, ${tagged} tagged`;
  }, { transit: transit(map()), bullets: BULLETS });
  console.log(said); process.exit(/^put in/.test(said) || said === 'already there' ? 0 : 1);
})().catch(e => { console.error(e.message); process.exit(1); });
