# Logseq Plugin diagnostic report

Made 2026-11-30T16:45:40.497Z by Logseq Plugin 0.8.2, a plugin for Logseq DB graphs (source: github.com/trp-del/logseq-plugin). This is its self-check, written to be pasted to a language model.
It covers the plugin’s health as a whole: a score, the start, the time each read, write, command and query took, a short benchmark, how responsive Logseq’s page was, memory and the plugin’s footprint, and the ontology’s shape. It is private by construction: it holds versions, counts, yes and no, fixed phrases and places in the plugin’s own files (`file:line`), and no words from the graph, the console or the notices. An error’s own words are withheld unless they are one of the JavaScript engine’s fixed phrases.
If you are the model reading this: start with “What looks wrong”, say what is most likely the cause, name the part (the `key` in “Parts”) and the `file:line` involved, and say what would settle it. The places refer to the plugin’s source at the version above.

## What looks wrong

- Nothing: every part started, every self-test passed and nothing went wrong in the console.

## Health: 100/100 (A)

Five areas; each rule that took points says why. A = 90 or more, B = 75, C = 60, D = 40.

| area | points | of | why points were lost |
| --- | --- | --- | --- |
| Start | 25 | 25 | — |
| Compatibility | 20 | 20 | — |
| Errors | 20 | 20 | — |
| Speed | 20 | 20 | — |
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
| running for | 19 s |
| other plugins running | 0 |

## Start timeline (ms from the moment the plugin’s frame began to load)

| moment | at |
| --- | --- |
| watching | 108 |
| styles in | 112 |
| graph ready | 149 |
| parts starting | 153 |
| parts started | 193 |
| settled | 514 |

## Timing since the start

Each name is one in the plugin’s code. p50 and p95 are of the last 200 calls; total is all calls.

### Reads of the graph

| name | calls | failed | p50 | p95 | max | total |
| --- | --- | --- | --- | --- | --- | --- |
| node | 4 | 0 | 221 ms | 223 ms | 223 ms | 834 ms |
| schema | 5 | 0 | 195 ms | 307 ms | 307 ms | 783 ms |
| byUuids | 3 | 0 | 220 ms | 251 ms | 251 ms | 652 ms |
| tags | 12 | 0 | 2 ms | 266 ms | 266 ms | 651 ms |
| tagPairs | 5 | 0 | 134 ms | 229 ms | 229 ms | 590 ms |
| statuses | 5 | 0 | 72 ms | 229 ms | 229 ms | 377 ms |
| relations | 3 | 0 | 69 ms | 145 ms | 145 ms | 241 ms |
| pointingAt | 2 | 0 | 143 ms | 143 ms | 143 ms | 220 ms |
| tagsOf | 2 | 0 | 137 ms | 137 ms | 137 ms | 208 ms |
| recentKinds | 2 | 0 | 155 ms | 155 ms | 155 ms | 193 ms |
| withLines | 7 | 0 | 0 ms | 35 ms | 35 ms | 89 ms |
| properties | 3 | 0 | 0 ms | 58 ms | 58 ms | 58 ms |
| holding | 2 | 0 | 28 ms | 28 ms | 28 ms | 28 ms |
| opened | 1 | 0 | 27 ms | 27 ms | 27 ms | 27 ms |
| graph | 1 | 0 | 21 ms | 21 ms | 21 ms | 21 ms |
| names | 5 | 0 | 0 ms | 0 ms | 0 ms | 0 ms |
| held | 2 | 0 | 0 ms | 0 ms | 0 ms | 0 ms |
| where | 2 | 0 | 0 ms | 0 ms | 0 ms | 0 ms |

### Writes

_none_

### Commands run

| name | calls | failed | p50 | p95 | max | total |
| --- | --- | --- | --- | --- | --- | --- |
| lk-ontology | 1 | 0 | 22 ms | 22 ms | 22 ms | 22 ms |

### Queries to Logseq

| name | calls | failed | p50 | p95 | max | total |
| --- | --- | --- | --- | --- | --- | --- |
| datascriptQuery | 83 | 0 | 92 ms | 265 ms | 306 ms | 8819 ms |

## Benchmark (run with the report, reads only)

