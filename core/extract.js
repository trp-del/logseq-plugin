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
     how: 'label' | 'money' | 'date' | 'name' | 'cue' | 'choice' | 'id' | 'email' | 'meaning' | 'last'; level: 'likely', or 'last' for history.
     meaning (core/meaning.js): a page a narrowed range holds, or a set choice, read from words that do not name it ("electric
     bill" for Electricity), with rests: the words it rests on. Read after names and before history; never filled unasked.
     at/end: where in the text the value was read (none for history). sensitive: an identifier or address, never to be logged.
     spelled: a name read with one slip, as it was typed.
     auto: read plainly enough to be filled as the bullet is left (the owner, 2 December 2026, choice C): not history, not a name
     read with a slip, not an amount without its $; those wait as temporary suggestions. */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const Days = node ? require('./days.js') : root.PluginDoor.days, T = node ? require('./tags.js') : root.PluginDoor.tags, M = node ? require('./meaning.js') : root.PluginDoor.meaning;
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
  const give = (prop, got, how) => {
    if (taken.has(prop.ident) && !prop.many) return;
    if (got.at != null) { if (!free(got.at, got.end)) return; used.push(got); }
    taken.add(prop.ident);
    out.push({ ident: prop.ident, value: got.value, label: got.label, how, at: got.at, end: got.end, level: how === 'last' ? 'last' : 'likely', auto: how !== 'last' && how !== 'meaning' && !got.spelled && !got.bare, ...(got.sensitive ? { sensitive: true } : {}), ...(got.spelled ? { spelled: got.spelled } : {}), ...(got.rests ? { rests: got.rests } : {}) });
  };
  // What is said with the property's own name and a colon first: nothing is surer.
  { const can = open.filter(p => (p.type === 'default' || p.type === 'number') && !choices.has(p.ident)); for (const prop of can) { const got = labelled(text, prop, props.filter(p => p !== prop)); if (got) give(prop, got, 'label'); } }
  // Identifiers and addresses first: their digits are no amount and no day.
  for (const prop of open.filter(p => p.type === 'default' && !choices.has(p.ident))) { const got = identifier(text, prop); if (got) give(prop, got, 'id'); }
  const email = EMAIL.exec(text);
  if (email) for (const prop of open.filter(p => p.type === 'node' && (p.range || []).length && /e-?mail/i.test(p.title))) give(prop, { value: email[0], at: email.index, end: email.index + email[0].length, label: email[0], sensitive: true }, 'email');
  const amounts = money(text);   // several amounts and nothing saying which is which ("$60 + $5"): none is offered
  for (const got of amounts) { const can = open.filter(p => p.type === 'number' && !taken.has(p.ident)), prop = amounts.length > 1 ? (can.filter(p => named(text, got.at, p)).length === 1 ? can.find(p => named(text, got.at, p)) : null) : pick(text, got.at, can); if (prop) give(prop, got, 'money'); else for (const p of can) torn.add(p.ident); }
  for (const got of dates(text, today)) { const prop = pick(text, got.at, open.filter(p => p.type === 'date' && !taken.has(p.ident))); if (prop) give(prop, got, 'date'); }
  for (const prop of open.filter(p => p.type === 'checkbox')) { const got = cue(text, prop); if (got) give(prop, got, 'cue'); }
  for (const prop of open.filter(p => choices.has(p.ident))) { const got = choice(text, choices.get(prop.ident)); if (got?.torn) torn.add(prop.ident); else if (got) give(prop, got, 'choice'); }
  // A plain name: only into a property whose range is narrowed, and only where it fits one empty property alone.
  const fits = (n, prop) => (n.tags || []).some(tag => { const up = T.above(tag, tagIndex); return prop.range.some(id => up.has(id)); });
  for (const got of names(text, known)) {
    const where = open.filter(p => p.type === 'node' && (p.range || []).length && !(taken.has(p.ident) && !p.many) && fits(got.node, p));
    const prop = pick(text, got.at, where);
    if (prop) give(prop, { ...got, value: got.node.id, ...(got.spelled ? { spelled: got.spelled } : {}) }, 'name');
  }
  // By meaning: what the words left unused, weighed against the pages a narrowed range holds and the set choices, by their names,
  // descriptions and earlier bullets (core/meaning.js). Only where one stands clearly above the others; never filled unasked.
  const reading = open.filter(p => !(taken.has(p.ident) && !p.many) && !torn.has(p.ident) && ((p.type === 'node' && (p.range || []).length) || choices.has(p.ident)));
  if (reading.length && M) {
    const left = used.reduce((t, u) => t.slice(0, u.at) + ' '.repeat(u.end - u.at) + t.slice(u.end), text), candidates = {};
    const oneWord = name => !/\s/.test(String(name).trim());
    for (const prop of reading) candidates[prop.ident] = choices.has(prop.ident) ? choices.get(prop.ident).map(c => ({ value: c.raw, label: c.text, oneWord: oneWord(c.text) }))
      : known.filter(n => n.isPage && fits(n, prop)).map(n => ({ value: n.id, label: n.name, oneWord: oneWord(n.name) }));
    for (const got of M.guess({ text: left, props: reading, candidates, described: facts.described || {}, seen: facts.seen || {} })) give(reading.find(p => p.ident === got.ident), got, 'meaning');
  }
  // History: never an amount (it changes), never where the words named something and left it open.
  for (const prop of open) if (!taken.has(prop.ident) && !torn.has(prop.ident) && prop.type !== 'number' && last.has(prop.ident)) give(prop, last.get(prop.ident), 'last');
  return out;
}
/* The tag a bullet with no tag reads like, from what its words would fill: kind(facts) answers { tag, score } or null.
     facts.text      the bullet's words
     facts.linked    the nodes its words link: [{ id, tags: [tag id] }]
     facts.tagIndex  id -> { id, title, parents }; facts.props: ident -> { ident, title, type, range }; facts.byTag: tag id -> [ident]
   Each tag is counted by the properties its nodes get (its own and those of the tags above it): a property that takes a node
   and has a linked node of the kind it must have counts 2, an amount with a number property 1, "Name: value" for a property
   by that name 2; each counts 1 more where the tag itself gives the property (so the tag that gives it stands over the tags
   under it, which only get it). A tag is answered only where it counts 3 at least (an amount alone never says a kind) and
   stands alone at the top: two tags that fit the same are no answer. Never written by itself: it is offered. */
