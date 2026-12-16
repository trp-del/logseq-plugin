/* Where the values a person filled came from, counted (the owner, 16 December 2026, after the report "Math for filling notes
   without LLMs": before a way of filling is built, see where the values live). It was a command run once on the owner's notes, in
   0.93.0 and 0.94.0 (git show 28be589: beside/origins.js, and ground/read.js originNotes, which read the notes). Pure: no Logseq here.

   A note (as originNotes read it):
     { words, links: [key], parent: { links: [key], held: { prop: [key] } } | null, around: [key], sides: { prop: [{ key, before }] },
       day, held: { prop: [{ key, name, day? }] }, kinds: { prop: kind }, under: { prop: tag }, given: [prop], at: [day, made] }
   words: its own words, the links in them taken out; links: the pages it links, its own tags left out; parent: the bullet (or
   page) it sits right under (bullet: true for a bullet); around: that parent itself and its page; sides: what the bullets
   beside it, under the same parent, hold; day: its journal day, or 0; under: the tag each property is counted under. A key
   says which value it is: the same page, day, number or words give the same key.

   Every value is put in the first of STEPS that holds, in their order (the owner's). A linked page's name is not counted as the
   bullet's own words, or every linked page would be taken for a written one; how many more would be is said apart (nameLinked).
     origins(notes) -> the counts; report(counts, { title, lines }) -> them as Markdown, numbers only: no words, no names; tags
   and properties are "tag 1", "property 3", numbered by how many bullets hold them. */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const X = node ? require('../core/extract.js') : root.PluginDoor.extract;

const STEPS = [['words', "Written in the bullet's words"], ['link', 'A page the bullet links'], ['parent', "A page its parent links, or its parent's value"],
  ['side', 'The same value in a bullet beside it'], ['day', 'The journal day'], ['repeat', 'A repeat: used before, same tag and property'], ['new', 'New: none of these']];
const KINDS = [['node', 'page link'], ['number', 'number'], ['date', 'date'], ['choice', 'choice'], ['text', 'text']], TICK = 'yes/no';

const number = w => /^\$?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(w) ? String(Number(w.replace(/[$,]/g, ''))) : w;
const tokens = text => String(text ?? '').toLowerCase().replace(/[“”"'’`]/g, '').split(/\s+/).map(w => number(w.replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}]+$/gu, ''))).filter(Boolean);
const clean = text => tokens(text).join(' ');
// Whether the words hold the name: as it is, or (five letters or more) one slip away, split or run together.
function says(words, name) {
  const t = tokens(words), n = tokens(name), whole = n.join('');
  if (!whole) return false;
  if (` ${t.join(' ')} `.includes(` ${n.join(' ')} `)) return true;
  if (whole.length < 5 || /^[\d.]+$/.test(whole)) return false;
  for (let i = 0; i < t.length; i++) for (let k = Math.max(1, n.length - 1); k <= n.length + 1 && i + k <= t.length; k++) if (X.slips(t.slice(i, i + k).join(''), whole) < 2) return true;
  return false;
}
const written = (n, v, kind) => kind === TICK ? false : kind === 'date' ? X.dates(n.words, n.day || n.at[0]).some(d => d.value === v.day) : says(n.words, v.name);

function origins(notes) {
  const blank = () => ({ slots: 0, empty: 0, never: 0, values: 0, once: 0, steps: Object.fromEntries(STEPS.map(([k]) => [k, 0])), nameLinked: 0, sideBefore: 0, around: 0,
    again: { n: 0, last: 0, most: 0, either: 0 }, seen: { n: 0, last: 0, most: 0, either: 0 } });
  const kinds = {}, pairs = new Map(), past = new Map(), ordered = [...notes].sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1]);
  const kindOf = k => kinds[k] ||= blank();
  const pairOf = (n, p) => { const key = `${n.under[p]}|${p}`; return pairs.get(key) || pairs.set(key, { tag: n.under[p], prop: p, kind: n.kinds[p], uses: new Map(), ...blank() }).get(key); };
  for (const n of ordered) for (const p of n.given) {
    const all = [kindOf(n.kinds[p]), pairOf(n, p)], add = (what, by = 1) => { for (const c of all) c[what] += by; }, values = n.held[p] || [];
    if (!values.length) { add('empty'); continue; }
    add('slots');
    const key = `${n.under[p]}|${p}`, before = past.get(key) || past.set(key, { uses: new Map(), last: new Set(), turn: 0 }).get(key), uses = all[1].uses;
    // the most common value so far; of two as common, the one used last
    let most = null; for (const [k, u] of before.uses) if (!most || u.n > most.n || u.n === most.n && u.turn > most.turn) most = { k, ...u };
    for (const v of values) {
      add('values'); uses.set(v.key, (uses.get(v.key) || 0) + 1);
      const side = (n.sides[p] || []).filter(s => s.key === v.key), used = before.uses.has(v.key);
      const step = written(n, v, n.kinds[p]) ? 'words' : n.links.includes(v.key) ? 'link'
        : n.parent && (n.parent.links.includes(v.key) || (n.parent.held[p] || []).includes(v.key)) ? 'parent'
        : side.length ? 'side' : v.day && v.day === n.day ? 'day' : used ? 'repeat' : 'new';
      for (const c of all) c.steps[step]++;
      if (step === 'side' && side.some(s => s.before)) add('sideBefore');
      if ((step === 'repeat' || step === 'new') && n.around.includes(v.key)) add('around');
      if (step !== 'words' && n.links.includes(v.key)) add('nameLinked');
      if (used) for (const c of all) for (const at of step === 'repeat' ? [c.again, c.seen] : [c.seen]) { const last = before.last.has(v.key), top = most.k === v.key; at.n++; if (last) at.last++; if (top) at.most++; if (last || top) at.either++; }
    }
    before.turn++; before.last = new Set(values.map(v => v.key));
    for (const k of before.last) before.uses.set(k, { n: (before.uses.get(k)?.n || 0) + 1, turn: before.turn });
  }
  for (const pair of pairs.values()) { const once = [...pair.uses.values()].filter(k => k === 1).length; pair.once = once; kindOf(pair.kind).once += once; if (!pair.slots) { pair.never = pair.empty; kindOf(pair.kind).never += pair.empty; } }
  const sum = (a, b) => { for (const k of Object.keys(b)) if (typeof b[k] === 'number') a[k] = (a[k] || 0) + b[k]; else sum(a[k] ||= {}, b[k]); return a; };
  const all = KINDS.reduce((a, [k]) => kinds[k] ? sum(a, kinds[k]) : a, blank());
  return { all, kinds, pairs: [...pairs.values()], bullets: notes.length, linking: notes.filter(n => n.links.length).length, under: notes.filter(n => n.parent?.bullet).length,
    underLinking: notes.filter(n => n.parent?.bullet && n.parent.links.length).length, either: notes.filter(n => n.links.length || n.parent?.bullet && n.parent.links.length).length, onDay: notes.filter(n => n.day).length };
}

