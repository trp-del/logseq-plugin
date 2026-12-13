/* Auto-filling a bullet: what its plain words say for the empty properties its tags give it, offered and never written here.
   No Logseq here. Every value is a proposal for the person to accept (write/ never writes one unasked); what Sure values
   answers for certain (core/sure.js, from links, the page, the journal day) is left to it.
   (The owner, 2 December 2026: "extract from the bullets the information for properties ... formalizes the bullet into a unit
   for databases"; rules first, by the property's type, with history from earlier nodes; a property that holds any node is
   read from links only, until its range is narrowed.)
     extract(facts) -> [{ ident, value, label, how, at, end, level, sensitive? }]
       facts.text      the bullet's words as stored (links as [[uuid]], which are not read here)
       facts.props     [{ ident, title, type: 'number' | 'date' | 'node' | 'checkbox' | 'default' …, range: [tag id], many }]
       facts.held      Set of idents already holding a value: never offered
       facts.choices   ident -> [{ raw, text }], a property's set choices
       facts.names     [{ id, name, tags: [tag id] }]: the nodes a plain name may mean
       facts.tagIndex  as core/tags.js takes it
       facts.today     today as Logseq keeps a day (20261202)
       facts.day       the journal day the bullet is written on, 0 for none: "today" and "yesterday" are said from it
       facts.last      ident -> { value, label }: what the last node of these tags held (history); offered only where nothing
                       in the words answers
       facts.described { props: ident -> words, values: value -> words }: descriptions, for reading by meaning
       facts.seen      ident -> { value: [words] }: the words of earlier bullets holding each value (newest first), for meaning
       facts.rulesOnly read by the plainer rules alone, without the sentence reader (as up to 0.42.4)
     how: 'label' | 'money' | 'date' | 'name' | 'cue' | 'choice' | 'id' | 'email' | 'meaning' | 'last'; level: 'likely', or 'last' for history.
     meaning (core/meaning.js): a page a narrowed range holds, or a set choice, read from words that do not name it ("electric
     bill" for Electricity), with rests: the words it rests on. Read after names and before history; never filled unasked.
     at/end: where in the text the value was read (none for history). sensitive: an identifier or address, never to be logged.
     spelled: a name read with one slip, as it was typed.
     auto: read plainly enough to be filled as the bullet is left (the owner, 2 December 2026, choice C): not history, not a name
     read with a slip, not an amount without its $; those wait as temporary suggestions. */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const Days = node ? require('./days.js') : root.PluginDoor.days, T = node ? require('./tags.js') : root.PluginDoor.tags, M = node ? require('./meaning.js') : root.PluginDoor.meaning, Reader = node ? require('./reader.js') : root.PluginDoor.reader;
const LINKED = /#?\[\[[^\]\n]*\]\]|\(\([^)\n]*\)\)|\[[^\]\n]*\]\([^)\n]*\)|https?:\/\/\S+/g;
const blank = text => String(text || '').replace(LINKED, m => ' '.repeat(m.length));   // links keep their place, unread
const low = text => String(text || '').toLowerCase();
const esc = text => text.replace(/[.*+?^$\{\}()|[\]\\]/g, '\\$&');
const titleWords = prop => low(prop.title).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length > 1 && !/^(the|of|and|by|no|number)$/.test(w));
// A property's own words just before a place in the text ("refund $40", "completed nov 4") say which property it is.
const named = (text, at, prop) => { const before = low(text.slice(Math.max(0, at - 30), at)); return titleWords(prop).some(w => w.length > 2 && before.includes(w)); };
const pick = (text, at, open) => { if (open.length === 1) return open[0]; const by = open.filter(prop => named(text, at, prop)); return by.length === 1 ? by[0] : null; };

