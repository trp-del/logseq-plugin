// node --test test/     The ways of telling a note's tag (tools/tagways.js; the owner, 16 December 2026).
const test = require('node:test'), assert = require('node:assert/strict');
const W = require('../tools/tagways.js');

// Made-up notes of three kinds, short, medium and long, with words of their own and words all share.
const KINDS = { Bill: ['paid', 'electric', 'invoice', 'due', 'water', 'phone', 'amount', 'autopay'], Gym: ['workout', 'squat', 'bench', 'miles', 'reps', 'sets', 'stretch', 'run'], Call: ['called', 'spoke', 'talked', 'voicemail', 'rang', 'chat', 'phone', 'about'] };
const COMMON = ['the', 'and', 'with', 'today', 'it', 'then', 'again'];
function made(seed = 3) {
  let s = seed; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647, notes = [];
  for (const [tag, own] of Object.entries(KINDS)) for (let i = 0; i < 45; i++) {
    const n = [4, 20, 60][i % 3];
    notes.push({ tag, text: Array.from({ length: n }, () => rand() < .6 ? own[Math.floor(rand() * own.length)] : COMMON[Math.floor(rand() * COMMON.length)]).join(' '), links: i % 2 ? ['page-' + tag] : [] });
  }
  return notes;
}
const tags = Object.keys(KINDS).map(key => ({ key, title: key }));

test('a note is short up to 8 words, medium up to 40, long past that', () => {
  assert.deepEqual(['one two three', 'w '.repeat(9), 'w '.repeat(41)].map(W.band), ['short', 'medium', 'long']);
});

test('every way, and all together, tells the made-up kinds apart far better than the commonest tag', async () => {
  const notes = made(), results = await W.bench(notes, { tags });
  const counts = W.tally(results, [...W.WAYS.map(w => w.key), W.ALL_TOGETHER.key]);
  for (const key of ['counts', 'similar', 'pieces', 'shared', 'telling', 'together', 'learned', W.ALL_TOGETHER.key]) assert.ok(counts[key].all.right >= .9 * notes.length, `${key}: ${counts[key].all.right} of ${notes.length}`);
  assert.ok(counts.commonest.all.right <= notes.length / 3 + 1);
  // Links and place speaks only where a note links a page, and every page here is one tag's: every one it says is right.
  const linked = notes.filter(n => n.links.length).length;
  assert.equal(counts.place.all.quietAlways, notes.length - linked);
  assert.equal(counts.place.all.right, linked);
  for (const b of W.BANDS) assert.equal(counts.counts[b].notes, notes.length / 3);
});

test('the same notes give the same counts each time', async () => {
  const a = W.tally(await W.bench(made(), { tags, stack: false }), ['counts', 'shared', 'together']), b = W.tally(await W.bench(made(), { tags, stack: false }), ['counts', 'shared', 'together']);
  assert.deepEqual(a, b);
});

test('a note with two tags is right where either is guessed; a tag above the right one is counted as near', () => {
  const results = [{ tag: 0, truth: [0, 2], band: 'short', by: { x: { top: 2, second: 1, conf: 1 } } }, { tag: 1, truth: [1], band: 'short', by: { x: { top: 3, second: 0, conf: 1 } } }];
  const t = W.tally(results, ['x'], { near: (a, b) => a === 3 && b === 1 });
  assert.equal(t.x.all.right, 1); assert.equal(t.x.all.near, 1);
});

test('the 9-in-10 line never splits notes that are as sure as each other', () => {
  // twenty notes all equally sure, half of them right: no line can be drawn, so nothing is said
  const results = Array.from({ length: 20 }, (_, i) => ({ tag: 0, band: 'short', by: { x: { top: i % 2, second: -1, conf: .5 } } }));
  const t = W.tally(results, ['x']);
  assert.equal(t.x.all.sureRight + t.x.all.sureWrong, 0);
});

test('the report holds counts and the ways’ names, never a tag’s name or a word of a note', async () => {
  const notes = made(), results = await W.bench(notes, { tags: tags.map(t => ({ ...t, title: 'Secretname' + t.key })), stack: false });
  const text = W.report(W.tally(results, W.WAYS.map(w => w.key)), { tags: 3 });
  assert.ok(text.includes('Word counts') && text.includes('Short notes'));
  for (const word of ['Bill', 'Gym', 'Call', 'Secretname', 'electric', 'squat', 'voicemail']) assert.ok(!text.includes(word), word);
});

test('it waits for the pause between pieces of work, so Logseq can draw', async () => {
  let paused = 0;
  await W.bench(made().slice(0, 60), { tags, stack: false, pause: async () => { paused++; } });
  assert.ok(paused >= 5 * W.WAYS.length);
});
