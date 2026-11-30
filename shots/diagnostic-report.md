# Logseq Plugin diagnostic report

Made 2026-11-30T16:55:01.741Z by Logseq Plugin 0.8.2, a plugin for Logseq DB graphs (source: github.com/trp-del/logseq-plugin). This is its self-check, written to be pasted to a language model.
It covers the plugin’s health as a whole: a score, the start, the time each read, write, command and query took, a short benchmark, how responsive Logseq’s page was, memory and the plugin’s footprint, and the ontology’s shape. It is private by construction: it holds versions, counts, yes and no, fixed phrases and places in the plugin’s own files (`file:line`), and no words from the graph, the console or the notices. An error’s own words are withheld unless they are one of the JavaScript engine’s fixed phrases.
If you are the model reading this: start with “What looks wrong”, say what is most likely the cause, name the part (the `key` in “Parts”) and the `file:line` involved, and say what would settle it. The places refer to the plugin’s source at the version above.

## What looks wrong

- **note**: The plugin adds 307 ms to “open the journals”.

## Health: 94/100 (A)

Five areas; each rule that took points says why. A = 90 or more, B = 75, C = 60, D = 40.

| area | points | of | why points were lost |
| --- | --- | --- | --- |
| Start | 25 | 25 | — |
| Compatibility | 20 | 20 | — |
| Errors | 20 | 20 | — |
| Speed | 14 | 20 | −6: opening a page takes 307 ms longer with the plugin on |
| Responsiveness | 15 | 15 | — |

## Environment

| what | value |
| --- | --- |
| plugin version | 0.8.2 |
| Logseq | 2.0.2 |
| can draw on Logseq’s page | true |
| installed from | lsp (folder or other) |
| system | Linux x86_64; Chrome/148.0.7778.180 Electron/42.3.0 |
| window | 980x700 @1 |
| theme | light |
| language | en-US |
| running for | 4 s |
| other plugins running | 0 |

## The plugin on against off (its cost to Logseq)

Measured 0 min ago with plugin 0.8.2. The same work twice, after a warm round: with every part running, then with every part stopped. A visit is timed until Logseq’s main view is still; each is the median of three. The off side ran second, so anything Logseq kept from the first helps it a little.

| work | plugin on | plugin off | the plugin adds |
| --- | --- | --- | --- |
| open the journals | 443 ms | 136 ms | +307 ms (+225%) |
| open the page you were on | 408 ms | 311 ms | +97 ms (+31%) |
| open the largest page | 295 ms | 235 ms | +60 ms (+26%) |
| Logseq’s smallest query (median of 10) | 25 ms | 24 ms | +1 ms |
| page stall over 8 s idle (95th percentile) | 1 ms | 0 ms | +0 ms |
| long tasks over 8 s idle | 0 | 0 | +0 |
| elements on the page | 1003 | 943 | +60 (+6%) |
| memory of the page | 149 MB | 151 MB | −2 MB (−1%) |

## Start timeline (ms from the moment the plugin’s frame began to load)

| moment | at |
| --- | --- |
| watching | 374 |
| styles in | 380 |
| graph ready | 418 |
| parts starting | 423 |
| parts started | 463 |
| settled | 864 |

## Timing since the start

Each name is one in the plugin’s code. p50 and p95 are of the last 200 calls; total is all calls.

### Reads of the graph

| name | calls | failed | p50 | p95 | max | total |
| --- | --- | --- | --- | --- | --- | --- |
| schema | 4 | 0 | 267 ms | 313 ms | 313 ms | 616 ms |
| tags | 6 | 0 | 32 ms | 305 ms | 305 ms | 606 ms |
| node | 2 | 0 | 276 ms | 276 ms | 276 ms | 550 ms |
| recentKinds | 4 | 0 | 169 ms | 174 ms | 174 ms | 458 ms |
| statuses | 1 | 0 | 278 ms | 278 ms | 278 ms | 278 ms |
| folded | 1 | 0 | 265 ms | 265 ms | 265 ms | 265 ms |
| pointingAt | 1 | 0 | 116 ms | 116 ms | 116 ms | 116 ms |
| tagsOf | 1 | 0 | 114 ms | 114 ms | 114 ms | 114 ms |
| tagPairs | 2 | 0 | 58 ms | 58 ms | 58 ms | 58 ms |
| holding | 2 | 0 | 38 ms | 38 ms | 38 ms | 38 ms |
| properties | 3 | 0 | 0 ms | 30 ms | 30 ms | 30 ms |
| held | 1 | 0 | 0 ms | 0 ms | 0 ms | 0 ms |
| where | 1 | 0 | 0 ms | 0 ms | 0 ms | 0 ms |
| withLines | 2 | 0 | 0 ms | 0 ms | 0 ms | 0 ms |
| names | 1 | 0 | 0 ms | 0 ms | 0 ms | 0 ms |