const MONEY = /(?<![\w.])(?:\$\s?(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?|(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?\s?(?:usd|dollars)\b)/gi;
// An amount without its $ counts only with cents and a word of paying just before it ("refund of 12.99", "pd … 97.10").
const PAYING = /\b(paid|pd|pay|payment|refund(?:ed)?|charged?|cost|fee|bill(?:ed)?|amount|owe[sd]?)\b/i;
const BARE = /(?<![\w.$\/-])(\d{1,3}(?:,\d{3})+|\d+)\.(\d{2})(?![\w.\/-])/g;
function money(text) {
  const out = [...String(text).matchAll(MONEY)].map(m => ({ value: Number(((m[1] || m[3]) + (m[2] || m[4] || '')).replace(/,/g, '')), at: m.index, end: m.index + m[0].length, label: m[0] }));
  for (const m of String(text).matchAll(BARE)) if (!out.some(o => m.index < o.end && o.at < m.index + m[0].length) && PAYING.test(text.slice(Math.max(0, m.index - 25), m.index))) out.push({ value: Number(m[1].replace(/,/g, '') + '.' + m[2]), at: m.index, end: m.index + m[0].length, label: m[0], bare: true });
  return out.sort((a, b) => a.at - b.at);
}
// A day said without its year is in this year; said after a word that looks ahead ("due", "ends", "renews"), in a month
// already past, it is next year's (the owner, 2 December 2026: "only if the month has already passed").
const AHEAD = /\b(due|ends?|ending|expires?|expiring|renews?|renewing|until|till|starts?|starting|next|upcoming|scheduled|by)\b[^.;]*$/i;
const yearOf = (m, today, before) => { const year = Math.floor(today / 10000); return AHEAD.test(before) && m < Math.floor(today / 100) % 100 ? year + 1 : year; };
function dates(text, today) {
  const words = [...String(text).matchAll(/\S+/g)], out = [];
  for (let i = 0; i < words.length; i++) {
    const w = low(words[i][0]).replace(/[.,;:!?]+$/, ''), near = { today: 0, tomorrow: 1, yesterday: -1 }[w];
    const iso = w.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), slash = w.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?$/);   // 12/1: month first, as amounts here are in dollars
    let day = 0, len = 1;
    if (near != null) day = Days.shift(today, near);
    else if (iso) day = Days.real(+iso[1], +iso[2], +iso[3]);
    else if (slash) { const y = slash[3] ? (slash[3].length === 2 ? 2000 + +slash[3] : +slash[3]) : yearOf(+slash[1], today, text.slice(Math.max(0, words[i].index - 25), words[i].index)); day = Days.real(y, +slash[1], +slash[2]); }
    else { const got = Days.said(words.map(x => x[0]), i); if (got && got.d) { day = Days.real(got.y || yearOf(got.m, today, text.slice(Math.max(0, words[i].index - 25), words[i].index)), got.m, got.d); len = got.len; } }
    if (!day) continue;
    const last = words[i + len - 1];
    out.push({ value: day, at: words[i].index, end: last.index + last[0].replace(/[.,;:!?]+$/, '').length, label: Days.short(day, today) });
    i += len - 1;
  }
  return out;
}
const NOT = /\b(not|no|never|without|isn't|isnt|wasn't|off|cancel(?:led|ed)?|stopp?(?:ed)?|turned off)\s+(?:\w+\s+){0,2}$/i;
const OFF = /^\s*(?:is\s+|was\s+)?(?:off|disabled|stopped|cancel(?:led|ed))\b/i;
function cue(text, prop) {
  const words = low(prop.title).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  if (!words.length) return null;
  const m = new RegExp('\\b' + words.map(esc).join('[\\s-]?') + '(?:ment|ed|ing)?\\b', 'i').exec(text);
  if (!m) return null;
  const yes = !NOT.test(text.slice(Math.max(0, m.index - 30), m.index)) && !OFF.test(text.slice(m.index + m[0].length));
  return { value: yes, at: m.index, end: m.index + m[0].length, label: yes ? 'yes' : 'no' };
}
const SAME = { monthly: ['every month', 'per month', 'a month', '/mo', 'monthly'], yearly: ['every year', 'per year', 'a year', '/yr', 'yearly', 'annually', 'annual'], annually: ['every year', 'per year', '/yr', 'yearly', 'annually', 'annual'], weekly: ['every week', 'per week', '/wk', 'weekly'], quarterly: ['every quarter', 'per quarter', 'quarterly', 'every 3 months'], daily: ['every day', 'per day', 'daily'] };
function choice(text, list) {
  const found = [];
  for (const one of list || []) {
    const name = low(one.text).trim();
    for (const say of [name, ...(SAME[name] || [])]) {
      const m = new RegExp('(?<![\\w])' + esc(say) + '(?![\\w])', 'i').exec(text);
      if (m) { found.push({ value: one.raw, at: m.index, end: m.index + m[0].length, label: one.text }); break; }
    }
  }
  return found.length === 1 ? found[0] : found.length ? { torn: true } : null;   // two choices named: not for us to choose, nor for history
}
const LABEL = { order: ['order'], account: ['account', 'acct', 'acc'], policy: ['policy'], membership: ['membership', 'member'], id: ['confirmation', 'conf', 'reference', 'ref', 'id', 'invoice', 'transaction'] };
function identifier(text, prop) {
  const labels = LABEL[titleWords(prop)[0]];
  if (!labels) return null;
  const re = new RegExp('\\b(?:' + labels.map(esc).join('|') + ')\\.?(?:\\s*(?:no\\.?|number|num|#|:))?(?:\\s*ending(?:\\s+in)?)?\\s*[#:]?\\s*([A-Za-z0-9][A-Za-z0-9-]{2,})', 'i');
  const m = re.exec(text);
  if (!m || !/\d/.test(m[1])) return null;
  const at = m.index + m[0].length - m[1].length;
  return { value: m[1], at, end: at + m[1].length, label: m[1], sensitive: true };
}
/* A property named with a colon and its value after it, "Installment: third of four" (since 0.34.0): the surest way to say
   it, for a property that holds words or a number. The value runs to the next comma, semicolon, " - ", another "name:" or the
   line's end; a number property takes it only where it is a number. */
