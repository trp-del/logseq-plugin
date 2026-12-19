/* The Nemotron test, the counting: Nemotron 3.5 Bolt E4B asked to tell a tagged bullet's tag, against the way Auto-fill tells it
   today (core/tagweights.js), on the person's own tagged bullets (the owner, 19 December 2026: "yes make the Nemotron test
   command", then "Go the route when I used qwen": the model downloaded once and run inside Logseq, as the writing model was).
   Each bullet's tag is hidden in turn. Both ways have learned from the other four fifths of the bullets: today's way its weights,
   Nemotron three of their bullets for each tag, shown to it as examples in the question. No Logseq here.
   Asked again the same day, after its counts ("the one I have is awful. It grades better than it is": wrong tags, and obvious
   ones missed; "I need something fast"; then "yes build the test"): the tags and their examples are read once and kept, so each
   bullet costs only its own words; Nemotron says how sure it is, counted by how sure; and tags of two to four bullets are asked
   too, which today's way never offers (it learns a tag from five).

   prepare(lessons, { least, big, most })   lessons: [{ text, tags: [tag id] }], newest first (ground/read.js tagLessons)
       -> { notes: [{ text, tag, truth: Set, small }], tags: [tag id] }: tags with `least` (2) bullets or more, each bullet under
       the one of its tags most bullets have (any of them counts as right; `small` where that tag has fewer than `big` (5)), the
       newest `most` (200) bullets at most
   folds(notes, k, seed) -> [fold of each note]: each tag's bullets dealt round k folds in a shuffled order
   examples(learn, tags, per) -> Map tag -> up to `per` texts, the newest of the learning bullets, each short
   head(names, shown) -> the part of the question that stays the same for every bullet; tail(text) -> the bullet's own part;
       question(names, shown, text) -> the two together. names: [tag name], shown: [[texts]] in that order
   choices(names) -> what the model may answer, one for each tag, then NONE; reply(said, names) -> the tag's index, or -1 for none
   tally(rows) -> counts; a row: { words, today: 'right' | 'wrong' | 'none', model: the same, sure (0 to 1), small, ms }
   report(counts, meta) -> Markdown, counts only: no words of the notes, no names of tags */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;

