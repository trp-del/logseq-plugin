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
  const asked2 = W.ask({ text: 'x', today: 20261207, props: [{ title: 'Paid', kind: 'date', values: ['2026-12-06'] }] });
  assert.ok(asked2.includes('"Paid":{"type":"string","enum":["2026-12-06",""],"description":"a day, YYYY-MM-DD"}'), 'a tool whose arguments are held to the values the words name');
  assert.ok(asked2.endsWith('<|tool_call_start|>[{"name": "fill_properties", "arguments": {\n'), 'the answer is the call');
  assert.equal(asked2.slice(0, W.opening(asked2)), '<|im_start|>system\nOutput function calls as JSON.\n', 'the same for every bullet, up to the tool');
  assert.deepEqual(W.keys([{ title: 'Amount', kind: 'number', values: ['71'] }]), [{ title: 'Amount', quoted: true, values: ['71'] }]);
  assert.deepEqual(W.answer(' "Amount": 71 } trailing'), { Amount: 71 });
});
test('its words are cut as a byte-level BPE, and read back whole', () => {
  const vocab = ['a', 'b', 'Ġ', 'ab', 'Ġab', 'c', 'Ã', '©'], c = W.cutter({ vocab, merges: [['a', 'b'], ['Ġ', 'ab']], added: [['<|im_end|>', 8]] });
  assert.deepEqual(W.encode('ab ab<|im_end|>', c), [3, 4, 8]);
  assert.equal(W.decode([3, 4, 8], c), 'ab ab<|im_end|>');
  assert.equal(W.decode(W.encode('é', c), c), 'é');
});
test('the model is asked only what it could be given and still be offered (faster: the owner, 7 December 2026)', () => {
  const facts = { text: 'Paid half the water bill from checking yesterday, $71', today: 20261207, props };
  assert.deepEqual(W.candidates(facts).map(p => [p.title, p.values]), [['Amount', ['71']], ['Paid', ['2026-12-06']], ['Source', ['Everyday Checking']]]);
  assert.deepEqual(W.candidates({ ...facts, text: 'Groceries' }), [], 'nothing it could fill: it is not asked');
});
test('a number inside a day is no amount', () => {
  const facts = { text: 'Internet bill, paid Dec 3', today: 20261207, props };
  assert.deepEqual(W.candidates(facts).map(p => [p.title, p.values]), [['Paid', ['2026-12-03']]]);
  assert.deepEqual(W.read({ Amount: '3' }, facts), []);
});
test('MiniCPM5 2B is asked the same, its words cut as it learned them: a number three digits at a time (the owner, 13 December 2026)', () => {
  const facts = { text: 'x', today: 20261207, props: [{ title: 'Paid', kind: 'date', values: ['2026-12-06'] }] };
  assert.equal(W.ask(facts, 'cpm'), '<s>' + W.ask(facts), 'its start-of-text, then the same question');
  const vocab = ['1', '2', '3', '4', '12', '123', '34', '234'], merges = [['1', '2'], ['12', '3'], ['3', '4'], ['2', '3'], ['23', '4']];
  const q = W.cutter({ vocab, merges, added: [] }), c = W.cutter({ vocab, merges, added: [] }, 'cpm');
  assert.deepEqual(W.encode('1234', q), [0, 1, 2, 3], 'Qwen: a digit at a time');
  assert.deepEqual(W.encode('1234', c), [5, 3], 'MiniCPM5: 123, then 4');
});