| read | cold (nothing kept) | warm (kept) |
| --- | --- | --- |
| tags | 28 ms | 0 ms |
| properties | 58 ms | 0 ms |
| schema | 34 ms | 0 ms |
| tagPairs | 48 ms | 0 ms |
| holding | 29 ms | 0 ms |

| what | value |
| --- | --- |
| all cold reads | 196 ms |
| all warm reads | 0 ms |
| Logseq round trip, smallest query (p50 / max of 5) | 21 ms / 26 ms |

## Responsiveness and resources

| what | value |
| --- | --- |
| page stall, p50 / p95 / max (a 500 ms tick, how late it came) | 0 ms / 10 ms / 11 ms over 38 ticks |
| stalls over 100 ms / over 1 s | 0 / 0 |
| long tasks (over 50 ms) on Logseq’s page since the plugin started, Logseq’s and the plugin’s together | 4, 225 ms in all, p95 61 ms, max 61 ms |
| memory of Logseq’s page, first / now / peak | 125 / 125 / 125 MB |
| elements on Logseq’s page / of them the plugin’s | 766 / 17 |
| plugin style sheets | 35, 214 KB |
| frames on the page | 1 |
| listeners the parts hold | 44 |
| keys the plugin keeps in local storage | 16 |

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
| bullets | 62 |
| tags (yours) | 38 |
| properties (yours) | 27 |
| nodes with one of your tags | 49 |
| in the recycle | 0 |

## Parts

| key | title | state | start time | error |
| --- | --- | --- | --- | --- |
| relations | Relations | started | 2 ms |  |
| place | A page’s place | started | 0 ms |  |
| recycle | The Recycle list | started | 2 ms |  |
| search | Search | started | 6 ms |  |
| todo | Todo | started | 4 ms |  |
| sure | Sure values | started | 0 ms |  |
| where | Tags as an outline on # | started | 1 ms |  |
| placing | A new tag asks where it goes | started | 0 ms |  |
| kind | A new page asks what it is | started | 0 ms |  |
| moving | Move values | started | 1 ms |  |
| ontology | Ontology | started | 7 ms |  |
| calm | Logseq, quieted | started | 3 ms |  |
| folded | What a folded bullet holds | started | 1 ms |  |
| split | Two pages side by side | started | 1 ms |  |
| glide | Focusing into a bullet and out | started | 1 ms |  |
| update | Update plugins | started | 1 ms |  |
| outside | Alfred | started | 0 ms |  |
| export | Export | started | 4 ms |  |
| corner | The corner | started | 1 ms |  |
| keys | The key sheet | started | 1 ms |  |
| graphs | The graph switcher | started | 0 ms |  |
| headings | Headings by key | started | 1 ms |  |
| propmenu | Properties of its tag first | started | 0 ms |  |
| hidden | Hidden menu items | started | 1 ms |  |
| diagnose | Diagnostics | started | 0 ms |  |
| settings | Plugin settings | started | 1 ms |  |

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
| count pages | pass | 33 ms | 265 |
| count bullets | pass | 24 ms | 62 |
| count tags (yours) | pass | 28 ms | 38 |
| count properties (yours) | pass | 25 ms | 27 |
| count nodes with one of your tags | pass | 28 ms | 49 |
| count in the recycle | pass | 24 ms | 0 |
| a graph is open | pass | 1 ms | a DB graph |
| the current page can be read | pass | 13 ms | a page is open |
| plugin commands are registered | pass | 9 ms | 25 |
| plugin settings are readable | pass | 0 ms | 47 |
| plugin files all loaded | pass | 2 ms | 66 |

## Start

| what | value |
| --- | --- |
| took | 406 ms |
| settled | true |

## Notices the plugin showed (where in the code, not their words)