function kind(facts) {
  const { text = '', linked = [], tagIndex = new Map(), props = new Map(), byTag = new Map() } = facts || {};
  const up = id => { const seen = new Set([id]), go = at => { for (const parent of tagIndex.get(at)?.parents || []) if (!seen.has(parent)) { seen.add(parent); go(parent); } }; go(id); return seen; };
  const nodes = linked.map(one => ({ id: one.id, kinds: new Set((one.tags || []).flatMap(tag => [...up(tag)])) }));
  const amount = money(String(text)).length > 0;
  const plain = String(text).replace(/\[\[[^\]]*\]\]/g, ' ');
  const says = prop => { const at = plain.toLowerCase().indexOf(String(prop.title).toLowerCase() + ':'); return !!prop.title && at >= 0 && (at === 0 || /[\s,;(]/.test(plain[at - 1])) && /\S/.test(plain.slice(at + prop.title.length + 1)); };
  const scores = [];
  for (const tag of tagIndex.values()) {
    const own = new Set(byTag.get(tag.id) || []), reach = [...new Set([...up(tag.id)].flatMap(id => byTag.get(id) || []))].map(ident => props.get(ident)).filter(Boolean);
    if (!reach.length) continue;
    let score = 0, moneyed = false; const used = new Set();
    for (const prop of reach.sort((a, b) => Number(own.has(b.ident)) - Number(own.has(a.ident)))) {
      const mine = own.has(prop.ident) ? 1 : 0;
      if (says(prop)) { score += 2 + mine; continue; }
      if (prop.type === 'node' && (prop.range || []).length) { const fit = nodes.find(node => !used.has(node.id) && prop.range.some(id => node.kinds.has(id))); if (fit) { used.add(fit.id); score += 2 + mine; } }
      else if (prop.type === 'number' && amount && !moneyed) { moneyed = true; score += 1 + mine; }
    }
    if (score >= 3) scores.push({ tag: tag.id, score });
  }
  scores.sort((a, b) => b.score - a.score);
  return scores.length && (scores.length === 1 || scores[0].score > scores[1].score) ? scores[0] : null;
}
const api = { extract, money, dates, cue, choice, identifier, names, slips, kind };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).extract = api;
})(typeof window !== 'undefined' ? window : globalThis);
