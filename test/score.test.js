// node --test test/     How sure Auto-fill is, learned (core/score.js), and the rules proposing (core/extract.js, facts.propose). Made-up values.
const test = require('node:test'), assert = require('node:assert/strict');
const S = require('../core/score.js');
const { extract } = require('../core/extract.js');
const T = require('../core/filltest.js');

const INDEX = new Map([[1, { id: 1, parents: [] }], [3, { id: 3, parents: [] }]]);
const P = {
  billed: { ident: 'p/billed-by', title: 'Billed by', type: 'node', range: [1] },
  source: { ident: 'p/payment-source', title: 'Payment Source', type: 'node', range: [3] },
  amount: { ident: 'p/dollar-amount', title: 'Dollar Amount', type: 'number' },
  refund: { ident: 'p/refund', title: 'Refund', type: 'number' },
  done: { ident: 'p/completed', title: 'Completed', type: 'date' },
  autopay: { ident: 'p/auto-pay', title: 'Auto-pay', type: 'checkbox' },
};
const NAMES = [{ id: 100, name: 'Comcast', tags: [1] }, { id: 101, name: 'Chase Checking', tags: [3] }, { id: 102, name: 'Chase', tags: [1] }];
const facts = (text, props) => ({ text, props, names: NAMES, tagIndex: INDEX, choices: new Map(), today: 20261202, rulesOnly: true });
const both = (text, props) => { const today = extract(facts(text, props)), proposed = extract({ ...facts(text, props), propose: true }); return { today, proposed, cands: S.candidates(proposed, today, props, new Map()) }; };
// weights that trust only "the rule that answered first would have taken it": the scorer then gives what the rules give today
const FIRST = { w: S.NAMES.map(name => name === 'bias' ? -3 : name === 'first' ? 6 : 0), offer: .5, write: null };
const pairs = got => got.map(v => `${v.ident}=${v.value}${v.auto ? '!' : ''}`).sort();

