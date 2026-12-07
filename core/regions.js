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
                             else the nearest two, the second as also: { tag, like, n }, where they lead the third by
                             bar.pair.lead; opts.related(a, b): two tags one above the other, so the next is the nearest not
                             related to it
     calibrate(R, opts)      { lead, right, offered, read, pair: { lead, right, offered } or null } or null: the least lead at
                             which opts.aim (0.9) of the offers on the person's own notes, each left out in turn, were its own
                             tag (Infinity where none), and on the notes left, the least lead of two over the third at which
                             that much of the pairs held its own tag; each null under opts.least (8) such offers. At most opts.most (400) notes are read so, spread over all of them, so a graph of
                             thousands of notes is learned from in a second or two. opts.quiet: a label whose pick is
                             no offer (a property left empty: nothing is offered then, so it is neither right nor wrong) */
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
// The nearest tag, the next not above or under it, and the next not above or under either: how far the first leads the
// second (lead), and how far the two together lead the third (pairLead).
function lead(ranked, related) {
  if (!ranked.length) return null;
  const apart = (a, b) => !(related && related(a.tag, b.tag));
  const [top] = ranked, next = ranked.slice(1).find(one => apart(top, one)), third = next && ranked.slice(1).find(one => one !== next && apart(top, one) && apart(next, one));
  return { ...top, lead: next ? top.like - next.like : top.like, next: next || null, pairLead: next ? next.like - (third ? third.like : 0) : -1 };
}
/* The tag to offer: the nearest where it leads the next by bar.lead; else, where bar.pair was learned, the nearest two where
   together they lead the third by bar.pair.lead (the owner, 6 December 2026: "could it propose 2 tags if it has a lower score
   than 9 out of 10?" "yes build it"): { tag, like, lead, n, also: { tag, like, n } }. */
function pick(self, R, bar, opts = {}) {
  if (!bar) return null;
  const got = lead(nearest(self, R, opts), opts.related);
  if (!got) return null;
  const { next, pairLead, ...one } = got;
  if (got.lead >= bar.lead) return one;
  if (bar.pair && next && pairLead >= bar.pair.lead) return { ...one, also: { tag: next.tag, like: next.like, n: next.n } };
  return null;
}
// The least threshold at which `aim` of the offers above it were right, `least` offers at least: { at, right, offered } or null.
function threshold(read, aim, least) {
  read.sort((a, b) => b.by - a.by);
  let right = 0, best = null;
  read.forEach((one, i) => { if (one.right) right++; if (i + 1 >= least && right / (i + 1) >= aim && (i + 1 === read.length || read[i + 1].by < one.by)) best = { at: one.by, right, offered: i + 1 }; });
  return best;
}
/* One tag is offered where nine in ten such offers were right on the person's notes. Two are offered, on the notes left where
   one is not, where nine in ten such pairs held the note's own tag. */
function calibrate(R, opts = {}) {
  const { aim = 0.9, least = 8, related, most = 400, quiet } = opts, read = [], step = Math.max(1, R.notes.length / most);
  for (let at = 0; at < R.notes.length; at += step) {
    const note = R.notes[Math.floor(at)], own = note.tags || [];
    const got = lead(nearest(note.vec, R, { leave: note }), related);
    if (got && got.tag !== quiet) read.push({ lead: got.lead, right: own.includes(got.tag), pairLead: got.pairLead, pairRight: own.includes(got.tag) || !!got.next && own.includes(got.next.tag) });
  }
  const one = threshold(read.map(r => ({ by: r.lead, right: r.right })), aim, least), bar = one ? one.at : Infinity;
  const pair = threshold(read.filter(r => r.lead < bar && r.pairLead >= 0).map(r => ({ by: r.pairLead, right: r.pairRight })), aim, least);
  if (!one && !pair) return null;
  return { lead: bar, right: one?.right || 0, offered: one?.offered || 0, read: read.length, pair: pair && { lead: pair.at, right: pair.right, offered: pair.offered } };
}
const api = { regions, nearest, pick, calibrate, LEAST_NOTES, NEAREST };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).regions = api;
})(typeof window !== 'undefined' ? window : globalThis);
