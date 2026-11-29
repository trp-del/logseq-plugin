#!/usr/bin/env node
/* The Ontology test graph: a dummy graph shaped like the owner's ontology of tags and properties (Continuant and Occurent with
   their tags under them, the properties with the tags that give them and what they hold), with a few made-up nodes of each tag
   and values filled in on some of them, so a table such as Ontology's has full and empty cells to show. Nothing in it is real.

     node tools/ontology-graph.js [--port 9222]   puts it into the graph the Logseq on that debugging port has open
     require('./ontology-graph.js')                { GRAPH, uuid(title), edn(), transit() } for a test

   It is written as sqlite.build EDN (Logseq's own format for building a DB graph) and given to logseq.api.import_edn, so the
   tags, properties and nodes come out as if made by hand: user idents, titles as written, one transaction. Open an empty DB graph
   first (a new one, named GRAPH below, is what tools/sandbox.js looks for in ~/logseq-test-graphs/graphs). Every node has a
   fixed uuid (uuid(title)), so a test can go straight to one. Property groups (Financial, Relational) are kept on the computer,
   not in the graph, so they are not made here. */
const GRAPH = 'Ontology Test Graph';

// Tags: a tag is its name, or [name, [the tags under it]].
const TAGS = [['Continuant', [
  'Commercial Service',
  ['Entity', ['Car', 'Magazine', ['Organization', ['Bank', ['Company', ['Insurance Company', 'Security Company']], 'Government', 'Incubator']], 'Person']],
  ['Financial Instrument', ['Bank Account', 'Investments']],
  ['Information', ['Email', ['Financial Document', ['Tax Return']], ['Identification', ['Email Address']]]],
  ['Liability', [['Bills', ['Credit Card', 'Insurance Policy']], 'Taxes']],
]], ['Occurent', [
  'Bill payment', 'Cancellation', ['Communication', ['Call', 'Correspondence']], 'Project', 'Waiting',
]]];

// Properties: name, the tags that give it, what it holds (checkbox, default = words, number, date, node, or a list of choices),
// the tags its node values must have, and whether it holds several.
const PROPERTIES = [
  ['Invested', [], 'checkbox'],
  ['Payment Source', ['Bills'], 'node', ['Bank Account']],
  ['Installment', ['Bill payment'], 'default'],
  ['Frequency Paid', ['Bills'], ['Monthly', 'Quarterly', 'Yearly']],
  ['Auto-pay', ['Bills'], 'checkbox'],
  ['Dollar Amount', ['Bill payment'], 'number'],
  ['Bank backed by', ['Bank Account', 'Credit Card'], 'node', ['Organization']],
  ['Bill Occurence of', ['Bill payment'], 'node', ['Bills']],
  ['Charged by', ['Bills', 'Bill payment'], 'node', ['Organization']],
  ['Refund', ['Cancellation'], 'number'],
  ['Part of', [], 'node', [], 'many'],
  ['Related to', [], 'node', [], 'many'],
  ['Type of', [], 'node', [], 'many'],
  ['Account email', [], 'node', ['Email Address']],
  ['Account No.', [], 'default'],
  ['Day of the Month', [], 'default'],
  ['End date', [], 'date'],
  ['Location', [], 'node'],
  ['Made by', [], 'node', ['Entity']],
  ['Notes', [], 'default'],
  ['Period', [], 'default'],
  ['Policy Number', [], 'default'],
  ['Start Period', [], 'date'],
  ['Topic', ['Call'], 'node'],
  ['ID', ['Bill payment'], 'default'],
  ['Membership Number', ['Insurance Policy'], 'default'],
  ['Completed', ['Bill payment'], 'date'],
];

