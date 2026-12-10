/* Searching, decided. No Logseq here.
     tokens(text)               the words typed, lower case
     kinds(tags, words)         the tags whose name holds every typed word, best first
     narrow(nodes, words)       the nodes that hold every typed word, in their words, their tag, a value of theirs or their day;
                                each answered with why: the values a word matched that the node's own words do not show
     rank(nodes, words)         what a search shows: only the nodes whose own words or name hold every typed word (the owner's
                                marked page, 26 November 2026: "Most results have no 'tadi' in them"), each node once, the
                                best first: the name itself, then a name that starts with it, a word that does, then the rest
     choices(nodes)             what a kind's nodes hold to narrow by, as Find offered it: [{ prop, values: [{ label, count }] }], then
                                { months: [{ key: 202610, label: 'Oct 2026', count }] }, newest first. A property with one value, or one
                                every node holds, narrows nothing and is left out; so are words with a value per node (more than 24)
     holds(node, picks)         whether a node holds every value and month picked: picks [{ kind: 'value', prop, label } | { kind: 'month', key }]
     kindsAmong(nodes)          the kinds of the nodes found, most first: [{ title, count }]
     within(nodes, time)        the nodes a time holds, time as core/sentence.js reads one ({ from, to, nearFrom, nearTo }, days as
                                numbers): { rows: those dated inside it, near: those dated just outside it }, or null when it
                                holds none of them
     marks(text, words)         where the typed words stand in a stretch of a row's words, to be marked: [[at, length]] in order,
                                each word once (where it first stands), none over another
     taken(nodes, text, said)   with a kind taken, what the words typed find among its nodes; said is how the words read
                                (core/sentence.js read): { rows, near, time }. A time read holds the nodes inside it and near it
                                (time: that time); a time that holds none of the nodes was no time, and the words are plain
                                words ("may" still finds Maya; time: null)
     index(rows)                the plugin's own index of the graph's words (the owner, 3 December 2026: Search not resting on
                                Logseq's index, which on a fresh graph answered nothing): rows [{ id, words, isPage, page }]
                                with links read as names. Answers { put(rows), drop(ids), dropPage(id), size, find(words,
                                limit) }: find answers the ids of the nodes whose words hold every typed word, the best first
                                by score (as ranked will order them), at most limit
     ask(text)                  words joined by OR, left out by NOT or a minus, held together by quotes (the owner, 10 December
                                2026: "Add boolean search … it can be a simplified version"): { bool, groups: [{ must: [term],
                                not: [term] }] }. The groups are either-or; inside one every must term is held and no not term.
                                OR, NOT and AND count only in capitals, so "or" and "not" stay plain words; a term in quotes may
                                hold spaces. Plain words are one group of them (bool false). narrow, score, ranked and the
                                index's find all read the words through it. wanted(text): the terms looked for, to mark in a row
     fileKind(type)             what a file is, by its type: 'image', 'doc' (a PDF too), 'video', 'audio' or 'file'
     fileAsk(words, types)      the words that ask for files (the owner, 10 December 2026: "search for files in search, as simple
                                as `pdf` or kind and type, use both"): a kind in a plain word (pictures, documents, videos,
                                recordings; files for all of them) or a type the graph holds a file of (docx, pages, png; pdf
                                always; with a dot before it, any type known). null where no word asks, else { kinds: Set, types: Set, rest:
                                [the other words] }. fileFits(ask, { type, title }): of a type said, else of a kind said (a type
                                said narrows its own kind: "documents pages" is the Pages documents), its name holding the rest, or,
                                given inside(word), the file's own words. type:pdf and kind:documents ask for files only (only:
                                true); half typed, the types or kinds they begin. fileOp(text): the type: or kind: being typed at
                                the end, { key, typed, at }, or null. fileChoices(key, typed, files): what it offers, [{ word,
                                label, count }], most held first. isOp(word): whether a word is one of them
   A node: { uuid, words, tag, day, values: [name], held: { prop: [words] } } (words as plain text). */
