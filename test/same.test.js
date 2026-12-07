// node --test test/     Values that may be the same thing under two names (core/same.js; the owner, 7 December 2026: "build 3").
const test = require('node:test'), assert = require('node:assert/strict');
const S = require('../core/same.js');
const v = (id, title, ...holders) => ({ id, title, holders: new Set(holders) });
test('the same name written another way, one letter off, or shortened, is found; the kept one is the one more bullets hold', () => {
  const got = S.pairs([v(1, 'American Express', 10, 11, 12), v(2, 'Amex', 13), v(3, 'Northwind Bank', 14), v(4, 'Northwnd bank', 15), v(5, 'Everyday Checking', 16), v(6, 'everyday-checking account', 17, 18)]);
  const said = got.map(p => `${p.go.title} > ${p.keep.title} (${p.why})`).sort();
  assert.deepEqual(said, ['Amex > American Express (shortened)', 'Everyday Checking > everyday-checking account (spelled)', 'Northwnd bank > Northwind Bank (spelled)'].sort());
});
test('different names are left alone, and so are two a bullet holds together', () => {
  assert.deepEqual(S.pairs([v(1, 'Everyday Checking', 1), v(2, 'Rainy Day Savings', 2), v(3, 'Sam', 3), v(4, 'Pam', 4)]), [], 'three letters is too short to call a slip');
  assert.deepEqual(S.pairs([v(1, 'Northwind Bank', 1), v(2, 'Northwnd Bank', 1)]), [], 'held together');
});
test('by meaning, where the model says the names mean nearly the same', () => {
  const vecs = { 1: [1, 0], 2: [0.99, 0.1], 3: [0, 1] }, cosine = (a, b) => (a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b);
  const got = S.pairs([v(1, 'Power company', 1), v(2, 'Electric utility', 2), v(3, 'Grocer', 3)], { vec: id => vecs[id], cosine });
  assert.deepEqual(got.map(p => p.why), ['meaning']);
});