function labelled(text, prop, others) {
  const title = String(prop.title || '').trim();
  if (title.length < 2) return null;
  const m = new RegExp('(?<![\\w:])' + title.split(/\s+/).map(esc).join('\\s+') + '\\s*:(?!:)[ \\t]*', 'i').exec(text);
  if (!m) return null;
  const at = m.index + m[0].length, next = others.map(one => String(one.title || '').trim()).filter(one => one.length > 1).map(one => one.split(/\s+/).map(esc).join('\\s+'));
  const stop = new RegExp('[,;\\n]|\\s-\\s' + (next.length ? '|\\s(?:' + next.join('|') + ')\\s*:' : ''), 'i').exec(text.slice(at));
  const value = text.slice(at, stop ? at + stop.index : text.length).trim().replace(/[.]$/, '');
  if (!value || value.length > 80 || !value.trim()) return null;
  if (prop.type === 'number') { const n = Number(value.replace(/[$,\s]/g, '')); if (!Number.isFinite(n) || !/\d/.test(value)) return null; return { value: n, at, end: at + value.length, label: String(n) }; }
  return { value, at, end: at + value.length, label: value };
}
const EMAIL = /(?<![\w.+-])[\w.+-]+@[\w-]+(?:\.[\w-]+)+/;
function names(text, list) {
  const out = [];
  for (const one of [...(list || [])].sort((a, b) => b.name.length - a.name.length)) {
    if (low(one.name).trim().length < 3) continue;
    const name = String(one.name).trim(), one_word = !/\s/.test(name);   // a one-word name ("Water") is a common word in lower case: only as written
    const re = new RegExp('(?<![\\w])' + esc(one_word ? name : low(name)) + '(?![\\w])', one_word ? 'g' : 'gi');
    for (const m of String(text).matchAll(re)) if (!out.some(o => m.index < o.end && o.at < m.index + m[0].length)) out.push({ node: one, at: m.index, end: m.index + m[0].length, label: one.name });
  }
  // A name of six letters or more typed with one slip (a letter swapped, missing, extra or wrong: "Brigth Utilities"), where
  // the slip can mean that one name alone (the owner, 2 December 2026). Said as spelled differently.
  const words = [...String(text).matchAll(/[\w'&.-]+/g)];
  for (const one of list || []) {
    const name = low(one.name).trim(), n = name.split(/\s+/).length;
    if (name.replace(/\s/g, '').length < 6 || out.some(o => o.node === one)) continue;
    for (let i = 0; i + n <= words.length; i++) {
      const at = words[i].index, end = words[i + n - 1].index + words[i + n - 1][0].length, typed = low(text.slice(at, end)).replace(/\s+/g, ' ');
      if (typed === name || slips(typed, name) !== 1 || out.some(o => at < o.end && o.at < end)) continue;
      if ((list || []).some(other => other !== one && slips(typed, low(other.name).trim()) <= 1)) continue;
      out.push({ node: one, at, end, label: one.name, spelled: text.slice(at, end) });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}
// How many slips apart two words are: letters added, taken, changed, or two side by side swapped (more than 1 answers 2).
function slips(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 1) return 2;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const rest = (x, y) => a.slice(x) === b.slice(y);
  return rest(i + 1, i + 1) || rest(i + 1, i) || rest(i, i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(i + 2, i + 2)) ? 1 : 2;
}

function extract(facts) {
  const { text: raw = '', props = [], held = new Set(), choices = new Map(), names: known = [], tagIndex = new Map(), last = new Map() } = facts || {};
  const today = (facts && (facts.day || facts.today)) || Days.number(new Date()), torn = new Set();
  const text = blank(raw), open = props.filter(prop => !held.has(prop.ident)), out = [], taken = new Set(), used = [];
  const free = (at, end) => !used.some(u => at < u.end && u.at < end);
  const cues = (facts?.cueRows || []).length ? learnCues(facts.cueRows, today) : null;   // learned from earlier notes
  /* facts.propose: every rule says what it would give, and none takes a property or a stretch of the words from the others, so
     each property may be answered several times over. core/score.js weighs these and chooses (the owner, 6 December 2026:
     "ok" to rules that propose, a scorer learned from their notes, and a resolver in place of first come, first served).
     Each answer then carries f: what the rule knew of it, as numbers the scorer reads. */
  const propose = !!facts?.propose;
  const give = (prop, got, how) => {
    const row = () => ({ ident: prop.ident, value: got.value, label: got.label, how, at: got.at, end: got.end, level: how === 'last' ? 'last' : 'likely', auto: how !== 'last' && how !== 'meaning' && !got.spelled && !got.bare && !got.wait && !(how === 'habit' && !got.sure), ...(got.said ? { said: got.said } : {}), ...(got.with ? { with: got.with } : {}), ...(got.times ? { times: got.times } : {}), ...(got.sensitive ? { sensitive: true } : {}), ...(got.spelled ? { spelled: got.spelled } : {}), ...(got.rests ? { rests: got.rests } : {}) });
    if (propose) { out.push({ ...row(), f: { bare: !!got.bare, wait: !!got.wait, sure: !!got.sure, spelled: !!got.spelled, times: got.times || 0, score: got.score || 0 } }); return; }
    if (taken.has(prop.ident) && !prop.many) return;
    if (got.at != null) { if (!free(got.at, got.end)) return; used.push(got); }
    taken.add(prop.ident);
    out.push(row());
  };
  // What is said with the property's own name and a colon first: nothing is surer.
  { const can = open.filter(p => (p.type === 'default' || p.type === 'number') && !choices.has(p.ident)); for (const prop of can) { const got = labelled(text, prop, props.filter(p => p !== prop)); if (got) give(prop, got, 'label'); } }
  // Identifiers and addresses first: their digits are no amount and no day.
  for (const prop of open.filter(p => p.type === 'default' && !choices.has(p.ident))) { const got = identifier(text, prop); if (got) give(prop, got, 'id'); }
  const email = EMAIL.exec(text);
  if (email) for (const prop of open.filter(p => p.type === 'node' && (p.range || []).length && /e-?mail/i.test(p.title))) give(prop, { value: email[0], at: email.index, end: email.index + email[0].length, label: email[0], sensitive: true }, 'email');
  /* The pages, the sums and the days: read by the sentence reader (core/reader.js), which knows the part each plays ("not
     Starbucks" fills nothing, "$5 tip" is the tip and not the price, "due Friday" is the deadline). Where its grammar library
     is not there, the plainer rules under it read them as before. */
  let read = null;
  try { read = Reader && !facts.rulesOnly ? Reader.read({ ...facts, text: raw, used, taken }) : null; }
  catch (error) { console.error('Logseq Plugin: the sentence reader could not read a bullet; the plainer rules read it', error?.message); }
  if (read) {
    /* What the notes written before taught comes first, as it did in the old reader: the word before the price says which of
       several numbers it is ("for $100" a Refund, "cost $9" Shipping), and the word before a day no property took says which
       date. Only for a sum and a day the reader leaves standing. */
    let learned = false;
    if (cues && read.sum != null) for (const got of money(text).filter(m => !m.bare && m.value === read.sum)) { const prop = byCue(text, got.at, open.filter(p => p.type === 'number' && !taken.has(p.ident)), cues); if (prop && !learned) { give(prop, got, 'money'); learned = true; } }
    for (const got of read.values) {
      if (got.price && learned) continue;
      const prop = open.find(p => p.ident === got.ident), beside = read.values.filter(v => v !== got && v.ident === got.ident).map(v => v.value);
      if (prop) give(prop, beside.length ? { ...got, with: beside } : got, got.how);
    }
    if (cues && read.days.length) for (const got of dates(text, today).filter(d => read.days.includes(d.value))) { const prop = byCue(text, got.at, open.filter(p => p.type === 'date' && !taken.has(p.ident)), cues); if (prop) give(prop, got, 'date'); }
    // An amount with cents and no $, after a word of paying ("refund of 12.99"), where the reader found no sum: offered, never written unasked.
    if (read.sum == null && !out.some(v => v.how === 'money' || v.how === 'number')) { const all = money(text), can = open.filter(p => p.type === 'number' && !taken.has(p.ident)), prop = all.length === 1 && all[0].bare ? pick(text, all[0].at, can) : null; if (prop) give(prop, all[0], 'money'); }
  }
  if (!read) {
  const amounts = money(text);   // several amounts and nothing saying which is which ("$60 + $5"): none is offered
    for (const got of amounts) { const can = open.filter(p => p.type === 'number' && !taken.has(p.ident)), prop = amounts.length > 1 ? (can.filter(p => named(text, got.at, p)).length === 1 ? can.find(p => named(text, got.at, p)) : byCue(text, got.at, can, cues)) : (pick(text, got.at, can) || byCue(text, got.at, can, cues)); if (prop) give(prop, got, 'money'); else for (const p of can) torn.add(p.ident); }
    for (const got of dates(text, today)) { const can = open.filter(p => p.type === 'date' && !taken.has(p.ident)), prop = pick(text, got.at, can) || byCue(text, got.at, can, cues); if (prop) give(prop, got, 'date'); }
  }
  for (const prop of open.filter(p => p.type === 'checkbox')) { const got = cue(text, prop); if (got) give(prop, got, 'cue'); }
  for (const prop of open.filter(p => choices.has(p.ident))) { const got = choice(text, choices.get(prop.ident)); if (got?.torn) torn.add(prop.ident); else if (got) give(prop, got, 'choice'); }
  // A plain name: only into a property whose range is narrowed, and only where it fits one empty property alone.
  const fits = (n, prop) => (n.tags || []).some(tag => { const up = T.above(tag, tagIndex); return prop.range.some(id => up.has(id)); });
  for (const got of names(text, known)) {
    if (read && (!got.spelled || read.aside.has(got.node.id) || read.placed.has(got.node.id))) continue;   // the reader read the names written right; a slip is still read here
    const where = open.filter(p => p.type === 'node' && (p.range || []).length && !(taken.has(p.ident) && !p.many) && fits(got.node, p));
    const prop = pick(text, got.at, where);
    if (prop) give(prop, { ...got, value: got.node.id, ...(got.spelled ? { spelled: got.spelled } : {}) }, 'name');
  }
  /* Where it went before (learned from earlier notes): a node the words link, held before under one of the empty properties
     that can take it and under no other of them half as often, is offered for that one. This reaches a property that takes any
     node (no kind of node is said for it), which no other rule reads, and says which of two properties of one kind a node is
     for. Filled as the bullet is left only on a clean habit (three times at least, never under another of them); else it waits. */
  { const went = facts?.went || new Map(), holds = facts?.holds || new Set();
    for (const node of facts?.linked || []) {
      const by = went.get(node.id);
      if (!by || holds.has(node.id) || out.some(v => v.value === node.id) || read?.aside.has(node.id)) continue;
      const can = open.filter(p => p.type === 'node' && !(taken.has(p.ident) && !p.many) && (!(p.range || []).length || fits(node, p)));
      const n = can.map(p => by.get(p.ident) || 0), top = Math.max(0, ...n);
      if (top < 1 || n.filter(x => x * 2 > top).length !== 1) continue;
      give(can[n.indexOf(top)], { value: node.id, label: node.name, times: top, sure: top >= 3 && n.filter(x => x > 0).length === 1 }, 'habit');
    } }
  // By meaning: what the words left unused, weighed against the pages a narrowed range holds and the set choices, by their names,
  // descriptions and earlier bullets (core/meaning.js). Only where one stands clearly above the others; never filled unasked.
  const reading = open.filter(p => !(taken.has(p.ident) && !p.many) && !torn.has(p.ident) && ((p.type === 'node' && (p.range || []).length) || choices.has(p.ident)));
  if (reading.length && M) {
    const left = used.reduce((t, u) => t.slice(0, u.at) + ' '.repeat(u.end - u.at) + t.slice(u.end), text), candidates = {};
    const oneWord = name => !/\s/.test(String(name).trim());
    for (const prop of reading) candidates[prop.ident] = choices.has(prop.ident) ? choices.get(prop.ident).map(c => ({ value: c.raw, label: c.text, oneWord: oneWord(c.text) }))
      : known.filter(n => n.isPage && fits(n, prop) && !read?.aside.has(n.id) && !read?.placed.has(n.id)).map(n => ({ value: n.id, label: n.name, oneWord: oneWord(n.name) }));
    for (const got of M.guess({ text: left, props: reading, candidates, described: facts.described || {}, seen: facts.seen || {} })) give(reading.find(p => p.ident === got.ident), got, 'meaning');
  }
  // History: never an amount (it changes), never where the words named something and left it open.
  for (const prop of open) if (!taken.has(prop.ident) && !torn.has(prop.ident) && prop.type !== 'number' && last.has(prop.ident)) give(prop, last.get(prop.ident), 'last');
  return out;
}
/* Learned from the notes written before: which word stands before the value of which property. learnCues(rows, today), rows
   as ground/read.js habits gives them ([{ ident, type, text, value, day }]: an earlier node's words and what it held), answers
   ident -> Map(word -> times): "for" before a Refund, "fee" before a Fee. byCue then says which of several empty properties
   of one kind a value is for, where the word before it has stood before one of them twice at least and three times as often
   as before any other. */
const SKIP = new Set(['of', 'the', 'a', 'an', 'was', 'is', 'were', 'about', 'around', 'only', 'just', 'usd']);
function before(text, at) {
  const words = low(text.slice(Math.max(0, at - 40), at)).match(/[a-zÀ-￿][a-zÀ-￿'-]*/g) || [];
  for (let i = words.length - 1; i >= 0 && i >= words.length - 3; i--) if (!SKIP.has(words[i])) return words[i];
  return '';
}
function learnCues(rows, today) {
  const out = new Map();
  for (const row of rows || []) {
    const text = blank(row.text), got = (row.type === 'number' ? money(text) : dates(text, row.day || today)).find(one => one.value === row.value);
    const word = got ? before(text, got.at) : '';
    if (!word) continue;
    const by = out.get(row.ident) || out.set(row.ident, new Map()).get(row.ident);
    by.set(word, (by.get(word) || 0) + 1);
  }
  return out;
}
function byCue(text, at, open, cues) {
  const word = cues && open.length > 1 ? before(text, at) : '';
  if (!word) return null;
  const n = open.map(prop => cues.get(prop.ident)?.get(word) || 0), top = Math.max(...n);
  return top >= 2 && n.filter(x => x * 3 > top).length === 1 ? open[n.indexOf(top)] : null;
}
/* The tag a bullet with no tag reads like, from what its words would fill: kind(facts) answers { tag, score } or null.
     facts.text      the bullet's words
     facts.linked    the nodes its words link: [{ id, tags: [tag id] }]
     facts.tagIndex  id -> { id, title, parents }; facts.props: ident -> { ident, title, type, range }; facts.byTag: tag id -> [ident]
   Each tag is counted by the properties its nodes get (its own and those of the tags above it): a property that takes a node
   and has a linked node of the kind it must have counts 2, an amount with a number property 1, "Name: value" for a property
   by that name 2; each counts 1 more where the tag itself gives the property (so the tag that gives it stands over the tags
   under it, which only get it). A tag is answered only where it counts 3 at least (an amount alone never says a kind) and
   stands alone at the top: two tags that fit the same are no answer. Never written by itself: it is offered.
     facts.seen, facts.plain, facts.linkedBy   what the notes written before say (ground/read.js kindSeen, linkedBy), counted
   in as said below; the answer's words are the words of the bullet that told the tag.
     facts.leave     { text, tags }: a bullet that is among seen, under these tags, with these words (the Auto-fill test reads a
                     tagged bullet as if it had none): what its own words taught is left out. */
const INDEX = new WeakMap();   // the words of earlier notes, counted once for each reading of them
function wordsBy(seen, plain) {
  if (INDEX.has(seen)) return INDEX.get(seen);
  const by = new Map(), sizes = new Map(), count = (text, tag) => { for (const stem of new Set(M.terms(blank(text)).map(t => t.stem))) { const at = by.get(stem) || by.set(stem, { tags: new Map(), plain: 0 }).get(stem); if (tag == null) at.plain++; else at.tags.set(tag, (at.tags.get(tag) || 0) + 1); } };
  for (const [tag, texts] of seen) { sizes.set(tag, texts.length); for (const text of texts) count(text, tag); }
  for (const text of plain || []) count(text, null);
  const index = { by, sizes }; INDEX.set(seen, index); return index;
}
/* A tag the words call by its name (the owner, 13 December 2026: the suggested tags were wrong and missed the plain ones:
   "Called Cloudline…" was offered no Call, "Paid the electricity bill" was offered Bills). Each word of the tag's name is
   in the words, in any of its forms ("called" is Call, "cancelled" Cancellation, "paid" the pay of Bill payment): 4, and 1
   more for each word past the first (a name said outweighs a linked page two tags could both hold). A name inside a longer name the words also say gets nothing ("bill" of Bill payment is
   not Bills), nor does a word that only describes the next ("car" of "car insurance", "water" of "water bill").
   Answers [[tag id, score, word]]. */
const IRREGULAR = { paid: 'pay', bought: 'buy', sent: 'send', met: 'meet', wrote: 'write', written: 'write', spoke: 'speak', spent: 'spend', gave: 'give', given: 'give', took: 'take', taken: 'take', made: 'make', held: 'hold', told: 'tell', sold: 'sell', ate: 'eat', flew: 'fly', drove: 'drive', ran: 'run', began: 'begin', left: 'leave', felt: 'feel', saw: 'see', seen: 'see', brought: 'bring', thought: 'think', taught: 'teach', caught: 'catch', found: 'find', kept: 'keep', lost: 'lose', won: 'win', built: 'build', heard: 'hear' };
const NAME_ENDS = [['ations', ''], ['ation', ''], ['ments', ''], ['ment', ''], ['ings', ''], ['ing', ''], ['ies', 'y'], ['ied', 'y'], ['es', ''], ['ed', ''], ['s', '']];
const LINKING = new Set('a an the and or but of to for in on at by with from into about over via per is was are were be been it its this that my our your their i we you they he she me us them so as if then than not no up out off re vs'.split(' '));
function nameForm(word) {
  let w = String(word).toLowerCase().replace(/['’]s$/, '');
  w = IRREGULAR[w] || w;
  const end = NAME_ENDS.find(([s]) => w.endsWith(s) && w.length - s.length >= 3);
  if (end) w = w.slice(0, -end[0].length) + end[1];
  if (/([b-df-hj-np-tv-z])\1$/.test(w)) w = w.slice(0, -1);
  return w.length > 3 ? w.replace(/e$/, '') : w;
}
function nameSaid(text, tagIndex) {
  const words = [...String(text).matchAll(/[\p{L}][\p{L}'’-]*/gu)].map(m => { const low = m[0].toLowerCase(); return { word: m[0], at: m.index, end: m.index + m[0].length, form: nameForm(m[0]), plain: !IRREGULAR[low] && !NAME_ENDS.some(([s]) => low.endsWith(s) && low.length - s.length >= 3) }; });
  // a word followed straight by another word of the same phrase (no mark between, not a small joining word) only describes it
  const describes = i => { const next = words[i + 1]; return !!next && /^\s+$/.test(String(text).slice(words[i].end, next.at)) && !LINKING.has(next.word.toLowerCase()) && words[i].plain; };
  // "called off" is not a call, and the Bank of "Northwind Bank" is part of a name, not the kind of thing the bullet is
  const beside = (i, j) => !!words[i] && !!words[j] && /^\s+$/.test(String(text).slice(words[Math.min(i, j)].end, words[Math.max(i, j)].at));
  const phrasal = i => beside(i, i + 1) && words[i + 1].word.toLowerCase() === 'off';
  const capital = w => /^\p{Lu}/u.test(w.word);
  const inName = i => i > 0 && capital(words[i]) && capital(words[i - 1]) && beside(i - 1, i);
  const found = [];
  for (const tag of tagIndex.values()) {
    const parts = [...String(tag.title || '').matchAll(/[\p{L}][\p{L}'’-]*/gu)].map(m => nameForm(m[0])).filter(f => f && !LINKING.has(f));
    if (!parts.length) continue;
    const hit = parts.map(part => words.findIndex((w, i) => w.form === part && (parts.length > 1 || !describes(i) && !phrasal(i) && !inName(i))));
    if (hit.some(i => i < 0)) continue;
    found.push({ tag: tag.id, parts: new Set(parts), n: 4 + parts.length - 1, word: words[hit[0]].word.toLowerCase() });
  }
  return found.filter(one => !found.some(other => other !== one && other.parts.size > one.parts.size && [...one.parts].every(p => other.parts.has(p)))).map(one => [one.tag, one.n, one.word]);
}
function kind(facts) {
  const { text = '', linked = [], tagIndex = new Map(), props = new Map(), byTag = new Map(), seen = null, plain = [], linkedBy = new Map() } = facts || {};
  const up = id => { const got = new Set([id]), go = at => { for (const parent of tagIndex.get(at)?.parents || []) if (!got.has(parent)) { got.add(parent); go(parent); } }; go(id); return got; };
  const nodes = linked.map(one => ({ id: one.id, kinds: new Set((one.tags || []).flatMap(tag => [...up(tag)])) }));
  const amount = money(String(text)).length > 0;
  const bare = String(text).replace(/\[\[[^\]]*\]\]/g, ' ');
  const says = prop => { const at = bare.toLowerCase().indexOf(String(prop.title).toLowerCase() + ':'); return !!prop.title && at >= 0 && (at === 0 || /[\s,;(]/.test(bare[at - 1])) && /\S/.test(bare.slice(at + prop.title.length + 1)); };
  const total = new Map(), why = new Map(), add = (tag, n, word) => { total.set(tag, (total.get(tag) || 0) + n); if (word) (why.get(tag) || why.set(tag, []).get(tag)).push(word); };
  for (const tag of tagIndex.values()) {
    const own = new Set(byTag.get(tag.id) || []), reach = [...new Set([...up(tag.id)].flatMap(id => byTag.get(id) || []))].map(ident => props.get(ident)).filter(Boolean);
    let score = 0, moneyed = false; const used = new Set();
    for (const prop of reach.sort((a, b) => Number(own.has(b.ident)) - Number(own.has(a.ident)))) {
      const mine = own.has(prop.ident) ? 1 : 0;
      if (says(prop)) { score += 2 + mine; continue; }
      if (prop.type === 'node' && (prop.range || []).length) { const fit = nodes.find(node => !used.has(node.id) && prop.range.some(id => node.kinds.has(id))); if (fit) { used.add(fit.id); score += 2 + mine; } }
      else if (prop.type === 'number' && amount && !moneyed) { moneyed = true; score += 1 + mine; }
    }
    if (score) add(tag.id, score);
  }
  /* What the notes written before say (the owner, 5 December 2026: learn from the notes). A word tells a tag where two of its
     bullets at least have it, a fifth of them at least, and six in ten of all the bullets that have the word are that tag's
     (the bullets with no tag counted in, so a word written everywhere tells nothing): 1.5 each, three words at most. A node
     the words link tells a tag where two bullets of that tag at least link or hold it, six in ten of the tagged bullets that
     do: 2 each. */
  if (seen) {
    const { by, sizes } = wordsBy(seen, plain), told = new Map();
    const leave = facts.leave ? { tags: new Set(facts.leave.tags || []), stems: new Set(M.terms(blank(facts.leave.text)).map(t => t.stem)) } : null;
    const less = (tag, stem) => leave && leave.tags.has(tag) && (stem == null || leave.stems.has(stem)) ? 1 : 0;   // its own words, under its own tags
    for (const term of M.terms(blank(text))) {
      const at = by.get(term.stem); if (!at) continue;
      const counts = [...at.tags].map(([tag, n]) => [tag, n - less(tag, term.stem)]), all = counts.reduce((sum, [, n]) => sum + n, 0) + at.plain;
      for (const [tag, n] of counts) if (tagIndex.has(tag) && n >= 2 && n / all >= 0.6 && n / ((sizes.get(tag) || 1) - less(tag)) >= 0.2) { const had = told.get(tag) || told.set(tag, new Set()).get(tag); if (!had.has(term.stem) && had.size < 3) { had.add(term.stem); add(tag, 1.5, term.word); } }
    }
  }
  for (const [tag, n, word] of nameSaid(bare, tagIndex)) add(tag, n, word);
  for (const node of linked) {
    const by = linkedBy.get(node.id); if (!by) continue;
    const all = [...by.values()].reduce((sum, n) => sum + n, 0);
    for (const [tag, n] of by) if (tagIndex.has(tag) && n >= 2 && n / all >= 0.6) add(tag, 2);
  }
  const scores = [...total].filter(([, score]) => score >= 3).map(([tag, score]) => ({ tag, score, words: why.get(tag) || [] })).sort((a, b) => b.score - a.score);
  return scores.length && (scores.length === 1 || scores[0].score > scores[1].score) ? scores[0] : null;
}
/* A value the words name that two or more empty properties could each take, and that nothing above gave to one of them (the
   owner, 7 December 2026: "build 2"; ground/likewise.js which says which, by the bullets most like it): an amount and two
   number properties, a day and two date properties, a page linked or named and two properties whose kind of page it is.
     loose(facts, got) -> [{ value, label, at, end, kind: 'money' | 'date' | 'node', props: [ident] }]
       facts as extract takes them, with links (uuid in lower case -> node id) for the pages the words link; got: what was
       read for the bullet already (its properties and its stretches of the words are not offered again) */
function loose(facts, got = []) {
  const { text: raw = '', props = [], held = new Set(), choices = new Map(), names: known = [], tagIndex = new Map(), links = new Map() } = facts || {};
  const today = (facts && (facts.day || facts.today)) || Days.number(new Date()), text = blank(raw);
  const filled = new Set([...held, ...got.map(v => v.ident)]), open = props.filter(p => !filled.has(p.ident) && !choices.has(p.ident));
  const spans = got.filter(v => v.at != null), values = new Set(got.map(v => String(v.value))), out = [];
  const add = (one, can, kind) => { if (can.length >= 2 && !spans.some(u => one.at < u.end && u.at < one.end) && !values.has(String(one.value)) && !out.some(o => o.at === one.at)) out.push({ value: one.value, label: one.label, at: one.at, end: one.end, kind, props: can.map(p => p.ident) }); };
  const numbers = open.filter(p => p.type === 'number'), days = open.filter(p => p.type === 'date');
  if (numbers.length >= 2) for (const m of money(text)) if (!m.bare) add(m, numbers, 'money');
  if (days.length >= 2) for (const d of dates(text, today)) add(d, days, 'date');
  const fits = (n, prop) => (n.tags || []).some(tag => { const up = T.above(tag, tagIndex); return prop.range.some(id => up.has(id)); });
  const nodes = open.filter(p => p.type === 'node' && (p.range || []).length);
  if (nodes.length >= 2) {
    const seen = [...String(raw).matchAll(/\[\[([0-9a-f-]{36})\]\]/gi)].map(m => ({ id: links.get(m[1].toLowerCase()), at: m.index, end: m.index + m[0].length })).map(m => ({ ...m, node: known.find(n => n.id === m.id) })).filter(m => m.node);
    for (const m of [...seen, ...names(text, known).filter(n => !n.spelled)]) add({ value: m.node.id, label: m.node.name, at: m.at, end: m.end }, nodes.filter(p => fits(m.node, p)), 'node');
  }
  return out;
}
const api = { extract, money, dates, cue, choice, identifier, names, slips, kind, learnCues, loose };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).extract = api;
})(typeof window !== 'undefined' ? window : globalThis);
