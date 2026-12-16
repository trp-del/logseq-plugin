/* GROUND: the one way the plugin writes to the graph, and the one Undo.
   Every write is one of Logseq's own editor calls, so each lands in Logseq's own history: Undo here is Logseq's Undo, the same
   Cmd-Z and the same result as on the node's own page (tried in Logseq 2.0.2, 25 November 2026: a status and a value written
   from the plugin each went back with one Undo, the Task tag Logseq had added going with the status).
     write.setStatus(uuid, title)   a task's status, by the name Logseq shows it under
     write.remove(uuid, isPage)     a bullet deleted; a page sent to Logseq's Recycle; a property's page through dropProperty; a
                                    tag, or the bullets of today's journal, deleted for good once a copy is kept (ground/backup.js)
     (the five that add a bullet, addTask, addNode, addBullet, addLine and addFile, set down the bullet being written for the moment)
     write.addTask(words, day)      a new bullet at the end of today's journal, its status Todo, its Deadline the day when one is given; answers its uuid
     write.setPriority(uuid, title) a task's priority by its name, or taken off with none
     write.setDeadline(uuid, day)   a task's deadline, or taken off with 0
     write.setScheduled(uuid, day)  a task's scheduled day, or taken off with 0
     write.taskOf(uuid, project)    a task's project (a node's id) under Task of, the property made first where there is none
                                    (a node property whose values hold the tag Project); 0 takes it off
     write.setNow(uuid, on)         a task put in Now or taken out of it: the checkbox property Now ticked, or taken off. Now
                                    is made where there is none, kept out of sight on the bullet
     write.setIsProject(uuid, on)   a page, bullet or tag ticked Is project, or the tick taken off; the checkbox made where there
                                    is none
     write.note(uuid), write.dropNote(uuid)   a bullet's note begun (the property Note made where there is none), and taken off
     write.nextAfter(uuid, under)   an empty bullet after a bullet: its first one under it (under), else the next beside it
     write.addToday(words)          a new bullet at the end of today's journal, the words as typed; answers its uuid
     write.setNode(uuid, ident, id) a node (or a day's journal page) put under one of the person's properties
     write.newTag(name)             a new tag of the person's, at the top; answers its uuid (made in ground/touch.js)
     write.untag(uuid, tag)         one of the person's tags taken off a node
     write.tag(uuid, tag)           one of the person's tags put on a node
     write.newProperty(title, type, many, range)  a property of the person's own; answers { ident, uuid } (made in
                                    ground/touch.js; where its tags are refused it is taken away again)
     write.setValues(uuid, ident, raws, { ref, many })  what a node holds under a property, set to exactly these, in one write
                                    that Logseq makes whole or not at all. Answers how many steps of Undo it made: 1, or 0
                                    where the node already held exactly these. A value in words that stays keeps its own
                                    bullet and what is written under it; one that would go with bullets under it is refused
                                    before anything is written
     write.dropProperty(uuid)       a property deleted, by its page, with every value held under it and its place on every tag
                                    that gave it; answers the steps of Undo, which bring all of it back
     write.moveTag(uuid, to, from)  a tag put under another (to) or at the top (''), and taken from under the tags in from;
                                    answers how many steps it took. Refused halfway, its first steps are taken back
     write.addNode(tag, ident, id, { words, page })  a new bullet (on today's journal, or at a page's end), tagged, pointing at
                                    node id through a property; answers { uuid, steps }. Refused halfway, the bullet is
                                    taken away again: nothing is left half made
     write.tagBack(uuid)            a deleted tag Logseq's Undo brought back, taken from under Root Tag where it has a parent of
                                    its own; answers its number in the graph (a new one), 0 where it did not come back
     write.placeTag(uuid, under)    a tag put under another tag (in place of where it sat)
     write.rename(uuid, name)       a tag's or a property's name (its page's title), as Logseq's own title renames it
     write.tagProperties(uuid, ids) the properties a tag gives its nodes, set to exactly these (property ids), in one write
     write.range(uuid, ids)         the tags a node property's values hold, set to exactly these (tag ids)
     write.toPage(uuid, page)       a bullet, with what is under it, moved onto another page
     write.setText(uuid, ident, value), setDay(uuid, ident, day), clear(uuid, ident)
                                    words or a number, a day, nothing at all under a property. Words written over a value that
                                    holds bullets change that value's own words, as writing in it does, and the bullets stay.
                                    setDay answers the steps of Undo it made: 1, or 2 where the day's journal page had to be
                                    made first
     write.newPage(name, tag)       a page of the person's own by this name, made if there is none, with a tag when one is
                                    given; answers its uuid. Where the tag is refused the refusal says the page was made
     write.setWords(uuid, words, { asRead, onlyIf })  a bullet's words, written as typed: Logseq makes [[a name]] a link and
                                    #Name a tag. asRead: the words were read from this bullet as a person reads them (read.outline):
                                    every link and tag the bullet already holds is written back as the link it is. onlyIf: the
                                    words the bullet must still hold, nobody writing in it, right before the write; else false
     write.addBullet(at, words, where)  a new bullet with these words: after the bullet at (the default), as its last bullet
                                    ({ under: true }), or at the end of the page at ({ page: true }); answers its uuid
     write.addFile(at, file, { under })  a file of this Mac (ground/touch.js file) put into the graph as Logseq itself puts
                                    a pasted file: a node of its own, the file copied into the graph's assets folder. At the
                                    end of the page at, or as the last bullet of the bullet at ({ under: true }). Answers
                                    { uuid, steps }: the file's node, and the steps of Undo that take it away again. A file
                                    the graph already holds, one with no ending and one over 100 MB are refused before
                                    anything is made; refused later, the empty bullet made for it is taken away again
     write.addLine(uuid, isPage)    a new, empty bullet at the end of what a page or a bullet keeps under it; answers its uuid
     write.moveIn(uuid)             a bullet set in under the bullet before it; write.moveOut(uuid) sets it out, after the one it
                                    sat under. Each answers how many writes it took (0: there was nowhere to move it)
     write.restore(uuid), write.deleteForGood(uuid)   Logseq's Recycle: a page brought back; deleted for good, once a copy
                                    is kept (ground/backup.js)
     write.refused(what, error, then, { quiet })   the one way to say a refusal: a notice that says what was not done (what),
                                    why in everyday words, and what to do (then, a whole sentence, where the place knows
                                    it). Logseq's own error words go to the console, never into the notice. Answers the
                                    words. quiet: the same words answered and no notice shown, for a place that shows them
                                    itself (a panel outside Logseq)
     write.day(day)                 a day's journal page, made if there is none; answers its uuid
     write.dayPage(day)             the same, answered as { uuid, steps }: steps is 1 where the page had to be made (a step
                                    of Logseq's Undo of its own), else 0
     write.unfold(uuid)             the bullets a bullet is folded under, unfolded, so it can be shown on its page; answers how
                                    many: each is a step of Logseq's Undo, as an unfold by hand is (tried in Logseq 2.0.2, 28
                                    November 2026: one Undo folded the bullet again and left the change made before it)
     write.undo()                   Logseq's Undo
   Logseq's calls as the running Logseq takes them (2.0.2, tried 27 November 2026), where its documentation says otherwise or
   nothing: deletePage and renamePage take a page's uuid (renamePage refuses a name: "Invalid page uuid"); several values go in
   one upsertBlockProperty with { reset: true }, which is one step of Undo and writes nothing when it refuses; without reset a
   list is added to what is there; a property that takes one value is given the value itself, never a list; Undo is the command
   logseq.editor/undo, which the documentation's list of commands leaves out.
   Read in Logseq 2.0.2's own code and not yet tried in the running Logseq (27 November 2026): a page made through
   createJournalPage or createPage is one write of the kind "create-page", which Logseq's Undo keeps as a step of its own
   (frontend/worker/undo_redo.cljs, gen-undo-ops!; the one page left out is today's journal when Logseq itself makes it), and
   Undo takes the page away again (logseq/outliner/op/construct.cljc and frontend/worker/sync/apply_txs.cljs). */
