// node --test test/     The amounts and days read from plain words (core/extract.js), with made-up values. The rules of
// Auto-fill that stood on them, and their tests, were taken out in 0.89.0.
const test = require('node:test'), assert = require('node:assert/strict');
const { money, dates, slips } = require('../core/extract.js');
const TODAY = 20261202;

test('a day without its year: next year only after a word looking ahead, and only in a month already past', () => {
  assert.deepEqual(dates('ends Jan 31', TODAY).map(d => d.value), [20270131]);
  assert.deepEqual(dates('due Dec 1', TODAY).map(d => d.value), [20261201]);   // this month: not passed
  assert.deepEqual(dates('renews Dec 20', TODAY).map(d => d.value), [20261220]);
  assert.deepEqual(dates('completed Jan 31', TODAY).map(d => d.value), [20260131]);   // looks back: this year
  assert.deepEqual(dates('due Jan 31, 2026', TODAY).map(d => d.value), [20260131]);   // a year said is kept
});
test('money: forms read and forms left', () => {
  assert.deepEqual(money('$1,250.50 and 30 USD and $ 7').map(m => m.value), [1250.5, 30, 7]);
  assert.deepEqual(money('room 40, v2.5, 1999'), []);
});
test('two words a slip apart: one letter added, taken, changed or swapped', () => {
  assert.equal(slips('comcast', 'comcast'), 0);
  assert.equal(slips('comcast', 'comcsat'), 1);
  assert.equal(slips('comcast', 'concast'), 1);
  assert.equal(slips('comcast', 'cmocsat'), 2);
});
