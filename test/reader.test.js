// node --test test/     The sentence reader under Auto-fill (core/reader.js and core/read-*.js), read through core/extract.js as
// the plugin reads a bullet. The two sets of hand-labelled sentences (test/reader/) are the measure it was built against.
const test = require('node:test'), assert = require('node:assert/strict');
const { extract } = require('../core/extract.js'), reader = require('../core/reader.js');
const DAY = 20261118;   // a Wednesday
// A pretend graph: tags, the properties each gives, and the pages of each tag.
const TAGS = ['Purchase', 'Transfer', 'Bill payment', 'Loan', 'Consultation', 'Procedure', 'Task', 'Meeting', 'Account', 'Merchant', 'Person', 'Doctor', 'Place', 'Bills'];
const tagId = name => 10 + TAGS.indexOf(name);
const PROPS = [
  { title: 'Merchant', type: 'node', accepts: ['Merchant'], on: ['Purchase'] }, { title: 'Paid with', type: 'node', accepts: ['Account'], on: ['Purchase'] },
  { title: 'Bought for', type: 'node', accepts: ['Person'], on: ['Purchase'] }, { title: 'Amount', type: 'number', on: ['Purchase', 'Transfer', 'Bill payment', 'Loan'] },
  { title: 'Tip', type: 'number', on: ['Purchase'] }, { title: 'Discount', type: 'number', on: ['Purchase'] },
  { title: 'From account', type: 'node', accepts: ['Account'], on: ['Transfer'] }, { title: 'To account', type: 'node', accepts: ['Account'], on: ['Transfer'] },
  { title: 'Fee', type: 'number', on: ['Transfer'] }, { title: 'Bill', type: 'node', accepts: ['Bills'], on: ['Bill payment'] },
  { title: 'Payment Source', type: 'node', accepts: ['Account'], on: ['Bill payment'] }, { title: 'Due date', type: 'date', on: ['Bill payment', 'Task'] },
  { title: 'Paid on', type: 'date', on: ['Bill payment'] }, { title: 'Lender', type: 'node', accepts: ['Person'], on: ['Loan'] },
  { title: 'Borrower', type: 'node', accepts: ['Person'], on: ['Loan'] }, { title: 'Repay by', type: 'date', on: ['Loan'] },
  { title: 'Provider', type: 'node', accepts: ['Doctor'], on: ['Consultation'] }, { title: 'Referred by', type: 'node', accepts: ['Doctor'], on: ['Consultation'] },
  { title: 'Accompanied by', type: 'node', accepts: ['Person'], many: true, on: ['Consultation'] }, { title: 'Location', type: 'node', accepts: ['Place'], on: ['Consultation', 'Procedure'] },
  { title: 'Performed by', type: 'node', accepts: ['Doctor'], on: ['Procedure'] }, { title: 'Ordered by', type: 'node', accepts: ['Doctor'], on: ['Procedure'] },
  { title: 'Assignee', type: 'node', accepts: ['Person'], on: ['Task'] }, { title: 'Requested by', type: 'node', accepts: ['Person'], on: ['Task'] },
  { title: 'Organizer', type: 'node', accepts: ['Person'], on: ['Meeting'] }, { title: 'Attendees', type: 'node', accepts: ['Person'], many: true, on: ['Meeting'] },
].map(p => ({ ident: 'p/' + p.title.toLowerCase().replace(/\s+/g, '-'), title: p.title, type: p.type, range: (p.accepts || []).map(tagId), many: !!p.many, on: p.on }));
const PAGES = Object.entries({ Account: ['Chase Checking', 'Ally Savings', 'Amex Gold'], Merchant: ['Blue Bottle', 'Starbucks', 'Target'], Person: ['Sam Ortiz', 'Ana Ruiz', 'Ben Okafor', 'Chloe Martin', 'Ruth Okoro'],
  Doctor: ['Dr. Mei Chen', 'Dr. Raj Patel'], Place: ['Northgate Clinic'], Bills: ['Electric bill'] }).flatMap(([tag, names]) => names.map(name => ({ name, tags: [tagId(tag)] })))
  .map((page, i) => ({ ...page, id: 1000 + i, isPage: true, uuid: `00000000-0000-4000-8000-${String(1000 + i).padStart(12, '0')}` }));
