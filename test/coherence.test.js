// node --test test/     Whether the tags and properties hang together (core/coherence.js; the owner, 7 December 2026).
const test = require('node:test'), assert = require('node:assert/strict');
const C = require('../core/coherence.js'), S = require('../core/same.js');
const tagMap = list => new Map(list.map(([id, title, ...parents]) => [id, { id, title, uuid: `u${id}`, parents }]));

test('a plural is the same name', () => {
  assert.equal(S.pairs([{ id: 1, title: 'Bill', holders: new Set([1]) }, { id: 2, title: 'Bills', holders: new Set([2]) }]).length, 1);
  assert.equal(S.pairs([{ id: 1, title: 'Category', holders: new Set([1]) }, { id: 2, title: 'Categories', holders: new Set([2]) }]).length, 1);
  assert.equal(S.pairs([{ id: 1, title: 'Glass', holders: new Set([1]) }, { id: 2, title: 'Glas', holders: new Set([2]) }]).length, 0, 'short and "-ss" words stay as they are');
});

test('two tags that may be one: never on one bullet together, neither above the other; the one more bullets stand under is kept', () => {
  const tags = tagMap([[1, 'Bill'], [2, 'Bills'], [3, 'Recipe'], [4, 'Recipes', 3], [5, 'Book'], [6, 'Books']]);
  const pairs = [[1, 10], [2, 11], [2, 12], [3, 13], [4, 14], [5, 15], [6, 15]];
  const got = C.tagDoubles({ tags, pairs });
  assert.deepEqual(got.map(p => `${p.go.title} > ${p.keep.title}`), ['Bill > Bills'], 'Recipes stands under Recipe; Book and Books share a bullet');
});

test('two properties of one type that say the same once the type word is set aside', () => {
  const props = new Map([['due', { ident: 'due', title: 'Due', type: 'date' }], ['dued', { ident: 'dued', title: 'Due date', type: 'date' }],
    ['dues', { ident: 'dues', title: 'Due', type: 'default' }], ['start', { ident: 'start', title: 'Start date', type: 'date' }], ['end', { ident: 'end', title: 'End date', type: 'date' }]]);
  const held = new Map([['due', [1, 2]], ['dued', [3]], ['start', [1]], ['end', [1]]]);
  const got = C.propDoubles({ props, held });
  assert.deepEqual(got.map(p => `${p.go.title} > ${p.keep.title}`), ['Due date > Due']);
});

const unit = (...xs) => { const l = Math.hypot(...xs); return Float32Array.from(xs, x => x / l); };
test('a tag whose notes read like another branch is found, with the tag they read like', () => {
  // Fruit (1) and Tools (2) under Things (9); Hammer (3) is under Fruit, but its notes read like those of Tools and its child Saw (4)
  const tags = tagMap([[9, 'Things'], [1, 'Fruit', 9], [2, 'Tools', 9], [3, 'Hammer', 1], [4, 'Saw', 2], [5, 'Apple', 1]]);
  const notes = [];
  let id = 0;
  const add = (tag, ...v) => notes.push({ id: ++id, tags: [tag], unit: unit(...v) });
  for (let i = 0; i < 6; i++) { add(1, 1, 0.1 * i, 0); add(5, 1, 0.05 * i, 0.05); add(2, 0, 1, 0.1 * i); add(4, 0.05, 1, 0.08 * i); }
  for (let i = 0; i < 6; i++) add(3, 0.02, 1, 0.05 * i);
  const got = C.misplaced({ tags, notes });
  assert.equal(got.length, 1);
  assert.equal(got[0].tag, 3);
  assert.ok([2, 4].includes(got[0].to), 'under Tools, or the Saw beside it');
  assert.ok(got[0].n >= 3);
});

