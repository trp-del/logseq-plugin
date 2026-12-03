/* An export brought into another graph: what it holds, and what bringing it in would do, decided before anything is written.
   No Logseq here (ground/imports.js reads the graph and writes; core/edn.js reads the notation).
   An export is the map Logseq's own "Export page EDN data" writes: :pages-and-blocks (each a :page and its :blocks),
   :classes (the tags it uses) and :properties, each tag and property under its id in the graph it came from.
   What Logseq's own "Import EDN data" does with one, tried in Logseq 2.0.2 on 3 December 2026, and what is done here instead:
     a whole graph's export pasted into an open graph takes that graph's place, all of it      refused, with where it belongs
     a bullet whose id stands in the graph is written over and moved                           it comes in as a copy
     a page brought in twice has its bullets twice, in an order no one chose                   only the bullets not there yet, after the last
     a tag or property of the same name under another id is made a second time                 the one that stands is used
     a link to a page that stands under another id comes in broken                             it points at the page that stands
     a page whose name differs only in capitals is made beside the other                       it is the page that stands
     a value pointing at something in neither graph: "1 validation error(s)", nothing more     the value is left out, and named
   Nothing that stands is ever changed: a page that stands keeps its name, tags and properties, a tag its parents and
   properties, a property its kind and choices; a bullet that stands is never touched.
     shape(map)                 'graph' (a whole graph in the form written for the machine, which takes a graph's place),
                                'bullet' (one bullet), 'pages' (one page, several, or every page of a graph written as
                                pages are), 'ontology' (tags and properties only), 'none'
     understand(text)           the export a text holds: { map, shape }. Throws, in words for the person (plain; then: what to
                                do), where the text is not an export
     wants(map, source)         what must be read from the graph before a plan: { idents, uuids, names, days }
     plan(map, facts, choices, mint)   what bringing it in would do. facts, read from the graph (ground/imports.js facts):
                                { source, today, idents: { ident: thing }, uuids: { uuid: thing }, names: { 'lower name': [thing] },
                                days: { day: thing }, pages: { uuid: { tops: [signature], last } } }; a thing is { kind: 'tag' |
                                'property' | 'page' | 'journal' | 'bullet' | 'other', uuid, title, ident, type, many,
                                choices: [{ uuid, value }] }. choices: { ask key: choice key }, the person's say where one is
                                asked; 'page:*' is said for every page already here that has no say of its own, and omit:
                                [key] leaves those pages out altogether. Answers { stops, asks, news, adds, same, used, lost, broken, files, copies, counts, map,
                                nothing }: stops, why it cannot go ahead; news, what is made (pages, tags, props, and the pages
                                and days only named in a value); adds, the bullets put on pages that stand; same, the pages
                                all here already; used, the tags and properties that stand and are used; asks, what the person may decide (each with the
                                choice in force); map, the export as it will be handed to Logseq, null where nothing is written
     summary(plan, done)        what it would do, in a sentence; done: what it did
     culprits(plan, items)      the pages holding the things Logseq named when it refused: { keys, titles, unknown }
     sign(title, kids)          a bullet with what is under it, as one string: two bullets that read the same sign the same
     after(last, n)             n places in a page's order after the place last, as Logseq writes them
     logged(text, since)        what Logseq's own log says of an import it refused: [{ id, uuid, title, kind, errors:
                                [{ attr, says }] }], [] where it says nothing since that moment (ms)
     explain(item, names)       one of those in everyday words: { words, fix: { uuid, ident, name } | null, leftover };
                                leftover: all that is wrong with it is a mark Logseq itself left there (LEFTOVER), which
                                Logseq's own repair takes off */