const tagIndex = new Map(TAGS.map(name => [tagId(name), { id: tagId(name), parents: [] }]));
const byName = new Map(PAGES.map(page => [page.name.toLowerCase(), page])), byId = new Map(PAGES.map(page => [page.id, page]));
// A bullet as the graph keeps it: a link is [[the page's uuid]].
function read(tag, words, more = {}) {
  const props = PROPS.filter(p => p.on.includes(tag)), linked = [], links = new Map();
  const text = words.replace(/\[\[([^\]]+)\]\]/g, (whole, name) => { const page = byName.get(name.toLowerCase()); if (!page) return whole; if (!linked.includes(page)) linked.push(page); links.set(page.uuid, page.id); return `[[${page.uuid}]]`; });
  return { props, got: extract({ id: 1, text, tags: [tagId(tag)], props, held: new Set(), names: PAGES, tagIndex, choices: new Map(), today: DAY, day: DAY, linked, links, ...more }) };
}
// What was read, by the property's title: a page by its name (several sorted), a number, a day.
function filled({ props, got }, only = () => true) {
  const out = {};
  for (const v of got.filter(only)) { const p = props.find(one => one.ident === v.ident); if (p.type === 'node') (out[p.title] ||= []).push(byId.get(v.value)?.name ?? v.value); else out[p.title] = v.value; }
  for (const k of Object.keys(out)) if (Array.isArray(out[k])) out[k].sort();
  return out;
}
const same = (want, got) => Array.isArray(got) ? [].concat(want).sort().join('|') === got.join('|') : want === got;
function judge(want, got) {
  const missed = Object.keys(want).filter(k => !(k in got)), wrong = [...Object.keys(want).filter(k => k in got && !same(want[k], got[k])), ...Object.keys(got).filter(k => !(k in want))];
  return { missed, wrong };
}

test('the grammar library is there', () => assert.equal(reader.ready(), true));
for (const [set, unasked] of [['sentences', 79], ['fresh', 67]]) {
  test(`the ${set} set: every sentence is read whole, nothing wrong; what is written unasked is never wrong`, () => {
    const sentences = require(`./reader/${set}.js`);
    let written = 0;
    for (const s of sentences) {
      const got = read(s.t, s.s), offered = judge(s.w, filled(got)), auto = judge(s.w, filled(got, v => v.auto));
      assert.deepEqual(offered, { missed: [], wrong: [] }, `${s.t}: ${s.s}`);
      assert.deepEqual(auto.wrong, [], `written unasked, ${s.t}: ${s.s}`);
      if (!auto.missed.length) written++;
    }
    assert.equal(written, unasked, 'the sentences whose every value is written unasked (the rest wait as suggestions)');
  });
}
test('a page the words set aside fills nothing, by any rule', () => {
  assert.deepEqual(filled(read('Purchase', 'Coffee at [[Blue Bottle]], not [[Starbucks]], $6')), { Merchant: ['Blue Bottle'], Amount: 6 });
  // Not through where it went before either (the habit rule of core/extract.js).
  const went = new Map([[byName.get('starbucks').id, new Map([['p/merchant', 5]])]]);
  assert.deepEqual(filled(read('Purchase', 'Not [[Starbucks]] today', { went })), {});
});
test('a link is read as the page it is, with the part the words give it', () => {
  assert.deepEqual(filled(read('Transfer', 'Deposited $250 into [[Chase Checking]]')), { 'To account': ['Chase Checking'], Amount: 250 });
  assert.deepEqual(filled(read('Consultation', 'Referred by [[Dr. Raj Patel]]')), { 'Referred by': ['Dr. Raj Patel'] });
});
test('a sum beside links keeps its place: the links stand as words', () => {
  assert.deepEqual(filled(read('Transfer', 'Moved $90 to [[Ally Savings]] rather than [[Amex Gold]]')), { 'To account': ['Ally Savings'], Amount: 90 });
});
test('two names for a property that holds several are both read, each knowing the other', () => {
  const { got } = read('Meeting', 'Met [[Ben Okafor]] and [[Chloe Martin]]');
  assert.deepEqual(got.map(v => [v.ident, byId.get(v.value).name, v.with.map(id => byId.get(id).name)]), [['p/attendees', 'Ben Okafor', ['Chloe Martin']], ['p/attendees', 'Chloe Martin', ['Ben Okafor']]]);
});
test('a plain name counts only written whole, and a name of one word only as its page writes it', () => {
  assert.deepEqual(filled(read('Purchase', 'Bought a bottle of water, $2')), { Amount: 2 });        // one word of "Blue Bottle" names nothing
  assert.deepEqual(filled(read('Purchase', 'missed the target by $5')), { Amount: 5 });            // "target" is not Target
  assert.deepEqual(filled(read('Purchase', 'Target run, $31.20')), { Merchant: ['Target'], Amount: 31.2 });
});
test('a property that takes two kinds of page is not a wide one: a name still fills it', () => {
  const props = [{ ident: 'p/billed-by', title: 'Billed by', type: 'node', range: [tagId('Merchant'), tagId('Person')] }, { ident: 'p/amount', title: 'Dollar Amount', type: 'number' }];
  const got = extract({ text: 'Paid Starbucks $4', props, names: PAGES, tagIndex, today: DAY });
  assert.deepEqual(got.map(v => [v.ident, v.value, v.auto]), [['p/billed-by', byName.get('starbucks').id, true], ['p/amount', 4, true]]);
});
test('words already read as something else, a link with its address, and a block reference are not read again', () => {
  const props = [{ ident: 'p/amount', title: 'Amount', type: 'number' }, { ident: 'p/order', title: 'Order Number', type: 'default' }];
  assert.deepEqual(extract({ text: 'order 2024-11 [receipt](https://shop.example/$99) ((6600aa00-0000-4000-8000-000000000001))', props, today: DAY }).map(v => [v.ident, v.value]), [['p/order', '2024-11']]);
});
