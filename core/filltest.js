/* The test of Auto-fill on the person's own notes (the owner, 5 December 2026, of the figures given for the sentence reader:
   "are you just basing these numbers off a test made for it?" They were: sentences written for each reader). This one takes
   the bullets the person filled: each is read as if its properties were still empty, and what Auto-fill would have written
   or suggested is held against what the person put there. This file judges and counts; beside/filltest.js gathers and asks.
   No Logseq here, and nothing of the graph goes into the report: counts only, by kind of value and by rule, no words, no
   values, no names of properties, tags or pages.
     kindOf(prop, choices)  'page' | 'number' | 'day' | 'yes or no' | 'choice' | 'words', or null for a type Auto-fill never fills
     judge(bullet, got)     one bullet read one way -> [{ ident, kind, outcome, how, why?, elsewhere? }], one for each property
                            judged. bullet: { props, choices, truth: ident -> [{ value, name? }], skip: Set(ident) (values the
                            plugin wrote itself: never judged), text, linked: Set(node id), page, day, daysSaid: [day] };
                            got: what core/extract.js answered, [{ ident, value, how, auto }]
       outcome  'right' | 'wrong'   a property the person filled, and Auto-fill offers a value for it; right: every value
                                    offered is one the person put there. With written: true where it would have been written
                                    unasked, false where it would have waited as a suggestion.
                'missed'            the person filled it, Auto-fill offers nothing. why: 'said' (the value is in the bullet's
                                    words: linked, named, or the number, the day or the choice stands there), 'journal' (a day
                                    that is the journal day the bullet is on), 'place' (the page the bullet is on), 'unsaid'
                                    (not in the words, as far as this test can tell)
                'extra'             the person left it empty and Auto-fill offers a value: cannot be judged (a property left
                                    empty may be one never got to), unless the person put that very value under another
                                    property: then it is wrong, elsewhere: true.
     Tally()                add(judged), and counts(): what was counted
     labelOf(bullet, v)     1, 0 or null: whether one proposal is a value the person put there (core/score.js learns from it)
     differ(a, b)           the properties two readings of one bullet judge differently: { onlyA, onlyB } (right in one, not the other)
     report(data)           the report, as words to paste */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const KINDS = ['page', 'number', 'day', 'yes or no', 'choice', 'words'];
const kindOf = (prop, choices) => choices && choices.has(prop.ident) ? 'choice' : ({ node: 'page', number: 'number', date: 'day', checkbox: 'yes or no', default: 'words' })[prop.type] || null;
const flat = v => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const same = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-9 : typeof a === 'boolean' || typeof b === 'boolean' ? a === b : flat(a) === flat(b);
const numbersIn = text => (String(text).match(/(?<![\p{L}\p{N}])\d[\d,]*(?:\.\d+)?/gu) || [])   // never the digits inside a word ("a5x")
 .map(n => Number(n.replace(/,/g, ''))).filter(Number.isFinite);
const holdsWords = (text, words) => { const w = flat(words); return w.length > 1 && flat(text).includes(w); };

