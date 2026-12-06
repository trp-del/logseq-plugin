# Handoff: new ways to fill things in

Written 6 December 2026, for whoever picks this work up next.

## What the owner wants

The owner still finds three things get in the way: **properties, tags, and managing the ontology**. Asked which moments,
they picked all four: choosing a bullet's tag, filling in its properties, deciding which properties a tag should have, and
tidying the tag tree.

They are now looking for **novel ways to fill things in**, and named three directions: **grammar analysis, statistics,
embeddings**. This note says what the plugin does today, how to measure a new idea, and where each direction could go.
Nothing in "Where each direction could go" is built or tested. They are starting points, not findings.

## Rules that bind any new method

- **How sure decides what happens.** Certain: written unasked, with an arrow that takes it back. Likely: offered after the
  words, dashed, one press to take, × to dismiss for good. Unsure: nothing. A gap is better than a wrong answer.
- **Wrong must be zero** for anything written unasked, measured on the owner's own notes, before it ships.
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
| Grammar | `core/read-roles.js`, `core/reader.js`, `vendor/compromise.js` | Reads the part each named page plays from the sentence: set aside ("not X", "instead of X"), given a part by a small word or a verb ("paid to", "referred by"), or against a property's name. English only, through the compromise library. |
| Days and sums | `core/read-dates.js` | Days and amounts in plain words, and which kind of day or sum the words make it. |
| Plain names | `core/read-names.js` | A page named without brackets. |
| Looks-like | `core/read-engine.js` | Each earlier bullet is a bag of words, links and tags, weighted by rarity. The nearest ones vote for a value. |
| Meaning by word counts | `core/meaning.js` | A value known by its name, its description and the words of earlier bullets that hold it. No model. Offered, never written. |
| History | `core/extract.js` (`last`), `core/read-propose.js` (`alike-money`) | What the last bullet of this tag held; which number property earlier bullets put a sum in. |
| Tag for an untagged bullet | `core/extract.js` `kind()` | Counts which tag's properties the words would fill. Offered, never put on unasked. |
| Tag for a new page | `core/tags.js` `suggester` | From the names of pages that already have tags. |

`core/extract.js` and `core/read-propose.js` put these together. `write/formalise.js` decides what is written unasked
(`auto`) and what waits as a suggestion. Two parts overlap: "Auto-fill" (on) and "Certain values" (`write/sure.js`, off).

An earlier experiment had a local language model (through Ollama) review the ontology against rules the owner wrote. It
was taken out of the releases and lives on the branch `ontology-review`.

## How to measure an idea

- **The Auto-fill test** (`core/filltest.js`, `beside/filltest.js`; the command "Auto-fill test" in Logseq). It reads every
  bullet the owner filled as if its properties were empty and counts right, wrong and missed, by kind of value and by rule.
  It runs only on the owner's Mac and copies counts to the clipboard. **Ask the owner to run it and paste the counts**:
  that is the baseline, and I do not have it. The "missed" counts say why (the value was in the words, was the journal
  day, was the page, or was not said at all), which shows where a new method could gain most.
- **It does not judge tags yet**, as far as I read it. Add that first if the work is about suggesting tags.
- **Unit checks:** `node tools/check.js` (197 checks). Sentence cases live in `test/reader/sentences.js`.
- **Real Logseq:** `sh tools/virtual/start.sh` (in the background; it stops after two hours), then
  `node tools/virtual/real.js --port 9333`. Never run two real runs at once. The test graph is small, so it shows that
  something works, not how often it is right.

## Where each direction could go

**Grammar**

- Learn the cue words from the owner's own filled bullets (which small word or verb stood before the value under each
  property) in place of the fixed English list. This is grammar and statistics together, and would work in any language.
- Split a bullet that tells two events ("paid X and cancelled Y") so each part fills its own properties.
- Read bullets that link nothing: today most rules lean on a `[[link]]`.

**Statistics**

- Let the Auto-fill test's own counts decide the rungs: a rule that has never been wrong on the owner's notes, over enough
  cases, may write unasked; one that has been wrong only suggests. Today that line is drawn by hand in the code.
- Values that go together: where one property's value nearly always comes with another's, fill the second from the first.
- Rarely filled properties: the plugin already knows how often each is filled per tag (the Ontology page shows "2 of 19").
  Use it to stop counting them as missing, and to suggest taking them off a tag.

**Embeddings**

- Find the nearest earlier bullets by meaning, not by shared words, so "power company" can reach a bullet about
  electricity. This would stand beside or replace the word bags in `core/read-engine.js`.
- Suggest a tag for an untagged bullet from the bullets nearest to it.
- For the ontology: point out tags or properties that mean nearly the same.
- Two ways to get embeddings locally, **neither tried**: a small sentence model shipped in the plugin and run in Logseq
  (check first whether a plugin can load it at all, how much it adds to the zip, and how fast it is on the owner's Mac), or
  a local Ollama, which the `ontology-review` branch already talks to but which the owner must have running.
- Nearness is not truth. Anything from embeddings starts as a suggestion and moves up only if the test shows zero wrong.

## Open with the owner

Four findings from the last look, not yet answered (they asked for them in plain English, then asked for this note):

1. The count of empty properties on a bullet includes ones the owner almost never fills, so it never reaches zero.
2. The plugin does not say which of a tag's properties are hardly ever used.
3. The Ontology page does not say what needs tidying (for example, tags used once).
4. Nobody has measured how often the suggested tag is right.

Earlier, the owner called these "not important": turning on "Update itself", making Auto-fill's menu fill on a press,
merging "Auto-fill" with "Certain values", and showing money with two decimals. Do not raise them again unasked.

## State of the code

- Latest release: **0.47.4**.
- One change is on `main` but **not released**: two messages no longer appear (after tagging several bullets from one
  list, and after choosing from Auto-fill's menu), because the result already shows on the lines. All 69 real-Logseq checks
  passed with it. It has no README notes yet: add them with the next version bump.
- Releasing and numbering are described in `CLAUDE.md`.
