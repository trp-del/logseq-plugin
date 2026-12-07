// node --test test/     A value two empty properties could each take (core/extract.js loose; the owner, 7 December 2026: "build 2").
const test = require('node:test'), assert = require('node:assert/strict');
const X = require('../core/extract.js');
const props = [{ ident: 'due', title: 'Due', type: 'date' }, { ident: 'paid', title: 'Paid', type: 'date' }, { ident: 'amt', title: 'Amount', type: 'number' }, { ident: 'fee', title: 'Fee', type: 'number' },
  { ident: 'from', title: 'From', type: 'node', range: [1] }, { ident: 'to', title: 'To', type: 'node', range: [1] }];
const names = [{ id: 50, name: 'Northwind Bank', tags: [1], isPage: true }], tagIndex = new Map([[1, { id: 1, parents: [] }]]);
test('a day, an amount and a page that two empty properties could take are each found, with the two', () => {
  const got = X.loose({ text: 'Moved $200 from Northwind Bank on Dec 20', props, names, tagIndex, today: 20261207 });
  assert.deepEqual(got.map(v => [v.kind, v.value, v.props.join()]).sort(), [['date', 20261220, 'due,paid'], ['money', 200, 'amt,fee'], ['node', 50, 'from,to']]);
});
test('what was read already, or a property one of the two holding a value, leaves nothing loose', () => {
  const read = [{ ident: 'amt', value: 200, at: 6, end: 10 }];
  assert.ok(!X.loose({ text: 'Moved $200 on Dec 20', props, names, tagIndex, today: 20261207 }, read).some(v => v.kind === 'money'), 'the amount was read');
  assert.ok(!X.loose({ text: 'Moved $200 on Dec 20', props, names, tagIndex, held: new Set(['paid']), today: 20261207 }).some(v => v.kind === 'date'), 'one date property left: the rules give it');
});
test('a page the words link counts as named', () => {
  const got = X.loose({ text: 'Moved [[0f0f0f0f-0000-4000-8000-000000000001]]', props, names, tagIndex, links: new Map([['0f0f0f0f-0000-4000-8000-000000000001', 50]]), today: 20261207 });
  assert.deepEqual(got.map(v => [v.value, v.props.join()]), [[50, 'from,to']]);
});