// Why nothing was offered for a value the person filled: whether the bullet's own words held it at all.
function why(kind, values, b) {
  if (kind === 'page') return values.some(v => b.linked.has(v.value) || holdsWords(b.text, v.name)) ? 'said' : values.some(v => v.value === b.page) ? 'place' : 'unsaid';
  if (kind === 'number') { const said = numbersIn(b.text); return values.some(v => said.some(n => same(n, v.value))) ? 'said' : 'unsaid'; }
  if (kind === 'day') return values.some(v => (b.daysSaid || []).includes(v.value)) ? 'said' : values.some(v => b.day && v.value === b.day) ? 'journal' : 'unsaid';
  if (kind === 'choice') return values.some(v => holdsWords(b.text, v.name)) ? 'said' : 'unsaid';
  if (kind === 'words') return values.some(v => holdsWords(b.text, v.value)) ? 'said' : 'unsaid';
  return 'unsaid';
}
function judge(b, got) {
  const out = [], truth = b.truth || new Map(), skip = b.skip || new Set();
  for (const prop of b.props || []) {
    const kind = kindOf(prop, b.choices);
    if (!kind || skip.has(prop.ident)) continue;
    const mine = truth.get(prop.ident) || [], offered = (got || []).filter(v => v.ident === prop.ident);
    // What would be written unasked is what counts where anything would be; else what would wait as a suggestion.
    const written = offered.some(v => v.auto), read = written ? offered.filter(v => v.auto) : offered, how = read[0] ? String(read[0].how) : '';
    if (mine.length && !read.length) { out.push({ ident: prop.ident, kind, outcome: 'missed', why: why(kind, mine, b) }); continue; }
    if (!read.length) continue;
    const others = [...truth].filter(([ident]) => ident !== prop.ident && !skip.has(ident)).flatMap(([, values]) => values);
    const elsewhere = read.some(v => !mine.some(m => same(m.value, v.value)) && others.some(m => same(m.value, v.value)));
    if (mine.length) out.push({ ident: prop.ident, kind, outcome: read.every(v => mine.some(m => same(m.value, v.value))) ? 'right' : 'wrong', written, how, ...(elsewhere ? { elsewhere: true } : {}) });
    else out.push({ ident: prop.ident, kind, outcome: elsewhere ? 'wrong' : 'extra', written, how, ...(elsewhere ? { elsewhere: true } : {}) });
  }
  return out;
}
const ROWS = ['writtenRight', 'writtenWrong', 'suggestedRight', 'suggestedWrong', 'missedSaid', 'missedJournal', 'missedPlace', 'missedUnsaid', 'extraWritten', 'extraSuggested'];
const rowOf = one => one.outcome === 'missed' ? 'missed' + one.why[0].toUpperCase() + one.why.slice(1) : one.outcome === 'extra' ? (one.written ? 'extraWritten' : 'extraSuggested') : (one.written ? 'written' : 'suggested') + (one.outcome === 'right' ? 'Right' : 'Wrong');
const empty = () => Object.fromEntries(ROWS.map(row => [row, 0]));
function Tally() {
  const all = empty(), byKind = Object.fromEntries(KINDS.map(kind => [kind, empty()])), byHow = {};
  let elsewhere = 0;
  return {
    add(judged) {
      for (const one of judged) {
        const row = rowOf(one);
        all[row]++; byKind[one.kind][row]++;
        if (one.elsewhere) elsewhere++;
        if (one.how) { const by = byHow[one.how] ||= empty(); by[row]++; }
      }
    },
    counts: () => ({ all: { ...all }, byKind: Object.fromEntries(KINDS.map(kind => [kind, { ...byKind[kind] }])), byHow: Object.fromEntries(Object.entries(byHow).map(([how, by]) => [how, { ...by }])), elsewhere }),
  };
}
/* What one proposal would have been, held against what the person put there, for core/score.js to learn from: 1 where it is a
   value they put under that property, 0 where they put other values there or put this one under another property, null where
   it cannot be told (a property left empty, or one the plugin wrote itself). */
function labelOf(b, v) {
  const truth = b.truth || new Map(), skip = b.skip || new Set();
  if (skip.has(v.ident) || !kindOf((b.props || []).find(p => p.ident === v.ident) || {}, b.choices)) return null;
  const mine = truth.get(v.ident);
  if (mine && mine.length) return mine.some(m => same(m.value, v.value)) ? 1 : 0;
  return [...truth].some(([ident, values]) => ident !== v.ident && !skip.has(ident) && values.some(m => same(m.value, v.value))) ? 0 : null;
}
function differ(a, b) {
  const right = list => new Set(list.filter(one => one.outcome === 'right').map(one => one.ident)), A = right(a), B = right(b);
  return { onlyA: [...A].filter(ident => !B.has(ident)).length, onlyB: [...B].filter(ident => !A.has(ident)).length };
}

// The rules by a name a person can read; one not listed is shown by its own short name (never anything of the graph).
const HOW = { name: 'a page named or linked', money: 'a sum with its currency', number: 'a number without a currency', date: 'a day in the words', label: 'the property’s name and a colon', cue: 'a yes or no said',
  choice: 'a set choice named', id: 'an identifier', email: 'a mail address', habit: 'where earlier notes held that page', meaning: 'by meaning', last: 'what the last such note held',
  'near-parent': 'the note it is under', 'near-ancestor': 'a note further up', 'near-sibling': 'a note beside it', 'near-page': 'another note on the same page', 'near-linked': 'a page its words link',
  'near-co-linked': 'another note linking the same page', 'near-journal': 'the journal day it is on', 'near-on page': 'the page it is on', alike: 'the notes most alike in meaning', likewise: 'what the bullets most like it held', which: 'which of two properties, by the bullets most like it', writer: 'read whole by the writing model' };
