// node --test test/     Auto-filling a bullet (core/extract.js): the owner's schema of 2 December 2026, with made-up values.
const test = require('node:test'), assert = require('node:assert/strict');
const { extract, money, dates, cue, identifier } = require('../core/extract.js');
const TODAY = 20261202;
// Tags: 1 Organization, 2 Person, 3 Assets, 4 Email Address, 10 Bill payment.
const INDEX = new Map([[1, { id: 1, parents: [] }], [2, { id: 2, parents: [] }], [3, { id: 3, parents: [] }], [4, { id: 4, parents: [] }], [10, { id: 10, parents: [] }]]);
const P = {
  billed: { ident: 'p/billed-by', title: 'Billed by', type: 'node', range: [1, 2] },
  source: { ident: 'p/payment-source', title: 'Payment Source', type: 'node', range: [3] },
  partOf: { ident: 'p/part-of', title: 'Part of', type: 'node', range: [] },
  amount: { ident: 'p/dollar-amount', title: 'Dollar Amount', type: 'number' },
  refund: { ident: 'p/refund', title: 'Refund', type: 'number' },
  completed: { ident: 'p/completed', title: 'Completed', type: 'date' },
  end: { ident: 'p/end-date', title: 'End date', type: 'date' },
  autopay: { ident: 'p/auto-pay', title: 'Auto-pay', type: 'checkbox' },
  freq: { ident: 'p/frequency-paid', title: 'Frequency Paid', type: 'default' },
  id: { ident: 'p/id', title: 'ID', type: 'default' },
  order: { ident: 'p/order-number', title: 'Order Number', type: 'default' },
  notes: { ident: 'p/notes', title: 'Notes', type: 'default' },
  email: { ident: 'p/account-email', title: 'Account email', type: 'node', range: [4] },
};
const NAMES = [{ id: 100, name: 'Comcast', tags: [1] }, { id: 101, name: 'Chase Checking', tags: [3] }, { id: 102, name: 'Chase', tags: [1] }, { id: 103, name: 'Maria', tags: [2] }];
const CHOICES = new Map([['p/frequency-paid', [{ raw: 900, text: 'Monthly' }, { raw: 901, text: 'Yearly' }]]]);
const run = (text, props, more) => extract({ text, props, names: NAMES, tagIndex: INDEX, choices: CHOICES, today: TODAY, ...more });
const pairs = got => Object.fromEntries(got.map(v => [v.ident, v.value]));

