/* The sentence reader under Auto-fill (the owner, 5 December 2026: the first way of filling read language far better; "this
   new approach needs a lot of improvement"). The reading engine of the plugin's first weeks (31 October to 24 November 2026,
   then called Predictive) is back in core/read-*.js, and this file stands between it and today's Auto-fill:
     read-roles.js    the part each page named in the words plays: set aside ("not Starbucks", "instead of Dr. Patel"), given a
                      part ("referred by", "into", "Sam lent Ana"), or against a property's own name ("Lunch with Sam" is not
                      Bought for); and the part each sum plays (the price, a tip, a fee, a sum only compared with)
     read-dates.js    days and sums in plain words, and which kind of day the words make it (due, set for, a start, an end, done)
     read-propose.js  the rules that put the two together, property by property
     read-names.js, read-schema.js, read-engine.js, read-context.js, read-text.js   what those stand on
   It needs the grammar library (vendor/compromise.js): without it the old reader misreads one sentence in six, so read()
   answers null and core/extract.js reads as it did before.
     ready()      whether the grammar library is there
     read(facts)  facts as core/extract.js takes them, and facts.links (uuid -> node id, the nodes the words link), facts.linked,
                  facts.holds, facts.used ([{ at, end }]: words already read as something else), facts.taken (idents filled)
       -> { values, aside, placed, sum, days }
          values  [{ ident, value, label, how: 'name' | 'money' | 'number' | 'date', said, wait? }] for the empty properties that
                  take a kind of node, a number or a day. wait: read, but not plainly enough to be written unasked.
          aside   the ids of the nodes the words set aside: no other rule may fill them in
          placed  the ids of the nodes given a property
          sum     the price the words leave standing (a tip, a fee, a sum only compared with are not it), or null
          days    the days in the words that stand and that no property took
          A value with price: true is that sum, put in the one number property named for money.
   Not read here yet, though the old reader could: the journal day, the page the bullet is on, the bullet above it, and what
   earlier bullets like this one held. Those need the graph's earlier lines, which are not given to it yet. */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const need = n => node ? require('./read-' + n + '.js') : root.PluginDoor['read' + n[0].toUpperCase() + n.slice(1)];
const Days = node ? require('./days.js') : root.PluginDoor.days;
const engine = need('engine'), names = need('names'), roles = need('roles'), { buildContext } = need('context'), { propose, freeWords } = need('propose');

const ready = () => !!engine.nlpOf();
// What the reader does not read: a block reference, a link with its address, a bare address. Their place is kept.
const UNREAD = /\(\([^)\n]*\)\)|\[[^\[\]\n]*\]\([^)\n]*\)|https?:\/\/\S+/g;
// Rules of the old reader that need the graph's earlier lines or the bullet's place, not given yet.
const LATER = new Set(['page', 'page-wide', 'day', 'guess-day', 'parent', 'untagged', 'alike', 'alike-money']);
const DAY_SAID = { 'words-deadline': 'the day said as due', 'words-scheduled': 'the day said as set', 'words-start': 'the day said as the start', 'words-end': 'the day said as the end',
  'words-completed': 'the day said as done', 'words-name': 'the day after the property’s name', 'words-day': 'the one day in the words', 'words-ahead': 'the day said as an appointment' };
const RECORD = -1;   // stands for the bullet's tags where none are given