(function (root) {
const D = typeof module !== 'undefined' && module.exports ? require('./days.js') : root.PluginDoor.days;
const tokens = text => String(text == null ? '' : text).toLowerCase().split(/\s+/).filter(Boolean);
function ask(text) {
  const raw = String(text == null ? '' : text), groups = [{ must: [], not: [] }];
  let bool = false, no = false, cur = groups[0];
  for (const [, minus, phrase, word] of raw.matchAll(/(-?)"([^"]*)"?|(\S+)/g)) {
    if (phrase != null) { const term = phrase.toLowerCase().replace(/\s+/g, ' ').trim(); bool = true; if (term) (minus || no ? cur.not : cur.must).push(term); no = false; }
    else if (word === 'OR') { bool = true; no = false; if (cur.must.length || cur.not.length) groups.push(cur = { must: [], not: [] }); }
    else if (word === 'AND') bool = true;
    else if (word === 'NOT') { bool = true; no = true; }
    else if (/^-[^-]/.test(word)) { bool = true; no = false; cur.not.push(word.slice(1).toLowerCase()); }
    else { (no ? cur.not : cur.must).push(word.toLowerCase()); no = false; }
  }
  if (!bool) return { bool: false, groups: [{ must: tokens(raw), not: [] }] };
  const kept = groups.filter(group => group.must.length || group.not.length);
  return { bool: true, groups: kept.length ? kept : [{ must: [], not: [] }] };
}
const wanted = text => [...new Set(ask(text).groups.flatMap(group => group.must))];
const MONTHS = D.FULL.map(name => name.toLowerCase()), SHORT = D.MONTHS;
const dayWords = day => day ? `${MONTHS[Math.floor(day / 100) % 100 - 1] || ''} ${day % 100} ${Math.floor(day / 10000)}` : '';
function kinds(tags, words) {
  const want = tokens(words);
  if (!want.length) return [];
  return [...tags.values()].filter(tag => want.every(word => tag.title.toLowerCase().includes(word)))
    .sort((a, b) => (b.title.toLowerCase().startsWith(want[0]) - a.title.toLowerCase().startsWith(want[0])) || a.title.length - b.title.length || a.title.localeCompare(b.title));
}
function narrow(nodes, words) {
  const groups = ask(words).groups.filter(group => group.must.length || group.not.length);
  if (!groups.length) return nodes.map(node => ({ ...node, why: [] }));
  const out = [];
  for (const node of nodes) {
    const own = String(node.words || '').toLowerCase(), tag = String(node.tag || '').toLowerCase(), day = dayWords(node.day), values = node.values || [];
    const inValue = word => values.find(name => String(name).toLowerCase().includes(word));
    for (const group of groups) {
      const why = new Set(); let starts = false;
      const all = group.must.every(word => {
        if (own.includes(word)) { if (own.startsWith(word)) starts = true; return true; }
        if (tag.includes(word) || day.split(' ').some(part => part.startsWith(word))) return true;
        const value = inValue(word);
        if (value) { why.add(String(value)); return true; }
        return false;
      });
      if (!all || group.not.some(word => own.includes(word) || tag.includes(word) || inValue(word))) continue;
      out.push({ node: { ...node, why: [...why] }, starts });
      break;
    }
  }
  return out.sort((a, b) => b.starts - a.starts).map(found => found.node);
}
function rank(nodes, words) {
  const want = tokens(words), seen = new Set(), out = [];
  if (!want.length) return [];
  const whole = want.join(' ');
  for (const node of nodes) {
    if (!node || seen.has(node.uuid)) continue;
    const own = String(node.words || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!want.every(word => own.includes(word))) continue;
    seen.add(node.uuid);
    const score = own === whole ? 0 : own.startsWith(whole) ? 1 : own.split(/[^a-z0-9\u00c0-\uffff]+/).some(part => part.startsWith(want[0])) ? 2 : 3;
    out.push({ node, score, page: node.isPage ? 0 : 1, at: out.length });
  }
  return out.sort((a, b) => a.page - b.page || a.score - b.score || a.at - b.at).map(one => one.node);
}
function choices(nodes) {
  const props = new Map(), months = new Map(), total = nodes.length;
  for (const node of nodes) {
    for (const [prop, words] of Object.entries(node.held || {})) {
      if (!props.has(prop)) props.set(prop, new Map());
      for (const label of new Set(words)) { const values = props.get(prop); values.set(label, (values.get(label) || 0) + 1); }
    }
    if (node.day) { const key = Math.floor(node.day / 100); months.set(key, (months.get(key) || 0) + 1); }
  }
  const out = [...props].map(([prop, values]) => ({ prop, values: [...values].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)) }))
    .filter(one => one.values.length > 1 && one.values.length <= 24 && !(one.values.length === 1 && one.values[0].count === total))
    .sort((a, b) => b.values[0].count - a.values[0].count || a.prop.localeCompare(b.prop));
  return { props: out, months: [...months].sort((a, b) => b[0] - a[0]).map(([key, count]) => ({ key, label: `${SHORT[key % 100 - 1]} ${Math.floor(key / 100)}`, count })) };
}
const holds = (node, picks) => picks.every(pick => pick.kind === 'value' ? (node.held?.[pick.prop] || []).includes(pick.label)
  : pick.kind === 'month' ? Math.floor((node.day || 0) / 100) === pick.key
  : pick.kind === 'when' ? (node.day || 0) >= pick.from && (node.day || 0) <= pick.to : true);
