/* Frame semantics: what a note says happened, and the part each piece of it plays (the owner, 6 December 2026: "I want the
   guesses still more sophisticated like understand from the use of formal grammar analysis", then "yes build 1 and 3").
   A sentence is parsed into its event and the event's parts: the verb (its base form, tense, whether it is denied), who did
   it, what or whom it was done to, and each phrase a small word brings in ("to", "for", "from", "into"), each sum and each day.
   VerbNet 3.4 (vendor/verbnet-frames.json, its license in vendor/VERBNET-LICENSE.txt) says, for the verb, which kinds of event
   it can tell (pay, settle, reimburse: paying) and which role each place in the sentence takes there (after "pay", the object
   is the one paid, "for" brings what it was for). From the person's own filled notes the plugin then learns which place and
   which role fill which of their properties, and which verbs tell which tag: their grammar, not one written for everyone.
   No Logseq here; the grammar library (compromise) is handed in.

     parse(text, nlp, lex)   -> { verb: { lemma, at, end, tense: 'past' | 'future' | 'need' | 'present', negated } | null,
                                  classes: [VerbNet class], args: [{ slot, at, end, text, pronoun, roles: role -> weight }] }
                                slot: 'subj', 'obj', 'obj2', 'prep:<word>', 'amount' (a sum), 'time' (a day), or 'part' (a note
                                with no verb: "dentist cleaning, $80")
     learn(examples)         examples [{ frame, held: ident -> [{ value, name? }], tags }] (the person's filled notes, the note
                                read now left out) -> stats: how often each place, role and verb with place held a value of
                                each property, and how often each verb told each tag
     argAt(frame, at, end)   the part of the sentence a stretch of the words stands in, or null
     weigh(c, frame, stats)  the numbers core/score.js reads for one candidate (FEATURES, in that order) */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const FEATURES = ['grammar: the words stand in a part of the sentence', 'grammar: how often that part held this property', 'grammar: notes that was counted on',
  'grammar: the verb is denied', 'grammar: a pronoun stands where this would go', 'grammar: a note with no verb'];
const PRONOUNS = new Set(['him', 'her', 'them', 'it', 'there', 'he', 'she', 'they', 'his', 'their']);
const AUX = new Set(['will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must', 'do', 'does', 'did', 'be', 'is', 'are', 'was', 'were', 'been', 'am', 'have', 'has', 'had']);
const NEED = new Set(['need', 'needs', 'have', 'has', 'want', 'wants', 'got', 'gotta', 'remember', 'try', 'plan', 'going']);
const has = (t, tag) => t.tags.includes(tag);
const lower = s => String(s || '').toLowerCase();
const NP = t => ['Noun', 'ProperNoun', 'Pronoun', 'Determiner', 'Adjective', 'Value', 'Possessive', 'Abbreviation', 'Acronym', 'Date', 'Money'].some(tag => has(t, tag)) && !has(t, 'Preposition');

