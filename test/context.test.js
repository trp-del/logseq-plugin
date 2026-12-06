// node --test test/     Reading a bullet in the light of the notes around it (core/context.js). Made-up values.
const test = require('node:test'), assert = require('node:assert/strict');
const C = require('../core/context.js');
const S = require('../core/score.js');

const INDEX = new Map([[1, { id: 1, parents: [] }], [2, { id: 2, parents: [] }]]);   // 1 Project, 2 Person
const P = { project: { ident: 'p/project', type: 'node', range: [1] }, who: { ident: 'p/who', type: 'node', range: [2] }, done: { ident: 'p/done', type: 'date' }, sum: { ident: 'p/sum', type: 'number' } };
const held = pairs => new Map(pairs.map(([ident, values]) => [ident, values.map(v => typeof v === 'object' ? v : { value: v })]));

test('what the note above, the notes beside and the linked page hold is proposed, said by the kind of neighbour', () => {
  const got = C.propose({ props: [P.project, P.who, P.sum], tagIndex: INDEX, page: { id: 9, day: 0, tags: [] }, agree: new Map(),
    near: [{ relation: 'parent', id: 5, held: held([['p/project', [{ value: 40, name: 'Kitchen' }]]]) },
      { relation: 'sibling', id: 6, held: held([['p/project', [{ value: 40, name: 'Kitchen' }]], ['p/who', [{ value: 41, name: 'Sam' }]]]) },
      { relation: 'sibling', id: 7, held: held([['p/who', [{ value: 42, name: 'Ana' }]]]) },
      { relation: 'linked', id: 41, held: held([['p/sum', [120]]]) }] });
  const one = (ident, value) => got.find(v => v.ident === ident && v.value === value);
  assert.equal(one('p/project', 40).how, 'near-parent');   // parent and sibling one each: the first of the kinds
  assert.deepEqual(one('p/project', 40).f.rel, { parent: 1, sibling: 1 });
  assert.equal(one('p/project', 40).f.holders, 2); assert.equal(one('p/project', 40).f.against, 0);
  assert.equal(one('p/project', 40).label, 'Kitchen');
  assert.equal(one('p/who', 41).f.against, 1, 'another sibling held someone else');
  assert.equal(one('p/sum', 120).how, 'near-linked');
});
test('the journal day for a date; the page it is on where its tags fit; how often each kind agreed before', () => {
  const got = C.propose({ props: [P.done, P.project, P.who], tagIndex: INDEX, near: [], page: { id: 9, day: 20261206, tags: [1], title: 'Kitchen redo' },
    agree: new Map([['p/done', { journal: { agree: 18, total: 20 }, parent: { agree: 0, total: 0 } }]]) });
  const day = got.find(v => v.ident === 'p/done');
  assert.equal(day.value, 20261206); assert.equal(day.how, 'near-journal'); assert.equal(day.f.share, .9); assert.equal(day.f.counted, 20);
  assert.equal(day.label, 'Dec 6');
  const page = got.find(v => v.ident === 'p/project');
  assert.equal(page.value, 9); assert.equal(page.label, 'Kitchen redo'); assert.equal(page.how, 'near-on page');
  assert.ok(!got.some(v => v.ident === 'p/who'), 'a page whose tags do not fit the range is not proposed');
  assert.deepEqual(C.propose({ props: [P.done], near: [], page: { id: 3, day: 0, tags: [] } }), [], 'a page that is no day gives no date');
});
test('the neighbours, the plain rules and the sentence reader proposing one value make one candidate the scorer reads', () => {
  const props = [P.project];
  const cands = S.candidates([], [], props, new Map(), {
    plain: [{ ident: 'p/project', value: 40, how: 'name', at: 0, end: 7, f: {} }], plainToday: [{ ident: 'p/project', value: 40, how: 'name', auto: true }],
    near: C.propose({ props, tagIndex: INDEX, page: { id: 9, day: 0, tags: [] }, agree: new Map(), near: [{ relation: 'parent', id: 5, held: held([['p/project', [40]]]) }] }) });
  assert.equal(cands.length, 1);
  const x = S.features(cands[0]), at = name => x[S.NAMES.indexOf(name)];
  assert.equal(x.length, S.NAMES.length);
  assert.equal(at('the plain rules gave it'), 1); assert.equal(at('the plain rules alone gave it'), 1); assert.equal(at('the plain rules would take it'), 1);
  assert.ok(at('near: parent') > 0); assert.equal(at('near: sibling'), 0);
  assert.equal(cands[0].at, 0, 'the stretch of the words the plain rule read it from');
});
