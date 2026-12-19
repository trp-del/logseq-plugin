# Handoff: new ways to fill things in

Written 6 December 2026, for whoever picks this work up next.

## What the owner wants

The owner still finds three things get in the way: **properties, tags, and managing the ontology**. Asked which moments,
they picked all four: choosing a bullet's tag, filling in its properties, deciding which properties a tag should have, and
tidying the tag tree.

They are now looking for **novel ways to fill things in**, and named three directions: **grammar analysis, statistics,
embeddings**. This note says what the plugin does today, how to measure a new idea, and then develops each direction
into concrete ideas. The owner found a first version of this note "extremely uninventive": they want the directions
developed, not listed.

## Rules that bind any new method

- **How sure decides what happens.** Certain: written unasked, with an arrow that takes it back. Likely: offered after the
  words, dashed, one press to take, × to dismiss for good. Unsure: nothing. A gap is better than a wrong answer.
- **Never override.** Only empty properties are filled. A value the owner took back is never written again.
- **Local and private.** No network for routine work. Reports, the README and the code hold counts only, never the words,
  values, or names from the owner's notes.
- **Ask before building.** The owner said: do not build new pieces unless asked. Propose with a picture, numbered, and let
  them answer by number.
- **Plain English.** The owner twice could not follow reports written in the plugin's own terms. Say what they will see on
  screen, in everyday words, briefly.

## What fills things in today

| Way | File | What it does |
|---|---|---|
| Certain rules | `core/sure.js` | A linked page that fits exactly one empty property; the page the bullet is on; the journal day, where earlier bullets were always dated that way. |
| Filling a tagged bullet's properties | `write/formalise.js` `decide` | Nothing since 0.89.0 (the owner: "get rid of the current system of filling properties first"). The grammar reader, days and sums, plain names, look-alike, meaning and history were taken out; six new ways, none a language model, are to be compared each on its own first. |
| Tag for an untagged bullet | `core/tagweights.js` `tell` | Learned from the tagged bullets (since 0.85.0): offered where 9 in 10 as sure were right, and nothing else (0.87.0: the rules of `core/extract.js` `kind()` and `nameSaid` taken out, "I don't like the old ways tag system"). A tag with fewer than five bullets is not offered. Offered, never put on unasked. |
| Tag for a new page | `core/tags.js` `suggester` | From the names of pages that already have tags. |

`write/formalise.js` still writes what a way calls sure (`auto`) and offers the rest as a suggestion; `decide` is where a new
way proposes. "Certain values" (`write/sure.js`, off unless switched on) still fills from links, the page and the journal day.

An earlier experiment had a local language model (through Ollama) review the ontology against rules the owner wrote. It
was taken out of the releases and lives on the branch `ontology-review`.

## How to measure an idea

