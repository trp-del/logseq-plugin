// node --test test/     The properties a tag's bullets keep saying in words (core/wants.js; the owner, 7 December 2026: "build 5").
const test = require('node:test'), assert = require('node:assert/strict');
const W = require('../core/wants.js');
const tags = new Map([[1, { id: 1, title: 'Dinner', parents: [] }], [2, { id: 2, title: 'Person', parents: [] }], [3, { id: 3, title: 'Place', parents: [] }]]);
const notes = Array.from({ length: 12 }, (_, i) => ({ id: 100 + i, tags: [1], text: i < 8 ? `Dinner out, tip $${5 + i}, with friends` : 'Cooked at home', links: i < 6 ? [2] : i === 7 ? [3] : [] }));
test('a tag whose bullets mostly write an amount, and link people, is offered those properties; a day they seldom write is not', () => {
  const got = W.wants({ tags, notes, byTag: new Map(), props: new Map(), today: 20261207 });
  assert.deepEqual(got.map(w => [w.tag.title, w.title, w.type, w.n, w.of]), [['Dinner', 'Tip', 'number', 8, 12], ['Dinner', 'Person', 'node', 6, 12]]);
});
test('a property the tag (or a tag above it) has already, of that kind, says it is there; one of that name elsewhere is reused', () => {
  const props = new Map([['user.property/amt', { title: 'Paid', type: 'number', range: [] }], ['user.property/tip', { title: 'Tip', type: 'number', range: [] }]]);
  assert.ok(!W.wants({ tags, notes, byTag: new Map([[1, ['user.property/amt']]]), props, today: 20261207 }).some(w => w.type === 'number'));
  assert.equal(W.wants({ tags, notes, byTag: new Map(), props, today: 20261207 }).find(w => w.type === 'number').ident, 'user.property/tip');
});
test('too few bullets to say', () => assert.deepEqual(W.wants({ tags, notes: notes.slice(0, 5), byTag: new Map(), props: new Map(), today: 20261207 }), []));
test('a tag that has a property for a day and a time is not offered one for the day (the owner, 7 December 2026)', () => {
  const dated = Array.from({ length: 12 }, (_, i) => ({ id: 200 + i, tags: [1], text: `Sent the form, due Dec ${10 + i}`, links: [] }));
  assert.ok(W.wants({ tags, notes: dated, byTag: new Map(), props: new Map(), today: 20261207 }).some(w => w.type === 'date'));
  const props = new Map([['user.property/when', { title: 'Date and time', type: 'datetime', range: [] }]]);
  assert.ok(!W.wants({ tags, notes: dated, byTag: new Map([[1, ['user.property/when']]]), props, today: 20261207 }).some(w => w.type === 'date'));
});
