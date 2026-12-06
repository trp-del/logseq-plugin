// node --test test/     Reading a bullet by meaning and by grammar (core/embed.js, core/frames.js, core/context.js alike). Made-up notes.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const E = require('../core/embed.js'), F = require('../core/frames.js'), C = require('../core/context.js'), S = require('../core/score.js');
const nlp = require('../vendor/compromise.js');
const VOCAB = E.vocab(fs.readFileSync(path.join(__dirname, '../vendor/minilm-vocab.txt'), 'utf8'));
const LEX = JSON.parse(fs.readFileSync(path.join(__dirname, '../vendor/verbnet-frames.json'), 'utf8'));
const held = pairs => new Map(pairs.map(([ident, values]) => [ident, values.map(v => typeof v === 'object' ? v : { value: v })]));

test('words are cut as the model was taught: lower case, accents off, each mark a word, unknown words in known pieces', () => {
  assert.deepEqual(E.basic('Café, déjà-vu! $40'), ['cafe', ',', 'deja', '-', 'vu', '!', '$', '40']);
  assert.deepEqual(E.pieces('reimbursement', VOCAB), ['rei', '##mb', '##urse', '##ment']);
  assert.deepEqual(E.encode('Paid Sam $40', VOCAB).ids, [101, 3825, 3520, 1002, 2871, 102]);
  assert.equal(E.encode('word '.repeat(500), VOCAB).ids.length, 128, 'at most 128 pieces');
});
test('the vectors of the pieces become one of length 1; alike ones are near 1, unlike near 0', () => {
  const v = E.pool([1, 0, 0, 1, 99, 99], [1, 1, 0], 2);
  assert.ok(Math.abs(v[0] - 1 / Math.SQRT2) < 1e-6 && Math.abs(v[1] - 1 / Math.SQRT2) < 1e-6, 'the masked piece is left out');
  assert.equal(E.cosine([1, 0], [0, 1]), 0); assert.equal(E.cosine([1, 0], [1, 0]), 1); assert.equal(E.cosine([1], [1, 0]), 0);
});
test('a sentence is read into its event and parts, each with the roles VerbNet gives the place it stands in', () => {
  const pay = F.parse('Paid Sam $40 for lunch', nlp, LEX);
  assert.equal(pay.verb.lemma, 'pay'); assert.equal(pay.verb.tense, 'past');
  assert.deepEqual(pay.args.map(a => [a.slot, a.text]), [['obj', 'Sam'], ['amount', '$40'], ['prep:for', 'lunch']]);
  assert.ok(pay.args[0].roles.Recipient >= .5);
  const into = F.parse('Deposited $250 into Chase Checking', nlp, LEX).args.find(a => a.slot === 'prep:into');
  assert.equal(into.text, 'Chase Checking'); assert.ok(into.roles.Destination >= .5);
  assert.ok(F.parse('Borrowed $40 from Sam', nlp, LEX).args.find(a => a.slot === 'prep:from').roles.Source >= .5);
  const not = F.parse('Did not pay rent', nlp, LEX).verb;
  assert.equal(not.lemma, 'pay'); assert.equal(not.negated, true); assert.equal(not.tense, 'past');
  assert.equal(F.parse('Need to call the dentist', nlp, LEX).verb.lemma, 'call');
  assert.equal(F.parse('Will meet Ana', nlp, LEX).verb.tense, 'future');
  const bare = F.parse('dentist cleaning, $80', nlp, LEX);
  assert.equal(bare.verb, null); assert.deepEqual(bare.args.map(a => a.slot), ['part', 'amount']);
  assert.deepEqual(F.parse('Paid him the rest', nlp, LEX).args.map(a => [a.slot, a.pronoun]), [['obj', true], ['obj2', false]]);
});
test('which part held which property is learned from the person\'s notes, and weighed for a value in the same part', () => {
  const ex = (text, pairs) => ({ frame: F.parse(text, nlp, LEX), held: held(pairs), tags: [7], text });
  const stats = F.learn([ex('Paid Sam $40 for lunch', [['p/to', [{ value: 1, name: 'Sam' }]], ['p/sum', [40]]]),
    ex('Paid Ana $12 for coffee', [['p/to', [{ value: 2, name: 'Ana' }]], ['p/sum', [12]]]),
    ex('Paid Bo $5', [['p/to', [{ value: 3, name: 'Bo' }]]])]);
  assert.equal(stats.held.get('verb pay obj').get('p/to'), 3);
  assert.equal(stats.told.get('pay').get(7), 3);
  const frame = F.parse('Paid Kim $9 for tea', nlp, LEX), at = 'Paid Kim $9 for tea'.indexOf('Kim');
  const g = F.weigh({ ident: 'p/to', at, end: at + 3 }, frame, stats);
  assert.equal(g.length, F.FEATURES.length);
  assert.deepEqual(g.slice(0, 2), [1, 1], 'in a part, and that part always held the property');
  assert.equal(F.weigh({ ident: 'p/sum', at, end: at + 3 }, frame, stats)[1], 0, 'the object never held the sum');
  const him = F.parse('Paid him the rest', nlp, LEX);
  assert.equal(F.weigh({ ident: 'p/to' }, him, stats)[4], 1, 'a value with no stretch, where a pronoun stands in its part');
  assert.deepEqual(F.weigh({ ident: 'p/to' }, null, stats), F.FEATURES.map(() => 0));
});
test('the notes most alike in meaning vote for their values; one held by no note half alike is not proposed', () => {
  const P = { who: { ident: 'p/who', type: 'node' } };
  const pool = [{ id: 1, vec: [1, 0], held: held([['p/who', [{ value: 41, name: 'Sam' }]]]) },
    { id: 2, vec: [.8, .6], held: held([['p/who', [{ value: 41, name: 'Sam' }]]]) },
    { id: 3, vec: [.6, .8], held: held([['p/who', [{ value: 42, name: 'Ana' }]]]) },
    { id: 4, vec: [0, 1], held: held([['p/who', [{ value: 43, name: 'Bo' }]]]) }];
  const got = C.alike({ props: [P.who], self: [1, 0], pool, cosine: E.cosine });
  const sam = got.find(v => v.value === 41);
  assert.equal(sam.how, 'alike'); assert.equal(sam.label, 'Sam'); assert.equal(sam.f.alike, 1); assert.equal(sam.f.alikeHolders, 2);
  assert.ok(sam.f.vote > .7);
  assert.ok(got.find(v => v.value === 42), 'Ana: .6 alike'); assert.ok(!got.find(v => v.value === 43), 'Bo: nothing alike');
  assert.deepEqual(C.alike({ props: [P.who], self: null, pool, cosine: E.cosine }), []);
});
test('a neighbour alike in meaning gives its value the likeness; the scorer reads it, and the grammar, as features', () => {
  const near = [{ relation: 'sibling', id: 5, held: held([['p/who', [{ value: 41, name: 'Sam' }]]]) }];
  const [one] = C.propose({ props: [{ ident: 'p/who', type: 'node' }], near, page: null, like: new Map([[5, .83]]) });
  assert.equal(one.f.like, .83);
  const cands = S.candidates([], [], [{ ident: 'p/who', type: 'node' }], new Map(), { near: [one], alike: [{ ident: 'p/who', value: 41, label: 'Sam', how: 'alike', f: { alike: .9, vote: 1, alikeHolders: 2 } }] });
  assert.equal(cands.length, 1, 'the same value from both is one candidate');
  cands[0].g = [1, .5, 1, 0, 0, 0];
  const x = S.features(cands[0]), at = name => x[S.NAMES.indexOf(name)];
  assert.equal(x.length, S.NAMES.length);
  assert.equal(at('near: how alike in meaning the neighbour holding it is'), .83);
  assert.equal(at('alike: how alike the nearest note holding it is'), .9);
  assert.equal(at('grammar: how often that part held this property'), .5);
  assert.equal(x[S.NAMES.indexOf('by alike')], 1, 'said by "alike" too');
});
test('what each reading adds: one taken out has its numbers made 0 and what it alone proposed left out; the halvings stay the same', () => {
  const props = [{ ident: 'p/who', type: 'node' }];
  const cands = S.candidates([], [], props, new Map(), { near: [{ ident: 'p/who', value: 1, how: 'near-sibling', f: { rel: { sibling: 1 }, holders: 1, like: .8 } }],
    alike: [{ ident: 'p/who', value: 1, how: 'alike', f: { alike: .9, vote: 1, alikeHolders: 1 } }, { ident: 'p/who', value: 2, how: 'alike', f: { alike: .7, vote: .4, alikeHolders: 1 } }] });
  cands.forEach(c => { c.g = [1, .5, 1, 0, 0, 0]; });
  const bullets = [{ cands, labels: cands.map(c => c.value === 1 ? 1 : 0) }];
  const [meaning] = S.without(bullets, 'meaning'), at = name => S.NAMES.indexOf(name);
  assert.deepEqual(meaning.cands.map(c => c.value), [1], 'the value the meaning model alone gave is left out');
  assert.deepEqual(meaning.labels, [1]);
  assert.equal(meaning.cands[0].x[at('alike: how alike the nearest note holding it is')], 0);
  assert.equal(meaning.cands[0].x[at('near: how alike in meaning the neighbour holding it is')], 0);
  assert.equal(meaning.cands[0].x[at('near: sibling')], Math.log1p(1), 'the neighbours still count');
  const [grammar] = S.without(bullets, 'grammar');
  assert.equal(grammar.cands.length, 2); assert.ok(grammar.cands.every(c => c.x[at('grammar: how often that part held this property')] === 0));
  assert.equal(S.without(bullets, 'near')[0].cands.length, 2, 'both were also given by the meaning model');
  const h = S.halvings(9, 3);
  assert.deepEqual(h, S.halvings(9, 3)); assert.equal(h.length, 3);
  assert.ok(h.every(split => split.filter(s => s === 0).length === 5)); assert.notDeepEqual(h[0], h[1]);
});
test('the report says what each reading adds, as averages and halvings won and lost', () => {
  const T = require('../core/filltest.js');
  const one = (right, writtenWrong = 0, suggestedWrong = 0) => ({ right, writtenWrong, suggestedWrong });
  const text = T.report({ modes: [], learned: { title: 'Learned', rows: 1, bands: [], offer: .5, parts: { halvings: 2, all: [one(10), one(8)], without: { meaning: [one(9), one(8, 0, 1)], grammar: [one(11), one(8)] } } } });
  assert.match(text, /### What each way of reading adds/);
  assert.match(text, /\| everything \| 9\.0 \| 0\.0 \| 0\.0 \|  \|  \|/);
  assert.match(text, /\| everything but the meaning model \| 8\.5 \| 0\.0 \| 0\.5 \| 2 \| 0 \|/);
  assert.match(text, /\| everything but the grammar \| 9\.5 \| 0\.0 \| 0\.0 \| 0 \| 1 \|/);
});
