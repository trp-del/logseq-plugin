// node --test test/     Three ideas for filling, replayed in the order written (tools/replay.js), on made-up notes.
const test = require('node:test'), assert = require('node:assert/strict');
const R = require('../tools/replay.js');
const KIND = { zpayee: 'node', zamount: 'number', zday: 'date' }, GIVEN = Object.keys(KIND), none = () => Object.fromEntries(GIVEN.map(p => [p, []]));
const page = name => ({ key: '#' + name, name }), num = n => ({ key: 'number:' + n, name: String(n) }), day = d => ({ key: 'd' + d, name: String(d), day: d });
const note = (at, words, held, more = {}) => ({ at, words, text: words, held, kinds: KIND, given: GIVEN, under: Object.fromEntries(GIVEN.map(p => [p, 'zbill'])), day: 20261201, made: 20261201, linking: false, ...more, links: { ...none(), ...more.links }, up: { ...none(), ...more.up }, upLinks: { ...none(), ...more.upLinks }, sides: { ...none(), ...more.sides } });
const names = { zpayee: [{ ...page('Zorbic Energy'), made: 0 }, { ...page('Vantly'), made: 50 }] };

test('the words are read: an amount, not a time or a day beside it; a day; a name, one slip away too', () => {
  const said = (words, kind, list = []) => R.reads({ words, day: 20261201, made: 20261201 }, kind, list);
  assert.deepEqual(said('on Dec 4 at 5pm paid 3 of $1,250.50', 'number'), ['number:1250.5', 'number:3']);
  assert.deepEqual(said('on Dec 4 at 5pm', 'number'), []);
  assert.deepEqual(said('due Dec 4', 'date'), ['d20261204']);
  assert.deepEqual(said('paid zorbic enrgy', 'node', names.zpayee), ['#Zorbic Energy']);
});
test('a bullet is answered from the ones made before it alone', async () => {
  const notes = [note(3, 'gas bill', { zpayee: [page('A')] }), note(1, 'gas bill', { zpayee: [page('A')], zamount: [num(5)] }), note(2, 'water bill', { zpayee: [page('B')] }), note(4, 'phone bill', {})];
  const whole = await R.replay(notes), short = await R.replay(notes.slice(1, 3));
  assert.deepEqual(whole.slice(0, short.length), short);           // what comes later changes nothing before it
  const payee = whole.filter(r => r.kind === 'node');
  assert.equal(payee[0].by.last, null);                             // the first has nothing before it
  assert.deepEqual([payee[2].by.twin.ok, payee[2].by.last.ok], [true, false]);   // the third, as the first; the one just before it was B
});
test('a page made after the bullet is not offered it', async () => {
  const rows = await R.replay([note(10, 'paid Vantly', { zpayee: [page('Vantly')] }), note(60, 'paid Vantly', { zpayee: [page('Vantly')] })], { zpayee: [names.zpayee[1]] });
  assert.deepEqual(rows.filter(r => r.kind === 'node').map(r => r.places.read), [null, true]);
});
test('each idea finds what it should, and a place that keeps being wrong is trusted less', async () => {
  const notes = [];   // the journal day is never the day; the page linked always is the payee
  for (let i = 1; i <= 12; i++) notes.push(note(i, `it is due Dec ${i + 3}`, { zpayee: [page('P' + i)], zday: [day(20261200 + i + 3)] }, { links: { zpayee: ['#P' + i] } }));
  const t = R.tally(await R.replay(notes));
  assert.deepEqual([t.places.link.right, t.places.read.right, t.places.day.right], [12, 12, 0]);
  assert.ok(t.ways.both.first.all >= 23);
  assert.deepEqual([t.ways.reading.first.all, t.ways.around.first.all], [12, 12]);
  assert.ok(t.fill.usual.right >= 34);   // an amount never filled, the two others always
});
test('the report holds counts only', async () => {
  const text = R.report(R.tally(await R.replay([note(1, 'lunch with Mirtlow', { zpayee: [page('Mirtlow')], zamount: [num(7654321)] }), note(2, 'lunch again', { zpayee: [page('Mirtlow')] })], names)), { title: 'T' }).toLowerCase();
  for (const word of ['mirtlow', 'lunch', 'zorbic', 'vantly', 'zbill', '7654321', ...GIVEN]) assert.ok(!text.includes(word), word);
});
