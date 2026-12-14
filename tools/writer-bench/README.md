# Writing model bench

Times the plugin's two writing models, Qwen3 0.6B and MiniCPM5 2B, on the owner's Mac, and counts how often each chooses right.
It runs in Chrome the way the plugin runs in Logseq. It uses the plugin's own model runner (`ground/writer.js`, handed out as
`G.writing.bench`), the same files and the same question, and keeps the question's opening between bullets as the plugin does.

The test set is in `core/benchset.js`: 56 made-up bullets (no one's real notes), with 99 places where the model must choose between two
values or more (two amounts, two days, two people). The right answer for each is given.

**In Logseq, without this repository:** the plugin has the same bench as a command (since 0.77.0). In the command palette,
**Auto-fill: Time the writing models on this Mac and copy the results** runs both models on the same bullets inside Logseq,
downloads what is not there yet and lets it go again afterwards, and puts the same results on the clipboard (with `"in":
"Logseq"` and the plugin's version). Use it on a Mac that has no copy of the repository.

## For the agent running it

Run this on the Mac, from a checkout of this repository at the latest `main`.

1. Make sure Google Chrome is installed, and the Mac is plugged in with other heavy apps closed.
2. Install Playwright once, anywhere, and point Node at it:

   ```bash
   mkdir -p ~/bench-tools && cd ~/bench-tools && npm i playwright
   ```

   ```bash
   export NODE_PATH=~/bench-tools/node_modules
   ```

3. From the repository's root, run the bench:

   ```bash
   node tools/writer-bench/run.js
   ```

   A Chrome window opens and the bench starts by itself. The first run downloads the models: about 0.6 GB for Qwen3 and 1.8 GB
   for MiniCPM5 2B. They are kept in `~/.writer-bench-profile`, so later runs skip the download. Do not use the Mac while it runs.
   It prints each bullet's time as it goes, then a summary, and writes `tools/writer-bench/results.json`.
4. **Run it a second time** and report that run: the first one includes downloading and the system warming up.
5. Optionally, time Qwen3 on the processor as well:

   ```bash
   node tools/writer-bench/run.js --models qwen3 --on cpu --out tools/writer-bench/results-cpu.json
   ```

**Without Playwright,** serve the repository and open the page by hand:

```bash
python3 -m http.server 8777
```

Open http://localhost:8777/tools/writer-bench/ in Chrome and press Start. When it says "done", press "Copy results".

**What to report back:** the contents of `results.json`, which holds counts and times only, plus the Mac's model, chip and
memory (Apple menu, About This Mac). If you can, also note the memory Chrome's GPU process used while MiniCPM5 2B ran
(Activity Monitor, Memory column).

**Afterwards,** to free the disk space:

```bash
rm -rf ~/.writer-bench-profile
```

Do not commit `results.json`.

## Reading the results

For each model, `results.json` holds:

- `way`: `gpu16` is the graphics chip with half-size numbers, as the plugin uses on Apple chips; `gpu` is the graphics chip
  without them; `cpu` is the processor.
- `loadSeconds`: the time to get the model ready. The plugin pays this after Logseq starts, and again whenever the model has
  been idle for two minutes.
- `firstBulletMs`, `medianMs`, `p90Ms`: the time for a bullet, from asking to having every value chosen. The median is what to
  expect; `p90Ms` is the time nine bullets in ten stay under.
- `medianReadMs`, `medianChooseMs`: how a bullet's time splits between reading the question and choosing the values.
- `right` / `choices`: the right choices out of 99. On other machines Qwen3 scored about 90 and MiniCPM5 2B about 97.
  The answers it got wrong are listed under `wrong`.
- `cannot`: the model cannot run on this Mac's graphics chip. MiniCPM5 2B needs half-size numbers.

## Limits

- The bench runs in Chrome, not in Logseq. Both are Chromium, but their versions differ, so times in Logseq may differ a little.
- The bullets are made up, so the right-choice counts say how the models compare, not how often they will be right on the
  owner's own notes.
