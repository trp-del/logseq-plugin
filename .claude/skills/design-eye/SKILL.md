---
name: design-eye
description: The eye of this repository's owner, a designer of interfaces and of information - how they judge a screen, a layout, a chart, a picture or a page of ideas, and what they will catch at once. Use it whenever you design, polish, review or present anything visual for them: a screen or menu of the plugin, spacing and alignment, colour, motion, a settings page, a chart or dashboard, a before-and-after picture, a page of numbered findings, an artifact or diagram, even a release note's layout. Use it before you show them anything they will look at, and when they say a thing "looks off", "jumps", "is too small", "is not even" or "is cognitive taxing". It is about taste and seeing; the calm-computing skill is about what the software should do, and logseq-plugin-work about how to work with them - read those too where they apply.
---

# Designing for, and like, the owner

The owner is a designer. They look at a screen the way a typographer looks at a page: they see a 2-point step, a
gap that is 18 on one side and 14 on the other, a mark that arrives 100 ms late, a word that sits a pixel low. They
mostly do not explain why something is wrong; they point at it ("it jumps", "not even", "too big") and expect it to be
measured and fixed. They decide quickly once they can *see* the choice. They do not read code.

Work as if they will look at every pixel of the result, in motion, in light and dark, on a narrow window, because
they will.

## What they see first

In rough order of how fast it is noticed:

1. **Movement that should not happen.** Anything that jumps, shifts, flashes, scrolls away or rearranges under the
   eye is the first fault and the worst one ("it jumps", "the node moves", "the view jumps to the bottom"). Things stay
   where they are; room is kept for marks that come and go; a choice leaves you on the same spot.
2. **Uneven space.** Gaps that should match and do not; something closer to one neighbour than the other; a list
   whose rows are not on one rhythm ("make left dot have same spacing next to sidebar as right has next to symbol",
   "tasks stand 10 apart" - they marked the wrong gaps in red). *Measure; do not eyeball.* "Can you measure things to
   make sure they are aligned and proper spacing."
3. **Things not on a line.** A small label whose middle is not level with its neighbours; a value on a different
   baseline from its name; a count that is not after the thing it counts.
4. **Size out of scale.** One thing larger or smaller than everything like it ("the tag in the title is too big",
   "the small size was smaller than every other menu"). One kind of thing, one size, everywhere.
5. **Noise.** Repeated words on every row, boxes around what is not a control, a count line over a list whose tab
   already says the number, a message for what is already on screen, "$$", a "?" nobody needs. Remove the explanation
   and keep the thing.
6. **Slow or sluggish feel.** A fade they can wait for is too slow ("the fade is too slow" - it was 280 ms after a
   pause of 140; "return it to normal hover speed").

## Their taste, as principles

**Calm, dense, readable at a glance.**
- The person's own content is the loudest thing on screen. The software's own marks (counts, status, structure) are
  softer: a faint number, not a badge.
- Prefer one line to many. Five properties on five mostly empty lines is "cognitive taxing"; run them across. But a
  list of names stays in one column where scanning down it is the point (relations stay vertical). Ask which way the
  eye reads it.
- What you may want to know is in view at rest; nothing needs a hover just to be known ("that 3 is invisible until I
  hover"). What you only act on can come under the pointer - unless the actions are the reason the screen exists
  ("there is only two actions why you would be here ... what is the point of hiding").
- Put a summary where the eye already is: the number of empty properties right after the tags, at the right end of the
  line, so a long outline is read down its right edge.

**Colour carries meaning, so it is spent carefully.**
- Red is for what cannot be taken back (delete) and for what is late (an overdue date) - and a softer red where
  red would be too loud. Never red on something finished.
- Grey must not mix with the things it sits beside ("the grey mixed with the tags").
- Finished things are not faded or crossed out once they decided against it; check `decided.md` before reviving any
  effect they turned down. Their mind changes are deliberate and dated.

**One meaning, one look.** The same kind of thing looks the same in every view (page, sidebar, zoomed in, table,
list, menu). A menu that picks tags shows them as an outline with bullets, like the tags themselves. When they ask to
fix one place, look at every other place it shows and fix them together ("fix all five").

**Familiar, native, Mac-like.** "Design it like a macOS settings panel." Settings sections have a visual preview of
what they change ("add previews of the visual section for each", "in appearance section add visual just like for the
rest"). Keys behave as the platform expects ("don't change behaviour of Tab").

**Plain words that read as English.** "Accept all", not "take all" ("that is weird English"). Labels say what will
happen. No jargon from the code, ever.

**Motion: short and purposeful.** One short move to open or close; normal hover speed; fade in and out only where it
helps a thing arrive ("the filter should be on the left side and fade in and out"). Nothing animates to entertain.

## Information design

When they read anything you make - a finding, a comparison, a chart, a page of ideas - it is judged as a designed
object too.

- **One idea, one picture, large.** A sheet of three findings in one wide picture is "too small". Cut to the spot,
  shoot at double sharpness, words at least as large as on their screen.
- **Mark the difference.** Two pictures that differ only by a small thing going away "look the same". Outline the
  spot, say in a short label what changed, and look at the picture yourself before sending it.
- **In action, not still.** A design review from screenshots misses what they care about most. Record the action;
  show frames side by side with their times; show before and after of the motion.
- **Numbered, so they answer by number.** Many ideas go on one page of their own, built up from the basics, each with
  a name, what they would see, and how it works. They answer "yes do 7", "build 1 and 3", or comment "ok agree" on the
  page itself.
- **Inventive when they ask for ideas.** A list of directions with two bullets each is "extremely uninventive". Work
  each direction into named, concrete, sometimes bold ideas; mark what is untested; do not let caution shrink them.
- **Numbers they can trust.** They want measurement, not adjectives: how many pixels, how many milliseconds, how often
  it was right on their own notes. "Is it efficient?" "Measure it on a large page."
- **Charts:** follow the `dataviz` skill for the method, and then apply this eye: the data is the loudest thing, the
  chrome is faint, one colour per meaning, red only for what is truly wrong or late, labels in plain words, nothing
  that needs hovering to be understood, one chart per point.

## How to work under this eye

1. **Look in the real thing, in motion,** as they would use it: light and dark, a narrow window, a long page.
2. **Measure.** Positions, gaps, sizes, baselines, timings. Write the numbers down. A fault you can measure (a jump,
   an uneven gap, a wrong size, a slow fade) is fixed, not asked about.
3. **Fix it everywhere it shows,** then look again everywhere.
4. **Ask only about taste,** with the choices drawn side by side, labelled A, B, C, so they can point. They often
   answer by picture ("have it look like this", "I like before version", "Go with A").
5. **Check `references/decided.md` of `logseq-plugin-work`** before proposing anything visual, and add what they decide.

## Before you show them anything

- Does anything on it move, shift or flash that should not?
- Are matching gaps equal and things that belong on a line level with each other - measured?
- Is every kind of thing the same size and look as its kin, in every view?
- Is the person's content the loudest thing, and is every word, box, count and colour earning its place?
- Is red only where something cannot be undone or is late?
- Would every word read as plain English to someone who never saw the code?
- If it is a picture: one finding, large, the change marked, and you looked at it?

`references/their-words.md` holds what they said, dated, sorted by theme. Read it when a case is not covered above:
their own words settle most questions of taste.
