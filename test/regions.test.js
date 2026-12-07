// node --test test/     The tag a bullet reads like by meaning (core/regions.js) and the better model's word cutting (core/embed.js bpe). Made-up vectors.
const test = require('node:test'), assert = require('node:assert/strict');
const R = require('../core/regions.js'), E = require('../core/embed.js');
const unit = v => { const n = Math.hypot(...v); return Float32Array.from(v, x => x / n); };
// Three kinds of note, each near its own direction, a little noise apiece (fixed, so the test is the same each run).
let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
const near = (base, spread) => unit(base.map(x => x + spread * rnd()));
const notes = (spread, per = 6) => [['bill', [1, 0, 0, 0]], ['call', [0, 1, 0, 0]], ['trip', [0, 0, 1, 0]]]
  .flatMap(([tag, base]) => Array.from({ length: per }, (_, i) => ({ id: `${tag}${i}`, tags: [tag], vec: near(base, spread) })));

test('a vector is nearest the tag whose notes it is like', () => {
  const regions = R.regions(notes(0.3));
  assert.equal(regions.count.size, 3); assert.equal(regions.count.get('bill'), 6);
  const [top, next] = R.nearest(unit([0.9, 0.2, 0, 0.1]), regions);
  assert.equal(top.tag, 'bill'); assert.ok(top.like > next.like);
});
test('a tag with fewer than three notes takes no part, also once the note left out is taken from it', () => {
  const regions = R.regions([...notes(0.3), { id: 'x1', tags: ['rare'], vec: unit([0, 0, 0, 1]) }, { id: 'x2', tags: ['rare'], vec: unit([0, 0, 0, 1]) }, { id: 'x3', tags: ['rare'], vec: unit([0, 0.1, 0, 1]) }]);
  assert.equal(R.nearest(unit([0, 0, 0, 1]), regions)[0].tag, 'rare');
  const leave = regions.notes.find(n => n.id === 'x3');
  assert.ok(!R.nearest(unit([0, 0, 0, 1]), regions, { leave }).some(one => one.tag === 'rare'), 'two left: not a tag to offer');
});
test('the note left out is not one of its tag’s nearest notes', () => {
  const regions = R.regions(notes(0.3)), self = regions.notes[0];
  const kept = R.nearest(self.vec, regions).find(one => one.tag === 'bill').like, left = R.nearest(self.vec, regions, { leave: self }).find(one => one.tag === 'bill').like;
  assert.ok(left < kept, 'less alike once it is not among its own notes');
});
test('the lead needed is learned from the notes: kinds far apart are offered, kinds that overlap are not', () => {
  const apart = R.calibrate(R.regions(notes(0.3)));
  assert.ok(apart && apart.offered >= 8 && apart.right / apart.offered >= 0.9);
  assert.equal(R.calibrate(R.regions(notes(40))), null, 'notes that say nothing of their kind: nothing is offered');
  assert.equal(R.calibrate(R.regions(notes(0.3, 2))), null, 'too few notes to learn from');
});
test('an offer needs its lead; a tag above or under the nearest is not the one it must lead', () => {
  const regions = R.regions([...notes(0.3), ...[0, 1, 2].map(i => ({ id: `e${i}`, tags: ['electric'], vec: near([1, 0, 0, 0], 0.3) }))]);
  const bar = { lead: 0.2 }, self = unit([1, 0.05, 0, 0]);
  assert.equal(R.pick(self, regions, bar), null, 'bill and electric are as near as each other');
  const related = (a, b) => [a, b].sort().join() === 'bill,electric';
  assert.ok(['bill', 'electric'].includes(R.pick(self, regions, bar, { related })?.tag), 'electric is under bill: the lead is over call and trip');
  assert.equal(R.pick(self, regions, null), null, 'no lead learned: nothing');
  assert.equal(R.pick(unit([0.5, 0.5, 0, 0]), R.regions(notes(0.3)), { lead: 0.2 }), null, 'halfway between two kinds: nothing');
});
test('a tag that holds notes of two different kinds is near each of them (the owner: one week on one subject, then another)', () => {
  const company = [...[0, 1, 2, 3].map(i => ({ id: `w${i}`, tags: ['company'], vec: near([0, 0, 0, 1], 0.2) })), ...[0, 1, 2, 3].map(i => ({ id: `h${i}`, tags: ['company'], vec: near([0.7, 0, 0.7, 0], 0.2) }))];
  const regions = R.regions([...notes(0.3), ...company]);
  assert.equal(R.nearest(unit([0, 0.05, 0, 1]), regions)[0].tag, 'company', 'near its first kind');
  assert.equal(R.nearest(unit([0.7, 0, 0.72, 0.05]), regions)[0].tag, 'company', 'and near its second, between bill and trip');
});
test('where two tags are too alike for one to be offered, the two are offered together, nine in ten holding the note’s own', () => {
  const twins = [...notes(0.3), ...Array.from({ length: 6 }, (_, i) => ({ id: `p${i}`, tags: ['payment'], vec: near([1, 0, 0, 0], 0.3) }))];
  const regions = R.regions(twins), bar = R.calibrate(regions);
  assert.ok(bar?.pair && bar.pair.right / bar.pair.offered >= 0.9, 'a lead for two is learned');
  const got = R.pick(unit([1, 0.02, 0.01, 0]), regions, bar);
  assert.deepEqual([got.tag, got.also?.tag].sort(), ['bill', 'payment']);
  const alone = R.pick(unit([0, 0, 1, 0.02]), regions, bar);
  assert.ok(alone.tag === 'trip' && !alone.also, 'a tag that stands alone is offered alone');
});
test('the better model’s words are cut by merging the pair learned first, unknown characters as their bytes', () => {
  const pieces = ['<pad>', '<eos>', '<bos>', '<unk>', 'a', 'b', 'c', '▁', 'ab', 'abc', '▁ab', '<0xC3>', '<0xA9>'];
  const json = { model: { vocab: Object.fromEntries(pieces.map((p, i) => [p, i])), merges: [['a', 'b'], ['ab', 'c'], ['▁', 'ab']] } };
  const cut = E.merger(E.compact(json));
  assert.deepEqual(E.bpe('abc ab', cut), [2, 9, 10, 1], '“abc”, then “▁ab”, between <bos> and <eos>');
  assert.deepEqual(E.bpe('é', cut), [2, 11, 12, 1]);
  assert.deepEqual(E.bpe('ab'.repeat(10), cut, 5), [2, 8, 8, 8, 1], 'at most five in all');
});
test('a value held as last time: offered where the bullets most like it held it, nothing where they left the property empty (the owner: "build 1")', () => {
  // bills: those like "bill" were paid by one card, those like "call" by another, those like "trip" left it empty
  const label = { bill: 'card A', call: 'card B', trip: '∅' };
  const regions = R.regions(notes(0.3).map(n => ({ ...n, tags: [label[n.tags[0]]] }))), bar = R.calibrate(regions, { quiet: '∅' });
  assert.ok(bar && Number.isFinite(bar.lead), 'a lead is learned from the values offered');
  assert.ok(bar.offered <= 12, 'a bullet whose nearest left it empty is no offer, right or wrong');
  assert.equal(R.pick(unit([1, 0.05, 0, 0]), regions, { lead: bar.lead })?.tag, 'card A');
  assert.equal(R.pick(unit([0, 0, 1, 0.05]), regions, { lead: bar.lead })?.tag, '∅', 'like the bullets that left it empty: nothing to offer');
});
