// node --test test/     Search's ranking (core/search.js score, ranked), on the owner's "tadi" of 2 December 2026, made-up nodes.
const test = require('node:test'), assert = require('node:assert/strict');
const { score, ranked, LIKELY } = require('../core/search.js');
const page = (uuid, words, more) => ({ uuid, words, isPage: true, ...more }), line = (uuid, words, more) => ({ uuid, words, isPage: false, ...more });
test('tadi: the exact name first, the line with it next, loose answers under the line of the likely', () => {
  const got = ranked([page('a', 'Siddharth Padia'), page('b', 'Heinz-Josef Lenz'), line('c', 'Ravikanth R Tadi agreed with the nutritionist'), page('d', 'Ravikanth R Tadi'), page('e', 'Gemcitabine')], 'tadi');
  assert.deepEqual(got.map(n => n.uuid), ['d', 'c', 'a', 'b', 'e']);
  assert.deepEqual(got.map(n => n.score >= LIKELY), [true, true, false, false, false]);
});
test('a page: exact, starts with, whole word, beginning of a word', () => {
  assert.equal(score(page('x', 'Bright Utilities'), 'bright utilities').score, 100);
  assert.equal(score(page('x', 'Bright Utilities'), 'bright').score, 90);
  assert.equal(score(page('x', 'Bright Utilities'), 'utilities').score, 80);
  assert.equal(score(page('x', 'Bright Utilities'), 'util').score, 55);
});
test('a value answers what the words lack, and says which', () => {
  const got = score(line('x', 'Consultation on Oct 13', { values: ['Ravikanth R Tadi'] }), 'tadi');
  assert.deepEqual([got.score, got.where, got.value], [70, 'value', 'Ravikanth R Tadi']);
  assert.deepEqual(ranked([line('x', 'Consultation', { values: ['Ravikanth R Tadi'] })], 'tadi')[0].why, ['Ravikanth R Tadi']);
});
test('one slip in a long word is likely enough; in a short one it is not', () => {
  assert.equal(score(page('x', 'Gemcitabine'), 'gemcitabin').score, 90);   // the name starts with it
  assert.equal(score(page('x', 'Gemcitabine'), 'gemcitbine').score, 30);
  assert.equal(score(page('x', 'Padia'), 'tadi').score, 10);
});
test('pages before lines at the same score, each node once', () => {
  assert.deepEqual(ranked([line('l', 'water'), page('p', 'Water bill'), page('p', 'Water bill')], 'water').map(n => n.uuid), ['p', 'l']);
});
test('a value with marks in it is found by part of it, as written', () => {
  assert.deepEqual([score(page('x', 'Home Insurance', { values: ['EV-301-778'] }), 'EV-301').score, score(page('x', 'Home Insurance', { values: ['EV-301-778'] }), 'ev-30').score], [70, 45]);
});

// Words joined by OR, left out by NOT or a minus, held together by quotes; and the words that ask for files (10 December 2026).
const S = require('../core/search.js');
test('ask reads OR, NOT, a minus and quotes only where they are written so: plain words stay one group, "or" and "not" stay words', () => {
  assert.deepStrictEqual(S.ask('to be or not to be'), { bool: false, groups: [{ must: ['to', 'be', 'or', 'not', 'to', 'be'], not: [] }] });
  assert.deepStrictEqual(S.ask('rent OR "Car Loan" -draft NOT old'), { bool: true, groups: [{ must: ['rent'], not: [] }, { must: ['car loan'], not: ['draft', 'old'] }] });
  assert.deepStrictEqual(S.ask('rent OR').groups, [{ must: ['rent'], not: [] }]);   // while the other side is not typed yet
  assert.deepStrictEqual(S.wanted('rent OR car -loan'), ['rent', 'car']);
});
test('the index, the score and narrow all read the words through ask', () => {
  const ix = S.index([{ id: 1, words: 'Pay rent today' }, { id: 2, words: 'Car loan draft' }, { id: 3, words: 'car loan paid' }, { id: 4, words: 'loan for a car' }]);
  assert.deepStrictEqual(ix.find('rent OR "car loan" -draft').sort(), [1, 3]);
  assert.deepStrictEqual(ix.find('car loan').sort(), [2, 3, 4]);
  assert.deepStrictEqual(ix.find('loan NOT car'), []);
  assert.strictEqual(S.score({ words: 'loan for a car' }, '"car loan"').score, 0);
  assert.ok(S.score({ words: 'car loan paid' }, 'rent OR "car loan"').score >= LIKELY);
  assert.strictEqual(S.score({ words: 'car loan', values: ['Draft'] }, 'loan -draft').score, 0);   // a value it holds leaves it out too
  assert.deepStrictEqual(S.narrow([{ uuid: 1, words: 'alpha beta' }, { uuid: 2, words: 'alpha gamma' }, { uuid: 3, words: 'delta' }], 'alpha -beta OR delta').map(n => n.uuid), [2, 3]);
  assert.deepStrictEqual(S.narrow([{ uuid: 1, words: 'alpha beta' }, { uuid: 2, words: 'gamma' }], '-beta').map(n => n.uuid), [2]);   // with a kind taken, a minus alone narrows
});
test('a file is asked for by its kind in a plain word or by a type the graph holds; a type said narrows its own kind; other words narrow by name', () => {
  const types = new Set(['pages', 'docx', 'png']), fits = (words, file) => S.fileFits(S.fileAsk(words, types), file);
  assert.strictEqual(S.fileAsk('hello there', types), null);
  assert.strictEqual(S.fileAsk('key findings', types), null);   // no .key file in the graph: plain words
  assert.deepStrictEqual([...S.fileAsk('.key findings', types).types], ['key']);
  assert.strictEqual(S.fileKind('pdf'), 'doc'); assert.strictEqual(S.fileKind('MOV'), 'video'); assert.strictEqual(S.fileKind('zip'), 'file');
  assert.ok(fits('documents', { type: 'pdf', title: 'a' }) && fits('document', { type: 'docx', title: 'a' }) && !fits('documents', { type: 'png', title: 'a' }));
  assert.ok(fits('pdf', { type: 'pdf', title: 'a' }) && !fits('pdf', { type: 'docx', title: 'a' }) && fits('pdfs invoice', { type: 'pdf', title: 'Invoice 12' }) && !fits('pdf invoice', { type: 'pdf', title: 'scan' }));
  assert.ok(fits('documents pages', { type: 'pages', title: 'a' }) && !fits('documents pages', { type: 'docx', title: 'a' }));
  assert.ok(fits('pictures docx', { type: 'png', title: 'a' }) && fits('pictures docx', { type: 'docx', title: 'a' }));
  assert.ok(fits('files', { type: 'zip', title: 'a' }) && fits('photo of sam'.replace(' of', ''), { type: 'png', title: 'Sam at the lake' }));
  assert.strictEqual(S.score({ words: 'scan', asFile: true }, 'pdf').where, 'file');
});