const pct = (n, of) => of ? `${Math.round(100 * n / of)}%` : 'none';
const table = (heads, rows) => [`| ${heads.join(' | ')} |`, `|${heads.map((h, i) => i ? ' ---: ' : ' --- ').join('|')}|`, ...rows.map(row => `| ${row.join(' | ')} |`)].join('\n');
function report(data) {
  const { version = '', when = '', found = 0, checked = 0, unread = 0, values = 0, skipped = 0, other = 0, grammar = true, seconds = 0, modes = [], only = null, learned = null, tagged = null, like = null, which = null, writer = null } = data || {};
  const out = [];
  out.push('# Auto-fill, tested on my own notes', '');
  out.push(`Nodus ${version}, ${when}. Counts only: no words, no values and no names from the graph are in this report.`, '');
  out.push('How it was made: each bullet below has a tag of mine and at least one property I filled. It was read as if its properties were still empty (itself left out of what earlier notes teach), and what Auto-fill would have written or suggested was held against what I put there. Nothing was written to the graph.', '');
  out.push(`- Bullets with a tag and a filled property: ${found}; tested: ${checked}${checked < found ? ' (the newest)' : ''}${unread ? `; could not be read: ${unread}` : ''}`);
  out.push(`- Properties I filled, in the tested bullets: ${values}`);
  if (skipped) out.push(`- Left out, because the plugin remembers writing them itself: ${skipped}`);
  if (other) out.push(`- Left out, of a type Auto-fill never fills (an address, a time, a file): ${other}`);
  out.push(`- The grammar library: ${grammar ? 'loaded' : 'NOT loaded, so the sentence reader did not read; both columns are the plain rules'}`);
  out.push(`- Time taken: ${seconds} seconds`, '');
  const heads = ['', ...modes.map(mode => mode.title)], col = row => modes.map(mode => String(mode.counts.all[row]));
  const judged = mode => ROWS.slice(0, 8).reduce((n, row) => n + mode.counts.all[row], 0);
  out.push('## The properties I filled', '');
  out.push(table(heads, [
    ['Written unasked, right', ...col('writtenRight')], ['Written unasked, wrong', ...col('writtenWrong')],
    ['Suggested, right', ...col('suggestedRight')], ['Suggested, wrong', ...col('suggestedWrong')],
    ['Nothing offered, though the value is in the words', ...col('missedSaid')], ['Nothing offered: the day is the journal day', ...col('missedJournal')],
    ['Nothing offered: the page is the one the bullet is on', ...col('missedPlace')], ['Nothing offered: not in the words', ...col('missedUnsaid')],
    ['Of what was written unasked, right', ...modes.map(mode => pct(mode.counts.all.writtenRight, mode.counts.all.writtenRight + mode.counts.all.writtenWrong))],
    ['Of what I filled, written unasked and right', ...modes.map(mode => pct(mode.counts.all.writtenRight, judged(mode)))],
    ['Of what I filled, offered right (written or suggested)', ...modes.map(mode => pct(mode.counts.all.writtenRight + mode.counts.all.suggestedRight, judged(mode)))],
  ]), '');
  out.push('"Wrong" counts a value put under a property I left empty only where I put that very value under another property.', '');
  out.push(table(heads, [['Wrong because the value belongs to another property', ...modes.map(mode => String(mode.counts.elsewhere))]]), '');
  out.push('## The properties I left empty', '', 'A value offered there cannot be judged: I may never have got to that property.', '');
  out.push(table(heads, [['Would have been written unasked', ...col('extraWritten')], ['Would have been suggested', ...col('extraSuggested')]]), '');
  if (only) out.push('## Where the two differ', '', table(['', 'Properties'], [[`Right with ${modes[0].title} only`, String(only.onlyA)], [`Right with ${modes[1].title} only`, String(only.onlyB)]]), '');
  for (const mode of modes) {
    out.push(`## ${mode.title}, by kind of value`, '');
    out.push(table(['Kind', 'Written right', 'Written wrong', 'Suggested right', 'Suggested wrong', 'Not offered, in the words', 'Not offered, not in the words'],
      KINDS.map(kind => { const c = mode.counts.byKind[kind]; return [kind, c.writtenRight, c.writtenWrong, c.suggestedRight, c.suggestedWrong, c.missedSaid, c.missedJournal + c.missedPlace + c.missedUnsaid].map(String); })), '');
    const hows = Object.keys(mode.counts.byHow).sort();
    if (hows.length) out.push(`## ${mode.title}, by what it was read from`, '', table(['Read from', 'Written right', 'Written wrong', 'Suggested right', 'Suggested wrong', 'Where I left it empty'],
      hows.map(how => { const c = mode.counts.byHow[how]; return [HOW[how] || `(${how.replace(/[^a-z-]/g, '').slice(0, 20)})`, c.writtenRight, c.writtenWrong, c.suggestedRight, c.suggestedWrong, c.extraWritten + c.extraSuggested].map(String); })), '');
  }
  if (learned) {
    out.push('## How sure, learned from my notes', '');
    out.push(`Every rule proposed what it would give, and a scorer learned from these bullets how likely each proposal is right. The column "${learned.title}" above was judged on each half of the bullets by what the other half taught, so it never judges a bullet it learned from. Proposals it learned from: ${learned.rows}.`, '');
    out.push(table(['How sure it was', 'Proposals', 'Right', 'Share right'], learned.bands.map(b => [`${Math.round(b.from * 100)} to ${Math.round(b.to * 100)} in 100`, String(b.n), String(b.right), pct(b.right, b.n)])), '');
    out.push(`- Written unasked from: ${learned.write == null ? 'too few proposals were sure enough to tell, so where today\'s rules write' : `${Math.round(learned.write * 100)} in 100 (what was that sure was right 98 times in 100)`}`);
    out.push(`- Offered from: ${Math.round(learned.offer * 100)} in 100`);
    if (learned.near) {
      const NEAR = { parent: 'the note it is under', ancestor: 'a note further up', sibling: 'a note beside it', page: 'another note on the same page', linked: 'a page its words link', 'co-linked': 'another note linking the same page', journal: 'the journal day it is on', 'on page': 'the page it is on' };
      out.push('', '### The notes around it', '', 'What the notes around a bullet held under one of its properties, proposed for it, and how often that was the value I put there.', '');
      out.push(table(['Held by', 'Proposals', 'Right', 'Share right'], Object.entries(learned.near).map(([r, c]) => [NEAR[r] || r, String(c.n), String(c.right), pct(c.right, c.n)])), '');
    }
    if (learned.parts) out.push(...partsReport(learned.parts));
    out.push(`- Auto-fill ${learned.used ? 'now uses what it learned: it offered more right values than today\'s rules without writing more wrong ones' : 'keeps today\'s rules: what it learned did not do better on these bullets'}.`, '');
  }
  /* The tag it would suggest (the owner agreed, 6 December 2026, "ok agree"): each tested bullet read as if it had no tag, its
     own words left out of what earlier notes teach; tagged { read, right, near, wrong, none }. */
  if (tagged?.read) {
    out.push('## The tag it would suggest', '', 'Each bullet above was read again as if it had no tag (what its own words taught left out), and the tag Auto-fill would suggest after its words was held against the tag I gave it. A tag is only ever suggested, never put on by itself.', '');
    out.push(table(['', 'Bullets', 'Share'], [['Its own tag', tagged.right], ['A tag above or under its own', tagged.near], ['Another tag', tagged.wrong], ['Two tags, its own among them', tagged.twoRight || 0], ['Two tags, neither its own', tagged.twoWrong || 0], ['No tag suggested', tagged.none]].map(([word, n]) => [word, String(n), pct(n, tagged.read)])), '');
    out.push(`- Of the tags suggested, its own: ${pct(tagged.right, tagged.right + tagged.near + tagged.wrong)}`, '');
    /* Each way alone (the owner, 6 December 2026: tags by meaning): by its words (what they fill, what earlier notes say) and by
       meaning (ground/kinds.js); where the two name different tags, nothing is offered. */
    const ways = tagged.ways;
    if (ways) {
      const rows = [['Its own tag', 'right'], ['A tag above or under its own', 'near'], ['Another tag', 'wrong'], ['Two tags, its own among them', 'twoRight'], ['Two tags, neither its own', 'twoWrong'], ['No tag suggested', 'none']], said = w => w.right + w.near + w.wrong;
      out.push(`Each way alone${tagged.model ? ` (by meaning: ${tagged.model === 'gemma' ? 'EmbeddingGemma' : 'the built-in model'})` : ' (by meaning: switched off)'}:`, '');
      out.push(table(['', 'By its words', 'By meaning'], [...rows.map(([word, key]) => [word, String(ways.words[key] || 0), String(ways.meaning[key] || 0)]), ['Of single tags suggested, its own', pct(ways.words.right, said(ways.words)), pct(ways.meaning.right, said(ways.meaning))]]), '');
    }
  }
  /* Values like last time (the owner, 7 December 2026: "build 1"): what the bullets most like each one held, offered where the
     reading above left the property empty; like { on, offered, right, wrong, unknown, bullets }. */
  if (like) {
    out.push('## Values like last time', '');
    if (!like.on) out.push('Switched off (Preferences, Auto-fill: “Suggest values like last time”).', '');
    else out.push(`Where the reading above left a property empty, the value held by the bullets most like it (each bullet left out of what it teaches), offered as a suggestion only where my own bullets showed such an offer right nine times in ten.`, '',
      table(['', 'Values', 'Share'], [['Suggested, the value I put there', like.right], ['Suggested, another value', like.wrong], ['Suggested, a property I left empty', like.unknown]].map(([word, n]) => [word, String(n), pct(n, like.offered)])), '',
      `- On ${like.bullets} of the bullets read.`, '');
  }
  /* Which of two properties (the owner, 7 December 2026: "build 2"): a value two empty properties could take, put under the one
     the bullets most like it hold; which { on, offered, right, wrong, unknown, bullets }. */
  if (which) {
    out.push('## Which of two properties', '');
    if (!which.on) out.push('Switched off (Preferences, Auto-fill: “Choose between two properties by meaning”).', '');
    else out.push('A day, an amount or a page the words name that two empty properties could each take, and no word said which: put under the one the bullets most like it hold, as a suggestion, only where my own bullets showed that right nine times in ten.', '',
      table(['', 'Values', 'Share'], [['Under the property I put it under', which.right], ['Under another property', which.wrong], ['Under a property I left empty', which.unknown]].map(([word, n]) => [word, String(n), pct(n, which.offered)])), '',
      `- On ${which.bullets} of the bullets read.`, '');
  }
  /* The writing model (the owner, 7 December 2026: "build 4"): each of the first bullets read whole, what it found for the
     properties nothing else filled, only where the words bear it out; writer { on, name, read, offered, right, wrong, unknown, bullets }. */
  if (writer) {
    out.push('## Read whole by the writing model', '');
    if (!writer.on) out.push('Not picked, or not downloaded (Preferences, Auto-fill: “Writing model”).', '');
    else out.push(`The first ${writer.read} bullets read whole by ${writer.name || 'the writing model'}, for the properties nothing above filled; only what the words bear out is offered.`, '',
      table(['', 'Values', 'Share'], [['The value I put there', writer.right], ['Another value', writer.wrong], ['A property I left empty', writer.unknown]].map(([word, n]) => [word, String(n), pct(n, writer.offered)])), '',
      `- On ${writer.bullets} of the ${writer.read} bullets read.`, '');
  }
  out.push('What this test cannot see: a value an earlier version of the plugin wrote and I never corrected counts as mine; notes written after a bullet teach its reading here, which they could not when it was written; and “Certain values”, which writes linked pages by itself, is not part of it.');
  return out.join('\n');
}
/* What each way of reading adds: { halvings, all: [{ right, writtenWrong, suggestedWrong }] one a halving, without: part -> the
   same with that part left out }. Averages, and in how many halvings all of it did better or worse than without the part
   (better: more right and no more written wrong, or as many right and fewer wrong). */
