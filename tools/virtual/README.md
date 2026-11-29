# Virtual Logseq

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
