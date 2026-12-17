// node --test test/     What a tagged bullet's empty properties may hold (core/around.js), on made-up notes.
const test = require('node:test'), assert = require('node:assert/strict');
const A = require('../core/around.js');
const KIND = { zpayee: 'node', zamount: 'number', zday: 'date', znote: 'text' }, GIVEN = Object.keys(KIND), none = () => Object.fromEntries(GIVEN.map(p => [p, []]));
const page = name => ({ key: '#' + name, name }), num = n => ({ key: 'number:' + n, name: String(n) }), day = d => ({ key: 'd' + d, name: String(d) });
const note = (at, words, held = {}, more = {}) => ({ uuid: 'u' + at, at, words, held, kinds: KIND, given: GIVEN, under: Object.fromEntries(GIVEN.map(p => [p, 'zbill'])), day: 0, made: 20261201, ...more,
  links: { ...none(), ...more.links }, up: { ...none(), ...more.up }, upLinks: { ...none(), ...more.upLinks }, sides: { ...none(), ...more.sides } });
const names = { zpayee: [{ ...page('Zorbic Energy'), made: 0 }] };
const told = list => Object.fromEntries(list.map(o => [o.prop, [o.key, o.place]]));

test('the words fill a page, a number and a day; a text property is offered nothing', async () => {
  const got = A.offers(await A.learn([]), note(1, 'paid zorbic enrgy $45.10 due Dec 4'), names);
  assert.deepEqual(told(got), { zpayee: ['#Zorbic Energy', 'read'], zamount: ['number:45.1', 'read'], zday: ['d20261204', 'read'] });
});
test('what stands around the bullet is offered, and says where it came from', async () => {
  const none = await A.learn([]);
  assert.deepEqual(told(A.offers(none, note(1, 'settled', {}, { links: { zpayee: ['#P'] }, day: 20261202 }))), { zpayee: ['#P', 'link'], zday: ['d20261202', 'day'] });
  assert.deepEqual(told(A.offers(none, note(1, 'settled', {}, { up: { zpayee: ['#U'] } }))), { zpayee: ['#U', 'up'] });
  assert.deepEqual(told(A.offers(none, note(1, 'settled', {}, { sides: { zamount: ['number:7'] } }))), { zamount: ['number:7', 'side'] });
});
test('a filled property is offered nothing, nor is its amount offered to another', async () => {
  const two = { kinds: { zamount: 'number', ztip: 'number' }, given: ['zamount', 'ztip'], under: { zamount: 'zbill', ztip: 'zbill' }, links: {}, up: {}, upLinks: {}, sides: {} }, learned = await A.learn([]);
  const one = held => ({ ...note(1, 'paid $21', held), ...two });
  assert.deepEqual(A.offers(learned, one({ zamount: [num(21)] })), []);
  assert.equal(A.offers(learned, one({})).length, 1);   // one amount in the words goes to one property, not to both
});
test('a place that keeps being wrong stops being offered; one that is right wins', async () => {
  const notes = [];   // the bullet beside it never holds the payee, the page linked always does
  for (let i = 1; i <= 12; i++) notes.push(note(i, 'settled', { zpayee: [page('P' + i)] }, { links: { zpayee: ['#P' + i] }, sides: { zpayee: ['#Q' + i] } }));
  const learned = await A.learn(notes);
  assert.deepEqual(told(A.offers(learned, note(20, 'settled', {}, { links: { zpayee: ['#L'] }, sides: { zpayee: ['#S'] } }))), { zpayee: ['#L', 'link'] });
  assert.deepEqual(A.offers(learned, note(20, 'settled', {}, { sides: { zpayee: ['#S'] } })), []);
});
test('a value the person left counts against its place; one merely left empty does not', async () => {
  const notes = []; for (let i = 1; i <= 9; i++) notes.push(note(i, 'settled', {}, { day: 20261200 + i }));
  const ask = note(20, 'settled', {}, { day: 20261220 });
  assert.equal(A.offers(await A.learn(notes), ask).length, 1);
  assert.equal(A.offers(await A.learn(notes, {}, { refused: (uuid, prop) => prop === 'zday' }), ask).length, 0);
});
test('a name inside a longer one the words say is not offered for another property, unless it is said by itself too', async () => {
  const two = { kinds: { zpayee: 'node', zkind: 'node' }, given: ['zpayee', 'zkind'], under: { zpayee: 'zbill', zkind: 'zbill' }, links: {}, up: {}, upLinks: {}, sides: {} };
  const list = { zpayee: [{ ...page('Harbor Water'), made: 0 }], zkind: [{ ...page('Water'), made: 0 }] }, learned = await A.learn([]), ask = words => told(A.offers(learned, { ...note(1, words), ...two }, list));
  assert.deepEqual(ask('paid harbor water'), { zpayee: ['#Harbor Water', 'read'] });
  assert.deepEqual(ask('paid harbor water for water'), { zpayee: ['#Harbor Water', 'read'], zkind: ['#Water', 'read'] });
});