(function () {
const G = window.PluginDoor;
const { UUID } = G.read;
// The endings Logseq draws as a picture or a film, and writes the width and height of (addFile).
const SIZED = new Set('bmp png gif webp avif svg jpeg jpg ico jxl cr2 webm mp4 flv mkv mov avi'.split(' ')), SIZE_WAIT = 4000;
/* A write that adds a bullet. The bullet being written is left for the moment of it and opened again after: when a new bullet
   lands after or under the one being written, Logseq saves that one's box as it reads, and a #tag in it then makes a tag named
   by an id (tried in Logseq 2.0.2, 27 November 2026). */
async function adding(write) {
  const resume = await G.touch.setDown();
  try { return await write(); } finally { await resume(); }
}
const sure = uuid => { if (!UUID.test(String(uuid || ''))) throw new Error('a node is changed by its id, and none was given'); return String(uuid); };
const MINE = /^user\.property\/[\w.-]+$/, pause = ms => new Promise(done => setTimeout(done, ms));
// A refusal of the plugin's own: its words are for the person (then: what to do), and are said as they are.
const no = (words, then = '') => Object.assign(new Error(words), { plain: true, then });
// A property of Todo's being made: one at a time by name, so two presses at once never make two.
const makingNow = new Map();
const making = (name, make) => { if (!makingNow.has(name)) { const asked = make(); makingNow.set(name, asked); asked.finally(() => setTimeout(() => makingNow.delete(name), 3000)).catch(() => {}); } return makingNow.get(name); };
// Today's journal page, made where the day has none yet.
const todayPage = async () => { const page = await G.read.journal(G.days.number(new Date())) || String((await logseq.Editor.createJournalPage(new Date()))?.uuid || ''); if (!UUID.test(page)) throw no('today’s journal could not be found'); return page; };
/* Logseq's own refusals the plugin can meet, said plainly. Anything else is "Logseq refused the change". */
const WHY = [
  [/own property value/i, 'a node cannot be a value of its own'],
  [/(\d+) validation error/i, found => `Logseq checked the graph first and found ${found[1]} ${found[1] === '1' ? 'thing' : 'things'} in it that it calls invalid, so it wrote nothing`],
  [/not a valid tag|n[o']t a tag/i, 'Logseq does not take that tag there'],
  [/built-in|read-only/i, 'that is one of Logseq’s own, which cannot be changed'],
  [/cycle/i, 'the tag would end up under itself'],
  [/name (is invalid|can't)|invalid (page|property) name/i, 'Logseq does not take that name'],
  [/already exists/i, 'something else already has that name'],
  [/timeout/i, 'Logseq did not answer'],
];
function why(error) {
  if (error?.plain) return String(error.message);
  const said = String(error?.message || error || '');
  console.warn('Logseq Plugin: a change was refused, in Logseq’s own words:', said, error);
  for (const [like, words] of WHY) { const found = like.exec(said); if (found) return typeof words === 'function' ? words(found) : words; }
  return 'Logseq refused the change';
}
/* A change made of several of Logseq's writes, kept whole. did(write) counts each write that went through. When one is refused,
   the ones before it are taken back with Logseq's own Undo, a moment apart as the Undo arrow does; mend() then takes away what
   may still stand; and the refusal goes on to the caller. Should the person begin writing meanwhile, the steps stop (mend too). Where a step could not be taken back the refusal says so (left) and
   carries how many steps of Undo take the rest away (steps). */
async function whole(run, mend) {
  let steps = 0;
  const did = async write => { const got = await write; steps++; return got; };
  try { return await run(did); }
  catch (error) {
    let back = 0;
    // Logseq's Undo takes the newest change: once the person writes in a bullet, theirs would be the newest, so the steps stop there.
    try { for (; back < steps; back++) { await pause(350); if (G.touch.writing()) break; await G.write.undo(); } if (steps) await pause(350); if (mend && back === steps) await mend(); }
    catch (failed) { console.warn('Logseq Plugin: a change refused halfway could not be taken back whole', failed); }
    if (back < steps && error && typeof error === 'object') { error.steps = steps - back; error.left = 'What was already written stays; Undo takes it back.'; }
    throw error;
  }
}
const few = words => { const text = String(words ?? '').trim(); return text.length > 40 ? text.slice(0, 39) + '…' : text; };
G.write = {
  /* A heading's size on bullets: 1 to 6 sets it, 0 takes it off (Logseq's own property: a whole number 1 to 6 is a heading, none is plain; tried in 2.0.2). */
  async setHeading(level) {
    // The bullet being written, else the ones selected, as the screen shows them (touch.actingBlocks): none, and nothing is written
    const uuids = G.touch.actingBlocks();
    for (const uuid of uuids) await (level ? logseq.Editor.upsertBlockProperty(sure(uuid), 'logseq.property/heading', level) : logseq.Editor.removeBlockProperty(sure(uuid), 'logseq.property/heading'));
  },
  setStatus: (uuid, title) => logseq.Editor.upsertBlockProperty(sure(uuid), 'logseq.property/status', String(title)),
  // A property of the person's own is deleted through dropProperty, with what it holds, whichever way the delete was started.
  // A tag, and the bullets of today's journal, go for good: a copy is kept first (ground/backup.js), and without one nothing goes.
  async remove(uuid, isPage) {
    if (!isPage) return logseq.Editor.removeBlock(sure(uuid));
    // A tag is known as Logseq knows it, by its #Tag, and by its ident's .class/ (user.class/, or plugin.class.<id>/ for one a
    // plugin made: 3 December 2026, a tag made through the plugin's API went without a copy when only user.class/ was asked).
    // A page that does not read is not deleted: what it is decides whether a copy is kept first.
    const at = sure(uuid), [[[ident, day] = []], tagged] = await Promise.all([G.read.q(`[:find ?i ?d :where [?p :block/uuid #uuid "${at}"] [(get-else $ ?p :db/ident :none) ?i] [(get-else $ ?p :block/journal-day 0) ?d]]`),
      G.read.q(`[:find ?p :where [?p :block/uuid #uuid "${at}"] [?p :block/tags :logseq.class/Tag]]`).then(rows => rows.length > 0)]);
    if (ident === undefined) throw no('the page could not be read', 'Nothing was deleted.');
    const own = String(ident || '').replace(/^:/, '');
    if (MINE.test(own)) return G.write.dropProperty(uuid);
    const what = tagged || /\.class\//.test(own) ? 'tag' : day && day === G.days.number(new Date()) ? 'today' : '';
    if (what) await G.backup.cover(uuid, what);
    const done = await logseq.Editor.deletePage(sure(uuid));
    if (what) G.backup.used(uuid);
    return done;
  },
  // A day as Logseq's own date picker writes it: that day's start, in this Mac's time.
  setPriority: (uuid, title) => title ? logseq.Editor.upsertBlockProperty(sure(uuid), 'logseq.property/priority', String(title)) : logseq.Editor.removeBlockProperty(sure(uuid), 'logseq.property/priority'),
  setScheduled(uuid, day) {
    if (!day) return logseq.Editor.removeBlockProperty(sure(uuid), 'logseq.property/scheduled');
    if (!G.days.valid(day)) throw no('that is not a day');
    return logseq.Editor.upsertBlockProperty(sure(uuid), 'logseq.property/scheduled', new Date(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100).getTime());
  },
  /* Todo's projects and Now (the owner, 16 December 2026). Each property is made the first time it is wanted; asked twice at
     once, the one making is waited for, never a second made. */
  async taskOf(uuid, project) {
    const at = sure(uuid), plans = await G.read.plans([]);
    if (!project) return plans.taskOf ? logseq.Editor.removeBlockProperty(at, plans.taskOf) : null;
    /* Task of takes any node: a project is also a page ticked Is project, or one of a tag ticked so, which a range of the tag
       Project alone would refuse. One made before Is project (0.91.0) held to Project is opened up once, where a project outside
       that range is asked for. */
    if (plans.taskOf && plans.taskOfUuid && plans.tag) {
      const range = await G.read.rangeOf(plans.taskOfUuid), [one] = range.length ? await G.read.q(`[:find ?t :where [${Number(project)} :block/tags ?t] ${G.read.among('?t', range)}]`) : [[1]];
      if (!one) await G.write.range(plans.taskOfUuid, []);
    }
    const ident = plans.taskOf || (await making('Task of', () => G.write.newProperty('Task of', 'node', false, []))).ident;
    return G.write.setNode(at, ident, project);
  },
  async setIsProject(uuid, on) {
    const at = sure(uuid), plans = await G.read.plans([]);
    if (!on) return plans.isProject ? logseq.Editor.removeBlockProperty(at, plans.isProject) : null;
    const ident = plans.isProject || (await making('Is project', () => G.write.newProperty('Is project', 'checkbox', false))).ident;
    return logseq.Editor.upsertBlockProperty(at, ident, true);
  },
  async setNow(uuid, on) {
    const at = sure(uuid), plans = await G.read.plans([]);
    if (!on) return plans.nowIdent ? logseq.Editor.removeBlockProperty(at, plans.nowIdent) : null;
    const ident = plans.nowIdent || (await making('Now', async () => {
      const made = await G.write.newProperty('Now', 'checkbox', false);
      // Out of sight on the bullet: Todo says it (the owner, 16 December 2026: "would we just add Now as a binary property?").
      await logseq.Editor.upsertBlockProperty(made.uuid, 'logseq.property/hide?', true).catch(error => console.warn('Logseq Plugin: Now could not be hidden', error));
      return made;
    })).ident;
    return logseq.Editor.upsertBlockProperty(at, ident, true);
  },
  /* A bullet's note begun: the property Note (one of words) made where there is none, and an empty note put on the bullet where
     it holds none. Answers the note's own uuid, for the caret to go into. dropNote takes an empty note off again. */
  async note(uuid) {
    const at = sure(uuid), had = (await G.read.notes([at])).get(at.toLowerCase());
    if (had) return had.uuid;
    const ident = (await G.read.note())?.ident || (await making('Note', () => G.write.newProperty('Note', 'default', false))).ident;
    await logseq.Editor.upsertBlockProperty(at, ident, '');
    G.read.forget();
    const made = (await G.read.notes([at])).get(at.toLowerCase());
    if (!made) throw no('the note could not be made');
    return made.uuid;
  },
  /* The bullet that comes after a bullet, as Return makes it at the end of its words: its first bullet where it has bullets
     shown under it (under), else the next one beside it. Empty; answers its uuid. Made from a note, which the caller sets down
     first (Return in a note, beside/notes.js), so the note is not opened again after it as addBullet would. */
  async nextAfter(uuid, under) {
    const at = sure(uuid), first = under ? (await logseq.Editor.getBlock(at, { includeChildren: true }))?.children?.[0]?.uuid : null;
    const made = first ? await logseq.Editor.insertBlock(String(first), '', { sibling: true, before: true }) : await logseq.Editor.insertBlock(at, '', { sibling: true });
    return String(made?.uuid || '');
  },
  async dropNote(uuid) { const prop = await G.read.note(); return prop ? logseq.Editor.removeBlockProperty(sure(uuid), prop.ident) : null; },
  setDeadline(uuid, day) {
    if (!day) return logseq.Editor.removeBlockProperty(sure(uuid), 'logseq.property/deadline');
    if (!G.days.valid(day)) throw no('that is not a day');
    return logseq.Editor.upsertBlockProperty(sure(uuid), 'logseq.property/deadline', new Date(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100).getTime());
  },
  async addTask(words, day = 0) {
    const text = String(words || '').trim();
    if (!text) throw no('a task needs words');
    const page = await todayPage();
    const made = await adding(() => logseq.Editor.appendBlockInPage(page, text, { properties: { 'logseq.property/status': 'Todo', ...(G.days.valid(day) ? { 'logseq.property/deadline': new Date(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100).getTime() } : {}) } }));
    return String(made?.uuid || '');
  },
  async addToday(words) {
    const text = String(words || '').trim();
    if (!text) throw no('a bullet needs words');
    const page = await todayPage();
    const made = await adding(() => logseq.Editor.appendBlockInPage(page, text));
    return String(made?.uuid || '');
  },
  setNode(uuid, ident, id) {
    if (!/^user\.property\/[\w.-]+$/.test(String(ident)) || !Number.isSafeInteger(id) || id <= 0) throw new Error('a value is written under one of your properties, as a node of the graph');
    return logseq.Editor.upsertBlockProperty(sure(uuid), ident, id, { entityId: true });
  },
  newTag: name => G.touch.makeTag(String(name || '').trim()),
  untag: (uuid, tag) => logseq.Editor.removeBlockTag(sure(uuid), sure(tag)),
  tag: (uuid, tag) => logseq.Editor.addBlockTag(sure(uuid), sure(tag)),
  /* A property of the person's own (how it is made stands in ground/touch.js). Answers { ident, uuid }. range: the ids of the
     tags its values must hold (a node property). Where Logseq refuses those tags the property just made is taken away again. */
  async newProperty(title, type, many, range = []) {
    const name = String(title || '').trim(), tags = range.filter(id => Number.isSafeInteger(id) && id > 0);
    if (!name) throw no('a property needs a name');
    const made = await G.touch.makeProperty(name, String(type || 'default'), !!many);
    if (!made) throw no(`Logseq did not make “${name}”`);
    if (tags.length) {
      try { await logseq.Editor.setPropertyNodeTags(made.uuid, tags); }
      catch (error) {
        try { await logseq.Editor.deletePage(made.uuid); }
        catch (failed) { if (error && typeof error === 'object') { error.steps = 1; error.left = `The property “${name}” was made all the same, and takes any node.`; } }
        throw error;
      }
    }
    return made;
  },
  /* What a node holds under a property, set to exactly these values (raw, as read.holders answers them); none clears it. One
     write: a list with { reset: true }, as Logseq's guide gives it, which Logseq makes whole or refuses whole (tried in Logseq
     2.0.2, 27 November 2026: a node refused as its own value left what the node held untouched; one Undo put the old values
     back). A value in words is a bullet of Logseq's own and can hold bullets: written anew as words it would be a new bullet and
     the old one, with what is under it, would be out of reach; so one that stays is written by its own id, and one that would
     go while it holds bullets is refused before anything is written. Answers the steps of Undo made: 1, or 0. */
  async setValues(uuid, ident, raws, { ref = false, many = false } = {}) {
    if (!MINE.test(String(ident))) throw new Error('a value is written under one of your properties');
    const at = sure(uuid), [now, known] = await Promise.all([G.read.under(at, ident), G.read.schema()]), prop = known.props.get(ident);
    const free = now.words.filter(one => !raws.includes(one.id));
    let byId = false;
    const list = [...raws].map(raw => { const i = typeof raw === 'string' ? free.findIndex(one => one.words === raw) : -1; if (i < 0) return raw; byId = true; return free.splice(i, 1)[0].id; });
    const lost = free.find(one => one.under);
    if (lost) throw no(`the value “${few(lost.words)}” has ${lost.under === 1 ? 'a bullet' : `${lost.under} bullets`} written under it, which would be lost with it`, 'Move what is under that value out of it first.');
    if (list.length === now.held.length && list.every(raw => now.held.includes(raw))) return 0;   // it holds exactly these already
    if (!list.length) { await logseq.Editor.removeBlockProperty(at, ident); return 1; }
    const ids = ref || byId || ['node', 'date', 'asset'].includes(prop?.type);
    await logseq.Editor.upsertBlockProperty(at, ident, (prop ? prop.many : many) ? list : list[0], { reset: true, ...(ids ? { entityId: true } : {}) });
    return 1;
  },
  /* A property of the person's own deleted, with what it holds (F220 of the rundown, 28 November 2026). Logseq deletes a
     property's page and takes the property off every node in one write, but a value in words or a web address is a bullet of
     its own under the node that held it, and stays there as a bullet nobody wrote; and its Undo brings the property back
     without the values, and without the tags that gave it (read in Logseq 2.0.2's own code, logseq.outliner.page/delete!, and
     tried, 28 November 2026). So the property is first taken off each node that holds it, one write each, which deletes the
     value with what is written under it as Logseq's own removal does; then off each tag that gives it; then its page is
     deleted, as Logseq lets a plugin delete any page by its uuid. Answers the steps it took: that many steps of Logseq's Undo
     bring back the property, every value and every tag that gave it (tried, 28 November 2026). Refused halfway, its first
     steps are taken back. A property of Logseq's own is left to Logseq, which refuses it. */
  async dropProperty(uuid) {
    const at = sure(uuid), [[id, ident] = []] = await G.read.q(`[:find ?p ?i :where [?p :block/uuid #uuid "${at}"] [?p :db/ident ?i]]`), own = String(ident || '').replace(/^:/, '');
    if (!MINE.test(own)) { await logseq.Editor.deletePage(at); return 1; }
    // Every node holding it, one in Logseq's Recycle too, but for what stands on its own page, which goes with the page.
    const [holders, tags] = await Promise.all([G.read.q(`[:find ?u :where [?b :${own} _] [?b :block/uuid ?u] [(not= ?b ${id})] (not [?b :block/page ${id}])]`),
      G.read.q(`[:find ?t ?u :where [?t :logseq.property.class/properties ${id}] [?t :block/uuid ?u]]`)]);
    const gives = tags.length ? await G.read.q(`[:find ?t ?o :where [?t :logseq.property.class/properties ?o] [(contains? #{${tags.map(([t]) => t).join(' ')}} ?t)]]`) : [];
    let steps = 0;
    return whole(async did => {
      for (const [u] of holders) { await did(logseq.Editor.removeBlockProperty(String(u), own)); steps++; }
      // A tag that will not let it go (one of Logseq's own) loses it with the page all the same, and Undo does not put it back there.
      for (const [t, u] of tags) { try { await G.write.tagProperties(String(u), gives.filter(([one, o]) => one === t && o !== id).map(([, o]) => o)); } catch (error) { console.warn('Logseq Plugin: a tag kept a property being deleted', error); continue; } await did(Promise.resolve()); steps++; }
      /* A property hidden while empty is not deleted by Logseq, which says nothing of it (seen in 2.0.3 and 2.0.4, 5 December
         2026: the plugin said it was deleted, and it stood). It is shown again first, then deleted; Undo brings it back hidden. */
      const [[hid] = []] = await G.read.q(`[:find ?v :where [?p :block/uuid #uuid "${at}"] [?p :logseq.property/hide? ?v]]`);
      if (hid === true) { await did(logseq.Editor.removeBlockProperty(at, 'logseq.property/hide?')); steps++; }
      await did(logseq.Editor.deletePage(at)); steps++;
      if ((await G.read.q(`[:find ?p :where [?p :block/uuid #uuid "${at}"] [?p :db/ident _] (not [?p :logseq.property/deleted-at])]`)).length) throw no('Logseq did not delete the property', 'It stands as it was.');
      return steps;
    });
  },
  /* A deleted tag brought back by Logseq's Undo comes back by its id under a new number, and under Logseq's Root Tag beside its own
     parent (tried in Logseq 2.0.2, 28 November 2026). Here it is taken from under Root Tag where it stands under a tag of its own
     as well. Answers its number, 0 where it did not come back. */
  async tagBack(uuid) {
    const at = sure(uuid), [[id] = []] = await G.read.q(`[:find ?t :where [?t :block/uuid #uuid "${at}"]]`);
    if (!id) return 0;
    const over = await G.read.q(`[:find ?u ?i :where [?t :block/uuid #uuid "${at}"] [?t :logseq.property.class/extends ?p] [?p :block/uuid ?u] [(get-else $ ?p :db/ident :none) ?i]]`);
    const root = over.find(([, ident]) => String(ident).replace(/^:/, '') === 'logseq.class/Root');
    if (root && over.length > 1) await logseq.Editor.removeTagExtends(at, String(root[0]));
    return id;
  },
  /* A tag moved: put under another tag (to), or to the top (to: ''), and taken from under the ones it sat under (from).
     Answers how many writes it took: that many steps of Logseq's Undo put the tag back. Only what changes something is
     written (the tag is not put under a tag it is under already, nor taken from under one it is not under), so each write
     counted is a step that stands on Logseq's history; refused halfway, those steps are taken back. */
  async moveTag(uuid, to, from = []) {
    const tag = sure(uuid), low = one => String(one).toLowerCase();
    let under = to ? sure(to) : '', off = from.filter(was => was !== to).map(sure);
    try {
      const now = new Set((await G.read.q(`[:find ?u :where [?t :block/uuid #uuid "${tag}"] [?t :logseq.property.class/extends ?p] [?p :block/uuid ?u]]`)).map(([u]) => low(u)));
      if (now.size) { if (under && now.has(low(under))) under = ''; off = off.filter(was => now.has(low(was))); }   // nothing read: nothing known, every write asked for is made
    } catch (error) { /* then every write asked for is made, as before */ }
    return whole(async did => {
      let steps = 0;
      if (under) { await did(logseq.Editor.addTagExtends(tag, under)); steps++; }
      for (const was of off) { await did(logseq.Editor.removeTagExtends(tag, was)); steps++; }
      return steps;
    });
  },
  /* A page of the person's own by this name, made if there is none, with one of the person's tags when one is given; answers
     its uuid. A name that already has a page answers that page. Where the tag is refused, the refusal says that the page was
     made and carries the one step of Undo that takes it away. */
  async newPage(name, tag = '') {
    const title = String(name || '').trim(), tagged = tag ? sure(tag) : '';
    if (!title) throw no('a page needs a name');
    const fresh = await logseq.Editor.createPage(title, {}, { redirect: false }), made = fresh || await logseq.Editor.getPage(title);
    if (!made?.uuid) throw no(`Logseq did not make “${title}”`);
    /* A page of this name that was deleted lies in Logseq's Recycle, and Logseq answers with that one: what was then written
       on it went into the Recycle, out of sight. It is brought back, with what it held, and the person is told. */
    const binned = await logseq.DB.datascriptQuery(`[:find ?b :where [?b :block/uuid #uuid "${String(made.uuid)}"] [?b :logseq.property/deleted-at]]`).catch(() => []);
    if (binned?.length) { await logseq.Editor.restorePage(String(made.uuid)); G.say(`“${title}” was in the Recycle: it is brought back, with what it held.`); }
    if (tagged) {
      try { await logseq.Editor.addBlockTag(String(made.uuid), tagged); }
      catch (error) { if (fresh && error && typeof error === 'object') { error.steps = 1; error.left = `The page “${title}” was made all the same, without the tag.`; } throw error; }
    }
    return String(made.uuid);
  },
  /* A new bullet that points at a node through a property, with a tag when one is given; answers { uuid, steps }, steps being
     how many of Logseq's Undos take it away again. words: what it says (none: an empty bullet); page: the page it goes to the
     end of (none: today's journal). */
  async addNode(tag, ident, id, { words = '', page = '' } = {}) {
    if (!MINE.test(String(ident)) || !Number.isSafeInteger(id) || id <= 0) throw new Error('a new node points at a node of the graph through one of your properties');
    const tagged = tag ? sure(tag) : '';
    const to = page ? sure(page) : await todayPage();
    if (!UUID.test(to)) throw no('today’s journal could not be found');
    let made = '';
    // Refused at its tag or its value, the bullet is taken away again (Undo; then deleted, should it still stand): it was made
    // a moment ago by this write and holds nothing of the person's but the words they typed, which the + line keeps.
    return adding(() => whole(async did => {
      made = String((await logseq.Editor.appendBlockInPage(to, String(words || '')))?.uuid || '');
      if (!UUID.test(made)) throw no('Logseq did not make the new bullet');
      await did();   // counted only once the bullet is known to stand: a step counted for nothing would take back a change of the person's
      if (tagged) await did(logseq.Editor.addBlockTag(made, tagged));
      await did(logseq.Editor.upsertBlockProperty(made, ident, id, { entityId: true }));
      return { uuid: made, steps: tagged ? 3 : 2 };
    }, async () => { if (UUID.test(made) && await G.read.node(made)) await logseq.Editor.removeBlock(made); }));
  },
  /* Logseq keeps a tag in a bullet's words by its id, #[[uuid]], but takes the same written back through updateBlock as a NAME:
     the bullet got a second tag, a new one named by the id (found in the review of 8 December 2026, through Auto-link names,
     write/link.js: every bullet with a tag in its words and a name made a link; tried in Logseq 2.0.4: "#[[<id of Bill
     payment>]]" made a tag called by the id, "#[[Bill payment]]" put on Bill payment and was kept as its id). A link [[uuid]]
     without # is read as the id it is. So each #[[uuid]] is written as #[[its name]]; where the name cannot be written
     (unknown, or with brackets in it) nothing is written. */
  async setWords(uuid, words, { asRead = false, onlyIf = null } = {}) {
    const at = sure(uuid), text = asRead ? await G.read.asKept(at, String(words ?? '')) : String(words ?? '');
    const TAGGED = /#\[\[([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\]\]/gi;
    const ids = [...new Set([...text.matchAll(TAGGED)].map(m => m[1].toLowerCase()))];
    /* onlyIf: the words the bullet held when the new ones were made from them. A part that writes on its own (on leaving a bullet)
       gives them, and nothing is written unless the bullet still holds them and nobody is writing in it, asked right before
       the write. Asked earlier, the person could go back in, type and leave in between, and the words made from the old ones
       were written over what they had just typed (found 8 December 2026: lost in 5 of 16 tries, gone back into 0.3 to 0.8 s
       after leaving, on a large graph). Answers false where nothing was written. */
    const still = async () => onlyIf == null || ((await G.read.typed(at)) === onlyIf && (await G.touch.writingIn()) !== String(at).toLowerCase());
    if (!ids.length) return (await still()) ? logseq.Editor.updateBlock(at, text) : false;
    const names = new Map((await G.read.q(`[:find ?u ?t :where ${G.read.amongUuids('?u', ids)} [?n :block/uuid ?u] [?n :block/title ?t]]`)).map(([u, t]) => [String(u).toLowerCase(), String(t ?? '')]));
    if (ids.some(id => !names.get(id) || /\[\[|\]\]/.test(names.get(id)))) throw no('The words were not written: a tag in them could not be written by its name');
    if (!(await still())) return false;
    await logseq.Editor.updateBlock(at, text.replace(TAGGED, (all, id) => `#[[${names.get(id.toLowerCase())}]]`));
    /* A tag made a few seconds before (typed as a new #name in the bullet) was put on and taken off again a tenth of a second
       later, even when written three seconds after the bullet was left; a tag some minutes old stays (Logseq 2.0.4, 8 December
       2026). So the tags the words hold are looked at once things are still, and one taken off is put back. The words keep
       #[[name]] as typed and show it as plain words until the bullet is written in again, which is why Auto-link names leaves a
       bullet with a tag in its words alone (write/link.js). */
    for (let look = 0; look < 2; look++) {
      await new Promise(done => setTimeout(done, 400));
      const on = new Set((await G.read.q(`[:find ?u :where [?b :block/uuid #uuid "${at}"] [?b :block/tags ?t] [?t :block/uuid ?u]]`)).map(([u]) => String(u).toLowerCase()));
      for (const id of ids) if (!on.has(id)) await logseq.Editor.addBlockTag(at, id);
    }
  },
  async addBullet(at, words, { under = false, page = false } = {}) {
    const text = String(words ?? '');
    const made = await adding(() => page ? logseq.Editor.appendBlockInPage(sure(at), text) : logseq.Editor.insertBlock(sure(at), text, { sibling: !under }));
    return String(made?.uuid || '');
  },
  /* A file into the graph. Logseq's plugin API has no call that makes a file's node; its own editor makes one when a file is
     pasted into an empty bullet (ground/touch.js fileInto), in one write: the file is copied into the assets folder and the
     bullet becomes the file's node. So: an empty bullet (one step of Undo), then the paste (one more). Everything that can be
     known to fail is asked first, so a refusal leaves nothing: Logseq takes no file whose checksum the graph holds, none
     without an ending, none over 100 MB. Refused after the bullet was made and before the paste, the bullet is deleted by its
     own id, and only while it is still empty. Once the file was pasted and Logseq has not made the node in time, the bullet
     stays and the refusal says so: Logseq may only be slow, and a file landing a moment later then has its bullet (the
     plugin before the rebuild learned this on 10 November 2026: with the bullet removed the copied file was left with
     nothing pointing at it). The bullet the person is writing in is set down first and opened again after, as for every
     write that adds a bullet, and the file is pasted only into the bullet made here (fileInto sees to that).
     A picture or a film takes one step more. Logseq writes its width and height as a write of its own, once the file's node
     is drawn and the file has loaded (Logseq 2.0.2's own code, the asset-container and asset-video of its blocks: the endings
     of its image-formats and video-formats; a picture tried 27 November 2026 took three steps of Undo, a text file two). So
     for such a file the node is waited on a moment longer while it stands on screen, and that step is counted only where its
     width was seen: a count one too high would take back a change of the person's, one too low leaves an empty bullet. */
  async addFile(at, file, { under = false } = {}) {
    const to = sure(at), name = String(file?.name || 'The file');
    if (!file?.bytes || !file.sum) throw no(`${name} could not be read`);
    if (!file.type) throw no(`${name} has no ending (like .pdf), and Logseq takes no file without one`);
    if (file.size > 100 * 1024 * 1024) throw no(`${name} is larger than 100 MB, the most Logseq takes`);
    const twin = await G.read.fileTwin(file);
    if (twin) throw no(`${name} is already in the graph, as “${few(twin.title)}”${twin.gone ? ', on a page in the Recycle' : ''}`);
    return adding(async () => {
      const made = String((under ? await logseq.Editor.insertBlock(to, '', { sibling: false }) : await logseq.Editor.appendBlockInPage(to, ''))?.uuid || '').toLowerCase();
      if (!UUID.test(made)) throw no(`a bullet for ${name} could not be added`);
      const empty = async () => { const words = await G.read.typed(made).catch(() => null); return words != null && !words.trim(); };
      // A picture's or a film's node is answered once its width is written, or when SIZE_WAIT has passed since it was made.
      let node = null, since = 0;
      const sized = SIZED.has(String(file.type || '').toLowerCase());
      const taken = async () => {
        const found = await G.read.fileTwin(file);
        if (!found || found.gone) return null;
        if (!sized) return found;
        since = since || Date.now();
        if ((await G.read.q(`[:find ?w :where [?b :block/uuid #uuid "${found.uuid}"] [?b :logseq.property.asset/width ?w]]`)).length) return { ...found, sized: true };
        return Date.now() - since > SIZE_WAIT ? found : null;
      };
      try { node = await G.touch.fileInto(made, file, { show: to, taken, patience: 30000 + SIZE_WAIT + Math.round(file.size / 5000) }); }
      catch (error) { if (await empty()) await logseq.Editor.removeBlock(made).catch(() => {}); throw error; }
      if (!node) throw no(`Logseq has not taken ${name} yet`, 'Its empty bullet stays on the page for when it does; delete the bullet if the file does not come.');
      const steps = 2 + (node.sized ? 1 : 0);
      // Logseq makes the empty bullet itself the file's node. Had words reached the bullet meanwhile, the node stands after it.
      if (node.uuid !== made && await empty()) { await logseq.Editor.removeBlock(made); return { uuid: node.uuid, steps: steps + 1 }; }
      return { uuid: node.uuid, steps };
    });
  },
  // Set in as Logseq's Tab does: the last bullet under the one before it.
  async moveIn(uuid) {
    const before = await logseq.Editor.getPreviousSiblingBlock(sure(uuid));
    if (!before?.uuid) return 0;
    const last = ((await logseq.Editor.getBlock(before.uuid, { includeChildren: true }))?.children || []).filter(one => one && one.uuid).sort((a, b) => (String(a.order || '') < String(b.order || '') ? -1 : 1)).pop();
    if (last) await logseq.Editor.moveBlock(uuid, last.uuid, { before: false });
    else await logseq.Editor.moveBlock(uuid, before.uuid, { children: true });
    return 1;
  },
  // Set out as Logseq's Shift-Tab does: the bullet after the one it sat under.
  async moveOut(uuid) {
    const block = await logseq.Editor.getBlock(sure(uuid)), above = block?.parent?.id && block.parent.id !== block.page?.id ? await logseq.Editor.getBlock(block.parent.id) : null;
    if (!above?.uuid) return 0;
    await logseq.Editor.moveBlock(uuid, above.uuid, { before: false });
    return 1;
  },
  // Old names, kept until the places that call them are changed: one value is setNode (a node, a day, a set choice) or setText.
  /* A day's journal page, made when the graph has none. Making it is a write of its own, which Logseq's Undo keeps as a step:
     steps says whether that step was made, so the change the page was made for is taken back whole. */
  async dayPage(day) {
    if (!G.days.valid(day)) throw no('that is not a day');
    const found = await G.read.journal(day);
    if (found) return { uuid: found, steps: 0 };
    const made = await logseq.Editor.createJournalPage(new Date(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100));
    if (!UUID.test(String(made?.uuid || ''))) throw no('that day’s journal could not be made');
    return { uuid: String(made.uuid), steps: 1 };
  },
  day: async day => (await G.write.dayPage(day)).uuid,
  placeTag: (uuid, under) => logseq.Editor.addTagExtends(sure(uuid), sure(under)),
  // Logseq refuses a name another tag or property already has, and says so: the refusal is the answer.
  rename(uuid, name) { const title = String(name || '').trim(); if (!title) throw no('a name is needed'); return logseq.Editor.renamePage(sure(uuid), title); },
  /* Logseq's own calls for a tag's properties (addTagProperty, removeTagProperty) take only a plugin's tags ("Not a valid
     tag"), so the list is written whole, with { reset: true }: without it Logseq adds the list to what the tag gives, and a
     property taken off stays on (tried in Logseq 2.0.2, 27 November 2026; with reset it is one step of Undo). */
  tagProperties(uuid, ids) { if (!ids.every(id => Number.isSafeInteger(id) && id > 0)) throw new Error('a tag is given properties by their ids'); if (!ids.length) return logseq.Editor.removeBlockProperty(sure(uuid), 'logseq.property.class/properties'); return logseq.Editor.upsertBlockProperty(sure(uuid), 'logseq.property.class/properties', ids, { entityId: true, reset: true }); },
  range(uuid, ids) { if (!ids.every(id => Number.isSafeInteger(id) && id > 0)) throw new Error('a property takes tags by their ids'); return logseq.Editor.setPropertyNodeTags(sure(uuid), ids); },
  toPage: (uuid, page) => logseq.Editor.moveBlock(sure(uuid), sure(page), { children: true }),
  // A new, empty line at the end of what a node keeps under it; answers its uuid.
  async addLine(uuid, isPage) { const made = await adding(() => isPage ? logseq.Editor.appendBlockInPage(sure(uuid), '') : logseq.Editor.insertBlock(sure(uuid), '', { sibling: false })); return String(made?.uuid || ''); },
  // Logseq's Recycle: what lies in it brought back, or deleted for good (which nothing takes back). The plugin API's own two
  // calls (tried on a deleted page in Logseq 2.0.2, 27 November 2026: each answered true and did it).
  restore: uuid => logseq.Editor.restorePage(sure(uuid)),
  async deleteForGood(uuid) {   // a copy kept first (ground/backup.js), and without one nothing goes
    await G.backup.cover(sure(uuid), 'recycle');
    const done = await logseq.Editor.deleteRecycledPagePermanently(sure(uuid));
    G.backup.used(uuid);
    return done;
  },
  /* Words, a number or yes/no written under one of the person's properties. Words written over the one value in words a node
     holds, where that value has bullets under it, change the value's own words as writing in it does: the bullets stay (tried
     in Logseq 2.0.2, 27 November 2026; a plain write would make a new value and leave the old one, with them, out of reach). */
  async setText(uuid, ident, value) {
    if (!MINE.test(String(ident))) throw new Error('a value is written under one of your properties');
    const at = sure(uuid);
    if (typeof value === 'string') { const { words } = await G.read.under(at, ident); if (words.length === 1 && words[0].under) return logseq.Editor.updateBlock(words[0].uuid, value); }
    return logseq.Editor.upsertBlockProperty(at, ident, value);
  },
  /* A day written under a date property: the day's journal page, made when the graph has none yet. Answers the steps of Undo
     it made, the page's among them, so one press of the Undo arrow takes the value and the page made for it. Where the value is
     refused after the page was made, the refusal says that the page stays and carries its one step (as a change kept whole
     does); the page is not taken back unasked. */
  async setDay(uuid, ident, day) {
    const at = sure(uuid), page = await G.write.dayPage(day);
    try {
      const node = await G.read.node(page.uuid);
      if (!node) throw no('the day’s journal could not be found');
      await G.write.setNode(at, ident, node.id);
    } catch (error) {
      if (page.steps && error && typeof error === 'object') { error.steps = page.steps; error.left = 'The journal page made for that day stays; Undo takes it back.'; }
      throw error;
    }
    return page.steps + 1;
  },
  // Everything a node holds under a property taken off.
  clear(uuid, ident) {
    if (!MINE.test(String(ident))) throw new Error('only one of your properties is cleared');
    return logseq.Editor.removeBlockProperty(sure(uuid), ident);
  },
  /* The one way to say a refusal (the owner, 24 November 2026, of Logseq's own error words in a notice: "what is this"): what
     was not done, why in everyday words, what to do. */
  refused(what, error, then = '', { quiet = false } = {}) {
    const words = [`${String(what).replace(/[\s.:]+$/, '')}: ${why(error)}.`, error?.left, error?.then, then].filter(Boolean).join(' ');
    if (!quiet) G.say(words, 'warning');
    return words;
  },
  async unfold(uuid) {
    const at = await logseq.Editor.getBlock(sure(uuid)), page = at?.page?.id;
    let steps = 0;
    for (let up = at?.parent?.id, seen = 0; up && up !== page && seen < 100; seen++) {
      const above = await logseq.Editor.getBlock(up);
      if (!above) break;
      if (above['collapsed?']) { await logseq.Editor.setBlockCollapsed(above.uuid, false); steps++; }
      up = above.parent?.id;
    }
    return steps;
  },
  undo: () => logseq.App.invokeExternalCommand('logseq.editor/undo'),
};
})();
