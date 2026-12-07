/* The tag a bullet reads like by meaning, from the person's own notes (core/regions.js decides; the owner, 6 December 2026:
   "go ahead and build the embedding tag suggestions"). Every note of each tag (ground/read.js tagNotes) is read by the model
   picked for tags (ground/sense.js forTags); a tag is as near as its nearest notes, and how far the nearest tag must lead the
   next is learned from the same notes, each read as if it had no tag. Kept until the graph changes; a note whose words are as
   they were is not read again (and with EmbeddingGemma not even in the next session), and the lead is learned anew only once
   the notes grow or shrink by a fiftieth or ten minutes have passed. Built slowly in the background (a pause as long as each
   handful of notes took), so the Mac stays quiet while it is made.
     kinds.tagOf(id, text, { wait })  { tag, like, n, model } or null: the tag to offer for these words, a node of the graph
                            read as if it had no tag where it is one of the notes (the Auto-fill test reads tagged bullets
                            so). While the notes are read anew after a change, the last reading answers; before the first one is
                            made, nothing (unless wait: the Auto-fill test waits), so a bullet left never waits minutes for it
     kinds.built({ wait })  { R, model } or null: every note of the person's tags with its vector (core/regions.js R.notes:
                            { id, text, tags, vec }), and the model that read them; as tagOf waits (ground/likewise.js reads these)
     kinds.warm()           builds it ahead, so the first bullet left does not wait */
(function () {
const G = window.PluginDoor, R = G.regions;
const built = new Map();   // model name -> { notes, made: Promise<{ R, bar, related }>, done, last: the last one made }
const pause = ms => new Promise(r => setTimeout(r, ms));
async function paced(model, texts) {
  const out = [];
  for (let i = 0; i < texts.length; i += 8) {
    const t = performance.now(), got = await model.vectors(texts.slice(i, i + 8));
    out.push(...got);
    const took = performance.now() - t;
    if (took > 30) await pause(took);   // read from the model, not from what was kept: as long again at rest
  }
  return out;
}
async function now(wait = true) {
  const model = G.sense.forTags(), notes = await G.read.tagNotes(), had = built.get(model.name);
  if (had?.notes === notes) return had.done || wait ? { ...(await had.made), model } : had.last ? { ...had.last, model } : null;
  const made = (async () => {
    const before = new Map((had?.last?.R.notes || []).map(n => [`${n.id} ${n.text}`, n.vec]));   // read already, words unchanged
    const missing = notes.filter(n => !before.has(`${n.id} ${n.text}`)), [tagIndex, vecs] = await Promise.all([G.read.tags(), paced(model, missing.map(n => n.text))]);
    missing.forEach((n, i) => before.set(`${n.id} ${n.text}`, vecs[i]));
    const related = (a, b) => G.tags.above(a, tagIndex).has(b) || G.tags.above(b, tagIndex).has(a);
    const regions = R.regions(notes.map(n => ({ ...n, vec: before.get(`${n.id} ${n.text}`) })));
    const last = had?.last, same = last && Date.now() - last.at < 600000 && Math.abs(regions.notes.length - last.R.notes.length) <= last.R.notes.length / 50;
    return { R: regions, bar: same ? last.bar : R.calibrate(regions, { related }), related, at: same ? last.at : Date.now() };
  })();
  const one = { notes, made, last: had?.last || null, done: false };
  built.set(model.name, one);
  made.then(got => { one.last = got; one.done = true; }, () => { if (built.get(model.name) === one) built.delete(model.name); });
  if (!wait) return one.last ? { ...one.last, model } : null;
  return { ...(await made), model };
}
async function tagOf(id, text, opts = {}) {
  if (!String(text ?? '').trim()) return null;
  const ready = await now(opts.wait !== false);
  if (!ready?.bar) return null;
  const { R: regions, bar, related, model } = ready;
  const [self] = await model.vectors([text]);
  const leave = regions.notes.find(n => n.id === id);
  const got = R.pick(self, regions, bar, { leave, related });
  return got ? { ...got, model: model.name } : null;
}
G.kinds = { tagOf, built: (opts = {}) => now(opts.wait !== false), warm: () => now().catch(error => console.error('Logseq Plugin: tags by meaning could not be made ready', error?.message)) };
})();
