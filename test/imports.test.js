// node --test test/imports.test.js     An export read (core/edn.js) and what bringing it in would do (core/imports.js), without Logseq.
const test = require('node:test'), assert = require('node:assert/strict');
const E = require('../core/edn.js'), I = require('../core/imports.js');
const { K, U } = E;
const A = '0a000003-0000-4000-8000-000000000018', MINE = '6b10f09b-1e0c-4017-a807-fbd3d04d4e7d', B = '6b10ed4b-5ada-4ef7-b94c-2fc8376d232d', TAG = '6b10ed4b-cd0e-4ed3-a8e9-47dd91a23d82';
// As Logseq's "Export page EDN data" wrote a page with a link, a tag and a task (3 December 2026).
const TRIP = `{:pages-and-blocks
 [{:page {:block/title "Alex Rivera", :block/uuid #uuid "${A}", :build/keep-uuid? true}}
  {:page {:block/title "Trip notes"},
   :blocks
   [{:block/title "Met [[${A}]] at the station"}
    {:block/title "Book the hotel", :build/tags #{:logseq.class/Task}, :build/properties {:logseq.property/status :logseq.property/status.todo}}
    {:block/title "Plan the route #[[${TAG}]]", :build/tags #{:user.class/Travel-S8T8m_ZQ}, :build/children [{:block/title "By train"}]}]}],
 :classes {:user.class/Travel-S8T8m_ZQ {:block/title "Travel", :block/uuid #uuid "${TAG}", :build/keep-uuid? true}},
 :logseq.db.sqlite.export/export-type :page}`;
const map = text => I.understand(text).map;
const out = made => E.write(made.map).replace(/\s+/g, ' ');
const page = (uuid, title, more = {}) => ({ kind: 'page', uuid, title, ident: '', ...more });

