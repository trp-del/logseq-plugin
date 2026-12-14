// node --test test/     The writing models' bench: its made-up bullets and how a model's answer is counted (core/benchset.js;
// the owner, 14 December 2026: "yes add the command").
const test = require('node:test'), assert = require('node:assert/strict');
global.window = global.window || {};
require('../core/benchset.js');
const S = window.PluginDoor.benchSet;
test('the 56 made-up bullets hold 99 choices, each right answer one of its values or empty', () => {
  assert.equal(S.BULLETS.length, 56);
  let choices = 0;
  for (const b of S.BULLETS) for (const p of b.props) if (p.values.length > 1) { choices++; assert.ok(b.truth[p.title] === '' || p.values.includes(b.truth[p.title]), `${b.text} | ${p.title}`); }
  assert.equal(choices, 99);
});
test('an answer is counted right only where it is the right value, and only where there was a choice', () => {
  const b = S.BULLETS[0];   // Paid $120 for 2 concert tickets, bought them yesterday
  assert.deepEqual(S.judge(b, { Amount: '120', Tickets: '2', Bought: 'anything' }), { right: 2, choices: 2, wrong: [] });
  const half = S.judge(b, { Amount: '2', Tickets: '2' });
  assert.equal(half.right, 1); assert.equal(half.wrong.length, 1);
  assert.equal(S.judge(b, null).right, 0, 'no answer is no right choice');
});
test('the middle time and the time nine in ten stay under', () => {
  assert.equal(S.median([5, 1, 3, 2, 4]), 3);
  assert.equal(S.p90([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), 9);
  assert.equal(S.median([]), 0);
});
