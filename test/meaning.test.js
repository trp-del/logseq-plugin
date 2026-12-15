// Local grammar and neighbourhood scoring.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const F = require('../core/frames.js'), C = require('../core/context.js'), S = require('../core/score.js');
const nlp = require('../vendor/compromise.js');
const LEX = JSON.parse(fs.readFileSync(path.join(__dirname, '../vendor/verbnet-frames.json'), 'utf8'));
const held = pairs => new Map(pairs.map(([ident, values]) => [ident, values.map(v => typeof v === 'object' ? v : { value: v })]));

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
test('the local scorer uses grammar and neighbouring notes without embeddings', () => {
  const near = [{ relation: 'sibling', id: 5, held: held([['p/who', [{ value: 41, name: 'Sam' }]]]) }];
  const [one] = C.propose({ props: [{ ident: 'p/who', type: 'node' }], near, page: null });
  const cands = S.candidates([], [], [{ ident: 'p/who', type: 'node' }], new Map(), { near: [one] });
  assert.equal(cands.length, 1);
  cands[0].g = [1, .5, 1, 0, 0, 0];
  const x = S.features(cands[0]), at = name => x[S.NAMES.indexOf(name)];
  assert.equal(x.length, S.NAMES.length);
  assert.equal(at('grammar: how often that part held this property'), .5);
  const bullets = [{ cands, labels: [1] }];
  assert.equal(S.without(bullets, 'grammar')[0].cands[0].x[S.NAMES.indexOf('grammar: how often that part held this property')], 0);
  assert.equal(S.without(bullets, 'near')[0].cands.length, 0);
  const h = S.halvings(9, 3);
  assert.deepEqual(h, S.halvings(9, 3)); assert.equal(h.length, 3);
  assert.ok(h.every(split => split.filter(s => s === 0).length === 5)); assert.notDeepEqual(h[0], h[1]);
});
test('the report says what each reading adds, as averages and halvings won and lost', () => {
  const T = require('../core/filltest.js');
  const one = (right, writtenWrong = 0, suggestedWrong = 0) => ({ right, writtenWrong, suggestedWrong });
  const text = T.report({ modes: [], learned: { title: 'Learned', rows: 1, bands: [], offer: .5, parts: { halvings: 2, all: [one(10), one(8)], without: { near: [one(9), one(8, 0, 1)], grammar: [one(11), one(8)] } } } });
  assert.match(text, /### What each way of reading adds/);
  assert.match(text, /\| everything \| 9\.0 \| 0\.0 \| 0\.0 \|  \|  \|/);
  assert.match(text, /\| everything but the notes around it \| 8\.5 \| 0\.0 \| 0\.5 \| 2 \| 0 \|/);
  assert.match(text, /\| everything but the grammar \| 9\.5 \| 0\.0 \| 0\.0 \| 0 \| 1 \|/);
});
