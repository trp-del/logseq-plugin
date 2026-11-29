# Real and virtual Logseq

**Real Logseq, headless (the closer one).** Logseq 2.0.2's Linux AppImage runs in the cloud container under Xvfb, and the plugin
loads into it from the repo folder as it does on the owner's Mac. Run each in turn (the first in the background):

    sh tools/virtual/start.sh                     downloads and starts Logseq on debugging port 9333
    node tools/ontology-graph.js --port 9333      the ontology test graph, put into its Demo graph (once)
    node tools/virtual/real-seed.js --port 9333   the test page: a folded bullet with a task, picture, video and file (once)
    node tools/virtual/real.js --shot DIR         reloads the plugin, runs the checks, saves screenshots to DIR

A check goes in `real.js`, written to fail without its change. `real.js` finds the selectors Logseq really draws, so use it to
read the markup (e.g. `.asset-title-slot` is a picture's words) rather than guess.

# Virtual Logseq (the quick one, no Logseq)

A stand-in for Logseq, to try a change in the cloud without the owner's Mac. It is not Logseq: it is what this plugin's code is
known to read, so a pass here says the plugin's logic and styles work on that, and Logseq itself has the last word.

    cd tools/virtual && npm install        once (datascript, the graph's database)
    node tools/virtual/run.js              runs the checks in checks.js and prints what the plugin asked for that is not here
    node tools/virtual/run.js --shot a.png also saves a screenshot (Playwright's Chromium is already in the cloud container)

- `host.html`: Logseq's page, with the markup the plugin looks for (`.ls-block[blockid]`, `.bullet-container`, `.asset-container`…) and the plugin's frame.
- `graph.js`: the graph as datoms, in Logseq's attributes. Add what a check needs.
- `api.js`: the `logseq` object. Queries go to datascript; anything else answers null and is listed in the run's output, so a missing piece shows up as a name.
- `checks.js`: `[name, page => boolean]`. A new change adds a check that fails without it.

Datascript's JS build keeps attributes as strings, so `graph.js` writes them without the colon and `api.js` rewrites the plugin's `:ns/attr` the same way. Nothing here is released: `tools/release.sh` copies only the files `files.js` names.
