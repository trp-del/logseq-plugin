# Split the look out of ground/touch.js — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the plugin's style sheets (about 100 KB, 27% of `ground/touch.js`) into a file of their own, `ground/touch-look.js`, with nothing changing on screen and the fence around Logseq's markup as strict as before.

**Architecture:** `ground/touch.js` keeps every behaviour and the selectors its code shares with the sheets; it hands those selectors to the new file as `G.touch.at`. `ground/touch-look.js` loads right after it, builds the same sheets from the same text, and adds them to `G.touch` under their present names, so no file that uses them changes. The fence (`tools/layers.js` rules 5 and 8) becomes an explicit list of the files allowed to name Logseq's markup.

**Tech Stack:** Plain browser JavaScript loaded in order by `loader.js` from `files.js`; Node's `node:test` and `node:vm` for tests; `tools/check.js` (all of `test/*.test.js` plus `tools/layers.js`); the headless real Logseq in `tools/virtual/`.

**Spec:** The owner's ask, 18 December 2026: "Create a plan to address the large visual file", after agreeing that splitting off the look first is the right start. The findings it rests on are in that conversation: `ground/touch.js` is 365 KB with 127 entry points; the sheets borrow 14 names from the rest of the file; gliding borrows 13 working helpers and is left for later.

## Global Constraints

