/* Three ideas for filling a bullet's properties, none a language model, replayed on the person's own notes in the order they were
   written (the owner, 16 December 2026: "Yes, test them", of the three the origin count favoured: reading what is written,
   copying from what is around the bullet, deciding first whether a property is filled at all). It was a command run once, in
   0.96.0 (tag v0.96.0: beside/replay.js, and ground/read.js replayNotes, which read the notes). Pure: no Logseq here.

   A note (as replayNotes read it):
     { words, text, held: { prop: [{ key, name, day? }] }, kinds, under: { prop: tag }, given: [prop], at (when it was made), day,
       links: { prop: [key] }, up: { prop: [key] }, upLinks: { prop: [key] }, sides: { prop: [key] } }
   words: its own words, its links taken out; text: the same with the links' names; links, upLinks: the pages it and its parent
   link that may be the property's value (a day for a date, a page of the kind the property takes); up: what its parent holds in
   the property; sides: what the bullets beside it, made before it, hold, the latest first. names: { prop: [{ key, name, made }] },
   the pages and choices a property may hold, and when each was made.

   Each bullet is answered from the bullets made before it alone, and only then learned from. Nothing here was set by trying it on
   the owner's notes: a place to look is trusted by how often its first answer was right so far, for that tag and property, leaning on
   the same kind of property while there is little to go by (as if 3 answers more had gone that way), and half and half at first.
     replay(notes, names, { pause }) -> rows; tally(rows) -> counts; report(counts, { title, lines }) -> Markdown, numbers only */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const X = node ? require('../core/extract.js') : root.PluginDoor.extract;

const KINDS = [['node', 'page link'], ['number', 'number'], ['date', 'date'], ['choice', 'choice'], ['text', 'text']], TICK = 'yes/no', LEAN = 3;
// The places looked in, by the idea they belong to: read (1), around (2), before (what earlier bullets held: today's yardsticks).
const READ = ['read'], AROUND = ['link', 'side', 'day', 'up', 'upLink'], BEFORE = ['twin', 'last', 'most'], PLACES = [...READ, ...AROUND, ...BEFORE];
const WAYS = [['most', 'The most common value so far', ['most']], ['last', 'The value used last', ['last']], ['twin', 'The nearest earlier bullet', ['twin']],
  ['reading', '1. Reading what is written', READ], ['around', '2. Copying from around the bullet', AROUND], ['both', '1 and 2 together', [...READ, ...AROUND]], ['all', '1 and 2, then what earlier bullets held', PLACES]];
const PLACE_NAMES = { read: 'Written in the words', link: 'A page the bullet links', side: 'The bullet beside it', day: 'The journal day', up: "The parent's value", upLink: 'A page the parent links' };

