// node --test test/     What needs tidying and what is seldom filled (core/tags.js usage, seldom, tidy), and the test of suggested tags
// (core/extract.js kind with leave, core/filltest.js report). Made-up tags and notes.
const test = require('node:test'), assert = require('node:assert/strict');
const T = require('../core/tags.js'), E = require('../core/extract.js'), F = require('../core/filltest.js');

const TAGS = new Map([[1, { id: 1, title: 'Payment', uuid: 'u1', parents: [] }], [2, { id: 2, title: 'Bill', uuid: 'u2', parents: [1] }],
  [3, { id: 3, title: 'Trip', uuid: 'u3', parents: [] }], [4, { id: 4, title: 'Old', uuid: 'u4', parents: [] }], [5, { id: 5, title: 'Older', uuid: 'u5', parents: [4] }]]);
const PAIRS = [...Array(20).keys()].map(i => [1, 100 + i]).concat([[2, 200], [3, 300]]);
const PROPS = new Map([['r', { ident: 'r', title: 'Receipt', uuid: 'p1' }], ['a', { ident: 'a', title: 'Amount', uuid: 'p2' }], ['x', { ident: 'x', title: 'Unused', uuid: 'p3' }], ['h', { ident: 'h', title: 'Hidden', uuid: 'p4', hidden: true }]]);
const HELD = new Map([['r', [100]], ['a', PAIRS.map(p => p[1])]]);

test('a property is seldom filled on a tag where fewer than 1 in 10 of at least 10 of its notes hold it, the tags under it counted', () => {
  const rate = T.usage(TAGS, PAIRS, HELD);
  assert.deepEqual(rate(1, 'r'), { n: 1, of: 21 }, 'Payment and the Bill under it');
  assert.deepEqual(rate(2, 'r'), { n: 0, of: 1 });
  assert.equal(T.seldom(rate(1, 'r')), true);
  assert.equal(T.seldom(rate(2, 'r')), false, 'one note is too few to say');
  assert.equal(T.seldom(rate(1, 'a')), false);
  assert.equal(T.seldom({ n: 2, of: 20 }), false); assert.equal(T.seldom({ n: 1, of: 9 }), false); assert.equal(T.seldom(null), false);
});
test('To tidy lists tags no note holds (the topmost of a branch), tags one note holds, properties seldom filled and properties no note holds', () => {
  const got = T.tidy({ tags: TAGS, pairs: PAIRS, byTag: new Map([[1, ['r', 'a', 'x', 'h']]]), props: PROPS, held: HELD });
  assert.deepEqual(got.map(g => g.kind), ['empty', 'once', 'seldom', 'never']);
  assert.deepEqual(got[0].items.map(i => i.title), ['Old'], 'Older is under Old, which holds nothing either');
  assert.deepEqual(got[1].items.map(i => i.title), ['Bill', 'Trip']);
  assert.deepEqual(got[2].items.map(i => [i.title, i.on.title, i.n, i.of]), [['Receipt', 'Payment', 1, 21]]);
  assert.deepEqual(got[3].items.map(i => i.title), ['Unused'], 'a hidden property is left out');
  assert.deepEqual(T.tidy({ tags: new Map(), pairs: [], byTag: new Map(), props: new Map(), held: new Map() }), []);
});
test('a tagged bullet read as if it had none: what its own words taught its tag is left out', () => {
  const tagIndex = new Map([[1, { id: 1, title: 'Call', parents: [] }], [2, { id: 2, title: 'Visit', parents: [] }]]);
  const self = 'phoned the plumber about the leak', seen = new Map([[1, [self, 'phoned the plumber again', 'phoned the bank']], [2, ['drove to the shop']]]);
  const facts = { text: self, tagIndex, seen, plain: ['shop list'] };
  assert.equal(E.kind(facts)?.tag, 1, 'with its own words counted, "phoned" and "plumber" say Call');
  assert.equal(E.kind({ ...facts, leave: { text: self, tags: [1] } }), null, 'without them, "plumber" is in one other bullet of Call only');
  const more = new Map([[1, [self, 'phoned the plumber again', 'phoned the bank', 'phoned the plumber twice']], [2, ['drove to the shop']]]);
  assert.equal(E.kind({ ...facts, seen: more, leave: { text: self, tags: [1] } })?.tag, 1, 'two other bullets of Call still say it');
});
test('the report says how often the tag suggested was the bullet\'s own', () => {
  const text = F.report({ modes: [], tagged: { read: 10, right: 6, near: 1, wrong: 1, none: 2 } });
  assert.match(text, /## The tag it would suggest/);
  assert.match(text, /\| Its own tag \| 6 \| 60% \|/);
  assert.match(text, /\| No tag suggested \| 2 \| 20% \|/);
  assert.match(text, /Of the tags suggested, its own: 75%/);
  assert.doesNotMatch(F.report({ modes: [] }), /The tag it would suggest/);
});
