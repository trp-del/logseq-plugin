/* Amounts and days read from plain words, and how many slips apart two words are: the small readers Search, Ontology's view of
   what a tag's notes say (core/wants.js) and the Ontology page take. No Logseq here.
   They were the rules of Auto-fill's filling, which was taken out in 0.89.0 (the owner, 16 December 2026: "get rid of the
   current system of filling properties first", before the new ways are compared on their own).
     money(text) -> [{ value, at, end, label, bare? }]: "$97.10", "12 dollars"; an amount without its $ only with cents and a
                    word of paying just before it ("refund of 12.99"), bare.
     dates(text, today) -> [{ value, at, end, label }]: a day as Logseq keeps one (20261202) for "Dec 2", "12/1", "today".
     slips(a, b) -> 0, 1 or 2 (2: more than one). */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const Days = node ? require('./days.js') : root.PluginDoor.days;
const low = text => String(text || '').toLowerCase();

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
// How many slips apart two words are: letters added, taken, changed, or two side by side swapped (more than 1 answers 2).
function slips(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 1) return 2;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const rest = (x, y) => a.slice(x) === b.slice(y);
  return rest(i + 1, i + 1) || rest(i + 1, i) || rest(i, i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(i + 2, i + 2)) ? 1 : 2;
}
const api = { money, dates, slips };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).extract = api;
})(typeof window !== 'undefined' ? window : globalThis);
