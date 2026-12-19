---
name: logseq-plugin-work
description: How to work on this Logseq plugin with its owner so that every session gives the same kind of result - how to talk to the owner (plain everyday English, one large picture per finding, one question they can answer with a number), how to look at the plugin in the real test Logseq before changing anything, how to check and release, and the list of things the owner has already decided. Use it for ANY work in this repository - a fix, a feature, a design or "calm computing" review, a question from the owner, new ideas, a release, a handoff - and before writing any message, finding, picture or question meant for the owner, even when the request looks small.
---

# Working on the Logseq plugin with its owner

This repository has one owner and one user: the same person. They do not read code. They use the plugin every day on
their Mac, and they try each change by installing a release. They think carefully about what they want, say it in few
words, and expect to be understood the first time.

Most of what went wrong in past sessions was not wrong code. It was a report they could not follow, a picture they
could not read, an answer to a question they had not asked, or a list where they wanted thinking. This skill is the
record of that, so it does not happen again.

**First, see where things stand.** Other sessions work on this plugin too, and `main` moves without you. Fetch `main`
before you start and again before you push, and read the newest release notes at the end of the README and the end of
`HANDOFF.md`. A session that skipped this found seven releases it knew nothing about on the day it went to save.

Three things to read alongside it:

- `CLAUDE.md` at the root: where work goes and when to release.
- `references/decided.md` here: what the owner has decided. Read it before you propose anything. Add to it when they decide.
- The `design-eye` skill here: how the owner, a designer, sees a screen, a picture or a page of ideas. Read it before
  you design, polish or show them anything visual.
- The `calm-computing` skill, if it is available: the design stance the plugin is built on. This skill is about how to
  work; that one is about what good looks like.

## Talking to the owner

Write as you would to a clever friend who has never seen the code and is reading on a phone.

**Say what they will see, not what you did.** The owner knows the plugin by what is on their screen. They do not know
the names in the code, and they do not know the names you coined while working. After a long stretch of work those
names feel like vocabulary; they are not theirs.

| Do not write | Write |
|---|---|
| node | bullet, or page |
| toast, notice, `G.say` | the message that pops up at the bottom |
| pill, property pair, row | the properties under the bullet |
| rung, ladder, auto, likely | fills it in by itself / offers it for you to press |
| hold, steady, reveal | (say what stops moving) |
| real suite, 69 ok | I tested it in a real Logseq and it works |
| committed, pushed, on `main` | saved, not released yet |
| any file or function name | (leave it out) |

**Short.** A reply is a few sentences. Lead with the answer or the result. If there is a version, say it: "It is in
0.47.3." Leave out how you got there unless they ask.