function kindsAmong(nodes) {
  const counts = new Map();
  for (const node of nodes) if (node.tag) counts.set(node.tag, (counts.get(node.tag) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([title, count]) => ({ title, count }));
}
function within(nodes, time) {
  const rows = nodes.filter(node => node.day && node.day >= time.from && node.day <= time.to);
  const near = nodes.filter(node => node.day && (node.day < time.from || node.day > time.to) && node.day >= time.nearFrom && node.day <= time.nearTo);
  return rows.length || near.length ? { rows, near } : null;
}
function taken(nodes, text, said) {
  const time = said.picks.find(pick => pick.kind === 'when'), timed = time ? within(narrow(nodes, said.words.join(' ')), time) : null;
  return timed ? { ...timed, time } : { rows: narrow(nodes, text), near: [], time: null };
}
function marks(text, words) {
  const low = String(text == null ? '' : text).toLowerCase(), found = [];
  for (const word of new Set(words)) { const at = word ? low.indexOf(word) : -1; if (at >= 0) found.push([at, word.length]); }
  found.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const out = []; let end = 0;
  for (const one of found) if (one[0] >= end) { out.push(one); end = one[0] + one[1]; }
  return out;
}

/* How well a node answers the words typed, as a number, and where it answered (the owner, 2 December 2026: Search "in terms of
   how results are shown, it is very bad": "tadi" put Padia, Lenz and Gemcitabine beside Ravikanth R Tadi).
     score(node, words) -> { score, where: 'name' | 'text' | 'value' | 'slip' | 'loose', value? }
       a page's name: exact 100, starts with the words 90, every word a whole word of it 80, every word begins one of its words 55
       a line's words: every word a whole word 60, every word begins one of its words 50, inside a word 40
       a value it holds (where its own words lack a word): a whole word 70, a beginning 45 (value: the value that answered)
       a word typed with one slip, six letters or more: 30; anything else Logseq's own search gave: 10
     ranked(nodes, words) -> the nodes, each with score, where, why ([value] where a value answered), best first: score, then a
       page before a line, then the order they came in. LIKELY (30): what scores under it is less likely, shown apart. */
const LIKELY = 30;
const SLIP = typeof module !== 'undefined' && module.exports ? require('./extract.js').slips : (root.PluginDoor.extract || {}).slips;
const wordsOf = text => String(text == null ? '' : text).toLowerCase().split(/[^a-z0-9\u00c0-\uffff]+/).filter(Boolean);
/* A file the words asked for by its kind or type (fileAsk): after a page named so, before a line. A file whose own words hold
   them (node.inside, the words around them as read) is found as a line half found is, unless its name holds them better;
   either says the words around them after its name. */
function score(node, words) {
  if (node.asFile) return { score: 75, where: 'file', ...(node.inside ? { value: node.inside } : {}) };
  const got = scoreWords(node, words);
  return node.inside && got.score < 45 ? { score: 45, where: 'inside', value: node.inside } : got;
}
function scoreWords(node, words) {
  const asked = ask(words);
  if (!asked.bool) return scorePlain(node, words);
  const own = String(node.words || '').toLowerCase().replace(/\s+/g, ' '), values = (node.values || []).map(value => String(value).toLowerCase()), has = term => own.includes(term) || values.some(value => value.includes(term));
  let best = { score: 0, where: 'loose' };
  for (const group of asked.groups) {
    if (!group.must.length || !group.must.every(has) || group.not.some(has)) continue;
    const got = scorePlain(node, group.must.join(' '));
    if (got.score > best.score) best = got;
  }
  return best;
}
function scorePlain(node, words) {
  const want = tokens(words);
  if (!want.length) return { score: 0, where: 'loose' };
  const own = String(node.words || '').toLowerCase().replace(/\s+/g, ' ').trim(), parts = wordsOf(own), whole = want.join(' ');
  const wholeWord = w => parts.includes(w), begins = w => parts.some(p => p.startsWith(w)), inside = w => own.includes(w);
  if (want.every(inside)) {
    if (node.isPage) {
      if (own === whole) return { score: 100, where: 'name' };
      if (own.startsWith(whole)) return { score: 90, where: 'name' };
      if (want.every(wholeWord)) return { score: 80, where: 'name' };
      if (want.every(begins)) return { score: 55, where: 'name' };
      return { score: 40, where: 'name' };
    }
    if (want.every(wholeWord)) return { score: 60, where: 'text' };
    if (want.every(begins)) return { score: 50, where: 'text' };
    return { score: 40, where: 'text' };
  }
  const values = (node.values || []).map(String);
  const inValue = (w, test) => values.find(v => test(wordsOf(v), w));
  const lacking = want.filter(w => !inside(w));
  // a word typed with marks in it (EV-301) is matched as written, at a word's edge: "ev-301" is whole in EV-301-778
  const edge = w => new RegExp('(^|[^a-z0-9\u00c0-\uffff])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9\u00c0-\uffff]|$)');
  const wholeIn = lacking.map(w => values.find(v => edge(w).test(v.toLowerCase()))), beginIn = lacking.map(w => inValue(w, (ps, x) => ps.some(p => p.startsWith(x))) || values.find(v => v.toLowerCase().includes(w)));
  if (wholeIn.every(Boolean)) return { score: 70, where: 'value', value: wholeIn[0] };
  if (beginIn.every(Boolean)) return { score: 45, where: 'value', value: beginIn[0] };
  if (SLIP && want.every(w => inside(w) || (w.length >= 6 && parts.some(p => SLIP(p, w) <= 1)))) return { score: 30, where: 'slip' };
  return { score: 10, where: 'loose' };
}
function ranked(nodes, words) {
  const seen = new Set(), out = [];
  (nodes || []).forEach((node, at) => {
    if (!node || seen.has(node.uuid)) return;
    seen.add(node.uuid);
    const got = score(node, words);
    out.push({ ...node, score: got.score, where: got.where, why: got.value ? [got.value] : (node.why || []), at });
  });
  return out.sort((a, b) => b.score - a.score || (b.isPage ? 1 : 0) - (a.isPage ? 1 : 0) || a.at - b.at).map(({ at, ...node }) => node);
}
function index(rows = []) {
  const all = new Map();
  const put = list => { for (const row of list) all.set(row.id, { id: row.id, words: String(row.words ?? ''), low: String(row.words ?? '').toLowerCase(), isPage: !!row.isPage, page: row.page || 0 }); };
  put(rows);
  return {
    put,
    drop: ids => { for (const id of ids) all.delete(id); },
    dropPage: page => { for (const [id, one] of all) if (one.page === page) all.delete(id); },
    get size() { return all.size; },
    find(words, limit = 80) {
      const groups = ask(words).groups.filter(group => group.must.length);
      if (!groups.length) return [];
      const hit = [];
      for (const one of all.values()) if (groups.some(group => group.must.every(w => one.low.includes(w)) && !group.not.some(w => one.low.includes(w)))) hit.push(one);
      return hit.map(one => ({ id: one.id, score: score(one, words).score, isPage: one.isPage, n: one.low.length }))
        .sort((a, b) => b.score - a.score || (b.isPage ? 1 : 0) - (a.isPage ? 1 : 0) || a.n - b.n).slice(0, limit).map(one => one.id);
    },
  };
}
/* What a file is, by its type (the letters after the last dot of its name, as kept with the file): 'image', 'doc' (what is
   read or worked out on a page: a PDF, words, sheets, slides; one kind since the owner's "combine pdf and documents into one
   icon", 10 December 2026), 'video', 'audio', or 'file' for anything else. */
const FILE_TYPES = {
  image: 'png jpg jpeg gif webp svg avif heic heif bmp tif tiff',
  doc: 'pdf doc docx pages odt rtf txt md markdown tex epub xls xlsx numbers ods csv ppt pptx key odp',
  video: 'mp4 mov webm mkv avi m4v flv',
  audio: 'mp3 m4a wav aac ogg flac aiff opus',
};
const TYPE_KIND = new Map(Object.entries(FILE_TYPES).flatMap(([kind, types]) => types.split(' ').map(type => [type, kind])));
const fileKind = type => TYPE_KIND.get(String(type == null ? '' : type).toLowerCase().replace(/^\./, '')) || 'file';
// the plain words that ask for a kind, one of them or many ("picture", "pictures"); files and attachments ask for every kind
const FILE_WORDS = new Map(Object.entries({ '': 'files attachments', image: 'pictures images photos', doc: 'documents docs', video: 'videos movies', audio: 'recordings sounds' })
  .flatMap(([kind, words]) => words.split(' ').flatMap(word => [[word, kind], [word.slice(0, -1), kind]])).concat([['audio', 'audio']]));
/* type: and kind: (the owner, 10 December 2026: "when I type `type:` or `kind:` the file formats appear and I can type to
   select one"): type:pdf a file of that type, kind:documents of that kind, kind:other a file of no kind named; type:p and
   kind:doc, half typed, any type or kind they begin; type: and kind: alone every file. Only files are found with them. */
const KIND_WORD = { image: 'pictures', doc: 'documents', video: 'videos', audio: 'audio', file: 'other' };
const OP = /^(type|kind):(\S*)$/;
const isOp = word => OP.test(String(word).toLowerCase());
function fileOp(text) {
  const raw = String(text == null ? '' : text);
  if (/\s$/.test(raw)) return null;
  const word = raw.split(/\s+/).pop(), got = OP.exec(word.toLowerCase());
  return got ? { key: got[1], typed: got[2].replace(/^\./, ''), at: raw.length - word.length } : null;
}
// What type: or kind: offers, from the files the graph holds: [{ word, label, count }], most first, those the letters begin.
function fileChoices(key, typed, files) {
  const counts = new Map();
  for (const file of files || []) { const type = String(file.type || '').toLowerCase(), word = key === 'type' ? type : KIND_WORD[fileKind(type)]; if (word) counts.set(word, (counts.get(word) || 0) + 1); }
  const want = String(typed || '').toLowerCase();
  return [...counts].filter(([word]) => word.startsWith(want)).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([word, count]) => ({ word, label: word, count }));
}
function fileAsk(words, types = new Set()) {
  const kinds = new Set(), named = new Set(), starts = [], rest = []; let any = false, only = false;
  for (const word of Array.isArray(words) ? words : tokens(words)) {
    const bare = word.replace(/^\./, ''), dotted = bare !== word, op = OP.exec(word);
    if (op) {
      any = true; only = true;
      const value = op[2].replace(/^\./, '');
      if (op[1] === 'type' && value) starts.push(value);
      else if (op[1] === 'kind' && value) { const of = Object.entries(KIND_WORD).filter(([, w]) => w.startsWith(value)).map(([kind]) => kind).concat(FILE_WORDS.get(value) ? [FILE_WORDS.get(value)] : []); if (value === 'files' || value === 'file') continue; for (const kind of of.length ? of : ['none']) kinds.add(kind); }
    }
    else if (!dotted && FILE_WORDS.has(word)) { any = true; if (FILE_WORDS.get(word)) kinds.add(FILE_WORDS.get(word)); }
    else if (bare === 'pdfs') { any = true; named.add('pdf'); }
    else if (bare && (types.has(bare) || bare === 'pdf' || (dotted && TYPE_KIND.has(bare)))) { any = true; named.add(bare); }
    else rest.push(word);
  }
  return any ? { kinds, types: named, starts, rest, only } : null;
}
// inside(word): whether the file's own words hold the word (read from the file, read.fileWords), where they were read
function fileFits(asked, file, inside) {
  const type = String(file.type || '').toLowerCase(), kind = fileKind(type), name = String(file.title || '').toLowerCase(), starts = asked.starts || [];
  const typeSaid = asked.types.has(type) || starts.some(one => type.startsWith(one));
  const of = typeSaid || (asked.kinds.has(kind) && ![...asked.types].some(one => fileKind(one) === kind) && !starts.some(one => fileKind(one) === kind)) || (!asked.kinds.size && !asked.types.size && !starts.length);
  return of && asked.rest.every(word => name.includes(word) || !!inside?.(word));
}
const api = { tokens, ask, wanted, kinds, narrow, rank, choices, holds, kindsAmong, within, taken, marks, score, ranked, index, LIKELY, fileKind, fileAsk, fileFits, fileOp, fileChoices, isOp, FILE_TYPES };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).search = api;
})(typeof window !== 'undefined' ? window : globalThis);