function report(t, { title, lines = [] } = {}) {
  const pct = (a, b) => b ? `${Math.round(100 * a / b)}%` : '–', both = (a, b) => `${a} (${pct(a, b)})`;
  const cols = [['all', t.all], ...KINDS.filter(([k]) => t.kinds[k]).map(([k, name]) => [name, t.kinds[k]])];
  const row = (name, cell) => `| ${name} | ${cols.map(([, c]) => cell(c)).join(' | ')} |`;
  const head = first => [`| ${first} | ${cols.map(([name]) => name).join(' | ')} |`, `|---|${cols.map(() => '---').join('|')}|`];
  const out = [`# ${title}`, '', ...lines, '',
    `Tagged bullets: ${t.bullets}. Linking a page: ${both(t.linking, t.bullets)}. Under another bullet: ${both(t.under, t.bullets)}; under one that links a page: ${both(t.underLinking, t.bullets)}. Linking a page, or under a bullet that does: ${both(t.either, t.bullets)}. On a journal day: ${both(t.onDay, t.bullets)}.`, '',
    'Where each value came from: the first of these that holds, in this order.', '', ...head('Step'),
    ...STEPS.map(([k, name], i) => row(`${i + 1}. ${name}`, c => both(c.steps[k], c.values))), row('Values', c => c.values), '',
    ...head('Filled and empty'), row('Properties filled', c => both(c.slots, c.slots + c.empty)), row('Properties empty', c => both(c.empty, c.slots + c.empty)), row('Empty, of a property never filled under its tag', c => c.never),
    row('Values seen only once (the chance the next is new)', c => both(c.once, c.values)), '',
    ...head('Repeats (step 6)'), row('Repeats', c => c.again.n), row('The one used last', c => both(c.again.last, c.again.n)), row('The most common so far', c => both(c.again.most, c.again.n)), row('Either of the two', c => both(c.again.either, c.again.n)), '',
    ...head('Every value used before, whatever its step'), row('Used before', c => both(c.seen.n, c.values)), row('The one used last', c => both(c.seen.last, c.seen.n)), row('The most common so far', c => both(c.seen.most, c.seen.n)), row('Either of the two', c => both(c.seen.either, c.seen.n)), '',
    `Step 1 reads the words the bullet has beside its links; ${t.all.nameLinked} more values are the name of a page it links. Of step 4, the bullet beside it was written earlier for ${both(t.all.sideBefore, t.all.steps.side)}. Of steps 6 and 7, the value is the page the bullet is on, or the bullet it is under, for ${t.all.around}.`];
  const tick = t.kinds[TICK];
  if (tick) out.push('', `Tick boxes are left out of all the counts above: ${tick.slots} ticked or unticked, ${tick.empty} never touched.`);
  // Numbered by how many bullets hold them, so a number says nothing of a name.
  const shown = t.pairs.filter(p => p.slots && p.kind !== TICK), number = key => { const n = new Map(); for (const p of shown) n.set(p[key], (n.get(p[key]) || 0) + p.slots); return new Map([...n].sort((a, b) => b[1] - a[1]).map(([k], i) => [k, i + 1])); };
  const tag = number('tag'), prop = number('prop'), name = new Map(KINDS);
  out.push('', 'By tag and property (steps 1 to 7 as above):', '', `| Tag | Property | Kind | Filled | Empty | Values | Seen once | ${STEPS.map((_, i) => i + 1).join(' | ')} |`, `|${'---|'.repeat(7 + STEPS.length)}`,
    ...shown.sort((a, b) => tag.get(a.tag) - tag.get(b.tag) || prop.get(a.prop) - prop.get(b.prop)).map(p => `| tag ${tag.get(p.tag)} | property ${prop.get(p.prop)} | ${name.get(p.kind)} | ${p.slots} | ${p.empty} | ${p.values} | ${p.once} | ${STEPS.map(([k]) => p.steps[k]).join(' | ')} |`));
  return out.join('\n');
}

const api = { STEPS, KINDS, origins, report, says, clean };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).origins = api;
})(typeof window !== 'undefined' ? window : globalThis);
