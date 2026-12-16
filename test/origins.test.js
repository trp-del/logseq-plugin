// node --test test/     Where the values a person filled came from (tools/origins.js), on made-up notes.
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../tools/origins.js');
const KIND = { zpayee: 'node', zamount: 'number', zday: 'date', zstate: 'choice', zmemo: 'text' }, GIVEN = Object.keys(KIND);
let turn = 0;
const page = name => ({ key: '#' + name, name }), day = d => ({ key: 'd' + d, name: String(d), day: d }), num = n => ({ key: 'number:' + n, name: String(n) });
const note = (words, held, more = {}) => ({ words, held, links: [], parent: null, around: [], sides: {}, day: 20261201, kinds: KIND, given: GIVEN, under: Object.fromEntries(GIVEN.map(p => [p, more.tag || 'zbill'])), at: [20261201, ++turn], ...more });
const step = (n, kind) => Object.entries(O.origins([n]).kinds[kind].steps).find(([, c]) => c)?.[0];

test('each value goes in the first step that holds', () => {
  const held = { zpayee: [page('Zorbic Energy')] }, parent = { bullet: true, links: ['#Zorbic Energy'], held: {} }, sides = { zpayee: [{ key: '#Zorbic Energy', before: true }] };
  assert.equal(step(note('paid Zorbic Energy', held, { links: ['#Zorbic Energy'], parent, sides }), 'node'), 'words');
  assert.equal(step(note('paid Zorbic Enrgy today', held), 'node'), 'words');
  assert.equal(step(note('paid', held, { links: ['#Zorbic Energy'], parent, sides }), 'node'), 'link');
  assert.equal(step(note('paid', held, { parent, sides }), 'node'), 'parent');
  assert.equal(step(note('paid', held, { parent: { bullet: true, links: [], held: { zpayee: ['#Zorbic Energy'] } }, sides }), 'node'), 'parent');
  assert.equal(step(note('paid', held, { sides }), 'node'), 'side');
  assert.equal(step(note('paid', held), 'node'), 'new');
  assert.equal(step(note('paid $1,250.50 on it', { zamount: [num(1250.5)] }), 'number'), 'words');
  assert.equal(step(note('paid 12 of it', { zamount: [num(125)] }), 'number'), 'new');
  assert.equal(step(note('paid on Dec 4', { zday: [day(20261204)] }), 'date'), 'words');
  assert.equal(step(note('paid', { zday: [day(20261201)] }), 'date'), 'day');
  assert.equal(step(note('paid', { zday: [day(20261207)] }), 'date'), 'new');
});
test('repeats are told in written order, for the same tag only, with the last used and the most common apart', () => {
  const at = (who, when, tag) => note('paid', { zpayee: [page(who)] }, { at: [20261201, when], ...(tag ? { tag } : {}) });
  // written order: A A B B' under another tag, then A (the most common, not the last), then A again (both)
  const c = O.origins([at('A', 5), at('A', 1), at('B', 3), at('A', 2), at('B', 2.5, 'zother'), at('A', 4)]);
  assert.deepEqual([c.all.steps.new, c.all.steps.repeat], [3, 3]);
  assert.deepEqual(c.all.again, { n: 3, last: 2, most: 3, either: 3 });
  assert.equal(c.all.once, 2);   // B under each of the two tags
});
test('filled and empty properties, links and parents are counted; tick boxes stay out of the whole', () => {
  const c = O.origins([note('paid', { zpayee: [page('A')] }, { links: ['#A'] }), note('paid', {}, { parent: { bullet: true, links: ['#A'], held: {} } }), { ...note('x', { zdone: [{ key: 'yes/no:true', name: 'true' }] }), given: ['zdone'], kinds: { zdone: 'yes/no' }, under: { zdone: 'zbill' } }]);
  assert.deepEqual([c.all.slots, c.all.empty, c.all.never, c.all.values], [1, 9, 8, 1]);
  assert.deepEqual([c.bullets, c.linking, c.under, c.underLinking, c.either], [3, 1, 1, 1, 2]);
});
test('the report holds counts only: no word of a note, no tag, no property, no value', () => {
  const text = O.report(O.origins([note('lunch with Mirtlow', { zpayee: [page('Mirtlow')], zmemo: [{ key: 'text:quossel', name: 'Quossel' }], zamount: [num(7654321)], zday: [day(20261204)] }, { links: ['#Vantly'] })]), { title: 'T' }).toLowerCase();
  for (const word of ['mirtlow', 'quossel', 'vantly', 'lunch', 'zbill', '7654321', '20261204', ...GIVEN]) assert.ok(!text.includes(word), word);
  assert.ok(text.includes('| tag 1 | property 1 |'));
});