### Writes

_none_

### Commands run

_none_

### Queries to Logseq

| name | calls | failed | p50 | p95 | max | total |
| --- | --- | --- | --- | --- | --- | --- |
| datascriptQuery | 24 | 0 | 114 ms | 312 ms | 312 ms | 3621 ms |

## Benchmark (run with the report, reads only)

| read | cold (nothing kept) | warm (kept) |
| --- | --- | --- |
| tags | 32 ms | 0 ms |
| properties | 30 ms | 0 ms |
| schema | 37 ms | 0 ms |
| tagPairs | 58 ms | 0 ms |
| holding | 38 ms | 0 ms |

| what | value |
| --- | --- |
| all cold reads | 194 ms |
| all warm reads | 0 ms |
| Logseq round trip, smallest query (p50 / max of 5) | 25 ms / 28 ms |

## Responsiveness and resources

| what | value |
| --- | --- |
| page stall, p50 / p95 / max (a 500 ms tick, how late it came) | 0 ms / 0 ms / 0 ms over 8 ticks |
| stalls over 100 ms / over 1 s | 0 / 0 |
| long tasks (over 50 ms) on Logseq’s page since the plugin started, Logseq’s and the plugin’s together | 3, 210 ms in all, p95 79 ms, max 79 ms |
| memory of Logseq’s page, first / now / peak | 162 / 162 / 162 MB |
| elements on Logseq’s page / of them the plugin’s | 943 / 17 |
| plugin style sheets | 35, 214 KB |
| frames on the page | 1 |
| listeners the parts hold | 44 |
| keys the plugin keeps in local storage | 18 |

## Your ontology’s shape (counts only)

| what | value |
| --- | --- |
| tags | 38 |
| at the top | 2 |
| deepest level | 5 |
| tags under more than one tag | 0 |
| loops | 0 |
| most tags under one tag | 5 |
| properties | 27 |
| properties by kind | default 9, node 11, number 2, checkbox 2, date 3 |

## Graph (counts only)

| what | value |
| --- | --- |
| database answers | true |
| pages | 265 |
| bullets | 63 |
| tags (yours) | 38 |
| properties (yours) | 27 |
| nodes with one of your tags | 49 |
| in the recycle | 0 |

## Parts

| key | title | state | start time | error |
| --- | --- | --- | --- | --- |
| relations | Relations | started | 2 ms |  |
| place | A page’s place | started | 1 ms |  |
| recycle | The Recycle list | started | 2 ms |  |
| search | Search | started | 3 ms |  |
| todo | Todo | started | 3 ms |  |
| sure | Sure values | started | 0 ms |  |
| where | Tags as an outline on # | started | 1 ms |  |
| placing | A new tag asks where it goes | started | 1 ms |  |
| kind | A new page asks what it is | started | 0 ms |  |
| moving | Move values | started | 0 ms |  |
| ontology | Ontology | started | 8 ms |  |
| calm | Logseq, quieted | started | 4 ms |  |
| folded | What a folded bullet holds | started | 0 ms |  |
| split | Two pages side by side | started | 1 ms |  |
| glide | Focusing into a bullet and out | started | 1 ms |  |
| update | Update plugins | started | 1 ms |  |
| outside | Alfred | started | 0 ms |  |
| export | Export | started | 4 ms |  |
| corner | The corner | started | 1 ms |  |
| keys | The key sheet | started | 1 ms |  |
| graphs | The graph switcher | started | 1 ms |  |
| headings | Headings by key | started | 0 ms |  |
| propmenu | Properties of its tag first | started | 0 ms |  |
| hidden | Hidden menu items | started | 0 ms |  |
| diagnose | Diagnostics | started | 1 ms |  |
| settings | Plugin settings | started | 2 ms |  |

## Settings (words and lists only as their size)