(function (root) {
const E = typeof module !== 'undefined' && module.exports ? require('./edn.js') : root.PluginDoor.edn;
const { K, U, isK, isU, isMap, isSet } = E;
const k = { pages: K('pages-and-blocks'), classes: K('classes'), props: K('properties'), page: K('page'), blocks: K('blocks'), title: K('block/title'), uuid: K('block/uuid'), keep: K('build/keep-uuid?'),
  kids: K('build/children'), tags: K('build/tags'), values: K('build/properties'), day: K('build/journal'), inPage: K('build/page'), order: K('block/order'), many: K('db/cardinality'), closed: K('build/closed-values'),
  classProps: K('build/class-properties'), pvalue: K('build/property-value'), value: K('value'), choiceId: K('uuid'), datoms: K('datoms') };
const MANY = K('db.cardinality/many'), ONE = K('db.cardinality/one');
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const plain = (message, then = '') => Object.assign(new Error(message), { plain: true, then });
const low = text => String(text ?? '').trim().toLowerCase();
const n = (count, one, many = one + 's') => count + ' ' + (count === 1 ? one : many);
const quoted = list => list.map(one => '“' + one + '”');
const some = (list, most = 3) => list.slice(0, most).join(', ') + (list.length > most ? ' and ' + (list.length - most) + ' more' : '');
const ours = key => isK(key) && /^(user|plugin)\./.test(key.ns);   // a tag or a property of the person's, or of a plugin's: never one of the app's own
const keyEnding = (map, end) => { for (const key of map.keys()) if (isK(key) && key.k.endsWith(end)) return key; return null; };
const refTo = value => Array.isArray(value) && value.length === 2 && value[0] === k.uuid && isU(value[1]) ? value[1].u : '';
const pageIn = value => Array.isArray(value) && value.length === 2 && value[0] === k.inPage && isMap(value[1]) ? value[1] : null;
const listOf = value => Array.isArray(value) ? value : isSet(value) ? value.items : [];
const TYPES = { default: 'text', number: 'a number', date: 'a date', datetime: 'a date and time', checkbox: 'a checkbox', node: 'a link to a page', url: 'a web address', asset: 'a file' };
const typeWord = type => TYPES[type] || type || 'something else';

function shape(map) {
  if (!isMap(map)) return 'none';
  const typeKey = keyEnding(map, '.export/export-type'), kind = typeKey && isK(map.get(typeKey)) ? map.get(typeKey).k : '';
  if (map.has(k.datoms) || keyEnding(map, '.export/graph-format') || kind === 'graph') return 'graph';
  if (keyEnding(map, '.export/block')) return 'bullet';
  if (listOf(map.get(k.pages)).length) return 'pages';
  if ((isMap(map.get(k.classes)) && map.get(k.classes).size) || (isMap(map.get(k.props)) && map.get(k.props).size)) return 'ontology';
  return 'none';
}
// Every page of a graph, written as pages are (Logseq's :graph-human): planned as any pages, what belongs to the graph itself
// (its files, its settings, its history of values) left behind.
const whole = map => { if (!isMap(map)) return false; const typeKey = keyEnding(map, '.export/export-type'); return (typeKey && isK(map.get(typeKey)) && map.get(typeKey).k === 'graph-human') || !!keyEnding(map, '.export/kv-values') || !!keyEnding(map, '.export/graph-files'); };
function understand(text) {
  let map;
  try { map = E.read(text); }
  catch (error) {
    if (!error?.plain) throw error;
    if (error.empty) throw plain('There is nothing here to import.', 'Copy a page in the other graph first, or paste an export here.');
    throw plain('This is not a Logseq export: ' + error.message + '.', error.cut ? 'It looks cut off. Copy the whole export again.' : 'Copy the export again, all of it and nothing else.');
  }
  const is = shape(map);
  if (is === 'graph') throw plain('This is a whole graph in the form Logseq writes for itself, which cannot be added to another graph.', 'Importing it here would replace everything in this graph, so it is not imported. To add a whole graph’s pages to this one, open that graph and choose “Copy this whole graph to another graph”.');
  if (is === 'none') throw plain(isMap(map) ? 'This holds no pages, tags or properties.' : 'This is not an export: it is not a list of pages, tags and properties.', 'Copy a page in the other graph, or use Logseq’s “Export page EDN data” there.');
  return { map, shape: is };
}

// Every value in an export, a map's keys too, handed to see.
function walk(value, see) {
  see(value);
  if (isMap(value)) for (const [key, item] of value) { walk(key, see); walk(item, see); }
  else if (Array.isArray(value) || isSet(value) || value instanceof E.List) for (const item of Array.isArray(value) ? value : value.items) walk(item, see);
}
// The same export with every keyword, id and string answered by swap (which answers the value to stand in its place).
function rebuilt(value, swap) {
  if (isMap(value)) return new Map([...value].map(([key, item]) => [rebuilt(key, swap), rebuilt(item, swap)]));
  if (Array.isArray(value)) return value.map(item => rebuilt(item, swap));
  if (isSet(value)) return new E.Set(value.items.map(item => rebuilt(item, swap)));
  if (value instanceof E.List) return new E.List(value.items.map(item => rebuilt(item, swap)));
  return swap(value);
}
const binned = holder => isMap(holder.get(k.values)) && !!keyEnding(holder.get(k.values), 'property/deleted-at');
const sign = (title, kids = []) => JSON.stringify([String(title ?? ''), ...kids]);
const signOf = block => sign(block.get(k.title), listOf(block.get(k.kids)).filter(isMap).map(signOf));
const deep = blocks => blocks.reduce((sum, block) => sum + 1 + deep(listOf(block.get(k.kids)).filter(isMap)), 0);

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
// The place after a place in a page's order (a whole step on: what stands after its whole part is let go).
function next(key) {
  if (!key) return 'a0';
  const head = key[0], length = head >= 'a' && head <= 'z' ? head.charCodeAt(0) - 95 : head >= 'A' && head <= 'Z' ? 92 - head.charCodeAt(0) : 0;
  if (!length || length > key.length) return null;
  const digits = key.slice(1, length).split('');
  let carry = true;
  for (let i = digits.length - 1; carry && i >= 0; i--) { const d = DIGITS.indexOf(digits[i]) + 1; if (d < 1) return null; if (d === DIGITS.length) digits[i] = DIGITS[0]; else { digits[i] = DIGITS[d]; carry = false; } }
  if (!carry) return head + digits.join('');
  if (head === 'Z') return 'a' + DIGITS[0];
  if (head === 'z') return null;
  const up = String.fromCharCode(head.charCodeAt(0) + 1);
  if (up > 'a') digits.push(DIGITS[0]); else digits.pop();
  return up + digits.join('');
}
function after(last, count) { const out = []; let at = last; for (let i = 0; i < count; i++) { at = next(at); if (!at) return []; out.push(at); } return out; }

function wants(map, source = '') {
  const idents = new Set(), uuids = new Set(), names = new Set(), days = new Set();
  const named = title => { if (typeof title !== 'string' || !title.trim()) return; names.add(low(title)); for (const more of besides(title, source)) names.add(low(more)); for (const more of aparts(title)) names.add(low(more)); };
  walk(map, value => {
    if (ours(value)) idents.add(value.k);
    else if (isU(value)) uuids.add(value.u);
    else if (typeof value === 'string') for (const found of value.match(UUID) || []) uuids.add(found.toLowerCase());
    else if (isMap(value)) { if (typeof value.get(k.title) === 'string' && !value.has(k.pvalue)) named(value.get(k.title)); if (Number.isFinite(value.get(k.day))) days.add(value.get(k.day)); }
  });
  for (const section of [k.classes, k.props]) if (isMap(map.get(section))) for (const [key, def] of map.get(section)) if (isK(key)) named(isMap(def) && typeof def.get(k.title) === 'string' ? def.get(k.title) : key.name);
  return { idents: [...idents], uuids: [...uuids], names: [...names], days: [...days] };
}
const besides = (title, source) => [1, 2, 3, 4, 5].map(i => title + ' (' + (source ? 'from ' + source : 'imported') + (i > 1 ? ' ' + i : '') + ')');
const aparts = title => [1, 2, 3].map(i => title + ' (imported' + (i > 1 ? ' ' + i : '') + ')');

const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const MINT = {
  uuid() { const c = globalThis.crypto; if (c?.randomUUID) return c.randomUUID(); return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16)); },
  // an id for a new property, in the form the app gives its own: the name made safe, then eight letters of chance
  ident(title) { const safe = String(title).trim().replace(/\s+/g, '-').replace(/[^0-9a-zA-Z*+!_'?<>=-]/g, '').replace(/^(\d)/, 'NUM-$1') || 'property'; let tail = ''; for (let i = 0; i < 8; i++) tail += LETTERS[Math.floor(Math.random() * LETTERS.length)]; return 'user.property/' + safe + '-' + tail; },
};

function plan(given, facts = {}, choices = {}, mint = MINT) {
  const out = { whole: whole(given), omitted: [], recycled: 0, parts: [], stops: [], asks: [], news: { pages: [], tags: [], props: [], named: [], days: [] }, adds: [], same: [], used: { tags: [], props: [] }, lost: [], broken: [], files: [], copies: 0, left: 0, counts: { pages: 0, bullets: 0, tags: 0, props: 0 }, map: null, nothing: false };
  const is = shape(given);
  if (is === 'graph') { out.stops.push({ words: 'This is a whole graph in the form Logseq writes for itself, which cannot be added to another graph.', then: 'Importing it here would replace everything in this graph, so it is not imported.' }); return out; }
  if (is === 'none') { out.stops.push({ words: 'This holds no pages, tags or properties.', then: 'Copy a page in the other graph first.' }); return out; }
  const idents = facts.idents || {}, standing = facts.uuids || {}, byName = facts.names || {}, days = facts.days || {}, pagesHere = facts.pages || {}, source = facts.source || '';
  const stands = uuid => !!uuid && !!standing[uuid];
  const named = (title, kinds) => (byName[low(title)] || []).find(one => kinds.includes(one.kind)) || null;
  const identTo = new Map(), uuidTo = new Map(), dropped = new Set(), wrapped = new Set();
  const matched = new Set();   // the ids of what is used as it stands here: known, though the export never names them
  const link = (from, to) => { if (to) matched.add(to); if (from && to && from !== to) uuidTo.set(from, to); };
  const omit = new Set(Array.isArray(choices.omit) ? choices.omit : []), said = key => choices[key] ?? choices['page:*'];   // pages left out by name; one choice said for every page that is already here

  // One bullet alone goes to the end of today's journal.
  let pab = listOf(given.get(k.pages)).filter(isMap);
  const lone = given.get(keyEnding(given, '.export/block') || k.pvalue);
  if (is === 'bullet' && isMap(lone)) pab = [...pab, new Map([[k.page, new Map([[k.day, facts.today]])], [k.blocks, [lone]]])];
  const classes = isMap(given.get(k.classes)) ? given.get(k.classes) : new Map(), props = isMap(given.get(k.props)) ? given.get(k.props) : new Map();

  // The tags: one that stands (under the same id, or the same name) is used as it is; the others are new.
  const classesOut = new Map(), propsOut = new Map(), tagFound = new Map();
  for (const [key, def] of classes) {
    if (!isMap(def) || !ours(key)) { classesOut.set(key, def); continue; }
    const title = typeof def.get(k.title) === 'string' ? def.get(k.title) : key.name, src = isU(def.get(k.uuid)) ? def.get(k.uuid).u : '';
    const found = (idents[key.k]?.kind === 'tag' && idents[key.k]) || (standing[src]?.kind === 'tag' && standing[src].ident && standing[src]) || named(title, ['tag']);
    if (found) {
      tagFound.set(key, found);
      identTo.set(key, K(found.ident)); link(src, found.uuid);
      classesOut.set(K(found.ident), new Map([[k.title, found.title]]));
      out.used.tags.push({ title: found.title, was: title });
    } else {
      const fresh = new Map(def);
      if (stands(src)) { fresh.delete(k.uuid); fresh.delete(k.keep); out.copies++; }
      classesOut.set(key, fresh); out.news.tags.push(title);
    }
  }
  // The properties: one that stands is used where it holds the same kind of value; where it does not, the person has a say.
  const typeKeyOf = def => keyEnding(def, 'property/type');
  const fits = (def, found) => {
    const typeKey = typeKeyOf(def), type = isK(def.get(typeKey)) ? def.get(typeKey).k : 'default', many = def.get(k.many) === MANY;
    if (type !== (found.type || 'default')) return 'it holds ' + typeWord(type) + ' there and ' + typeWord(found.type || 'default') + ' here';
    if (many && !found.many) return 'it takes several values there and only one here';
    const theirs = listOf(def.get(k.closed)).filter(isMap), mine = found.choices || [];
    if (theirs.length && !mine.length) return 'it has a fixed list of choices there and none here';
    if (!theirs.length && mine.length) return 'it has a fixed list of choices here and none there';
    const missing = theirs.map(one => one.get(k.value)).filter(value => !mine.some(own => String(own.value) === String(value)));
    return missing.length ? some(quoted(missing.map(String))) + (missing.length === 1 ? ' is' : ' are') + ' not among its choices here' : '';
  };
  const use = (key, def, found) => {
    const typeKey = typeKeyOf(def), many = def.get(k.many) === MANY;
    identTo.set(key, K(found.ident)); link(isU(def.get(k.uuid)) ? def.get(k.uuid).u : '', found.uuid);
    for (const own of found.choices || []) matched.add(own.uuid);
    for (const one of listOf(def.get(k.closed)).filter(isMap)) { const own = (found.choices || []).find(c => String(c.value) === String(one.get(k.value))); if (own && isU(one.get(k.choiceId))) link(one.get(k.choiceId).u, own.uuid); }
    if (!many && found.many) wrapped.add(K(found.ident));
    propsOut.set(K(found.ident), new Map([[k.title, found.title], ...(typeKey ? [[typeKey, K(found.type || 'default')]] : []), [k.many, found.many ? MANY : ONE]]));
  };
  for (const [key, def] of props) {
    if (!isMap(def) || !ours(key)) { propsOut.set(key, def); continue; }
    const title = typeof def.get(k.title) === 'string' ? def.get(k.title) : key.name, src = isU(def.get(k.uuid)) ? def.get(k.uuid).u : '';
    const found = (idents[key.k]?.kind === 'property' && idents[key.k]) || (standing[src]?.kind === 'property' && standing[src].ident && standing[src]) || named(title, ['property']);
    const why = found ? fits(def, found) : '';
    if (found && !why) { use(key, def, found); out.used.props.push({ title: found.title, was: title }); continue; }
    const fresh = new Map(def);
    if (found) {
      // apart: a property of its own, named after this one; one made by an earlier import is used again
      const names = aparts(title), again = names.map(name => named(name, ['property'])).find(one => one && !fits(def, one));
      const free = names.find(name => !(byName[low(name)] || []).length) || names[names.length - 1];
      const askKey = 'prop:' + key.k, chosen = choices[askKey] === 'skip' ? 'skip' : 'apart';
      out.asks.push({ key: askKey, kind: 'property', title, words: 'The property “' + title + '” exists in both graphs, but ' + why + '.', chosen,
        choices: [{ key: 'apart', word: again ? 'Use “' + again.title + '”' : 'Import it as a separate property, “' + free + '”', note: again ? 'An earlier import made that property; these values go there.' : '“' + title + '” in this graph is not changed.' }, { key: 'skip', word: 'Skip its values', note: 'Its values are not imported. Everything else is.' }] });
      if (chosen === 'skip') { dropped.add(key); continue; }
      if (again) { use(key, def, again); out.used.props.push({ title: again.title, was: title }); continue; }
      const made = K(mint.ident(free));
      identTo.set(key, made); fresh.set(k.title, free); fresh.delete(k.uuid); fresh.delete(k.keep);
      if (listOf(fresh.get(k.closed)).length) fresh.set(k.closed, listOf(fresh.get(k.closed)).map(one => { if (!isMap(one) || !isU(one.get(k.choiceId))) return one; const id = mint.uuid(); link(one.get(k.choiceId).u, id); return new Map([...one, [k.choiceId, U(id)]]); }));
      propsOut.set(made, fresh); out.news.props.push(free);
      continue;
    }
    if (stands(src)) { fresh.delete(k.uuid); fresh.delete(k.keep); out.copies++; }
    if (listOf(fresh.get(k.closed)).some(one => isMap(one) && isU(one.get(k.choiceId)) && stands(one.get(k.choiceId).u))) fresh.set(k.closed, listOf(fresh.get(k.closed)).map(one => { if (!isMap(one) || !isU(one.get(k.choiceId)) || !stands(one.get(k.choiceId).u)) return one; const id = mint.uuid(); link(one.get(k.choiceId).u, id); return new Map([...one, [k.choiceId, U(id)]]); }));
    propsOut.set(key, fresh); out.news.props.push(title);
  }

  // The pages: which of them stand in this graph (a day, the same id, the same name whatever its capitals).
  const entries = [], tagPages = new Map([...classes].filter(([, def]) => isMap(def) && isU(def.get(k.uuid))).map(one => [one[1].get(k.uuid).u, one]));
  for (const entry of pab) {
    const page = isMap(entry.get(k.page)) ? entry.get(k.page) : new Map(), blocks = listOf(entry.get(k.blocks)).filter(isMap).filter(block => !binned(block));
    if (binned(page)) { out.recycled++; continue; }   // a page in the other graph's Recycle stays there
    const day = Number.isFinite(page.get(k.day)) ? page.get(k.day) : null, src = isU(page.get(k.uuid)) ? page.get(k.uuid).u : '';
    const ofTag = src && page.get(k.title) === undefined && page.get(k.day) === undefined ? tagPages.get(src) || null : null;   // a tag's own page is said by the tag's id alone
    const title = typeof page.get(k.title) === 'string' ? page.get(k.title) : ofTag ? (ofTag[1].get(k.title) ?? ofTag[0].name) : '';
    const hasMore = !!(listOf(page.get(k.tags)).length || (isMap(page.get(k.values)) && page.get(k.values).size));
    let found = null;
    if (day != null) found = days[day] || null;
    else if (ofTag) found = tagFound.get(ofTag[0]) || null;   // the tag's own page is here where the tag is
    else if (src && standing[src] && ['page', 'tag', 'property', 'journal'].includes(standing[src].kind)) found = standing[src];
    else if (title) found = named(title, ['page', 'journal']) || named(title, ['tag']) || named(title, ['property']);
    if (day == null && !title && !src) { out.stops.push({ words: 'A page in it has no name.', then: 'Export the page again in the other graph.' }); continue; }
    const key = 'page:' + (day != null ? day : low(title) || src);
    const beside = !!found && choices[key] === 'beside' && day == null && found.kind === 'page' && !!title;
    if (found) matched.add(found.uuid);
    if (found && !beside) link(src, found.uuid);
    if (omit.has(key)) { out.omitted.push(day != null ? String(day) : title); continue; }
    entries.push({ entry, page, blocks, day, src, title, found, key, beside, hasMore, ofTag: !!ofTag });
  }
  // A page named inside a value: one that stands is pointed at; one that does not comes in with the value.
  const inValues = new Map();
  walk(new Map([[k.pages, pab], [k.classes, classes], [k.props, props]]), value => {
    const inner = pageIn(value); if (!inner) return;
    if (Number.isFinite(inner.get(k.day))) { if (!days[inner.get(k.day)]) out.news.days.push(inner.get(k.day)); return; }
    const title = inner.get(k.title), found = typeof title === 'string' ? named(title, ['page', 'journal']) || named(title, ['tag']) || named(title, ['property']) : null;
    if (found) { inValues.set(value, [k.uuid, U(found.uuid)]); link(isU(inner.get(k.uuid)) ? inner.get(k.uuid).u : '', found.uuid); }
    else if (typeof title === 'string') out.news.named.push(title);
  });

  // Every name as it is called here: tags and properties by the ids they stand under, links by the ids of what stands.
  const swapText = text => uuidTo.size ? text.replace(UUID, found => uuidTo.get(found.toLowerCase()) || found) : text;
  const swap = value => isK(value) ? identTo.get(value) || value : isU(value) ? U(uuidTo.get(value.u) || value.u) : typeof value === 'string' ? swapText(value) : value;
  const renew = value => inValues.has(value) ? inValues.get(value) : isMap(value) ? new Map([...value].map(([key, item]) => [renew(key), renew(item)])) : Array.isArray(value) ? value.map(renew) : isSet(value) ? new E.Set(value.items.map(renew)) : swap(value);
  const droppedNow = new Set([...dropped].map(key => identTo.get(key) || key));

  // What a page or a bullet holds, made safe: a property left out, one value made a list of one, a value pointing nowhere.
  const defined = new Set();
  const holders = [];   // [map, what it is called], for the values looked at once everything coming in is known
  const tidy = (holder, name) => {
    const values = holder.get(k.values);
    holders.push([holder, name]);
    if (!isMap(values)) return;
    for (const [key, value] of [...values]) {
      if (droppedNow.has(key)) { values.delete(key); out.left++; continue; }
      if (wrapped.has(key) && !isSet(value)) values.set(key, new E.Set([value]));
    }
  };
  const bullet = (block, name) => {
    const uuid = isU(block.get(k.uuid)) ? block.get(k.uuid).u : '';
    if (stands(uuid)) { block.delete(k.uuid); block.delete(k.keep); out.copies++; }
    const words = String(block.get(k.title) ?? '') || name;
    const held = block.get(k.values), typeKey = isMap(held) ? keyEnding(held, 'property.asset/type') : null;
    if (typeKey && typeof held.get(typeKey) === 'string') out.files.push(words + '.' + held.get(typeKey));
    tidy(block, words);
    for (const kid of listOf(block.get(k.kids)).filter(isMap)) bullet(kid, words);
    if (isMap(block.get(k.values))) for (const value of block.get(k.values).values()) for (const one of isSet(value) ? value.items : [value]) if (isMap(one) && one.has(k.pvalue)) bullet(one, words);
  };

  const pagesOut = [];
  for (const one of entries) {
    const page = renew(one.page), blocks = one.blocks.map(renew), title = one.title, found = one.found;
    if (found && !one.beside) {
      const called = found.title || title, isDay = one.day != null || found.kind === 'journal';
      if (!blocks.length && !one.hasMore) continue;   // only named, and it stands: nothing to bring
      const here = pagesHere[found.uuid] || { tops: [], last: '' }, has = new Set(here.tops || []);
      const fresh = blocks.filter(block => !has.has(signOf(block)));
      if (blocks.length && !fresh.length) { out.same.push(called); continue; }
      const what = isDay ? 'The journal day ' + called + ' is already in this graph' : found.kind === 'tag' ? '“' + called + '” is a tag in this graph' : found.kind === 'property' ? '“' + called + '” is a property in this graph' : 'The page “' + called + '” is already in this graph';
      const can = [];
      if (fresh.length) can.push({ key: 'add', word: fresh.length === blocks.length ? 'Add the ' + n(fresh.length, 'bullet') + ' to that page' : 'Add only the ' + n(fresh.length, 'bullet') + ' it does not have yet', note: 'They go at the end of the page. Nothing on the page is changed' + (one.hasMore ? ', and neither are its tags or properties' : '') + '.' });
      const free = besides(title, source).find(name => !(byName[low(name)] || []).length);
      if (!isDay && found.kind === 'page' && title && free) can.push({ key: 'beside', word: 'Import it as a separate page, “' + free + '”', note: 'A second page is made. The page already here is not changed.' });
      can.push({ key: 'skip', word: 'Skip this page', note: 'The page already here is not changed.' });
      const chosen = can.some(c => c.key === said(one.key)) ? said(one.key) : fresh.length ? 'add' : 'skip';
      const tail = fresh.length && fresh.length < blocks.length ? ' It already has ' + (blocks.length - fresh.length) + ' of the ' + n(blocks.length, 'bullet') + '.' : !blocks.length ? ' An import never changes a page’s tags or properties.' : '';
      out.asks.push({ key: one.key, kind: 'page', title: called, words: what + '.' + tail, chosen, choices: can });
      if (chosen !== 'add') continue;
      const places = here.last ? after(here.last, fresh.length) : [];
      fresh.forEach((block, i) => { if (places[i]) block.set(k.order, places[i]); bullet(block, called); });
      pagesOut.push(new Map([[k.page, new Map([[k.uuid, U(found.uuid)]])], [k.blocks, fresh]]));
      out.parts.push({ key: one.key, title: called, blocks: fresh });
      out.adds.push({ title: called, uuid: found.uuid, bullets: deep(fresh), of: blocks.length, tops: fresh.length });
      out.counts.bullets += deep(fresh);
      continue;
    }
    let name = title;
    if (one.beside) { name = besides(title, source).find(free => !(byName[low(free)] || []).length) || title + ' (imported)'; page.set(k.title, name); }
    if (stands(one.src) && !one.ofTag) { page.delete(k.uuid); page.delete(k.keep); if (!one.beside) out.copies++; }
    tidy(page, name);
    for (const block of blocks) bullet(block, name);
    pagesOut.push(new Map([[k.page, page], ...(blocks.length || one.entry.has(k.blocks) ? [[k.blocks, blocks]] : [])]));
    out.parts.push({ key: one.key, title: one.day != null ? String(one.day) : name, page, blocks });
    if (one.ofTag) { if (blocks.length) { out.adds.push({ title: name, uuid: one.src, bullets: deep(blocks), of: blocks.length, tops: blocks.length, fresh: true }); out.counts.bullets += deep(blocks); } continue; }
    out.news.pages.push({ title: one.day != null ? String(one.day) : name, day: one.day, bullets: deep(blocks), linked: !blocks.length && !one.hasMore });
    out.counts.bullets += deep(blocks);
  }
  const classesNow = renew(classesOut), propsNow = renew(propsOut);
  for (const key of droppedNow) propsNow.delete(key);
  for (const def of classesNow.values()) { if (!isMap(def)) continue; tidy(def, String(def.get(k.title) ?? '')); if (Array.isArray(def.get(k.classProps))) def.set(k.classProps, def.get(k.classProps).filter(key => !droppedNow.has(key))); }
  for (const def of propsNow.values()) if (isMap(def)) tidy(def, String(def.get(k.title) ?? ''));

  // What is said of a tag or a property must be described, here or in the graph.
  const final = new Map([[k.pages, pagesOut], [k.classes, classesNow], [k.props, propsNow]]);
  const undescribed = new Set();
  walk(pagesOut, value => { if (!isMap(value)) return; for (const tag of listOf(value.get(k.tags))) if (ours(tag) && !classesNow.has(tag)) undescribed.add(tag.name); if (isMap(value.get(k.values))) for (const key of value.get(k.values).keys()) if (ours(key) && !propsNow.has(key)) undescribed.add(key.name); });
  if (undescribed.size) out.stops.push({ words: 'It uses ' + some(quoted([...undescribed])) + ' without describing ' + (undescribed.size === 1 ? 'it' : 'them') + '.', then: 'Part of the export is missing. Export the page again in the other graph.' });
  // A value pointing at what is in neither graph would have the whole import refused: it is left out, and said.
  walk(final, value => { if (isMap(value)) { if (isU(value.get(k.uuid))) defined.add(value.get(k.uuid).u); if (isU(value.get(k.choiceId))) defined.add(value.get(k.choiceId).u); } });
  const known = uuid => defined.has(uuid) || stands(uuid) || matched.has(uuid);
  const titleOf = key => { const def = propsNow.get(key); return isMap(def) && typeof def.get(k.title) === 'string' ? def.get(k.title) : isK(key) ? key.name : String(key); };
  for (const [holder, name] of holders) {
    const values = isMap(holder.get(k.values)) ? holder.get(k.values) : new Map();
    for (const [key, value] of [...values]) {
      const items = isSet(value) ? value.items : [value], kept = items.filter(item => !refTo(item) || known(refTo(item)));
      if (kept.length === items.length) continue;
      out.lost.push({ on: name, property: titleOf(key) });
      if (kept.length && isSet(value)) values.set(key, new E.Set(kept)); else values.delete(key);
    }
    if (!values.size) holder.delete(k.values);   // nothing left under it
    const words = holder.get(k.title);
    if (typeof words === 'string') for (const found of words.matchAll(/(?:\[\[|\(\()([0-9a-f-]{36})(?:\]\]|\)\))/gi)) if (!known(found[1].toLowerCase())) { out.broken.push(words); break; }
  }
  out.news.named = [...new Set(out.news.named)].filter(title => !out.news.pages.some(page => low(page.title) === low(title)));
  out.news.days = [...new Set(out.news.days)].filter(day => !out.news.pages.some(page => page.day === day));
  out.counts.pages = out.news.pages.length + out.news.named.length + out.news.days.length; out.counts.tags = out.news.tags.length; out.counts.props = out.news.props.length;
  if (out.stops.length) return out;
  out.nothing = !pagesOut.length && !out.news.tags.length && !out.news.props.length;
  if (!out.nothing) out.map = new Map([...(pagesOut.length ? [[k.pages, pagesOut]] : []), ...(classesNow.size ? [[k.classes, classesNow]] : []), ...(propsNow.size ? [[k.props, propsNow]] : [])]);
  return out;
}

function summary(made, done = false) {
  if (made.stops.length) return 'This cannot be imported.';
  if (made.nothing) return made.same.length || made.asks.length ? 'There is nothing to import: all of it is already in this graph, or you chose to skip it.' : 'There is nothing in it to import.';
  const here = made.adds.filter(one => !one.fresh), c = made.counts, added = here.reduce((sum, one) => sum + one.bullets, 0), fresh = c.bullets - added;   // a new tag's own page is no page already here
  const onto = here.length === 1 ? '“' + here[0].title + '”' : n(here.length, 'page') + ' already here';
  const parts = [c.pages ? n(c.pages, 'page') + (fresh ? ' with ' + n(fresh, 'bullet') : '') : fresh ? n(fresh, 'bullet') : '', here.length ? n(added, 'bullet') + ' to ' + onto : '', c.tags ? n(c.tags, 'new tag') : '', c.props ? n(c.props, 'new property', 'new properties') : ''].filter(Boolean);
  return (done ? 'Added ' : 'Adds ') + (parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0]) + '.' + (made.omitted.length ? ' ' + n(made.omitted.length, 'page') + ' left out.' : '') + (done ? '' : ' Nothing already in this graph is changed.');
}

/* Logseq's desktop app keeps a log for each graph, and writes there what it found when it refused an import: the line
   "… has N validation error(s)", then the things it calls invalid, in its own notation, each line behind a time and a mark. */
const SAID = /^(\S+) \[stdio\] \[(?:stdout|console\.\w+)\] ?(.*)$/;
function logged(text, since = 0) {
  const lines = String(text ?? '').split('\n');
  let from = -1;
  for (let i = lines.length - 1; i >= 0; i--) { const m = SAID.exec(lines[i]); if (m && /validation error\(s\)/.test(m[2])) { if (Date.parse(m[1]) >= since - 2000) from = i; break; } }
  if (from < 0) return [];
  const body = [];
  for (let i = from + 1; i < lines.length; i++) { const m = SAID.exec(lines[i]); if (!m || /validation error\(s\)/.test(m[2])) break; body.push(m[2]); }
  let list;
  try { list = E.read(body.join('\n')); } catch (error) { return []; }
  const one = (item, key) => item.get(K(key));
  return listOf(list).filter(isMap).map(item => {
    const entity = isMap(one(item, 'entity')) ? one(item, 'entity') : new Map(), errors = isMap(one(item, 'errors')) ? one(item, 'errors') : new Map();
    /* What Logseq says of one thing: under each name, the words; where it tried the thing against several forms (a plain
       bullet, a whiteboard's), the words stand under each form's name. What is said outright counts; of what is said under a
       form, the plain form's ("normal-…") counts, and where there is neither, the form with the least against it. */
    const direct = [], forms = new Map();
    for (const [attr, says] of errors) {
      if (!isMap(says)) { direct.push([attr, listOf(says).map(String)]); continue; }
      const own = [];
      for (const [form, words] of says) { if (typeof form === 'string') forms.set(form, [...(forms.get(form) || []), [attr, listOf(words).map(String)]]); else own.push(...listOf(words).map(String)); }
      if (own.length) direct.push([attr, [...new Set(own)]]);
    }
    const normal = [...forms.keys()].find(form => form.startsWith('normal')), least = [...forms.keys()].sort((a, b) => forms.get(a).length - forms.get(b).length)[0];
    const told = direct.concat(normal ? forms.get(normal) : direct.length || least === undefined ? [] : forms.get(least));
    return { id: Number(one(entity, 'db/id')) || 0, uuid: isU(one(entity, 'block/uuid')) ? one(entity, 'block/uuid').u : '', title: typeof one(entity, 'block/title') === 'string' ? one(entity, 'block/title') : '', ident: isK(one(entity, 'db/ident')) ? one(entity, 'db/ident').k : '',
      kind: isK(one(item, 'dispatch-key')) ? one(item, 'dispatch-key').k : '', errors: told.map(([attr, says]) => ({ attr: isK(attr) ? attr.k : String(attr), says })) };
  });
}
const KINDS = { block: 'bullet', 'normal-page': 'page', page: 'page', journal: 'journal day', class: 'tag', property: 'property', 'property-value-block': 'value', 'closed-value-block': 'choice', 'whiteboard-page': 'whiteboard', 'asset-block': 'file' };
/* A mark Logseq itself leaves on a bullet and then calls invalid (tried in Logseq 2.0.2, 3 December 2026: text pasted into a
   bullet that begins with a paragraph and goes on with a list or a heading leaves its first bullet marked pre-block?, a mark
   of the older file graphs that the newer ones no longer allow). It shows nowhere and does nothing; Logseq's own repair takes
   it off and leaves the bullet as it reads. */
const LEFTOVER = new Set(['block/pre-block?']);
function explain(item, names = {}) {
  const kind = KINDS[item.kind] || 'item', short = item.title.length > 60 ? item.title.slice(0, 59) + '…' : item.title;
  const called = item.title ? 'The ' + kind + ' “' + short + '”' : 'A ' + kind + ' with no text';
  const nameOf = attr => names[attr] || attr.replace(/^.*\//, '').replace(/[-_]/g, ' ');
  if (item.errors.length && item.errors.every(error => LEFTOVER.has(error.attr) && error.says.includes('disallowed key'))) return { words: item.title ? '“' + short + '”' : 'A ' + kind + ' with no text', fix: null, leftover: true };
  const parts = [];
  let fix = null;
  for (const { attr, says } of item.errors) {
    if (says.includes('disallowed key')) { parts.push('has “' + nameOf(attr) + '” set on it, which Logseq does not allow on a ' + kind); if (!fix && item.uuid && /property/.test(attr.split('/')[0])) fix = { uuid: item.uuid, ident: attr, name: nameOf(attr) }; }
    else if (says.includes('missing required key')) parts.push('is missing its ' + nameOf(attr));
    else if (/\/properties$/.test(attr)) parts.push('has a property value of the wrong kind' + (says.length ? ' (Logseq says: ' + says.join('; ') + ')' : ''));
    else parts.push('has something under “' + nameOf(attr) + '” that Logseq does not accept' + (says.length ? ' (it says: ' + says.join('; ') + ')' : ''));
  }
  return { words: called + ' ' + (parts.length ? parts.join(', and ') : 'is not as Logseq expects') + '.', fix, leftover: false };
}

/* The pages that hold the things Logseq named when it refused an import (logged), so that the rest can be imported without
   them: a thing is found by its id where the export says one, else by its words. Answers { keys, titles, unknown }: unknown,
   how many of the things could be traced to no page. */
function culprits(made, items) {
  const byId = new Map(), byWords = new Map();
  const note = (map, key, part) => { if (!key) return; if (!map.has(key)) map.set(key, new Set()); map.get(key).add(part); };
  for (const part of made.parts || []) {
    if (part.page) { note(byId, isU(part.page.get(k.uuid)) ? part.page.get(k.uuid).u : '', part); note(byWords, typeof part.page.get(k.title) === 'string' ? part.page.get(k.title) : '', part); }
    walk(part.blocks, value => { if (isMap(value)) { note(byId, isU(value.get(k.uuid)) ? value.get(k.uuid).u : '', part); note(byWords, typeof value.get(k.title) === 'string' ? value.get(k.title) : '', part); } });
  }
  const hit = new Map();
  let unknown = 0;
  for (const item of items || []) { const parts = byId.get(item.uuid) || byWords.get(item.title); if (!parts) { unknown++; continue; } for (const part of parts) hit.set(part.key, part.title); }
  return { keys: [...hit.keys()], titles: [...hit.values()], unknown };
}

const api = { culprits, shape, understand, wants, plan, summary, sign, after, logged, explain, typeWord, MINT };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).imports = api;
})(typeof window !== 'undefined' ? window : globalThis);