test('a bill payment is formalised from its plain words', () => {
  const got = run('Paid Comcast $89.99 on autopay from Chase Checking, conf 4471-AB, every month',
    [P.billed, P.source, P.amount, P.autopay, P.freq, P.id, P.notes]);
  assert.deepEqual(pairs(got), { 'p/billed-by': 100, 'p/payment-source': 101, 'p/dollar-amount': 89.99, 'p/auto-pay': true, 'p/frequency-paid': 900, 'p/id': '4471-AB' });
  assert.ok(got.every(v => v.level === 'likely'));
  assert.equal(got.find(v => v.ident === 'p/id').sensitive, true);
  assert.ok(!got.some(v => v.ident === 'p/notes'), 'free words are never guessed');
});
test('a longer name wins over the shorter name inside it', () => {
  assert.deepEqual(pairs(run('from Chase Checking', [P.billed, P.source])), { 'p/payment-source': 101 });
});
test('a property that already holds a value is never offered', () => {
  assert.deepEqual(run('Paid Comcast $20', [P.billed, P.amount], { held: new Set(['p/billed-by', 'p/dollar-amount']) }), []);
});
test('a property holding any node is never filled from a plain name', () => {
  assert.deepEqual(run('Comcast bill', [P.partOf]), []);
});
test('a page linked in the words is read as that page (the sentence reader, since 0.43.0); a link with an address is not read', () => {
  assert.deepEqual(pairs(run('Paid [[Comcast]] [x](https://comcast.com/$5)', [P.billed, P.amount])), { 'p/billed-by': 100 });
});
test('two number properties: the words by the amount decide, else nothing', () => {
  assert.deepEqual(pairs(run('Cancelled, refund $40', [P.amount, P.refund])), { 'p/refund': 40 });
  assert.deepEqual(pairs(run('Cancelled, $40 back', [P.amount, P.refund])), { 'p/refund': 40 });   // "back" says a refund (the sentence reader, since 0.43.0)
  assert.deepEqual(pairs(run('Cancelled, $40', [P.amount, P.refund])), { 'p/dollar-amount': 40 });   // a sum with no word by it is the amount, never the refund
});
test('days: said, relative and ISO; two date properties need a word to choose', () => {
  assert.deepEqual(dates('due Dec 5, 2026 or tomorrow or 2027-01-03', TODAY).map(d => d.value), [20261205, 20261203, 20270103]);
  assert.deepEqual(pairs(run('completed Nov 4', [P.completed])), { 'p/completed': 20261104 });
  assert.deepEqual(pairs(run('Ends Jan 31, 2027, completed Nov 4', [P.completed, P.end])), { 'p/end-date': 20270131, 'p/completed': 20261104 });
  assert.deepEqual(run('Nov 4', [P.completed, P.end]), []);
});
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
test('a yes-or-no cue hears "not" before it and "off" after it', () => {
  assert.equal(cue('on auto-pay', P.autopay).value, true);
  assert.equal(cue('not on autopay anymore', P.autopay).value, false);
  assert.equal(cue('autopay is off', P.autopay).value, false);
  assert.equal(cue('paid by hand', P.autopay), null);
});
test('a choice named twice is left for the person', () => {
  assert.deepEqual(run('monthly or yearly?', [P.freq]), []);
});
test('an identifier needs its label and a digit', () => {
  assert.equal(identifier('Order no. 113-55', P.order).value, '113-55');
  assert.equal(identifier('in order to pay', P.order), null);
  assert.equal(identifier('ID: ABCDEF', P.id), null);
});
test('an email address goes only to a property ranged to take one', () => {
  assert.deepEqual(pairs(run('login is me.x@mail.com', [P.email])), { 'p/account-email': 'me.x@mail.com' });
});
test('history fills only what the words leave empty, and says so', () => {
  const last = new Map([['p/dollar-amount', { value: 89.99, label: '89.99' }], ['p/auto-pay', { value: true, label: 'yes' }]]);
  const got = run('Paid Comcast $91', [P.billed, P.amount, P.autopay], { last });
  assert.deepEqual(pairs(got), { 'p/billed-by': 100, 'p/dollar-amount': 91, 'p/auto-pay': true });
  assert.equal(got.find(v => v.ident === 'p/auto-pay').level, 'last');
});
test('found on the messy test graph: bare cents after paying, 12/1, the journal day, two amounts, a one-word name, history held back', () => {
  assert.deepEqual(money('refund of 12.99').map(m => m.value), [12.99]);
  assert.deepEqual(money('room 12.50'), []);
  assert.deepEqual(dates('done 12/1', TODAY).map(d => d.value), [20261201]);
  assert.deepEqual(pairs(run('paid today', [P.completed], { day: 20261201 })), { 'p/completed': 20261201 });
  assert.deepEqual(run('$60 + $5 late fee', [P.amount]), []);
  const water = [{ id: 7, name: 'Water', tags: [1] }];
  assert.deepEqual(extract({ text: 'the water company', props: [P.billed], names: water, tagIndex: INDEX }), []);
  assert.equal(extract({ text: 'Water bill', props: [P.billed], names: water, tagIndex: INDEX }).length, 1);
  const last = new Map([['p/frequency-paid', { value: 901, label: 'Yearly' }], ['p/dollar-amount', { value: 1, label: '1' }]]);
  assert.deepEqual(run('yearly or monthly?', [P.freq, P.amount], { last }), []);
});
test('a name typed with one slip is offered, said as spelled differently; never a short name, never one a slip from two', () => {
  const got = run('Brigth Utilities $90', [P.billed], { names: [{ id: 1, name: 'Bright Utilities', tags: [1] }] });
  assert.deepEqual(got.map(v => [v.value, v.spelled]), [[1, 'Brigth Utilities']]);
  assert.deepEqual(run('Chafe', [P.billed], { names: [{ id: 2, name: 'Chase', tags: [1] }] }), []);
  assert.deepEqual(run('Northwand', [P.billed], { names: [{ id: 3, name: 'Northwind', tags: [1] }, { id: 4, name: 'Northward', tags: [1] }] }), []);
  assert.deepEqual(run('Comcast', [P.billed], { names: [{ id: 5, name: 'Comcast', tags: [1] }] }).map(v => v.spelled), [undefined]);
});
test('what is read plainly is filled as the bullet is left; a slip, history and an amount without $ wait', () => {
  const names = [{ id: 1, name: 'Bright Utilities', tags: [1] }];
  const auto = got => Object.fromEntries(got.map(v => [v.ident, v.auto]));
  assert.deepEqual(auto(run('Paid Bright Utilities $90 completed Dec 1', [P.billed, P.amount, P.completed], { names })), { 'p/billed-by': true, 'p/dollar-amount': true, 'p/completed': true });
  assert.deepEqual(auto(run('Brigth Utilities paid 90.00', [P.billed, P.amount], { names })), { 'p/billed-by': false, 'p/dollar-amount': false });
  assert.deepEqual(auto(run('paid', [P.autopay], { last: new Map([['p/auto-pay', { value: true, label: 'yes' }]]) })), { 'p/auto-pay': false });
});
test('one stretch of words gives one value', () => {
  assert.deepEqual(pairs(run('order 113-20 completed Dec 1', [P.order, P.completed, P.amount])), { 'p/order-number': '113-20', 'p/completed': 20261201 });
  assert.deepEqual(pairs(run('conf $40', [P.id, P.amount])), { 'p/dollar-amount': 40 });
});