test('tags whose notes read like their own branch are left where they are', () => {
  const tags = tagMap([[1, 'Fruit'], [2, 'Tools'], [5, 'Apple', 1]]);
  const notes = [];
  let id = 0;
  for (let i = 0; i < 6; i++) { notes.push({ id: ++id, tags: [1], unit: unit(1, 0.1 * i, 0) }, { id: ++id, tags: [5], unit: unit(1, 0.05 * i, 0.05) }, { id: ++id, tags: [2], unit: unit(0, 1, 0.1 * i) }); }
  assert.deepEqual(C.misplaced({ tags, notes }), []);
});

test('a property every child gives goes up to the parent; one only one child fills goes down to it', () => {
  const tags = tagMap([[1, 'Expense'], [2, 'Bill', 1], [3, 'Purchase', 1], [4, 'Person'], [5, 'Friend', 4], [6, 'Colleague', 4]]);
  const byTag = new Map([[2, ['amount', 'payee']], [3, ['amount']], [4, ['company']], [5, []], [6, []]]);
  const pairs = [[5, 10], [5, 11], [6, 12], [6, 13], [6, 14], [6, 15], [6, 16], [6, 17], [4, 18]];
  const held = new Map([['company', [12, 13, 14, 15, 16]]]);
  const got = C.placement({ tags, byTag, pairs, held });
  assert.deepEqual(got.map(g => `${g.way} ${g.ident} ${g.from.join(',')} > ${g.to}`), ['up amount 2,3 > 1', 'down company 4 > 6']);
  assert.deepEqual(C.placement({ tags, byTag, pairs: [...pairs, [4, 12]], held }).filter(g => g.way === 'down'), [], 'not where the tag’s own bullets fill it');
});

test('pages of the wrong kind under a property, and a text property that holds amounts', () => {
  const tags = tagMap([[1, 'Company'], [2, 'Bank', 1], [3, 'Person']]);
  const props = new Map([['payee', { ident: 'payee', title: 'Payee', type: 'node', range: [1] }], ['cost', { ident: 'cost', title: 'Cost', type: 'default', range: [] }], ['note', { ident: 'note', title: 'Note', type: 'default', range: [] }]]);
  const values = new Map([['payee', [{ id: 20, title: 'Northwind' }, { id: 21, title: 'Contoso' }, { id: 22, title: 'Sam' }]]]);
  const pairs = [[2, 20], [3, 22]];
  const texts = new Map([['cost', ['$12', '40', '3.50', '€8', '1,200', 'free']], ['note', ['call back', 'later', '12', 'soon', 'ok']]]);
  const got = C.misfits({ tags, pairs, props, values, texts });
  assert.deepEqual(got.map(g => g.way === 'range' ? `${g.ident}: ${g.untagged.map(v => v.title)} / ${g.other.map(v => v.title)}` : `${g.ident}: ${g.kind} ${g.n}/${g.of}`), ['payee: Contoso / Sam', 'cost: number 5/6']);
});

test('"Bank" and "Bank Account" are two tags; two tags whose bullets read like each other are offered as one', () => {
  const tags = tagMap([[1, 'Bank'], [2, 'Bank Account'], [3, 'Bill payment'], [4, 'Bills']]);
  assert.deepEqual(C.tagDoubles({ tags, pairs: [[1, 10], [2, 11]] }), []);
  const { alike, places } = C.mutual([{ tag: 3, to: 4 }, { tag: 4, to: 3 }, { tag: 1, to: 2 }]);
  assert.deepEqual(alike, [[3, 4]]);
  assert.deepEqual(places, [{ tag: 1, to: 2 }]);
  const got = C.tagDoubles({ tags, pairs: [[3, 12], [3, 13], [4, 14]], alike });
  assert.deepEqual(got.map(p => `${p.go.title} > ${p.keep.title} ${p.why}`), ['Bills > Bill payment bullets']);
});