- Nothing the owner sees may change: the sheets' text must be byte-for-byte the same before and after.
- Only the files in the fence may name Logseq's own markup or call past its plugin API. The fence is exactly `['ground/touch.js', 'ground/touch-look.js']`.
- No file outside `ground/` changes except `files.js`, `tools/layers.js`, the new test, and the docs named in Task 1.
- No new dependency. No release of its own: this rides with the next release that has something for the owner to try, and gets no README version note (CLAUDE.md: gather small things; nothing changes for the person).
- Code comments keep the project's plain style and say why; carry existing comments over with the code they describe, unchanged.
- Work from your own copy (`logseq-workspace/work/<name>/` on the owner's setup; a fresh clone in the cloud). Fetch `main` before starting and again before pushing; push straight to `main` (CLAUDE.md).

## Review Focus

1. **A sheet's text drifts in the move** (a comment pulled inside a template, a lost blank line, a selector evaluated differently): the owner would see a changed look with no warning. Pinned by the fingerprint comparison in Task 1, Steps 1 and 6.
2. **A borrowed name is missed**, so the new file throws while loading and every sheet is gone. Pinned by the load test (`test/touch-look.test.js`), which runs the real files in `node:vm`.
3. **The fence lets markup leak out**: after the change, a markup name in any file other than the two fenced ones must still fail the check. Pinned by Task 1, Step 8.
4. **A sheet name is given twice**: `Object.assign` would silently replace a name that `ground/touch.js` also gives. Pinned by the load test's first assertion.
5. **The released zip misses the new file**: `tools/release.sh` copies only files that `files.js` names, matched by `'[a-z/-]*\.js'`. Pinned by Task 2, Step 4.

---

### Task 1: Move the sheets into `ground/touch-look.js`

**Files:**
- Create: `ground/touch-look.js`
- Create: `test/touch-look.test.js`
- Modify: `ground/touch.js` (remove the moved statements; export `at`; drop the six sheet names from `G.touch = {…}`; move header lines 166–168, the description of `touch.OPENED, touch.MARKS, touch.MENDS, touch.FILL`, into the new file's header, and say there that `touch.CALM` and `touch.HELD_PROPERTIES` live there too)
- Modify: `files.js` (add `'ground/touch-look.js'` directly after `'ground/touch.js'`)
- Modify: `tools/layers.js` (rules 5 and 8 read a fence list; header comment says so, dated 18 December 2026)
- Modify: `README.md` line 38 and the heading at line 222; `.claude/skills/logseq-plugin-work/SKILL.md` lines 193–194; a short entry at the end of `HANDOFF.md`

**Interfaces:**
- Consumes: `G.look` (from `ground/look.js`, already loaded before both files); `G.touch.PAGE` (already exported).
- Produces:
  - `G.touch.at` — a plain object of selector strings: `{ WORDLESS, NO_VALUE, BULLET, ROWS_OF, PRESSED, AREA, OUT, TOASTS, TOAST, PILLS, SIDE_PAGE, WRITING_IN, COMING }`, given by `ground/touch.js`.
  - `G.touch.OPENED`, `MARKS`, `MENDS`, `FILL`, `HELD_PROPERTIES` (strings) and `G.touch.CALM` (an object of 21 strings), given by `ground/touch-look.js` through `Object.assign(G.touch, { … })`. The names and values are the same as today, so `main.js`, `beside/calm.js` and `write/formalise.js` stay unchanged.
  - `tools/layers.js`: `const FENCED = ['ground/touch.js', 'ground/touch-look.js'];` with rule 5 as `!FENCED.includes(file) && /…markup…/` and rule 8 as `!FENCED.includes(file) && /…past the API…/`.

**What moves** (as of commit `f730e89`; re-run the scope check in Step 2 if `ground/touch.js` has changed since). Move each statement with the comment directly above it, keeping their order:
the sheets `OPENED` (line 2681), `MARKS` (2884), `MENDS` (2962), `FILL` (3037), `ROWS` (3151), `HELD_PROPERTIES` (3235), `CALM` (3237), and the names only they use: `ARROW` (2652), `TICKED` (2656), `EVERY` (2674), `IN`/`OWN` (2861), `VROWS` (2867), `ONE` (2868), `SEVERAL` (2869), `DAY` (2870), `BLANK` (2872), `valueMark` (2875), `FILLING` (3036), `PLAIN_SIDE` (3134), `AT_REST` (3148), `LINE_SHOWS` (3149), `ROW_SHOWS` (3150).
**What stays:** everything else, including the 13 selectors handed over in `at`, `PAGE`, and `NOTE_CSS` (used by the `note` behaviour, not a free-standing sheet).

The new file has the same shape as `ground/touch.js`: a header comment saying it is the second fenced file and why it is apart (the look, kept out of the behaviour's way; split 18 December 2026), then `(function () { const G = window.PluginDoor; const { WORDLESS, …, COMING } = G.touch.at, { PAGE } = G.touch; …moved statements…; Object.assign(G.touch, { OPENED, MARKS, MENDS, FILL, HELD_PROPERTIES, CALM }); })();`

- [ ] **Step 1: Record the sheets' fingerprints on untouched `main`**

Save as `/tmp/sheets.cjs` (outside the repo):

```js
const vm = require('node:vm'), fs = require('node:fs'), crypto = require('node:crypto');
const G = { host: () => ({}), setting: () => undefined }, ctx = { window: { PluginDoor: G } };
for (const f of ['ground/look.js', 'ground/touch.js', 'ground/touch-look.js'])
  if (fs.existsSync(f)) vm.runInNewContext(fs.readFileSync(f, 'utf8'), ctx);
const h = s => crypto.createHash('sha256').update(s).digest('hex');
for (const k of ['OPENED', 'MARKS', 'MENDS', 'FILL', 'HELD_PROPERTIES']) console.log(k, h(G.touch[k]));
for (const [k, v] of Object.entries(G.touch.CALM)) console.log('CALM.' + k, h(v));
```

Run: `node /tmp/sheets.cjs > /tmp/sheets-before.txt && wc -l /tmp/sheets-before.txt`
Expected: 26 lines (5 sheets + 21 parts of CALM).

- [ ] **Step 2: Write the failing load test, `test/touch-look.test.js`**

It loads the real files with `node:vm` the way `test/link-shortcut.test.js` does (`G = { host: () => ({}), setting: () => undefined }`, with `ground/look.js` loaded first).
- `test('ground/touch.js alone gives none of the sheets')`: after loading `look.js` and `touch.js` only, for each of `OPENED, MARKS, MENDS, FILL, HELD_PROPERTIES, CALM`, `assert.equal(key in G.touch, false, key)`; and `assert.equal(typeof G.touch.at, 'object')`.
- `test('ground/touch-look.js builds every sheet apart from Logseq')`: after loading all three, each of the five string sheets satisfies `typeof === 'string'` and `length > 0`; `Object.keys(G.touch.CALM).length === 21` and every value is a string.

- [ ] **Step 3: Run it to see it fail**

Run: `node --test test/touch-look.test.js`
Expected: FAIL. The first test fails on `OPENED` being in `G.touch`, the second on a missing `ground/touch-look.js`.

- [ ] **Step 4: Move the statements, export `at`, list the file in `files.js`**

Cut the statements listed under *What moves* out of `ground/touch.js` and paste them into `ground/touch-look.js` in the same order. Add `at: { … }` to `G.touch = { … }` and remove the six sheet names from it. Before pasting, confirm the borrowed names against the current file: in each moved statement, every identifier that is not declared inside the moved set must be one of the 13 in `at`, `PAGE`, or `G`.

- [ ] **Step 5: Run the load test and the full check, and see the fence stop it**

Run: `node --test test/touch-look.test.js` — Expected: PASS (2 tests).
Run: `node tools/check.js` — Expected: FAIL with `ground/touch-look.js names Logseq's own markup; only ground/touch.js may`. This proves the fence works before it is widened.

- [ ] **Step 6: Widen the fence and compare fingerprints**

Add `FENCED` to `tools/layers.js` as in *Interfaces*, reword its failure messages to "only the fenced files (…) may", and update header rules 5 and 8.
Run: `node tools/check.js` — Expected: `The check passed`, with the stack line reading `82 files`.
Run: `node /tmp/sheets.cjs | diff /tmp/sheets-before.txt - && echo SAME` — Expected: `SAME`.

- [ ] **Step 7: The docs follow the code**

`README.md` line 38: the fence is the two files, named. Line 222 heading: `written in ground/touch-look.js`. `SKILL.md` line 194: only the fenced files (`ground/touch.js`, `ground/touch-look.js`) may name Logseq's markup. `HANDOFF.md`: one entry saying the look moved, nothing on screen changed, and gliding (13 borrowed helpers) was left in place on purpose.

- [ ] **Step 8: Prove the fence still holds outside**

Temporarily add `const x = '.ls-block';` to `node/line.js` and run `node tools/check.js`. Expected: FAIL naming `node/line.js`. Revert that line, then run `git diff --stat`. Expected: only the files listed under **Files**.

- [ ] **Step 9: Commit**

```bash
git add ground/touch.js ground/touch-look.js files.js tools/layers.js test/touch-look.test.js README.md HANDOFF.md .claude/skills/logseq-plugin-work/SKILL.md
git commit -m "The look stands in a file of its own beside the touch: the same sheets, the fence now two files"
```

---

### Task 2: Prove it in the real Logseq, then push

**Files:** none changed. Screenshots go to the scratchpad, never into the repo.

**Interfaces:**
- Consumes: Task 1's commit; `tools/virtual/start.sh`, `tools/ontology-graph.js`, `tools/virtual/real-seed.js`, `tools/virtual/real.js`; the skill's `scripts/compare.py`.

- [ ] **Step 1: Start the real Logseq and seed it**

Run `sh tools/virtual/start.sh` in the background with a time limit of two hours. Then run `node tools/ontology-graph.js --port 9333` and `node tools/virtual/real-seed.js --port 9333`.
Expected: Logseq answers on port 9333 and both seeds finish without errors.

- [ ] **Step 2: Shots before and after**

Check out `f730e89` (or the `main` you started from) and run `node tools/virtual/real.js --port 9333 --shot /tmp/shots-before`. Then check out your commit, reload the plugin (`node <skill>/scripts/look.js reload`), and run `--shot /tmp/shots-after`. Each run takes over twenty minutes, so run them in the background, one at a time.
Expected: both runs report the same checks passing.

- [ ] **Step 3: Compare every shot**

For each file in `/tmp/shots-before`, run `python3 <skill>/scripts/compare.py --now /tmp/shots-before/<f> --proposed /tmp/shots-after/<f> --out /tmp/cmp-<f>`.
Expected: `IDENTICAL` for every file. For any that differs, run that one check twice on the old code. If it also differs against itself, it is timing and not the move. Otherwise find the cause in the moved text before going on.

- [ ] **Step 4: The release zip carries the new file**

Run: `sh tools/release.sh && unzip -l dist/logseq-plugin-v*.zip | grep touch-look` — Expected: one line naming `nodus/ground/touch-look.js`. Delete `dist/` afterwards. Do not tag or publish.

- [ ] **Step 5: Leave Logseq as found, fetch, push**

Remove any pages the runs made and call `tidy()`. Then run `git fetch origin main && git rebase origin/main && node tools/check.js && git push origin HEAD:main`.
Expected: the check passes after the rebase, and the push is accepted. If `ground/touch.js` changed upstream, re-run Task 1 Step 6's fingerprint comparison against the new `main` before pushing.

---

## Not in this plan

- **Gliding** (`glide`, 23 KB) borrows 13 of the file's working helpers (`copy`, `kept`, `drawn`, `hold`, `until`, `watch`, `heard`, `own`, `tell`, `icon`, `ROW`, `OURS`, `host`). Moving it would widen what `ground/touch.js` hands out by that much. Reconsider it only if, after this split, changes to gliding keep running into other work in the file.
- The other large behaviours (showing and hiding properties, the left sidebar, Logseq's command names): one at a time, only when one is being changed anyway.