const LEAST = 2, BIG = 5, MOST = 200, PER = 3, LONGEST = 140, NONE = 'None', SURE = [0, .5, .7, .8, .9, .95];
function prepare(lessons, { least = LEAST, big = BIG, most = MOST } = {}) {
  const count = new Map();
  for (const n of lessons) for (const t of new Set(n.tags || [])) count.set(t, (count.get(t) || 0) + 1);
  const kept = t => (count.get(t) || 0) >= least, notes = [];
  for (const n of lessons) {
    const own = [...new Set(n.tags || [])].filter(kept).sort((x, y) => count.get(y) - count.get(x));
    if (own.length && String(n.text || '').trim()) notes.push({ text: String(n.text).trim(), tag: own[0], truth: new Set(own), small: count.get(own[0]) < big });
  }
  const newest = notes.slice(0, most), tags = [...new Set(newest.map(n => n.tag))];
  return { notes: newest, tags: tags.length >= 2 ? tags : [] };
}
function random(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function folds(notes, k = 5, seed = 7) {
  const rand = random(seed), byTag = new Map(), fold = new Array(notes.length).fill(0);
  notes.forEach((n, i) => (byTag.get(n.tag) || byTag.set(n.tag, []).get(n.tag)).push(i));
  let deal = 0;
  for (const list of byTag.values()) {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    for (const i of list) fold[i] = deal++ % k;
  }
  return fold;
}
// One line each, cut at a word near LONGEST letters, so a long bullet does not crowd the question.
const short = text => { const t = String(text).replace(/\s+/g, ' ').trim(); if (t.length <= LONGEST) return t; const cut = t.slice(0, LONGEST); return cut.slice(0, Math.max(cut.lastIndexOf(' '), 80)) + '…'; };
function examples(learn, tags, per = PER) {
  const out = new Map(tags.map(t => [t, []]));
  for (const n of learn) { const list = out.get(n.tag); if (list && list.length < per && !list.includes(short(n.text))) list.push(short(n.text)); }
  return out;
}
// Asked as in the trial of 19 December 2026 (references/decided.md), where its answer was held to the tags as here; cut in two
// where the bullet's words begin, so that the first part can be read once and kept.
function head(names, shown) {
  const lines = names.map((name, i) => `- ${name}: ${shown[i].join('; ')}`).join('\n');
  return `Here are tags from someone's notes, each with a few of their notes:\n${lines}\n\nWhich one tag fits this new note? If none fits, answer ${NONE}.\nNote:`;
}
const tail = text => ` ${short(text)}\nAnswer with the tag only. Reply as JSON {"tag": ...}.`;
const question = (names, shown, text) => head(names, shown) + tail(text);
const choices = names => [...names, NONE].map(name => `{"tag": ${JSON.stringify(String(name))}}`);
function reply(said, names) {
  const at = choices(names).indexOf(String(said || '').trim());
  return at < 0 || at === names.length ? -1 : at;
}
const length = words => words <= 8 ? 'short' : words <= 40 ? 'medium' : 'long';
function tally(rows) {
  const blank = () => ({ notes: 0, today: { right: 0, wrong: 0, none: 0 }, model: { right: 0, wrong: 0, none: 0 } });
  const out = { all: blank(), short: blank(), medium: blank(), long: blank(), big: blank(), small: blank(), cross: { bothRight: 0, onlyModel: 0, onlyToday: 0, modelWhereTodayNone: 0, modelWrongWhereTodayNone: 0 }, ms: [],
    sure: SURE.map(least => ({ least, right: 0, wrong: 0, none: 0, rightWhereTodayNone: 0, wrongWhereTodayNone: 0 })) };
  for (const r of rows) {
    for (const group of [out.all, out[length(r.words)], r.small ? out.small : out.big]) { group.notes++; group.today[r.today]++; group.model[r.model]++; }
    if (r.today === 'right' && r.model === 'right') out.cross.bothRight++;
    if (r.model === 'right' && r.today !== 'right') out.cross.onlyModel++;
    if (r.today === 'right' && r.model !== 'right') out.cross.onlyToday++;
    if (r.today === 'none' && r.model === 'right') out.cross.modelWhereTodayNone++;
    if (r.today === 'none' && r.model === 'wrong') out.cross.modelWrongWhereTodayNone++;
    // as if Nemotron offered a tag only when at least this sure, and nothing otherwise
    for (const band of out.sure) {
      const said = r.model !== 'none' && (r.sure ?? 1) >= band.least ? r.model : 'none';
      band[said]++;
      if (r.today === 'none' && said !== 'none') band[said === 'right' ? 'rightWhereTodayNone' : 'wrongWhereTodayNone']++;
    }
    if (Number.isFinite(r.ms)) out.ms.push(r.ms);
  }
  return out;
}
const median = list => { if (!list.length) return 0; const s = [...list].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function report(c, meta = {}) {
  const row = (name, g) => `| ${name} | ${g.notes} | ${g.today.right} | ${g.today.wrong} | ${g.today.none} | ${g.model.right} | ${g.model.wrong} | ${g.model.none} |`;
  const band = b => `| ${b.least ? `${Math.round(b.least * 100)} in 100` : 'Any'} | ${b.right} | ${b.wrong} | ${b.none} | ${b.rightWhereTodayNone} | ${b.wrongWhereTodayNone} |`;
  return [
    `# ${meta.title || 'Nemotron test, faster and only when sure: telling a bullet’s tag, on my notes'}`, '',
    `Nodus ${meta.version || '?'}, ${meta.when || ''}. Counts only: no words of my notes, no names of tags or pages.`, '',
    `Tagged bullets read: ${meta.read ?? '?'}; tested: ${c.all.notes} (the newest ${MOST} at most, under tags of ${LEAST} bullets or more); tags: ${meta.tags ?? '?'}.`,
    `Each bullet's tag hidden in turn; both ways learned from the other four fifths of the bullets. Nemotron was shown up to ${PER} bullets of each tag and could answer only with one of the tags or None. Today's way learns only tags of ${BIG} bullets or more.`, '',
    '| Bullets | Tested | Today right | Today wrong | Today nothing | Nemotron right | Nemotron wrong | Nemotron nothing |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    row('All', c.all), row('Short (8 words or fewer)', c.short), row('Medium (9 to 40)', c.medium), row('Long (more than 40)', c.long),
    row(`Tags of ${BIG} bullets or more`, c.big), row(`Tags of ${LEAST} to ${BIG - 1} bullets`, c.small), '',
    'If Nemotron offered a tag only when at least this sure:', '',
    '| At least this sure | Right | Wrong | Nothing | Right where today\'s way offered nothing | Wrong there |',
    '|---|---:|---:|---:|---:|---:|',
    ...c.sure.map(band), '',
    `- Both right: ${c.cross.bothRight}. Only Nemotron right: ${c.cross.onlyModel}. Only today's way right: ${c.cross.onlyToday}.`,
    `- Nemotron took ${(median(c.ms) / 1000).toFixed(2)} s a bullet (the middle one), ${(Math.max(0, ...c.ms) / 1000).toFixed(2)} s the longest.`,
    ...(meta.lines || []).map(line => `- ${line}`),
  ].join('\n');
}
const api = { prepare, folds, examples, head, tail, question, choices, reply, tally, report, short, LEAST, BIG, MOST, PER, NONE, SURE };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).tagTrial = api;
})(typeof window !== 'undefined' ? window : globalThis);
