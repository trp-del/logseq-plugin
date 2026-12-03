// node --test test/     Search's ranking (core/search.js score, ranked), on the owner's "tadi" of 2 December 2026, made-up nodes.
const test = require('node:test'), assert = require('node:assert/strict');
const { score, ranked, LIKELY } = require('../core/search.js');
const page = (uuid, words, more) => ({ uuid, words, isPage: true, ...more }), line = (uuid, words, more) => ({ uuid, words, isPage: false, ...more });
test('tadi: the exact name first, the line with it next, loose answers under the line of the likely', () => {
  const got = ranked([page('a', 'Siddharth Padia'), page('b', 'Heinz-Josef Lenz'), line('c', 'Ravikanth R Tadi agreed with the nutritionist'), page('d', 'Ravikanth R Tadi'), page('e', 'Gemcitabine')], 'tadi');
  assert.deepEqual(got.map(n => n.uuid), ['d', 'c', 'a', 'b', 'e']);
  assert.deepEqual(got.map(n => n.score >= LIKELY), [true, true, false, false, false]);
});
test('a page: exact, starts with, whole word, beginning of a word', () => {
  assert.equal(score(page('x', 'Bright Utilities'), 'bright utilities').score, 100);
  assert.equal(score(page('x', 'Bright Utilities'), 'bright').score, 90);
  assert.equal(score(page('x', 'Bright Utilities'), 'utilities').score, 80);
  assert.equal(score(page('x', 'Bright Utilities'), 'util').score, 55);
});
test('a value answers what the words lack, and says which', () => {
  const got = score(line('x', 'Consultation on Oct 13', { values: ['Ravikanth R Tadi'] }), 'tadi');
  assert.deepEqual([got.score, got.where, got.value], [70, 'value', 'Ravikanth R Tadi']);
  assert.deepEqual(ranked([line('x', 'Consultation', { values: ['Ravikanth R Tadi'] })], 'tadi')[0].why, ['Ravikanth R Tadi']);
});
test('one slip in a long word is likely enough; in a short one it is not', () => {
  assert.equal(score(page('x', 'Gemcitabine'), 'gemcitabin').score, 90);   // the name starts with it
  assert.equal(score(page('x', 'Gemcitabine'), 'gemcitbine').score, 30);
  assert.equal(score(page('x', 'Padia'), 'tadi').score, 10);
});
test('pages before lines at the same score, each node once', () => {
  assert.deepEqual(ranked([line('l', 'water'), page('p', 'Water bill'), page('p', 'Water bill')], 'water').map(n => n.uuid), ['p', 'l']);
});
test('a value with marks in it is found by part of it, as written', () => {
  assert.deepEqual([score(page('x', 'Home Insurance', { values: ['EV-301-778'] }), 'EV-301').score, score(page('x', 'Home Insurance', { values: ['EV-301-778'] }), 'ev-30').score], [70, 45]);
});