| key | value |
| --- | --- |
| relationsOn | true |
| placeOn | true |
| recycleOn | true |
| searchOn | true |
| searchKey | "empty" |
| todoOn | true |
| sureOn | true |
| whereOn | true |
| placingOn | true |
| kindOn | true |
| movingOn | true |
| ontologyOn | true |
| calmOn | true |
| calm-colors | true |
| calm-pictures | true |
| calm-floats | true |
| calm-bar | true |
| calm-title | true |
| calm-add | true |
| calm-actions | true |
| calm-pills | true |
| calm-side | true |
| calm-table | true |
| calm-left | true |
| calm-chrome | true |
| calm-today | true |
| calm-times | true |
| calm-notices | true |
| foldedOn | true |
| splitOn | true |
| glideOn | true |
| updateOn | true |
| autoUpdateOn | true |
| outsideOn | true |
| exportOn | true |
| cornerOn | true |
| cornerOpensOnCommandK | true |
| cornerOpensOnCommandShiftP | false |
| keysOn | true |
| graphsOn | true |
| headingsOn | true |
| propmenuOn | true |
| hiddenOn | true |
| diagnoseOn | true |
| settingsOn | true |

## Logseq’s page (what the plugin relies on)

| check | found | detail |
| --- | --- | --- |
| main content (#main-content-container) | yes |  |
| right sidebar (#right-sidebar) | yes |  |
| a page’s blocks (.ls-block[blockid]) | yes |  |
| command palette registration | yes |  |
| LSPluginCore (plugin list, updater) | yes |  |
| Experiments.React | yes |  |
| Experiments.Components.Editor | yes |  |
| Experiments.registerRouteRenderer | yes |  |
| Experiments.registerSidebarRenderer | yes |  |
| Experiments.registerDaemonRenderer | yes |  |
| DB.datascriptQuery | yes |  |
| clipboard | yes |  |
| plugin styles on the page | yes |  |

## Self-tests (read only)

| test | result | time | detail |
| --- | --- | --- | --- |
| count pages | pass | 27 ms | 265 |
| count bullets | pass | 24 ms | 63 |
| count tags (yours) | pass | 25 ms | 38 |
| count properties (yours) | pass | 26 ms | 27 |
| count nodes with one of your tags | pass | 31 ms | 49 |
| count in the recycle | pass | 26 ms | 0 |
| a graph is open | pass | 1 ms | a DB graph |
| the current page can be read | pass | 12 ms | a page is open |
| plugin commands are registered | pass | 5 ms | 26 |
| plugin settings are readable | pass | 0 ms | 47 |
| plugin files all loaded | pass | 2 ms | 66 |

## Start

| what | value |
| --- | --- |
| took | 490 ms |
| settled | true |

## Notices the plugin showed (where in the code, not their words)

| status | times | said at |
| --- | --- | --- |
| success | 1 | beside/diagnose.js:19 ← main.js:56 |

## Errors and warnings since the start (newest last)

_none_

## Data as JSON

```json
{
 "schema": 3,
 "environment": {
  "version": "0.8.2",
  "canDraw": true,
  "theme": "light",
  "window": "980x700 @1",
  "system": "Linux x86_64; Chrome/148.0.7778.180 Electron/42.3.0",
  "language": "en-US",
  "app": "2.0.2",
  "installedFrom": "lsp (folder or other)",
  "up": 3708,
  "others": 0,
  "source": "github.com/trp-del/logseq-plugin"
 },
 "graph": {
  "reachable": true,
  "counts": {
   "pages": 265,
   "bullets": 63,
   "tags (yours)": 38,
   "properties (yours)": 27,
   "nodes with one of your tags": 49,
   "in the recycle": 0
  }
 },
 "parts": [
  {
   "key": "relations",
   "title": "Relations",
   "state": "started",
   "took": 2,
   "error": null
  },
  {
   "key": "place",
   "title": "A page’s place",
   "state": "started",
   "took": 1,
   "error": null
  },
  {
   "key": "recycle",
   "title": "The Recycle list",
   "state": "started",
   "took": 2,
   "error": null
  },
  {
   "key": "search",
   "title": "Search",
   "state": "started",
   "took": 3,
   "error": null
  },
  {
   "key": "todo",
   "title": "Todo",
   "state": "started",
   "took": 3,
   "error": null
  },
  {
   "key": "sure",
   "title": "Sure values",
   "state": "started",
   "took": 0,
   "error": null
  },
  {
   "key": "where",
   "title": "Tags as an outline on #",
   "state": "started",
   "took": 1,
   "error": null
  },
  {
   "key": "placing",
   "title": "A new tag asks where it goes",
   "state": "started",
   "took": 1,
   "error": null
  },
  {
   "key": "kind",
   "title": "A new page asks what it is",
   "state": "started",
   "took": 0,
   "error": null
  },
  {
   "key": "moving",
   "title": "Move values",
   "state": "started",
   "took": 0,
   "error": null
  },
  {
   "key": "ontology",
   "title": "Ontology",
   "state": "started",
   "took": 8,
   "error": null
  },
  {
   "key": "calm",
   "title": "Logseq, quieted",
   "state": "started",
   "took": 4,
   "error": null
  },
  {
   "key": "folded",
   "title": "What a folded bullet holds",
   "state": "started",
   "took": 0,
   "error": null
  },
  {
   "key": "split",
   "title": "Two pages side by side",
   "state": "started",
   "took": 1,
   "error": null
  },
  {
   "key": "glide",
   "title": "Focusing into a bullet and out",
   "state": "started",
   "took": 1,
   "error": null
  },
  {
   "key": "update",
   "title": "Update plugins",
   "state": "started",
   "took": 1,
   "error": null
  },
  {
   "key": "outside",
   "title": "Alfred",
   "state": "started",
   "took": 0,
   "error": null
  },
  {
   "key": "export",
   "title": "Export",
   "state": "started",
   "took": 4,
   "error": null
  },
  {
   "key": "corner",
   "title": "The corner",
   "state": "started",
   "took": 1,
   "error": null
  },
  {
   "key": "keys",
   "title": "The key sheet",
   "state": "started",
   "took": 1,
   "error": null
  },
  {
   "key": "graphs",
   "title": "The graph switcher",
   "state": "started",
   "took": 1,
   "error": null
  },
  {
   "key": "headings",
   "title": "Headings by key",
   "state": "started",
   "took": 0,
   "error": null
  },
  {
   "key": "propmenu",
   "title": "Properties of its tag first",
   "state": "started",
   "took": 0,
   "error": null
  },
  {
   "key": "hidden",
   "title": "Hidden menu items",
   "state": "started",
   "took": 0,
   "error": null
  },
  {
   "key": "diagnose",
   "title": "Diagnostics",
   "state": "started",
   "took": 1,
   "error": null
  },
  {
   "key": "settings",
   "title": "Plugin settings",
   "state": "started",
   "took": 2,
   "error": null
  }
 ],
 "settings": {
  "relationsOn": true,
  "placeOn": true,
  "recycleOn": true,
  "searchOn": true,
  "searchKey": "empty",
  "todoOn": true,
  "sureOn": true,
  "whereOn": true,
  "placingOn": true,
  "kindOn": true,
  "movingOn": true,
  "ontologyOn": true,
  "calmOn": true,
  "calm-colors": true,
  "calm-pictures": true,
  "calm-floats": true,
  "calm-bar": true,
  "calm-title": true,
  "calm-add": true,
  "calm-actions": true,
  "calm-pills": true,
  "calm-side": true,
  "calm-table": true,
  "calm-left": true,
  "calm-chrome": true,
  "calm-today": true,
  "calm-times": true,
  "calm-notices": true,
  "foldedOn": true,
  "splitOn": true,
  "glideOn": true,
  "updateOn": true,
  "autoUpdateOn": true,
  "outsideOn": true,
  "exportOn": true,
  "cornerOn": true,
  "cornerOpensOnCommandK": true,
  "cornerOpensOnCommandShiftP": false,
  "keysOn": true,
  "graphsOn": true,
  "headingsOn": true,
  "propmenuOn": true,
  "hiddenOn": true,
  "diagnoseOn": true,
  "settingsOn": true
 },
 "probes": [
  {
   "name": "main content (#main-content-container)",
   "ok": true,
   "detail": "",
   "needed": true
  },
  {
   "name": "right sidebar (#right-sidebar)",
   "ok": true,
   "detail": "",
   "needed": false
  },
  {
   "name": "a page’s blocks (.ls-block[blockid])",
   "ok": true,
   "detail": "",
   "needed": false
  },
  {
   "name": "command palette registration",
   "ok": true,
   "detail": "",
   "needed": true
  },
  {
   "name": "LSPluginCore (plugin list, updater)",
   "ok": true,
   "detail": "",
   "needed": true
  },
  {
   "name": "Experiments.React",
   "ok": true,
   "detail": "",
   "needed": true
  },
  {
   "name": "Experiments.Components.Editor",
   "ok": true,
   "detail": "",
   "needed": true
  },
  {
   "name": "Experiments.registerRouteRenderer",
   "ok": true,
   "detail": "",
   "needed": true
  },
  {
   "name": "Experiments.registerSidebarRenderer",
   "ok": true,
   "detail": "",
   "needed": true
  },
  {
   "name": "Experiments.registerDaemonRenderer",
   "ok": true,
   "detail": "",
   "needed": true
  },
  {
   "name": "DB.datascriptQuery",
   "ok": true,
   "detail": "",
   "needed": true
  },
  {
   "name": "clipboard",
   "ok": true,
   "detail": "",
   "needed": false
  },
  {
   "name": "plugin styles on the page",
   "ok": true,
   "detail": "",
   "needed": true
  }
 ],
 "tests": [
  {
   "name": "count pages",
   "ok": true,
   "took": 26.800000000046566,
   "detail": 265
  },
  {
   "name": "count bullets",
   "ok": true,
   "took": 24.199999999953434,
   "detail": 63
  },
  {
   "name": "count tags (yours)",
   "ok": true,
   "took": 24.5999999998603,
   "detail": 38
  },
  {
   "name": "count properties (yours)",
   "ok": true,
   "took": 26.100000000093132,
   "detail": 27
  },
  {
   "name": "count nodes with one of your tags",
   "ok": true,
   "took": 31,
   "detail": 49
  },
  {
   "name": "count in the recycle",
   "ok": true,
   "took": 26.199999999953434,
   "detail": 0
  },
  {
   "name": "a graph is open",
   "ok": true,
   "took": 0.8000000000465661,
   "detail": "a DB graph"
  },
  {
   "name": "the current page can be read",
   "ok": true,
   "took": 11.899999999906868,
   "detail": "a page is open"
  },
  {
   "name": "plugin commands are registered",
   "ok": true,
   "took": 5.100000000093132,
   "detail": 26
  },
  {
   "name": "plugin settings are readable",
   "ok": true,
   "took": 0.10000000009313226,
   "detail": 47
  },
  {
   "name": "plugin files all loaded",
   "ok": true,
   "took": 1.5999999998603016,
   "detail": 66
  }
 ],
 "startup": {
  "took": 490,
  "settled": true
 },
 "notices": [
  {
   "status": "success",
   "count": 1,
   "said": [
    "beside/diagnose.js:19",
    "main.js:56"
   ]
  }
 ],
 "log": [],
 "bench": {
  "reads": [
   {
    "name": "tags",
    "cold": 31.5,
    "warm": 0.10000000009313226
   },
   {
    "name": "properties",
    "cold": 29.800000000046566,
    "warm": 0
   },
   {
    "name": "schema",
    "cold": 36.89999999990687,
    "warm": 0.2999999998137355
   },
   {
    "name": "tagPairs",
    "cold": 57.699999999953434,
    "warm": 0
   },
   {
    "name": "holding",
    "cold": 38,
    "warm": 0
   }
  ],
  "cold": 193.89999999990687,
  "warm": 0.39999999990686774,
  "roundTrip": {
   "n": 5,
   "p50": 24.800000000046566,
   "p95": 27.899999999906868,
   "max": 27.899999999906868
  }
 },
 "ontology": {
  "tags": 38,
  "top": 2,
  "deepest": 5,
  "severalParents": 0,
  "loops": 0,
  "widest": 5,
  "properties": 27,
  "kinds": {
   "default": 9,
   "node": 11,
   "number": 2,
   "checkbox": 2,
   "date": 3
  }
 },
 "timing": {
  "reads": [
   {
    "name": "schema",
    "calls": 4,
    "failed": 0,
    "p50": 266.5999999998603,
    "p95": 312.80000000004657,
    "max": 312.80000000004657,
    "total": 616.2999999998137
   },
   {
    "name": "tags",
    "calls": 6,
    "failed": 0,
    "p50": 31.5,
    "p95": 304.5999999998603,
    "max": 304.5999999998603,
    "total": 606.0999999998603
   },
   {
    "name": "node",
    "calls": 2,
    "failed": 0,
    "p50": 276,
    "p95": 276,
    "max": 276,
    "total": 549.7000000001863
   },
   {
    "name": "recentKinds",
    "calls": 4,
    "failed": 0,
    "p50": 168.5,
    "p95": 173.5,
    "max": 173.5,
    "total": 457.70000000018626
   },
   {
    "name": "statuses",
    "calls": 1,
    "failed": 0,
    "p50": 278.20000000018626,
    "p95": 278.20000000018626,
    "max": 278.20000000018626,
    "total": 278.20000000018626
   },
   {
    "name": "folded",
    "calls": 1,
    "failed": 0,
    "p50": 265.29999999981374,
    "p95": 265.29999999981374,
    "max": 265.29999999981374,
    "total": 265.29999999981374
   },
   {
    "name": "pointingAt",
    "calls": 1,
    "failed": 0,
    "p50": 115.5999999998603,
    "p95": 115.5999999998603,
    "max": 115.5999999998603,
    "total": 115.5999999998603
   },
   {
    "name": "tagsOf",
    "calls": 1,
    "failed": 0,
    "p50": 113.69999999995343,
    "p95": 113.69999999995343,
    "max": 113.69999999995343,
    "total": 113.69999999995343
   },
   {
    "name": "tagPairs",
    "calls": 2,
    "failed": 0,
    "p50": 57.699999999953434,
    "p95": 57.699999999953434,
    "max": 57.699999999953434,
    "total": 57.699999999953434
   },
   {
    "name": "holding",
    "calls": 2,
    "failed": 0,
    "p50": 38,
    "p95": 38,
    "max": 38,
    "total": 38
   },
   {
    "name": "properties",
    "calls": 3,
    "failed": 0,
    "p50": 0,
    "p95": 29.800000000046566,
    "max": 29.800000000046566,
    "total": 29.800000000046566
   },
   {
    "name": "held",
    "calls": 1,
    "failed": 0,
    "p50": 0.4000000001396984,
    "p95": 0.4000000001396984,
    "max": 0.4000000001396984,
    "total": 0.4000000001396984
   },
   {
    "name": "where",
    "calls": 1,
    "failed": 0,
    "p50": 0.20000000018626451,
    "p95": 0.20000000018626451,
    "max": 0.20000000018626451,
    "total": 0.20000000018626451
   },
   {
    "name": "withLines",
    "calls": 2,
    "failed": 0,
    "p50": 0.10000000009313226,
    "p95": 0.10000000009313226,
    "max": 0.10000000009313226,
    "total": 0.10000000009313226
   },
   {
    "name": "names",
    "calls": 1,
    "failed": 0,
    "p50": 0.09999999986030161,
    "p95": 0.09999999986030161,
    "max": 0.09999999986030161,
    "total": 0.09999999986030161
   }
  ],
  "writes": [],
  "commands": [],
  "queries": [
   {
    "name": "datascriptQuery",
    "calls": 24,
    "failed": 0,
    "p50": 113.60000000009313,
    "p95": 311.80000000004657,
    "max": 312.30000000004657,
    "total": 3620.899999999907
   }
  ]
 },
 "timeline": [
  {
   "name": "watching",
   "at": 374
  },
  {
   "name": "styles in",
   "at": 380
  },
  {
   "name": "graph ready",
   "at": 418
  },
  {
   "name": "parts starting",
   "at": 423
  },
  {
   "name": "parts started",
   "at": 463
  },
  {
   "name": "settled",
   "at": 864
  }
 ],
 "runtime": {
  "lag": {
   "n": 8,
   "p50": 0,
   "p95": 0.39999999990686774,
   "max": 0.39999999990686774
  },
  "stalls": {
   "over100": 0,
   "over1000": 0
  },
  "longTasks": {
   "count": 3,
   "total": 210,
   "n": 3,
   "p50": 66,
   "p95": 79,
   "max": 79
  },
  "memory": {
   "firstMB": 162,
   "nowMB": 162,
   "peakMB": 162
  },
  "footprint": {
   "pageElements": 943,
   "pluginElements": 17,
   "sheets": 35,
   "sheetKB": 214,
   "frames": 1,
   "storedKeys": 18
  },
  "base": {
   "listeners": 44
  }
 },
 "baseline": {
  "at": 1796057697091,
  "version": "0.8.2",
  "on": {
   "visits": {
    "open the journals": 442.69999999995343,
    "open the page you were on": 408.29999999981374,
    "open the largest page": 294.70000000018626
   },
   "query": 25,
   "stall": 0.5,
   "longTasks": 0,
   "elements": 1003,
   "memoryMB": 149
  },
  "off": {
   "visits": {
    "open the journals": 136.19999999995343,
    "open the page you were on": 311.39999999990687,
    "open the largest page": 234.5999999998603
   },
   "query": 24,
   "stall": 0.30000000004656613,
   "longTasks": 0,
   "elements": 943,
   "memoryMB": 151
  }
 }
}
```