test('EDN is read and written back the same, and Transit both ways, with the short codes Logseq writes', () => {
  const value = E.read(TRIP);
  assert.equal(E.write(E.read(E.write(value))), E.write(value));
  assert.equal(E.write(E.fromTransit(E.toTransit(value))), E.write(value));
  const coded = E.fromTransit('["^ ","~:pages-and-blocks",[["^ ","~:page",["^ ","~:block/title","Basic page"],"~:blocks",[["^ ","^2","First bullet"]]]],"~:logseq.db.sqlite.export/export-type","^1"]');
  assert.equal(coded.get(K('pages-and-blocks'))[0].get(K('blocks'))[0].get(K('block/title')), 'First bullet');
  assert.equal(coded.get(K('logseq.db.sqlite.export/export-type')), K('page'));
  assert.equal(E.toTransit(new Map([[K('a'), new E.Set(['~x', U(A)])]])), `["^ ","~:a",["~#set",["~~x","~u${A}"]]]`);
});
test('text that is not an export is refused in words that say what to do', () => {
  assert.throws(() => I.understand('{:pages-and-blocks [{:page {:block/title "T"'), error => error.plain && /ends before/.test(error.message) && /cut off/.test(error.then));
  assert.throws(() => I.understand('   '), error => error.plain && /nothing here/.test(error.message));
  assert.throws(() => I.understand('{:a 1}'), error => error.plain && /no pages, tags or properties/.test(error.message));
  assert.throws(() => I.understand('hello there'), error => error.plain);
});
test('a whole graph in the form that takes a graph’s place is refused; one written as pages is planned as pages, its settings left behind', () => {
  assert.throws(() => I.understand('{:logseq.db.sqlite.export/graph-format :datoms, :datoms [[1 :block/title "x"]]}'), error => error.plain && /whole graph/.test(error.message) && /replace everything in this graph/.test(error.then) && /Copy this whole graph/.test(error.then));
  assert.equal(I.plan(E.read('{:datoms []}'), {}).map, null);
  const text = '{:pages-and-blocks [{:page {:block/title "One"} :blocks [{:block/title "a"}]} {:page {:block/title "Two"} :blocks [{:block/title "b"}]} {:page {:build/journal 20261203} :blocks [{:block/title "c"}]}], :logseq.db.sqlite.export/kv-values [{:db/ident :logseq.kv/graph-uuid :kv/value 1}], :logseq.db.sqlite.export/graph-files [{:file/path "logseq/config.edn"}], :logseq.db.sqlite.export/export-type :graph-human}';
  const here = 'bbbbbbbb-0000-4000-8000-000000000009', facts = { names: { two: [page(here, 'Two')] }, days: { 20261203: { kind: 'journal', uuid: MINE, title: 'Dec 3rd, 2026' } }, pages: { [here]: { tops: [], last: '' }, [MINE]: { tops: [], last: '' } } };
  const made = I.plan(map(text), facts);
  assert.deepEqual([made.whole, made.news.pages.map(one => one.title), made.adds.map(one => one.title), made.asks.length], [true, ['One'], ['Two', 'Dec 3rd, 2026'], 2]);
  assert.ok(!out(made).includes('kv-values') && !out(made).includes('graph-files') && !out(made).includes('export-type'));
  // one choice said for every page already here; pages left out by name; the pages holding what Logseq named
  const skipped = I.plan(map(text), facts, { 'page:*': 'skip' });
  assert.deepEqual([skipped.adds.length, skipped.asks.map(ask => ask.chosen), I.summary(skipped)], [0, ['skip', 'skip'], 'Adds 1 page with 1 bullet. Nothing already in this graph is changed.']);
  assert.deepEqual(I.culprits(made, [{ uuid: '', title: 'a' }, { uuid: '', title: 'b' }, { uuid: '', title: 'nowhere' }]), { keys: ['page:one', 'page:two'], titles: ['One', 'Two'], unknown: 1 });
  const without = I.plan(map(text), facts, { omit: ['page:one'] });
  assert.deepEqual([without.omitted, without.news.pages.length, I.summary(without)], [['One'], 0, 'Adds 2 bullets to 2 pages already here. 1 page left out. Nothing already in this graph is changed.']);
});
test('into a graph that has none of it, all of it comes in as it is', () => {
  const made = I.plan(map(TRIP), {});
  assert.deepEqual([made.counts, made.asks.length, made.news.tags], [{ pages: 2, bullets: 4, tags: 1, props: 0 }, 0, ['Travel']]);
  assert.equal(I.summary(made), 'Adds 2 pages with 4 bullets and 1 new tag. Nothing already in this graph is changed.');
  assert.ok(out(made).includes(`[[${A}]]`));
});
test('a page and a tag that stand under other ids are used as they stand: links point at them, no second one is made', () => {
  const tag = { kind: 'tag', uuid: 'aaaaaaaa-0000-4000-8000-000000000001', title: 'travel', ident: 'user.class/travel-OWN' };
  const made = I.plan(map(TRIP), { names: { 'alex rivera': [page(MINE, 'Alex Rivera')], travel: [tag] }, uuids: {} });
  const text = out(made);
  assert.ok(text.includes(`Met [[${MINE}]] at the station`) && !text.includes(A));
  assert.ok(text.includes(':user.class/travel-OWN') && !text.includes('Travel-S8T8m_ZQ') && text.includes(`#[[${tag.uuid}]]`));
  assert.deepEqual([made.news.tags, made.used.tags, made.news.pages.map(one => one.title)], [[], [{ title: 'travel', was: 'Travel' }], ['Trip notes']]);
  assert.equal(E.write(made.map.get(K('classes'))).trim(), '{:user.class/travel-OWN {:block/title "travel"}}');   // named, nothing of it said again
});
test('a page that stands: only the bullets not there yet, after its last one, and nothing on it changed', () => {
  const here = 'bbbbbbbb-0000-4000-8000-000000000001';
  const facts = { names: { 'trip notes': [page(here, 'Trip notes')] }, uuids: {}, pages: { [here]: { tops: [I.sign(`Met [[${A}]] at the station`), I.sign('Book the hotel near the river')], last: 'a4' } } };
  const made = I.plan(map(TRIP), facts);
  assert.deepEqual(made.adds, [{ title: 'Trip notes', uuid: here, bullets: 3, of: 3, tops: 2 }]);
  assert.deepEqual([made.asks[0].chosen, made.asks[0].choices.map(one => one.key)], ['add', ['add', 'beside', 'skip']]);
  const entry = made.map.get(K('pages-and-blocks')).find(one => one.get(K('blocks'))?.length);
  assert.equal(E.write(entry.get(K('page'))).trim(), `{:block/uuid #uuid "${here}"}`);
  assert.deepEqual(entry.get(K('blocks')).map(block => [block.get(K('block/title')).slice(0, 14), block.get(K('block/order'))]), [['Book the hotel', 'a5'], ['Plan the route', 'a6']]);
  assert.equal(I.summary(made), 'Adds 1 page, 3 bullets to “Trip notes” and 1 new tag. Nothing already in this graph is changed.');
  // every bullet there already: nothing is asked, nothing is written for the page
  const all = I.plan(map(TRIP), { ...facts, names: { ...facts.names, 'alex rivera': [page(A, 'Alex Rivera')], travel: [{ kind: 'tag', uuid: TAG, title: 'Travel', ident: 'user.class/Travel-S8T8m_ZQ' }] }, pages: { [here]: { tops: map(TRIP).get(K('pages-and-blocks'))[1].get(K('blocks')).map(block => I.sign(block.get(K('block/title')), (block.get(K('build/children')) || []).map(kid => I.sign(kid.get(K('block/title')))))), last: 'a2' } } });
  assert.deepEqual([all.nothing, all.same, all.map], [true, ['Trip notes'], null]);
  // beside: a second page under another name, the one here untouched; left out: nothing of it
  const beside = I.plan(map(TRIP), { ...facts, source: 'Demo' }, { 'page:trip notes': 'beside' });
  assert.deepEqual(beside.news.pages.map(one => one.title), ['Alex Rivera', 'Trip notes (from Demo)']);
  assert.equal(I.plan(map(TRIP), facts, { 'page:trip notes': 'skip' }).adds.length, 0);
});
test('a name that differs only in capitals is the page that stands, and a page in the Recycle is no page to add to', () => {
  const made = I.plan(map(TRIP), { names: { 'alex rivera': [page(MINE, 'ALEX RIVERA')] } });
  assert.deepEqual(made.news.pages.map(one => one.title), ['Trip notes']);
  const recycled = I.plan(map(TRIP), { uuids: { [A]: { kind: 'other', uuid: A, title: 'Alex Rivera' } } });   // its id is taken: it comes in as a copy under a new one
  assert.equal(recycled.copies, 1);
  assert.ok(!E.write(recycled.map.get(K('pages-and-blocks'))[0]).includes('block/uuid'));
});
test('a bullet whose id stands in the graph comes in as a copy: what stands is never written over', () => {
  const text = `{:pages-and-blocks [{:page {:block/title "Elsewhere"} :blocks [{:block/title "Imposter" :block/uuid #uuid "${B}" :build/keep-uuid? true}]}]}`;
  const made = I.plan(map(text), { uuids: { [B]: { kind: 'bullet', uuid: B, title: 'My own note' } } });
  assert.equal(made.copies, 1);
  assert.ok(!out(made).includes(B));
});
test('a value pointing at what is in neither graph is left out and named; a link in words is only named', () => {
  const text = `{:properties {:user.property/friend-A {:logseq.property/type :node :db/cardinality :db.cardinality/one :block/title "Friend"}} :pages-and-blocks [{:page {:block/title "P"} :blocks [{:block/title "points nowhere ((${B}))" :build/properties {:user.property/friend-A [:block/uuid #uuid "${A}"]}}]}]}`;
  const made = I.plan(map(text), {});
  assert.deepEqual([made.lost, made.broken.length], [[{ on: `points nowhere ((${B}))`, property: 'Friend' }], 1]);
  assert.ok(!out(made).includes('build/properties'));
  assert.equal(I.plan(map(text), { uuids: { [A]: page(A, 'Alex') } }).lost.length, 0);   // it stands here: kept
  // a value pointing at a page that is here under another id points at that page, and is kept
  const named = `{:properties {:user.property/friend-A {:logseq.property/type :node :db/cardinality :db.cardinality/one :block/title "Friend"}} :pages-and-blocks [{:page {:block/title "Alex" :block/uuid #uuid "${A}" :build/keep-uuid? true}} {:page {:block/title "P"} :blocks [{:block/title "x" :build/properties {:user.property/friend-A [:block/uuid #uuid "${A}"]}}]}]}`;
  const kept = I.plan(map(named), { names: { alex: [page(MINE, 'Alex')] } });
  assert.deepEqual([kept.lost, out(kept).includes(`:user.property/friend-A [:block/uuid #uuid "${MINE}"]`)], [[], true]);
});
test('a property of the same name that holds another kind of value: brought in apart, or its values left out; the one here stays', () => {
  const text = '{:properties {:user.property/Auto-pay-O6 {:logseq.property/type :checkbox :db/cardinality :db.cardinality/one :block/title "Auto-pay"}} :classes {:user.class/Bills-e {:block/title "Bills" :build/class-properties [:user.property/Auto-pay-O6]}} :pages-and-blocks [{:page {:block/title "Electricity" :build/tags #{:user.class/Bills-e} :build/properties {:user.property/Auto-pay-O6 true}}}]}';
  const mine = { kind: 'property', uuid: 'cccccccc-0000-4000-8000-000000000001', title: 'Auto-pay', ident: 'user.property/Auto-pay-MINE', type: 'default', many: false, choices: [] };
  const mint = { ident: title => 'user.property/' + title.replace(/\W+/g, '-') + 'NEW', uuid: () => 'dddddddd-0000-4000-8000-000000000001' };
  const apart = I.plan(map(text), { names: { 'auto-pay': [mine] } }, {}, mint);
  assert.match(apart.asks[0].words, /exists in both graphs, but it holds a checkbox there and text here/);
  assert.deepEqual([apart.asks[0].chosen, apart.news.props], ['apart', ['Auto-pay (imported)']]);
  assert.ok(out(apart).includes(':user.property/Auto-pay-imported-NEW true') && !out(apart).includes('Auto-pay-MINE') && !out(apart).includes('Auto-pay-O6'));
  const skip = I.plan(map(text), { names: { 'auto-pay': [mine] } }, { 'prop:user.property/Auto-pay-O6': 'skip' }, mint);
  assert.deepEqual([skip.left, skip.news.props], [1, []]);
  assert.ok(!out(skip).includes('Auto-pay'));
  // the same kind: used as it stands, under its id here; one value where it takes several is handed as a list of one
  const same = I.plan(map(text), { names: { 'auto-pay': [{ ...mine, type: 'checkbox', many: true }] } });
  assert.deepEqual([same.asks.length, same.used.props], [0, [{ title: 'Auto-pay', was: 'Auto-pay' }]]);
  assert.ok(out(same).includes(':user.property/Auto-pay-MINE #{true}'));
});
test('a property with set choices is used where every choice is one of those here, by the choice that stands', () => {
  const text = '{:properties {:user.property/Freq-R {:logseq.property/type :default :db/cardinality :db.cardinality/one :block/title "Frequency" :build/closed-values [{:value "Monthly" :uuid #uuid "0a000004-0000-4000-8000-000000000001"}]}} :pages-and-blocks [{:page {:block/title "E" :build/properties {:user.property/Freq-R [:block/uuid #uuid "0a000004-0000-4000-8000-000000000001"]}}}]}';
  const own = { kind: 'property', uuid: 'cccccccc-0000-4000-8000-000000000002', title: 'Frequency', ident: 'user.property/Freq-OWN', type: 'default', many: false, choices: [{ uuid: 'eeeeeeee-0000-4000-8000-000000000001', value: 'Monthly' }, { uuid: 'eeeeeeee-0000-4000-8000-000000000002', value: 'Yearly' }] };
  const made = I.plan(map(text), { names: { frequency: [own] }, uuids: { 'eeeeeeee-0000-4000-8000-000000000001': { kind: 'other' } } });
  assert.ok(out(made).includes(':user.property/Freq-OWN [:block/uuid #uuid "eeeeeeee-0000-4000-8000-000000000001"]') && !out(made).includes('closed-values'));
  assert.match(I.plan(map(text), { names: { frequency: [{ ...own, choices: [own.choices[1]] }] } }).asks[0].words, /“Monthly” is not among its choices here/);
});
test('one bullet alone goes to the end of today’s journal; what a page names but does not describe stops it', () => {
  const lone = I.plan(map('{:logseq.db.sqlite.export/block {:block/title "Alone"}, :pages-and-blocks [], :logseq.db.sqlite.export/export-type :block}'), { today: 20261203, days: { 20261203: { kind: 'journal', uuid: MINE, title: 'Dec 3rd, 2026' } }, pages: { [MINE]: { tops: [], last: '' } } });
  assert.deepEqual(lone.adds.map(one => [one.title, one.bullets]), [['Dec 3rd, 2026', 1]]);
  const torn = I.plan(map('{:pages-and-blocks [{:page {:block/title "T"} :blocks [{:block/title "x" :build/tags #{:user.class/Nope-1}}]}]}'), {});
  assert.deepEqual([torn.map, /Nope-1/.test(torn.stops[0].words)], [null, true]);
});
test('places after the last one in a page’s order, as Logseq writes them', () => {
  assert.deepEqual([I.after('a0', 3), I.after('az', 2), I.after('a0V', 1), I.after('Zz', 1), I.after('', 2), I.after('?', 2)], [['a1', 'a2', 'a3'], ['b00', 'b01'], ['a1'], ['a0'], ['a0', 'a1'], []]);
});
test('what Logseq’s log says of a refused import is read, and said in everyday words', () => {
  const at = '2026-12-03T04:42:31.039Z', line = text => `${at} [stdio] [stdout] ${text}`;
  const log = [`${at} [info] [frontend.worker.db-core] {:db-worker/init-service {:graph "g"}, :line 1051}`, `${at} [stdio] [console.error] Imported EDN has 2 validation error(s)`,
    line('[{:entity'), line('  {:db/id 234,'), line(`   :block/uuid #uuid "${B}",`), line('   :block/title "odd one"},'), line('  :dispatch-key :block,'), line('  :errors'), line('  {:logseq.property/hide?'), line('   {"normal-block" ["disallowed key"],'), line('    "whiteboard-block" ["disallowed key"]},'), line('   :block/order {"whiteboard-block" ["disallowed key"]}}}'),
    line(' {:entity {:db/id 215, :block/title "a bullet"}, :dispatch-key :block, :errors {:block/properties {0 ["should be a boolean" "should be a boolean"]}, :block/order {"whiteboard-block" ["disallowed key"]}}}]')].join('\n');
  const items = I.logged(log, Date.parse(at));
  assert.deepEqual(items.map(item => [item.id, item.uuid, item.errors]), [[234, B, [{ attr: 'logseq.property/hide?', says: ['disallowed key'] }]], [215, '', [{ attr: 'block/properties', says: ['should be a boolean'] }]]]);
  assert.deepEqual(I.explain(items[0], { 'logseq.property/hide?': 'Hide?' }), { words: 'The bullet “odd one” has “Hide?” set on it, which Logseq does not allow on a bullet.', fix: { uuid: B, ident: 'logseq.property/hide?', name: 'Hide?' }, leftover: false });
  assert.deepEqual(I.explain(items[1]), { words: 'The bullet “a bullet” has a property value of the wrong kind (Logseq says: should be a boolean).', fix: null, leftover: false });
  // the mark Logseq itself leaves on the first line of pasted text: said by the bullet's words alone, and marked as one its own repair takes off
  const pasted = I.logged([`${at} [stdio] [console.error] Imported EDN has 1 validation error(s)`, line(`[{:entity {:db/id 240, :block/uuid #uuid "${B}", :block/title "**The short version:** you cannot get it back"}, :dispatch-key :block, :errors {:block/pre-block? {"normal-block" ["disallowed key"], "whiteboard-block" ["disallowed key"]}, :block/order {"whiteboard-block" ["disallowed key"]}}}]`)].join('\n'), Date.parse(at));
  assert.deepEqual(I.explain(pasted[0]), { words: '“**The short version:** you cannot get it back”', fix: null, leftover: true });
  assert.deepEqual(I.logged(log, Date.parse(at) + 60000), []);   // said before the import asked about: not this one's
});
