// node --test test/     The Nemotron test's counting (core/tagtrial.js; the owner, 19 December 2026). Made-up words only.
const test = require('node:test'), assert = require('node:assert');
const T = require('../core/tagtrial.js');

const lessons = [
  ...Array.from({ length: 6 }, (_, i) => ({ text: `called the zorbic office ${i}`, tags: [1] })),
  ...Array.from({ length: 5 }, (_, i) => ({ text: `paid vantly ${i}0`, tags: [2, 9] })),
  ...Array.from({ length: 3 }, (_, i) => ({ text: `glent ${i}`, tags: [3] })),
  { text: '   ', tags: [1] },
];

test('tags of two bullets or more are tried, the small ones marked; a bullet goes under its tag with the most bullets, any of them counting', () => {
  const { notes, tags } = T.prepare(lessons);
  assert.deepStrictEqual(tags, [1, 2, 3]);
  assert.strictEqual(notes.length, 14, 'only the empty bullet is left out');
  const paid = notes.find(n => n.text.startsWith('paid'));
  assert.strictEqual(paid.tag, 2); assert.ok(paid.truth.has(2)); assert.strictEqual(paid.small, false);
  assert.strictEqual(notes.find(n => n.text.startsWith('glent')).small, true, 'a tag of three is one today\'s way never offers');
  assert.deepStrictEqual(T.prepare(lessons, { least: 5 }).tags, [1, 2], 'with five at least, the tag of three is left out');
  assert.deepStrictEqual(T.prepare(lessons.slice(0, 6)).tags, [], 'one tag alone is no test');
  assert.strictEqual(T.prepare(lessons, { most: 4 }).notes.length, 4, 'the newest few at most');
});

test('folds deal each tag round them, so every fold holds some of each', () => {
  const { notes } = T.prepare(lessons), fold = T.folds(notes, 5);
  for (let f = 0; f < 5; f++) assert.ok(fold.some((x, i) => x === f && notes[i].tag === 1), `fold ${f} has tag 1`);
  assert.deepStrictEqual(T.folds(notes, 5), fold, 'the same each time');
});

test('the question names every tag with its examples, and the answer is held to the tags or None', () => {
  const { notes, tags } = T.prepare(lessons), shown = T.examples(notes, tags, 3);
  assert.strictEqual(shown.get(1).length, 3);
  const q = T.question(['Call', 'Bill payment'], [shown.get(1), shown.get(2)], 'rang the dentist');
  assert.match(q, /- Call: called the zorbic office 0; called the zorbic office 1; called the zorbic office 2/);
  assert.match(q, /Note: rang the dentist/);
  assert.strictEqual(q, T.head(['Call', 'Bill payment'], [shown.get(1), shown.get(2)]) + T.tail('rang the dentist'), 'the part read once, then the bullet\'s own');
  assert.ok(!T.head(['Call'], [shown.get(1)]).includes('dentist'));
  const said = T.choices(['Call', 'Bill payment']);
  assert.deepStrictEqual(said, ['{"tag": "Call"}', '{"tag": "Bill payment"}', '{"tag": "None"}']);
  assert.strictEqual(T.reply('{"tag": "Bill payment"}', ['Call', 'Bill payment']), 1);
  assert.strictEqual(T.reply('{"tag": "None"}', ['Call', 'Bill payment']), -1);
  assert.strictEqual(T.reply('nonsense', ['Call', 'Bill payment']), -1);
  assert.ok(T.short('word '.repeat(80)).length <= 141, 'a long bullet is cut');
});

test('the counts go by length, by the size of the tag and by how sure, side by side, and the report holds no words or names', () => {
  const c = T.tally([
    { words: 3, today: 'right', model: 'right', sure: .97, ms: 800 },
    { words: 5, today: 'none', model: 'right', sure: .85, small: true, ms: 900 },
    { words: 20, today: 'none', model: 'wrong', sure: .6, ms: 1000 },
    { words: 50, today: 'wrong', model: 'none', sure: .99, ms: 1100 },
  ]);
  assert.deepStrictEqual(c.all.today, { right: 1, wrong: 1, none: 2 });
  assert.deepStrictEqual(c.all.model, { right: 2, wrong: 1, none: 1 });
  assert.strictEqual(c.short.notes, 2); assert.strictEqual(c.medium.notes, 1); assert.strictEqual(c.long.notes, 1);
  assert.strictEqual(c.small.notes, 1); assert.strictEqual(c.big.notes, 3);
  assert.deepStrictEqual(c.cross, { bothRight: 1, onlyModel: 1, onlyToday: 0, modelWhereTodayNone: 1, modelWrongWhereTodayNone: 1 });
  const at = least => c.sure.find(b => b.least === least);
  assert.deepStrictEqual(at(0), { least: 0, right: 2, wrong: 1, none: 1, rightWhereTodayNone: 1, wrongWhereTodayNone: 1 });
  assert.deepStrictEqual(at(.8), { least: .8, right: 2, wrong: 0, none: 2, rightWhereTodayNone: 1, wrongWhereTodayNone: 0 }, 'the unsure wrong one is held back');
  assert.deepStrictEqual(at(.95), { least: .95, right: 1, wrong: 0, none: 3, rightWhereTodayNone: 0, wrongWhereTodayNone: 0 });
  const text = T.report(c, { version: '0.0.0', when: '2026-12-19', read: 10, tags: 2 });
  assert.match(text, /\| All \| 4 \| 1 \| 1 \| 2 \| 2 \| 1 \| 1 \|/);
  assert.match(text, /\| Tags of 2 to 4 bullets \| 1 \|/);
  assert.match(text, /\| 80 in 100 \| 2 \| 0 \| 2 \| 1 \| 0 \|/);
  assert.match(text, /0\.95 s a bullet/);
  assert.doesNotMatch(text, /zorbic|Call/);
});