function read(facts) {
  if (!ready()) return null;
  const { props = [], held = new Set(), choices = new Map(), names: known = [], tagIndex = new Map(), linked = [], links = new Map(), holds = new Set(), used = [], taken = new Set() } = facts || {};
  const today = (facts && (facts.day || facts.today)) || Days.number(new Date());
  let text = String(facts?.text || '').replace(UNREAD, m => ' '.repeat(m.length));
  for (const one of used) text = text.slice(0, one.at) + ' '.repeat(one.end - one.at) + text.slice(one.end);
  // The graph as the reader takes it: the bullet's properties under its first tag, and every node a property may hold as a page.
  const tags = (facts?.tags || []).length ? facts.tags : [RECORD];
  const fields = props.map((p, i) => ({ id: i + 1, ident: p.ident, title: String(p.title || ''), lower: String(p.title || '').toLowerCase(), type: p.type, many: !!p.many,
    classes: p.type === 'node' ? (p.range || []).map(id => ({ id })) : [], choices: choices.get(p.ident) || [] }));
  const schema = { props: fields, byId: new Map(fields.map(f => [f.id, f])), classProps: new Map([[tags[0], fields.map(f => f.id)]]),
    parentsOf: new Map([...tagIndex].map(([id, tag]) => [id, tag.parents || []])), builtIn: new Set() };
  const uuidOf = new Map([...links].map(([uuid, id]) => [id, String(uuid).toLowerCase()])), pages = new Map();
  for (const one of [...known, ...linked]) {
    const title = String(one.name || '').trim();
    if (title && !pages.has(one.id)) pages.set(one.id, { id: one.id, title, lower: title.toLowerCase(), uuid: uuidOf.get(one.id) || '', tags: (one.tags || []).map(id => ({ id })), isTag: false, aliasOf: null });
  }
  const ctx = buildContext({ schema, pages: [...pages.values()] });
  ctx.today = today;
  const values = new Map(fields.filter(f => held.has(f.ident) || taken.has(f.ident)).map(f => [f.ident, [0]]));
  if (holds.size && values.size) { const [first] = values.keys(); values.set(first, [...holds]); }
  const b = { id: facts?.id ?? 0, uuid: facts?.uuid || '', text, tags, values, parent: null, page: facts?.day ? { id: -3, uuid: '', title: '', day: facts.day, tags: [] } : null };
  const reading = roles.read(ctx, text);
  const aside = new Set(), byPage = new Map();
  for (const m of reading.mentions) byPage.set(m.page, (byPage.get(m.page) ?? true) && !!m.aside);
  for (const [page, out] of byPage) if (out) aside.add(page.id);
  // Whole names written in the words (a name inside a longer one counts only as the longer), and whether a sum has its currency.
  const whole = new Set(names.allNamedIn(freeWords(text), { has: () => true }, ctx, new Set()).map(page => page.id));
  const written = page => /\s/.test(page.title) || new RegExp('(?<![\\p{L}\\p{N}])' + page.title.replace(/[.*+?^$\{\}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}])', 'u').test(text);
  const currency = ctx.reader.sumsInWords(text).length > 0;
  const out = [], placed = new Set();
  for (const piece of propose(ctx, b).pieces) {
    if (String(piece.how).split('+').some(how => LATER.has(how))) continue;
    const prop = props.find(p => p.ident === piece.ident);
    if (!prop) continue;
    if (piece.kind === 'node' && prop.type === 'node') {
      const found = piece.ids.map(id => pages.get(id)).filter(Boolean);
      if (found.length !== piece.ids.length) continue;
      const byLink = piece.how === 'linked' || piece.how === 'linked-part' || piece.how === 'linked-wide';
      // A plain name counts only written whole; a name of one word only as its page writes it ("Water", never "water").
      if (!byLink && !found.every(page => whole.has(page.id) && written(page))) continue;
      for (const page of found) { placed.add(page.id); out.push({ ident: prop.ident, value: page.id, label: page.title, how: 'name', said: `“${page.title}”`, ...(piece.guess && byLink ? { wait: true } : {}) }); }
    } else if (piece.kind === 'number' && prop.type === 'number') {
      const n = Number(piece.ids[0]);
      if (!Number.isFinite(n)) continue;
      out.push({ ident: prop.ident, value: n, label: String(n), how: currency ? 'money' : 'number', said: currency ? 'the sum in the words' : 'the number in the words', ...(currency ? {} : { wait: true }), ...(piece.how === 'words-money' ? { price: true } : {}) });
    } else if (piece.kind === 'day' && prop.type === 'date' && piece.day) {
      out.push({ ident: prop.ident, value: piece.day, label: Days.short(piece.day, today), how: 'date', said: DAY_SAID[piece.how] || 'the day in the words', ...(piece.how === 'words-ahead' ? { wait: true } : {}) });
    }
  }
  // What is left standing and unplaced, for what the notes written before have taught (core/extract.js, byCue): the price
  // (never a tip, a fee, or a sum only compared with), and the days no property took (never a day set aside for another).
  const sums = roles.sums(ctx, text, fields.filter(f => f.type === 'number')), base = facts?.day || today;
  const days = ctx.reader.daysInWords(roles.standingDays(ctx.reader, text, base), base).filter(day => !out.some(v => v.how === 'date' && v.value === day));
  return { values: out, aside, placed, sum: sums.any ? sums.main : null, days };
}
const api = { ready, read };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).reader = api;
})(typeof window !== 'undefined' ? window : globalThis);
