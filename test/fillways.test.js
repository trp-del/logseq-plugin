// node --test test/     The ways of filling a bullet's properties (tools/fillways.js), on made-up notes.
const test = require('node:test'), assert = require('node:assert/strict');
const F = require('../tools/fillways.js');
const shops = ['Zorbic', 'Flanner', 'Quossel'], who = ['Mirtlow', 'Vantly', 'Brisket'];
const notes = [];
for (let i = 0; i < 90; i++) {
  const bill = i % 3 !== 2, shop = shops[i % 3], amount = (10 + (i % 7)).toFixed(2);
  notes.push(bill
    ? { text: `paid $${amount} to ${shop} today`, tag: 'zbill', held: { 'zpayee': shop, 'zamount': amount, 'zaccount': shop === 'Zorbic' ? 'Pomble' : 'Yarrish' }, kinds: { zpayee: 'node', zamount: 'number', zaccount: 'node' }, at: i }
    : { text: `lunch with ${who[i % 3]} at noon`, tag: 'zmeet', held: { zwith: [who[i % 3]] }, kinds: { zwith: 'node' }, at: i });
}
test('where in the sentence finds a value that is in the words, and leaves one that is not', async () => {
  const t = F.tally(await F.bench(notes), F.WAYS.map(w => w.key));
  assert.ok(t.place['kind:number'].right / t.place['kind:number'].values > .9);
  assert.ok(t.place['kind:node'].rightNotInWords === 0);
});
test('values that go together: the account that always pays a company is told by the company', async () => {
  const rows = await F.bench(notes), account = rows.filter(r => r.prop === 'zaccount');
  assert.ok(account.filter(r => r.by.together?.value === r.truth).length / account.length > .9);
});
test('an amount reads as its number, however it is written', () => {
  assert.equal(F.clean('$1,250.50'), '1250.5'); assert.equal(F.clean('45.10'), '45.1'); assert.equal(F.clean('Dec 2,'), 'dec 2');
});
test('the report holds counts and the ways\' names only: no word of a note, no tag, no property', async () => {
  const text = F.report(F.tally(await F.bench(notes), F.WAYS.map(w => w.key)), { title: 'T' }).toLowerCase();
  for (const word of [...shops, ...who, 'zbill', 'zmeet', 'zpayee', 'zamount', 'zaccount', 'zwith', 'pomble', 'yarrish', 'lunch', 'noon', 'paid']) assert.ok(!text.includes(word.toLowerCase()), word);
});
