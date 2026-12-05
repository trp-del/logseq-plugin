const test = require('node:test'), assert = require('node:assert');
const T = require('../core/filltest.js');

const props = [{ ident: 'p/store', type: 'node' }, { ident: 'p/amount', type: 'number' }, { ident: 'p/due', type: 'date' }, { ident: 'p/paid', type: 'checkbox' },
  { ident: 'p/mood', type: 'default' }, { ident: 'p/note', type: 'default' }, { ident: 'p/site', type: 'url' }, { ident: 'p/payer', type: 'node' }];
const choices = new Map([['p/mood', [{ raw: 71, text: 'Calm' }]]]);
const bullet = more => ({ props, choices, truth: new Map(), skip: new Set(), text: '', linked: new Set(), page: 0, day: 0, daysSaid: [], ...more });
const by = (judged, ident) => judged.find(one => one.ident === ident);

test('a property the person filled: right where every value offered is theirs, wrong where one is not; written or suggested', () => {
  const b = bullet({ truth: new Map([['p/store', [{ value: 5, name: 'Corner Shop' }]], ['p/amount', [{ value: 12.5 }]], ['p/due', [{ value: 20261210 }]]]) });
  const judged = T.judge(b, [{ ident: 'p/store', value: 5, how: 'name', auto: true }, { ident: 'p/amount', value: 12.50000000001, how: 'money', auto: false }, { ident: 'p/due', value: 20261211, how: 'date', auto: true }]);
  assert.deepStrictEqual(by(judged, 'p/store'), { ident: 'p/store', kind: 'page', outcome: 'right', written: true, how: 'name' });
  assert.deepStrictEqual(by(judged, 'p/amount'), { ident: 'p/amount', kind: 'number', outcome: 'right', written: false, how: 'money' });
  assert.deepStrictEqual(by(judged, 'p/due'), { ident: 'p/due', kind: 'day', outcome: 'wrong', written: true, how: 'date' });
});
test('where a value would be written unasked, that one is judged and what would only wait beside it is not', () => {
  const b = bullet({ truth: new Map([['p/store', [{ value: 5, name: 'Corner Shop' }, { value: 6, name: 'Bakery' }]]]) });
  const judged = T.judge(b, [{ ident: 'p/store', value: 5, how: 'name', auto: true }, { ident: 'p/store', value: 9, how: 'meaning', auto: false }]);
  assert.strictEqual(by(judged, 'p/store').outcome, 'right');
  assert.strictEqual(by(judged, 'p/store').written, true);
});
test('nothing offered for a filled property: whether its value was in the words at all', () => {
  const truth = new Map([['p/store', [{ value: 5, name: 'Corner Shop' }]], ['p/payer', [{ value: 8, name: 'Dana' }]], ['p/amount', [{ value: 1200 }]], ['p/due', [{ value: 20261204 }]], ['p/paid', [{ value: true }]], ['p/mood', [{ value: 71, name: 'Calm' }]], ['p/note', [{ value: 'by card' }]]]);
  const b = bullet({ truth, text: 'Felt calm at the corner shop, 1,200 in all, By  Card', linked: new Set(), page: 8, day: 20261204 });
  const judged = T.judge(b, []);
  assert.deepStrictEqual(judged.map(one => [one.ident, one.outcome, one.why]), [['p/store', 'missed', 'said'], ['p/amount', 'missed', 'said'], ['p/due', 'missed', 'journal'], ['p/paid', 'missed', 'unsaid'],
    ['p/mood', 'missed', 'said'], ['p/note', 'missed', 'said'], ['p/payer', 'missed', 'place']]);
  const linked = T.judge(bullet({ truth: new Map([['p/store', [{ value: 5, name: 'Corner Shop' }]], ['p/due', [{ value: 20261209 }]]]), text: 'Went to [[x]] again', linked: new Set([5]), daysSaid: [20261209] }), []);
  assert.deepStrictEqual(linked.map(one => one.why), ['said', 'said']);
  assert.strictEqual(T.judge(bullet({ truth: new Map([['p/amount', [{ value: 7 }]]]), text: 'Lunch' }), [])[0].why, 'unsaid');
  assert.strictEqual(T.judge(bullet({ truth: new Map([['p/amount', [{ value: 7 }]]]), text: 'Lunch at gate b7x, ref a7' }), [])[0].why, 'unsaid');
  assert.strictEqual(T.judge(bullet({ truth: new Map([['p/amount', [{ value: 7 }]]]), text: 'Lunch, $7' }), [])[0].why, 'said');
});
test('a property the person left empty: an offer cannot be judged, unless they put that very value under another property', () => {
  const b = bullet({ truth: new Map([['p/payer', [{ value: 8, name: 'Dana' }]]]) });
  const judged = T.judge(b, [{ ident: 'p/store', value: 8, how: 'name', auto: true }, { ident: 'p/amount', value: 4, how: 'number', auto: false }]);
  assert.deepStrictEqual(by(judged, 'p/store'), { ident: 'p/store', kind: 'page', outcome: 'wrong', written: true, how: 'name', elsewhere: true });
  assert.deepStrictEqual(by(judged, 'p/amount'), { ident: 'p/amount', kind: 'number', outcome: 'extra', written: false, how: 'number' });
  assert.deepStrictEqual(by(judged, 'p/payer'), { ident: 'p/payer', kind: 'page', outcome: 'missed', why: 'unsaid' });
});
test('never judged: a value the plugin wrote itself, and a property of a type Auto-fill never fills', () => {
  const b = bullet({ truth: new Map([['p/store', [{ value: 5, name: 'Corner Shop' }]], ['p/site', [{ value: 'x' }]]]), skip: new Set(['p/store']) });
  assert.deepStrictEqual(T.judge(b, [{ ident: 'p/store', value: 5, how: 'name', auto: true }, { ident: 'p/site', value: 'x', how: 'label', auto: true }]), []);
  assert.strictEqual(T.kindOf({ ident: 'p/site', type: 'url' }, choices), null);
  assert.strictEqual(T.kindOf({ ident: 'p/mood', type: 'default' }, choices), 'choice');
});
test('the tally counts by outcome, by kind and by rule; two readings are told apart', () => {
  const tally = T.Tally();
  const a = [{ ident: 'a', kind: 'page', outcome: 'right', written: true, how: 'name' }, { ident: 'b', kind: 'number', outcome: 'wrong', written: false, how: 'money', elsewhere: true }, { ident: 'c', kind: 'day', outcome: 'missed', why: 'journal' }, { ident: 'd', kind: 'page', outcome: 'extra', written: true, how: 'habit' }];
  tally.add(a);
  const c = tally.counts();
  assert.deepStrictEqual([c.all.writtenRight, c.all.suggestedWrong, c.all.missedJournal, c.all.extraWritten, c.elsewhere], [1, 1, 1, 1, 1]);
  assert.strictEqual(c.byKind.page.writtenRight, 1);
  assert.strictEqual(c.byKind.day.missedJournal, 1);
  assert.strictEqual(c.byHow.money.suggestedWrong, 1);
  assert.deepStrictEqual(T.differ(a, [{ ident: 'a', kind: 'page', outcome: 'wrong' }, { ident: 'b', kind: 'number', outcome: 'right' }, { ident: 'c', kind: 'day', outcome: 'right' }]), { onlyA: 1, onlyB: 2 });
});
test('the report holds counts only: nothing of a bullet, a value, a property or a rule named from outside reaches it', () => {
  const SECRET = 'Zanzibar';
  const b = bullet({ props: [{ ident: `p/${SECRET}`, title: SECRET, type: 'node' }, { ident: 'p/amount', type: 'number' }], truth: new Map([[`p/${SECRET}`, [{ value: 5, name: SECRET }]], ['p/amount', [{ value: 77123 }]]]), text: `Paid ${SECRET} 77123` });
  const one = T.Tally(), two = T.Tally();
  one.add(T.judge(b, [{ ident: `p/${SECRET}`, value: 5, how: 'name', auto: true, label: SECRET }, { ident: 'p/amount', value: 77123, how: `${SECRET}<script>`, auto: true }]));
  two.add(T.judge(b, []));
  const text = T.report({ version: '0.44.0', when: '2026-12-05', found: 3, checked: 1, values: 2, skipped: 1, other: 1, grammar: true, seconds: 2, modes: [{ title: 'Sentence reader', counts: one.counts() }, { title: 'Plain rules alone', counts: two.counts() }], only: { onlyA: 2, onlyB: 0 } });
  assert.ok(!/zanzibar/i.test(text) && !text.includes('77123') && !text.includes('<script>'));
  assert.match(text, /\| Written unasked, right \| 2 \| 0 \|/);
  assert.match(text, /\| Nothing offered, though the value is in the words \| 0 \| 2 \|/);
  assert.match(text, /Of what was written unasked, right \| 100% \| none \|/);
  assert.match(text, /Bullets with a tag and a filled property: 3; tested: 1 \(the newest\)/);
  assert.match(text, /a page named or linked \| 1 \| 0 \|/);
  assert.match(text, /The grammar library: loaded/);
});