test('proposing: every rule answers, and nothing the rules give today is lost', () => {
  for (const [text, props] of [['Paid Comcast $89.99 on autopay from Chase Checking', [P.billed, P.source, P.amount, P.autopay]], ['refund of $12 from Comcast, done 3 Dec', [P.billed, P.amount, P.refund, P.done]], ['$60 + $5', [P.amount, P.refund]]]) {
    const { today, proposed } = both(text, props);
    for (const v of today) assert.ok(proposed.some(p => p.ident === v.ident && p.value === v.value), `${v.ident} is proposed too`);
    assert.ok(proposed.every(p => p.f && typeof p.f.times === 'number'), 'each proposal says what its rule knew');
  }
  // two numbers, two number properties: both properties are proposed each number, where today the first rule takes one
  const { proposed } = both('refund of $12 from Comcast', [P.amount, P.refund]);
  assert.ok(proposed.filter(p => p.value === 12).length >= 1);
});
test('proposals of one value by two rules are one candidate, with both rules on it', () => {
  const cands = S.candidates([{ ident: 'a', value: 1, how: 'name', at: 0, end: 3, f: { times: 0 } }, { ident: 'a', value: 1, how: 'habit', f: { times: 4, sure: true } }, { ident: 'a', value: 2, how: 'meaning', f: { score: .4 } }], [{ ident: 'a', value: 1, how: 'name', auto: true }], [{ ident: 'a', type: 'node' }], new Map());
  assert.equal(cands.length, 2);
  const one = cands.find(c => c.value === 1);
  assert.deepEqual([...one.hows].sort(), ['habit', 'name']);
  assert.equal(one.f.times, 4); assert.equal(one.f.sure, true); assert.equal(one.first, true); assert.equal(one.oldAuto, true); assert.equal(one.rivals, 1);
  assert.equal(S.features(one).length, S.NAMES.length);
});
test('weights that trust the first rule give what the rules give today', () => {
  for (const [text, props] of [['Paid Comcast $89.99 on autopay from Chase Checking', [P.billed, P.source, P.amount, P.autopay]], ['refund of $12 from Comcast, done 3 Dec', [P.billed, P.amount, P.refund, P.done]], ['from Chase Checking', [P.billed, P.source]]]) {
    const { today, cands } = both(text, props);
    assert.deepEqual(pairs(S.choose(FIRST, cands, props)), pairs(today), text);
  }
});
test('choosing: the likeliest first, one value a property, one property a stretch of the words, nothing under the offer line', () => {
  const model = { w: S.NAMES.map(name => name === 'bias' ? -2 : name === 'by name' ? 3 : name === 'by habit' ? 1 : name === 'by meaning' ? 5 : 0), offer: .6, write: .9 };
  const cands = S.candidates([
    { ident: 'a', value: 1, how: 'name', at: 0, end: 5, f: {} },          // p = sigmoid(1) .73: offered
    { ident: 'a', value: 2, how: 'habit', f: {} },                        // .27: under the line
    { ident: 'b', value: 1, how: 'name', at: 2, end: 6, f: {} },          // overlaps the first stretch: left
    { ident: 'c', value: 7, how: 'meaning', at: 10, end: 12, f: {} },     // .95: over the write line, but meaning is never written unasked
  ], [], [{ ident: 'a', type: 'node' }, { ident: 'b', type: 'node' }, { ident: 'c', type: 'node' }], new Map());
  const got = S.choose(model, cands, []);
  assert.deepEqual(got.map(v => [v.ident, v.value, v.auto]), [['c', 7, false], ['a', 1, false]]);
  assert.ok(!('f' in got[0]) && !('hows' in got[0]));
});
test('fitting: weights that tell right from wrong, and lines drawn where 98 and 70 in 100 were right', () => {
  const rows = [];
  for (let i = 0; i < 200; i++) { const good = i % 2 === 0, c = { how: good ? 'name' : 'last', hows: new Set([good ? 'name' : 'last']), kind: 'page', f: {} }; rows.push({ x: S.features(c), y: good ? (i % 50 === 0 ? 0 : 1) : (i % 10 === 1 ? 1 : 0) }); }
  const w = S.fit(rows);
  const p = how => S.chance({ w }, { hows: new Set([how]), kind: 'page', f: {} });
  assert.ok(p('name') > .85 && p('last') < .3, `${p('name')} ${p('last')}`);
  const scored = [...Array(30)].map(() => ({ p: .99, y: 1 })).concat([...Array(30)].map((_, i) => ({ p: .8, y: i % 4 ? 1 : 0 })), [...Array(30)].map(() => ({ p: .3, y: 0 })));
  const drawn = S.lines(scored);
  assert.equal(drawn.write, .99); assert.equal(drawn.offer, .8);
  assert.equal(S.lines(scored.slice(0, 5)).write, null, 'too few to tell');
});
test('learning: each half judged by what the other half taught, and the model holds numbers only', () => {
  const bullets = [];
  for (let i = 0; i < 40; i++) {
    const cands = S.candidates([{ ident: 'a', value: 1, how: 'name', at: 0, end: 3, f: {} }, { ident: 'a', value: 2, how: 'last', f: {} }], [{ ident: 'a', value: 1, how: 'name', auto: true }], [{ ident: 'a', type: 'node' }], new Map());
    bullets.push({ cands, labels: cands.map(c => c.value === 1 ? 1 : 0) });
  }
  const { model, held, scored } = S.learn(bullets);
  assert.equal(held.length, 40); assert.equal(scored.length, 80); assert.equal(model.rows, 80);
  assert.deepEqual(Object.keys(model).sort(), ['names', 'offer', 'rows', 'v', 'w', 'write']);
  assert.ok(model.w.every(Number.isFinite));
  assert.deepEqual(S.choose(model, bullets[0].cands, []).map(v => v.value), [1]);
  const bands = S.bands(scored);
  assert.equal(bands.reduce((n, b) => n + b.n, 0), 80);
});
test('a proposal held against what the person put there: right, wrong, or not to be told', () => {
  const b = { props: [{ ident: 'a', type: 'node' }, { ident: 'b', type: 'number' }, { ident: 'c', type: 'url' }], choices: new Map(), truth: new Map([['a', [{ value: 5 }]]]), skip: new Set() };
  assert.equal(T.labelOf(b, { ident: 'a', value: 5 }), 1);
  assert.equal(T.labelOf(b, { ident: 'a', value: 6 }), 0);
  assert.equal(T.labelOf(b, { ident: 'b', value: 5 }), 0, 'their value, put under another property');
  assert.equal(T.labelOf(b, { ident: 'b', value: 9 }), null, 'a property they left empty');
  assert.equal(T.labelOf(b, { ident: 'c', value: 'x' }), null, 'a type Auto-fill never fills');
  assert.equal(T.labelOf({ ...b, skip: new Set(['a']) }, { ident: 'a', value: 5 }), null, 'one the plugin wrote itself');
});