const PART_TITLES = { meaning: 'the meaning model', grammar: 'the grammar', near: 'the notes around it' };
function partsReport(parts) {
  const mean = (list, key) => (list.reduce((n, one) => n + one[key], 0) / (list.length || 1)).toFixed(1);
  const beats = (a, b) => a.right > b.right && a.writtenWrong <= b.writtenWrong || a.right === b.right && (a.writtenWrong < b.writtenWrong || a.writtenWrong === b.writtenWrong && a.suggestedWrong < b.suggestedWrong);
  const row = (title, list, against) => [title, mean(list, 'right'), mean(list, 'writtenWrong'), mean(list, 'suggestedWrong'),
    against ? String(against.filter((a, i) => beats(a, list[i])).length) : '', against ? String(against.filter((a, i) => beats(list[i], a)).length) : ''];
  return ['', '### What each way of reading adds', '',
    `The scorer learned again with one way of reading left out, on ${parts.halvings} different halvings of the bullets (the same for each row), each half judged by what the other half taught. The numbers are averages for one halving; the last two columns count the halvings where reading with everything did better, or worse, than without it.`, '',
    table(['Read with', 'Right, written or suggested', 'Written wrong', 'Suggested wrong', 'Better with it', 'Worse with it'],
      [row('everything', parts.all), ...Object.entries(parts.without).map(([part, list]) => row(`everything but ${PART_TITLES[part] || part}`, list, parts.all))]), ''];
}
const api = { KINDS, kindOf, judge, labelOf, Tally, differ, report };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).fillTest = api;
})(typeof window !== 'undefined' ? window : globalThis);
