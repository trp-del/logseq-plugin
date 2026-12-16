// node --test test/     Telling an untagged bullet's tag from the person's tagged bullets (core/tagweights.js; the owner, 16 December 2026).
// Made-up words only.
const test = require('node:test'), assert = require('node:assert');
const TW = require('../core/tagweights.js');

// Three made-up tags, each with its own words, and the words every tag shares.
const pick = (list, i) => list[i % list.length];
const SHARED = ['today', 'later', 'again', 'with Sam', 'before lunch', 'after work'];
const OWN = {
  1: ['zorbic', 'flanner', 'quossel', 'mirtlow'],
  2: ['vantly', 'brisket', 'pomble', 'yarrish'],
  3: ['glent', 'oxwold', 'trummet', 'sapling'],
};
function notes(each) {
  const out = [];
  for (const tag of [1, 2, 3]) for (let i = 0; i < each; i++) out.push({ text: `${pick(OWN[tag], i)} ${pick(OWN[tag], i + 1)} ${pick(SHARED, i + tag)}`, tags: [tag] });
  return out;
}

test('a bullet is told the tag whose bullets share its words, sure enough to say alone, with the words that told it', async () => {
  const m = await TW.build(notes(12));
  assert.ok(m, 'learned');
  assert.deepStrictEqual(m.tags.slice().sort(), [1, 2, 3]);
  assert.ok(Number.isFinite(m.line), `a line was drawn (${m.line})`);
  const told = TW.tell(m, 'the pomble and the yarrish again');
  assert.strictEqual(told.tag, 2);
  assert.ok(told.sureEnough, `sure ${told.sure} reaches ${m.line}`);
  assert.ok(told.words.includes('pomble') || told.words.includes('yarrish'), told.words.join());
  assert.ok(!told.words.includes('the') && !told.words.includes('and'), 'small joining words are never shown');
  assert.ok(!told.words.includes('again'), 'a word every tag has does not point to one');
});

test('words never seen tell nothing; words every tag shares are not sure enough', async () => {
  const m = await TW.build(notes(12));
  assert.strictEqual(TW.tell(m, 'xx'), null);
  const shared = TW.tell(m, 'later with Sam');
  assert.ok(!shared || !shared.sureEnough, 'shared words alone are not enough');
});

test('a tag with fewer than five bullets is not learned, nor are its bullets; fewer than two tags learn nothing', async () => {
  const few = [...notes(6), { text: 'plinth carrow', tags: [4] }, { text: 'plinth dossel', tags: [4] }];
  const m = await TW.build(few);
  assert.ok(TW.knows(m, 1) && !TW.knows(m, 4));
  assert.strictEqual(await TW.build(notes(6).filter(n => n.tags[0] === 1)), null);
  assert.strictEqual(await TW.build([]), null);
});

test('a bullet of two tags is learned under the one with more bullets, and either counts as right', async () => {
  const m = await TW.build([...notes(8), { text: 'zorbic vantly', tags: [2, 1] }]);
  assert.ok(m && m.notes === 25);
});

test('the line: the least sureness at which 9 in 10 of what is as sure are right, never splitting answers as sure as each other', () => {
  const told = [...Array(20).keys()].map(i => ({ sure: 1 - i / 40, right: i !== 3 && i < 15 }));
  const at = TW.line(told);
  const above = told.filter(x => x.sure >= at);
  assert.ok(above.filter(x => x.right).length / above.length >= .9 && above.length >= 10);
  assert.strictEqual(TW.line(told.map(x => ({ ...x, sure: .5 }))), Infinity, 'all as sure: all said or none, and all are not 9 in 10');
  assert.strictEqual(TW.line(told.slice(0, 5)), Infinity, 'fewer than ten answers draw no line');
});

test('learning gives the screen back between pieces of work', async () => {
  let paused = 0;
  const many = []; for (let k = 0; k < 4; k++) many.push(...notes(60));
  const m = await TW.build(many, { pause: () => { paused++; return Promise.resolve(); } });
  assert.ok(m && paused > 0, `paused ${paused} times`);
});
