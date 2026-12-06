/* The tag a bullet reads like by meaning (the owner, 6 December 2026: "go ahead and build the embedding tag suggestions";
   HANDOFF.md E3). Each of the person's tags is the middle of its notes' meaning vectors (ground/sense.js makes them, on this
   Mac); a bullet with no tag is offered the tag whose middle it is nearest, where that one stands clearly before the next.
   How clearly is not set by hand: it is learned from the person's own notes, each read as if it had no tag (calibrate), the
   least lead at which nine offers in ten would have been its own tag. Where the notes are too few to learn that, nothing is
   offered. No Logseq here.
     regions(notes)          notes: [{ id, tags: [tag id], vec }] -> R, each tag's sum and count (a tag with fewer than 3 notes
                             takes no part)
     nearest(self, R, opts)  [{ tag, like, n }] best first: how alike the vector is to each tag's middle (cosine)
                             opts.leave: a note of R to leave out (its own vector taken out of its tags' middles)
     pick(self, R, bar, opts)  { tag, like, lead, n } or null: the nearest tag, where it leads the next by bar.lead at least;
                             opts.related(a, b): two tags one above the other, so the next is the nearest not related to it
     calibrate(R, opts)      { lead, right, offered, read } or null: the least lead at which opts.aim (0.9) of the offers on
                             the person's own notes, each left out in turn, were its own tag; null under opts.least (8) such
                             offers */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const LEAST_NOTES = 3;
function regions(notes) {
  const tags = new Map(); let dims = 0;
  for (const note of notes || []) {
    if (!note?.vec) continue;
    dims ||= note.vec.length;
    if (note.vec.length !== dims) continue;
    for (const tag of new Set(note.tags || [])) {
      const at = tags.get(tag) || tags.set(tag, { sum: new Float64Array(dims), n: 0 }).get(tag);
      for (let d = 0; d < dims; d++) at.sum[d] += note.vec[d];
      at.n++;
    }
  }
  return { tags, dims, notes: (notes || []).filter(n => n?.vec && n.vec.length === dims) };
}
function nearest(self, R, opts = {}) {
  if (!self || self.length !== R.dims) return [];
  const leave = opts.leave, out = [];
  let own = 0; for (let d = 0; d < R.dims; d++) own += self[d] * self[d];
  own = Math.sqrt(own) || 1;
  for (const [tag, { sum, n }] of R.tags) {
    const out1 = leave && (leave.tags || []).includes(tag), count = n - (out1 ? 1 : 0);
    if (count < LEAST_NOTES) continue;
    let dot = 0, len = 0;
    for (let d = 0; d < R.dims; d++) { const m = sum[d] - (out1 ? leave.vec[d] : 0); dot += self[d] * m; len += m * m; }
    out.push({ tag, like: dot / ((Math.sqrt(len) || 1) * own), n: count });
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
  const { aim = 0.9, least = 8, related } = opts, read = [];
  for (const note of R.notes) {
    const got = lead(nearest(note.vec, R, { leave: note }), related);
    if (got) read.push({ lead: got.lead, right: (note.tags || []).includes(got.tag) });
  }
  read.sort((a, b) => b.lead - a.lead);
  let right = 0, best = null;
  read.forEach((one, i) => { if (one.right) right++; if (i + 1 >= least && right / (i + 1) >= aim && (i + 1 === read.length || read[i + 1].lead < one.lead)) best = { lead: one.lead, right, offered: i + 1, read: read.length }; });
  return best;
}
const api = { regions, nearest, pick, calibrate, LEAST_NOTES };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).regions = api;
})(typeof window !== 'undefined' ? window : globalThis);