// Nodes: title, tag, values. A value naming another node is written { node: 'Title' }; a date is { day: 20261015 }.
const N = title => ({ node: title }), D = day => ({ day });
const NODES = [
  ['Streamly Premium', 'Commercial Service', { 'Made by': N('Streamly') }],
  ['Cloud Backup Plus', 'Commercial Service', { 'Account email': N('alex@example.com') }],
  ['Family Hatchback', 'Car', { 'Made by': N('Ridgeway Motors') }],
  ['Garden Monthly', 'Magazine', { 'Account No.': 'GM-55120' }],
  ['Northwind Bank', 'Bank', {}],
  ['Harbor Credit Union', 'Bank', {}],
  ['Bright Utilities', 'Company', { Location: N('City of Springfield') }],
  ['Metro Water', 'Company', {}],
  ['Cloudline Internet', 'Company', {}],
  ['Streamly', 'Company', {}],
  ['Ridgeway Motors', 'Company', {}],
  ['Evergreen Insurance', 'Insurance Company', {}],
  ['Summit Mutual', 'Insurance Company', {}],
  ['Sentinel Alarms', 'Security Company', {}],
  ['City of Springfield', 'Government', {}],
  ['State Revenue Department', 'Government', {}],
  ['Launchpad Labs', 'Incubator', { 'Related to': [N('Alex Rivera')] }],
  ['Alex Rivera', 'Person', { 'Account email': N('alex@example.com') }],
  ['Sam Chen', 'Person', { 'Account email': N('household@example.com') }],
  ['Everyday Checking', 'Bank Account', { 'Bank backed by': N('Northwind Bank'), 'Account No.': '****4821' }],
  ['Rainy Day Savings', 'Bank Account', { 'Bank backed by': N('Harbor Credit Union'), Invested: false }],
  ['Index Fund Account', 'Investments', { Invested: true, 'Start Period': D(20250101) }],
  ['Welcome to Streamly', 'Email', { 'Related to': [N('Streamly Premium')] }],
  ['2025 Tax Return', 'Tax Return', { 'Made by': N('Alex Rivera'), Period: '2025' }],
  ['Driver License', 'Identification', { 'End date': D(20290630) }],
  ['alex@example.com', 'Email Address', {}],
  ['household@example.com', 'Email Address', {}],
  ['Electricity', 'Bills', { 'Charged by': N('Bright Utilities'), 'Payment Source': N('Everyday Checking'), 'Frequency Paid': 'Monthly', 'Auto-pay': true, 'Day of the Month': '12' }],
  ['Water', 'Bills', { 'Charged by': N('Metro Water'), 'Frequency Paid': 'Quarterly', 'Auto-pay': false }],
  ['Internet', 'Bills', { 'Charged by': N('Cloudline Internet'), 'Payment Source': N('Everyday Checking'), 'Auto-pay': true }],
  ['Streaming', 'Bills', { 'Charged by': N('Streamly') }],
  ['Alarm Monitoring', 'Bills', { 'Charged by': N('Sentinel Alarms'), 'Frequency Paid': 'Yearly' }],
  ['Northwind Rewards Card', 'Credit Card', { 'Bank backed by': N('Northwind Bank'), 'Charged by': N('Northwind Bank'), 'Auto-pay': true }],
  ['Home Insurance', 'Insurance Policy', { 'Charged by': N('Evergreen Insurance'), 'Policy Number': 'EV-301-778', 'Membership Number': 'M-9917', 'Frequency Paid': 'Yearly' }],
  ['Car Insurance', 'Insurance Policy', { 'Charged by': N('Summit Mutual'), 'Membership Number': 'SM-2044', 'Part of': [N('Family Hatchback')] }],
  ['Property Tax 2026', 'Taxes', { 'Made by': N('City of Springfield'), 'End date': D(20261231) }],
  ['Electricity, September', 'Bill payment', { 'Bill Occurence of': N('Electricity'), 'Charged by': N('Bright Utilities'), 'Dollar Amount': 84.2, Completed: D(20260912), ID: 'BU-0912' }],
  ['Electricity, October', 'Bill payment', { 'Bill Occurence of': N('Electricity'), 'Charged by': N('Bright Utilities'), 'Dollar Amount': 91.75, Completed: D(20261012) }],
  ['Electricity, November', 'Bill payment', { 'Bill Occurence of': N('Electricity'), 'Charged by': N('Bright Utilities'), 'Dollar Amount': 103.4 }],
  ['Water, Q3', 'Bill payment', { 'Bill Occurence of': N('Water'), 'Charged by': N('Metro Water'), 'Dollar Amount': 142, Completed: D(20261001), Installment: '1 of 1' }],
  ['Internet, October', 'Bill payment', { 'Bill Occurence of': N('Internet'), 'Charged by': N('Cloudline Internet'), 'Dollar Amount': 60, Completed: D(20261015) }],
  ['Home Insurance, 2026', 'Bill payment', { 'Bill Occurence of': N('Home Insurance'), 'Charged by': N('Evergreen Insurance'), 'Dollar Amount': 1210, Installment: '2 of 4' }],
  ['Cancel Garden Monthly', 'Cancellation', { Refund: 18, 'Related to': [N('Garden Monthly')] }],
  ['Cancel Cloud Backup Plus', 'Cancellation', { Refund: 4.99 }],
  ['Call with Evergreen about the claim', 'Call', { Topic: N('Home Insurance'), Notes: 'Adjuster visits next week' }],
  ['Call with Cloudline about speed', 'Call', {}],
  ['Letter from State Revenue', 'Correspondence', { 'Related to': [N('2025 Tax Return')] }],
  ['Refinance review', 'Project', { 'Start Period': D(20261101), 'Part of': [N('Everyday Checking'), N('Rainy Day Savings')] }],
  ['Waiting on the Garden Monthly refund', 'Waiting', { 'Related to': [N('Cancel Garden Monthly')] }],
];