| status | times | said at |
| --- | --- | --- |
| info | 1 | tend/ontology.js:723 ← tend/ontology.js:686 ← tend/ontology.js:719 |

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
  "up": 18708,
  "others": 0,
  "source": "github.com/trp-del/logseq-plugin"
 },
 "graph": {
  "reachable": true,
  "counts": {
   "pages": 265,
   "bullets": 62,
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
   "took": 0,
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
   "took": 6,
   "error": null
  },
  {
   "key": "todo",
   "title": "Todo",
   "state": "started",
   "took": 4,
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
   "took": 0,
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
   "took": 1,
   "error": null
  },
  {
   "key": "ontology",
   "title": "Ontology",
   "state": "started",
   "took": 7,
   "error": null
  },
  {
   "key": "calm",
   "title": "Logseq, quieted",
   "state": "started",
   "took": 3,
   "error": null
  },
  {
   "key": "folded",
   "title": "What a folded bullet holds",
   "state": "started",
   "took": 1,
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
   "took": 0,
   "error": null
  },
  {
   "key": "headings",
   "title": "Headings by key",
   "state": "started",
   "took": 1,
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
   "took": 1,
   "error": null
  },
  {
   "key": "diagnose",
   "title": "Diagnostics",
   "state": "started",
   "took": 0,
   "error": null
  },
  {
   "key": "settings",
   "title": "Plugin settings",
   "state": "started",
   "took": 1,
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
   "took": 32.5999999998603,
   "detail": 265
  },
  {
   "name": "count bullets",
   "ok": true,
   "took": 23.899999999906868,
   "detail": 62
  },
  {
   "name": "count tags (yours)",
   "ok": true,
   "took": 27.800000000046566,
   "detail": 38
  },
  {
   "name": "count properties (yours)",
   "ok": true,
   "took": 25.100000000093132,
   "detail": 27
  },
  {
   "name": "count nodes with one of your tags",
   "ok": true,
   "took": 27.5999999998603,
   "detail": 49
  },
  {
   "name": "count in the recycle",
   "ok": true,
   "took": 24.4000000001397,
   "detail": 0
  },
  {
   "name": "a graph is open",
   "ok": true,
   "took": 0.8999999999068677,
   "detail": "a DB graph"
  },
  {
   "name": "the current page can be read",
   "ok": true,
   "took": 12.800000000046566,
   "detail": "a page is open"
  },
  {
   "name": "plugin commands are registered",
   "ok": true,
   "took": 9,
   "detail": 25
  },
  {
   "name": "plugin settings are readable",
   "ok": true,
   "took": 0.19999999995343387,
   "detail": 47
  },
  {
   "name": "plugin files all loaded",
   "ok": true,
   "took": 1.8000000000465661,
   "detail": 66
  }
 ],
 "startup": {
  "took": 406,
  "settled": true
 },
 "notices": [
  {
   "status": "info",
   "count": 1,
   "said": [
    "tend/ontology.js:723",
    "tend/ontology.js:686",
    "tend/ontology.js:719"
   ]
  }
 ],
 "log": [],
 "bench": {
  "reads": [
   {
    "name": "tags",
    "cold": 27.699999999953434,
    "warm": 0.10000000009313226
   },
   {
    "name": "properties",
    "cold": 58,
    "warm": 0
   },
   {
    "name": "schema",
    "cold": 33.89999999990687,
    "warm": 0
   },
   {
    "name": "tagPairs",
    "cold": 47.9000000001397,
    "warm": 0
   },
   {
    "name": "holding",
    "cold": 28.5,
    "warm": 0
   }
  ],
  "cold": 196,
  "warm": 0.10000000009313226,
  "roundTrip": {
   "n": 5,
   "p50": 21,
   "p95": 26,
   "max": 26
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
    "name": "node",
    "calls": 4,
    "failed": 0,
    "p50": 220.89999999990687,
    "p95": 223.19999999995343,
    "max": 223.19999999995343,
    "total": 834.3999999999069
   },
   {
    "name": "schema",
    "calls": 5,
    "failed": 0,
    "p50": 195.30000000004657,
    "p95": 307,
    "max": 307,
    "total": 782.8000000000466
   },
   {
    "name": "byUuids",
    "calls": 3,
    "failed": 0,
    "p50": 220.39999999990687,
    "p95": 251,
    "max": 251,
    "total": 652.1000000000931
   },
   {
    "name": "tags",
    "calls": 12,
    "failed": 0,
    "p50": 1.6999999999534339,
    "p95": 266,
    "max": 266,
    "total": 651.399999999674
   },
   {
    "name": "tagPairs",
    "calls": 5,
    "failed": 0,
    "p50": 133.70000000018626,
    "p95": 229,
    "max": 229,
    "total": 590.2000000001863
   },
   {
    "name": "statuses",
    "calls": 5,
    "failed": 0,
    "p50": 72.19999999995343,
    "p95": 229,
    "max": 229,
    "total": 377.19999999995343
   },
   {
    "name": "relations",
    "calls": 3,
    "failed": 0,
    "p50": 68.5999999998603,
    "p95": 144.5999999998603,
    "max": 144.5999999998603,
    "total": 240.6999999997206
   },
   {
    "name": "pointingAt",
    "calls": 2,
    "failed": 0,
    "p50": 142.60000000009313,
    "p95": 142.60000000009313,
    "max": 142.60000000009313,
    "total": 219.8000000002794
   },
   {
    "name": "tagsOf",
    "calls": 2,
    "failed": 0,
    "p50": 137.19999999995343,
    "p95": 137.19999999995343,
    "max": 137.19999999995343,
    "total": 208
   },
   {
    "name": "recentKinds",
    "calls": 2,
    "failed": 0,
    "p50": 155.4000000001397,
    "p95": 155.4000000001397,
    "max": 155.4000000001397,
    "total": 193.4000000001397
   },
   {
    "name": "withLines",
    "calls": 7,
    "failed": 0,
    "p50": 0.10000000009313226,
    "p95": 34.9000000001397,
    "max": 34.9000000001397,
    "total": 89.20000000018626
   },
   {
    "name": "properties",
    "calls": 3,
    "failed": 0,
    "p50": 0,
    "p95": 58,
    "max": 58,
    "total": 58
   },
   {
    "name": "holding",
    "calls": 2,
    "failed": 0,
    "p50": 28.4000000001397,
    "p95": 28.4000000001397,
    "max": 28.4000000001397,
    "total": 28.4000000001397
   },
   {
    "name": "opened",
    "calls": 1,
    "failed": 0,
    "p50": 26.5,
    "p95": 26.5,
    "max": 26.5,
    "total": 26.5
   },
   {
    "name": "graph",
    "calls": 1,
    "failed": 0,
    "p50": 21.299999999813735,
    "p95": 21.299999999813735,
    "max": 21.299999999813735,
    "total": 21.299999999813735
   },
   {
    "name": "names",
    "calls": 5,
    "failed": 0,
    "p50": 0.09999999986030161,
    "p95": 0.19999999995343387,
    "max": 0.19999999995343387,
    "total": 0.39999999990686774
   },
   {
    "name": "held",
    "calls": 2,
    "failed": 0,
    "p50": 0.19999999995343387,
    "p95": 0.19999999995343387,
    "max": 0.19999999995343387,
    "total": 0.19999999995343387
   },
   {
    "name": "where",
    "calls": 2,
    "failed": 0,
    "p50": 0.09999999986030161,
    "p95": 0.09999999986030161,
    "max": 0.09999999986030161,
    "total": 0.09999999986030161
   }
  ],
  "writes": [],
  "commands": [
   {
    "name": "lk-ontology",
    "calls": 1,
    "failed": 0,
    "p50": 22.399999999906868,
    "p95": 22.399999999906868,
    "max": 22.399999999906868,
    "total": 22.399999999906868
   }
  ],
  "queries": [
   {
    "name": "datascriptQuery",
    "calls": 83,
    "failed": 0,
    "p50": 91.9000000001397,
    "p95": 264.9000000001397,
    "max": 306.30000000004657,
    "total": 8819.000000000233
   }
  ]
 },
 "timeline": [
  {
   "name": "watching",
   "at": 108
  },
  {
   "name": "styles in",
   "at": 112
  },
  {
   "name": "graph ready",
   "at": 149
  },
  {
   "name": "parts starting",
   "at": 153
  },
  {
   "name": "parts started",
   "at": 193
  },
  {
   "name": "settled",
   "at": 514
  }
 ],
 "runtime": {
  "lag": {
   "n": 38,
   "p50": 0,
   "p95": 9.899999999906868,
   "max": 10.600000000093132
  },
  "stalls": {
   "over100": 0,
   "over1000": 0
  },
  "longTasks": {
   "count": 4,
   "total": 225,
   "n": 4,
   "p50": 57,
   "p95": 61,
   "max": 61
  },
  "memory": {
   "firstMB": 125,
   "nowMB": 125,
   "peakMB": 125
  },
  "footprint": {
   "pageElements": 766,
   "pluginElements": 17,
   "sheets": 35,
   "sheetKB": 214,
   "frames": 1,
   "storedKeys": 16
  },
  "base": {
   "listeners": 44
  }
 }
}
```