function termsOf(text, nlp) {
  const doc = nlp(String(text || ''));
  try { doc.compute('root'); } catch (error) { /* the base forms are not there: the words are read as written */ }
  return doc.json({ offset: true, terms: { offset: true } }).flatMap(s => s.terms).map(t => ({ text: t.text, lower: lower(t.text), root: lower(t.root || t.text), tags: t.tags || [], at: t.offset.start, end: t.offset.start + t.offset.length, post: t.post || '' }));
}
function parse(text, nlp, lex) {
  if (typeof nlp !== 'function') return null;
  const terms = termsOf(text, nlp);
  if (!terms.length) return null;
  // The main verb: the first that is no helping verb, and not "need" when "to" and a verb follow it ("need to call": call).
  let v = -1, tense = 'present', negated = false;
  for (let i = 0; i < terms.length; i++) {
    const t = terms[i];
    if (!has(t, 'Verb') || has(t, 'Particle')) continue;
    if (has(t, 'Auxiliary') || has(t, 'Modal') || has(t, 'Copula') || (AUX.has(t.lower) && terms[i + 1] && has(terms[i + 1], 'Verb') || has(terms[i + 1] || { tags: [] }, 'Negative'))) {
      if (/^(will|shall|gonna)$/.test(t.lower)) tense = 'future';
      else if (/^(did|was|were|had)$/.test(t.lower) && tense === 'present') tense = 'past';
      continue;
    }
    if (NEED.has(t.lower) && lower(terms[i + 1]?.text) === 'to' && terms[i + 2] && has(terms[i + 2], 'Verb')) { tense = 'need'; continue; }
    v = i; break;
  }
  const verb = v < 0 ? null : (() => {
    const t = terms[v], particle = terms[v + 1] && has(terms[v + 1], 'Particle') ? terms[v + 1].lower : '';
    if (tense === 'present' && has(t, 'PastTense')) tense = 'past';
    negated = terms.slice(Math.max(0, v - 3), v).some(x => has(x, 'Negative'));
    const base = t.root || t.lower, lemma = particle && lex?.lemmas?.[`${base} ${particle}`] ? `${base} ${particle}` : base;
    return { lemma, at: t.at, end: (particle ? terms[v + 1] : t).end, tense, negated };
  })();
  const classes = verb ? (lex?.lemmas?.[verb.lemma] || lex?.lemmas?.[verb.lemma.split(' ')[0]] || []) : [];
  // The parts: runs of noun words, broken by a small word (which brings the next one in), a comma, a verb or "and".
  const args = [];
  let prep = null, run = [], objects = 0;
  const close = (before) => {
    if (!run.length) return;
    const own = [];   // a sum and a day are parts of their own, wherever they stand
    let rest = [];
    const flush = () => { if (rest.length) own.push({ terms: rest }); rest = []; };
    for (const t of run) { if (has(t, 'Money') || (has(t, 'Value') && /\d/.test(t.text))) { flush(); own.push({ terms: [t], slot: 'amount' }); } else if (has(t, 'Date')) { flush(); own.push({ terms: [t], slot: 'time' }); } else rest.push(t); }
    flush();
    for (const piece of own) {
      const slot = piece.slot || (prep ? `prep:${prep}` : !verb ? 'part' : before ? 'subj' : (objects++ ? 'obj2' : 'obj'));
      const first = piece.terms[0], last = piece.terms[piece.terms.length - 1], words = piece.terms.map(t => t.text).join(' ');
      if (!piece.terms.some(t => !has(t, 'Determiner'))) continue;
      args.push({ slot, ...(piece.slot && prep ? { prep } : {}), at: first.at, end: last.end, text: words, pronoun: piece.terms.length === 1 && PRONOUNS.has(first.lower) });
    }
    run = [];
  };
  for (let i = 0; i < terms.length; i++) {
    const t = terms[i];
    if (verb && t.at >= verb.at && t.end <= verb.end) { close(true); prep = null; continue; }
    if (has(t, 'Preposition')) { close(verb && t.at < verb.at); prep = t.lower; continue; }
    if (has(t, 'Verb') || has(t, 'Conjunction') || has(t, 'Negative')) { close(verb && t.at < verb.at); if (!has(t, 'Negative')) prep = null; continue; }
    if (NP(t)) run.push(t);
    if (/[,;:]/.test(t.post)) { close(verb && t.at < verb.at); prep = null; }
    else if (has(t, 'Pronoun') && PRONOUNS.has(t.lower)) { close(verb && t.at < verb.at); prep = null; }   // "paid him | the rest"
  }
  close(verb && terms[terms.length - 1].at < verb.at);
  // Each part's roles, from every kind of event the verb can tell (VerbNet), the place it stands in each.
  for (const a of args) {
    const roles = {};
    for (const id of classes) {
      const slots = lex.classes[id]?.slots || {}, at = slots[a.slot] || (a.slot.startsWith('prep:') ? slots['prep:*'] : null);
      if (!at) continue;
      const total = Object.values(at).reduce((n, c) => n + c, 0);
      for (const [role, n] of Object.entries(at)) roles[role] = (roles[role] || 0) + n / total / classes.length;
    }
    a.roles = roles;
  }
  return { verb, classes, args };
}
const argAt = (frame, at, end) => at == null || !frame ? null : frame.args.find(a => a.at < end && at < a.end) || null;
const keysOf = (frame, a) => {
  const out = [`slot ${a.slot}`];
  if (frame.verb) out.push(`verb ${frame.verb.lemma} ${a.slot}`);
  for (const [role, w] of Object.entries(a.roles || {})) if (w >= .5) out.push(`role ${role}`);
  return out;
};
const flat = s => lower(s).replace(/\s+/g, ' ').trim();
// Which part of an example's sentence held the value it holds under a property: its name in the part's words, or a sum or day.
function holderOf(frame, one, text) {
  const name = flat(one.name ?? (typeof one.value === 'string' ? one.value : ''));
  if (name && name.length > 1) return frame.args.find(a => flat(a.text).includes(name) || name.includes(flat(a.text)) && flat(a.text).length > 2) || null;
  if (typeof one.value === 'number' && one.value < 20000000) return frame.args.find(a => a.slot === 'amount' && Number(String(a.text).replace(/[^\d.]/g, '')) === one.value) || null;
  return null;
}
function learn(examples) {
  const held = new Map(), told = new Map(), seen = new Map();
  const add = (map, key, ident) => { const at = map.get(key) || map.set(key, new Map()).get(key); at.set(ident, (at.get(ident) || 0) + 1); };
  for (const ex of examples || []) {
    const frame = ex.frame;
    if (!frame) continue;
    if (frame.verb) for (const tag of ex.tags || []) add(told, frame.verb.lemma, tag);
    const counted = new Set();
    for (const [ident, values] of ex.held || new Map()) for (const one of values) {
      const a = holderOf(frame, one, ex.text);
      if (!a) continue;
      for (const key of keysOf(frame, a)) { add(held, key, ident); counted.add(key + '\u0000' + ident); }
    }
    // how often each place stood in a sentence at all: the share is of those
    for (const a of frame.args) for (const key of keysOf(frame, a)) seen.set(key, (seen.get(key) || 0) + 1);
  }
  return { held, told, seen };
}
// The best-counted of a part's keys: the verb and its place first (where seen twice), then a role, then the place alone.
function share(stats, frame, a, ident) {
  let best = { share: 0, n: 0 };
  for (const key of keysOf(frame, a)) {
    const n = stats?.seen.get(key) || 0, k = stats?.held.get(key)?.get(ident) || 0;
    if (n >= 2 && (k / n > best.share || (k / n === best.share && n > best.n))) best = { share: k / n, n };
  }
  return best;
}
function weigh(c, frame, stats) {
  if (!frame) return FEATURES.map(() => 0);
  const a = argAt(frame, c.at, c.end), s = a ? share(stats, frame, a, c.ident) : { share: 0, n: 0 };
  const pron = frame.args.filter(x => x.pronoun).reduce((best, x) => Math.max(best, share(stats, frame, x, c.ident).share), 0);
  return [a ? 1 : 0, s.share, Math.log1p(s.n), frame.verb?.negated && a ? 1 : 0, c.at == null ? pron : 0, frame.verb ? 0 : 1];
}
const api = { FEATURES, parse, learn, argAt, weigh, holderOf };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).frames = api;
})(typeof window !== 'undefined' ? window : globalThis);