/* Fixed uuids, so a test can go straight to a node: tags 0a000001-…, properties 0a000002-… (but for one with choices, which
   Logseq numbers itself), nodes 0a000003-…, each numbered in the order written above, and choices 0a000004-…. */
const fixed = (kind, i) => `0a00000${kind}-0000-4000-8000-${String(i + 1).padStart(12, '0')}`;
const tagList = [];
(function walk(list, parent) {
  for (const item of list) {
    const [name, under = []] = Array.isArray(item) ? item : [item];
    tagList.push({ name, parent });
    walk(under, name);
  }
})(TAGS, null);
const UUIDS = new Map();
tagList.forEach((t, i) => UUIDS.set(t.name, fixed(1, i)));
PROPERTIES.forEach((p, i) => UUIDS.set(p[0], fixed(2, i)));
NODES.forEach((n, i) => UUIDS.set(n[0], fixed(3, i)));
let choiceCount = 0;
const CHOICES = new Map(PROPERTIES.filter(p => Array.isArray(p[2])).map(p => [p[0], new Map(p[2].map(v => [v, fixed(4, choiceCount++)]))]));
const uuid = title => { const u = UUIDS.get(title); if (!u) throw new Error(`no node “${title}” in the Ontology test graph`); return u; };

// EDN values, as plain objects: a keyword, a set, a uuid. Plain objects are maps with keyword keys, arrays vectors.
class Kw { constructor(s) { this.kw = s; } }
class Uuid { constructor(s) { this.uuid = s; } }
class Set_ { constructor(a) { this.set = a; } }
const K = s => new Kw(s), SET = a => new Set_(a), U = s => new Uuid(s);
const key = name => K(name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, ''));
const tagKey = name => key(name), propKey = name => key(name);

