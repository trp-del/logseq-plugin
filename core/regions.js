/* The tag a bullet reads like by meaning (the owner, 6 December 2026: "go ahead and build the embedding tag suggestions";
   HANDOFF.md E3). Every note of each of the person's tags has its meaning vector (ground/sense.js makes them, on this Mac).
   A bullet with no tag is compared with each note, and a tag is as near as its few nearest notes (the mean of the three
   nearest): a tag that holds notes of very different kinds (the owner: "I can begin to focus on #Company for a week then
   change on different subject with totally different bullets") is near wherever any of its kinds is, where one middle for
   all of them would be near none. The nearest tag is offered where it stands clearly before the next. How clearly is not set
   by hand: it is learned from the person's own notes, each read as if it had no tag (calibrate), the least lead at which nine
   offers in ten would have been its own tag. Where the notes are too few to learn that, nothing is offered. No Logseq here.
     regions(notes)          notes: [{ id, tags: [tag id], vec }] -> R (a tag with fewer than 3 notes takes no part)
     nearest(self, R, opts)  [{ tag, like, n }] best first: how alike the vector is to the tag's nearest notes (cosine)
                             opts.leave: a note of R to leave out (read as if it had no tag)
     pick(self, R, bar, opts)  { tag, like, lead, n } or null: the nearest tag, where it leads the next by bar.lead at least;
                             opts.related(a, b): two tags one above the other, so the next is the nearest not related to it
     calibrate(R, opts)      { lead, right, offered, read } or null: the least lead at which opts.aim (0.9) of the offers on
                             the person's own notes, each left out in turn, were its own tag; null under opts.least (8) such
                             offers. At most opts.most (400) notes are read so, spread over all of them, so a graph of
                             thousands of notes is learned from in a second or two */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const LEAST_NOTES = 3, NEAREST = 3;
function regions(notes) {
  const kept = [], count = new Map(); let dims = 0;
  for (const note of notes || []) {
    if (!note?.vec) continue;
    dims ||= note.vec.length;
    if (note.vec.length !== dims) continue;
    let len = 0; for (let d = 0; d < dims; d++) len += note.vec[d] * note.vec[d];
    len = Math.sqrt(len) || 1;
    const tags = [...new Set(note.tags || [])];
    kept.push({ ...note, tags, unit: Float32Array.from(note.vec, x => x / len) });
    for (const tag of tags) count.set(tag, (count.get(tag) || 0) + 1);
  }
  return { notes: kept, count, dims };
}
function nearest(self, R, opts = {}) {
  if (!self || self.length !== R.dims) return [];
  const leave = opts.leave, best = new Map();
  let own = 0; for (let d = 0; d < R.dims; d++) own += self[d] * self[d];
  own = Math.sqrt(own) || 1;
  for (const note of R.notes) {
    if (note === leave || (leave && note.id != null && note.id === leave.id)) continue;
    let dot = 0; const u = note.unit;
    for (let d = 0; d < R.dims; d++) dot += self[d] * u[d];
    dot /= own;
    for (const tag of note.tags) {
      const top = best.get(tag) || best.set(tag, []).get(tag);
      if (top.length < NEAREST) { top.push(dot); top.sort((a, b) => b - a); }
      else if (dot > top[NEAREST - 1]) { top[NEAREST - 1] = dot; top.sort((a, b) => b - a); }
    }
  }
  const out = [];
  for (const [tag, top] of best) {
    const n = (R.count.get(tag) || 0) - (leave && (leave.tags || []).includes(tag) ? 1 : 0);
    if (n < LEAST_NOTES) continue;
    out.push({ tag, like: top.reduce((a, b) => a + b, 0) / top.length, n });
  }
  return out.sort((a, b) => b.like - a.like);
}
function lead(ranked, related) {
  if (!ranked.length) return null;
  const [top] = ranked, next = ranked.slice(1).find(one => !(related && related(top.tag, one.tag)));
  return { ...top, lead: next ? top.like - next.like : top.like };
}
function pick(self, R, bar, opts = {}) {
  if (!bar) return null;
  const got = lead(nearest(self, R, opts), opts.related);
  return got && got.lead >= bar.lead ? got : null;
}
function calibrate(R, opts = {}) {
  const { aim = 0.9, least = 8, related, most = 400 } = opts, read = [], step = Math.max(1, R.notes.length / most);
  for (let at = 0; at < R.notes.length; at += step) {
    const note = R.notes[Math.floor(at)];
    const got = lead(nearest(note.vec, R, { leave: note }), related);
    if (got) read.push({ lead: got.lead, right: (note.tags || []).includes(got.tag) });
  }
  read.sort((a, b) => b.lead - a.lead);
  let right = 0, best = null;
  read.forEach((one, i) => { if (one.right) right++; if (i + 1 >= least && right / (i + 1) >= aim && (i + 1 === read.length || read[i + 1].lead < one.lead)) best = { lead: one.lead, right, offered: i + 1, read: read.length }; });
  return best;
}
const api = { regions, nearest, pick, calibrate, LEAST_NOTES, NEAREST };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).regions = api;
})(typeof window !== 'undefined' ? window : globalThis);
