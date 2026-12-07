// node --test test/     The writing model's side that needs no model (core/writer.js; the owner, 7 December 2026: "build 4").
const test = require('node:test'), assert = require('node:assert/strict');
const W = require('../core/writer.js');
const props = [{ ident: 'a', title: 'Amount', kind: 'number' }, { ident: 'd', title: 'Paid', kind: 'date' }, { ident: 's', title: 'Source', kind: 'page', options: [{ value: 1, label: 'Everyday Checking' }, { value: 2, label: 'Rainy Day Savings' }] }, { ident: 'n', title: 'Note', kind: 'words' }];
test('what the model says is offered only where the bullet’s words bear it out', () => {
  const facts = { text: 'Paid half the water bill from checking yesterday, $71', today: 20261207, props };
  assert.deepEqual(W.read({ Amount: '71', Paid: '2026-12-06', Source: 'Everyday Checking', Note: 'half the water bill' }, facts).map(v => [v.ident, v.value]), [['a', 71], ['d', 20261206], ['s', 1], ['n', 'half the water bill']]);
  assert.deepEqual(W.read({ Amount: '2026', Paid: '2026-12-07', Source: 'Rainy Day Savings', Note: 'groceries' }, facts), [], 'a number, a day, a page and words the bullet does not hold: nothing');
});
test('the question leads the model, and its answer is read back', () => {
  const asked = W.ask({ text: 'x', today: 20261207, props });
  assert.ok(asked.includes('Today is 2026-12-07') && asked.endsWith('{\n'));
  assert.deepEqual(W.keys(props).map(k => k.quoted), [false, true, true, true]);
  assert.deepEqual(W.answer(' "Amount": 71 } trailing'), { Amount: 71 });
});
test('its words are cut as a byte-level BPE, and read back whole', () => {
  const vocab = ['a', 'b', 'Ġ', 'ab', 'Ġab', 'c', 'Ã', '©'], c = W.cutter({ vocab, merges: [['a', 'b'], ['Ġ', 'ab']], added: [['<|im_end|>', 8]] });
  assert.deepEqual(W.encode('ab ab<|im_end|>', c), [3, 4, 8]);
  assert.equal(W.decode([3, 4, 8], c), 'ab ab<|im_end|>');
  assert.equal(W.decode(W.encode('é', c), c), 'é');
});