function edn() {
  const properties = {}, classes = {};
  for (const [name, , type, range = [], many] of PROPERTIES) {
    const choices = CHOICES.get(name);
    properties[propKey(name).kw] = {
      'block/title': name,
      // Logseq builds a property with choices under a uuid of its own: a fixed one would be left as an empty node.
      ...(!choices && { 'block/uuid': U(uuid(name)), 'build/keep-uuid?': true }),
      'logseq.property/type': K(choices ? 'default' : type),
      'db/cardinality': K(many ? 'db.cardinality/many' : 'db.cardinality/one'),
      ...(range.length && { 'build/property-classes': range.map(tagKey) }),
      ...(choices && { 'build/closed-values': [...choices].map(([value, u]) => ({ value, uuid: U(u) })) }),
    };
  }
  for (const { name, parent } of tagList) {
    const own = PROPERTIES.filter(p => p[1].includes(name)).map(p => propKey(p[0]));
    classes[tagKey(name).kw] = {
      'block/title': name,
      'block/uuid': U(uuid(name)),
      'build/keep-uuid?': true,
      ...(parent && { 'build/class-extends': [tagKey(parent)] }),
      ...(own.length && { 'build/class-properties': own }),
    };
  }
  const value = (prop, v) => {
    if (Array.isArray(v)) return SET(v.map(x => value(prop, x)));
    if (v && v.node) return [K('block/uuid'), U(uuid(v.node))];
    if (v && v.day) return [K('build/page'), { 'build/journal': v.day }];
    if (CHOICES.has(prop)) return [K('block/uuid'), U(CHOICES.get(prop).get(v))];
    return v;
  };
  const pagesAndBlocks = NODES.map(([title, tag, values]) => ({
    page: {
      'block/title': title,
      'block/uuid': U(uuid(title)),
      'build/keep-uuid?': true,
      'build/tags': [tagKey(tag)],
      ...(Object.keys(values).length && { 'build/properties': Object.fromEntries(Object.entries(values).map(([p, v]) => [propKey(p).kw, value(p, v)])) }),
    },
  }));
  return { properties, classes, 'pages-and-blocks': pagesAndBlocks };
}

// Transit JSON, what import_edn reads: a map is ["^ ", k, v, …], a keyword "~:k", a set ["~#set", […]], a uuid "~u…".
function encode(x) {
  if (x === null || typeof x === 'number' || typeof x === 'boolean') return x;
  if (typeof x === 'string') return /^[~^`]/.test(x) ? '~' + x : x;
  if (Array.isArray(x)) return x.map(encode);
  if (x instanceof Kw) return '~:' + x.kw;
  if (x instanceof Uuid) return '~u' + x.uuid;
  if (x instanceof Set_) return ['~#set', x.set.map(encode)];
  return ['^ ', ...Object.entries(x).flatMap(([k, v]) => [encode(K(k)), encode(v)])];
}
const transit = (map = edn()) => JSON.stringify(encode(map));

module.exports = { GRAPH, TAGS: tagList, PROPERTIES, NODES, uuid, edn, transit, K, U };

if (require.main === module) {
  const at = process.argv.indexOf('--port'), port = at > 0 ? Number(process.argv[at + 1]) : 9222;
  (async () => {
    const { chromium } = require('playwright');
    const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
    const page = browser.contexts()[0].pages().find(p => p.url().startsWith('lsp://')) || browser.contexts()[0].pages()[0];
    const said = await page.evaluate(async body => {
      const api = window.logseq.api;
      if (!(await api.check_current_is_db_graph())) return { error: 'the open graph is not a DB graph' };
      if (await api.get_page(body.first)) return { error: `the open graph already has “${body.first}”: open an empty graph` };
      await api.import_edn(body.transit);
      const tags = (await api.get_all_tags()).filter(t => !String(t.ident).startsWith(':logseq.')).length;
      const properties = (await api.get_all_properties()).filter(p => String(p.ident).startsWith(':user.')).length;
      return { graph: (await api.get_current_graph()).name, tags, properties };
    }, { transit: transit(), first: tagList[0].name });
    await browser.close();
    if (said.error) { console.error(said.error); process.exit(1); }
    console.log(`Put into ${said.graph}: ${said.tags} tags, ${said.properties} properties and ${NODES.length} nodes.`);
  })().catch(e => { console.error(e.message); process.exit(1); });
}