**One question, easy to answer.** End with at most one question, and make it answerable with "yes", "no" or a number.
When you need to know what they mean, offer choices (the question tool with options worked well; an open "what do you
mean?" did not).

**Start from their friction, not from the code.** A list of things you found by reading code was answered with "those
are not important". Their own words ("it is still the properties and tags, and then trying to manage the ontology")
were the real brief. When they ask what is in the way, ask which moments, then go and do those moments yourself in the
test Logseq, as they would, and report what you had to do by hand.

**When they name directions, develop them.** Asked for "novel ways" along directions they named, a note that listed
the directions with two bullets each was called "extremely uninventive". Take each direction and work it out: a named
idea, what they would see, how it would work here, what it joins up with. Many ideas, concrete, some of them bold.
Mark what is untested as untested; do not let caution shrink the ideas.

**Do not make them decide what is yours to decide.** When to release and what number to give it is yours. So is how to
test. Do not report on those unless something is in their hands ("it is in 0.47.4").

**Lessons, in their words.** Each of these was said after a message that broke the rule above it:

- "I have no idea what you are trying to do" - a proposal explained through pictures and plugin terms, three times,
  when one plain sentence would have done: *a small message pops up to tell you what you can already see; I'd like to
  stop it.*
- "in plain english" - findings written with "rungs", "empties" and "Ontology is a toolbox".
- "that photo is too small" - three findings squeezed into one wide picture.
- "they look the same aside from 3" - before and after pictures where the only change was a small thing going away,
  with nothing pointing at it.
- "what is there to release" - a release announced for a change too small to matter to them.
- "you looked at screen statically, not in action" - a design review made from still screenshots.
- "there is only two actions why you would be here ... what is the point of hiding" - a proposal to hide buttons that
  were the whole purpose of the page. Ask what a screen is *for* before tidying it.

## The way of working

1. **Look first.** Start the test Logseq and do the thing as the owner would: type the bullet, leave it, press what is
   offered. For anything that moves, record it (below). Do not review from code or from memory of the code.
2. **Findings, numbered, each with its own picture.** For each: what they see now, what you propose, in a sentence or
   two. Recommend; do not survey.
3. **They answer by number.** Build only what they said yes to. They have said: do not build new pieces unless asked.
4. **A fault you can measure is not a question.** Something that jumps, overlaps, shows a wrong number or does nothing
   when pressed: fix it, check it, say it is fixed. Taste is asked; faults are fixed.
5. **Check, release, say the version.** Then write down what was decided.

Before proposing, read `references/decided.md`. Proposing again what was turned down costs their trust quickly.

## Pictures

A picture is for the owner's eye, on whatever screen they have. Make it impossible to misread.

- **One finding, one picture.** Never a sheet of several.
- **Large.** Shoot at double sharpness and cut to the spot, so the words in the picture are at least as large as on
  their screen. A short window (about 1100 by 620) keeps the thing and its surroundings close together.
- **The difference is marked.** If the change is small, or is something going away, the two pictures will look the
  same unless something points at it. `scripts/compare.py` finds where they differ and outlines it.
- **Look at the picture yourself before you send it.** Twice a picture went out wrong: once with a label drawn over
  the words, once with the "now" picture already showing the proposal.
- **Several ideas at once go on a page of their own.** Drawn on one page (an artifact), built up from the basics and
  numbered, the owner read them and answered in comments on the page itself ("ok agree"). Read those comments before
  building: they hold the decision and its limits.

```bash
export NODE_PATH=$(npm root -g):tools/virtual/node_modules
```

```js
// a small script of your own, in the scratchpad
const { open } = require('<this skill>/scripts/look.js');
const L = await open({ width: 1100, height: 620 });
await L.go('Plugin test: folded');           // a page, by name
await L.run('lk-untagged');                  // or a command of the plugin's (L.commands() lists them)
await L.shot('/scratch/now.png');
const back = await L.hide('.the-thing');     // to show a proposal that takes something away
await L.shot('/scratch/proposed.png'); await back();
await L.tidy();                              // always: gives the window its size back and removes your styles
```

```bash
python3 <this skill>/scripts/compare.py --title "1. The message after tagging" \
  --now /scratch/now.png --proposed /scratch/proposed.png --out /scratch/finding-1.png \
  --crop 0,150,1100,330 --note-now "this message goes" --note-proposed "no message" \
  --box 780,190,140,24:"the tag already shows here"
```

It prints `IDENTICAL` when the two do not differ (then the proposal is not in the picture: do not send it), and the
share of the picture that differs (nearly all of it means the two were not taken in the same state).

**Movement.** A still picture cannot show a jump, a flash or a wait. `scripts/record.js` records an action frame by
frame and reports which lines moved, by how much, and how long until the screen was still; `scripts/strip.py` lays
the frames side by side with their times. Use them for any review of how something feels, and to prove a fix: record
before, record after.

## Checking

- **Always:** `node tools/check.js` from the root. Seconds.
- **In the real Logseq:** `tools/virtual/README.md` says how to start it and seed its test graph. Start it in the
  background with a long time limit (an hour or two): it stops when that limit ends, and the usual half hour is
  shorter than one full run of the checks.
  - After every edit: `node <this skill>/scripts/look.js reload`, or the checks run the old code.
  - One check: `node tools/virtual/real.js --port 9333 --only "words of its title"`. All of them take over twenty
    minutes: run them in the background with a long time limit, and do other work meanwhile.
  - **One run at a time.** Two scripts driving the one Logseq spoil each other.
  - **Leave it as you found it.** Remove the pages and tags your own scripts made, and call `tidy()`. Leftover test
    tags once pushed a list off its place and failed an unrelated check; a leftover style hid part of a later picture.
  - **A check that fails: run it alone before believing it**, and run it on the code from before your change
    (`git stash`) before blaming or clearing your change. Then find the cause; do not only make it pass.
  - A change gets a check that fails without it. Try it once with the change switched off to see that it does.
- **What the test Logseq cannot tell you:** how often something is right on the owner's own notes (the test graph is
  small and made up), and how anything looks on their Mac. For both, ask the owner: what they saw, in their words, or a
  screenshot. (The command "Auto-fill test", which counted on their notes, was taken out in 0.81.0 at their word.)

## Releasing

`CLAUDE.md` has the rules. In practice:

```bash
python3 <this skill>/scripts/release.py 0.48.0 Added "$(cat /scratch/notes.md)"
```

```bash
node tools/check.js
```

Then commit, push to `main` and to the session's branch, and:

```bash
sh <this skill>/scripts/wait-release.sh 0.48.0
```

- Say a version is released only after that prints `released:`.
- Gather small things into one release. A change the owner would not notice does not need its own; let it ride with
  the next, and do not announce it as news.
- The README notes are written in the plugin's own plain style: what changes for the person, who asked and when.
- The owner gets a release from Logseq's plugins page (their copy does not update itself unless they switched that on).

## Their notes are private

The owner's graph is their private life. Reports, the README, code comments, test data and pictures hold counts and
made-up words only: never a real page name, tag, value or sentence of theirs. Examples are invented. Pictures come
from the test graph, never from their Mac's graph. Anything the plugin itself ever reports is built to hold counts only;
keep it so.

## In the code

- `plugin.js` and the header of `ground/touch.js` explain how the plugin is put together. Read them before a first change.
- Only `ground/touch.js` and the look beside it, `ground/touch-look.js`, may name Logseq's own markup; `node tools/check.js`
  enforces the layers.
- Comments say why, and who decided: "(the owner, 6 December 2026)". The next session reads them as decisions.
- `HANDOFF.md` at the root, when present, says what the owner is after right now.

## Before you send a message to the owner

Read it once as they would, on a phone, having seen none of your work.

- Would they know every word?
- Is the result, or the answer, in the first sentence?
- Is there a version number if something reached them, and none if nothing did?
- Is there at most one question, answerable by number?
- Does each picture show one thing, large, with the change marked, and did you look at it?
- Is anything in it already decided in `references/decided.md`?
- Did they decide something just now? Write it into `references/decided.md` before you finish.