const number = w => /^\$?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(w) ? String(Number(w.replace(/[$,]/g, ''))) : w;
const tokens = text => String(text ?? '').toLowerCase().replace(/[“”"'’`]/g, '').split(/\s+/).map(w => number(w.replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}]+$/gu, ''))).filter(Boolean);
const clean = text => tokens(text).join(' ');
const light = w => w.length >= 5 ? w.replace(/(?:ing|ed|(?<!s)s)$/, '') : w;
const uniq = list => [...new Set(list)];
// Whether the words (as tokens) hold the name: as it is, or (five letters or more) one slip away, split or run together.
function says(t, name) {
  const n = tokens(name), whole = n.join('');
  if (!whole) return false;
  if (` ${t.join(' ')} `.includes(` ${n.join(' ')} `)) return true;
  if (whole.length < 5 || /^[\d.]+$/.test(whole)) return false;
  for (let i = 0; i < t.length; i++) for (let k = Math.max(1, n.length - 1); k <= n.length + 1 && i + k <= t.length; k++) if (X.slips(t.slice(i, i + k).join(''), whole) < 2) return true;
  return false;
}
// What the bullet's own words say for a property of this kind, the likeliest first: days, amounts (one with its $ before a bare
// number; none that is part of a day or a time), or the names the property may hold, the longest first.
function reads(n, kind, names) {
  if (kind === 'date') return uniq(X.dates(n.words, n.day || n.made).map(d => `d${d.value}`));
  if (kind === 'number') {
    let rest = String(n.words); const out = X.money(rest).map(m => `number:${clean(m.value)}`);
    for (const d of X.dates(rest, n.day || n.made).sort((a, b) => b.at - a.at)) rest = rest.slice(0, d.at) + ' ' + rest.slice(d.end);
    for (const w of rest.split(/\s+/)) { const bare = w.replace(/^[($]+|[.,;:!?)]+$/g, ''); if (/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(bare)) out.push(`number:${clean(bare)}`); }
    return uniq(out);
  }
  const t = tokens(n.words);
  return t.length ? uniq(names.filter(one => says(t, one.name)).sort((a, b) => b.name.length - a.name.length).map(one => one.key)) : [];
}

async function replay(notes, names = {}, { pause } = {}) {
  const ordered = [...notes].sort((a, b) => a.at - b.at), rows = [], df = new Map(), byTag = new Map(), past = new Map(), used = new Map(), trust = new Map(), fills = new Map();
  let turn = 0, since = Date.now();
  const at = (map, key, make) => map.get(key) || map.set(key, make()).get(key);
  const good = key => at(trust, key, () => ({ right: 0, n: 0 }));
  const surer = (place, kind, pair) => { const k = good(`${place}|${kind}`), p = good(`${place}|${pair}`); return (p.right + LEAN * (k.right + 1) / (k.n + 2)) / (p.n + LEAN); };
  const rate = key => at(fills, key, () => ({ yes: 0, n: 0 }));
  for (const n of ordered) {
    if (pause && Date.now() - since > 12) { await pause(); since = Date.now(); }
    const set = new Set(tokens(n.text).map(light)), idf = w => Math.log((turn + 2) / ((df.get(w) || 0) + 1)), norm = s => { let q = 0; for (const w of s) q += idf(w) ** 2; return Math.sqrt(q) || 1; }, own = norm(set), learn = [];
    const near = new Map();   // tag -> its earlier bullets, the most alike first (those sharing no word left out)
    const alike = tag => at(near, tag, () => (byTag.get(tag) || []).map(one => { let dot = 0; for (const w of set) if (one.set.has(w)) dot += idf(w) ** 2; return { one, sim: dot / (own * norm(one.set)) }; }).filter(x => x.sim > 0).sort((a, b) => b.sim - a.sim || b.one.turn - a.one.turn));
    for (const p of n.given) {
      const kind = n.kinds[p]; if (kind === TICK) continue;
      const tag = n.under[p], pair = `${tag}|${p}`, before = past.get(pair) || { uses: new Map(), last: [] }, truths = uniq((n.held[p] || []).map(v => v.key));
      const known = [...(names[p] || []).filter(one => one.made < n.at), ...(used.get(p) || new Map()).values()];
      const found = {
        read: reads(n, kind, known), link: n.links[p] || [], side: uniq(n.sides[p] || []), day: kind === 'date' && n.day ? [`d${n.day}`] : [], up: n.up[p] || [], upLink: n.upLinks[p] || [],
        // the nearest bullet alone has the first word, empty or not, as in the comparison of 0.89.0; the next ones after it only offer
        twin: (() => { const list = alike(tag).slice(0, 3); return list.length && list[0].one.held[p]?.length ? uniq(list.flatMap(x => (x.one.held[p] || []).map(v => v.key))) : []; })(),
        last: before.last, most: [...before.uses].sort((a, b) => b[1].n - a[1].n || b[1].turn - a[1].turn).map(([k]) => k),
      };
      const sure = Object.fromEntries(PLACES.map(place => [place, surer(place, kind, pair)])), by = {};
      for (const [key, , places] of WAYS) {
        const score = new Map();   // two places that agree make a value surer than either alone
        for (const place of places) found[place].slice(0, 3).forEach((v, i) => score.set(v, 1 - (1 - (score.get(v) || 0)) * (1 - sure[place] / (i + 1))));
        const list = [...score].sort((a, b) => b[1] - a[1]).slice(0, 3);
        by[key] = list.length ? { list: list.map(([v]) => v), sure: list[0][1] } : null;
      }
      // Filled at all? How often it was so far; then the same, told apart by whether 1 or 2 finds something in the words or a link.
      const told = found.read.length || found.link.length ? 'told' : 'not', r = rate(pair), rk = rate(`kind|${kind}`), rt = rate(`${pair}|${told}`), usual = (r.yes + LEAN * (rk.yes + 1) / (rk.n + 2)) / (r.n + LEAN), finds = (rt.yes + LEAN * usual) / (rt.n + LEAN);
      rows.push({ kind, filled: truths.length > 0, turn, linking: !!n.linking, usual: usual >= .5, finds: finds >= .5, by: Object.fromEntries(WAYS.map(([k]) => [k, by[k] && { ok: truths.includes(by[k].list[0]), top: by[k].list.some(v => truths.includes(v)), sure: by[k].sure }])),
        places: Object.fromEntries([...READ, ...AROUND].map(place => [place, found[place].length ? truths.includes(found[place][0]) : null])) });
      learn.push(() => {
        for (const r of [rate(pair), rate(`kind|${kind}`), rate(`${pair}|${told}`)]) { r.n++; if (truths.length) r.yes++; }
        if (!truths.length) return;
        for (const place of PLACES) if (found[place].length) for (const key of [`${place}|${kind}`, `${place}|${pair}`]) { const g = good(key); g.n++; if (truths.includes(found[place][0])) g.right++; }
        const b = at(past, pair, () => ({ uses: new Map(), last: [] })); b.last = truths;
        for (const k of truths) b.uses.set(k, { n: (b.uses.get(k)?.n || 0) + 1, turn });
        if (kind !== 'number' && kind !== 'date') for (const v of n.held[p]) at(used, p, () => new Map()).set(v.key, v);
      });
    }
    for (const one of learn) one();
    for (const w of set) df.set(w, (df.get(w) || 0) + 1);
    for (const tag of new Set(Object.values(n.under))) at(byTag, tag, () => []).push({ set, held: n.held, turn });
    turn++;
  }
  return rows;
}

function tally(rows) {
  const filled = rows.filter(r => r.filled), turns = [...new Set(filled.map(r => r.turn))].sort((a, b) => a - b), middle = turns[Math.floor(turns.length / 2)] ?? 0;
  const groups = { all: filled, linking: filled.filter(r => r.linking), not: filled.filter(r => !r.linking), later: filled.filter(r => r.turn >= middle), ...Object.fromEntries(KINDS.map(([k]) => [k, filled.filter(r => r.kind === k)])) };
  const ways = Object.fromEntries(WAYS.map(([key]) => {
    const said = filled.filter(r => r.by[key]).sort((a, b) => b.by[key].sure - a.by[key].sure), half = said.slice(0, Math.ceil(said.length / 2));
    return [key, { first: Object.fromEntries(Object.entries(groups).map(([g, list]) => [g, list.filter(r => r.by[key]?.ok).length])), top: filled.filter(r => r.by[key]?.top).length, said: said.length, half: half.length, halfRight: half.filter(r => r.by[key].ok).length,
      onEmpty: rows.filter(r => !r.filled && r.by[key]).length, onEmptyKept: rows.filter(r => !r.filled && r.by[key] && r.finds).length, rightKept: filled.filter(r => r.by[key]?.ok && r.finds).length }];
  }));
  const beats = (a, b) => filled.filter(r => r.by[a]?.ok && !r.by[b]?.ok).length;
  return { sizes: Object.fromEntries(Object.entries(groups).map(([g, list]) => [g, list.length])), empty: rows.length - filled.length, ways, against: { best: beats('all', 'twin'), twin: beats('twin', 'all') },
    places: Object.fromEntries([...READ, ...AROUND].map(p => [p, { said: filled.filter(r => r.places[p] !== null).length, right: filled.filter(r => r.places[p]).length, onEmpty: rows.filter(r => !r.filled && r.places[p] !== null).length }])),
    fill: Object.fromEntries(['usual', 'finds'].map(k => [k, { right: rows.filter(r => r[k] === r.filled).length, missed: filled.filter(r => !r[k]).length, wrongly: rows.filter(r => !r.filled && r[k]).length }])) };
}

function report(t, { title, lines = [] } = {}) {
  const pct = (a, b) => b ? `${Math.round(100 * a / b)}%` : '–', of = (a, b) => `${a} of ${b} (${pct(a, b)})`, all = t.sizes.all, slots = all + t.empty;
  const cols = [['page link', 'node'], ['number', 'number'], ['date', 'date'], ['choice', 'choice'], ['text', 'text'], ['bullet links a page', 'linking'], ['bullet links none', 'not'], ['later half', 'later']].filter(([, k]) => t.sizes[k]);
  return [`# ${title}`, '', ...lines, '',
    `Properties holding a value: ${all}; left empty: ${t.empty}. Each was answered from the bullets made before it alone.`, '',
    '| Way | First guess right | Right among three offered | Had a guess | Right in its surest half |', '|---|---|---|---|---|',
    ...WAYS.map(([k, name]) => { const w = t.ways[k]; return `| ${name} | ${w.first.all} (${pct(w.first.all, all)}) | ${w.top} (${pct(w.top, all)}) | ${w.said} (${pct(w.said, all)}) | ${of(w.halfRight, w.half)} |`; }), '',
    'First guess right, apart:', '', `| Way | ${cols.map(([name, k]) => `${name} (${t.sizes[k]})`).join(' | ')} |`, `|---|${cols.map(() => '---').join('|')}|`,
    ...WAYS.map(([k, name]) => `| ${name} | ${cols.map(([, g]) => `${t.ways[k].first[g]} (${pct(t.ways[k].first[g], t.sizes[g])})`).join(' | ')} |`), '',
    `Right where the nearest earlier bullet was wrong: the last way ${t.against.best}; the other way round: ${t.against.twin}.`, '',
    'Each place looked in, by itself:', '', '| Place | Had a guess | Its first guess right | Had a guess where the property was left empty |', '|---|---|---|---|',
    ...Object.entries(t.places).map(([p, c]) => `| ${PLACE_NAMES[p]} | ${c.said} | ${c.right} (${pct(c.right, c.said)}) | ${c.onEmpty} |`), '',
    '3. Filled or empty, told before the value:', '', '| Way | Right | Filled, said empty | Empty, said filled |', '|---|---|---|---|',
    `| Always empty | ${of(t.empty, slots)} | ${all} | 0 |`,
    ...[['usual', 'As it mostly was so far'], ['finds', 'The same, and whether 1 or 2 finds something']].map(([k, name]) => `| ${name} | ${of(t.fill[k].right, slots)} | ${t.fill[k].missed} | ${t.fill[k].wrongly} |`), '',
    `All three together (the last of both tables): ${t.ways.all.rightKept} first guesses right of ${all} (${pct(t.ways.all.rightKept, all)}), and a guess offered on ${t.ways.all.onEmptyKept} of the ${t.empty} left empty (${t.ways.all.onEmpty} without idea 3).`].join('\n');
}

const api = { WAYS, KINDS, replay, tally, report, reads, clean };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).replay = api;
})(typeof window !== 'undefined' ? window : globalThis);