- **The Auto-fill test** (the command that counted right, wrong and missed on the owner's own notes) was taken out in
  0.81.0 at the owner's word. There is no measure on their notes now: ask them what they see, or for a screenshot.
- **Ways of telling a bullet's tag** (16 December 2026) are measured on public labelled notes, short, medium and long
  apart (`tools/tagways.js`, `tools/tagways-bench.js`, out of the plugin). A command ran the same test once on the owner's
  notes (0.83.0 only, taken out in 0.84.0): Learned weights did best there, 74 in 100 right first and 59 in 100 sure enough
  to tag alone at 9 right in 10, against 27 and 12 for Auto-fill's way then. In Auto-fill since 0.85.0 ("yes build it"):
  `core/tagweights.js`, which `tools/tagways.js` measures in its place; alone since 0.87.0, the old rules taken out. How often it is right on their notes now can only be
  told by them (what they see, or a screenshot). Results: the README's "Tag ways test" and `references/decided.md` of the logseq-plugin-work skill.
- **Unit checks:** `node tools/check.js` (197 checks). Sentence cases live in `test/reader/sentences.js`.
- **Real Logseq:** `sh tools/virtual/start.sh` (in the background; it stops after two hours), then
  `node tools/virtual/real.js --port 9333`. Never run two real runs at once. The test graph is small, so it shows that
  something works, not how often it is right.
  On 16 December 2026 (0.84.0 and 0.85.0 alike) three checks failed run alone in the cloud test Logseq, before and after the
  tag change: "the count of empty properties leaves out a hidden property", "a bullet's properties stand one step apart",
  "a page opened from the scrolled journal". Four more failed only inside the full run and passed alone (property rows,
  the quick Search's hints, lines of their own, a Relations task opened). Not looked into yet.

## The directions, developed

None of this is built or tested. Each idea says what the owner would see, how it would work, and what it stands on in the
code. Examples are made up.

### The idea underneath all three

Today each property is filled by its own rule, one property at a time, and the tag is a separate guess. The three
directions do three different jobs, and they are strongest joined into one reading of the bullet:

- **Grammar** says what the sentence claims: who did what to whom, when, how much. It gives the pieces and their parts.
- **Embeddings** say what each piece refers to: which page, value or tag is meant, even in other words.
- **Statistics** say what is usual in this graph, and how sure to be.

Joined, the question changes from "what goes in this property?" to **"which kind of thing explains this whole sentence
best?"** The answer gives the tag and every property at once, and a tag that leaves half the sentence unexplained loses
to one that explains it all.

### Grammar

**G1. A tag is a sentence shape.** Every tag under the happenings root (the setting "Happenings root tag" names it) is a kind of
event, and its properties are the event's parts. For each such tag, learn from the bullets the owner already filled where
each value sat in the sentence: the verb, and the path from the verb to the value (its object, "to" + noun, "by" + noun,
the time phrase, the sum). A new sentence is then matched against every tag's shape at once. "Paid the dentist $80" is a
Payment because its verb, its object and its sum all land in Payment's parts, and the same match says which part each is.
`core/read-roles.js` already reads parts from small words and verbs, and `core/extract.js` already learns the word that
stands before a value; this turns those from per-property hints into one shape per tag.

**G2. A property is a question.** "Charged by" asks *who charged it?* "Due" asks *when?* "Amount" asks *how much?* Turn
each property's name and description into the question it answers (who, what, when, where, how much, how often), read the
sentence for the phrase that answers that kind of question, and fill it. This needs no history, so it works on a tag made
five minutes ago, which nothing statistical can. It also gives a plain way to show a gap: the empty property is an
unanswered question.

**G3. The last noun names the kind.** In "water bill", "bill" is the kind and "water" says which one. In "Dr. Lee, my
dentist", "dentist" is the kind. Read the head noun of a new page's name, and phrases like "X is a Y", "Y such as X",
"my Y, X", as statements about tags. Two uses: suggest the tag for a page from its own name's grammar (today's
`core/tags.js` suggester only compares names with other names), and **grow the ontology from the notes**: when many
untagged pages share a head noun that is no tag yet, offer that tag with those pages already in it.

**G4. Verbs name happenings, nouns name things.** The owner's tree splits lasting things from happenings. Grammar has the
same split: a bullet built on a verb reports a happening; a bare noun phrase names a thing. So the verb alone can call up
the tag by its word family (cancel → Cancellation, call → Call, pay → Payment), with a small table of endings, before any
history exists. And a new tag's place in the tree can be proposed from whether its pages are written as verbs or nouns.

**G5. The outline is the rest of the sentence.** People do not repeat themselves in notes: a child bullet says "called
them again", "same as last month", "still waiting". Resolve "them", "it", "there", "again", "same" and a missing subject
from the parent bullet, the bullet before, and the page. Today only the parent's values are passed down
(`core/read-propose.js`, `parent`); this would read the reference itself.

**G6. Tense and mood set the status and the date's kind.** "Will pay", "need to call", "paid", "waiting on", "was meant
to" say Todo, Done or Waiting, and say whether a day in the sentence is a deadline, a plan or a completion.
`core/read-dates.js` does the day's kind; the status and the tag (a Waiting, a Project) could come from the same reading.

**G7. Counting words.** "2 of 6", "third", "every three months", "$40 a month", "final" are small grammars of their own.
They fill sequence, frequency and total properties, and joined with S1 below the plugin can say "this is number 4".

### Statistics

**S1. Rhythm.** Many happenings come back: a bill each month, a visit each half year. For each tag and its main page
(the payee, the doctor), find the rhythm in the journal days: the usual gap, the usual day, the usual sum. Then:
- the whole record can be offered when the owner starts the next one near its usual day (tag, payee, usual sum, next number);
- a property like "how often" can be worked out from the days instead of asked for;
- a sum far from the usual one gets a quiet mark, which catches a slipped decimal;
- one that is overdue by its own rhythm can be listed quietly ("usually here by the 7th").

**S2. What decides what.** Count, across the owner's bullets, where one property's value always comes with the same
value of another (the payee always goes with the same account; the kind of bill always goes with the same payee). Three
uses, rising in ambition:
- fill the second from the first, on the strength of how many times it has held;
- **tidy the ontology with it**: a property that never varies for a given page belongs on that page, not on every
  happening. Offer to move it, which removes a property the owner fills again and again;
- **stop filling it at all**: show the value on the happening by reading it through the link, never storing it.
  `core/through.js` (derived relations) already reads through links for lists; this is the same step for one value.

**S3. The owner's own sentence shapes.** People write the same kind of note the same way. Line up the bullets of one tag
and find the fixed words and the changing slots, the way log files are mined for templates (Drain is the well-known
method): "‹thing› bill $‹sum› paid to ‹payee›". A new bullet that fits a known shape is read slot by slot, with the
confidence of an exact match. The same shapes can be offered **while typing**, as a faint completion with slots, so the
bullet is written in a shape that fills itself.

**S4. The tag tree that the notes imply.** Take every tagged bullet and the set of properties it actually has filled.
Formal concept analysis builds from that table the tree of kinds the data implies. Lay it over the real tag tree; every
difference is a tidy-up to offer, with its count as evidence:
- a property filled on every child tag: move it up to the parent;
- a property on the parent filled under one child only: move it down;
- one tag whose bullets fall into two groups with different filled properties: split it;
- two sibling tags with the same filled properties: merge them;
- a property almost never filled anywhere: take it off (and meanwhile stop counting it as missing);
- a page property whose values all carry one tag: narrow its range to that tag (which unlocks the name readers, since
  `core/extract.js` reads an open-range property from links only);
- a text property with a few repeated values: make them choices; text values that are page names: make it a page property.
This is the "worth a look" list for the Ontology page, generated, not hand-written.

**S5. Every press is a lesson.** The plugin already keeps, on the Mac, what was written, what was offered, what was taken
back and what was dismissed (`lk.formalise-written`, `-pending`, `-dismissed`). Count them per property and per rule. A
rule the owner keeps accepting for a property moves up to writing unasked; one the owner undoes or dismisses moves down to
offering, then to silence. The line between the rungs is then drawn by the owner's own behaviour, per property, not by
hand in the code.

**S6. When a property is usually filled.** Some properties are filled the moment a bullet is written, others days later
(a completion day). Learn the usual delay per property. Before it, the property is not "missing"; after it, it is.

**S7. The old notes.** Everything above also reads bullets written before it existed. A review page could list what would
be filled across the whole graph, grouped by rule, a press per group or per row. The Auto-fill test already walks the
graph this way.

### Embeddings

**E0. Getting them on the Mac.** Three routes, none tried in the plugin:
- **A static word-vector table** (model2vec's "potion" models): a table of vectors and an average, no neural network at
  all. About 8 to 30 MB, about a millisecond a text, plain JavaScript (a community port exists). The cost: a word means
  the same wherever it stands. Try this first: it is the only one small and simple enough to ship in the zip.
- **A small sentence model in the page** (all-MiniLM-L6-v2 or bge-small through transformers.js, WASM or WebGPU):
  understands context, tens of megabytes, tens to hundreds of milliseconds. Check first that a Logseq plugin can load it.
- **A local Ollama** with an embedding model: best quality, but the owner must have it running. The `ontology-review`
  branch already talks to one.
Vectors would be worked out once per bullet and page, kept on the Mac, and redone when the words change.

**E1. Which page is meant.** Grammar finds the phrase ("the power company"); the property's range says which pages could
fill it; compare the phrase with each of those pages by meaning: its name, its description, and the sentences it has
appeared in. This links names the owner never typed exactly, short forms and other words for the same thing.
`core/meaning.js` does this with shared word stems only.

**E2. Which property a phrase is for, with no history.** Compare the words around a phrase ("paid to ___") with each
empty property's name, description and question (G2). The nearest takes it. Works on a brand-new tag.

**E3. A tag as a region, with an edge.** Each tag is the middle of its bullets' vectors. A new bullet near one middle and
clearly nearer than the next gets that tag offered. A bullet far from every middle is its own signal: *this may be a new
kind*. When several such bullets sit near each other, offer a new tag for them, named by the head noun they share (G3).

**E4. Where a new tag goes.** When the owner makes a tag while writing, the plugin asks where it goes with a list. Put
first the parent whose children it is nearest to in meaning.

**E5. The ontology's health, measured by meaning.**
- twins: two tags, or two properties, that mean nearly the same (offer a merge);
- a split: one tag whose bullets form two clear clumps (offer a subtag);
- strays: a bullet far from its own tag and near another (possibly mistagged);
- at the source: before a new page or tag is made, show the existing one that means the same.

**E6. The graph itself as vectors (the long shot).** Train small vectors on the owner's own links (page, property,
page), as knowledge-graph methods do, and ask "which page fits this property of this bullet?" as a missing-link question.
A personal graph may be too small for this alone; it could add a vote beside the text vectors.

**E7. The day as context.** A bullet's neighbours on its journal day say what it is about. Fold their vectors in when the
bullet alone could mean two things.

### Filling without filling

Three ways to make the chore disappear instead of doing it faster:

- **The sentence is the record.** Mark, inside the words, what was read as what (the sum, the payee, the day), in place
  of repeating them as a row of properties under the bullet.
- **Read through, do not store** (S2).
- **Write in a shape that fills itself** (S3).

### What I would try first, and how to compare

1. **Make the Auto-fill test a comparison bench.** Let it take several methods and report their counts side by side, add
   tags to what it judges, and for each miss count which new method would have caught it. Then every idea above gets a
   number on the owner's notes before any of it is built into the writing path.
2. **S2 and S4**: pure counting, no new dependency, and they answer two of the owner's four moments at once (filling
   properties, deciding a tag's properties) while producing the tidy-up list for the third.
3. **S1**, if the owner's happenings recur as much as bills suggest.
4. **G1**, built on the reader that is already there.
5. **E0's static table, then E1 and E3**, measured on the bench against today's word counts.

Sources for E0: [model2vec](https://github.com/MinishLab/model2vec), [its JavaScript port](https://jsr.io/@yaks/model2vec),
[potion models](https://huggingface.co/minishlab/potion-multilingual-128M),
[transformers.js speed notes](https://www.sitepoint.com/webgpu-vs-webasm-transformers-js/),
[all-MiniLM-L6-v2 for the browser](https://huggingface.co/Xenova/all-MiniLM-L6-v2/discussions/2).

## Open with the owner

Four findings from the last look; the owner agreed to all four ("ok agree", an artifact comment, 6 December 2026), built in 0.51.0:

1. The count of empty properties on a bullet includes ones the owner almost never fills, so it never reaches zero.
2. The plugin does not say which of a tag's properties are hardly ever used.
3. The Ontology page does not say what needs tidying (for example, tags used once).
4. Nobody has measured how often the suggested tag is right.

Earlier, the owner called these "not important": turning on "Update itself", making Auto-fill's menu fill on a press,
merging "Auto-fill" with "Certain values", and showing money with two decimals. Do not raise them again unasked.

## State of the code

- **0.57.2**: Ontology's properties beside the outline at every width (`tend/ontology.js` `columns`: the holder and the panel measured with getBoundingClientRect, a pixel to spare, the outline's width floored; before, clientWidth rounded a fractional width up and the panel wrapped under the outline).
- **0.57.1**: the left dot 18 from the left sidebar's edge (9 past the `.r` edge with the sidebar shut, so 18 from the menu button's lines), as the right one is from the magnifier's glass.
- **0.56.2**: a finished task opened is not faint (`touch.finished` marks `data-lk-opened` on the bullet the main view is zoomed into, a block sidebar item's own bullet and the bullet opened in a `.lk-row`; CALM.finished leaves those and an open `.lk-row` alone).
- **0.56.1**: the EmbeddingGemma download shows a bar in the message at the bottom (`ground/touch.js` `progress`: drawn in Logseq's notice, taken away before the notice is said anew, since Logseq trips over it otherwise; `ground/sense.js` sums the worker's progress every 2 MB). The owner: "add a progress bar for the download".
- **0.56.0**: the ready dot's place (`readyAt`: Left, Center, Right; `touch.ready(at)`, `data-lk-ready-at`); Preferences draws an `enum` setting with `enumPicker: 'radio'` as a segmented choice (a `select` otherwise). Shift-click ticks a range in Ontology (`tend/ontology.js` `run`, `ticks.flip(uuid, row, on, event)` from `node/node.js` and `node/table.js`). The toolbar magnifier opens and closes the sidebar's Search (`arrive/search.js`); Cmd-K keeps the quick one.
- **0.55.0** (6 December 2026, "go ahead and build the embedding tag suggestions", then "you can add download based on the model in the research"; work kept off `main` as the owner asked, on `claude/exciting-shannon-nvm5wc`): E3 built. A bullet left with no tag is offered the tag whose notes it is nearest in meaning (`core/regions.js` decides: every note of each tag read, `ground/read.js` `tagNotes`, the owner: "read all since things can be very different"; a tag as near as its three nearest notes, so a tag of several subjects is near each; the lead over the next tag learned from the notes themselves, nine in ten right, `calibrate`, at most 400 notes, again when the notes change by a fiftieth or after ten minutes; `ground/kinds.js` builds it paced in the background; `write/formalise.js` `guess`, `how: 'meant'`; words and meaning disagreeing: nothing). The model is a setting: the built-in MiniLM or EmbeddingGemma 300M q4, downloaded once from Hugging Face at a fixed revision, SHA-256 checked, kept in IndexedDB, run in a worker ended after five idle minutes (`ground/sense.js`); its tokenizer is `core/embed.js` `bpe`. Where no one tag is sure enough, two are offered side by side where nine pairs in ten held the right one (`calibrate` `pair`, `pick` `also`, `how: 'meant-two'`; the owner: "could it propose 2 tags", "yes build it"). The Auto-fill test reports words alone and meaning alone (`tagged.ways`), pairs apart (`twoRight`, `twoWrong`). Research behind the choice: `reports/Small local LLM for Logseq.md`. Next: the owner's counts from the Auto-fill test with each model, which say whether meaning should also weigh in where the words already name a tag (today the words win, and a disagreement offers nothing), and E1/E2/E5 on the same vectors.
- **0.54.0**: a past Deadline or Scheduled day in soft red on pages (Logseq's own `.overdue`, marked `data-lk-late` by `touch.finished` unless the bullet is finished; CALM.overdue, switch `calm-overdue`).
- **0.53.0**: no strike-through on finished tasks, only the fade (the owner: "i didn't say cross them out, just fade them"); Todo's Show menu lists every status, the finished ones apart and off (`arrive/todo.js` `ended`, kept as `lk.todo-ended`; `read.tasks(done, keep)`); 10 between tasks in Todo.
- **0.52.1**: the fade reaches the plugin's own rows too (`touch.finished` marks `.lk-row[data-uuid]` and `.lk-trow[data-uuid]`; the owner: "everywhere include in relations"). A canceled row's `.lk-sits` floats so the strike-through stops at the words.
- **0.52.0** (6 December 2026, the owner's four subtle changes, pictured in a canvas first; their comments there: only Ontology's tick boxes change, a long notice is narrower than a capsule and at the right corner): the dot while the keys are free (`ground/touch.js` `ready`, CALM.ready: `#head > .r::before`, `data-lk-ready` on html); finished tasks faint (`ground/read.js` `finished`, `touch.finished`, CALM.finished on `.ls-block[data-lk-done]`, the setting `finishedNames`); Ontology's tick boxes on the pointer over their column and the row of actions only once ticked (`tend/ontology.js` `onTickMove`, `data-ticks`, `data-on`, `data-ticking`); long notices (`touch.notices`: `data-lk-long`, timed by words, a failure untimed). Ideas 5–8 in the canvas wait for the owner's numbers. A status named there also leaves Todo (`read.tasks(done)`).
- **0.51.0**: the four findings. Seldom filled (`core/tags.js` `usage`, `seldom`: under 1 in 10 of at least 10 of a tag's notes) is left out of a bullet's count (`ground/read.js` `emptiesOf` seldom, `node/empty.js`), said on a tag's properties and listed in Ontology's new To tidy tab (`core/tags.js` `tidy`); the Auto-fill test reads each bullet as if untagged (`write/formalise.js` `guess` with `untagged`, `core/extract.js` `kind` with `leave`) and reports the tag it would suggest. Next: the owner's counts (the table of what each reading adds, and the tags).
- **0.50.1**: the Auto-fill test measures each reading by leaving it out (`core/score.js` `without`, `halvings`; `beside/filltest.js` `partsOf`; `core/filltest.js` `partsReport`). The owner's counts from 0.50.0, Learned column: Pops 96 of 151 right (0.49.0: 90), Main 38 of 122 (0.49.0: 41 of 119), nothing written wrong in either. Next: the owner's table, then the four findings (they said "ok go" to measuring first, then the findings).
- **0.50.0** (6 December 2026, "yes build 1 and 3"): a note is read by meaning and by grammar. Meaning: all-MiniLM-L6-v2 run by onnxruntime-web on one thread (`core/embed.js` cuts the words and pools, `ground/sense.js` loads and runs it, `vendor/minilm.onnx`); the owner's filled notes most alike vote (`core/context.js` `alike`, the pool from `ground/read.js` `notesOf`) and each neighbour carries its likeness (`like`). Grammar: `core/frames.js` reads the verb and its parts with compromise, VerbNet 3.4 gives each part's roles (`vendor/verbnet-frames.json`, built by `tools/verbnet-frames.py` from a clone of cu-clear/verbnet), and the owner's notes teach which part and role hold which property (`learn`, `weigh`: six features). Both only feed the scorer (`core/score.js`, model v 3: a model learned before is let go). In the test graph one bullet takes about 0.3 s. Not yet used: which verbs tell which tag (`learn` counts it as `told`). Next: the owner's counts from the test on Pops and Main, then the four findings.
- **0.49.0** (6 December 2026, "yes build both"): the notes around a bullet propose values (`core/context.js`, `ground/read.js` `context`), the plain rules' proposals are weighed too, and what the owner does (takes, leaves, takes back, types) is learned from (`write/formalise.js` `relearn`). The owner's counts from 0.48.0: Pops 80 bullets, 151 values, 61 of them the journal day; Main 62 bullets, 119 values, 73 not in the words. Next: the four findings the owner agreed to (empty-count without rarely used boxes, hardly used boxes shown, a tidy-up list, tags judged in the test).
- **0.48.0**: the ground under every idea above (the owner said "ok" on 6 December 2026). Rules propose
  (`core/extract.js`, `propose`), a scorer learned in the Auto-fill test weighs them, a resolver chooses (`core/score.js`); used
  only where it beat the rules alone on the owner's notes. Each new idea now adds a candidate maker or a feature to
  `core/score.js` (`NAMES`, `features`) and is measured by the test's Learned column. Still to add: tags in the test and in
  the scorer (step 4), and the owner's counts from a run of the test.
- The owner wants plain words and pictures: the ideas are drawn at https://claude.ai/artifact/XaPcn9hxvhL4EU3sTowPqL, built
  up from the basics (step 0 measure, 1 counting, 2 reading the sentence, 3 meaning, 4 all together), numbered 1 to 16.
- Releasing and numbering are described in `CLAUDE.md`.

## 0.57.0 — EmbeddingGemma: Download button, check command (6 December 2026)

The owner picked EmbeddingGemma and saw no download. The download began only from the tags warm-up (half a minute after start, once tagged bullets were read), and said nothing where the files were already kept. Now `G.sense` has `betterKept()` (files kept, none fetched: IndexedDB `count`), `download()`, `check()` (the command `lk-better-model`), and `logseq.onSettingsChanged` starts `check()` when `meaningModel` turns to EmbeddingGemma. A setting may carry `button: { word, state(), run() }`: Preferences (beside/settings.js) shows it after an enum's select; main.js strips it from Logseq's schema (functions cannot cross).

## 0.58.0 — Values like last time (7 December 2026)

The owner asked how a model could help with properties; five ways were offered and they said build all five, in order, without asking between them (`references/decided.md`). 1 is in: `ground/likewise.js`. For each empty property of a tagged bullet, the tag's bullets (the vectors `ground/kinds.js` already made) are labelled by the value they hold there, or empty, and `core/regions.js` picks and calibrates as for tags (`calibrate(..., { quiet })`: a pick of empty is no offer). Bars are learned in the background and kept 10 minutes or until the bullets change by a fiftieth. `write/formalise.js decide` adds them where nothing else fills the property; the Auto-fill test counts them apart. Next: 2 (the right property for a value that fits two), 3 (values that mean the same), 4 (a writing model, downloaded), 5 (a tag's properties from what its bullets say).

## 0.59.0 — Which of two properties; values that may be the same (7 December 2026)

2: `core/extract.js loose` finds a value the words name that two or more empty properties could take and the rules left alone; `ground/likewise.js which` labels the tag's bullets by which of those properties they hold and picks/calibrates with `core/regions.js`. 3: `core/same.js pairs` (spelled, shortened, meaning ≥ 0.9 with the built-in model), `ground/read.js valuePages`, drawn first in Ontology's To tidy (`tend/ontology.js`), Make one reuses the tag merge's `mergeNodes` and its way back. Known, not ours: the real check "on the Ontology page a tag whose name is pressed has its properties at the right of the outline…" fails with or without these changes (since 0.57.2). Next: 4 (writing model), 5 (a tag's properties from its bullets' words).

## 0.60.0 — A writing model, Qwen3 0.6B (7 December 2026)

4: `core/writer.js` (byte-level BPE matching @huggingface/tokenizers on the test texts, the chat question with thinking off, `read` holding answers against the words) and `ground/writer.js` (download, worker with its own KV cache loop through vendored onnxruntime-web, one property at a time: the plugin writes each name, the model only the value). Qwen2.5 0.5B was tried first and took the year for an amount; Qwen3 0.6B did better. About 4–5 s to read the question and 10–15 s a bullet in the test Logseq (one thread). Properties of free words are left out: it put "60 dollars" under Installment. Next: 5.

## 0.61.0 — Properties your bullets keep saying (7 December 2026)

5: `core/wants.js` (amounts ≥ 1/2, days or one kind of linked page ≥ 2/5 of a tag's bullets, ten at least, where no property of the tag or a tag above it holds that kind; a node property with no range counts as holding any page), `ground/read.js tagLinks`, drawn first in To tidy with Add (`tend/ontology.js addWant`). All five ways of the owner's "how can we use a model to help with properties?" are now in (0.58.0 to 0.61.0). What remains unknown is how often each is right on the owner's notes: the Auto-fill test counts 1, 2 and 4 apart.

## 0.61.1 — Five faults in a bullet's properties (7 December 2026)

Found by a test of every place a bullet's properties show (journal, page, zoomed, sidebar, rows of Todo and Relations, each at rest, with the P mark pressed and with `p a`); the owner: "fix all five". All in `ground/touch.js`. `WORDLESS`/`NO_VALUE`: a row whose value is Logseq's blank bullet (`.property-block-container > .ls-block.is-blank`) is an empty row wherever `.property-panel-row-empty` was asked for (AT_REST, ROW_SHOWS, the `.lk-editor` rules, `EMPTY_ROW` for the count, `fillEmpty`, which presses the blank bullet to open it); Logseq keeps such a value once a text property is pressed (seen with the plugin off, 2.0.4) and nothing is written to take it away. FILL's `display: grid` for a row being filled is `flex` where the rows run across the page (as a grid the row was 0 wide: the name gone). In `.lk-editor` the line's empty pills get `order: 1` with the mark pressed, so the mark keeps its place. On a page they get `order: 2`, after `ownLineCss`'s `ALONE` (1). A value in words loses the room Logseq's bullet keeps at its right and under it. The check: `real.js` "a property of words chosen from the count and left with no words…". Not done: `read.emptiesOf` still calls a held empty value filled (the count takes it from the row on screen), whether Auto-fill then offers for it was not tried.

## 0.61.2 — `p a` holds the bullet through Logseq's second step (7 December 2026)

The check "a row of properties under a bullet … p a, on and off, changes the bullet's height once at most" failed every run (84, 60, 84), before 0.61.1 too. `ground/touch.js` `hiddenToggles`: the hold (`STEADY`) was let go 40 ms after Logseq's last change, and Logseq's second step comes about 65 ms after its first in the test Logseq; in between the bullet has a line of properties and no rows. `whole()` now asks that of each held bullet and `quiet` waits 160 ms where one is not whole (still inside the half second). Tried first and dropped: noting `data-lk-all` only once the rows are drawn, which added a frame with both the line and the rows (108). Toggled from the command palette nothing is held (the hold is armed by the keys): Logseq's own two steps show there.

## 0.62.0 — Suggestions while you write; is the writing model running (7 December 2026)

The owner: "waiting till I am on the next bullet gets in the way of fluidity", then "build the show-while-typing change with Option-Return. how do I measure it is even runnin?". `ground/touch.js` `paused(fn, ms)` (a second after the words of the bullet being written in stand still; Logseq saves them within about half a second, so `read.typed` holds them) and `writingLine(uuid)` (a line after Logseq's `.block-row`, which Logseq takes away with the text box). `write/formalise.js` start(): `preview` runs `gather`/`decide` without recording (or `guess` for an untagged bullet), `typingLine` draws the same chips (no tab stops: the keys stay in the words), `take` writes them (tag first, then that tag's properties from the same words), `alt+enter` through `touch.key` (`KEY_CODES.enter` added) takes all, and lets the key through where nothing is shown or two tags stand side by side. `onLeft` now waits for a `take` in progress instead of skipping the bullet. While typing, a plain name is not a link yet, so an untagged bullet is offered a tag less often than after leaving. `ground/writer.js` counts reads, time and values offered since start (`since()`), said by the renamed command. Real checks added: "a suggestion is reached by the keys…" (0.61.3) and "while a tagged bullet is written in…".

## 0.62.1 — the count of empty properties goes with its tags (7 December 2026)

Found by a test of every place tags show (journal, page, zoomed, sidebar, Todo, Relations, Search, Ontology, tag pages, tag path; plugin off and Calm look off to tell Logseq's from ours). `ground/touch.js` `emptySlots`: the count is put inside the bullet's own `.block-row > .ls-block-right` where that shows (width > 0), absolute at `left: calc(100% + 5px)`, middle on the tags' (`top: 50%`, `translateY(-50%)`); otherwise in `.block-main-content` as before. A count already there moves when that changes (each `count()`). The 5 is the gap it had at the end of the line, so on wide pages nothing moves (measured before and after: the same). Check: `real.js` "the count of empty properties stands right after its bullet's tags…" (lengthens "Tagged bill test" for a moment so the sidebar drops its tags; fails on 0.61.2: 179 after the tags, 48 above). Seen and left as Logseq's own: tags stacked beside words that wrap, the Tags column of a tag's table cut without "…", a tag typed with # taken out of the words leaving two spaces. Not changed: the tag path held to 24em (with the number after it there is no more room).

## 0.63.0 — The writing model, faster (7 December 2026)

The owner: "try making the writing model faster". Measured in the test Logseq (`PluginDoor.writing.timing()`: load, read, tokens, write, passes): before, load 25 s cold, reading the question 6–9 s (175 pieces), writing 10–12 s (about 0.5 s a piece). Threads are not possible (the plugin's frame is not cross-origin isolated: no SharedArrayBuffer); WebGPU is offered by Logseq's Chromium 148 (navigator.gpu) but the test Logseq has no adapter (`--disable-gpu`, no GPU), and the int8 model's ops do not run on WebGPU: it would need `model_q4f16.onnx` (570 MB, another download) and ort's WebGPU build (about 20 MB more in the release). Not tried. Done instead: `core/writer.js candidates` (the values read would accept: numbers not inside a day, days, options whose words the bullet holds) and `opening` (the question cut before the full stop after today, checked against the whole cut once); the worker chooses through a trie of the values' pieces (asked only where they part, a closing quote meaning none), keeps the opening's keys and values, and loads on `warm`; `write/formalise.js readWhole` keeps readings by uuid and plain words, begun in a typing pause (`readSoon`, one at a time), reused on leaving; a value given to two properties is dropped. After: 2–9 s a bullet (write 0.6–4 s), 3 s from leaving to its suggestions in the flow. No real check drives the model (the test profile holds it, a fresh one would not).

## 0.64.0 — The writing model on the graphics chip (7 December 2026)

The owner: "yes try the graphics chip". `ground/writer.js` MODELS: gpu16 (`model_q4f16.onnx`, 569789750, WebGPU, float16 keys and values), gpu (`model_q4.onnx`, 919096585, WebGPU, float32; a chip without shader-f16), cpu (`model_quantized.onnx`, as before). The worker chooses (`choose`: requestAdapter, shader-f16) and loads onnxruntime-web 1.31.1's WebGPU build (`vendor/ort.webgpu.min.js` + `ort-wasm-simd-threaded.asyncify.{mjs,wasm}`, 29 MB); 1.20.1's WebGPU build aborted creating a session from the 919 MB model, 1.31.1 did not. The CPU way and the meaning model keep 1.20.1 (`ort.wasm.min.js`). Keys and values stay on the chip (`preferredOutputLocation` gpu-buffer, disposed after each step unless the opening holds them); scores come back as float16 (Uint16Array, `half`) or float32. While the chip's copy is not downloaded the processor's runs (`state().cpu`); a press on Download fetches the chip's copy; after its first reading the processor's copy is deleted. A failure on the chip (session or a reading) is posted as `gpuFailed`, kept in localStorage `lk.writer-gpu-failed`, and the processor is used from then on (the reading is done again there where its copy is here). `lk.writer-force` = { kind, ep } forces a way, for checks by hand. Tried: `LOGSEQ_GPU=swiftshader sh tools/virtual/start.sh` (no shader-f16: the gpu way, about 10 s a step in software, same answers), and gpu16 forced onto the processor (same answers). Not tried: a real Apple GPU.

## 0.66.0 — Preferences sorted by what you are doing (7 December 2026)

The owner: "lets reorganize the setting. the current tabs aren't enough or they don't capture things"; they said yes to the layout offered. `beside/settings.js` GROUPS may now name one option of a feature (a setting's key) as well as features: the option is drawn in that group (`loose`, a box `.lk-set-loose`, options of one feature in a row share it) and left out of its feature's box (`elsewhere`); while the feature is off its note says where the feature is. The side list is wider (15.5rem) so the longer names fit. Real checks: the Calm sketch check walks every group and asks each switch once; new "an option standing in another group…". Known, not ours: "properties that take a line of their own…" fails at rest (only Notes shows) with or without this change; not looked into.

## Review of 8 December 2026 (0.70.5)

Fixed: a bullet with a new tag typed in its words got a second tag named by a code when Auto-link names wrote it back. Four
proposals wait on the owner's answer by number (review page): 1 hide a page's empty properties as on bullets; 2 one plain word
for "nodes"/"note"/"bullet" in Ontology; 3 Untagged pages' search as a line, like the others; 4 the Search key shown as ⌘⇧K and
set by pressing it.
A second, fuller pass the same day (0.70.6) fixed three more: plugin pages kept the page left on screen for two seconds, a tag
brought back from Deleted-page backups was not the person's own, and the wheel went through the key sheet. Proposal 5: the key
sheet's lines from Logseq in plain words like the plugin's own.

## Stress test of 8 December 2026 (0.70.7)

The owner asked for "production ready" and chose "rock solid for me" (decided.md). Done in the test Logseq with the ontology
graph, messy-graph.js, and a made-up large graph (2,700 pages, 20,000 bullets, 40 tags, 30 properties: a scratch script gave it
to import_edn; not kept). Found and fixed: (1) Auto-link names (and Certain values' web links) wrote words made from the words
left over words typed after going back into the bullet within about a second: 5 of 16 tries. `write.setWords` takes `onlyIf`,
the words the bullet must still hold, nobody writing in it, asked right before the write. Real check "words typed in a bullet
gone back into…". (2) `beside/glide.js settle` called `T.stay` on every change Logseq made while drawing a page; it read the
view's scrollTop and forced a layout each time: 2.3 s of 8 page openings on the large graph, now 0.5 s. Real check "a page
opened from the scrolled journal…". Looked at and left: the core readers took 4,000 hostile inputs (huge, nested, unicode)
without a throw or a hang; the plugin's graph questions are each fast alone (10–20 ms) and only queue behind Logseq's own
work after a page opens. Known, from test data, not faults: with messy-graph.js put in, "the count on a tagged task…" and
"the count of empty properties leaves out a hidden property…" fail because ID becomes seldom filled on Bill payment (not
counted, as decided 6 December); three checks ("a row of properties…", "the quick Search tells Return…", "properties that
take a line of their own…") failed in the full run and passed alone.

More the same day (0.70.8), the owner having said yes to going on with speed on large graphs. (3) `node/node.js load`: one
reading of a list at a time; asked again meanwhile, it is read once more after, and a reading with a newer one waiting is not
drawn. Before, the quick Search's letters each started `read.search` (0.4 s alone on the large graph, mostly `describe`'s ten
questions) and they queued in Logseq. Real check "letters typed in the quick Search never have two readings…" (it slows
read.search itself, so it fails without the change on a graph of any size). (4) `arrive/search.js`: the quick Search shown
late (its 350 ms cap) takes the height its first list had last time (`lk.search-tall`); the check "the quick Search shows once
drawn…" now opens it twice and asks for that height from the first frame (it passed falsely where the list came after its
samples). Left: `read.describe` asks ten questions for 40 nodes (0.4 s on the large graph, 0.06 s brief); each alone is
12–60 ms, the cost is Logseq answering one at a time, so fewer, joined questions would be the next gain. Logseq's window
crashed once in a full run on the large graph (its db worker's log had grown to 1 GB from an invalid-block warning the Paste
check provokes on purpose); not seen again after a restart. The full run on the large graph: 90 of 95, the five explained
(two by messy-graph's data, three pass alone).

## The owner's list of 10 December 2026 (0.71.0)

Five asks in one message, all built (decided.md has their words). (1) Left sidebar, `ground/touch.js sideNav`: Logseq's press
over the top rows is kept in the page but unseen (`CALM.left`), and a right-click on a row moves the press's box under the
pointer (position fixed, no size) and presses it, so Logseq's own list opens there; the box goes back once the list is shut
(Logseq keeps the list anchored to the press while it is open, so putting it back at once sent the list to the corner). A day
of two figures: 11px, nowrap (`ground/look.js`). (2) Folded note, `beside/folded.js`: no ↳; drawings from `G.look.file(kind)`
(image, doc, video, audio, file); `core/search.js fileKind` says which types are which; a PDF is a doc. (3) Search finds
files: `ground/read.js allFiles`, `core/search.js fileAsk / fileFits`, joined in `arrive/search.js searched`, so both Searches
have it; a file's row has `data-lk-file` on its bullet (`node/line.js`). Other words narrow by the file's name only, not by
what the file says inside. (4) OR / NOT / minus / quotes: `core/search.js ask`, read by `narrow`, `score` and `index.find`;
with OR or NOT typed the words are never read as a sentence. (5) To tidy, `tend/ontology.js`: new headings (`TIDY`), `misfits`
split in two lists, a fold arrow per line with its bullets under it (`bulletsOf`, `mountUnder`), Take off… (`mend('seldom')`),
Delete… (the shared red question, in a slot under the line), Not this at rest, a bottom message after each change.
Left: "Text properties that hold numbers or dates" has only Not this (changing a property's kind is not built); the owner's
other way of showing a line's bullets, in a sidebar "like in tag outline", was not built; no PDF in the test graph, so "pdf"
was tried only in the unit checks. The check "a property seldom filled…" now removes its three test properties (it left
them in the test graph, and they showed under Unused properties). A page deleted in the test graph stays in its Recycle under
its name, and `createPage` with that name hands back the deleted one: scripts that make pages need new names each time.

The same day, a second report (a suggestion under an emptied bullet; "Esc does not clear"), in 0.71.0 too. Three causes:
`touch.paused` heard only the browser's "input", and Logseq changes the words itself on some keys with no such event (all
selected and deleted; a bracket it closes), so the line was never read again: it now reads the box after each key too.
`paused` said the writing had stopped only when no bullet was written in, not when the keys went into the next bullet. And
`write/formalise.js` took the line away through `touch.writingLine`, which answers null once the bullet is left, so nothing
was removed (the comment said Logseq takes the line away with its text box; it does not). Real check "what stands under the
words of a bullet being written goes with them…" (fails on the code before).

The full run of the real checks before 0.71.0: 91 of 99 passed; four of the eight pass alone ("a row of properties…", "the
quick Search tells Return…", "properties that take a line of their own…", "in a list of Relations with its days in front…");
four fail alone the same way on 0.70.8's code in this session's test Logseq, so not from this work, and not looked into:
"on the Ontology page the tag’s properties are put away…", "each switch of the Calm look stands once in Preferences…" (no
sketch under calm-notices), "a bullet’s properties stand one step apart…" (one gap of -504: the row wraps), "a page opened
from the scrolled journal: while…" ("no link in the journal": today's journal in this fresh test graph has none).

0.72.0, the same day: asked which way To tidy should show a line's bullets, the owner chose the panel at the right
("the side panel could show much more bullets … the width can be bigger than the tags page"). `tend/ontology.js`: an
`<aside class="lk-tidy-side">` beside `.lk-tidy`, outside what To tidy draws anew (a bullet opened in it stays open while the
list changes); `chosen` is the one line it shows, `sideShow` / `sideShut`, `bulletsRead` shared with the under-the-line lists,
which remain for the sidebar (`wide` false). Width `clamp(280px, 40%, 600px)`; the list takes the rest, and where it is under
560 wide a line's why goes under its names (a container query on `.lk-tidy`). The real check "To tidy says what does not
hang together…" asks for the panel on the page and the unfolding in the sidebar. That check and others leave Z… tags,
properties and pages in the test graph when they fail part-way; four unused properties and more push a new one behind
"more" in To tidy, which the check now presses.


0.73.0, the same day: "it would be nice though that when I type `type:` or `kind:` the file formats appear and I can type to
select one. Searching withing files would be good. fix 4" (and To tidy's "Text properties that hold numbers or dates" with
only Not this is fine as it is: "this is fine if text properties do this").
- Fix 4: `tend/ontology.js` `bulletsKnown` counts every line (misfits through `misfitHolders`, 'same' and 'wants' too), so
  each line's press at its right end has its number; the real check "To tidy says what does not hang together…" asks for one
  on a line of each list.
- `type:` / `kind:`: `core/search.js` `fileOp`, `fileChoices`, `isOp`, and `fileAsk` reads them (`starts` for a half-typed
  type, `only`). `arrive/search.js` draws a line of choices named Type or Kind (`opLine`, kind 'op') while one is typed at the
  end of the line, in both Searches; Tab and Enter take the lit one (`takeOp`); such words are never read as a sentence, and
  Logseq's search is not asked them (`searched`: every OR side with one asks for files only).
- Inside files: `core/filewords.js` reads words out of bytes (zip pieces through an inflate handed in, XML, RTF, old Word's
  runs, Snappy for Apple's `.iwa`); `ground/touch.js` `pdfText` uses Logseq's own pdf.js (`pdfjsLib` in its window);
  `ground/inside.js` reads each file of the graph once, from `<graph folder>/assets/<uuid>.<type>`, in the background when
  Search opens, and keeps the words in IndexedDB (`logseq-plugin-inside`, under the file's uuid). `searched` finds a file whose
  words hold the words of an OR side (`within`), scored 45 (`core/search.js` score, `node.inside`), the words around them as
  its why; a file's type now stands before its why (`node/line.js`). In the sidebar such a row leaves out where it sits (the
  two-line clamp otherwise cut the quote with a second "…"). Real check "Search finds a file by the words inside it…" adds a
  made-up PDF and Word file (`madePdf`, `madeDocx` in `tools/virtual/real.js`) and takes them away. Not tried: a real Pages,
  Numbers or Keynote file (none can be made here); how long the first reading takes on a large graph.

0.73.2, 11 December 2026: the owner's Search key setting read "mod-shift-k" (dashes), which `arrive/search.js` did not read
(it split on +), so no key was set: the hint showed "MOD-SHIFT-K" and Logseq's own Cmd-Shift-K (search in the page) ran. Dashes
between keys now read as +. The real check "a Search key set in the plugin's settings…" sets "Mod-Shift-Y", waits a second
for the setting to be saved before the reload, and waits for the key to be listed (it moved on too early before, and passed by
luck); it also asks that the key in the popup Search takes its words to the sidebar's.

0.75.1, 13 December 2026: the owner said the tag and property suggestions "aren't very good", and asked which way, picked all
four (wrong tags, wrong values, the plain ones missed, too much). Ten everyday bullets, untagged and tagged, were written in the
test Logseq (a probe typing each, reading the line under the words and what stood after leaving it). Fixed: `core/extract.js`
`nameSaid` (a tag whose name's words are all in the bullet's words, in any form, counts 4 + 1 a word past the first in `kind`;
a name inside a longer one said gets nothing; a plain-form word right before another content word only describes it);
`ground/read.js` `lastLike` (offered only where the newest two bullets holding the named value agree on the property);
`core/read-dates.js` (a bare "the 15th" with words of what was done is the one that went). Left as is, for want of a measure
on the owner's notes: a lower-case one-word name ("electricity") still fills nothing, by `core/meaning.js`'s rule; tags by
meaning could not be tried (the test graph is too small for the bar to be learned). The owner's "too much" was not looked at
apart from the wrong ones going: ask with a picture of their own line if it stays.

- **0.75.2** (13 December 2026, "test it with EmbeddingGemma and Qwen3 0.6B and the writing model"): about 180 made-up bullets put into the test Logseq (a scratch script, removed after), the Auto-fill test and bullets typed by hand run with each model. Tags, alone: built-in 66/76 own, EmbeddingGemma 75/76; on 14 new bullets EmbeddingGemma 13/14, built-in 6 (+2 pairs). Found: the words' tag lost every disagreement, so `write/formalise.js guess` now offers the meaning's tag where it is one sure tag; `core/extract.js nameSaid` leaves "called off" and the last word of a capitalised name. Not fixed, for the owner to see: EmbeddingGemma offers a tag to bullets that have none of the kinds (made-up "Lunch with…" got Project), since calibration learns only from tagged notes. "Values like last time" with EmbeddingGemma: 19 right, 3 wrong (built-in 22/0). The writing model was never asked in the test graph: every value it could choose (an amount, a day, a name in the words) the rules had filled already; with the sentence reader not yet loaded, right after a reload, a day such as "paid on the 15th" is left for a while.
- **0.75.4** (13 December 2026, "I found embeddinggemma not useful and overly tagging", then "back to the small model"): `ground/sense.js` sets the tag model back to the built-in one once per Mac (localStorage `lk.meaning-back-to-built-in`), keeping EmbeddingGemma's files; `write/formalise.js guess` offers nothing again where words and meaning disagree (0.75.2's meaning-wins taken back). Checked by hand in the test Logseq: picked EmbeddingGemma, reload, built-in; picked again, it stays.

- **0.81.0** (16 December 2026, "I have begun to trim nodus. i want to go further", then, from a page of seventeen numbered
  cuts, "Cut 1, 2, 5, 10, 13"): taken out, with what only they used: the Auto-fill test (`core/filltest.js`,
  `beside/filltest.js`; `labelOf` moved to `core/score.js`, which `relearn` in `write/formalise.js` still uses: Auto-fill
  learns from presses, and from the bullets the test kept in `lk.autofill-local-tested` where a Mac holds them), Diagnostics
  (`core/diagnose.js`, `ground/diagnose.js`, `beside/diagnose.js`, `G.clock`, the key-press log and the page probes in
  `ground/touch.js`, the stack kept with every notice), "Update itself" (`touch.plugins.self`, `core/update.js` `newer`),
  Alfred (`beside/outside.js`, `ground/outside.js`, `alfred/`, `read.holds`, `search.rank`, `markdown.page` and `outline`,
  `touch.inPage`) and Side-by-side pages (`beside/split.js`, the right half in `ground/touch.js`; Search keeps
  `touch.sidebar.isOpen`/`setOpen`). Kept, though offered: the other twelve (`references/decided.md`).
- **0.82.0** (16 December 2026, "Also remove 17"): Focus in Quiet taken out (`beside/quiet.js`); the group "Upkeep and other
  apps" in Preferences is now "Upkeep". The real check of what was cut covers it too.
- **0.86.0** (16 December 2026, of item 30 on the page of look changes: "we should at emails as part of the items to count",
  then "Bullets tagged #Email"): `G.read.folded` gives `email`, the bullets at any depth whose tag is Email (by name, any
  capitals) or extends it (`emailTags` in `ground/read.js`); `beside/folded.js` draws Tabler's `mail` with the number after
  the tasks. Of the 31 look changes on that page (artifact 44e7135e-830f-40c8-93d3-0ba00e518894) the owner
  then said "Keep all 31": none taken out.
- **0.87.0** (16 December 2026, "I don't like the old ways tag system"): a tag is offered to a bullet with none only by
  `core/tagweights.js`. Taken out: `core/extract.js` `kind` and `nameSaid` with their word lists, `ground/read.js` `kindSeen`
  and `linkedBy`, the `how: 'kind'` suggestions (those left waiting are let go of in `write/formalise.js` `live`), and Today's
  way from `tools/tagways.js`. The real checks of a tag offered now teach two tags first (`teachTags` in
  `tools/virtual/real.js`: the test graph's own tags have too few bullets to learn); a new one fails on 0.86.0, where
  "Called the plumber…" was still offered Call.
- **0.88.0** (16 December 2026, "yes give tags their own switch"): `formaliseTagOn` ("Suggest a tag", default on) in
  `write/formalise.js`: `guess` gives nothing while it is off, the learning starts by it, `onLeft` and `preview` run for
  either switch (properties only with `formaliseAutoOn`), a tag taken while writing fills its properties only with
  `formaliseAutoOn`, and `live` hides waiting tags while it is off (`draw` reads the switch again). Preferences' picture of
  Auto-fill has a tag line (`beside/settings.js`). Real check: "Suggest a tag" is a switch of its own, fails on 0.87.0.
- **0.89.0** (16 December 2026, "It is not that very good at filling in the properties. create proposals that don't use LLM",
  then, offered six ways: "Compare all seprately first to see, then, if needed, we can combine them to complement each other.
  get rid of the current system of filling properties first"): taken out `core/reader.js`, `core/read-*.js` (the look-alike
  engine and its text helpers moved to `tools/` for `tools/tagways.js`), `core/meaning.js`, `core/context.js`,
  `core/score.js`, `core/frames.js`, `ground/grammar.js`, `vendor/` (compromise, VerbNet frames), the rules of
  `core/extract.js` (it keeps `money`, `dates`, `slips`), `ground/read.js` `heldAs`, `context`, `notesOf`, `lastLike`,
  `habits`, `meaningFacts`, `agreement`, the scorer's learning (`relearn`; presses are still kept in `lk.autofill-presses`
  for a way that learns from them), the tools `formalise-auto.js`, `formalise-score.js`, `verbnet-frames.py` and their tests.
  `decide` in `write/formalise.js` proposes nothing; the delivery (written when `auto`, waiting chips, undo arrows, the
  typing line, keys) stays. The switches `formaliseAutoOn`/`formaliseFillOn` and the command `lk-formalise` left the
  settings and palette; their stored values stay, and `formalise-real.js` went too. The six ways are measured apart by `core/fillways.js`
  (pure; `test/fillways.test.js`), on public notes by `tools/fillways-bench.js` (README, Fill ways test), and on the owner's
  notes by the once-only command `lk-fillways` (`beside/fillways.js`, counts only; real check "the comparison of ways of
  filling properties"). Next: the owner pastes its counts; then take the command out (as 0.84.0 did for tags), write the
  counts into the README, and propose the way, or a combination, the counts favour.
  Full real run for 0.89.0: four checks fail alone the same way on 0.88.0's code (Ontology's put-away properties, the Calm
  look's switches in Preferences, properties one step apart, a page opened from the scrolled journal), so not from this work.
- **0.90.0** (16 December 2026): the owner pasted the fill ways counts (README, Fill ways test); the command `lk-fillways`,
  its part and `ground/read.js` `fillWayNotes` are taken out, `core/fillways.js` moved to `tools/`. On their notes 77 in 100
  values are not in the bullet's words, no way reaches 9 right in 10, the best two (nearest twin, words point) are right about
  3 in 10 as a first guess. Proposed to the owner: fill nothing by itself; in a property's list of values, put first the values
  their most alike bullets hold, to press. Waiting on yes/no.
- **0.91.0** (16 December 2026, Todo's projects and Now, from the page "Todo: projects and now", ideas 1 to 5 and 8):
  `ground/read.js` `plans(ids)` (projects: nodes tagged Project or under it; a task's project by Task of, then the nearest it sits
  under, walked up `:block/parent`, then a link, `core/todo.js projectOf`; Now: the checkbox property named Now, ticked) and
  `nowFinished`; `ground/write.js` `taskOf` and `setNow` make "Task of" (node, range Project) and "Now" (checkbox, `hide?`) on
  first use, one at a time (`making`). `core/todo.js` `now`, `projectIn` ("for kitchen"), `by('project')`. `arrive/todo.js`: Now
  first in every grouping and Now only (`lk.todo-now-only`), By project, the project as a task's grey line (not where its words
  link it), the word at a row's end (`node/node.js` opts.end, `.lk-end`, room kept by the row's 38 of padding, on the day's
  baseline at top 4), the key n (the line's own keys, and a command `lk-todo-now` on n for the row under the pointer or the
  selected bullets), Project… and Add to Now in the right-click, and a `G.node.follow` that unticks Now on finished tasks.
  `--lk-chosen` in `ground/look.js` is Logseq's link colour. Not done: ideas 6 (a project's next step and "2 of 6 done") and 7
  (choosing the day's few). Checked in a Logseq 2.0.4 on the owner's Mac, started with its own empty home folder so their graphs
  stayed out of reach (HOME and `--user-data-dir` in the scratchpad): real check "Todo: a task belongs to a project…", fails on
  0.88.0.
- **0.92.0** (16 December 2026, "Is project"): `read.plans` also counts nodes ticked under a checkbox named Is project, and the
  nodes of a tag so ticked or of a tag under it (`heads`); `write.setIsProject`; command `lk-is-project` on `touch.actingNode`
  (the page in view, a tag's page too, or the selected bullet). `write.taskOf` makes Task of with no range now, and opens a
  Task of held to Project (0.91.0) once a project outside it is asked for. Real check "a tag ticked Is project…", fails on 0.91.0.
- **0.93.0** (16 December 2026, the origin audit): a command to run once, `lk-origins` (`beside/origins.js`, "Auto-fill: Count
  where my filled values came from and copy the counts"): `ground/read.js` `originNotes` reads the tagged bullets with their
  links (from the words: `:block/refs` also holds the values), parent, the bullets beside them and the day; `core/origins.js`
  (pure, `test/origins.test.js`) puts each value in the first of seven steps and reports counts only. Real check "the origin
  count", fails without it. **Next, when the owner pastes the counts:** write them (counts only) here and in the README's
  Origin count, take the command, its part, `originNotes` and the Preferences lines out in the next release (as 0.90.0 did;
  `core/origins.js` to `tools/`, its test pointed there, the real check turned into one that it is gone), and tell the owner in
  plain words which ideas of the report's shortlist they favour: steps 2 to 5 large: copying from links, parent, the bullets
  beside and the day; step 6 large: the value used last or most (the two lines under Repeats say which); step 1: reading dates,
  amounts and names; many empties: telling first whether a property is filled at all; step 7 large: no way without a language
  model can help, only how the notes are written. Judge by how often a first guess could be right, not by 9 in 10.
  **Testing on the owner's Mac:** the installed Logseq 2.0.4 finds the home folder from the system, not from HOME, so with HOME
  and `--user-data-dir` alone it still reads and writes the real `~/.logseq` (seen in this session: it refreshed the plugin's
  settings file there, nothing lost). Use a copy of the app (`cp -cR`) with `userInfo().homedir` in its `app.asar` replaced by
  `process.env.HOME` padded to the same length, signed again ad hoc (`codesign --force --deep -s -`), started with HOME and
  CFFIXED_USER_HOME on a scratch folder and under `sandbox-exec` denying `~/.logseq`, `~/logseq` and
  `~/Library/Application Support/Logseq`. Never the installed app itself.
- **0.94.0** (16 December 2026, a note under a bullet, as in Workflowy): `beside/notes.js` (part `notes`, in Preferences under
  Writing); `ground/read.js` `note()`, `notes(uuids)`; `ground/write.js` `note(uuid)` (the property Note, type default, made
  first) and `dropNote`; `ground/touch.js` `note` (NOTE_CSS: the row of Note drawn as the second line, its name hidden, shown
  even empty while written in; `spots()` where Logseq draws none, folded, for the part's `.lk-note-line`; `fold()` presses the
  arrow, as Logseq's `setBlockCollapsed` left a bullet open on screen once its note was written in) and `key('ctrl+enter')`
  (Ctrl alone). Real check "A note under a bullet…".
  Full real run for 0.94.0: four checks failed in the full run and pass alone (rows of properties, quick Search, own-line
  properties, Relations' days); three fail alone the same way on 0.93.0's code (a page made under a deleted page's name: "made is
  not defined" in the check itself; properties one step apart; a page opened from the scrolled journal), so not from this work.
- **0.95.0** (16 December 2026): the owner pasted the origin counts (README, Origin count); `lk-origins`, its part, `originNotes`
  and its Preferences lines are out, `core/origins.js` is in `tools/`. Of 199 values 78 (39%) are new, so about 6 in 10 is the
  most any way without a language model can reach. What the counts favour, of the report's shortlist: **test 1** for links (23),
  the journal day (13) and the bullet beside (30, only 17 written earlier), not the parent (4); **test 5**, written dates, names
  and amounts (38 values, the largest single source: raise it from fifth); **test 2**, filled or empty, learned per tag and
  property (75 in 100 in hindsight against 53). Weak: **test 3**, memory (13 values only it can reach; where used, the value
  used last, 31 of 41, beats the most common, 22), and 7 (recurring series). Leave text properties (30 of 49 new). Judge each
  by replay in written order, first guess right, against the nearest twin. Nothing more is to be built until the owner says.
- **0.96.0** (16 December 2026, "Yes, test them"): a command to run once, `lk-replay` (`beside/replay.js`, "Auto-fill: Test three
  ideas for filling on my notes and copy the counts"): `ground/read.js` `replayNotes`, `core/replay.js` (pure,
  `test/replay.test.js`), README "Three ideas for filling, replayed". Real check "three ideas for filling", needs the command.
  **Next, when the owner pastes the counts:** write them here and in the README, take it out in the next release as the origin
  count was in 0.95.0, and say which idea, or all together, is right more often as a first guess than the nearest earlier bullet
  (the line "Right where the nearest earlier bullet was wrong" compares them value by value). About 190 values: a figure can be
  off by about 7 either way.
- **0.96.1** (16 December 2026): the note is drawn by the plugin under every bullet (`.lk-note-line`, right after the words,
  before the line of properties), Logseq's row of Note hidden except while written in (`touch.note.opening` marks the bullet as
  the note opens; then the drawn line and the line of properties are out of sight). Before, the row stood under the line of
  properties and flashed as p a drew it in two steps ("a row of properties…" failed on height). Notes was tried and taken back.
- **0.97.0** (16 December 2026): the owner pasted the replay's counts (README, Three ideas for filling); `lk-replay`, its part and
  `replayNotes` are out, `core/replay.js` is in `tools/`. Ideas 1 and 2 together: the first guess right for 73 of 191 values (38%),
  against 28 (15%) for the nearest earlier bullet; without text properties 71 of 142. Falling back on what earlier bullets held adds
  2 right first guesses for 57 more guesses; idea 3 loses 17 right ones: neither is worth having where a value is only offered.
  The parent's value was right 8 times of 8 (the origin count had made it look not worth having). Proposed to the owner: under a
  tagged bullet, offer the value 1 and 2 find, to press, for page links, dates and numbers, not text; nothing filled by itself.
  Answered "Yes, build it": 0.99.0.
- **0.98.0** (16 December 2026): Return in a note makes the next bullet (`write.nextAfter`, `touch.note.hasOpenChildren`),
  Shift-Return is Logseq's own new line; `touch.note.newLine` went. Real check "A note under a bullet…" now presses both.
- **0.99.0** (16 December 2026, "Yes, build it"): a tagged bullet is offered what its empty page, number and date properties may
  hold: `core/around.js` (reading, places, trust; the tool `tools/replay.js` now reads with it), `read.around`, `decide` and `study`
  in `write/formalise.js`, switch `formaliseOfferOn` (its own: the old `formaliseAutoOn`/`formaliseFillOn` may still be kept as
  off). Nothing is `auto`. A tag accepted while writing no longer writes values after it: they are offered. Fixed on the way: a
  value pressed no longer said it "was filled meanwhile"; suggestions under the words stand at the words' edge. The floor of 1 in 3
  (`FLOOR`) was chosen, not measured. Checks: `test/around.test.js`, real check "is offered what its empty". The full real
  run was not made. **Next:** hear from the owner whether the guesses help or are in the way.
- **0.99.1** (16 December 2026, the owner's recording: "the subtitle on a node is extremely buggy"): the drawn line
  (`.lk-note-line`) keeps its place while the note is written in, out of sight and holding the words typed, and Logseq's row lies
  over it out of the flow (CSS anchor, `NOTE_CSS`). The line of properties is no longer put out of sight. `beside/notes.js` keeps
  what is drawn until the graph is read again (it was emptied at each change, so every note blinked) and shows the words typed at
  once. Real check "A note keeps its place…" looks at every frame. On a Mac the test Logseq runs as `nodus-lab/native.mjs` starts
  it (a HOME and profile of its own, so the owner's graphs are never opened), on port 9333, with `real-seed.js` and
  `ontology-graph.js` first.
  On a Mac the real check "a row of properties under a bullet…" fails the same on 0.99.0's code (no line of properties found in
  the seeded bullet), so not from this work; the full real run was stopped at the owner's word.
- **0.100.0** (16 December 2026): the drawn note is `G.line.marked` of the words as kept (`read.notes` gives `raw` and `names`), plain
  text under the box while written in. Return no longer puts the note down first (`setDown` waits 200 ms): `write.nextAfter(uuid,
  first)` with the caret still in the note, then `edit`; Logseq saves the note as the caret goes on (tried 8 of 8). Letters typed
  meanwhile are kept (`ahead`) and put in the new bullet. Ctrl-Return into a new note still goes through `setDown`.
- **0.100.3** (16 December 2026): a paste into a note is put in as typed (`beside/notes.js`, `G.words.pastedNote`); files and empty
  pastes stay Logseq's. The real check "Words pasted into a note…" was written but **not run**: the owner asked that no test
  Logseq be driven on their Mac. Run it in the cloud before trusting it.
- **17 December 2026, a solidity pass in the cloud, no release** (the owner: "Yes" to it; nothing they would see changed): the full
  real run passes, 109 of 109, on 0.101.0's code, the note's checks and "Words pasted into a note…" (never run before) among them.
  Nothing was wrong in the plugin. What was wrong in the checks (`tools/virtual/real.js`): every check now starts with Logseq's left
  sidebar closed (the check of the left sidebar's rows opened it and left it open: 246 less of page for every check after it and for
  the next run, which is why "rows of properties", "own-line properties", "Relations' days", "quick Search", "Ontology's put-away
  properties" and "the Calm look's switches" failed in one run and passed in the next or alone); "a page made under a deleted page's
  name" had a line of another check pasted over its own in 0.91.0 ("made is not defined"); "properties one step apart" measured a step
  across a wrapped line; "a page opened from the scrolled journal" needed a link the seeded graph does not have and now writes its
  own. `tools/virtual/start.sh` installs libsecret where it is missing (without it Logseq 2.0.4 opens no window). Seen and left: with
  the left sidebar open in a 980 window, Ontology's two tag areas stack as the properties come in and the lines lag them by 19.
- **0.102.0** (17 December 2026, "finish the two Todo ideas": 6 and 7 of "Todo: projects and now"): `core/todo.js` `by(…, step)` (a
  project's rows the soonest due, else the first written, `few: 1`, `note`), `progress` ("2 of 6 done"; cancelled not counted, nothing
  done says nothing) and `pick` ("What for today?": overdue, due today, each project's next step). A list may now carry `few` of its
  own (shown exactly, `core/lists.js shown(…, exact)`), `note` (a quiet word after its name) and `act` (a press at its head's right
  end, told to the place's `opts.act`): `node/node.js`. `ground/read.js shutTasks` reads the finished tasks' ids and statuses only,
  and only By project. `arrive/todo.js`: `pickOn` keeps `lk.todo-pick` = { day, on } (on from the first reading of a day with nothing
  in Now, until Done), the pick first, then Now, its tasks not said again under it; a press on a pick's line adds to Now
  (`opts.press`); setting `todoPickOn`. Not built: the pick learning from earlier days (the page said "could"). Real check "Todo, By
  project: a project shows its next step…"; `real.js` puts the pick away before every check. Only the checks that name Todo were run
  after the change (5 of 5), the full run before it (109 of 109).
- **0.102.2** (18 December 2026, the owner: "the autmoatic creation of links is getting in the way of PDF names I create"): Auto-link
  names leaves alone a bullet whose words hold a file's name (`core/sure.js` `FILE_NAME`, in `naming`: the whole bullet, since where
  the name starts cannot be told) and a file's own node (`write/link.js`, `read.files`). Mine, not asked: the whole bullet, and the
  list of endings. Seen in the test Logseq: "Metro Water statement December.pdf" became "[[Metro Water]] statement December.pdf".
  Real check "Auto-link names leaves a bullet holding a PDF's name…" (fails on 0.102.1). The full real run was not made; the two
  checks naming Auto-link names pass. The owner then said what they meant: "this is with assets attached which often don't carry
  the actual filename", the name of a file they attached, renamed. 0.102.2 already covers it (seen: "notes from Metro Water" was
  linked on 0.102.1, left as typed on 0.102.2); real check "Auto-link names leaves a file's own name as typed…" added after.
- **The look set apart** (18 December 2026, the owner: "Create a plan to address the large visual file", then "Proceed"; no
  release of its own, it rides with the next): the stylesheets on Logseq's screen (`OPENED`, `MARKS`, `MENDS`, `FILL`,
  `HELD_PROPERTIES`, `CALM` and the selectors only they use, about 108 KB) moved from `ground/touch.js` to
  `ground/touch-look.js`, loaded right after it. The selectors both use are written once in `ground/touch.js` and handed over as
  `touch.at`; the sheets are added to `touch` under their old names, so nothing that uses them changed. The fence for
  Logseq's markup in `tools/layers.js` is now a list of the two files; calls past Logseq's plugin API stay in `ground/touch.js` alone. Every sheet was compared byte for byte before and after (the same);
  `test/touch-look.test.js` loads both files apart from Logseq. Plan: `docs/superpowers/plans/2026-12-18-touch-look-split.md`.
  Left in `ground/touch.js` on purpose: gliding, which borrows 13 of its working helpers, and the other behaviours.

## 0.103.0 — the Nemotron test (19 December 2026)

The owner found tags offered and properties filled "not good", and turned down Qwen. Nemotron 3.5 Bolt E4B chose right 20 of 24
made-up bullets (GGUF, llama.cpp); the owner asked for a test on their own notes, inside the plugin as the old writing model ran
("Go the route when I used qwen"), and to try it on their Mac. Built for that one run, then to be taken out:

- `beside/nemotron.js`, the command "Tags: Test Nemotron on my tagged bullets and copy the counts": 5 folds over the tagged
  bullets (`core/tagtrial.js`), each asked of today's way (`core/tagweights.js`, offered only where `sureEnough`) and of the
  model held to the tags' names or None; the counts (all, by length, the two ways against each other) copied, never a word.
- `ground/nemotron.js`: RASMUS's ONNX copy (q4f16, 4.94 GB, fixed revision), downloaded into Cache Storage, each file checked
  against Hugging Face's SHA-256 (`core/checksum.js`) and thrown away if it does not match; run by Transformers.js 4.2.0 on
  WebGPU with `shader-f16`, in a worker that may read only those files. The library and onnxruntime's two files are
  downloaded with the model from npm through jsDelivr (24 MB), checked the same way: not shipped, because GitHub's secret
  scan took a model's name in the library ("Mistral3ForConditionalGeneration") for a Mistral key and refused the push.
- Seen here: in the test Logseq, the download of the library and the model from copies served on this computer (90 s), a
  wrong file refused, the library imported from the store and the model's words read from it as far as the graphics chip
  (none here), and all removed. Not seen: onnxruntime's two files run from the store (they load only on a graphics chip). The same library and files answered in Node on
  the CPU, right 16 of 24 (3 wrong, 5 none): below the GGUF copy's 20. Not seen: the run on a graphics chip, and the download
  from Hugging Face and jsDelivr themselves (this computer's Logseq cannot reach the web).
- Next: when the owner pastes the counts, write them in `references/decided.md`, then take out the command, `ground/nemotron.js`,
  `core/tagtrial.js`, `core/checksum.js` (unless kept for something), their tests, the real check and the
  Preferences sketch, as 0.84.0 took out the writing model.
- **0.103.1** (19 December 2026, the owner, of a run on their Mac: "i am stuck here", at "bullet 121 of 121"): which of the last
  answer or the removal never came back is not known (no console from their Mac). Now the counts go out before the removal,
  each answer has 3 minutes and the removal one (`G.nemotronTest.limits`), and a run that stops still gives the counts so far.
  Real check "the Nemotron test stands still no more…". Changes now reach `main` by a pull request the owner merges: GitHub
  holds every push to `main` for its code scan.
- **0.104.1** (19 December 2026, the owner: "make sure I get option to delete after"): the command "Tags: Delete the Nemotron
  model from this Mac" (`lk-nemotron-delete`, `G.nemotron.has` = `caches.has`), and every notice of a run that leaves some of
  the model behind names it. A full run still deletes it by itself (the owner's "no" to keeping it). Take the command out with
  the test.
- **0.104.2** (19 December 2026, a run on the owner's Mac stood at "counting…"): the clipboard refuses words while Logseq is not
  in front, and the folder window then opened unseen. The counts now wait for Logseq to be in front (`G.touch.front`, up to
  `limits.front`, ten minutes), saying "Click anywhere in Logseq to copy the counts"; only then the folder window, said first.
- **The owner's counts** (19 December 2026, 0.104.2, 121 bullets under 10 tags): today's way right 54, wrong 7, nothing 60;
  Nemotron right 70, wrong 34, nothing 17. Where today's way said nothing (60), Nemotron right 31, wrong 20. Middle answer
  3.46 s, one of 969 s (likely the Mac asleep: the 3-minute limit runs on a timer that sleep stops); ready in 5 s; whole run 41 min.
  Waiting on the owner's word whether Nemotron goes any further.
- **0.106.0** (19 December 2026, after the counts above: "the one I have is awful. It grades better than it is", wrong tags and
  obvious ones missed, "I need something fast", then "yes build the test"): the test again, Nemotron made fast (the tags and
  examples read once per round and kept as the model's cache, `G.nemotron.fix(head)`, then `ask(tail, choices)`; the decoder
  asked for the last piece's scores only, `num_logits_to_keep` 1; the answer walked through the choices by hand, no `generate`)
  and sure (`sure`, the product of each step's share; counted by bands in `core/tagtrial.js`), tags of 2 to 4 bullets asked too.
  In Node on the processor: the same answers and sureness as the whole question, 1.3 to 1.6 s against 8.4 to 9.4 s. Waiting
  for the owner's counts: the speed on their chip, and how right it is when 80, 90 or 95 in 100 sure.
- **0.107.1** (19 December 2026, "yes keep the model"): a full run no longer removes the model; its last notice names the
  delete command. Take this out with the rest of the test.