test('never across the top split: two tags under different tops are not one, nor moved over (the owner, 7 December 2026)', () => {
  // Things (1) and Happenings (2) at the top, each with tags under it; Lone (7) at the top with nothing under it is not placed yet
  const tags = tagMap([[1, 'Things'], [2, 'Happenings'], [3, 'Receipt', 1], [4, 'Payment', 2], [5, 'Bill', 1], [6, 'Bills', 2], [7, 'Lone'], [8, 'Lones', 1], [9, 'Paper', 1]]);
  assert.ok(C.across(3, 4, tags) && !C.across(3, 9, tags) && !C.across(7, 3, tags) && C.across(1, 2, tags));
  const got = C.tagDoubles({ tags, pairs: [[3, 10], [4, 11], [5, 12], [6, 13], [7, 14], [8, 15]], alike: [[3, 4]] });
  assert.deepEqual(got.map(p => [p.go.title, p.keep.title].sort().join(' ~ ')), ['Lone ~ Lones']);
  // a tag under Things whose notes read like those under Happenings is not offered a place there
  const notes = []; let id = 0;
  const add = (tag, ...v) => notes.push({ id: ++id, tags: [tag], unit: unit(...v) });
  for (let i = 0; i < 6; i++) { add(9, 1, 0.1 * i, 0); add(4, 0, 1, 0.1 * i); add(6, 0.05, 1, 0.08 * i); add(3, 0.02, 1, 0.05 * i); }
  assert.deepEqual(C.misplaced({ tags, notes }), []);
});
test('a Not this teaches: two tags not one keep the tags they stand under apart; a tag not to go under a tag keeps those beside it away too', () => {
  const tags = tagMap([[1, 'Top'], [2, 'Documents', 1], [3, 'Events', 1], [4, 'Receipt', 2], [5, 'Bill payment', 3], [6, 'Invoice', 2], [7, 'Refund', 3], [8, 'Notes', 2], [9, 'Memo', 2]]);
  const t = C.taught({ tags, noPairs: [[4, 5], [8, 9]], noMoves: [[6, 3]] });
  assert.ok(t.twin(4, 5) && t.twin(6, 7), 'another document and another event: kept apart too');
  assert.ok(t.twin(8, 9) && !t.twin(4, 6), 'two beside each other teach only themselves');
  assert.ok(t.move(6, 3) && t.move(4, 3) && t.move(4, 7), 'a document under Events, or under a tag below it');
  assert.ok(!t.move(7, 2) && !t.move(5, 2));
});

test('two tags spelled alike but used for different things are not offered as one (the owner, 8 December 2026)', () => {
  // Contact (1) and Contract (2) are one letter apart, but Contact's bullets are about people and Contract's about work; Invoice (3) and
  // Invoices (4) are about the same; Note (5) and Notes (6) have one bullet each, too few to tell, so they are still offered
  const tags = tagMap([[1, 'Contact'], [2, 'Contract'], [3, 'Invoice'], [4, 'Invoices'], [5, 'Note'], [6, 'Notes'], [7, 'Dog'], [8, 'Coffee'], [9, 'Garden']]);
  const notes = [], pairs = []; let id = 100;
  const add = (tag, ...v) => { notes.push({ id: ++id, tags: [tag], unit: unit(...v) }); pairs.push([tag, id]); };
  for (let i = 0; i < 3; i++) {
    add(1, 1, 0, 0, 0, 0, 0.1 * i); add(2, 0, 1, 0, 0, 0, 0.1 * i);
    add(3, 0, 0, 1, 0, 0, 0.1 * i); add(4, 0, 0, 1, 0.1, 0, 0.1 * i);
    add(7, 0, 0, 0, 1, 0, 0.1 * i); add(8, 0, 0, 0, 0, 1, 0.1 * i); add(9, 0.5, 0.5, 0, 0, 0, 1);
  }
  add(5, 1, 0, 0, 0, 0, 0); add(6, 0, 1, 0, 0, 0, 0);
  const got = C.tagDoubles({ tags, pairs, notes }).map(p => [p.go.title, p.keep.title].sort().join(' ~ ')).sort();
  assert.deepEqual(got, ['Invoice ~ Invoices', 'Note ~ Notes']);
  assert.equal(C.tagDoubles({ tags, pairs }).length, 3, 'without the bullets read, the names alone decide');
});
