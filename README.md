# Nodus

A plugin for Logseq DB graphs (Logseq 2.0 and later, a DB graph open).

**Install.** In Logseq, Settings, Plugins: turn on developer mode, then **Load unpacked plugin** and pick this folder (or
**Install plugin from GitHub release** with this repository, ticking the box named **effect** in that window before you
press Install). The plugin draws on Logseq's own page, and Logseq lets an installed plugin do that only when that box was
ticked, whatever the plugin itself asks for: installed without it, the plugin starts nothing and says so in one notice that
stays until you close it. Each part can be switched off in the plugin's settings, and a change there takes effect when the
plugin is reloaded. As the plugin starts, the page you are on changes once: its look and everything it adds to the page come
in together, once what it reads for them is in (at most a second and a half), never piece by piece. Loaded again (a release,
Plugin updates), the page stays as it was while the plugin loads, Logseq's own references and tags never showing in between,
and the new plugin takes its place in one frame.

**A note is a node. The plugin shows any node whole, and lets it be changed wherever it appears.**
Whole means four things: what the node is (its tags), what it says (its words and bullets), its facts (its properties), and
what points at it (the other nodes that name it).

## Explore connections

Open **Analyze graph structure** from the Logseq command palette. Choose a starting tag, then choose what you want
to find. Each example shows actual nodes joined by one or two property links in either direction. Expand the
property explanation to check the links. **Show another route** explores other ways to reach the same tag.
**How common is this?** shows how often the route works and which fields appear together on its results
(up to three pairs among the ten most frequent properties).

Suggestions favor routes that work for many starting nodes, return short lists, and reach results that are
not already directly linked. They measure structure, not importance. Filters let you isolate indirect connections.
The analysis runs locally on demand, reads the open DB graph, and makes no edits. Close to discard the results.
The initial read covers the whole graph. Large searches stop at a work limit and label incomplete results.
With **All tags** a node counts once per starting tag it carries.

**Compare suggestions** starts with all tags. It appears for complete scans with indirect results.
Each method picks up to three distinct destinations per starting node after excluding direct links.
Multiple tags and routes count once for each ordered pair. **Review examples** samples up to twelve
picks, prioritizing disagreements. Rate the usefulness of the destination for the starting node.
Each method gets credit for its shared picks even if it found them another way. This is a quick
qualitative check. The sample favors differences and cannot estimate overall accuracy.
Refreshing, changing the starting tag or closing clears votes. No votes change the graph or future rankings.

Most common uses the fraction of starts with the route. Current suggestions uses the existing route
score (coverage times the share without direct links divided by the square root of mean list length).
Focused also halves the weight at full concentration, divides by the square root of the number of starts
sharing the destination and multiplies by matching starts divided by matching starts plus two.
The highest scoring route represents each pair. Equal scores use destination ID for a stable tie break.

**Copy comparison** copies 41 integers. First come format version, all-tags flag, scanned memberships,
distinct two-step pairs, those without direct links, starts with such pairs, starts with more than three,
picks common to all methods and examples visited. For each method in the order above come picks,
mean route specificity and concentration as percentages over picks, useful votes and total ratings.
Last come the number of two-step patterns and four groups of four counts for coverage, specificity,
redundancy and concentration respectively. Bins start at 0, 25, 50 and 75 percent, with 100 in the last.
Within each route, specificity is the fraction of pairs whose destination occurs for only one start,
redundancy the fraction already directly linked and concentration the fraction through the busiest
intermediate. A one-off route can have both high specificity and high concentration.

**Scan details** offers **Copy counts**. The twelve numbers are tags in use, named properties, node links,
completed starts, total starts, direct patterns, two-step patterns, two-step start/result pairs summed across
patterns, pairs also directly linked, read and indexing milliseconds, analysis milliseconds, and a partial flag
(1 means incomplete). Filters do not affect the copied totals. Examples can contain private text.

## The stack

Each layer uses only the layers under it. `node tools/layers.js` fails if a file reaches upward.

| Layer | Folder | What it gives |
|---|---|---|
| 0 Ground | `core/`, `ground/` | One way to read the graph, one way to write, Logseq's own Undo, one fenced file for everything that touches Logseq's own screen, and the look's ground: the greys, the sizes and the faces (a tag in Commissioner, a property's name in Fragment Mono, both carried in `fonts/`). |
| 1 The node | `node/` | One line for any node. A press opens the node in place as Logseq's own editor, with the lists of what points at it underneath, each row a line that opens in turn. What the plugin changes carries a small faint Undo arrow right after its words. One table, its rows sorted by a press on a column's name and held in groups that fold (Ontology's properties). |
| 2 The node's page | `page/` | Relations: under a page, one list for each property that points at it, then where it is mentioned. At the right end of a page's title, its tags and the tags above them; on a tag's page, its parent above the title. |
| 3 Arriving | `arrive/` | Search: a section of the right sidebar to reach any node by its words, a kind or a value, opening in the main view. Todo: your open tasks by day, on a page of its own and in the right sidebar. |
| 4 Writing | `write/` | Certain values: on leaving a bullet, what its words say for certain is written into its empty properties. Typing # shows your tags as an outline. A new tag asks where it goes, and a new page asks what it is. Auto-fill: a bullet with no tag is offered one, and a tagged bullet what its empty properties may hold, each put in only on a press. |
| 5 Tending | `tend/` | Ontology: your tags as an outline and your properties as a table, on a page of its own and in the right sidebar; a press on a name goes to its page. Move values: the values of one property put into another. |
| Beside the stack | `beside/` | Focusing into a bullet and out glides. Key sheet: Option held alone shows the keys. Export: a page or some bullets out as a printed page (PDF) or as Markdown, with a preview whose words can be changed first. Plugin updates: two keys bring every plugin to its newest: Logseq's own updater for those it installed (from its marketplace or a GitHub release), a reload for those from a folder. |

`core/` holds the pieces that decide (how words read, how rows are grouped and ordered, how a tag's path runs). They know
nothing of Logseq and are checked without it (`node tools/check.js`, which runs each test file by name: `node --test test/` fails on Node 22). Each thing is decided in one of them: a day said in words
("nov 20", "20 november", "2026-11-20") is read by `core/days.js` wherever it is typed, and the word for several of a kind
("People", "Categories") is made by `core/lists.js`.

`ground/touch.js` and the look beside it, `ground/touch-look.js` (the plugin's stylesheets on Logseq's screen, set apart on 18
December 2026), are the only files that name Logseq's own markup, and `ground/touch.js` alone uses anything outside its plugin API. A Logseq update is
checked against those two files.

A node opened in place (in every list), the plugin's own pages (Ontology, Todo, Plugin
settings, the Recycle list) and its sections of the right sidebar (Search, Todo, Ontology) stand on Logseq's Experiments
calls, the only way Logseq gives a plugin to draw these. Logseq marks those calls as unstable: a Logseq update may change them
without warning, and these pieces may then stop drawing until the plugin is mended. Where a Logseq lends no page or no sidebar
section, the plugin says so in a notice when one is asked for.

## What is built

### Relations (`page/relations.js`)

On every page Logseq shows (the main page, a page in the right sidebar):

- one list for each of your properties that points at the page, named by the property; on a journal day, Logseq's Scheduled
  and Deadline; then **Mentioned in**, where a node that names the page inside the words of one of its values stands too;
- a tag every row of a list shares is said once, on the list's head: its kind with the count, and any further tag they all
  hold after the kinds. A tag only some rows hold is said after those rows' words, and a list of one node, whose head names
  no kind, says its node's tags on the row. A node's kind is the tag it was given first: a tag put on it later stands after
  its kind, the further tags by name, the same order on every row. A row that shows a status circle never also says Task;
- while a bullet is being written in, the lists do not read the graph at each pause: they read once, when the bullet is left,
  and then only a list that shows that bullet; a change of a bullet's words alone (its tags and links as they were) reads
  nothing else again: not the tags, the properties, a page's place, Ontology's tables or what a folded bullet holds;
- a row you have open stays open, where it is, until you close it, also when its node no longer belongs to the list (you
  changed in it the very value that pointed here): it leaves when it is closed;
- the lists stand under the quiet word **Relations** and a hairline, each list's name on that word's edge, its fold arrow
  before it; the find line under it says **Search**;
- a second hairline closes the section under its last row, running on under the word. A press on the word rolls the lists up
  and the line draws up and fades with them, leaving the one line; pressed again, they roll out (no motion where less motion
  is asked for);
- rows carry their day (a Date property, or one holding a day and a time, else the journal day they were written on), newest first;
  two of one day stand by their hour where their date holds one, the later first, and one with a day alone after them. The day stands at the
  line's right end, as it comes; **Date**, then **Beginning of the line**, in the list's menu puts it right after the bullet
  instead, in a column of its own (in a narrow place too), kept for the property on every page;
- a long list shows ten rows, then **Show 43 more**, saying how many wait;
- what a list's head says of its nodes ("All 53", then each kind with its count, "Bill payment 27") is a size under the lines it heads; the
  chosen kind is underlined across its word and count, and the span of the list's days ("Jul 8 to Aug 20") stands at the head's
  right end, as before the rebuild;
- Logseq's own Linked references and two-way tabs are taken away where these lists stand, and its Unlinked references under
  every page;
- as a page opens in the main view, the page waits, unseen, until its place, Logseq's property rows and its Relations above
  the bullets are in (at most half a second), and then shows whole in one frame, so nothing pushes anything down (a journal day, whose lists stand at its
  foot, does not wait).

A row:

| Do | Result |
|---|---|
| Click the line, or Enter on it | The node opens in place: Logseq's own editor for it, then what points at it |
| Click the arrow, or Escape once nothing is being written | The opened node closes; Escape closes the innermost first. The arrow then fades again |
| Click the bullet | Goes to that node, as Logseq's bullet does (in Search, Todo and Relations alike) |
| Shift-click, or Shift-Enter | Opens the node in the right sidebar |
| Click a link in the line | Goes to that node |
| Click a task's circle | Lists Logseq's statuses; a press sets one |
| Right-click | Open, Open in sidebar, Tags…, Set property… (the property, then its value, as Select several asks for them), the statuses of a task, Delete (in red): words alone, a status with its circle |
| Arrow up and down | Walk the lines and list names |
| Space | Picks the node, for the bar of what is done to several |
| Click the arrow before a list's name, or Enter or Space on its head | Folds the list; it stays folded on every page. Only the arrow folds a list to a press: the rest of its head is for reading and choosing |

A property set to "Hide by default" in Logseq is not said after a line, and no line is asked for lacking it. A list named by
it still stands, since it is what points at the page; Search and a list's find line still find nodes by it; a list's menu can
still group or sort by it; and the day at a line's end stays, though it comes from a hidden date.

### What a list of Relations can do

Everything the plugin's Relations did before the rebuild, built again on the rebuild's pieces (`core/view.js`, `core/time.js`,
`core/reads.js` decide; `node/view.js`, `node/pick.js`, `node/time.js` draw).

| On | Do | Result |
|---|---|---|
| The word Relations | Click | Folds the whole section, kept for the page. Right-click: the lists hidden where they point, to show again (with none hidden, a notice says so). A right-click anywhere in the section is the section's own: Logseq's menu for the page never opens from it |
| The find line (from twenty nodes up, or **Relations: find in them**) | Type words | Every list narrows to them, ten nodes and then **Show more**, as any list. A node found by what it holds under a property says so under its line: the property, its values with the words marked, and **Show the rest**, which opens the node (from three letters; twenty nodes at most). "on Oct 7", "up to 7 Oct", "until 2026-10-07" turn the lists back to that day, the later nodes faint under a "since" line; a week earlier, a week later and Today step the day. Enter opens the first node found, Down goes to it, Escape empties the line |
| A list's head | Click a kind | A list whose nodes hold different tags names its three most held kinds, each with its count, All first; a kind narrows the list to it, "and 2 more" lists the rest. "2 new" narrows to the nodes made since the page was last open, which also carry a darker dot |
| The ⋯ on a head, or a right-click anywhere on it (one menu) | Group by, Sort by, Timeline, Date | Group by (tag, month, or a property whose groups hold two nodes each on the whole; a group shows twelve nodes, then **Show more**), Sort by (day, last changed, name, tag), Timeline, Date (which day the list goes by: its own, the day written, any date its nodes hold, Deadline, Scheduled, or none; and **Date position**, the beginning or the end of the line). What is not the default is said quietly on the head, and a press on it opens the same menu. Kept for the property on every page |
| | Name from the other side… (a property's list) | How the property reads on the pages it points to. By grammar unless you type a name: "Prescribed by" reads "Prescribed", "Symptom of" reads "Symptoms", "Provider" reads "Provider of", a plain noun keeps its name |
| | Hide on the pages it points to (a property's list) | The list is no longer shown on the pages the property points to |
| | Select several | A tick box before each node and one on the head for all; Space picks the node the keys are on. The bar: Open in sidebar, Set tag, Set property, More (Select all, Clear a property, Take out this page, Change this page, and Make it… for mentions), Delete, which asks first and says where each thing picked goes (a bullet comes back with Undo, a page goes to the Recycle, today's journal loses its bullets, of which a copy is kept for 7 days; tags and properties picked alone get the one question that counts what goes, and among other things they are left). The bar comes with the tick boxes, saying 0 with all but its × greyed until a node is picked, and goes with them (the ×, or Escape); it rolls in above the rows and out again without moving them: the rows stay where they stood, and what is above them gives way. One line then says what was done, with an Undo: the Undo arrow's own, for the steps that were made; the line and its Undo go at the next change to the graph (Cmd-Z among them), as the arrow does. Set property asks for the value by the property's kind: its set choices where it has them, a node (found by typing its name, however many there are), yes or no, a day ("Oct 7" is this year's), a day and a time ("Oct 7 14:30"), a number, words |
| | Move up, Move down | The list's place among the page's lists, kept for the page. A list's name can also be dragged above or below another |
| The timeline | Click a dot, or drag across | A dot for each dated node from the first node's month to today. A dot narrows the list to its week; Left and Right walk the dots, Enter opens the node; a drag narrows to any span. By a property: a lane for each of its three most held values and one for the others; a lane's name narrows to it. Taller piles a week's dots. Where the months' names would run into each other, only every second, third or more is named, each month keeping its tick. Escape lets go of the lane, then of the span |
| A node's line | Right-click | Open, Open in sidebar, Tags…, Set property…, the statuses of a task, what the place itself offers, Delete (Delete… on a page, which asks first). Words alone, Delete in red (the owner chose the short menu, 25 November 2026) |
| | Right, Left | Right opens the node in place and the keys rest on it; Left closes it. Once you go into the node the keys are Logseq's, and Escape closes it |
| | Drag onto another list's head | The node gets that list's property, pointing here, with the Undo arrow after its words |
| "no Topic?" after a node | Click | A property four in five of the list hold and this node lacks: asks its value there; the value written gets the Undo arrow |
| A mention | Click a step of where it sits | Under a mention stands the page it is on, and the bullet it is under: each opens |

A day in the journals feed has its lists at the foot of the day. **Recycle list** opens Logseq's Recycle as a
plain list of the deleted pages (a deleted bullet is gone from the graph; only a page lies in Logseq's Recycle): Restore
brings a page back; Delete asks under the line, as every delete that asks does (a red yes and Cancel, the keyboard waiting on
Cancel), and deletes for good; with more than one page in it, **Delete all** at the list's top asks once for every page. A
page is said to be back or gone only when it is: a restore or a delete Logseq refused is
said, and its line stays.

**Upgrading from 0.78.1 or earlier?** Review any deleted-page backups you need before upgrading. Earlier versions used graph names that could overlap. Version 0.78.2 leaves those files untouched in `~/.logseq/storages/nodus` and excludes them from the new backup list and automatic cleanup. Keep a separate copy of that folder if you need the older backups.

**Deleted-page backups.** Before anything is deleted for good (a page deleted from the Recycle, Delete all, a tag deleted
or merged into another with the bullets written on its page, the bullets of today's journal), the plugin keeps a copy: the pages
with their bullets in order, their words, properties, tags and ids, and what pointed at them (the nodes holding the tag, values
pointing at it, links in words). It is kept 7 days in the plugin's own storage on this computer (`~/.logseq/storages/nodus`),
never anywhere else, read back before the delete goes ahead; where it cannot be kept, nothing is deleted. Copies older than 7 days are removed when Nodus starts with that graph open or when you open the backup list. The command **Deleted
for good: backups** lists the copies (what, when, how many bullets). **Restore** first says what would come back and what would
not, and asks (pages deleted from the Recycle come back as pages, not into the Recycle, and it says so); it brings the pages and
bullets back under their own ids, so links point at them again, puts the tag back on its
nodes and the links back in words. It writes over nothing: a page whose name another page has now is left out, a node that holds
another value now keeps it, and words changed since the delete are left as they are; each is said. **Forget** deletes a copy.
Not kept: the files of pictures and other assets (only the bullets showing them), and Logseq's own Undo history.

Everything inside an opened node is Logseq's own: its words, bullets, properties, menus and keys. How it is laid out, and how
a node it points at is opened under it, is under "An opened node, and digging" below.

### Derived relations in a list's tab row (`node/followed.js`, decided in `core/through.js`)

Open **ƒ** in Relations. No setup is needed. **Happenings root tag** is optional and moves
routes with matching results higher in the menu. An unknown tag works like a blank setting.

- **Via** followed by a property name starts from values on the current node. For example, choose
  **Same Director** to see who else names that director, or **Employer via Director** to follow
  the director’s own Employer property.
- A regular list starts with nodes that link here. From a list of meetings, **Together in Attendees**
  finds other attendees. A decision that links to a meeting via **Agreed At** is another available route.
- Each route uses at most the first 300 intermediates in its list. The starting node and direct property
  neighbours are excluded. A result reached several ways in a tab appears once, with the nodes it came through.
  A route describes links in the graph and does not assert a new fact.

On a list of nodes (Employer of: the people who work at City of Hope), other nodes may contain one of those
nodes under a property (Ordered by, Consulted by). Each such property is a derived relation of the list, and the list's tab row
reads, left to right: `All 3 · Doctor 2 · Clinician 1 ⟶ ƒ 11 ▸ · Ordered 11 · ● Performed 6 +`

- Left of the arrow: the list's own kind tabs. They choose the nodes to start from; the count of derived relations follows.
- **ƒ 11 ▸**: how many derived relations can be looked at (not kept yet). A press opens them with a line to find one; choosing
  one looks at it. The ƒ does not change by it.
- A relation looked at stands at the row's end with a **dot** (new) and a **+**; the + keeps it as a tab, and the ƒ's count
  drops by one. A kept tab has no marks; right-click it for **Remove**. Kept tabs are for the list's property, so they stand on
  every page that list stands on.
- A derived tab swaps the list's rows for the nodes that contain its nodes, each saying under it the node it came through
  ("Ordered by Pashtoon Kasi, Lynda Tran and 2 more"; a press goes there).
- The searchable menu includes routes with a single result even on crowded lists. Only opening
  a route reads the full descriptions of its results.

Nothing is written to the graph.

### The marks, and what has just changed (`ground/look.js`, `ground/touch-look.js`, `ground/touch.js`, `node/undo.js`)

- A node's bullet is Logseq's own, with Logseq's ring round it where the node holds lines that are folded away. A tick box
  is a small rounded square with a short check, in black on white in light and the reverse in dark; every box Logseq
  draws (in tables, among a page's properties, in its menus and settings) is drawn the same.
- A tag is written in Commissioner, quiet grey, with no # and no box. A property's name is written in Fragment Mono, quiet grey,
  with no small picture before it. A link to a node is the ink with a faint underline, never blue, never in brackets. A web
  link is the same with a small grey arrow ↗ after it, wherever it stands. This
  holds on Logseq's own pages, in the sidebar and inside an opened node, as in the plugin's lists. On Logseq's own pages a
  property with nothing in it is its name, fainter, and where its value would be stands a very faint dash to press.
- A value in words starts on the same edge as every other value: no bullet stands before it, and no room is left for one.
- Logseq's own list of places for a bullet's property (its name, "UI position") answers a mouse press: the place pressed is
  saved, as Return saves it.
- Colour is kept for a change: green for what comes, red struck through for what goes; Delete in a menu is red.
- After the plugin changes a node shown as a line (a status, a tag, a new task, a tag moved in Ontology), a small faint arrow
  stands right after the line's words: a press takes the change back with Logseq's own Undo, in as many steps as the change
  took. Nothing lights. Where the node is no longer shown (it was deleted), the arrow waits at the bottom right. The arrow
  stands only for a change that was made: a press that changed nothing (a tag put where it already is) leaves none. It goes at
  the next change to the graph, when another graph is opened and when the plugin stops. A change of several steps goes back
  one step after another, and the arrow stays, faint and not pressable, until the last step has gone back. If you begin to
  write in a bullet meanwhile, the steps stop there and a notice says so, so that your new words are never what is taken
  back. One change shows one arrow: after a line's words, or at the bottom right, never both. Move values keeps its own way back.
- Delete on a page, from any row, and Delete in the Recycle list, ask first, in a box under the line: what goes, what that
  takes with it, a red yes and Cancel. The keys wait on Cancel; only a press on the red yes deletes. The question says where
  the page goes, as Logseq deals with it: a page goes to Logseq's Recycle with its bullets and can be restored from there;
  today's journal keeps its page and loses every bullet on it, of which a copy is kept for 7 days. A tag or a property is deleted one way from every
  place (Ontology, Search, a page's Relations): the question counts what truly goes (the nodes that hold the tag itself, its
  child tags, the bullets on its page; for a property the nodes that hold a value under it, which go with it), and the Undo
  arrow follows a property, bringing back its values and the tags that gave it, and a tag that took nothing with it; for a tag
  that took more, the question says a copy is kept for 7 days (Deleted-page backups). A bullet is deleted at the press, with the Undo arrow.
- The presses are drawn as before the rebuild: the yes that decides filled in the ink, a plain press a quiet capsule, a
  third-level press with no ground, Delete in red on no ground with its bin; a small picture before a press's word where its job has one (Open in sidebar, Set tag, Set property,
  Undo, Restore, Move values).
- Where tags are chosen from a menu, they stand as an outline as in Logseq: a bullet before each, and a hairline down from
  each tag through the tags under it. Words typed keep each tag found under the tags it sits under, those greyed and passed over
  by the arrows, with the typed letters heavier. One highlight, from the tag's bullet to the menu's edge, in the same quiet wash as
  Ontology's lines, glides from tag to tag under the pointer and the arrows. A line to type in at a menu's head stands on the
  menu's glass, and the lines scroll under it.
- What floats (a menu, a list to choose from) stands on the Mac's glass: the page shows through, a 10-point corner, a hair-thin
  edge, one shadow; a window in the middle of the screen is on the page's paper with a hairline.
- A key is told only where it is not a common one, as the Mac writes it, with no box. The one exception is the key sheet,
  where keys are what is read: there each stands in a small box.
- An opened node rolls out of its line in one short move, with what points at it already in it, and rolls back up into
  its line when it is closed (the arrow, Escape, Left); nothing under it moves before the roll. So do a list's fold (its
  head's second line with its rows), a group's fold, **Show more** and **Show fewer**, after which the list's own Show
  more stands where the press was made. A node dug into rolls out under its value the same way. A node opened from the keyboard at the
  window's foot, and the line the + opens, are brought into view (after a press the line pressed stays under the pointer). A row whose node no longer belongs to the list leaves
  in the one move of closing. A tick box on a line (a list's Select several) shows under the pointer and stays once ticked.
- Three corners (a small one, one for what floats, the round of a press), the sizes of text, and the box a mark stands in
  with the gap after it (16 and 4) are named once in `ground/look.js`.

### Logseq's own screens, quieted (`beside/calm.js`, written in `ground/touch-look.js`)

As the plugin drew them before the rebuild; each can be switched off on its own in the plugin's settings.

- The top bar keeps Logseq's own menu and the sidebar button. Home, back, forward, the plugins button and Logseq's search go;
  Ontology and Todo are in Logseq's ··· menu.
- The left sidebar is quiet: no word over the top rows, a gap between the groups, the graph's name alone. Each line has a
  small faint mark before its name, where Logseq drew its picture. At the top: Journals today's day of the month (a day of two
  figures a little smaller, on one line), Flashcards a
  card lying down, Pages a standing rectangle, Graph view two circles, Tasks a #, Assets a box, and after Logseq's rows the
  plugin's Ontology (a small tree) and Todo (an open task circle); a press opens one, Shift-press opens it in the right
  sidebar, and the open one is lit. Logseq's press that chooses what the top shows is not on screen: a right-click on any of
  the top rows opens its list at the pointer, with Ontology and Todo in it too (the owner, 10 December 2026). In Favorites and Recent: a diamond for a page
  (journal days among them), a P for a property, a # for a tag. Recent stands in three groups, pages first, then
  properties, then tags, with no word over a group, the one opened last first in each. Favorites keep Logseq's order.
  Favorites and Recent have Logseq's own heads over them, the names' size and bold; a press folds one, and one with nothing in
  it is left out. Logseq's ? at the bottom right goes.
- A page's title is a step smaller and tighter.
- The pointer on a page's title brings up no **Add icon** or **Set property**; a tag's and a property's page keep Logseq's.
- Logseq's own menus, pop-ups and lists to choose from stand on the plugin's glass, their lines the menu's size and their keys
  faint marks; the question before a page is deleted is small and in the middle, as the Mac asks; Logseq's windows and its
  settings are on the page's paper with a hairline. A list that sets a tag, a property or a value fills its pop-up to the right edge. The list
  of tags or values shows about eight lines, the rest by scrolling, so it opens under the press where there is room and stays there as you type.
- A folded bullet says after its words, small and grey, what waits under it (a part of its own, `beside/folded.js`): an
  open circle with the number of unfinished tasks at any depth (done of all, "1/3", once some are done, the circle ticked when
  all are), an envelope with the number of bullets tagged Email (or a tag under Email) at any depth, the pictures, documents (a PDF, a Word or Pages file, a text file: one mark, a rectangle with ¶), videos (a play
  triangle) and other files right under it, each a small line drawing with its number where more than one, and the nearest day a task is due ("due
  Oct 19", "was due Oct 12"). Only while it is folded. A bullet folding would hide nothing from (no bullet under it, only
  properties that are empty or hidden) has no fold arrow and, folded, no ring round its dot.
- **Add property** is quiet words, a little apart from the rows.
- A journal day has no **DOING** list and no **Scheduled and Deadline** list of Logseq's under it.
- A task's line says no time spent ("16d1h") at its right end.
- A bullet's properties under its words are one quiet line of names and values, wrapping, with no outline; the one being
  written has a capsule round it; one with nothing in it stays out of the line, and a line of nothing but empty ones takes no
  room. How many of a bullet's properties are empty is a faint number at the right end of the bullet's own line, close after its tags (Preferences, Calm look: switched off, it is there only under the pointer).
  A bullet's properties of words, which Logseq draws as rows under that line, are written as the line is (the names' size and
  the values', the line's left edge, a line's height each), and an empty one stays out of sight like the empty ones of the
  line. The rows run across the page as the line does, "Name: value" one after another with the line's own step between
  them, going on to the next line only where the width is used up; Logseq gives each a line of its own, names in one
  column. A value in words is as wide as its words, and a long one takes the page's width and runs on under itself.
  Some properties can be given a line of their own, the rest still running across the page (Preferences,
  Properties): **Text properties on a line of their own** (a switch, off unless switched on) gives one to each property
  that holds words, and **Properties on a line of their own** to each property named there, names with commas between them
  and met whatever their capitals; a named one has its line in the line of properties too, not only as a row. The ones
  that share lines come first and the ones that stand alone after them, in their own order, so that none cuts a line of
  the others in two. The names take effect when the box is left. A bullet's properties have three states. **At rest:** what holds a value. **Logseq's P mark pressed** (it stands where
  Logseq offers it: zoomed in, in the sidebar, in a node opened in a list): the empty ones show too, those of the line after
  the mark so that it keeps its place, and the hidden ones under them; on the bullet's page, where Logseq keeps that state but
  offers no mark to close it, the bullet stays at rest. **Every property asked for** (Toggle display hidden properties, `p a`;
  with no bullet selected Logseq does it for every bullet): Logseq lists each as a row, so the line is left to those rows and
  every property stands once, the rows across the page like the line: a task's Status, Priority, Deadline and Scheduled
  are one line, not four.
- The right sidebar is flat, as before the rebuild: no row of Logseq's own on top (Contents, Page graph, Help), no grey ground, no
  card round a section (no shadow, rounded corner or band behind its head). It stands on the page's own ground with a
  hairline at its edge (still the handle for its width) and a thin line between one section and the next. What a section
  holds is Logseq's own. A page in it reads as a page: its place first, its properties open ("Open properties" is pressed
  for you and left out), then its Relations; its name in the section's head is a link that opens the page. Every line of
  it starts on one edge, about as far from the sidebar's left edge as the right ends are from its right, and the marks (a fold arrow, a list's mark, the + of Add property, a
  value's bullet) stand in the gutter before that edge.
- Logseq's tables: no ground under the column names, no lines between columns, a hairline under each row; the tools are
  Logseq's own icons without words, on one line with the views (the owner's choice of 28 November 2026, in place of a word on
  each tool), and only where even the icons do not fit beside the views do they go under them.
- A notice, Logseq's own or the plugin's, is a small capsule of words at the bottom centre of the window, where Logseq draws
  a large card under the toolbar at the top right; more than one peek above it. A long one (over 90 letters or two lines) is
  instead a narrow card at the bottom right, its words from the left. Each stays long enough to read: four seconds, or a third
  of a second a word, up to fifteen; a failure stays until closed. It stays while the pointer or the keys are on it; its ×
  closes it at once.
- A Deadline or Scheduled day already past, on a task not finished, is a soft red on your pages and in Logseq's tables (Logseq
  says it is overdue; a finished task's day stays plain). Todo keeps its stronger red.
- A small dot in the top bar while no bullet or field is being written: then Logseq's two-key shortcuts (g o, u p, t p) work.
  It fades while one is. **Where the dot stands** (Calm look) puts it at the left after the menu button, in the middle of the
  bar, or at the right before the search.
- A finished task is faint, in the outline, in Logseq's tables and in the plugin's own lists (Relations, Todo, a tag's list), its own line only, a canceled one as a done one (only faint, nothing crossed out).
  The pointer on it brings it back to full. **Statuses that count as done** (Calm look) names statuses of your own that count
  as Done (faint, and gone from Todo); Done and Canceled always do.

### Smooth focus (`beside/glide.js`, drawn in `ground/touch.js`, timed in `ground/look.js`)

Where Logseq swaps the whole view at once, the bullet you focus into glides from where it stood to the top in about a
quarter of a second, its children with it, and the rest of the old view fades where it stood. Stepping out runs the same
glide back, the page fading in round the bullet; the bullet comes back selected with Logseq's own selection, until the view
changes again. A bullet that lands out of sight is brought to the middle first. Leaving a focused bullet, the old view
stands until Logseq has drawn the next one, so nothing shows blank or half drawn on the way. The view gone into starts at
its top, however far the old one was scrolled, so the bullet lands in sight.

A day opened by its title in the journal glides the same way, the title to the top of its page. Back from there shows the
journal where you were, the old view standing until the journal is drawn and scrolled back, and the title glides back to
the place it was pressed at. (A press on Journals starts at today, as ever.)

A bullet focused into from the journal's list of days steps out (the arrow, Cmd-,, writing in it or not) back to that list,
not to its day's page: the bullet stands where it stood, and where you were writing, the caret is put back. Back does the
same. A press on the day in the line of steps still opens the day's page.

A bullet folded or opened rolls: what is under it rolls shut or out, and the page below moves with it (a press on its fold
arrow, Cmd-Up and Cmd-Down, t o).

So does what comes and goes under a press elsewhere: a tag folded or unfolded in Ontology, the question before a delete,
the box of a merge and of Move values (and that box as a choice makes it longer or shorter). Search and Todo, opened in the sidebar, roll out to their length once their lines are
read, and a piece taken or taken off in Search rolls what stands over the lines to its new height. (Typing in either line
still changes the list at once.) None of it moves where less motion is asked for. Ontology's lines
between tags follow the rows as they move, a question open under one included.

| Do | Result |
|---|---|
| Press a bullet's dot, a step of the line above a focused bullet, Back or Forward, or Logseq's keys for focusing | The glide |
| The faint up arrow after the last step of that line (a press, or Enter or Space on it) | Steps out one level, as pressing that step does |
| Cmd-. on the bullet that came back selected | Focuses into it again |
| Cmd-, in a focused bullet, outside the editor | Steps out one level (Logseq alone opens its settings there; everywhere else Cmd-, is still Logseq's) |
| Cmd-. or Cmd-, while you write in the bullet | Logseq's own; the cursor stays in it and nothing is selected. In a bullet focused into from the journal, Cmd-, goes back to the journal, the caret where it was |

A node of an embed, focused into from the outline it is shown in, steps out (the arrow, Cmd-,) back to that outline, not to
the page it was written on; inside the embed each step goes up one embedded node until then. With the Mac's Reduce motion
on, nothing moves: the old view only fades. Only the main view moves, not the right sidebar. A view with more than 600
bullets is not faded, only the bullet glides; of the old view's copy only what is on screen is kept whole (the rest is
emptied, at the height it had), so the copy costs what the screen holds; a bullet so far down that Logseq has not drawn it gets no glide. Nothing is
written to the graph. The part has its own switch in the plugin's settings (**Smooth focus**).

### Tag path (`page/place.js`)

On the main page, at the right end of the title's line: each of the page's tags with the tags it sits under, up to the top, on
one line that gives way with an ellipsis, its middle level with the title's. Where the title and the line do not both fit,
the line drops under the title and starts on its edge. In the sidebar and in a page opened in a row, the same line stands under the title.
Each name opens its tag. A right-click on a path lists your tags with a line to type in, the page's tag
ticked; the one taken takes that tag's place on the page, with the Undo arrow at the bottom right. On a tag's own page a line above the title says **Parent** and the tag it stands under; a press lists
your tags as an outline (not the tag itself, nor a tag under it) and **None (at the top)**, and the one taken is where the tag
goes, with the Undo arrow at the bottom right.

### Search (`arrive/search.js`, decided in `core/search.js` and `core/sentence.js`)

Two Searches. **Cmd-K** opens the quick one, a box in the middle of the window: words only, Logseq's own answer with the
nodes that hold the words first, ten rows in one list with the row Enter opens marked (Up and Down move it, so does the pointer;
Shift-Enter opens it in the sidebar), Escape or a press outside to close, and Escape puts the keys back in the bullet they were in.
The words are kept for two minutes. A keys line under the list says what each key does (nothing of kinds, values, months or sentences). **Search in the sidebar** (Logseq's ··· menu, command palette, and the **Search key** in
Logseq's plugin settings, `mod+shift+k` at first) opens the full one as a section of the right sidebar with the keys in its
line; the key pressed while it is on screen takes it out again (a sidebar the key had opened is shut, and the keys go back to the
bullet they were in); pressed in the quick Search it carries the typed words over. The full one does what Find did (the owner's choices of 26 November 2026), described below.

- Nothing typed: the kinds in the graph, most held first, each with how many nodes it holds (the kinds under it counted in);
  **more** shows all of them as an outline. Under them the pages opened last.
- Letters typed light the choice they begin: a kind ("cons" lights Consultation, with its count), or with a kind taken a value
  its nodes hold ("mei" lights Dr. Mei Chen under Provider). Tab takes the lit choice as a piece of the line.
- A file is found by its kind or its type: **files**, **pictures** (images, photos), **documents** (docs), **videos**,
  **audio**, or a type as written after the dot (**pdf**, **docx**, **pages**, **png**, **mp4**; a type other than pdf only where
  the graph holds such a file, or typed with its dot). Both narrow together ("documents pages"), and other words narrow by the
  file's name ("pdf invoice"). A file's row has its kind's drawing where the bullet is and its type after its name. In both Searches.
- **OR**, **NOT** and quotes, written so: `rent OR loan` finds either, `rent -draft` and `rent NOT draft` leave out what holds
  "draft" (in its words or in a value), `"car loan"` finds the two words together in that order. OR and NOT only in capitals, so
  "or" and "not" stay plain words. No brackets. In both Searches.
- A node named exactly the words typed is found even when Logseq's own search misses it (its index can lack older notes;
  "Rebuild search index" among Logseq's commands mends it).
- Plain words: Logseq's own search answers: what holds the words first, then what holds them in a value (said after the words, a link in it read by
  the node's name),
  then the rest Logseq found; grouped by kind, the kinds among them offered above. The typed letters are marked a step heavier.
- A kind taken: its nodes (and those of the kinds under it), newest first, and above them what they hold to narrow by, each
  value with how many hold it, then the months. A value or month pressed becomes a piece; words narrow further. Of many
  nodes the list is given the first 120: **Show 180 more** counts all that wait, and each press past the given ones brings
  120 more.
- One line does it all; there are no ways of searching to switch between. "Consultation with Mei Chen around Aug 2026" typed
  there is read as a kind, a value and a time, each said under the line with what it was read as; the time is a strip of months,
  and the nodes just outside it follow under **Near**. Words that name no time, and no kind with something else, are plain
  words, and so is a sentence that finds nothing. With a kind, letters that could be a month are read as one only while that
  month holds nodes of the kind or has some near it: "may" with Person taken still finds Maya. Tab puts the lit choice's name
  in place of the letters that lit it.

| Do | Result |
|---|---|
| A click on a line, or Enter | Goes to the node in the main view; with Shift, opens it in the sidebar |
| The fold arrow, or Right on a line | Opens the node in place under its line; Left closes it |
| Down from the line | Walks the lines |
| Tab | Takes the lit choice; with none lit, steps into the choices (arrows walk them, Escape goes back) |
| A click on a piece, or Backspace on an empty line | Takes that piece, or the last, off |
| Right-click | The line's own menu, and under it **Date position**: a result's day at the beginning or the end of its line (the end as it comes), kept for Search on this Mac |
| Cmd-Enter | Adds the words typed as a bullet at the end of today's journal (the quick Search lets go, the full one empties its line) |
| Option-Enter | Makes a page of the words typed and goes to it |
| Escape | Empties the words, then lets go of the pieces |

### Keys of your own

Every command of the plugin has a line in Logseq's **Settings → Keymap** (g then s outside a bullet),
marked with the plugin's name, where a key can be given to it or changed: Search, Todo, Todo in the sidebar, Ontology,
Show the keys, the exports and the rest. Those that come with no key read **Unset**.

### Hidden menu items and Preferences (`beside/hidden.js`, `beside/settings.js`)

A right-click on a line of one of Logseq's menus (a bullet's or a page's right-click menu, a ··· menu, the / menu) offers
**Hide**: the line is left out from then on. Only the screen changes; a hidden line's key still works. **Preferences** (in
Logseq's top right menu, or g then , outside a bullet) is one short page: the hidden items, each with
**Bring back**; a tick for each of the two keys the plugin takes; and a tick for each part, a change taking effect the next
time the plugin is loaded. Under a feature's name stands a small sketch of what it looks like, and under each switch of
the Calm look (Appearance) a sketch of what that switch changes: what it leaves out struck through, Logseq's own way after
"not". A switch pressed, a feature's or an option's, takes effect at once: the plugin loads itself again a moment later and
the page comes back where it was.

### Key sheet (`beside/keys.js`, its lines in `core/sheet.js`)

Hold Option on its own for a moment (0.7 seconds) and a sheet of keys fills most of the window: **Writing**, **Arranging
bullets**, **Finding**, **Moving around** and **Two letters, outside a bullet** (Logseq's and the plugin's, such as g j and
g d and g o). Each line is its words, then each key in a small box in mono, the Mac's marks (⌘⇧P); keys that do not fit beside their words go under them, on the words' edge. The columns share the sheet's width, and where the window is too low for every line the sheet scrolls down. Every key is read as it is when
the sheet comes, a key changed in Logseq's keyboard settings included; a line with no key is left out, and so are Search's
lines while Search is switched off. The page is not
dimmed.

| Do | Result |
|---|---|
| Hold Option alone | The sheet comes; while Option is still down it takes nothing |
| Any other key, a press, the wheel or leaving the window, Option still down | The sheet goes, and the key or press does its own job |
| Let go of Option | The sheet stays, the keys in its line **Find a key** |
| Type | Only the lines that hold every word typed stay, those letters a step heavier; the sheet keeps its size |
| Up, Down | Light a line |
| Escape | Clears what was typed, then closes; the keys go back where they were, into the bullet being written with its caret |
| A press outside | Closes it, and the press lands |
| **Show the keys**, in the command palette | Opens it staying |

A quick Option with a letter, as in typing é, is over before the sheet would come. Option with Cmd, Shift or Ctrl never
brings it, nor does it come over one of Logseq's windows, menus or lists, or one of the plugin's. Keys are told here, not
set: Logseq's keyboard settings set them. The part can be switched off in the plugin's settings.

### Graph switcher (`beside/graphs.js`, ordered by `core/graphs.js`, Logseq's markup in `ground/touch.js`)
Hold Control and press Tab, and your graphs stand in a list in the middle of the window, in the look of the plugin's menus, gone through as Cmd-Tab goes through the Mac's apps.
The graphs stand by name, each always in its own place; the one you were in before is lit.

- Tab moves down and Shift-Tab up, round past either end; the arrows do the same, and so does the pointer.
- Let Control go, press Enter or click a name, and that graph opens. A quick Control-Tab goes straight to the graph before,
  without the list.
- Escape, leaving the window or a press outside closes the list and nothing changes.
- “Switch graph” in Logseq's list of commands opens the same list, which then stays until Enter,
  a click, Escape or a press outside.
- The order is the order you last opened them in, kept on this Mac; graphs not opened since the switcher came follow by name.
- It opens a graph by pressing that graph's line in Logseq's own list of graphs. A bullet being written is closed first.
- It does not come over one of Logseq's windows or menus, and it writes nothing to a graph. Cmd-Tab itself belongs to the Mac.

### Todo (`arrive/todo.js`)

**Todo** in Logseq's ··· menu, or **Todo in the sidebar** in the command palette, opens a section of the right sidebar: your open tasks under **Overdue** (past
its day), **Today**, **Coming up** and **Any time**, each under a small bold word, the words a size smaller
than a page's. A task's day stands at the right end of its line, red once it has passed; **Date position** in the grouping's menu (the second word on the top line) puts it at the beginning of the line instead. The line at the top, **Add or find a
todo**, narrows the list to the tasks holding every word typed, and Return adds what is typed as a task on today's journal. A task set Done or Canceled shows its circle ticked, waits a
moment, then leaves the list, the lines under it closing up; Undo rolls it back.

Under that line, from five tasks with a day among those listed, stands a strip of time: a hairline from the first task's month to
today (or to the last task's day), a dot for each listed task that has a day, a late one in red, today a short upright line, and
under it one row of words: the months, the first with its year, and today. Where the months' names would run into each other
only every second, third or more is named (a later year's first one with its year); each month keeps its tick. The dot under
the pointer is named at once: its day, then its words, cut where the line ends. A press on a dot goes to its task. At the end
of the line on top, two quiet words: **All open** lists every status in Logseq's order, the open ones ticked unless left out and,
apart under them, the finished ones (Done, Canceled and those named in Calm look), off until ticked: a finished task listed so is
faint (the last one listed cannot be left out; **All open** at its foot brings back the usual list). Tasks stand 10 apart. And **By day** groups the tasks by day, page, parent (the node a task is written under), tag, priority
or status, or by project (below), and sorts each group by day or by name. All of it is kept for the next time, on this Mac. A second level of
grouping is not built.

**Projects** (the owner, 16 December 2026). A project is any page or bullet tagged **Project** (or a tag under it), any page or bullet
ticked **Is project**, and any page or bullet of a tag ticked Is project (or of a tag under that one): so a tag that stands elsewhere
in your tree, such as Product Return, makes its pages projects without a second parent. **Is project: tick or untick this page**,
in the command palette, ticks the page on screen (a tag's page too) or the bullet selected, making the checkbox the first time;
being a property of your notes, it holds without the plugin. A task belongs to
one in any of three ways, and never has to be moved: it names it under the property **Task of**, it sits anywhere under it (on the
project's page, or under a bullet tagged Project), or its words link it. Where several say different projects, Task of wins, then
the nearest one it sits under, then a link. **By project** in the grouping's menu lists each project with its tasks, those of none
last under **No project**. In every other grouping a task's small grey line says its project instead of the page it sits on,
except where its own words link it already. **Project…** in a task's right-click lists your projects, the most used first, and
puts the task under Task of; the property is made the first time it is wanted, and takes any node. Typed in
the line at the top, "for" and a project's name, or the first whole words of it, puts the new task in that project as a day said
becomes its Deadline ("Fill the cracks for kitchen" goes into Kitchen repaint); the project is said at the line's right before
Return, after it the day. Two projects that begin so name none.

**Now** (the owner, 16 December 2026). The tasks you pick to work on, from any project and whatever their status, stand in one group,
**Now**, first in every grouping, each saying its project; they are not listed again under their own group. With the pointer on a
task the word **Now** comes at its line's right end, past its day, in grey; a press puts the task in Now, and in Now it is blue and a
press takes it out. Room for it is kept on every line, so nothing moves when it comes. The key **n** does the same for the task under
the pointer in a Todo, the line that has the keys, or the tasks selected on a page; **Add to Now** and **Take out of Now** are in a
task's right-click too. A task in Now holds the checkbox property **Now**, ticked, made the first time and kept out of sight on the
bullet, so the pick is in your notes on every device. Finishing a task (Done, Canceled, or a status named in Calm look) unticks it.
**Now only**, at the foot of the first word's menu, lists Now alone; the word then reads **Now**.

The same list stands on a page of its own, at a reading width, beginning where every page begins: **Todo** in the command palette,
or g then d outside a bullet.

A day said in the words of a new task becomes its Deadline and leaves the words: today, tomorrow, a weekday ("friday", "by
friday", "next friday"), "next week" (its Monday), "nov 20", "20 november" (this year, or the next when that day has passed),
and with its year, "20 november 2027". It is said at the line's right before Return ("Nov 27"). A short weekday ("fri",
"sun") counts only after by, on, due or next; a word that only begins like a month ("Decadron 4 mg") is no day, and a number
that would put the day in a year gone by is not its year: both stay in the words.

A task carries its bullet and its status circle before its words, and one day, its own. Under its words stands the page it sits on
when that page is not a journal day; a press goes there. Under a page's or a
parent's heading the row does not say it again.

A task's right-click has **Priority…** (Urgent, High, Medium, Low, and Remove priority when it has one) and **Deadline…**
(Today, Tomorrow, Next week, and Remove deadline when it has one), each with the Undo arrow at the task's line.

### Certain values (`write/sure.js`)

**Off until you switch it on** (Preferences, Certain values): it writes to your graph without asking. When you leave a bullet
you wrote in, what its words already say for certain is written into its empty properties:

- a node you linked, under the one property of the bullet's tags that takes that kind of node;
- the page the bullet is on, under the one property that takes the page's kind, when no link fits it;
- the journal day it is written on, under a date property, when every earlier node of that tag was dated the day it was written
  (three at least).

Nothing is written where two things could be meant, into a property that already holds a value, or on a bullet you did not
change. Each value is one step of Logseq's own Undo, and is written once: a value you take away (by Undo or by hand) is not
written again. Each write is kept on this Mac (`lk.sure-written`, the 2000 newest) and said in the console.

A web address held by a plain-text property reads very short in the property's row: the site's name, `/…` when the address
goes further, underlined like other links. No web address in a property has the arrow after it. Cmd-click opens it; the full address shows under the pointer,
and a plain click stays Logseq's. Nothing in the graph is changed.

With its own switch on (**Link web addresses**, off by default), a web address typed without http:// in front is
made a link when you leave its bullet: `vanguard.com` is written as
`[vanguard.com](https://vanguard.com)`, so it reads as typed, with the arrow after it, and one step of Undo takes it back.
An address starts with www. or ends in a common ending (.com, .org, .gov …); .in, .me, .app and the like need www. before
or a / after. Mail addresses, file names, code, page names and a property's value are left as typed. Only bullets you write
in are touched, and never one you are writing in at that moment: gone back into at once, a bullet gets its link when you
next leave it.

### Auto-fill (`write/formalise.js`, read in `ground/read.js`)

**What a tagged bullet's empty properties may hold is offered** (`core/around.js`, asked in `write/formalise.js` `decide`, read by
`ground/read.js` `around`; since 0.99.0; the owner, 16 December 2026: "Yes, build it"). Pages, numbers and dates only: text
properties were right for 2 in 49 on the owner's notes. A value comes from the bullet's words (a day, an amount, a name one letter
off at most; a name inside a longer name the words say does not count), a page it links of a kind the property takes, the bullet
beside it, the journal day, the bullet it is under, or a page that one links. Each place is trusted by how often it was right on
the person's own filled bullets, for that tag and property, learned in the background as the tags are; a value left with its ×
counts against its place. A guess less than 1 in 3 sure is not offered, and one page, amount or day in the words goes to one
property only. Nothing is written until it is pressed, or accepted with Option-Return while writing. The tooltip says where a
value came from; one filled by hand meanwhile goes. Its switch: **Suggest pages, numbers and dates**, on. On the owner's notes
such a first guess was right for 71 of 142 values (Three ideas for filling, below).

**The old filling of a bullet's properties from its words was taken out in 0.89.0** (the owner, 16 December 2026, of the filling: "It is
not that very good at filling in the properties. create proposals that don't use LLM", then "get rid of the current system of
filling properties first"). Gone with it: the sentence reader and its grammar library (`core/reader.js`, `core/read-*.js`,
`vendor/compromise.js`, the verb dictionary), the rules of `core/extract.js` (an amount, a day, yes or no, a set choice, a
labelled number, a mail address, a name with a slip), reading by meaning (`core/meaning.js`), "last time", where a value went
before, the notes around a bullet (`core/context.js`), the grammar frames (`core/frames.js`) and the scorer learned from presses
(`core/score.js`); the switches **Fill as I leave a bullet** and **Fill from the menu** and the command **Auto-fill this bullet’s
properties** left Preferences and the palette with it (what they were set to is kept). `core/extract.js` keeps only the amount,
day and slip readers Search and Ontology use. What writes, offers and takes back a value stays in `write/formalise.js`
(`decide`): the new ways, none of them a language model, were to be compared each on its own
first ("Compare all seprately first to see, then, if needed, we can combine them to complement each other"). Certain values
(`write/sure.js`) is a feature of its own and stays.

**The tag of a bullet with none** (`core/tagweights.js`, asked in `write/formalise.js` `guess`, its bullets read by `ground/read.js`
`tagLessons`; the owner, 16 December 2026: "yes build it"): learned from the person's own tagged bullets, *Learned weights* of the
comparison of ways (the README's "Tag ways test"): each word and each piece of three to five letters of a word gets a weight for
each tag, learned by going through the newest 3,000 tagged bullets fifteen times (softmax regression), each bullet's words as they
read, a link by its name, its own tags taken out. A tag with fewer than five bullets is not learned. How sure it must be is
learned from the same bullets: each fifth told by weights learned on the other four, the line is the least sureness at which 9 in
10 of what was at least that sure were right. Learned in the background, giving Logseq the screen every 12 ms (in the cloud test,
3,000 bullets under 52 tags took about 9 s, the longest piece 33 ms; the owner's 138 a fraction of a second): 8 s after Auto-fill
starts, then when asked once ten minutes have passed, and only where which bullets hold which tags changed; let go of when
another graph is opened. Offered (never put on unasked) only where it reaches the line; nothing else tells a tag (the owner, 16
December 2026: "I don't like the old ways tag system"). The rules that told it before, through 0.86.0 (`core/extract.js` `kind`:
the tag's name in the words, the nodes it links and the amount it names fitting the tag's properties, words that keep coming with
the tag), are gone, and so are suggestions they had left waiting. Before anything is learned, or for a tag with fewer than five
bullets, no tag is offered. On the owner's notes the learned weights reached the line for 59 bullets in 100, 6 of them wrong.
The suggestion says the words that pointed to the tag most ("your earlier Call notes say “called”, “dentist” too"). It has
a switch of its own in Preferences, **Suggest a tag** (the owner, 16 December 2026: "yes give tags their own switch"). Off,
nothing is learned, and a tag already waiting under a bullet is not shown. A tag pressed is put on; what its
properties may hold is then offered.

**As a bullet is left, or written in:** the tag, or the values, wait after the bullet's words as a temporary suggestion, dashed, or stands under
the words a second after the typing stops (Option-Return accepts it there). A press puts it on, its × leaves it for good.
Suggestions are kept on this Mac, not in the graph, for 30 days. The keys reach a suggestion too, and Tab stays Logseq's: where
no bullet is selected, Tab and Shift-Tab come to it in the window's order; Enter or Space takes it, Delete leaves it, Left and
Right go along the bullet's suggestions, Escape goes back to the bullet, selected.

### Single $ (`beside/dollar.js`, written in `ground/touch.js`)

Logseq types $$ for a $ (it has no setting for it), so an amount such as $97.10 opened maths to the line's end. A $ typed in
a bullet now stays one $; with words selected, Logseq's own wrapping stays. Switch the part off to have Logseq's $$ back.

### Tag outline on # (`write/where.js`)

Typing `#` while writing shows your tags as their outline, each under the tags it sits under, in place of Logseq's flat list.
Words typed narrow it to the tags Logseq's list finds, the typed letters heavier, those they sit under shown in a quieter ink; Logseq's other lines
(Task, Card, New tag and the rest) follow. Up and Down walk, Enter or Tab or a press takes, Escape lets go.

### New-tag placement (`write/place.js`)

A tag made while you write (Logseq's "New tag …") stands at the top. A list of your tags opens next to your line, as an outline:
Down or Up lights a tag and Enter puts the new tag under it. A letter typed while it stands narrows it, as words after `#` do (no `#`
needed; the letters do not go into the bullet), Backspace takes one back, and the list stands as tall as the window allows; a space
or a mark typed first, or Escape, leaves it at the top and writes on. The other keys never leave your bullet. Logseq's own Undo takes the placing back. A tag made anywhere else is not asked about.

### New-page tag (`write/place.js`)

A page made while you write (Logseq's "New page …" in its list on `[[`) is of no kind. The same list opens at your line, headed
by the page's name and, under it, "New page. Pick its tag with ↑ ↓ and ↩, or type to search. Esc skips.": Down or Up lights a tag and Enter gives the page that tag; Escape, or writing on, leaves the
page untagged. Linking a node that exists stays Logseq's own list on `[[`, which already says each page's tag.

### A new tag from Ontology, and tags from a line's menu

Ontology has a line at its top, "New tag": Enter makes a tag of your own at the top of the outline and the list moves to it; a
name that exists is shown instead of made twice (its row is brought into view and selected; nothing is written, so no Undo
arrow stands). A closed line's right-click menu has "Tags…": your tags as an outline, the
node's own ticked; a press puts a tag on the node or takes it off.

A press on a node's cell under **Tags** in one of Logseq's tables (or Enter on the cell) opens the same outline in place of
Logseq's flat list, with a line to type in; words no tag has make a new tag. A press on a tag in the cell still goes to it.

Every list of tags as an outline folds, as Logseq's outline does: an arrow before a tag with tags under it (under the pointer,
and always once folded, its bullet ringed), Right and Left on its line, Cmd-Up and Cmd-Down. What you fold stays folded in
these lists and in Search's list of all kinds, on this Mac. Typing looks through folded tags too. While a bullet is being
written (the question for a new tag or page) only the arrow folds: the keys stay the bullet's. Ontology's outline folds with them: a tag folded there is folded in these lists, and the other way round. The same line that adds a task in Todo adds the tag here.

### An empty property (`node/empty.js`)

A bullet's empty properties stay out of its line of properties and out of the rows under it, and a node opened in a row shows none. How many there are
is said at the right end of the bullet's own line, after its tags: a faint number, there without the pointer, so a long
outline is read at a glance down its right edge (the owner, 4 December 2026: "with a large outline of bullets I would have
no idea unless i went and hovered over each thing", and their drawing of a number to the right of the tags). Every bullet
keeps the same narrow place for it (14 points; 21 where ten or more are empty), so the tags stand in one line whether a
bullet has a number or not, and the number stands as near its tags as one tag stands to the next; a bullet
with nothing empty shows nothing there. The number counts what the bullet's tags give it and it holds nothing in, those
Logseq hides while empty too, and is the same number under the pointer, only stronger, and the same whatever Logseq draws of
the bullet just then (its hidden properties shown, or every property with `p a`): each empty property once, by its name. A property seldom filled on the bullet's tags is not counted either (since 0.51.0: filled in fewer than 1 in 10 of at least 10 of the tag's notes, the tags under it counted in; `core/tags.js` `seldom`), so the number can reach nothing; the list names those apart under **Seldom filled**. A property hidden in Logseq is never counted, shown or not; while Logseq shows the hidden ones, the list names it apart under **Hidden**. A task's own Priority, Scheduled and
Deadline are not in it (every task would say 2 for ever): they come in the list, under their own heading **Task**, and a task
with nothing else empty has no number. A press lists the empty
ones under "Empty here"; the one chosen appears in its place with Logseq's own list, calendar or box open. Left empty, it
goes again. The list also holds, after those, the properties its tags give it that Logseq hides while empty (a property set
to **Hide empty value**, which Logseq draws no row for): the one chosen asks for its value as Set property does, and once
written Logseq shows it, with the Undo arrow after the words. While keys are typed the number and the tags keep their place.
In Preferences, under Calm look, **How many of a bullet's properties are empty** switches the number at rest off: each is
then there only under the pointer, in the same place.
Until 0.40.4 a mark stood after the words instead ("P 3"), there only under the pointer. A page's own properties already
show their empty ones as faint names, so they have no number.

### An opened node, and digging

A node opened in place is Logseq's own editor for it, laid out one way whatever the node is. A tagged bullet's properties,
which Logseq draws as capsules in one clipped strip, and a page's, which it draws as rows, are one kind of row here: the names
in one column as wide as the longest of them, the values in the next. Every row stays Logseq's: what changes a value
is Logseq's own list, date picker or field, and Cmd-Z takes a change back. Under the pointer one mark stands after a value,
taking no room: a small arrow down after a node or a choice from a set list, a + where a property holds several, a calendar
after a day. A press on the mark opens Logseq's list or calendar (several values go on to a second line, never past the edge). A press on a node's name or on a day goes there (Shift: the
right sidebar), under a bullet as on a page; a press on a number or on words writes in place. The same marks stand after the
properties on Logseq's own pages. A property with no value is not listed (where Logseq is asked to show it, a faint dash stands in its value's place). A property is
said once: where Logseq is set to show all of a node's properties (P then A), one that already stands under its words, at its
line's start or end or as its status circle is not listed a second time. What points at the node stands under its rows, under
the word Relations and a thin line.

A value that is a node has a small arrow before it. A press on the arrow digs: that node opens under its value (its name is not
said again), starting a step in from where
the value's words start, with a guide line down from the arrow. It reads the same way (its rows, its Relations) and its own
values are dug into in turn. A second press on the arrow closes it. A press on the value's name goes to
that page, with Shift in the sidebar; with Cmd, Ctrl or Option it stays Logseq's.

| Do | Result |
|---|---|
| Click the arrow before a value | The node opens under its value; a second click closes it |
| Escape, once nothing is being written | Back one node: the deepest dug node first, then the opened row |
| Click the value's name | Goes to that node, as in Logseq |
| Click the mark after a value | Logseq's list or calendar to change it |

A page opened from a row keeps Logseq's faint dot for a first bullet; a dug page has none, so no level ends in an empty line.

In an opened node a property's name is a size under the words; a value that is a node says its name alone, with no tag after
it; the node's own title says no tag that the head of its list already says; and the node opened from a row lies on a soft grey band with a line
down its left side.

### A list's head, and + on it

In Relations the head of a property's list is two lines. The first is the fold arrow, the property's mark and name. The second
says how many nodes the list holds ("All 53") and of which kinds, each named by its tag with its count ("Bill payment 27"), and, at its right end,
from when to when. Only the arrow folds the list, and a folded list keeps only the first line. A list of one node has nothing
to count: its head is the first line alone.

A + stands on the head. A press opens a line to type in at the list's end, laid out as a row is: the + where a row has its
bullet, then the new node's name, then the tag it will get (the kind most of the list's nodes are; a press on it lists the
others, and "no tag"). Under the name stands what the node will hold: the list's property with this page. Enter makes the
node. Where most of the list's nodes are pages, a page is made at once; otherwise the line first asks where the node goes:
today's journal, this page, or a page found by what is typed there, the place chosen last lit. Cmd-Enter also opens what was
made in the sidebar. What was made gets the Undo arrow, and the line stays open, empty, for the next one. Escape steps back,
then lets the line go; a press elsewhere lets an empty line go. In a grouped list each group's line has its own + under the
pointer: the node gets the group's tag, or the group's value under the property the list is grouped by, and goes to today's
journal without a question.

### Ontology: counts, moving a tag, the lines between tags

A tag with tags under it folds as a bullet does: a press on its arrow, or Cmd-Up and Cmd-Down on its row, hides and shows
the tags under it, its bullet carrying Logseq's ring while folded; what is folded is kept on this Mac, with the folds of every other list of tags, and a line to a tag folded
away stops at the nearest tag that shows. Each tag is a row as before the rebuild: its name at the small size, no tag in bold, the rows close, and a hairline from each
tag's bullet down along the tags under it, as Logseq's own outline has. Each tag says in a column at its area's right edge how
many nodes stand under it, its own and those of the tags below it. With the keys on a tag, Tab
puts it under the tag above it at its level and Shift-Tab takes it out one level, as in any outline (on the page, where every
top tag heads an area of its own, a top tag goes under the top tag before it, as in the sidebar); its right-click menu has
Move values…, Add child tag… (type a name, Enter: a new tag made under it, shown at once, its parent unfolded; a name that is a tag already shows that tag instead; the Undo arrow takes back both writes), Move under… (the same list as the row of actions) and Move to the top. A move is written at once, and only what changes
is written: one step of Logseq's Undo to or from the top, two from under one tag to under another, none (and no Undo arrow)
where the tag already stands there; the arrow takes back as many as were made. The selected tag shows its lines to the tags it is joined with (and those of the tags under it): a tag is
joined to another when its nodes hold, under one of your properties, nodes of the other. The lines are drawn as the released
Ontology drew them: one hairline a pair, in the quiet grey, from the edge of an area at one row to the edge at the other,
turning on a corner of 6; a bracket just outside the area inside one area, one soft curve across the gap between neighbours,
and over the band above the areas when they are further apart.

### Ontology as a page of its own (`tend/ontology.js`)

Ontology opens as a page (Logseq's ··· menu, the command palette, g then o). It is always wide, as is a page that shows one of Logseq's tables (since 0.101.0): as wide as Logseq's wide mode (t w) makes a page, whether that mode is on or off, while every other page keeps the width Logseq gives it (the owner, 5 December 2026). The room left over beside the areas and a tag's properties is shared evenly: the gap between two areas, where a tag's lines run, is the gap before the properties (44 at least, 240 at most). Under its title stand four tabs (three as before the rebuild, and To tidy since 0.51.0), each an icon and a word, the one
in force in the ink with a line under it: **Tags**, **Properties** and **History**. Tags shows every top tag as an area with the
tags under it as an outline, as many areas side by side as fit. The lines of the selected tag run between the edges of the
areas, in the gaps and over the band above the areas, never over a name or a tick box. Properties shows your properties as the table they
were before the rebuild (below). History lists what was changed from Ontology (a move, a merge, a rename, a deletion, a move of values),
newest first, in columns (the hour, what happened with a small picture before its word, the thing it happened to with the mark of its
kind, where or into what, and the way back at the line's end), the day said once over its lines, kept on this computer for 30 days; "Nothing has been changed yet." when there is
nothing. The newest line carries the Undo arrow at its end while that change is still the last change to the graph; the
arrow goes at the next change, as every arrow does. Every other line has an Undo of its own where its change still stands whole:
a move, a rename, a property put on a tag or taken off, the tags a property's values must have; a press writes back what was, and
the line goes. Where something it touched was changed again since, the line says "changed again since" in place of its Undo; a
merge and a property deleted say "taken back only while it is the last change", a tag deleted with what it held "what it held
cannot be brought back", and a move of values "taken back from Move values' own line". A change taken back whole with its arrow (after
its row, on this line or at the bottom right) loses its line: History says what was changed and still stands. Under the tabs stand one line to type in (**New tag** on Tags; on Properties the same line reads **Find a property**
and narrows the table to the properties whose name holds what is typed, Escape emptying it) and, on Tags, **Hide properties**
(since 0.69.0). **Move values…** is in Properties' row of actions once a property is ticked, and in a property's right-click
menu, only while the part Move values is switched on. The command **Ontology in the sidebar** opens the same outline as a
section of the right sidebar, for use beside a page you are reading (the press **In the sidebar** went in 0.69.1).
Everything the outline does, it does in both places, the tabs, the tick boxes and the row of actions included; each place keeps
its own tab and its own ticks.

**The table of properties.** One row a property, under four columns: **Property** (its name in the property's face, a link to
its page), **On tags** (the tags that give it, the one with the most nodes first, three at most and then "and 2 more", or "No
tag"), **Holds** (what it takes: the tags its node values must have, "any node", or "words", "a date", "a number", "a choice",
"yes or no", "a link") and **Filled** ("2 of 6": how many of the nodes of those tags, and of the tags under them, hold a value,
of how many; for a property no tag gives, how many nodes hold it). A press on a column's name sorts the rows by it, an arrow
after the name saying which way; a second press turns the order round. It opens sorted by Filled, the least filled first, and
each place keeps its own order while Logseq runs. The ▾ after the tags in On tags opens your tags as an outline with a find
line, a tick at each tag that gives the property: a press puts the property on that tag or takes it off. The ▾ in Holds (only
where it holds nodes) opens "Any node" and your tags, a tick at each one its values must have: a press adds the tag or takes it
out, "Any node" takes them all out. Each is written at once, said in History, and Logseq's own Undo takes it back, the faded
arrow standing after the property's name. A press on a tag's name goes to its page, Shift in the sidebar; the keys: Up and Down
walk the rows (Up from the first goes to the column names), Enter goes to the property's page, Space ticks, Escape lets the
ticks go, and on a column's name Enter or Space sorts. A row's right-click menu has Open, Open in sidebar, Move values… and
Delete…. In the sidebar the columns narrow, a long name cut with "…", and the table scrolls sideways inside its own box where
there is no room for them.

**Property groups**, as before the rebuild (0.5.17): named groups that put the table's rows in an order of your own. They
are kept on this computer for each graph and never written to the graph, and no property changes by being put in one. Groups made in 0.5.17 are carried over once, for the graph they were made in, where none are kept for it yet. With no
group made the table reads as above. **New group**, the line at the table's foot, makes one with the name typed (Enter; a
name that is there already is that group, not a second one). Each group is a line across the table: Logseq's fold arrow, its
name in the small bold, and after the name how many properties it holds (none said while it holds none); its properties stand
one step in under it, sorted as the table is sorted, and a group may stand inside another, its arrow under that group's
name. The properties in no group follow the groups, as they always stood. The arrow folds a group, as do Space and Cmd-Up
and Cmd-Down on its line, and its properties roll up and out; a group stays folded on this computer. A press on a group's
name, or Enter on its line, turns the name into a field: Enter writes it, Escape or a press elsewhere leaves it. A property
or a group dragged onto a group's line, or onto a row in that group, goes into it; onto a row in no group, out of every
group. The same with the keys and the menus: on a property's row Tab puts it into the group just above it and Shift-Tab
takes it out a level, and its right-click menu has **Move to group…** (the groups, and "No group"); on a group's line Tab
puts the group inside the one before it, Shift-Tab takes it out a level, and its right-click menu has **Rename**, **Move
into…** (the groups, and "The top") and **Take the group away**, which Delete on its line does too: the group goes and what
it held goes up a level. Each of these but folding has the faded Undo arrow, after the property's name or after the group's
name and count, which puts back what was kept; it goes at the next change to the graph, as every arrow does. Finding a
property leaves out the groups that hold none of what is found. History does not list the groups' changes.

**Tick boxes and the row of actions.** Every tag and every property has a tick box before it, in one column at the area's left
edge whatever its depth, hidden at rest (since 0.52.0): the pointer on that column shows the whole column, fading in, and once one is
ticked they all stay; Space ticks the row the keys are on, Escape lets every tick go, and a ticked row is lit. Only once something is
ticked does the row of actions open above the rows (it closes again when nothing is), its presses waiting faintly until they can be
pressed: "2 tags picked", **Merge…** (two or more), **Move up a level** (not at the top), **Move
under…**, **Rename** (one), **Delete** (in red) and a × that lets the ticks go. On
Properties: "Tick properties, then", **Merge…** and **Rename**. Each is written at once and Logseq's own Undo takes it back,
the faded arrow standing after the row it changed (at the bottom right where the row is gone). Where Logseq refuses one write
of several (a merge, several tags moved or deleted), what was written before it keeps its arrow and its line in History, and
the notice says so:
- Move up a level puts each ticked tag under the tag above its own, or at the top; Move under… opens your tags as an outline
  with a find line, the ticked tags and those under them left out, and "The top" at its end.
- Rename turns the row's name into a field, underlined, the name selected: Enter writes it (Logseq refuses a name another tag
  or property has, and says so), Escape or a press elsewhere leaves it.
- Delete asks under the row first, with a red yes and Cancel, and counts what goes: the nodes that hold the tag itself (it is
  taken off them), its child tags (they stay, without it as their parent) and the bullets written on its page (deleted with
  it, for good). Logseq deletes a tag's page for good and its Undo does not bring those back, so the question then says "This
  cannot be undone." and no Undo arrow is offered afterwards; only a tag that took nothing with it gets the arrow. A property
  deleted takes every value held under it with it, leaving no bullet behind, and gets the arrow: its Undo brings back the
  property, its values and its place on the tags that gave it. The
  right-click Delete… on a tag or a property asks the same question as the row of actions, in every place that shows one
  (Ontology's rows, Search, a list of Relations), and a tag or a property deleted from any of them is said in History.
- Merge… opens a box under the row of actions that says the change once: "Merge test into Hospital", the tags as tags, then up
  to four of the nodes as they will read, the tag that goes struck through in red and the kept one in green, then "1 node ·
  links to the tag follow". The tag with the most nodes is kept; "Keep the other name" (with more than two, "Keep another
  name…") keeps another. Merge (or Enter) writes it, Cancel (or Escape) leaves it. Every node of the merged tag gets the kept
  tag, its child tags go under the kept tag, its properties are given by the kept tag, the properties whose values had to be it
  take the kept tag instead, values and links in the words that pointed at it point at the kept tag, the bullets on its page
  move to the kept tag's page, and then it is deleted. Merging properties moves the values of the others into the kept one (the
  one most nodes hold) and has the tags that gave them give it, shown first as Move values shows a move. With three or more, a
  node that holds a value under two of the merged properties gets both; where the kept property takes one value and a node
  would get a second, that node keeps its own under the property it stood under, and so does a value that has bullets written
  under it: the box says how many of each. The merged property stays, empty, as before the rebuild. One Undo takes the whole merge back, however many nodes
  it reached (250 in about ten seconds), the arrow faint while it works: the merged tag comes back under its own parent, and
  every node, value, link and bullet that went over goes back to it.

Nothing opens under a tag or a property: a press on its name goes to its page (Shift: in the sidebar; Enter too), and a
press beside the name, or the arrow keys, selects the row, which shows a tag's lines until another row is selected. Tab and
Shift-Tab move the selected tag (one move at a time: a second key waits for the first to show); the right-click menu is the
same in both places.

### Move values (`tend/move.js`, decided in `core/move.js`)

Three ways in: in Ontology, a tag's or a property's right-click menu has "Move values…", and Ontology has it as a press under
its tabs; in one of Logseq's tables (a tag's page, a property's page), with rows ticked, Logseq's own bar for the
ticked rows ends in **Move values…**, which takes the ticked nodes only, the property most of them hold already chosen as
the one the values come out of. A box opens at the head of the section (under Logseq's bar, for ticked rows): the property
the values come out of, the property they go into (one there is of the same kind, or a new one, made as your own with the first
one's kind and node tags), and a tick, "Remove them from" the first. A tag takes its own nodes and those of the tags below it; a
property takes every node that holds it. Before anything is written the box shows four of the nodes as they will read, what
comes in green and what goes struck through in red, and the yes says how many: "Copy 16 values", or "Move 16 values" with the
tick. A property that takes one value is never given a second, and a value that has bullets written under it stays where it
is: those nodes are left as they are and the box says how many, and why. A date and time is shown as it reads ("Nov 27,
09:00") and moved as the time it is. Afterwards one line says what was done, with one Undo that removes a property the move
made and puts back every node that still holds what the move left; a node changed since is left as it is and named in a
notice, so nothing written after the move is taken back. A second move gets a line of its own over the first. The lines stay,
Logseq closed and opened again, until Done. Where Logseq refuses a write half way through a move, what was written by then
keeps its line, its Undo and its line in History.

### In a narrow place

In the right sidebar a list gives its words the whole width: a line's day stays where its list's menu puts it, at the end or
the beginning of its line, an outline steps in less, and a node opened in place takes the width of the list. A list of
Relations does the same wherever it is narrower than 300: a row's arrow stands in the gutter and its bullet on the edge its
head's words start on. Narrower than 200 (both sidebars open in a small window), a day at a line's end goes under its words,
so the words keep the line. A tag after a line's words stays whole: where it
does not fit it goes to the next line as one piece. A property of a
node opened there, of a page in a narrow sidebar, and of the main page where it is narrower than 300 (both sidebars open in
a small window), has its name on one line and its values under it. Where a list is
narrower than 420 the days of its head have a line of their own under the head's words.

One rule for the gaps, measured: a mark stands in a box 16 wide that ends 4 before its words; from the middle of one line to
the middle of the next it is 26 from a head's name to its kinds, 32 between two lines of its kinds and days, 32 from a head to
what it heads, and 54 from one section to the next. A head's kinds, its + and ⋯ and its days are one run of words that wraps
where it must; the + and ⋯ are held to the last word, so they never stand on a line alone. The line under the kind in force
stands one gap (4) under its word: nearer to its own letters (6.5) than to the letters of the line or the row under it (10
and more), measured on one line and wrapped.

### Ontology (`tend/ontology.js`)

**Ontology in the sidebar** in the command palette opens a section of the right sidebar
with the same four tabs: your tags as an outline, each under the tag it sits under; your properties as a table; To tidy; History.
**To tidy** (since 0.51.0, `core/tags.js` `tidy`) lists what the graph says needs tidying, each kind under a heading that says
what it is: Possible duplicate tags, Possible duplicate properties, Properties worth adding to a tag, Tags that may belong
under another tag, Properties that may belong on another tag, Pages missing the tag their property expects, Text properties
that hold numbers or dates, Unused tags, Tags used only once, Properties rarely filled in ("Parking on Visit: filled in on 1 of
its 11 bullets"), Unused properties, and last Said no to. A line with bullets behind it has, on the page, a press at its right end
after Not this, a panel's mark with how many bullets (since 0.72.1), which opens them in a panel at the right of the list (since 0.72.0; two fifths of the page, 280 at least and 600 at most, one
line's bullets at a time, twenty-five of each list before Show more, shut by its × or the same press again); in the sidebar an arrow
at the line's left unfolds them under it; every line shows its press and **Not this** at rest, nothing waits for the pointer; a press that
changes something (Merge…, Move…, Add…, Tag…, Take off…, Delete…) first opens a box under its line that says what will
change, and the message at the bottom says what was done and that History takes it back. A press on a name opens its page. A tag's properties at the right of the page say "seldom" after
the count of one seldom filled there, its name faint.
It works there as on the page; Logseq's own page
for a tag or a property says what it keeps (the tag it extends, its properties, a property's kind and what it takes).

### Plugin updates (`beside/update.js`, its words in `core/update.js`)

**u p** (two keys one after the other, as Logseq's own **t p** for its plugins page), or **Update plugins** in the command
palette, brings every plugin Logseq runs to its newest:

- A plugin Logseq installed from its marketplace or from a GitHub release, with a newer release on GitHub, is updated by Logseq's own updater (the one
  behind **Check for updates** on its plugins page), one after another. Logseq says each one it updated, as it does there.
- A plugin Logseq loads from a folder is loaded again: Logseq loads such a plugin once, when it starts, so what was put into
  the folder afterwards waits for the next start. This plugin is loaded last.

A notice says at once that it has begun ("Updating plugins…"): Logseq's updater can take up to a minute for a plugin, and the
keys pressed again meanwhile are told the same and start nothing.
Logseq itself says of each marketplace or release plugin that it was updated or is up to date, so the plugin does not say it
again. One line of its own then says only the rest, in that first notice's place: what the folder plugins brought ("Plugins
updated: Calendar 1.2.0 to 1.3.0. Up to date: Tabs 1.0.4"), and which plugin could not be updated and why (GitHub did not
answer, or Logseq could not update it). With nothing of its own to say, the first notice goes by itself.
The keys do nothing while you write in a bullet, and can be changed in Logseq's own keyboard settings. A folder is not fetched
from anywhere: the key loads what the folder holds.

A new release of Nodus comes in only through u p or Logseq's own plugins page, when you choose.

### Export (`beside/export.js`, decided in `core/export.js`, written by `core/markdown.js` and `core/paper.js`)

A page, or some bullets, out of Logseq as a printed page (PDF) or as Markdown. It reads your notes and never changes them.

**The ways in:** in the command palette, **Export: this page…**, **Export: the selected bullets…**,
and, with the choices as they were left and no window, **Export: copy this page as Markdown** and **Export: save this page as
PDF**; **Export as PDF or Markdown…** on a bullet's right-click menu (that bullet with everything under it) and on a page's menu. With
bullets picked, "this page" means the bullets picked.

**The export window** lies over Logseq. Its bar has the column's icon, **PDF** and **Markdown** as two tabs, and at the right
the button that does the export (**Save PDF…**, or **Copy Markdown** beside **Save as file…**), then ×. Under it is the
preview: for PDF the sheets as they will print, with the margins, footer and page numbers chosen, broken where the print
breaks (a bullet with more under it than a sheet holds, or a paragraph longer than a sheet, goes on over the next sheets, the
items under it one by one, its words line by line; so does a table's row, cell by cell, and a picture higher than a sheet,
cut straight through as the print cuts it; what begins a sheet stands at its top edge; a paragraph that fits a sheet is kept
whole, one taller than a sheet starts where it stands, so no sheet is left mostly blank before it; a heading never ends a
sheet, and a paragraph's first or last line never stands alone at a sheet's foot or top); for Markdown the text. Over the preview, at the right, how large it is drawn. **Press into the words of the preview
to change them for this export**; your notes do not change. The changed words stay through a change of paper, margins, text
size or footer, and while you look at the other tab; when something changes what is written (a property, the tags, a title
line, the links) the preview is drawn again from the page and a notice says the changed words went. Cmd-Enter presses the
button; Escape closes an open list, then the window.

**The column**, put away until asked for, holds the choices: **Page** (paragraphs or bullets, paper A4 or Letter, margins, text size, page numbers, a
footer) or **Markdown** (page links as words, as `[[wikilinks]]` or as links to `.md` files; the page's properties as front
matter), **Title** (today's date, a line above, a subtitle, "Prepared by"; the two lines are kept for each page), and **Show**
(tags, task marks, and the page's properties and the nodes' own, each ticked or left out, with all and none). A yes or no (page numbers, front matter, today's date, tags, task marks) is the plugin's tick box before its words. A row that holds
one of several opens the plugin's menu; Up and Down walk the rows. Every choice is remembered; a property left out stays left
out on later exports. A property set to "Hide by default" in Logseq starts unticked; ticked on purpose, it stays ticked.

**What is written:** the title, the page's properties and tags, then its words: headings, bold, italics, code, highlights,
links, tags, tasks (Logseq's four states as a circle, `- [ ]` in Markdown) with their deadline, scheduled day and priority,
code blocks, quotations, mathematics, pictures, files, PDF highlights as quotations, embedded nodes in place, references as the
words they point at, and a query with the rows it showed (a table where its table is on screen). On a tag's page the nodes
carrying the tag follow. A property's words kept as a bullet of their own, and templates, are left out. Markdown keeps the
page's shape: a short line with lines under it reads as a heading, and bullets begin one level further in.

There is one paper template, the old **Paper**: black on white with greys and hairlines, a serif, a centred title, the page's
properties on one line (each name in the mono, a tag in a sans), wide margins unless another is chosen. It writes the page as running text: only a bullet started with
`#`, `##` or `###` is a heading; every other line is a paragraph, and the lines under it become its further sentences (a full
stop added where one is missing); numbered lines, tasks, pictures, code, quotations and tables stand by themselves. A citation
in the words, `([[Page]], p. 3)`, `([title](address))` or `(*words*, p. 2)`, becomes a raised number with its note at the end
under **Notes**. **Layout** in the column turns it into **Bullets** instead of **Paragraphs**: every line a bullet, nested as
in Logseq, a heading bold, citations as written. Markdown keeps the words and bullets as they are. **Save PDF…** opens
the Mac's print window (choose *Save as PDF* there; the page's name is the file's name), and the export window comes back
afterwards. **Save as file…** asks for a folder, names the file after the page, leaves a file of that name alone ("Notes
2.md") and shows it in the Finder. In Markdown, pictures and files are named by their path in the graph's `assets` folder and
are not copied.

### Import from a graph (`page/imports.js`, decided in `core/imports.js`, read by `core/edn.js`, written by `ground/imports.js`, Logseq's calls in `ground/touch.js`)

A page, or every page of a graph, brought from one graph into another, with a look at what it would do first (the owner, 3
December 2026: "safely import EDN from one graph to another graph … very clear if there are issues and how to deal with the
issues"; then "the commands are confusing and why can't I import the pages of a whole graph here into another").

Three commands, each named for what it does:

- **Copy this page to another graph** (Logseq's command list; **Copy to another graph…** in a page's menu), in the graph the
  page is in.
- **Copy this whole graph to another graph** (the command list; a press on the import page too): every page of the open graph,
  with its tags and properties and their times, as Logseq writes a graph for people. Not copied: what is in that graph's
  Recycle, and what belongs to the graph itself (its files, its settings, its history of values).
- **Import from a graph**: a page of the plugin's own, with what is ready to import, a place to paste an export (what
  Logseq's "Export page EDN data" or "Export block EDN data" copied), and what was imported before.

A copy is kept in the plugin's own storage on this computer (`~/.logseq/storages/nodus`), never anywhere else, for 30
days; a page's export is put on the clipboard as well. After a copy, the page says "Now open the graph to import it into" and
names your other graphs, each a press: the graph opens, and the preview of the copy stands there.
- **Preview** changes nothing. It says what **will be added** (green: pages with their bullets, pages that are only linked,
  new tags and properties), what is **already here, not changed**, where there is **your choice**, and what is **left out**.
  **Import** then writes all of it or nothing (Logseq's own import), and the line after says what was added, with **Undo**.
- The page is written in the plainest words and says one thing to do at a time (the owner, 3 December 2026, of its first
  version: "I have no idea what any of what the page means").

What is never done, whatever the export holds (each tried against Logseq 2.0.2's own "Import EDN data", which does the
opposite):

- nothing that stands in the graph is changed: a page keeps its name, tags and properties, a tag its parents and properties,
  a property its kind and choices, a bullet its words and its place;
- a whole graph in the form Logseq writes for itself (its "Export graph as EDN", a list of raw facts) is refused: Logseq's
  own import puts it in the place of the open graph, all of it. A whole graph copied with the command above is planned page
  by page like any other, by the same rules; many pages already here are asked about once, for all of them;
- where Logseq refuses an import for something on a page coming in, that page is named and **Leave that page out** imports
  the rest (values that pointed at it are left out with it, and said);
- a tag or a property of the same name is used as it stands, under its own id, and no second one is made; a link to a page
  that stands here points at that page; a name differing only in capitals is the page that stands;
- a page that stands gets only the bullets that are not on it yet, after its last one, so bringing the same page in twice
  changes nothing the second time; you may instead bring it in beside it under another name, or leave it out;
- a bullet whose id is taken here comes in as a copy; what stands under that id is not touched;
- a property of the same name holding another kind of value (a tick box there, words here) is brought in as a property of its
  own, "Name (imported)", or its values are left out: your say. **Move values** puts them together afterwards;
- a value pointing at something in neither graph is left out and named (Logseq refuses the whole import over one);
- the files of pictures and other assets: a page copied with the plugin's command remembers where they lie, and **Copy the
  files** after the import copies each into this graph's `assets` folder under the id its bullet has here, never over a file
  that is there. A pasted export holds only their names, and says so.

**"The Imported EDN has 1 validation error(s)".** Before it writes, Logseq checks the whole graph as it would stand after,
not only what comes in. One thing anywhere in the graph that it calls invalid has every import refused with those words,
which blame the export. So Preview first tries an import of nothing: where Logseq refuses even that, the page says so, alone,
before anything about the import (Logseq's desktop app writes what it found into the graph's own log,
`db-worker-node-<date>.log` in the graph's folder, which is read).

- **The mark Logseq leaves on pasted text, and Repair.** Text pasted into a bullet that begins with a paragraph and goes on
  with a list or a heading (an answer copied from a chat, a web page) leaves its first bullet with a hidden mark of the older
  file graphs (`pre-block?`), which Logseq 2.0.2 then calls invalid (tried 3 December 2026; the owner's graph held six). It
  shows nowhere and does nothing. Where that is all that is wrong, the page says "One repair is needed" and has one press,
  **Repair**: it saves a backup of the graph (Logseq's own, in the graph's `backup` folder), then runs Logseq's own repair
  (the one behind "(Dev) Validate current graph"), the only thing that can take the mark off; no call of the plugin API does.
  That repair does more wherever it finds more to do (it deletes values that are not among a property's choices, and whatever
  else it cannot mend), so the plugin looks first that it has nothing else to do in the graph, and runs nothing where it
  has, or where no backup could be made. Afterwards it checks that the bullets read as they did. Tried on a graph with
  nothing else wrong: the marks went and no other fact of the graph changed. Logseq's Undo does not take it back; the backup
  is the way back. The mark comes again with the next such paste, and Repair takes it off again.
- **Anything else Logseq calls invalid** is named, each with **Open** to go to it and, where what is wrong is a value the
  thing may not have, **Remove**, which takes that value off (Logseq's Undo puts it back). **Check again** then tries anew.
  For the rest the page says how to run Logseq's own repair by hand, and that it deletes what it cannot fix.

Where an import is refused for what comes in, the things Logseq named are said the same way, and nothing was written.

**Undo.** Right after an import, Undo is Logseq's own, which takes all of it out again in one step (tags and properties it
made too). Once anything else has changed, the list **Brought into this graph** still has an Undo for it, which asks first:
the pages it made go to Logseq's Recycle, the bullets it added that still read the same are deleted (one changed since is
left), and the tags and properties it made stay and are named.

Not done: a chosen few pages in one copy (one page, or all of them; a pasted export may hold several); the tags and properties of a
page that already stands are not added to it; where Logseq's log cannot be read (not the desktop app), the invalid things are
counted but not named.


### Tag ways test, run once (in 0.83.0 only; the ways and their counts in `tools/tagways.js`)

One command in the command palette of 0.83.0, **Tags: Compare the ways of telling a bullet’s tag on my notes and copy the
counts**, taken out again in 0.84.0 once the owner had pasted its counts; Learned weights, the best on their notes, has
told Auto-fill's tags since 0.85.0 (`core/tagweights.js`, which the comparison now measures in its place). It answered which way of telling a bullet's tag works best on the owner's own notes (the owner, 16 December 2026: "create a set of
different approaches and statistical methods to associate meaning with tags, then test them over a large sample size, then we
will compare results"; "the notes should be a mix of short, medium, long"). Released to be run once and taken out again ("yes
release it once"), as the Auto-fill test was taken out the same day. The ways, the bench and their checks stay among the
tools (`tools/tagways.js`, `tools/tagways-bench.js`, `test/tagways.test.js`), out of the plugin.

- **What it took:** the newest 3,000 bullets that carried a tag of the owner's: their words with their own
  tags taken out, the pages they link and those pages' tags, their page, the tags of the bullet they stand under, and the day and
  hour they were made. Never a page. Tags with fewer than five such bullets are left out with their bullets. A bullet with
  several tags is learned under the most specific one most bullets have, and any of its tags counts as right.
- **The ways** (`tools/tagways.js`, pure): *Word counts* (how often each word comes with each tag), *Rare words count more* (the
  ten most alike notes, as the look-alike engine finds them), *Word pieces* (bits of three to five letters), *Shares the most
  text* (which tag's notes predict the note's letters best, which is to say compress it best), *Telling words* (only words
  that nearly always come with one tag), *Words that go together* (the most alike notes after grouping words that come
  together), *Links and place* (the pages linked, the page, the bullet above), *Shape* (length, numbers, dates, money,
  questions, links), *Learned weights* (a weight for each word and piece, learned), *Today's way* (`core/extract.js` `kind`,
  as Auto-fill told a tag then; taken out with it in 0.87.0), *Commonest tag* (the floor), and *All together*, which learns on a part of the learning bullets
  how far to trust each of the others.
- **How it counts:** each way learns from four fifths of the bullets and names a tag for the fifth it has not seen, five times
  round. For each way: right first, right among its first two, and, at the score above which 9 in 10 were right (drawn on one
  half, counted on the other), how many it was sure enough of and how many of those were wrong; also how often its first was a
  tag just above or below the right one. Short (8 words or fewer), medium (9 to 40) and long bullets are counted apart.
- **What it gave:** a Markdown report of counts and the ways' names, copied to paste to a language model (saved to a file where
  the clipboard cannot be reached). No words, tag names or page names. Nothing is written or kept. It works in pieces, giving
  Logseq the screen between them, so the window stays usable (in the test Logseq the longest pause between two frames was 50 ms).
- **On public notes** (`tools/tagways-bench.js`, 16 December 2026): 7,200 forum comments (24 forums as tags, a third of each
  length), 8,350 short requests to an assistant (150 kinds), and 8,144 emails of seven people (their folders as tags, the people
  on an email as links). Right first, out of 100: All together 47, 93 and 74; Learned weights 37, 93, 62; Word counts 42, 87,
  59; Today's way 5, 33, 39 (it names no tag for 90, 57 and 46 in 100). All together, forum comments by length: 25 short, 50
  medium, 67 long.
- **On the owner's notes** (0.83.0, 16 December 2026, in about a second): 138 tagged bullets, of which 117 under 10 tags of five
  bullets or more were tested (67 short, 49 medium, 1 long; 49 link a page, 15 stand under a tagged bullet, none has two tags).
  Right first, out of 100: Learned weights 74, All together 74, Word pieces 70, Shares the most text 65, Word counts 64, Rare
  words count more 62, Words that go together 57, Telling words 52, Shape 46, Links and place 43, Today's way 27, Commonest tag
  18. Sure enough to tag by itself at 9 right in 10: Learned weights 59 (6 of them wrong), Word pieces 39, All together 33,
  Today's way 12. Short bullets: Learned weights 81; medium: All together 80. With 117 bullets a figure can be off by about 8
  either way, so the first three are not told apart; all three are far above today's way.

### Fill ways test, run once (in 0.89.0 only; the ways and their counts in `tools/fillways.js`)

One command in the command palette, **Auto-fill: Compare the ways of filling properties on my notes and copy the counts**
taken out again in 0.90.0 once the owner had pasted its counts, as the tag ways test was. The ways, the bench and their
checks stay among the tools (`tools/fillways.js`, `tools/fillways-bench.js`, `test/fillways.test.js`), out of the plugin. The owner, 16
December 2026, after "It is not that very good at filling in the properties. create proposals that don't use LLM": "Compare all
seprately first to see, then, if needed, we can combine them to complement each other. get rid of the current system of
filling properties first". The old filling went in the same release.

- **What it takes:** the newest 3,000 bullets that carry a tag of the owner's, their words with their own tags taken out, and
  what each holds in the properties its tags give it. Each bullet is counted under its tag
  that most bullets have; tags with fewer than five bullets are left out with their bullets.
- **The six ways** (`core/fillways.js`, pure, none of them a language model): *Words point to the value* (each word learns how
  far it points to each value of a property, as tags are learned), *Where in the sentence* (learns which run of words is the
  value from the words around it, its shape and its place), *Values that go together* (the value that comes with the bullet's
  other values), *The nearest twin* (the value of the most alike bullet under the same tag), *The usual value* (the commonest
  one, the floor), *Learns from corrections* (answers each bullet in the order written, then learns from what was really there).
- **How it counts:** each property holding a value is hidden in turn and every way guesses it, learning from four fifths of
  the bullets and answering the fifth, five times round (Learns from corrections goes in time order instead). Counted: right,
  wrong, left empty; filled where nothing belonged; and, at the sureness above which 9 in 10 were right (drawn on one half,
  counted on the other), how many each way would fill by itself and how many of those were wrong; apart for short and long
  bullets, for each kind of property, and for values in the bullet's words or not.
- **What it gives:** a Markdown report of counts and the ways' names, copied to paste to a language model (saved to a file
  where the clipboard cannot be reached). No words, tag, property or page names. Nothing is written or kept. It works in
  pieces, giving Logseq the screen between them.
- **On public notes** (`tools/fillways-bench.js`, 16 December 2026; eight graphs of 400 notes under ten tags each): short
  requests to an assistant with their slots marked (median 6 words), and restaurant, hotel and train bookings from
  conversations, one turn at a time (median 12) and whole (median 31). Right, out of 100 values: Where in the sentence 50, 52
  and 64; Words point to the value 33, 26, 35; The nearest twin 30, 29, 28; The usual value 23, 24, 28; Learns from
  corrections 23, 19, 21; Values that go together 2, 3, 23. Where in the sentence got 87 in 100 of the values that are in the
  words, and none of those that are not; filling by itself at 9 right in 10, it filled 37, 20 and 42 in 100 rightly, with 3, 1
  and 2 wrong.
- **On the owner's notes** (0.89.0, 16 December 2026, in under a second): 139 tagged bullets, of which 118 under 10 tags of
  five bullets or more were tested (90 values on short bullets, 51 on medium, none long), with 19 properties between them: 141
  values filled, 204 left empty. Only 23 in 100 of the values are in the bullet's words. Right, wrong, left empty, out of 100
  values: The nearest twin 29, 39, 32; Words point to the value 28, 28, 45; Learns from corrections 18, 43, 38; The usual value
  12, 83, 5; Where in the sentence 5, 1, 94; Values that go together 1, 14, 84. No way was ever sure enough to fill by itself
  at 9 right in 10. The two best are right mostly where the value is not in the words (31 and 32 in 100 of those): they copy
  what alike bullets hold. With 141 values a figure can be off by about 8 either way, so those two are not told apart.

### Origin count, run once (in 0.93.0 and 0.94.0 only; the steps and their counts in `tools/origins.js`)

One command in the command palette, **Auto-fill: Count where my filled values came from and copy the counts**,
taken out again in 0.95.0 once the owner had pasted its counts, as the two tests above were. The steps and their
checks stay among the tools (`tools/origins.js`, `test/origins.test.js`), out of the plugin. The owner, 16
December 2026, from a report on ways of filling that use no language model: before any is built, see where the values live, since
a way can only find a value that stands somewhere it looks.

- **What it takes:** the newest 3,000 bullets that carry a tag of the owner's, with no tag left out for being small, and every
  value they hold in the properties their tags give them. A property is counted under the
  bullet's tag that gives it.
- **The steps**, each value in the first that holds: written in the bullet's words (as it is, or one letter off; a day as "Dec
  4" or "tomorrow"); a page the bullet links; a page its parent bullet links, or what its parent holds in that property; the
  same value in a bullet beside it, under the same parent (the day's own bullets stand beside each other too); the journal day;
  a repeat, held before by an earlier bullet with that tag and property; new.
- **A linked page's name is not counted as the bullet's own words**, or the second step would always be empty; the report says
  how many linked pages that is. The 23 in 100 "in the words" of the Fill ways test counted them as words.
- **Also counted:** filled and empty, by kind of property; the values seen only once (the chance the next is new); of the
  repeats, how often the value was the one used last, and the most common so far (of two as common, the later used); the bullets
  that link a page, and those under a bullet that does. Tick boxes are counted apart, on a line of their own.
- **What it copies:** counts and percentages only. Tags and properties are "tag 1", "property 3", numbered by how many bullets
  hold them. Nothing is written, kept or suggested.
- **On the owner's notes** (0.94.0, 16 December 2026, in 0.1 seconds): 142 tagged bullets; 64 link a page, 21 stand under a
  bullet that links one, 77 one or the other; 72 are on a journal day. 191 properties filled, 216 empty, 199 values (69 page
  links, 26 numbers, 55 dates, 49 texts). Where they came from, of all values: the words 38 (19%), a page the bullet links 23
  (12%), the parent 4 (2%), a bullet beside it 30 (15%; in 17 of them it was written earlier), the journal day 13 (7%), a repeat
  13 (7%), new 78 (39%).
  - By kind: page links: linked 21, words 12, beside 7, parent 4, repeat 2, new 23. Numbers: beside 9, words 6, repeat 3, new 8.
    Dates: the day 13, words 11, beside 10, linked 2, repeat 2, new 17. Texts: words 9, repeat 6, beside 4, new 30.
  - Seen only once: 129 of 199 (65%; texts 73%, dates 67%, page links 62%, numbers 50%). Used before, whatever the step: 41
    (21%); in 31 of those it was the value used last, in 22 the most common so far.
  - These are ceilings: a value that stands in the words or under a link can still be missed, or the wrong one taken.
  - Filled or empty: "always empty" is right for 53 in 100. Each property of a tag answered by what it mostly is would be right
    for 75 in 100 (304 of 405, worked out from the same counts afterwards, so a little flattering).

### Three ideas for filling, replayed once (in 0.96.0 only; the ideas and their counts in `tools/replay.js`)

One command in the command palette, **Auto-fill: Test three ideas for filling on my notes and copy the counts**
taken out again in 0.97.0 once the owner had pasted its counts. The ideas and their checks stay among the tools
(`tools/replay.js`, `test/replay.test.js`), out of the plugin. The owner, 16 December 2026: "Yes, test them",
of the three ideas the origin count favoured.

- **In the order written:** the newest 3,000 tagged bullets are gone through by when they were
  made, and each is answered from the ones made before it alone; only then is it learned from. A page made after the bullet is
  not offered it, nor what a later bullet beside it holds. Links and values are read as they stand today, which Logseq keeps no
  earlier state of. Harder than the Fill ways test, whose ways also learned from later bullets, so the two are not compared;
  the nearest earlier bullet, the value used last and the most common one are replayed here as yardsticks.
- **1. Reading what is written:** a day, an amount, or the name of a page or choice the property may hold, as it is or one
  letter off. **2. Copying from around:** a page the bullet links, if it is of a kind the property takes; the bullet beside it;
  the journal day; the parent's value; a page the parent links. **3. Filled at all?** How often the property was filled so far
  under that tag, then the same told apart by whether something is found in the words or a link.
- **Which place is trusted:** the one whose first answer was right most often so far, for that tag and property, leaning on the
  same kind of property while there is little to go by; places that agree make a value surer. Nothing was set by trying it on
  the owner's notes.
- **What it copies:** for each way, how often the first guess was right, and the right value among three offered; the same by
  kind of property, for bullets that link a page and those that do not, and for the later half; each place by itself; filled or
  empty against "always empty". Counts and percentages only. Nothing is written, kept or suggested.
- **On the owner's notes** (16 December 2026, in 0.2 seconds): 142 tagged bullets, 191 properties filled, 216 left empty. (A first
  run was on another graph, of 26 tagged bullets, and is not counted.)

  | Way | First guess right | Right among three | Had a guess |
  |---|---|---|---|
  | The most common value so far | 22 (12%) | 37 (19%) | 151 |
  | The value used last | 31 (16%) | 31 (16%) | 151 |
  | The nearest earlier bullet | 28 (15%) | 29 (15%) | 101 |
  | 1. Reading what is written | 21 (11%) | 21 (11%) | 36 |
  | 2. Copying from around | 61 (32%) | 68 (36%) | 91 |
  | 1 and 2 together | 73 (38%) | 82 (43%) | 114 |
  | 1 and 2, then what earlier bullets held | 75 (39%) | 94 (49%) | 171 |

  - 1 and 2 together by kind: dates 31 of 55, page links 29 of 61, numbers 11 of 26, texts 2 of 49; without the texts 71 of 142
    (50%). In their surest half, 41 of 57 right. The last way was right 49 times where the nearest earlier bullet was wrong, and the
    other way round twice.
  - Each place by itself, right of those it had a guess for: the parent's value 8 of 8, the journal day 23 of 31, a page linked 20
    of 28, the words 21 of 36, the bullet beside it 22 of 42, a page the parent links 2 of 6. On properties left empty they had a
    guess 67 times in all, so 1 and 2 together offer on 67 of the 216 at most.
  - Filled or empty: 282 of 407 right by how it mostly was so far (69%), against 216 (53%) for "always empty"; knowing whether
    something is found added nothing (280). Put before the last way, it took the right first guesses from 75 to 58, and the
    guesses on empty properties from 165 to 56.

## What it writes

Only what you do, where you do it. Into the graph:

- **On a line, in any list** (Relations, Search, Todo): a task's status, from its circle or its right-click; a tag put on or
  taken off with **Tags…**; a value given with **Set property…**, the Undo arrow after the line; a bullet deleted, or a page sent to Logseq's Recycle once the question is answered; the value asked for by "no Topic?"; a node dragged onto another list's head given
  that list's property.
- **A list of Relations**: the + on its head makes a node with its tag and the list's property, as a bullet (on today's
  journal, this page or a page chosen) or as a page (a page of that name lying in the Recycle is brought back instead). The
  bar of Pick nodes: Set tag, Set property, Clear a property, Take out this page, Change this page, Make it… and Delete.
- **Logseq's tables**: a node's cell under Tags puts a tag on or takes it off, or makes a new tag.
- **Todo**: a task at the end of today's journal, its Deadline the day its words say and its project under Task of where its words
  say one; a task's priority, deadline and project from its right-click; the checkbox Now ticked or taken off (the word Now, the key
  n, the right-click), and taken off a task once it is finished. The properties Task of and Now are made the first time each is
  wanted, Now kept out of sight on the bullet.
- **Search**: a page made (Option-Enter in Search; a bullet in today's journal, Cmd-Enter; words no command has); a bullet at
  the end of today's journal (Option-Enter, Add to Today).
- **Tag path**: a page's tag changed from the path at its title; a tag put under another from its Parent line.
- **While you write**: the sure values, on leaving a bullet; a web address typed without http:// made a link in the bullet's
  own words; a new tag put under another, and a new page given a tag, from the two questions.
- **Ontology**: a new tag, at the top or under a tag (Add child tag…); a tag moved (Tab, Shift-Tab, Move up a level, Move under…, Move to the top); tags or properties
  merged, renamed or deleted (a merge of tags also changes the links to the merged tag, in values and in words, and moves the
  bullets on its page to the kept tag's page); a property put on a tag or taken off, and the tags a property's values must
  have.
- **Move values**: values copied or moved from one property into another, a new property made for them where one is asked
  for, and that property taken away again by the move's Undo.
- **Recycle list**: a page brought back, or deleted for good.
- A day's journal page, made where a day is written and the graph has no page for it yet (a date given as a value, a bullet or
  a task added to today).

Each is made through Logseq's own calls, so **Undo is Logseq's own Undo** (Cmd-Z), the same as on the node's own page, with
these exceptions: Delete for good and Delete all in the Recycle list cannot be taken back; a tag deleted with nodes, child tags
or bullets that go with it cannot be taken back either, and the question before it says so ("This cannot be undone."); and Move values is taken back with the Undo on the line of the move, the plugin's own, which lasts until Done,
Logseq closed and opened again. Export writes nothing to the graph; the only file it writes is the one you save.

Outside the graph, the plugin keeps:

- **In the plugin's settings** (which Logseq keeps for the plugin, outside the graph): each part switched on or off, the two
  keys the plugin takes (Cmd-K, Cmd-Shift-P), each of Logseq's screens quieted or not, the hidden menu items, and the export
  window's choices.
- **In Logseq's window, on this Mac** (its local storage): the lists and groups you fold, and the Relations you fold on a page;
  what each property's list was set to in its menu (grouped, sorted, its timeline, its day and where the day stands), how a
  property reads back, the lists hidden where they point, the derived relations kept in a list's tab row, and the order of a page's lists; when each page was last opened, for
  "2 new" (the 300 last opened); the tags folded in every outline of tags, Ontology's among them; Ontology's History, for 30 days; Ontology's property groups for each graph (their names, how they nest
  and which properties each holds); the lines of Move
  values, with what each node held before the move, until Done; how Todo is grouped and sorted, the statuses it leaves out and
  where a task's day stands; where a result's day stands in Search; the order your graphs were last opened in, for the graph
  switcher; and, for one minute while Plugin updates reloads this plugin, what to say once it is back.
- **Only while Logseq runs**: the tab and the order of the table each place of Ontology was left on.

A bullet added while another is being written (from Todo or a list's + line) leaves that one for a moment and
opens it again, the caret where it was: Logseq 2.0.2 would otherwise make a tag named by an id out of a #tag in it.

## Checking

```
node tools/check.js          the deciding pieces and the stack's layering, a second or two
```

A change to what shows in Logseq is tried in Logseq itself, on the ontology test graph (`tools/ontology-graph.js`).

The notes below skip 0.12.0 to 0.13.3; for those see the git log.

### Added in 0.8.0

- **Headings by key** (`beside/headings.js`): Cmd-1 to Cmd-6 make the bullet being written, or the selected bullets, a heading of that size; Cmd-0 makes them plain.
- **Drag in the Ontology outline**: a tag dragged onto another is put under it (the same write as Move under…, with Undo and History); onto the empty ground it goes to the top; never onto itself or a tag under it.
- **The end note of a folded bullet** (`beside/folded.js`): the files under it are one group, each kind's icon side by side with one count, with its own icon for videos; right-click the note, or use **Hide or show the info at the end** in a bullet's menu, to put it away for that bullet alone.
- **Pictures**: a hairline round a picture, and its words under it as large as the page's, in grey (Logseq, quieted, **pictures**).
- **A bullet's right-click menu** without the row of colours and the heading sizes (Logseq, quieted, **colors**).
- **The corner**: its button in the right toolbar, its list three quarters of the window high, Cmd-K opens it; a Search key can be set in the plugin settings.
- **Development**: `tools/virtual/` runs the plugin in real Logseq 2.0.3, headless in the cloud (`start.sh`, `real-seed.js`, `real.js`), and in a quick stand-in page (`run.js`).

### Added in 0.8.1

- **Fix:** the heading keys (Cmd-0 to Cmd-6) and the property list acted on the bullet last written or selected, even on another page; they now read the screen (`touch.actingBlocks`) and do nothing where nothing is chosen.
- **Properties of its tag first** (`beside/propmenu.js`): the list Logseq opens to add or change a property starts, in one scrolling list with Logseq's own, with the properties of the node's tags; the arrow keys, typing and Enter work across both.
- **The + under a node** also offers a task's own Priority, Scheduled and Deadline while they are empty.
- **Development:** `tools/virtual/sweep.js` runs every command and surface in real Logseq and reports page errors.

### Added in 0.8.2

- **A bullet's line of properties:** a button after a node (+), a day or time (calendar) and a choice (chevron), the icons a page's row has, asks for the value's own editor, which a press on the value cannot (it goes to the node or the day); an address has a pencil. Each stands in a slot of its own after the value and shows only while the pointer or the keys are on the property (`touch.valueButtons`).
- **The + for empty properties** always stands at the end of the bullet's words, and also offers a task's Priority, Scheduled and Deadline.
- **Fix:** the stack check passes again (the menu line that says Hide or Show for its bullet is relabelled in the ground).


### Added in 0.9.0

- **Auto-fill test** (command palette): **Auto-fill: Test on my own notes and copy the counts** reads the bullets you filled yourself as if their properties were empty, and counts how often Auto-fill would have been right, wrong, or silent. Counts only, copied to paste to a language model; nothing is written.
- **Timing the writing models** (command palette, beside the Auto-fill test): **Auto-fill: Time the writing models on this Mac and copy the results** has Qwen3 and then MiniCPM5 2B read 56 made-up bullets, and copies how long a bullet takes with each and how often each chose right. About five minutes; a model not downloaded yet is downloaded for it and let go again afterwards. Nothing of your notes is read and nothing is written.
- **Diagnostics** (command palette): **Diagnostics: Run health check and copy to clipboard** makes one Markdown report of the plugin's health to paste to a language model: what looks wrong, a health score out of 100 over five areas, the start timeline, every read, write, command and query timed since the start, a short benchmark, responsiveness, memory and the plugin's footprint, the ontology's shape, the task key and the heading keys (each of their last presses, and why one changed nothing), parts, self-tests and errors by `file:line`. Private by construction: no words from the graph, the console or a notice reach it (`test/diagnose.test.js` checks this).
- The same command then times the same ordinary work with the plugin on and off (about a minute in all), and the report shows the plugin's cost to Logseq row by row.
- **Ontology: Add child tag…** in a tag's right-click menu: type a name, and the new tag is made under it; the Undo arrow takes it back.

### Added in 0.9.1

- **Diagnostics, fixed:** the report reads the plugin's version and the other plugins from Logseq's whole list (a copy installed from a release said `?` and `-1`), counts only the plugin's own keys in local storage (with their size; Logseq's own were counted too), and leaves out Diagnostics' own notices.

### Added in 0.10.0

- **Derived relations** in a list's tab row (`node/followed.js`, `core/through.js`): an arrow from the list's kinds, a ƒ with the count of what could be looked at, a looked-at relation as a dotted tab with a + to keep it, kept tabs on this computer (right-click: Remove), and a line under the tabs saying how it comes about. Off until a **Happenings root tag** is named in settings; with none, pages are as they were.
- **Development:** `real.js` checks the tab row's flow; `ground/read.js` gains `holdersOfMany`.

### Added in 0.10.3

- **Derived relations offered more freely:** where few are found, all stand (a property that takes any node, a single-node find, a holder no happening is); the cuts apply only past twelve or six. A list of one node gets the tab row too.

### Added in 0.10.4

- **Derived relations' tabs** are the size of the other tabs; the line under the tabs no longer has a grey background and ends on the list's kind when the page has no tag.

### Added in 0.10.5

- **Derived relations:** the line under the tabs that said how a relation comes about is gone.
- **An opened node** keeps the weight its row's words had and has no icon before them, so it does not change form as it opens.
- **A PDF link** is in the words' colour and underlined, not blue (setting: a file link). **A PDF quote** has a quotation mark for its bullet and its page after it, small and grey, as "p. 2" (setting: a quote). Both were lost in the rebuild and are back, each switched off on its own under Logseq, quieted.

### Added in 0.10.6

- **A PDF quote's page** ("p. 2") plays the whole press on Logseq's own page number, so a press on it opens the PDF at that page.

### Added in 0.10.7

- **Fix:** the links in the words of a derived relation's nodes read as their names, not as "…".

### Added in 0.11.0

- **Two Searches:** Cmd-K opens a quick one, a centred box with words only (Logseq's own answer, ten rows in one list, the row Enter opens marked, Up and Down to move it, a keys line under it); Cmd-Shift-K (the **Search key**, taken before Logseq's own "search in the page") opens the full one in the right sidebar with kinds, values, months and sentences, and carries over the words typed in the quick one. The command palette and the corner list both.
- **The quick Search** closes when a result is opened, puts the keys back in the bullet on Escape, keeps its words for two minutes, and keeps its keys from reaching the bullet under it.

### Added in 0.11.1

- **Search:** the quick one keeps its search line and keys line in place while only the list scrolls, and its lines come at once; the keys line is drawn in the plugin's quiet key style; a result's mark says what it is (a page the diamond, a tag the #, a property the P, a line its bullet).

### Added in 0.11.2

- **Fix:** the quick Search goes out of sight when closed (Escape, a press outside, Cmd-K again); an empty box had stayed on screen.

### Added in 0.11.3

- **Search:** Cmd-Enter adds the words typed as a bullet at the end of today's journal; Option-Enter makes a page of them (it was Cmd-Enter). The quick Search's keys line tells only the keys that are not plain: the sidebar, the journal, a new page and the full Search's key.

### Added in 0.14.0

- **Auto-fill** (command palette, **Auto-fill this bullet’s properties**): a menu lists what a bullet's plain words say for its empty
  properties, with where each was read; a line fills one, Fill all fills them. Filling is off until switched on (Plugin
  settings, **Fill properties from the menu**).
- **Safer by default, a change for current copies:** Sure values and Update itself are off until switched on (they were on);
  Sure values writes each value once and links web addresses only with a switch of its own. A change refused halfway stops
  taking itself back once you write; a merge's Undo leaves bullets you changed since. Faint words and the red of a delete
  reach WCAG AA contrast.
- **Development:** `tools/messy-graph.js` puts hurried, messy bullets into the test graph; `tools/virtual/formalise-score.js`
  scores Auto-fill on them and `tools/virtual/formalise-real.js` tries its writes, both in real Logseq (both taken out with the filling in 0.89.0).

### Added in 0.15.0

- **Auto-fill as you leave a bullet** (Preferences, **Fill properties as I leave a bullet**, off until switched on): what a
  bullet's words say plainly is written into its empty properties as you leave it, a faint "filled 3" fading after its words;
  what is less sure (a name with a slip, a value from last time, an amount without $) waits after its words as a dashed
  suggestion with a ?, kept on this Mac and not in the graph for 30 days: a press fills it, its × leaves it for good.
- **One $ when typing $:** Logseq types $$ for a $ and has no setting for it, so an amount such as $97.10 opened maths. A $
  typed in a bullet now stays one $ (a part of its own, on by default).
- **Show or collapse hidden properties** is the properties P and a bullet the size of Logseq's (ringed while hidden), no
  words, as large as the property names round it and on their edge and line spacing: on a page, in the sidebar, under a
  bullet and in a bullet's line of properties, where Logseq's own ring had covered the P.

### Added in 0.16.0

- **Search ranks what it finds**, in the sidebar and in the Cmd-K pop-up: a page named so first, then a name that starts so, a
  whole word, a property value that holds the words (said after the line), a line's words; loose answers are left out. One
  list, each line's kind after it. Nodes that point at a page the words name come with it (the bills Charged by Bright
  Utilities), and a value is found by part of it as written (EV-301 in EV-301-778).
- **Found letters** in the ink and semibold, the rest of the line at 80% and its tags at 56%.
- **The Cmd-K pop-up:** two edges (typed words on the found words' edge, the rest on the marks' edge), its keys at its foot,
  lines 28 high, quiet hints with the keys as the Mac draws them, Tab and Shift-Tab walk the lines.
- **Logseq's own search in the sidebar** (command **Search in the sidebar (Logseq's own)**), beside the plugin's, drawn in the
  plugin's look (a switch under Logseq, quieted), without Create page and Commands.
- **Keys:** Escape on a found line in the sidebar's Search goes back to the line to type in; the hidden properties mark shows
  where the keys are.

### Added in 0.17.0

- **A copy before every delete for good:** deleting a page from the Recycle (or Delete all), deleting or merging away a tag
  with the bullets on its page, or emptying today's journal first keeps a copy for 30 days, on this computer only, and read
  back before anything goes; where it cannot be kept, nothing is deleted. The question says "A copy is kept for 30 days."
- **Deleted for good: backups** (command): the copies, what and when. Restore says what comes back and what does not, then
  brings the pages and bullets back under their own ids, so links point at them again, the tag back on its nodes and the links
  back in words; it writes over nothing changed since. Forget deletes a copy. Not kept: asset files, Logseq's Undo history.

### Added in 0.17.1

- **Auto-fill's suggestions by the keys:** Tab and Shift-Tab reach a dashed suggestion where no bullet is selected (Tab on a
  selected bullet still indents it); Enter or Space fills it, Delete leaves it, Left and Right go along, Escape goes back to
  the bullet.
- **The Auto-fill menu under the bullet:** it opens under the bullet's line, or above it near the window's foot, never over
  it.

### Added in 0.18.0

- **Search's own index:** the words are looked up in the plugin's own index, in memory and kept as the graph changes, not in
  Logseq's (which on a fresh graph found nothing a person could use for "bill"). A lookup takes a few milliseconds at ten
  thousand nodes. In the sidebar's Search a found node opens in place as a preview: the node without its Relations, at most
  320 high.
- **Auto-fill by meaning:** words that do not name a value can still point at one ("electric bill" is Electricity; "wifi" is
  Internet where its description says so), read from names, descriptions and earlier bullets on this computer, no model. Only
  where one value stands clearly above the others, and only as a dashed suggestion, never filled unasked.
- **A bullet's properties one step apart (32):** the button after a day, a node or a choice stands in the step, faint until
  pointed at; the hidden properties mark checked on Logseq's own button.
- **Safer addresses:** a file is never opened inside Logseq's window, and a script's or data's address never at all.
- **One small size:** labels and hints at 13px, as group names.

### Added in 0.18.1

- **Restoring pages deleted from the Recycle** (Deleted for good: backups): the question before the restore says they come
  back as pages, not into the Recycle.

### Added in 0.19.0

- **Import from another graph:** **Import: copy this page for another graph** (or **Copy for another graph** in a page's
  menu) in one graph, **Import: bring in from another graph** in the other, where the copy waits (a pasted export is taken
  too). **Check** writes nothing and says what comes in, what stays as it is, where you have a say and what does not come;
  **Import** writes all of it or nothing, with **Undo**. Nothing that stands is changed: a tag or property of the same name
  is used and not made twice, a page that stands gets only the bullets not on it yet, a bullet whose id is taken comes in as a
  copy, links point at the pages that stand here, and a whole graph's export is refused.
- **"The Imported EDN has N validation error(s)":** Logseq refuses every import while the graph itself holds something it
  calls invalid. Check says so, names each such thing with a way to it, and offers the one mend there is (a value the thing
  may not hold, taken off; Logseq's Undo puts it back).
- **Files:** after an import of a page copied with the plugin's command, **Copy the files** copies its pictures and other
  files from the other graph's folder, never over one that is there.

### Added in 0.19.1

- **Import from another graph, in plain words:** the page says what will be added, what is already here and not changed,
  where there is a choice and what is left out; Check is now **Preview**. Where the graph must be repaired before anything
  can be imported, the page says only that, with the one thing to press.
- **Repair:** text pasted as a paragraph followed by a list or a heading leaves a hidden mark on its first bullet, which
  Logseq 2.0.2 then calls invalid and refuses every import over ("validation error"). **Repair** saves a backup of the graph
  (Logseq's own), then has Logseq take the mark off, and checks the bullets read as they did. It runs only where that is all
  Logseq's repair has to do in the graph.

### Added in 0.19.2

- **Tags as an outline on #:** Enter takes the tag that is lit. Once a tag shown only as a path (in the quieter ink) stood above
  the lit line, Enter tagged the bullet with another tag than the one lit, or none: a bullet tagged this way since the outline
  came in may carry a neighbour of the tag meant.
- **Menus of tags as an outline:** the lit line is as strong as in every other menu (it still starts at the bullet), and the
  words and lines are every menu's, 14 on 28. **Set tag** says what it does in its line to type in, with no heading under it.

### Added in 0.20.0

- **A whole graph into another:** **Copy this whole graph to another graph** copies every page; in the other graph its
  preview says what will be added and what is already there, by the same rules as one page (nothing already there is
  changed; a second import adds nothing). Pages in the other graph's Recycle stay there.
- **Commands that say what they do:** **Copy this page to another graph**, **Copy this whole graph to another graph**,
  **Import from another graph**. After a copy the page names your other graphs: a press opens one with the preview ready.
- **Fix:** the copy command run from Logseq's command list copied nothing in 0.19 ("there is no page here to copy"); only the
  page's menu worked.
- **Leave that page out:** where Logseq refuses an import over something on one page, the page is named and the rest can be
  imported without it.
- **Fix:** a value pointing at a page that is already in the graph under another id was left out as pointing nowhere; it now
  points at that page.

### Added in 0.20.1

- **Fix:** the hidden properties mark alone under a bullet (a task whose other properties are all hidden) stands one line under
  the bullet's words, and the bullets under it one line further, as any line; it sat closer to the words with a wider gap after.
- **Fix:** pressing the hidden properties mark with the pointer no longer leaves a ring round it until a press elsewhere; a
  mark reached by Tab still shows where the keys are.

### Added in 0.20.2

- **Fix:** the hidden properties mark on its own line under a bullet stays in one place when pressed: one line's height, one
  size and no room above it whether the properties are hidden or shown (it dropped a few pixels once they were shown).
- **Fix:** **Empty here** (the + after a bullet's words) lists every empty property once, also while Logseq's **Toggle display
  hidden properties** is on: an empty property on the screen was left out, and one Logseq hides while empty was listed though
  shown.

### Added in 0.21.0

- **Preferences:** Plugin settings is now **Preferences** (it read too much like Logseq's own Plugins and Settings), laid out
  as the Mac's System Settings: the groups in a list at the left (Finding and moving, Pages and relations, Writing, Tags and
  properties, Deleting and graphs, Appearance, Upkeep and other apps, Hidden menu items), the one chosen at the right as rounded
  boxes. A feature is a box: its name and what it does, a switch at the right, and its own options (Auto-fill's two
  switches, the Search key, the corner's keys) as further rows of the same box. g then , still opens it.

### Added in 0.22.0

- **Formalise is now Auto-fill properties:** the feature, its command (**Auto-fill this bullet's properties**) and its two
  options (**Fill properties as I leave a bullet**, **Fill properties from the menu**). Only the names changed: the
  switches keep how you set them.
- **Preferences, a sketch of each feature:** under a feature's name stands a small drawing of what it looks like (Search's
  list, a bullet being filled, the Ontology's two columns), in the page's own inks and with made-up words, dimmed while the
  feature is off. The list's icons stand on no ground of their own.

### Added in 0.22.1

- **Tags on #:** the list no longer flashes as you type. It stands while its words are typed and the next takes its place at
  once.
- **A new page asks what it is:** the letters you type stand at the head of the list as in a line to type in (the line's
  size, a caret after them), and words that name no tag end the list in **New tag: …**, which makes the tag and gives it to
  the page.
- **Menus of tags:** the left side is half as wide, the fold arrow a little smaller and clear of the highlight.

### Added in 0.22.2

- **Menus of tags:** the first level's fold arrow stands as far from the menu's edge as an arrow under it stands from the
  line at its left.

### Added in 0.22.3

- **Menus of tags:** the highlight starts after the bullet and covers the tag's name only, clear of a folded bullet's ring.

### Added in 0.22.4

- **Tags as an outline, the arrows fold:** in the list on # and the lists a new tag or a new page asks in, Right opens the
  lit tag and Left shuts it (Cmd-Down and Cmd-Up too), until letters narrow the list.
- **Tags…** from a row's menu has a line to type in, and words no tag has make a new one, as under Tags in a table.
- **A new page asks what it is:** a tag made there then asks which tag it goes under, as one made on # does.

### Added in 0.23.0

- **Left goes to the tag above:** in every outline of tags in a menu, Left on a tag with nothing to shut lights the tag it
  sits under.
- **A tag made under another:** in the lists a new page or a new tag asks in, `tag/words` makes the new tag under that tag
  (`conti/Dentist`: Dentist under Continuant), and so does `/words` on a tag the arrows lit. The head of the list says so.
- **The list a new tag is put under makes the tag it lacks:** words no tag has make one, the new tag goes under it, and it
  asks in its turn where it goes.
- **Tags found more easily:** by their words' first letters (`cl`: Cover Letter) and, from four letters, through one slip
  (`compny`). In the list on # Logseq itself finds the tags, as before.
- **Recent:** the five tags last taken stand first, in the list on # before anything is typed and in the lists asked in.
- **Tag the selected bullets…** (a command): one list of tags for all the bullets selected. A tag all of them have is ticked
  and comes off them all; any other goes on each that lacks it; words no tag has make one.
- **Suggested:** a new page asked what it is has the tag its name suggests first in the list, read from the tag's own name
  in the page's or the words it shares with that tag's pages. It is never lit unasked: Enter still writes on.
- **Untagged pages: say what each is** (a command): the pages with no tag in one list. One taken gets the list of tags, and
  the list of pages stands again without it.

### Added in 0.23.1

- **Untagged pages, a page of their own:** the command opens a page, not a small list. Each line has the page (a press
  opens it), where it is mentioned, the tag its name suggests as one press, **Tag…** for the list of tags and **Delete**
  (to Logseq's Recycle). Tick several to give them one tag together; words typed at the top narrow the lines; a line leaves
  as its page gets a tag.
- **A page's tag path:** the list a right-click opens to change the tag makes a tag from words none has.
- **The lists asked in while writing:** the head is the name of what was made and, under it, how a tag is picked ("Pick its
  tag with ↑ ↓ and ↩, or type to search. Esc skips.").

### Added in 0.23.2

- **The corner's list:** **Untagged pages** stands near the top, beside Ontology.

### Changed in 0.24.0

- **The corner is removed:** its button in Logseq's right toolbar, its list of commands and search, and its two settings
  (Cmd-K, Cmd-Shift-P). Cmd-K opens the quick Search, which lists the commands too; Cmd-Shift-P is Logseq's own again.
- **Logseq's ··· menu** has the plugin's places whatever else is switched on or off: Search, Search in the sidebar,
  Ontology, **Untagged pages**, Todo, Preferences, each where its own feature is on.

### Added in 0.25.0

- **A new tag under another tag, from the Set Tags list** (the one "Tag…" and "Tag the N ticked…" open on Untagged pages,
  and the one in tables and on lines): type `parent/name`. The words before the stroke find the tag it goes under, or
  walk to that tag with the arrows and type `/`; the words after name the new tag. The line reads "New tag: name under
  parent", and Enter makes it there and puts it on the page. A plain "New tag: name" line says the form exists.

### Fixed in 0.25.1

- **The property list (Ctrl-Alt-P) keeps its first line lit when it opens under a resting mouse.** The line under the
  mouse was lit instead, so Enter gave another property than the first. The mouse lights a line once it moves.

### Added in 0.26.0

- **Ontology shows a tag's properties at the right of the outline.** On the Ontology page, select a tag (a press beside
  its name, or the arrow keys) and its properties stand in a list at the right of all the tags: its own first, then
  those each tag over it gives it ("From …"), each with what it holds. A press on a property goes to its page, Shift
  in the sidebar; the × puts the list away until another tag is selected.

### Fixed in 0.26.1

- **Ontology: a tag pressed to be dragged keeps the outline still.** In 0.26.0 the list of properties came at the press,
  which moved the tags while one was being dragged. It now comes once the mouse lets go.

### Changed in 0.27.0

- **Ontology page: a press on a tag's name shows its properties** at the right, where before it went to the tag's page.
  The tag's page is a press on its name at the head of that list, Enter, or the press with Shift (in the sidebar), Cmd
  or Ctrl held. In the sidebar's Ontology and for properties a press on a name goes to the page, as before.

### Fixed in 0.27.1

- **A scroll listener left behind at each glide between views is taken away.** The cover that holds the old view while
  Logseq draws the next one follows the scrolling; the fade put its listener on a second time in place of taking it
  off, so one more stayed at every move. After the plugin was loaded anew (an update), each scroll then threw
  "Cannot read properties of null (reading 'document')" in the console from the old ones.

### Added in 0.28.0

- **Ontology's list of a tag's properties can be worked in.** *Add property…* at the foot of the tag's own puts one of your
  properties on the tag; the × at a line's end (shown under the pointer) takes it off. Each has its Undo arrow and its
  line in History. Every line also says how filled it is on this tag ("5 of 7": of the nodes that have the tag or one
  under it, how many hold something under it).

### Added in 0.29.0

- **`parent/name` makes a tag under another in two more places.** In the list a right-click on a page's tag path opens
  (*Change tag*), as in the Set Tags list. And on Ontology's *New tag* line: `occurent/meeting` makes Meeting under
  Occurent; the parent is the tag of that name, or the one tag the words find. Where no tag or several are found it says
  so and the words stay to be put right.

### Added in 0.30.0

- **Untagged pages is worked with the keys.** On a row: ↑ ↓ walk the rows shown, Enter opens the row's list of tags (on a
  ticked row among several, the one list for all the ticked), S takes the suggested tag, Space ticks, Delete or
  Backspace sends the page to the Recycle, O opens it, / goes to the line that finds; from that line ↓ or Enter goes to
  the first row. When a row leaves, the next one takes the keys, so a long list is cleared without the mouse. The keys
  are said in a line under the count.

### Added in 0.31.0

- **Untagged pages has a second tab, *Bullets with properties*.** It lists the bullets that hold something under one of
  your properties and have no tag: written like tagged ones, never tagged. Each says its page and the properties it
  holds; the tag suggested is the one whose properties (its own and those of the tags over it) cover the most of them.
  The suggested tag, *Tag…*, the ticks, the line that finds and the keys work as on the Pages tab; a bullet has no
  Delete there.
- Tidied: the quick Search takes its own two listeners off its field when it closes, and a view left twice with no
  arrival between no longer keeps the first cover's scroll listener. A sweep of every listener, observer and timer the
  plugin puts on Logseq's window found no other that builds up.

### Changed in 0.32.0

- **Ontology: the outline no longer moves aside for the list of properties.** The list keeps its place at the right of
  the Tags tab whether a tag is selected or not (a quiet line says what it is for), so selecting a tag shifts nothing;
  what it says comes in softly. Its × to put it away is gone with the movement it caused.
- **A property is taken off a tag only at a second press.** The × at a line's end now opens two lines, *Take … off …*
  and *Keep it*; a slip of the pointer takes nothing off. The Undo arrow and the line in History stay as they were.

### Added in 0.33.0

- **The hyper key starts a link.** Hyper (Cmd, Ctrl, Option and Shift as one key) pressed and let go alone while writing
  in a bullet types `[[`, and Logseq's list of pages opens. Held with another key (a shortcut of your own) it does
  nothing. Setting: *Hyper key starts a link*.
- **Names become links.** When you leave a bullet you wrote in, a page's name written as plain words becomes a link to
  that page, with no `[[`. Carefully: a name of two words or more is found whatever its capitals ("paid wells fargo");
  a name of one word only as the page writes it, with a capital and four letters or more ("Streamly"). Your pages
  only (no journal day, tag or property, nor the page the bullet is on); the longest name wins; a page is linked once
  in a bullet; nothing inside code, a link, an address or after #. Logseq's Undo takes a link back, and a link you
  take away is not made again in that bullet. Setting: *Names become links* (on; it writes to your graph).
- Fixed: Logseq's question with *Don't remind me again* (deleting a property from a node) has the tick box on a line of
  its own with room under it, where the plugin's styling had it against the first button.

### Changed in 0.34.0

- **Auto-fill fills as you leave a bullet, on unless switched off.** *Fill properties as I leave a bullet* was off until
  switched on, so it was never seen (the owner, 4 December 2026). It works on a bullet that has one of your tags, into
  that tag's empty properties.
- **What was filled is said after the bullet**, each property with its value ("filled · Dollar Amount 45.10 · Charged by
  Streamly"), for a quarter of a minute, where a faint "filled 3" faded in two seconds. A property set to *Hide by
  default* is said too, marked *hidden*: its value is in the graph though Logseq does not show it on the bullet. The ×
  on one takes that value back, and it is not filled again from those words.
- **A linked name fills a property.** A node the words link (by `[[`, the hyper key, or *Names become links*) is read as
  its name was: "paid Streamly" fills *Charged by* whether Streamly is plain or a link. Before, a link was left to
  *Sure values*, which is off.
- **`Property: value` fills that property**, for one that holds words or a number: "Notes: call them back". The value
  runs to the next comma, semicolon, " - ", another property's name with a colon, or the line's end.
- The bullet is read again where its words changed while it was read (a name made a link at that moment).

### Added in 0.35.0

**Ontology review.** A model reads the structure of your tags and properties against rules you wrote yourself, and lists what breaks them. The rules are a page of your graph, “Ontology rules”: it is written the first time with a draft based on the top of your outline, and it is yours to change; the model is told to measure by that page alone and to bring no opinions of its own. Only the structure is sent (the tags’ outline with counts, the properties, their kinds and which tags give them), never a word of a bullet or a page; **What is sent** on the page shows the exact words. Each finding says what is off and why, by your rule. A simple mending (a tag moved, a name changed, a property put on a tag or taken off) is a button: nothing changes unless you press it, each press has its Undo on the line and its line in Ontology’s History. Two things that are one are told only, since merging is done in Ontology where you look first. A finding you disagree with is set aside with **Leave it**. Who reads is your choice in Preferences, under Tags and properties: a model run on your Mac by Ollama (nothing leaves the Mac), or Claude with your own API key (kept in the plugin’s settings on your Mac). Nothing is sent to anyone until you press **Review**. Open it from Logseq’s ··· menu or the command “Ontology review”. Preferences can now show a pick-list and a hidden key.

### Changed in 0.35.1

**Ontology review.** The local model asked for by default is now `qwen3.6:27b` (about 17 GB, for a Mac with 32 GB of memory), in place of the older and weaker `llama3.1`. Get it once with `ollama pull qwen3.6:27b`. A name you typed yourself in Preferences stays.

### Changed in 0.36.0

**Ontology review taken out of the releases.** The review of your tags and properties by a model (0.35.0, 0.35.1) is no longer part of the plugin you install: it lives on its own branch, `ontology-review`, until it is ready. Everything else is as it was in 0.34.0. The page “Ontology rules”, if the review made one in your graph, stays as an ordinary page.

### Changed in 0.37.0

**Switches in Preferences work at once.** A feature switched on or off no longer waits for Logseq to be started again: a moment after the switch the plugin loads itself again, and Preferences comes back on the group it showed, where it was scrolled. **Fixed: a page made under the name of a deleted page.** Logseq answered with the deleted page, still in its Recycle, so what was written on it could not be seen. The page is now brought back out of the Recycle with what it held, and a line says so. This held wherever the plugin makes a page by name (Search, a property’s value, a new node). **Fixed:** three boxes (the red question, Move values, the question over ticked rows) could each log one harmless error if the plugin was loaded again while they stood open.

### Added in 0.38.0

**Auto-fill offers a tag to a bullet that has none.** Auto-fill only worked on a bullet that already had one of your tags. Now, when you leave a bullet with no tag and its words fit one tag’s properties (the things it links are of the kind a property of that tag takes, an amount is named and the tag has a number, or a property is written as “Name: value”), that tag is offered after its words, dashed and with a ?, as a less sure value is. Press it (or Enter on it) and the bullet gets the tag and its properties are filled from the same words; its × leaves it and it is not offered again. It is never put on by itself, an amount alone never says a kind, and where two tags fit the same nothing is offered. **Names become links: bullets too.** The name of a bullet that has one of your tags, written as plain words in another bullet, now becomes a link to that bullet, as a page’s name does: only where the bullet’s words are a plain name of six words at most, and no page and no other such bullet is called the same. Tags’ own names are still not linked: words like Call or Bills would become links all the time.

### Fixed in 0.38.1

**Typing in the list that fills a property finds the node again.** Logseq’s own list for a property that takes a node (“Set Item Returned”) finds nothing once a letter is typed, even a name it lists: it only offers “New option”. This is Logseq’s own fault (it does the same with the plugin switched off), so a press on such a property’s empty value now opens the plugin’s list of nodes in its place, where typing narrows by name and Enter sets the one lit; a name nothing has is still offered as a new option. Only for an empty property that takes a node: other kinds of property, and a value already set, keep Logseq’s own list.

### Added in 0.39.0

Auto-fill learns from the notes you wrote before. **A tag from earlier notes**: the tag offered to a bullet with none now also counts the words your earlier bullets of each tag have in common (a word tells a tag where two of its bullets at least have it and most bullets with that word are that tag's) and the tags of the bullets that link the same things; the suggestion says which words told it. **Where a node went before**: a node your words link is put under the property it was held under in earlier notes, also a property that takes any node, which nothing filled before. It is written as you leave the bullet only on a clean habit (three times at least, never under another property); otherwise it waits as a suggestion saying how often it was held there. **The word before an amount or a day**: where a tag has two number or two date properties, the word that stood before each in earlier notes ("fee", "refund", "due") says which one a new amount or day is for. Earlier notes are read again every five minutes at most. Fixed: deleting a property that is hidden while empty really deletes it (Logseq left it standing and said nothing).

### Changed in 0.40.0

One pass over how the plugin looks and reads, decided with the owner item by item (4 December 2026). Nothing new is built; what is there is made alike.

- **Deleting is red everywhere.** A line that deletes is red in Logseq's own menus too (**Delete page**, **Delete selected blocks**), as it already was in the plugin's. In a page's menu **Delete page** stands last, under a dividing line of its own. Only how the lines are drawn changes; an arrow key still walks Logseq's order.
- **The plugin's lines in Logseq's menus** stand as one group under a dividing line, and say what they do: **Copy to another graph…**, **Export as PDF or Markdown…**, **Hide folded summary** / **Show folded summary**. A line you hid under its old name stays hidden.
- **Ontology:** a tag's or a property's right-click menu has no Status (it is no task). History is read in columns: the hour, what happened (a small picture before its word), the thing with the mark of its kind, where or into what, and the way back at the line's end; nothing bold, nothing faded but the hour, the day said once. A property's name on Properties keeps its typewriter face and has a line under it only under the pointer. The page's lines begin where its title does.
- **Auto-fill:** a suggestion is the property it would be, its name and its value a shade quieter than what is written, the value underlined with dashes; no box, no "?". Its × comes under the pointer. A value just written simply stands as a property, and for a quarter of a minute a small arrow after it takes that one value back; a value written into a property Logseq hides is shown for that while as a property is, with the same arrow. The "filled" note is gone.
- **Empty properties:** the faint mark after a bullet's words is the P that means property and how many are empty ("P 3"), in place of a +. A + now only means making something new.
- **Relations:** every heading alike. Its fold arrow is out of sight at rest, comes under the pointer and stays on a folded list; the + always follows the relation's name; the line of kinds ends with the ⋯ alone.
- **The plugin's own pages:** titles in the ink of Logseq's titles. Todo, Recycle list, Deleted-page backups, Import from a graph and Untagged pages are one width, and their lines begin where the title begins.
- **Presses:** one that acts on a line is a small picture and a word at the line's end; one that acts on the page or on everything ticked is a grey capsule in the page's top line; red where it deletes. **Tag…**, **Done** and Untagged pages' **Delete** gain their picture; the Recycle list's **Delete all** is a capsule.
- **Untagged pages:** the sentence over the list is gone; the keys line stays, its keys as plain letters.
- **Names** (Preferences, pages and commands): Calm look, Single $, Folded summary, Smooth focus, Graph switcher, Heading keys, Key sheet, Tag’s properties first, Side-by-side pages, Plugin updates, Deleted-page backups, Import from a graph, Tag path, Recycle list, Auto-fill (Fill as I leave a bullet, Fill from the menu), Hyper-key link, Auto-link names, New-tag placement, New-page tag, Certain values (Link web addresses), Tag outline on #. Settings and what they do are unchanged.
- **Preferences:** descriptions say what a switch does, without notes such as "On unless switched off (since 0.34.0)".
- **Fixed, a row's day:** a property that holds a day and a time (such as "Date & Time") is read as a date. A list's **Date** offers it by name, and **Date or journal** uses it before the journal day; before, only a property of a day alone counted, so such rows showed the day they were written on. Two rows of one day stand in the order of their hours, the later first as the later day is; a row with a day alone comes after them. On the timeline too.
- **Fixed, a long property name:** in an opened bullet a name wider than its column is cut with … instead of running over its value, and the column may be as wide as 220 on a wide page (150 before), so most long names stand whole.

### Changed in 0.40.1

The first pass of the polish, each point measured in Logseq 2.0.4 before and after.

- **The button after the last property of a bullet's line** (the calendar after a day, the + after a node) stands right after its value. Logseq has the last property take all the room left on the line, so its button stood at the line's far end, past the bullet's edge or on whatever stands there.
- **Todo begins on the edge every other page begins on.** It stood in the middle of the window, 120 further right than the Recycle list, Untagged pages and the others, so the title jumped between them.
- **A grey button is one size on every page** (words of 14, 27 high). It took the size of the words round it: 30 high on the Recycle list, Deleted-page backups and Untagged pages, 27 elsewhere.
- **What waits under the pointer comes in the short fade** the button after a value already had: the fold arrow of a row and of a heading, the + of a group, a row's tick, Ontology's ×, and the mark of empty properties. They came at once.
- **The quick Search keeps its height, also at a busy moment.** Where its first list came later than 350 ms, the box kept the height it had empty, and its bottom went down with the list and up again at the first letters typed. The height it keeps is now the first list's, whenever that comes (found by the full run of checks, where it failed once).
- **Speed, measured** while typing a sentence, moving the pointer down a page and going between pages: the plugin takes 4 to 15 of every 100 milliseconds the window is busy, the rest is Logseq's own. Its largest cost while typing, the pass that finds Logseq's "Show hidden properties" button, now reads only the areas that can hold one, and costs a third of what it did.
- **Inside:** writing a value chosen from a list, with its way back, is one function (`G.undo.written`) where three places had it written out.

### Changed in 0.40.2

From the owner's recording of 4 December 2026: "the appearance of the buttons is too jarring and happens when cursor is far away".

- **The mark of empty properties ("P 1")** comes only as the pointer comes near where it stands: on the line of the bullet's last words, from their last word to a little past their end, and after staying there a moment. It came at once wherever the pointer was on the bullet: on its arrow at the far left, on its first words, on its line of properties underneath. It fades in and out (over a quarter of a second) where it came and went at once.
- **The button after a value** (the calendar after a day, the + after a node, the chevron after a choice) comes as the pointer comes onto the value it stands after, or onto its own place, after a moment and in the same fade. It came as the pointer came onto the property's name, which may be far from it.

### Changed in 0.40.3

The mark of empty properties and the button after a value fade in and out in 150 ms, the speed hover has in Logseq's own controls and in most interfaces, after a pause of under a tenth of a second (the owner, 4 December 2026: "the fade is too slow"; it was 280 ms after a pause of 140).

### Changed in 0.40.4

The mark of empty properties and the button after a value come as a plain hover does: at once as the pointer comes near, in the 150 ms fade, with no wait before it (the owner, 4 December 2026: "return it to normal hover speed"). Where they come is as in 0.40.2: only near their own place.

### Changed in 0.41.0

**How many of a bullet's properties are empty is now a faint number at the right end of the bullet's line, after its tags**, there without the pointer, so a long outline is read at a glance down its right edge (the owner, 4 December 2026: "with a large outline of bullets I would have no idea unless i went and hovered over each thing", then: "just a number on the right of the tag that are currently right aligned ... just moving the tags a little to the left"). It takes the place of the mark after the words ("P 3"), which was there only under the pointer.

- Every bullet keeps the same narrow place for the number (26 points), so the tags stand in one line down the page whether a bullet has a number or not. A bullet with nothing empty shows nothing there.
- The number counts what the bullet's tags give it and it holds nothing in, those Logseq hides while empty too.
- A task's own Priority, Scheduled and Deadline are not counted at rest, or every task would say 2 for ever: they join the number as the pointer comes onto it, and a task with nothing else empty shows its number only then.
- Under the pointer the number is stronger; a press opens the same **Empty here** list as before, and the one chosen is filled with Logseq's own list, calendar or box.
- While keys are typed in the bullet the tags and the number keep their place.
- Underneath: what is empty is read for all the bullets on the screen in one question (`read.emptiesOf`) and again when the graph changes; the code of the old mark is gone (its following of the pointer, `touch.emptiesAt`, `read.hiddenEmpties`, `read.taskEmpties`). Measured in a real Logseq while typing, moving the pointer and changing page, the number adds nothing that shows.

### Changed in 0.41.1

The number of empty properties after a bullet's tags, from the owner's recording of 0.41.0 (4 December 2026):

- **The number is the same under the pointer**, only stronger ("the number changes when I hover over it": a task's 2 became 5 as the pointer came, its Priority, Scheduled and Deadline joining it). Those three are not in the number; in the list a press opens they come after the others, under their own heading **Task**. A task with nothing else empty still has a number of those alone, there only as the pointer comes onto its place.
- **The number stands close after the tags**, as near as one tag stands to the next ("reduce the space between tag and number substantially"): its place is 14 points wide where it was 26, so the tags moved back right by 12. Where ten or more are empty the place is 21.
- **A switch in Preferences**, under Calm look: **How many of a bullet's properties are empty**. Switched off, no number is said at rest; each is there only under the pointer, in the same place, so the list can still be opened.

### Changed in 0.41.2

**A task with no tag has no number of empty properties**, at rest or under the pointer (the owner, 4 December 2026, of the 3 that came only under the pointer on such a task: "that 3 is invisible until I hover", and chose that it never show). A number now only ever means empty properties the bullet's tags give it. On a task that has a number, Priority, Scheduled and Deadline are still in its list under **Task**; on a task with no tag they are set Logseq's own way.

### Changed in 0.41.3

Preferences, Appearance (the owner, 4 December 2026: "in appearance section add visual just like for the rest of settings"):

- **Each switch of the Calm look has its own small sketch under it**, as each feature has under its name: the sidebar search, the right-click menu, a picture and its words, a menu on glass, the top bar, a page's title, "Add property", the presses over a title, a bullet's line of properties, the number of empty properties after the tags, the right sidebar, a table, the left sidebar, Logseq's search button, a journal day, a file link, a quote from a PDF, a task's time spent, a notice. What a switch leaves out is struck through; Logseq's own way stands after "not". A switch that is off has its sketch dimmed.
- **Fix:** a Calm look switch (and any other option's switch) takes effect at once. It was kept but did nothing until the plugin was next loaded; only a feature's own switch loaded the plugin again. So the switch of 0.41.1 for the number of empty properties now works the moment it is pressed.

### Changed in 0.42.0

A bullet's properties, the same in every view (the owner's recording of 4 December 2026: "focus on how properties are shown in different view (pages, bullets, zoomed in bullets, etc) and the relationship between hidden ones, as well as those that are getting filled in with auto-fill"). Logseq draws a bullet's numbers, nodes and days in a line under its words and its properties of words as rows under that line; the two looked like two different things, and what showed changed with where the bullet was last looked at.

- **One look.** The rows under the line are written as the line is: the names' size and the values' (they were a size larger), the line's left edge (they stood 10 points further in) and a line's height each (24, they were 28), right under the line.
- **At rest nothing empty shows**, as a row either: an empty property of words ("ID –", "Installment –") stayed in sight while the empty ones of the line were kept out of it. A bullet with nothing filled shows no rows, takes no room for them, and offers no fold arrow that would fold nothing. The number after the tags still says how many are empty, and a press on it fills one in its own place.
- **Logseq's P mark** (zoomed in, in the sidebar, in a node opened in a list) brings the empty ones too, in the line as well as in the rows, with the hidden ones under them. The empty ones of the line come after the mark, so the mark stays under the pointer that pressed it. Logseq keeps that state for the bullet on its page too, where it offers no mark to close it again: there the bullet now stays at rest (it showed Priority, Deadline and Scheduled with no way to put them away).
- **Toggle display hidden properties (p a)** lists every property as a row, so the line, which said some of them a second time, is left to those rows: each property stands once, in one table. Pressed with no bullet selected, Logseq does this for every bullet; the plugin reads which from Logseq's own state.
- **The number of empty properties is the same number in every state.** It went 3, 6, 7 as the hidden properties and then every property were shown: it counted the rows on the screen. It counts each empty property once, by name, and a task's own Priority, Scheduled and Deadline never; where Logseq draws those three as rows, the list still has them under **Task**.
- **Auto-fill:** a value filled into a property of words (an ID) gets its Undo arrow after the words in its own row. It was said a second time on a line of the plugin's own for a quarter of a minute, which pushed the rows down and let them back.
- **Fix:** in a node opened in a list the P stood over its dot, on two lines; the two are one mark on one line, the dot right after the P.
- **Fix:** a property that holds something no longer goes from the line where Logseq counts it as past the line's end (the line wraps here): with the empty ones brought by the P mark, the last one went and the mark moved into its place.
- Checks: a new one in the real Logseq walks one bullet through rest, the P mark, back to its page, and p a, and holds the count to one number throughout.

### Fixed in 0.42.1

The polish plan, continued (the owner, 5 December 2026: "fix the spacing flaw and continue the polish plan"). Every screen of the plugin was looked at in the real Logseq three ways: as it stands (light, dark, and in a narrow window: overlaps, words cut off, things past the edge, ink too faint to read), under the pointer (each thing that can be pressed, pointed at in turn: does anything move, does it answer), and in motion (where things stand each frame while a page, a list, a row, a menu, Search and Preferences open). As it stands nothing was found; under the pointer nothing moves; what was found is below.

- **Fix: the line of a value filled into a hidden property stands right under the other properties.** Auto-fill shows a value written into a property set to "Hide by default" for a quarter of a minute on a line of the plugin's own; that line stood 8 points lower than a line of properties does (under the line's foot and the holder's gap). It is measured against the line now, so it holds with the Calm look on or off.
- **Fix: that line shows where it is the only thing filled.** On a bullet whose line of properties shows nothing, the holder is kept at no height, and the line was cut off with it: the value was written and never said. It shows under the words now.
- **That line closes as it fades**, over the last third of a second, so the bullets under it glide up; they jumped a line (or a line and 8 points) when it was taken away.
- **Fix: the Todo page's field keeps its width.** The two choices at its right (**All open**, **By day**) had no words until the tasks were first read, a third of a second after the page opened, and the field then gave them 90 points. They say their words from the first moment, as last drawn (`lk.todo-shows` keeps the first one's).
- **A task's status circle answers the pointer** (the words' ink, as a fold arrow), and so does the tab not chosen on the Untagged pages page, as every other tab does.
- Checks: the real check of auto-fill's hidden value holds its line to the line's pitch.

Seen and left: with scroll bars that take room (a mouse on a Mac, or "Always" in System Settings) Logseq's page moves about 7 points sideways the moment it grows past the window, on Logseq's own pages as on the plugin's; reserving that room would move Logseq's pages where the plugin is on.

### Fixed in 0.42.2

Smooth focus between the journal and a day's page, from the owner's recording of 4 December 2026 (five moves, read frame by frame, then made again in the test Logseq), and the polish plan's last step.

- **Fix: a day's title pressed in the scrolled journal glides straight to the top.** It vanished and came flying in from far below, across the day's bullets. Logseq draws the new view still scrolled as the old one was and brings it to its top a moment later (a tenth of a second); the plugin measured where the title was to land before that, so it sent it towards a place off screen. The new view is brought to its top first now, then measured.
- **The same for a bullet with much under it, focused into on a scrolled page**: there Logseq never brought the view to its top, so the bullet glided off the top of the screen and the view stayed among its children. It lands at the top, in sight.
- **Fix: the old view no longer jumps as the next one comes.** The still copy of the journal that stands while Logseq draws the next view had every day below the first up to a hundred points too high (45 in the recording): Logseq gives the days their height by a rule that hangs on an id, and a copy cannot keep an id. Each day in the copy is given the height it had. (Measured on the journal, a page, a long page, a focused bullet and All pages: every row of the copy stands where it stood.)
- **Fix: Back from a day's page shows the journal where you were, with no empty view between.** Logseq empties the view for a few frames before it draws the journal, and the plugin took the empty view for the new one: the old view went, an empty one showed, then the journal at today, then a jump to where you were. The old view stands now until the journal is drawn and scrolled back, and the day's title glides back to the place it was pressed at. Only on Back (a day opened by its title in the journal): a press on Journals still starts at today.
- **Going to the journal or All pages any other way**, the old view also stands until something is drawn (at most six tenths of a second); between two views that are no page's it went at once.
- A day's title that glides back is not selected, as a bullet is: it is no bullet.
- **Underneath, tidied** (nothing to see): what was written twice is written once, and what nothing used is gone. The whole of the code was searched for stretches standing in two places (77 found, 32 left, those too short or too different to join) and for names nothing calls.
  - **Written once now:** the pattern of an id and the two ways a query names many nodes (they stood in the reading ground and again in four files beside it); the ids linked in words (`G.words.linked`, three places); today's journal page, made where the day has none (three places in the writing ground); the properties a node's tags give it (two readings); the nodes under each tag (the count and the "2 of 6" of Ontology); what a sidebar section and a page of the plugin's own share (the elements Logseq gave, drawn once and cleared as they go); a menu's outline of tags narrowed to the words typed (the tag menu and the pickers); the prompt of a tag just made; the field of a day menu; the statuses as a menu's lines.
  - **Gone, used by nothing:** `read.heldUnder`, `touch.lessColumn` and its rule in the Calm look, the sheet of an opened node's value tags, two patterns never read.
- Checks: a new one in the real Logseq reads the title's place every frame, into the day and back (never off its way, no frame empty, back at the same height); it fails on 0.42.1. 178 of the deciding pieces, the virtual ones, and the whole run in the real Logseq.

### Changed in 0.42.3

Smooth focus measured on a large page (the owner, 5 December 2026: "is it efficient?", "measure it on a large page"), in the cloud's Logseq, on a page of 300 bullets of which Logseq had drawn 180.

- **The still copy of the old view holds only what is on screen.** At every change of view the plugin copies the old view and lays the copy over the place, so nothing blank shows while Logseq draws the next. Reading and copying took 5 ms; laying the copy took 106 ms, since the browser had to set out every bullet Logseq had drawn, on screen or not, before Logseq could start. A bullet wholly above or below the screen (by more than 120 points) is now emptied in the copy and given the height it had: laying it takes 23 ms, and the longest stall on focusing into a bullet there went from 127 ms to 71 ms. What is on screen stands where it stood, to the point (measured on eleven views).
- **Measured and left:** stepping out to that long page stalls for four tenths of a second while Logseq draws it. Of the time spent, Logseq's own code and the browser setting out its page take nearly all; the plugin's code 8 ms, and about 100 ms with the browser's work it asks for. The glide itself moves one bullet and fades the rest by the graphics card, with no reading of the page per frame.
- Checks: 178 of the deciding pieces, the virtual ones, and the whole run in the real Logseq (58).

### Fixed in 0.42.4

The owner's two pictures of 5 December 2026: "the property toggle is not even". A task with nothing filled, zoomed into: the P mark for its hidden properties stood close under the words, and lower once pressed.

- **Fix: the P mark stands one line under the bullet's words, hidden or shown.** Alone on its line it was to be a line tall (so decided on 3 December 2026), but a rule of the Calm look for every capsule of a bullet's line (as tall as what it holds) had taken that from it, the mark being such a capsule: it stood as tall as its drawing, 18.4 points under the words' middle, and 24 once pressed, beside the empty properties it brings. It keeps a line's height now, so it is 24 in both, and does not move under the pointer.
- **The room over the line is the same hidden and shown.** The mark led its box (no room above it) only while nothing stood on its line; with the empty properties after it the box took its 4 points back. It leads whenever nothing stands before it on the line.
- So the words, the mark's line and each row it brings stand one line apart (24), and the bullets under a task whose properties are hidden start one line on, as they do under any line of properties.
- Checks: a new one in the real Logseq makes a task with nothing filled, zooms into it and holds the mark's middle to one line under the words hidden and shown, and the rows to a line apart (it fails on 0.42.3: 18.5 against 24); the check of a bullet's states holds the mark's place down as well as across.

### Changed in 0.43.0

The owner, 5 December 2026, after the first way of filling properties was looked at again: "this new approach needs a lot of improvement", then "go ahead with the first step". The reading engine of the plugin's first weeks is back, under today's safe way of writing.

- **Auto-fill reads the sentence.** The pages, the sums and the days in a bullet are now read by the sentence reader (`core/reader.js` over `core/read-*.js`, the old engine's files brought back). It reads the part each one plays: "not Starbucks" fills nothing; "Deposited $250 into Chase Checking" is To account, not From account; "Referred by Dr. Patel" is not the Provider; "$5 tip" is the Tip, not the Amount; "due Friday" is the deadline and "paid Nov 20" the day it was done.
- **A link is read as the page it is**, with its part. Before, a linked name was read as that name written plainly and went to the first property that takes its kind.
- **Two names for one property are both filled** ("Met Ben and Chloe" into a property that holds several). Before, only one was.
- **How a value is written has not changed:** as you leave the bullet, only into empty properties, with the arrow that takes it back; what is less sure waits as a suggestion. A page two empty properties could take, with nothing in the words to say which, waits.
- **Kept from today's rules:** labelled values, identifiers, mail addresses, yes or no, set choices, a name with one slip, an amount without its $, by meaning, last time, and what earlier notes taught (which now comes before the reader's own choice for a sum). The year of a day said without one is as decided on 2 December; the old reader took the next such day, so "paid 9/12" written in December would have been next September.
- **Three changes to the old engine:** a property that takes two kinds of page ("Billed by": an Organization or a Person) is no longer counted as one that takes almost anything, so a name fills it; "Billed by" is who charged, so "Paid Comcast" names it; a link as the graph keeps it counts as a word beside a sum (read without, "$90 to … rather than …" lost its sum).
- **A grammar library comes with the plugin** (`vendor/compromise.js`: compromise 14.19.0, MIT, 350 KB). The reader needs it: without it one sentence in six is misread. Nothing is fetched from the network; it is loaded when a bullet is first read, not at start. The zip grows from 1.1 MB to 1.3 MB.
- **Measured:** on the 151 hand-labelled sentences of November (now `test/reader/`), every one is read whole and none wrong; today's rules alone read 18 whole and 19 wrong. Written unasked: 146 whole, none wrong; 5 wait as suggestions. On the 22 messy bullets in the real Logseq the score is as before (41 of 42 right, none wrong).
- **Not in this step:** what earlier bullets like this one held (the old engine's memory of the graph), the journal day, the page a bullet is on, and learning from corrections. Certain values (off unless switched on) still writes a linked page without reading the sentence.
- Checks: 188 of the deciding pieces (10 new, the two sets of sentences among them), the virtual ones, and the whole run in the real Logseq (60; the check of the quick Search’s height failed once while other work ran beside it, and passed twice run alone), with a new one that types "moved $90 from Everyday Checking into Rainy Day Savings, not with Alex Rivera" and "with Alex Rivera and Sam Chen" and reads what was written (on 0.42.4 it wrote Rainy Day Savings as the From account and Alex Rivera as an attendee).

### Added in 0.44.0

The owner, 5 December 2026, of the figures given for the sentence reader: "are you just basing these numbers off a test made for it?" They were: the 151 sentences were written for that reader, the 22 messy bullets for the rules after it, and none are the owner's notes. Then: "build the test first".

- **Auto-fill: Test on my own notes and copy the counts** (command palette). It takes the bullets you filled yourself (a tag of yours, at least one property holding a value; the newest 500), reads each as if its properties were still empty, and holds what Auto-fill would have written or suggested against what you put there.
- **Two readings side by side:** as Auto-fill reads now, with the sentence reader, and by the plainer rules alone, as up to 0.42.4, on the same bullets.
- **What is counted:** written unasked and right, written unasked and wrong, suggested right, suggested wrong, and nothing offered: though the value was in the words, because it was the journal day, because it was the page the bullet is on, or because it was not in the words. A value offered for a property you left empty cannot be judged and is counted apart, unless you put that very value under another property: then it is wrong.
- **Left out:** values the plugin remembers writing itself, which would only be the plugin agreeing with itself.
- **Private:** the report holds counts only, by kind of value and by what a value was read from. No words, no values, no names of properties, tags or pages. It goes to the clipboard; a short line shows on screen.
- **Reads only:** nothing is written to the graph and no suggestion is made. About a seventh of a second a bullet here, so a minute or so for 500.
- **What it cannot see:** a value an earlier version wrote and you never corrected counts as yours; notes written after a bullet teach its reading here; Certain values is not part of it.
- Inside: reading a bullet is now two steps (`G.formalise.gather`, `G.formalise.decide`), so the test gathers once and decides twice; `facts.rulesOnly` reads without the sentence reader. Auto-fill itself reads as in 0.43.0.
- Checks: 195 of the deciding pieces (7 new: the judging, the counting, and that nothing of a bullet reaches the report), the virtual ones, and the whole run in the real Logseq (61, none failed), with a new check that fills five bullets by hand with known answers and reads the counts (5 right, 1 wrong, 2 not in the words, 1 under a property left empty, 1 left out as the plugin's own), and that the bullets hold what they held.

### Changed in 0.44.1

The owner, 5 December 2026: "cmd-return -> tasks and cmd-0 thru cmd-5 don't work anymore", then, after reloading Logseq: "now headings work but not cmd-enter". Neither could be made to fail here: in Logseq 2.0.4 with this plugin both keys work in a bullet being written, on a selected bullet, on a tagged bullet Auto-fill has read, with the page told it is on a Mac, after the plugin is loaded again or switched off and on, with two copies loaded, and after a change of graph. The plugin never handles ⌘↩ itself, and nothing since 0.42.4 touches keys. So the report now says what happens to the press on the computer where it fails.

- **Diagnostics tells what the task key and the heading keys did.** A new part of the report, "The task key and the heading keys": the key Logseq has in force for a task (⌘↩) and for headings 0 to 6 (⌘0 to ⌘6), any other command on one of those keys, and the last twelve presses of them since the plugin started.
- **For each press:** where it was pressed (a bullet being written, another field, the page), what stood open, the list Logseq's own state says the bullet had open, whether the plugin's heading command ran, the bullet's status or heading before and after, and what it came to: worked, or why it changed nothing. A press that changed nothing is also a line under "What looks wrong".
- **How to use it:** press the key that does nothing in a bullet, wait two seconds, then run **Diagnostics: Run health check and copy to clipboard** and paste the report.
- **One cause is already known:** while one of Logseq's own lists is open in the bullet (after `#`, `[[` or `/`), Logseq gives ⌘↩ to that list, so no task is made (read in its code, 2.0.4). The report names the list.
- **Private as the rest of the report:** fixed words, Logseq's own names for its lists and commands, a status or a heading level. Nothing typed is kept.
- Inside: `G.touch.keyPresses` tells each press; what a bullet held before a press is read as Cmd goes down, since a read asked at the press itself is answered after Logseq has written, and it is trusted only where it was answered before the press.
- Checks: 197 of the deciding pieces (2 new: the words of a press, and that nothing from outside reaches the report), the virtual ones, and the whole run in the real Logseq (62, with a new check that presses the keys and reads the report). One check there, the Ontology page's properties at the right of the outline, failed in the run because the test window had been left 980 wide by the day's experiments, and passed at its usual 1280.

### Fixed in 0.44.2

The owner's two pictures of 4 December 2026 showed the small number after a bullet's tags reading 2, and 3 once the hidden properties were shown.

- **The number of empty properties no longer changes when hidden properties are shown.** A hidden property was left out of the number at rest, but counted as soon as Logseq drew its empty row (the P mark pressed, or `p a`). It is now never counted.
- **The list the number opens** keeps "Empty here" for the ones counted. While hidden properties are shown, an empty hidden one is listed apart, under "Hidden", and can still be filled from there.
- Inside: `G.read.emptiesOf` also answers the names of the hidden properties; `node/empty.js` leaves their rows out of the count.
- Checks: 197 of the deciding pieces, the virtual ones, and in the real Logseq a new check that hides a property and reads the number at rest and with hidden ones shown, beside the three other checks of the number. The whole run in the real Logseq was not repeated for this small change.

### Fixed in 0.44.3

Found while looking over every screen on 5 December 2026.

- **The sheet of keys opens again after the quick Search has been used.** The sheet (Option held, or "Show the keys") stays away while a window or a list is open. The quick Search (Cmd-K) keeps its box in the page after it is shut, out of sight, and the sheet took that for an open window: once Cmd-K had been pressed, the sheet did not come back until Logseq was reloaded. It now counts only a window that is on the screen.
- Checks: 197 of the deciding pieces, the virtual ones, and in the real Logseq a new check that opens and shuts the quick Search and then asks for the sheet. The whole run in the real Logseq was not repeated for this small change.

### Changed in 0.44.4

Five small points from a look over every screen, each shown to the owner as it was and as proposed (5 December 2026: "yes to all").

- **A row of properties under a bullet reads as the line above it.** A text property stands on a row of its own under the line; it had no colon after its name and a wider gap before its value. It now reads "Name: value" with the line's own step. Where every property is listed (`p a`) the rows are a table, and stay without a colon.
- **The quick Search tells Return with the keys that need it:** ⇧↩ in sidebar, ⌘↩ to journal, ⌥↩ new page.
- **Preferences, Search key:** two short lines in place of six.
- **A list's ⋯ menu in plain words:** "Name from the other side…" (was "Reads back as…"), "Hide on the pages it points to" (was "Hide where it points"), "Select several" and "Stop selecting" (were "Pick nodes" and "Stop picking").
- **Untagged pages:** a page mentioned nowhere has one line; "Mentioned in …" still stands under a page that is mentioned.
- Checks: 197 of the deciding pieces, the virtual ones, and the whole run in the real Logseq with two new checks for these five: 64 of 66 passed in the run at 1280 wide; the other two failed on the test graph's own state (four stray tags left by earlier checks had pushed an Ontology row out of view; the Delete page check presses a spot placed for the narrower window) and passed when run again, the tags removed and the window at its own width.

### Changed in 0.45.0

The owner, 5 December 2026: "Can we make ontology the only view that is in wide view always?"

- **The Ontology page is always wide.** It takes the width Logseq's wide mode (t w) gives a page, whether that mode is on or off, so its outline and a tag's properties have the room. Every other page, the plugin's and Logseq's, keeps the width Logseq gives it. Ontology in the sidebar is unchanged.
- Checks: 197 of the deciding pieces, the virtual ones, and in the real Logseq a new check of the width (Ontology wide with wide mode off; Todo and a page of notes narrow) beside the other Ontology checks. The whole run in the real Logseq was not repeated for this one rule.

### Changed in 0.45.1

The owner's picture of the wide Ontology page, 5 December 2026: all the spare room stood between the two areas and the properties stood hard against the second one. "Give them enough space for lines but fix the imbalance."

- **Ontology's columns are evenly spaced.** The room left over is shared: the gap between two areas, where a tag's lines run, is now the same as the gap before the tag's properties (about 210 points in a window 1600 wide, 100 in one 1280 wide, never under 44, never over 240). The properties still end at the page's right edge.
- The layout follows the window: it is worked out again when the window or the sidebar changes the page's width.
- Checks: 197 of the deciding pieces, the virtual ones, and in the real Logseq a new check that measures the gaps, beside the four other Ontology checks. The whole run in the real Logseq was not repeated.

### Changed in 0.46.0

- **A bullet's properties shown as rows now run across the page.** Logseq gives each a line of its own, names in one column: a task with every property shown (`p a`) took four or five lines, most of them empty (the owner, 5 December 2026: "Why aren't these horizontal … having that many lines for properties is cognitive taxing"). The rows are now written as the line of properties above them: "Name: value", one after another, 32 from one to the next, on to the next line only where the width is used up. A task's Status, Priority, Deadline and Scheduled are one line; a bill's ten properties two lines, not ten. This holds wherever Logseq draws rows under a bullet: a text property at rest, the hidden ones shown by Logseq's P mark, and every property (`p a`), on the page and in the right sidebar.
- A value in words is as wide as its words and is typed where it stands; a long one takes the page's width and runs on under itself. An empty value keeps room to be pressed (16).
- Not changed: a node opened inside one of the plugin's lists keeps its names in one column (decided 25 November 2026).
- Checks: the real-Logseq check of the rows now measures that several share a line, 32 apart, each with its colon, none wider than the page, and that a value in words stands on one line as wide as its words. The list of empty properties still finds every row (it asks whether Logseq's holder of a row is drawn, so the holder stays a box).

### Added in 0.47.0

- **Properties that take a line of their own.** Since 0.46.0 a bullet's properties run across the page; some read better alone on a line (the owner, 5 December 2026, of a list of names and a rule for text: "add both"). Two settings, in Preferences, Appearance, under the Calm look:
  - **Text properties on a line of their own**, a switch (off unless switched on): each property that holds words starts a new line under its bullet and has that line to itself, filled or empty.
  - **Properties on a line of their own**, a box for names with commas between them (for example: Notes, Address): each property named has its line to itself, in the line of properties at rest as well as among the rows. Capitals do not matter. The names take effect when the box is left; nothing has to be reloaded.
- The rest still share lines. Both need the Calm look's "A bullet's properties as one quiet line", which is what lays the properties across the page.
- Checks: a new one in the real Logseq types a name into the box and flips the switch in Preferences, and measures that the named property and every text property stand alone on their lines, at rest and with every property shown, that the others still share lines, and that all is across the page again once both are cleared.

### Fixed in 0.47.1

- **Properties that stand alone on a line now come after the ones that share lines.** They stood in the tag's own order: a tag whose first property is one of words had it alone above the line of the others, and one in the middle cut that line in two (the owner, 5 December 2026, of a bill whose Installment stood alone on top: "shouldn't horizonal row be first?"). The shared lines are now first, then each property that has a line to itself, those in their own order. The same in the line of properties at rest for a property named in Preferences.
- Checks: the real-Logseq check of these settings now also measures that every property standing alone is below the last of the shared ones.

### Fixed in 0.47.2

From a look at the plugin in motion, recorded frame by frame (5 December 2026), three things that moved when they should not:

- **Auto-fill's values arrive in one go.** As a bullet was left, the values it filled came one at a time over a quarter of a second, each pushing the others along the line, with "···" between. They are now kept out of sight while they are written and the line shows whole, once, with its arrows.
- **p a changes the bullet once.** Logseq draws every property shown in two steps a few frames apart: the bullet went a line shorter, the bullets under it up, and a half-drawn row came before the full ones. The bullet now keeps its height and shows its properties when Logseq has drawn them all, in one frame; on and off alike.
- **Opening a node in a list no longer slides the page sideways.** Where scrollbars take room (a Mac set to show them always), the page growing past the window brought one and everything slid a few points left, and back as the node closed. The room is now always kept. Where scrollbars float over the page, nothing changes.
- Checks: the real-Logseq checks now measure, every frame, that auto-fill's values come in one change and that p a changes the bullet's height once at most.

### Changed in 0.47.3

- **Untagged pages: no count over the rows.** "8 pages have no tag" said again what the tab above it says ("Pages 8"); it is gone, and the find box starts the line (the owner, 5 December 2026). With nothing left, the page says "Every page has a tag" (or "Every bullet with properties has a tag") where "Nothing to do here." stood.
- Checks: the untagged checks read the tab's number; the check of the keys opens the page from another page, so the pages just made are always drawn.

### Fixed in 0.47.4

- **A page of the plugin's own, opened while it is on screen, is drawn afresh.** Untagged pages opened again showed the list as it was first drawn, without the pages made since; it now reads again, as do Recycle, Todo and the plugin's other pages (the owner, 6 December 2026).
- Checks: the check of the untagged keys opens the page over itself and finds the pages just made.

### Added in 0.48.0

- **Auto-fill can learn how sure to be from your own notes.** Until now each rule of Auto-fill took a property as it came, in a fixed order, and whether it wrote a value or only offered it was set by hand for each rule. Now, when you run **Auto-fill: Test on my own notes and copy the counts**, every rule says what it would give, and the plugin learns from the bullets you filled which proposals turn out right. The report gets a third column, "Learned", judged on bullets it did not learn from, and a table of how often what it was so sure of was right.
- It is used only where it did better than the rules alone on your notes (more right, no more written wrong). Then, as you leave a bullet, what it is sure of (right 98 times in 100 in the test) is written, what is likely (70 in 100) is offered, and the rest stays empty. If it did no better, Auto-fill keeps its rules, as before. What it keeps on your Mac is numbers only.
- This is the ground the new ways of filling stand on (counting your old notes, reading the sentence, matching by meaning): each will add to what the scorer weighs.
- Also in this version: no message after tagging several bullets from one list, or after choosing from Auto-fill's menu; the result already shows on the lines (the owner, 6 December 2026).
- Checks: 7 new checks of the deciding pieces (`test/score.test.js`), among them that weights trusting the first rule give exactly what the rules give today; the real-Logseq check of the Auto-fill test now finds the Learned column and that what is kept holds numbers only.

### Added in 0.49.0

- **Auto-fill reads a note in the light of the notes around it.** What the note above holds, the notes beside it, other notes on the same page, the pages it links and other notes about those pages, the journal day it is on, and the page it is on: each is proposed for the note's empty properties, said by where it came from ("as the note it is under", "as the journal day"). How far to trust each kind is learned from your own notes: for every property the plugin counts how often, say, the note above held the same value.
- **It learns from what you do.** Taking a suggestion, leaving it with ×, taking back a value it filled with the arrow, and typing a value by hand: each is remembered on this Mac and used to learn again, a minute after Logseq starts and after every ten presses. Nothing changes what Auto-fill does unless, on notes it did not learn from, it gets more right without filling in more wrong.
- **The Auto-fill test** now also weighs what the older plain rules read (in "Pops" they read 4 values right that the sentence reader missed), never offers anything under 50 in 100, and reports how often each kind of neighbour held the value you put there ("The notes around it").
- Checks: 7 new checks of the deciding pieces (`test/context.test.js`, `test/score.test.js`); the real-Logseq check of the Auto-fill test now finds a value proposed from the notes beside a bullet, and that learning again runs.

### Added in 0.50.0

- **Auto-fill understands what a note means, not only what it says.** A small sentence model now comes with the plugin and runs on your Mac (nothing goes over the network). It finds your filled notes most like the one you are writing, even in other words ("lunch with Sam" and "ate out with Sam"), and proposes what those held. It also tells how much each note around a bullet is about the same thing, so a like neighbour counts more.
- **It reads a sentence's grammar.** Each note is read into what happened and the part each piece plays: who, to whom, from where, into what, for what, how much, when; whether it was denied ("did not pay"); and a "him" or "there" where a value would stand. A dictionary of 4,580 English verbs (VerbNet) says the parts each verb has. Which part fills which of your properties is learned from your own notes.
- Both are weighed by the scorer that learns from your notes and presses, so they change nothing until, in **Auto-fill: Test on my own notes and copy the counts**, they do better than before. Run the test again on each graph: its learned column now uses them.
- The zip grows from 1.3 MB to 20 MB (the model is 22 MB and its runner 11 MB before packing). Their licences come with them in `vendor/`.
- Checks: 6 new checks of the deciding pieces (`test/meaning.test.js`: the model's word pieces, the sentence parts and their roles, learning which part holds which property, the vote of the notes most alike); the real-Logseq check of the Auto-fill test now finds the model loaded, the notes most alike proposing the right person, and every proposal read in the sentence.

### Changed in 0.50.1

- **The Auto-fill test says what each way of reading adds.** It learns again with the meaning model left out, then the grammar, then the notes around a bullet, each on the same ten halvings of your bullets, and shows a table "What each way of reading adds": the right and wrong values for each, and in how many halvings reading with everything did better or worse. Ten halvings, not one, so a difference of a value or two by chance shows as such. This tells whether the meaning model earns its 20 MB (the owner, 6 December 2026: "ok go").
- Checks: 2 new checks of the deciding pieces (`test/meaning.test.js`); the real-Logseq check of the Auto-fill test now finds the table.

### Added in 0.56.0

- **The dot that says the keys are free can stand left, in the middle or right** of the top bar (the owner, 6 December 2026, drew the three places). Choose under Calm look, **Where the dot stands**: Left (after the menu button, as before), Center, or Right (just before the search). It always sits on the bar's middle line.
- **Shift-click ticks a range in Ontology.** Tick one row, hold Shift and tick another: every row between them is ticked too; the same with ticks taken off. On Tags and on Properties, by mouse or by Space.
- **The magnifier in the top bar opens Search in the right sidebar** (the owner, 6 December 2026: "the search in the toolbar should open sidebar search, not the command-k search"). Pressed again it takes Search away, and the sidebar with it if it was shut before. Cmd-K still opens the quick Search in the middle; words typed there go on into the sidebar's when the magnifier is pressed.
- Checks: new real-Logseq checks set each of the dot's three places, load the plugin again and find the dot in that place only; tick a row in Ontology and Shift-tick the fourth, on Tags and on Properties, and find the four ticked and then let go; press the magnifier twice and find Search in the sidebar with the keys in it, then gone with the sidebar.

### Added in 0.54.0

- **Past days stand out on your pages.** A task's Deadline or Scheduled day that has already passed is now a soft red under the bullet, as it is red in Todo; once the task is done or canceled the day goes back to plain (the owner, 6 December 2026: "yes go ahead, softer red"). It can be switched off under Calm look.
- Checks: a new real-Logseq check gives an open task and a done one the same past Deadline and finds the first soft red and the second plain.

### Changed in 0.53.0

- **Finished tasks only fade.** Nothing is crossed out any more: a Canceled task is faint as a Done one is (the owner, 6 December 2026: "i didn't say cross them out, just fade them").
- **Todo's Show menu lists every status** (the owner: "let us see more statuses"): Backlog, Todo, Doing, In Review and any of your own, and apart under them Done and Canceled, off until you tick them. Ticking Done lists your done tasks in Todo too, faint. **All open** at the foot of the menu brings back the usual list.
- **Room between tasks in Todo**: 10 more between one task and the next (where you marked in red).
- Checks: a new real-Logseq check opens Todo's menu and finds every status, the finished ones apart and off, ticks Done and finds a done task listed faint, and measures the gap between tasks; the check of the subtle changes finds a Canceled task faint and not crossed out.

### Added in 0.55.0

- **A tag suggested by what a note means** (the owner, 6 December 2026: "go ahead and build the embedding tag suggestions"). Leave a bullet with no tag and, where your own notes make it clear, the tag whose notes it is most like is offered after its words, dashed, as the tag by its words already was: "Went for a swim at the lake" gets *Exercise* from your earlier Exercise notes, even with no word in common. Every bullet of every tag of yours is read, and a bullet is compared with the few bullets of a tag nearest it, so a tag you use for one subject one week and a very different one the next is suggested for both. A tag needs three bullets at least. Press it to put it on (its properties are then filled from the same words), × to leave it. It is offered only as far as your own notes show such a suggestion is right nine times in ten; with too few notes, nothing is offered. Where the tag by its words and the tag by meaning disagree, nothing is offered. Switch it off under Auto-fill, **Suggest tags by meaning**.
- **Two tags where one is not sure enough** (the owner: "could it propose 2 tags if it has a lower score than 9 out of 10?", "yes build it"). Where no one tag stands out enough, but your notes show the nearest two together hold the right one nine times in ten, both are offered side by side ("Bought snacks at the corner store": *Groceries* and *Shopping*). Press the one that fits: it goes on and the other goes. On a test with 5 notes a kind, bullets offered nothing fell from about 63 in 100 to 33 in 100; with 20 notes a kind, one tag was nearly always clear enough and two were never needed.
- **A better model, if you want it** (the owner: "you can add download based on the model in the research"). Under Auto-fill, **Model for suggesting tags**: *Built in* (quick, comes with the plugin) or *EmbeddingGemma* (Google's small embedding model, the research's pick). EmbeddingGemma is downloaded once from Hugging Face, about 215 MB, checked and kept on your Mac; nothing of your notes is sent. On a test of short requests it put 95 in 100 under their own kind where the built-in model put 80, but each note takes about thirty times as long. It runs only when a note it has not read yet needs it, and lets go of its memory (about 490 MB) after five minutes unused. A note it has read is kept, so it is never read twice. Reload the plugin after changing it.
- **The Auto-fill test compares the two ways.** Its section "The tag it would suggest" now also has a table of what the tag by its words alone and by meaning alone would have suggested, and which model was used, with rows for two tags offered (its own among them, or not).
- Checks: 8 new checks of the deciding pieces (`test/regions.test.js`: the nearest tag, a note left out, the lead learned from the notes and nothing where they overlap, a tag above or under the nearest, a tag of two different kinds near both, two tags too alike offered together, the better model's word cutting). Tried in real Logseq (2.0.4, in the cloud container) with both models, the download included: made-up notes of Call, Exercise and Food were offered their own tag with themselves left out, a new bullet was offered Exercise on screen, a sentence about nothing in particular was offered nothing, and a bullet between two made-up tags that overlap (Groceries, Shopping) was offered both, the press on one putting it on and taking the other away.

### Changed in 0.52.1

- **Finished tasks fade everywhere, Relations included** (the owner, 6 December 2026: "make sure finished tasks fade is everywhere include in relations"). The plugin's own lists and tables (Relations under a page, Todo, a tag's list) now fade a Done task and strike through a Canceled one, as your pages and Logseq's tables do. The page a task sits on, said under it, is not struck through.
- Checks: the real-Logseq check of the subtle changes also opens the page the tasks mention and finds them faint in its Relations.

### Added in 0.52.0

The four small changes you asked for (the owner, 6 December 2026):

- **A dot when the keys are free.** A small dot at the top left, beside the menu, while no bullet is being written: two-key shortcuts (g o, u p, t p) work then. Click into a bullet and it fades. It can be switched off under Calm look.
- **Finished tasks fade.** A Done or Canceled task is faint, in your pages and in Logseq's tables; the pointer on one brings it back. Under Calm look, **Statuses that count as done** takes names of your own statuses (with commas) to be treated as Done: faint, and gone from Todo.
- **Ontology's tick boxes come when wanted.** No tick boxes and no row of actions at rest. The pointer on the column where the boxes are shows the whole column, fading in; the row of actions slides in only once something is ticked, and goes when nothing is. Only Ontology changes: tick boxes elsewhere stay as they were.
- **Long notices are a narrow card at the bottom right**, words from the left, and stay longer: about a third of a second a word, 4 to 15 seconds. A short one stays the capsule at the bottom. A failure stays until you close it.
- Checks: a new real-Logseq check finds the dot come and go, a Done task faint and a Canceled one too, a status named in the setting counted as done, Ontology's boxes hidden until the pointer is on their column and the row of actions only once one is ticked, and a long notice as a card at the bottom right.

### Added in 0.51.0

The four things from the last look that you agreed to ("ok agree"):

- **The count of empty properties leaves out what you seldom fill.** A property filled in fewer than 1 in 10 of a tag's notes (once the tag has 10 at least) no longer counts as empty on its bullets, so the number can reach nothing. Pressing the number still lists them, apart, under **Seldom filled**.
- **A tag's properties say which are seldom filled.** On the Ontology page, the properties at the right of a selected tag say "2 of 140, seldom", the name faint, with a line saying the count leaves them out.
- **To tidy, a new tab on the Ontology page.** Tags no note holds, tags one note holds, properties seldom filled on a tag (with the count), and properties no note holds, each with a line saying what to do about it. A press on a name opens its page; nothing is changed from the list.
- **The Auto-fill test judges the tag it would suggest.** Each tested bullet is read again as if it had no tag, with what its own words taught left out, and the report gets a section "The tag it would suggest": its own tag, a tag above or under it, another tag, or none.
- Checks: 4 new checks of the deciding pieces (`test/tidy.test.js`); a new real-Logseq check makes eleven notes of a tag with one property filled once and one never, and finds the count leave them out, the list name them under Seldom filled, the tag's properties say "seldom" and To tidy list both; the check of the Auto-fill test finds the new section.

### Changed in 0.57.2

- **A tag's properties on the Ontology page always stand at the right of the outline** (the owner, 6 December 2026: "why are properties below. it should always be on right"). At some window widths, a width that is not a whole number of pixels as on a Mac's screen, the outline was reckoned half a pixel too wide and the properties went under it. The outline is now reckoned from the widths as drawn, with a pixel to spare.
- Checks: a new real-Logseq check sets the Ontology page to 60 widths from 520 to 1310, fractions of a pixel included, and finds the properties beside the outline at each (the code before put them under it at 11 of them).

### Changed in 0.57.1

- **The dot at the left has the same room as the one at the right** (the owner, 6 December 2026: "make left dot have same spacing next to sidebar as right has next to symbol"): 18 from the left sidebar's edge, or from the menu button's lines with the sidebar shut, as the right one is 18 from the magnifier's glass.
- Checks: a new real-Logseq check measures the room at the left, with the sidebar open and shut, against the room at the right.

### Changed in 0.56.2

- **A finished task you open is not faint** (the owner, 6 December 2026: "if I open a finished todo, the properties should not be faded"). Zoomed into in the main view, opened in the right sidebar, or opened in a row of Todo, Relations or another of the plugin's lists, the task and its properties show at full strength. In the outline and in a list's shut rows it still fades.
- Checks: a new real-Logseq check makes a Done task and finds it faint on its page and on a shut row of Relations, and at full strength zoomed into, in the sidebar and opened in the row.

### Changed in 0.56.1

- **A bar shows the download of EmbeddingGemma** (the owner, 6 December 2026: "add a progress bar for the download"). Picking EmbeddingGemma under Auto-fill, **Model for suggesting tags**, downloads it by itself the first time it is needed (about half a minute after the plugin starts). While it downloads, the message at the bottom stays, with a bar that fills and how many MB are in ("136 of 218 MB"); when all is in it says it is getting it ready, then that it is ready. Where the download fails, the message says so, and tags are suggested with the built-in model until the plugin next starts.
- Tried in the real Logseq: the download made again from the start, the bar filling to the end and the message saying it is ready.

### Added in 0.57.0

- **A Download button beside the model menu, and a way to see whether EmbeddingGemma is in** (the owner, 6 December 2026: "it doesn't show up. how do i check if it was already downloaded", "there should be a button to download next to menu"). In Preferences, Writing, beside **Model for suggesting tags**, a button says **Download**, **Downloading…** while it comes, or **Downloaded** once it is on this Mac. Pressing it picks EmbeddingGemma and downloads it at once, with the bar. Picking EmbeddingGemma in the menu starts the download at once too (before, it waited half a minute after the next start, and only began once tagged bullets were read); where it is in already, a message says so. The command **Auto-fill: is EmbeddingGemma downloaded?** says whether it is, and whether it is the one suggesting tags.
- Tried in the real Logseq: the files removed, the button pressed: it read Downloading…, the menu showed EmbeddingGemma, the bar filled, the message said it is ready and the button then read Downloaded; the command said it is downloaded, both with it picked and with the built-in model picked.

### Added in 0.58.0

- **Values like last time** (the owner, 7 December 2026: "how can we use a model to help with properties?", then "build 1"). When you leave a tagged bullet, an empty property your words do not fill is offered the value it held on your earlier bullets of the same tag that read most like this one: which card or account, who it is for, how often. It waits after the words, dashed, like the other suggestions: a press fills it, its × leaves it. It is offered only where your own bullets show such a suggestion would have been right nine times in ten, each read as if it were not there; where the bullets most like it left the property empty, nothing is offered. A day is never offered so. It reads with the model for suggesting tags (built in, or EmbeddingGemma), on this Mac. A switch in Preferences, Writing: **Suggest values like last time** (on).
- The Auto-fill test has a new part, **Values like last time**: how many of these suggestions were the value you put there.
- Tried in the real Logseq on 30 made-up bills: a new bullet "Satellite radio subscription, monthly" was offered the account the subscriptions were paid from, a new utility bill the account the utilities were paid from, and a repair job nothing; the Auto-fill test counted 24 of 25 suggestions right.

### Added in 0.59.0

- **Choosing between two properties by meaning** (the owner, 7 December 2026: "build 2"). Where your words name a day, an amount or a page that two empty properties could each take (Due or Paid, Amount or Fee) and no word says which, it is offered under the one your earlier bullets of the tag that read most like this one hold, dashed after the words. Only where your own bullets show that right nine times in ten. A switch in Preferences, Writing: **Choose between two properties by meaning** (on). The Auto-fill test counts it apart, under **Which of two properties**.
- **Values that may be the same** (the owner, 7 December 2026: "build 3"). Ontology's **To tidy** lists, first, two names under one property that look like one thing: written another way or one letter off ("Brigth Utilities" and "Bright Utilities"), one shortened ("Amex" and "American Express"), or meaning nearly the same; never two that a bullet holds together. **Make one** puts the first's bullets, and the links to it, under the second, and the first goes to the recycle bin. Ontology's History takes it back.
- Tried in the real Logseq: a bill "coming up on Dec 27" was offered under the due date and pressing it wrote the day; the two look-alike pairs were listed, Make one moved the bullet over, and History's Undo put it back.

### Added in 0.60.0

- **A writing model that reads a bullet whole** (the owner, 7 December 2026: "build 4"). Pick **Qwen3 0.6B** under Auto-fill's **Writing model** in Preferences, Writing (it is off unless picked), or press **Download** beside it: it downloads once from Hugging Face (about 620 MB, kept on this Mac, with the bar; nothing of your notes is sent). Then each bullet you leave is also read whole, as a sentence, about ten seconds after, and what it finds for the properties nothing else filled joins the dashed suggestions after the words: a page or a choice ("from checking" for Everyday Checking, "Internet bill" for who charged it), a number or a day. Only what the bullet's words bear out is offered, never a value another property took, and properties of free words are left to the rules (it was tried on them and got them wrong). It lets go of its memory two minutes after its last bullet. The command **Auto-fill: is Qwen3 downloaded?** says whether it is in. The Auto-fill test reads the first 30 bullets with it, under **Read whole by the writing model**.
- Tried in the real Logseq: downloaded with its bar, the button then read Downloaded; "Internet bill, 60 dollars, paid from checking on Dec 5" was offered who charged it, after about 15 seconds.

### Added in 0.61.0

- **Properties your bullets keep saying** (the owner, 7 December 2026: "build 5"). Ontology's **To tidy** lists, first, a property a tag is missing where most of its bullets (ten at least) write it in words: an amount in half of them, a day or a page of one kind (a person, a place) in two in five, and no property of the tag holds it. It is named by the word most of them put before it where there is one ("fee $12": Fee; "due Dec 20": Due), else Amount, Date, or the kind of page. **Add** puts it on the tag (one of that name and kind where you have it already, else a new one, a page property taking only that kind of page); Auto-fill then fills it from the words of the bullets you leave. History takes it back.
- Tried in the real Logseq: twelve letters, seven with a fee and seven naming a person, listed Fee and Person for the tag; Add put Person on it, taking only people.

### Fixed in 0.61.1

- Five faults in the properties under a bullet, found by going through every place they show in the real Logseq (the owner, 7 December 2026: "fix all five").
- **A text property with no words in it is an empty one.** Logseq writes an empty value the moment a text property is pressed and keeps it when you type nothing, or take the words out again. Such a property stayed under the bullet as "Name: –" and the number of empty ones at the right fell by one though nothing was filled. Now it is out of sight at rest, counted, listed under the number, and shown with the P mark pressed, like any other empty one. Everywhere: on a page, zoomed in, in the sidebar and in a row opened in a list. A link property the same.
- **A text property keeps its name while you type its first words.** Chosen from the number, it showed only a colon, the typing place stood a line lower, and the bullets under it moved down and back. Now "Name:" stands before the typing place on one line and nothing under it moves more than that one line.
- **In a row opened in a list (Todo, Relations) the P mark keeps its place when pressed.** The empty properties were listed above it, so it dropped two lines from under the pointer and a second press hit something else. They are listed after it, as on a page.
- **A property given a line of its own no longer splits the empty ones** when the P mark is pressed: the ones that hold a value first, then the ones on a line of their own, then the empty ones together.
- **The gap after a value in words is the same as after any other** (it was 54 against 32), and a short word or a dash no longer stands in a box wider than itself.
- Tried in the real Logseq on made-up bullets, each fault before and after.

### Fixed in 0.61.2

- **Showing every property with `p a` no longer makes the bullets under it hop.** Logseq draws that change in two steps, and between them the bullet has no properties at all; the plugin holds the bullet at its height meanwhile, but let go too soon where the second step came a little late, so the bullet stood a line short for a moment and the bullets under it went up and back. It now waits for the second step (the owner, 7 December 2026: "yes" to looking into the one check that still failed). Tried in the real Logseq: the bullet's height stays the same from the keys to the end, four runs in four.

### Fixed in 0.61.3

Escape on a suggestion after a bullet's words now goes back to the bullet, selected, as it should; before, it did nothing and showed an error in the background. Found while answering the owner's question of how to take a suggestion without clicking (7 December 2026).

### Fixed in 0.61.4

- **A finished task's day is no longer red in Todo** (the owner, 7 December 2026: "it keeps dates red when they have been completed"). With Done ticked in Show, a done task whose day has passed showed it in red, in its row, opened, and as a red dot on the strip of time. Now its day is plain and its dot grey; grouped by day it stands under **Earlier**, the latest first, not under Overdue.
- Tried in the real Logseq: fourteen made-up tasks, some done, grouped by page with the day at the start and at the end: the open ones past their day red, the done ones plain.

### Fixed in 0.61.5

- **Todo in the sidebar keeps its place when you pick a status** (the owner, 7 December 2026, with a recording: "anytime I select a status, the view jumps to the bottom of the sidebar"). With Search open under Todo, half a second after a status was picked, from a task's circle or from the circle inside a task opened in place, the sidebar went down to its foot. What sends it there did not happen in the test Logseq, so the list now holds its place for a few seconds after such a press and puts back any jump farther than a row. Your own scrolling (the wheel, the trackpad, the scroll bar, the arrow keys) is never held. The same holds in Relations.
- Tried in the real Logseq, with the sidebar sent to its foot just after the status was picked, as in the recording: from a task's circle and from the circle inside an opened task, the list stayed where it was; the wheel still scrolled it.

### Added in 0.62.0

- **Suggestions while you write** (the owner, 7 December 2026: "waiting till I am on the next bullet gets in the way of fluidity", "build the show-while-typing change with Option-Return"). A second after you stop typing in a bullet, what leaving it would give it (filled by itself, or offered) stands on a line under its words, dashed, and changes as the words change. **Option-Return** takes them all at once and you write on; a click takes one, its × leaves it. A tag taken fills its properties from the same words. Where two tags are offered side by side, Option-Return takes neither: click the one that fits. Nothing is written without a press, and leaving the bullet works as before. The writing model still reads only a bullet you left, as it takes several seconds.
- **Is the writing model running?** The command "Auto-fill: is Qwen3 downloaded and running?" now also says how many bullets it read since Logseq started, about how long each took, when the last was, and how many values it offered; where it read none, it says which bullets it reads.
- Tried in the real Logseq on made-up bullets: a click on one, Option-Return on the rest, typing on, and leaving.

### Fixed in 0.62.1

- **The number of empty properties stays right after its tags.** Where a bullet's words leave no room and Logseq puts its tags on the next line (the sidebar, mostly), the number stayed alone at the top right, far from them. It now goes with the tags. On a tagged page it stood a little higher than the tag path at the right of the title, and further from it than one tag from the next; it is now level with the path, right after it. Where nothing moves the tags, it stands where it did. Found by a test of where tags show (the owner, 7 December 2026: "yes" to fixing both).

- **The hint under a bullet you're writing says "⌥↩ accepts all" (or "accepts it" for one)**, not "takes all" (the owner, 7 December 2026: "accepts all, not takes all").

### Changed in 0.62.2

- **A page in the right sidebar has its mark in its head**, as in Favorites and Recent: a page the diamond, a property the P, a tag the #, where Logseq drew its document picture (the owner, 7 December 2026: "Icon of pages in sidebar are docs, not diamonds").
- Tried in the real Logseq with a page, a property and a tag opened in the sidebar.

### Changed in 0.63.0

- **The writing model is quicker** (the owner, 7 December 2026: "try making the writing model faster"). In the test Logseq a bullet took about 19 seconds; it now takes 2 to 9, by how many properties it could fill. It is asked only to choose among the values your words name (an amount, a day, a page whose name they hold), and decides at the first word-piece where they part instead of writing each out; the opening of its question is read once a day; and it is loaded while you write.
- **It starts reading while you pause**, so what it finds often shows in the line under the words as you write, and is ready a moment after you leave the bullet (3 seconds in the test, where it was 10 to 15).
- **A bullet it could fill nothing on is not read at all**, and **one value given to two properties** (the same day as Due and as Paid on) is offered under neither. A number inside a day ("Dec 3") is no longer offered as an amount.
- Tried in the real Logseq on six made-up bills; its answers held, one date mistake of before is gone.

### Changed in 0.63.1

- **A page's properties in the right sidebar can be hidden** (the owner, 7 December 2026: "allow properties to hide though as option, just not be default"). They still open by themselves, with nothing to press. With the pointer over the page, Logseq's "Hide properties" shows above them. Pressed, they stay hidden, with "Open properties" in their place, until you open them again.
- Tried in the real Logseq: open at rest, hidden by a press, still hidden seconds later, open again by a press.

### Added in 0.64.0

- **The writing model runs on the Mac's graphics chip** (the owner, 7 December 2026: "yes try the graphics chip"). Where Logseq gives a graphics chip that can work in half-size numbers, as Apple's chips can, it runs there, on a copy of the model made for it (about 570 MB). Press **Download** beside "Writing model" in Preferences, Writing, once: until then it runs on the processor as before, and once the graphics chip has read its first bullet, the processor's copy (618 MB) is let go. Where the graphics chip cannot run it, the processor is used from then on, by itself.
- The command "Auto-fill: is Qwen3 downloaded and running?" says which it runs on, and how many seconds a bullet takes.
- Tried in the test Logseq: on a graphics chip made in software (slow there, for whether it works: same answers as on the processor), and the Mac's copy run on the processor (same answers). How fast it is on a Mac is not known until it is tried there.

### Fixed in 0.64.1

- **Properties you hid on a page in the sidebar stay hidden after Logseq restarts** (the owner, 7 December 2026: "make it remember hidden after restart too"). Which pages you hid is remembered on your Mac; opening their properties again forgets it.
- Tried in the real Logseq: hidden, the plugin started again and the page opened afresh, still hidden; opened, then forgotten.

### Fixed in 0.64.2

- **No dash after a task's circle when it is opened** (the owner, 7 December 2026: "bullets are acting inconsistent", "dash is priority"). An empty value that Logseq puts before a bullet's words, an empty Priority there, is no longer drawn: the opened task shows its dot and circle as the shut one does.
- Tried in the real Logseq: an empty value before the words takes no room; the status circle still shows.

### Changed in 0.65.0

- **Done and Canceled tasks are no longer faded** (the owner, 7 December 2026: "don't fade out done or completed todos"): on pages, in Todo, in Relations and in tables, a finished task looks like any other. The switch "Finished tasks faint" is gone from Preferences. A past day on a finished task still stays plain, not red.
- Tried in the real Logseq: a Done and a Canceled task on a page, zoomed into, in the sidebar, in Relations and in Todo, all at full strength.

### Fixed in 0.65.1

- **A task opened in Relations no longer moves** (the owner, 7 December 2026: "the node moves"). With the days placed in front, a task with no day of its own slid a little to the right as it opened. Now its dot, circle and words stay where they were.
- Tried in the real Logseq: shut and opened, the three stand within a pixel of where they were.

### Fixed in 0.65.2

- **No "Show hidden properties" words in a task opened in a list** (the owner, 7 December 2026: "dont put the text here"). Opened in a row of Relations or Todo, it shows only the P and its dot, as everywhere else.
- Tried in the real Logseq: a task opened in Relations, the P and its dot and no words.

### Changed in 0.66.0

- **Preferences is sorted by what you are doing** (the owner, 7 December 2026: "the current tabs aren't enough or they don't capture things"): Search and moving around, Writing, Tags, Properties, Tasks, Pages, Look, Deleting, import and export, Upkeep and other apps, then Hidden menu items. The Calm look no longer holds twenty-two switches on unrelated things: its main switch is under Look, and each of its other switches stands with what it changes (the red overdue date and the time spent under Tasks, how properties show under Properties, the dot for free keys under Search and moving around, a page's title, pictures and tables under Pages). Suggesting tags by meaning and its model are under Tags; the rest of Auto-fill is under Properties. A switch standing away from its feature waits while that feature is off, and says where it is.
- Tried in the real Logseq: every Calm look switch stands once, with its picture; switched off there it still takes effect at once; with the Calm look off, its switches under Tasks say so.

### Added in 0.67.0

- **To tidy now checks whether your tags and properties hang together** (asked for 7 December 2026: "i need help with organizing and tidying ontology and properties and whether there is coherence"; all four ways). New groups on the Ontology page's To tidy:
  - **Tags that may be one**: two names for one kind ("Ticket" and "Tickets", one letter off, shortened, alike in meaning, or two tags whose bullets read alike), never on one bullet together. Make one opens the merge.
  - **Properties that may be one**: two properties of one kind whose names say the same once a word like "date" or "amount" is set aside ("Renews" and "Renews on"). Make one opens the merge.
  - **Tags that may stand in the wrong place**: most of a tag's bullets read more like those of a tag in another branch than like those beside it. Move puts it under that tag.
  - **Properties on the wrong tag**: a property every tag under a tag gives moves up to that tag; one only the bullets of one tag under it fill moves down to that one.
  - **Values that don't fit**: pages held under a property that must have a tag, without it (Tag them gives it), and a text property whose values are amounts or days.
  - Every press shows in History and the Undo arrow takes it back.

### Changed in 0.67.1

- **To tidy is laid out like History** (asked for 7 December 2026: "improve the interface take inspiration from other parts of ontology"). Every line has the same three columns: the tag or property, which opens its page; the press that mends it, saying what it will do ("Merge into # Bills", "Move under # Shopping", "Move to # Expenses", "Tag 2 pages # Club", "Add P Date") with the same picture History shows; and why, small and grey at the right. The long explanation under each heading is now one short line.
- History keeps a way back for a property moved and for pages tagged from To tidy, so their Undo works from History too; before, it said "no way back was kept". A merged value reads "Merged “Amex” into “American Express”".

### Changed in 0.67.2

- **To tidy's reasons stand right after the press**, not at the far right (asked for 7 December 2026: "the reasons on the right are too far from the names"); where a line has no press, right after the name.

### Fixed in 0.67.3

- **Merge… in To tidy opens its box again**, right under the line it was pressed on. The box was hidden on that tab, so the press showed nothing.
- **The merge's box counts and shows the right bullets.** It counted bullets in Logseq's Recycle too, and took its four examples from them, so it could show a count and no examples. Now it shows up to four of the bullets that change, each with the old tag struck through and the new one beside it. The merge itself still moves every bullet, those in the Recycle too.

### Changed in 0.67.4

- **The merge's box says "Use the other name"** (asked for 7 December 2026: "add Use the other name"), and in place of "links to the tag follow" it says what happens: "links to # Bills will point to # Bill payment" (asked: "What does links to the tag follow mean?"). Its count says how many are tagged.
- 0.67.3 was not published (GitHub did not start the release); its fixes come with this one.

### Changed in 0.68.0

- **To tidy is laid out anew** (asked for 7 December 2026: "the grey explanation lines under each heading are noise, remove them and the overall design is still unclear", and "yes" to the mock-up drawn with the plugin's own parts). The grey lines under the headings are gone. Each kind is a list with thin rules between its lines, as in the Properties tab. A line says the change once, "# Licence → # Licences", with its reason small and grey right after it, and its button at the end, in the look of Ontology's row of actions: Merge…, Move…, Tag…, Add…. The kinds with a button come first; those only to look at come after and show four lines until "more" is pressed.
- **Every button in To tidy shows what it would change before it changes anything** (asked: "are there example of what merge or move or tag would actually mean", then "yes"). A box opens under the line, as the tags' merge box does. Move… on a tag shows a few of its bullets with the old tag above struck through and the new one beside it, and which properties its bullets get or lose. Move… on a property shows which tags give it before and after. Tag… shows each page with the tag it gets. Merge… on two values shows the bullets holding the one that goes, and "Use the other name" swaps them. Add… shows a few bullets with what Auto-fill would read from each. Nothing is written until the box's first button is pressed.
- **Tags that may stand in the wrong place show up after you change notes too.** The list read the meanings of the bullets once and did not look again when they were read anew, so this kind could stay missing.

### Fixed in 0.68.1

- **To tidy no longer offers a Date property to a tag that already has a date and time property** (reported 7 December 2026: "saying date is on #email when I already have date and time property"). A property for a day and a time counts as one for the day.

### Added in 0.69.0

- **Not this, in To tidy** (asked for 7 December 2026: "how do you say no to something", then "yes build it"). Each box has Not this beside Cancel; a line with no button of its own shows Not this when the pointer is on it. The line goes and stays away in this graph. Everything said no to is listed last, under "Said no to", each with Bring back.
- **The tag's properties on Tags can be put away** (asked: "allow the propertiy area hide/show"). Hide properties, beside the line that adds, puts them away and the outline takes the whole width; Show properties brings them back. It is remembered.
- **Move values… is in the row of actions on Properties** (asked: "the move value doesnt make sense on tag section and should only appear when items are tagged"). It is no longer at the top of the page, on Tags, or on a tag's right-click menu. Tick a property and it appears beside Rename, opening with that property as the one the values come out of.
- **The Move values box no longer lets the outline slide beside it.** Open on Tags, it left room at its side, and the outline and the tag's properties were squeezed into it, one over the other.
- **A tag's name in a narrow area breaks between words, never inside one**, with its count on the next line when it has to (it read "Insuranc e" with the properties put away).

### Changed in 0.69.1

- **The "In the sidebar" button is gone from Ontology's page** (asked for 7 December 2026: "remove \"In the side\""). The command Ontology in the sidebar still opens it in the sidebar.

### Changed in 0.69.2

- **Not this is on every line of To tidy**, beside its button, when the pointer is on the line (reported 7 December 2026: "I cannot say no or not this for tags it views as similar"). Before, a line with a button had it only in the box the button opens.

### Changed in 0.70.0

To tidy makes fewer wrong suggestions (asked 7 December 2026: "what would help this understand the decision so it doesn't make mistake?", then "yes build 1 and 2"):

- **Never across the top of your tree.** Two tags that sit under different top tags (one under a top tag for work, say, and one under a top tag for home) are no longer offered as one to merge, and a tag is no longer offered a move from one top branch into another. Your own split of the tree is taken as meant.
- **Not this is remembered as a lesson.** Saying Not this to two tags offered as one also keeps away other pairs between the same two parent tags; saying it to a move keeps away moves of that tag's neighbours to the same place. Bring back, under "Said no to", undoes the lesson too.

### Changed in 0.70.1

- **Tags spelled alike but used for different things are no longer offered as one** (asked 8 December 2026: "yes build the spelled-alike check"). Before suggesting that two tags one letter apart, or one the plural of the other, be merged, To tidy now looks at what their bullets are about: "Contact" on phone numbers and addresses and "Contract" on agreements stay two. Where a tag has only one bullet, the names alone still decide.
- **A box from To tidy no longer shows at the top of the page.** When the list was drawn again just as a button was pressed, the box lost its line; the list now waits until the box is shown.

### Fixed in 0.70.2

- **On Tags, putting the properties away no longer spreads the outline to the two edges of the page** (the owner's picture, 8 December 2026: "they are too far apart even though it is wide mode"). The tags stay where they stood beside the properties; only where more top tags fit once the properties are away does the outline use the room, and then still together at the left.
- **The properties slide in from the right and out to it** when "Show properties" and "Hide properties" are pressed (asked the same day: "make the properties pane have motion as it comes in and out"), quickly, and not at all where the Mac is set to reduce motion.

### Changed in 0.70.3

- **On Tags, with the properties put away, the tags stand in the middle of the page** (the owner, 8 December 2026: "no they should be centered then can move to the left"), as far apart as beside the properties. When "Show properties" is pressed they glide to the left and the properties come in after them; "Hide properties" lets the properties go and the tags glide back to the middle.

### Fixed in 0.70.4

- **The lines from a chosen tag now move with the tags** when the properties come in or go (the owner's recording, 8 December 2026: "the lines don't move with the tags, there is a delay"). They stayed behind and jumped after; now they glide with the tags, and the tags keep their width while they move.

### Fixed in 0.70.5

From the review of the whole plugin, 8 December 2026:

- **A bullet with a new tag typed in its words no longer gets a second tag named by a code.** When such a bullet was left and the plugin made a page's name in it a link (Auto-link names), it wrote the words back and Logseq read the tag as the name of a new tag: the bullet got a tag like "6b177abc-…" beside its own, and that tag showed in Ontology. Now Auto-link names leaves a bullet with a tag in its words as it is, and wherever else the plugin writes a bullet's words back (merging tags, Alfred), a tag is written by its name and checked after. A tag of this kind made before this release can be deleted from Ontology: it holds nothing of yours.
- **Untagged pages says "S accept the suggested tag"**, not "take".
- **Preferences shows each feature as it now is**: the graph switcher as the list it became, Calm look's properties in their own type beside their values as on a page, and Delete in red in the menus.
- **The Writing model's words in Preferences have room**: its menu is no wider than a text field, so the words beside it are no longer squeezed into a narrow column.
- **Diagnostics in Preferences no longer starts its description with its own name again.**

### Fixed in 0.70.6

From the second, fuller pass of the review, 8 December 2026:

- **A page of the plugin's own opens at once from another one.** Going from one to another (Recycle list to Todo, Todo to Ontology, Ontology to Untagged pages), the page left stayed on screen over the new one for two seconds. Now the new one shows as soon as it is drawn, in about a third of a second.
- **A tag brought back from Deleted-page backups is a tag of your own again.** It came back as one that belonged to the plugin, so Ontology, To tidy and the lists of tags left it out. A tag brought back before this release still has that fault: delete it and bring it back again.
- **The wheel over the key sheet scrolls only the sheet**, never the page or the sidebar under it.

### Fixed in 0.70.7

From a stress test asked for on 8 December 2026 ("rock solid"), run on a made-up graph of 2,700 pages and 20,000 bullets:

- **Words you type are no longer lost when you go straight back into a bullet.** Left with a page's name in it, a bullet gets that name made a link (Auto-link names) a moment later. Gone back into within about a second, the words then typed could be written over by that link: in 5 of 16 tries on the large graph. Now the link is written only if the bullet still holds exactly what you left and you are not writing in it, checked right before the write; otherwise it waits until you next leave the bullet. The same holds for a web address made a link (Certain values).
- **Opening a page costs less on a large graph.** While the page you left stays on screen until the new one is drawn, the plugin made the browser measure the whole page again on every small change Logseq made while drawing: about a third of a second each time a page was opened. It no longer does; the old page still stays exactly in place until the new one is ready.

### Fixed in 0.70.8

More from the stress test on a made-up graph of 20,000 bullets (the owner, 8 December 2026, asked whether to go on with speed on large graphs: "yes"):

- **Search keeps up with your typing on a large graph.** Each letter typed started a reading of its own, and on a large graph one reading takes longer than the gap between two letters: they piled up, the list showed answers to half-typed words, and the answer to the whole word came 2 to 3 seconds after the last letter, sometimes not within 3.5. Now one reading runs at a time and the next is for the words as they stand by then, so the list goes straight to the answer for what you typed: 0.9 to 1.8 seconds after the last letter on that graph, at once on a small one. Every list of the plugin reads this way.
- **The quick Search no longer opens small and then grows.** Where its first list came late (a large graph), the box showed 95 high for a moment and then jumped to its full height. It now opens at the height it had the last time, kept on this Mac; the very first time on a Mac it may still grow once.

### Added in 0.71.0

Asked for by the owner on 10 December 2026:

- **Search finds files.** Type what kind of file it is, or its type, or both: **files**, **pictures**, **documents**, **videos**, **audio**, or **pdf**, **docx**, **pages**, **png**, **mp4** and so on ("add ability to search for files in search, as simple as `pdf` or kind and type, use both"). "documents" covers every kind of document, PDFs among them; "documents pages" only Pages files. Other words narrow by the file's name: "pdf invoice". Each file's row has a small drawing of its kind where the bullet is, and its type after its name. In the quick Search and in the sidebar's.
- **OR, NOT and quotes in Search**, a simple version ("add boolean search … it can be a simplified version"). `rent OR loan` finds either; `rent -draft`, or `rent NOT draft`, leaves out what holds "draft"; `"car loan"` finds the two words together. OR and NOT count only in capitals, so "or" and "not" in a sentence stay plain words. No brackets.
- **The left sidebar: a right-click on a row opens Logseq's list of what the top rows show**, at the pointer, with Ontology and Todo in it ("remove the show / hide button above Journals. Just have a right click"). The button that faded in over Journals is gone.
- **To tidy shows the bullets a line is about.** A line with bullets behind it has a small arrow at its left: a press unfolds them under the line, another puts them away ("show the bullets you are referencing … below you just unfold").
- **Every line of To tidy that can be acted on has a press**: Tags used only once, Unused tags and Unused properties have **Delete…**, Properties rarely filled in has **Take off…** (the property comes off the tag; bullets that filled it in keep what they hold). "Text properties that hold numbers or dates" still has only Not this: turning a text property into a number or date one is not built.
- **To tidy asks before it changes anything, and says what it did.** Each press opens a box under its line that says what will change; after yes, the message at the bottom says what was done and that History takes it back. Not this says where the line went.
- **Nothing in To tidy waits for the pointer** ("don't have things appear on hover. always have them"): Not this and each line's press are always on show.

### Changed in 0.71.0

The owner, 10 December 2026:

- **A day of two figures fits in the left sidebar.** "10" before Journals stood as 1 over 0; it is now on one line, a little smaller.
- **No arrow before what a folded bullet says is under it** ("remove the arrow").
- **One drawing for every document, a PDF too: a rectangle with ¶** ("combine pdf and documents into one icon. rectangle with p for paragraph"). The word "PDF" is gone. **A video is a play triangle alone.** A picture and any other file have small drawings in the same line. A text, Word, Pages, spreadsheet or slides file counts as a document; before, only a PDF was told apart from "a file".
- **To tidy's headings say what they list.** "Tags that may stand in the wrong place" is **Tags that may belong under another tag**; "Properties your bullets keep saying" is **Properties worth adding to a tag**; "Values that don’t fit" was two things and is now two lists, **Pages missing the tag their property expects** (a page is held under a property that expects pages of one tag, and does not have that tag) and **Text properties that hold numbers or dates**; and **Possible duplicate tags**, **Possible duplicate properties**, **Properties that may belong on another tag**, **Unused tags**, **Tags used only once**, **Properties rarely filled in**, **Unused properties**. The reasons after each line are in plainer words too ("nearly the same spelling", "filled in on 1 of its 11 bullets").

### Fixed in 0.71.0

Reported by the owner, 10 December 2026, with a picture of a suggestion standing under an empty bullet ("Esc does not clear"):

- **A suggestion under the words you are writing goes when it should.** It stayed under the bullet after you deleted all its words, after Escape, and after Return had taken you to the next bullet. Now it goes at once when the bullet is emptied, and as you leave the bullet by any way. A bullet with no words gets no suggestion.

### Changed in 0.72.0

The owner, 10 December 2026, asked which way To tidy should show a line's bullets: "the side panel could show much more bullets. go with that. the width can be bigger than the tags page since tidy up is just one column".

- **To tidy shows a line's bullets in a panel at the right.** Press the arrow at the left of a line: the line is lit and its bullets open beside the list, in a panel that scrolls by itself, twenty-five of each list before "Show more". Another line's arrow shows that line's bullets instead; the × at the panel's top, or the same arrow again, shuts it. The panel is wider than the one on Tags: two fifths of the page, up to 600. In a wide window the list keeps its width and nothing in it moves; in a narrower one the list takes what is left, and each line's reason goes under its names so it reads whole. In 0.71.0 the bullets unfolded under the line; they still do in the right sidebar, where there is no room beside the list.

### Changed in 0.72.1

The owner, 10 December 2026: "having a chevron at the left side seems like it would unfold. at something on the right side end".

- **To tidy's press that shows a line's bullets stands at the line's right end**, after Not this: a small panel mark with how many bullets the line is about ("6"). It opens them in the panel at the right, lit while they show. The arrow at the left of each line is gone from the page; in the right sidebar, where the bullets do unfold under the line, it stays.

### Added in 0.73.0

The owner, 10 December 2026: "it would be nice though that when I type `type:` or `kind:` the file formats appear and I can type to select one. Searching withing files would be good. fix 4".

- **Search finds files by the words inside them.** Type a word written in a PDF, a Word, Excel or PowerPoint file, a Pages, Numbers or Keynote file, an OpenDocument, RTF, EPUB, web page or plain text file: the file is found, after the lines that hold the word, with its type after its name and the words around it. Each file is read once, in the background, the first time Search is opened (a graph with many files takes a while the first time), and what was read is kept on this Mac, so later only new files are read. Nothing leaves the computer. PDFs are read with Logseq's own PDF reader.
- **`type:` and `kind:` in Search offer the file types and kinds.** Type `type:` and the types your files are (pdf, docx, png…) stand under the line, the most used first; type letters to narrow them (`type:p` offers pdf, pages, png), and Tab or Return takes the lit one. `kind:` offers pictures, documents, videos, audio and other. Once taken, only files of that type or kind are found, and other words narrow them by name or by the words inside: `type:pdf lease`. In the quick Search too.
- **Every To tidy line says how many bullets it is about**, at its right end, "Pages missing the tag their property expects" too, which said nothing.

### Changed in 0.73.1

The owner, 10 December 2026, asked which key goes from the popup Search to the sidebar's, then: "can you add that to the the other shortcut hints".

- **The popup Search's hints now say the key to the sidebar's Search** (⌘⇧K at first, or the one set in the plugin's settings) as "⌘⇧K full search", on the one line with the others. It was there as a longer line of its own under them, easy to miss and on a small window cut off. The words typed go along to the sidebar's Search.

### Fixed in 0.73.2

The owner, 11 December 2026, with a picture of the popup Search's hints reading "MOD-SHIFT-K full search": "it doesn't work and it shows mod+... also cmd-shift-k opens up logseq native search if you do it when popup search is snot there".

- **The Search key works when written with dashes** ("mod-shift-k", "Cmd-Shift-K"), as the plugin's settings held it on the owner's Mac. It was read only with plus signs, so no key was set: the hint showed the setting as written, and Cmd-Shift-K ran Logseq's own search. Now it opens the sidebar's Search and closes it again, takes the words typed in the popup Search along, and the hint reads ⌘⇧K.

### Changed in 0.73.3

The owner, 12 December 2026, asked for a new name, chose "Nodus" (Latin for a knot: a node, with everything tied to it), and said "yes rename it to Nodus".

- **The plugin is called Nodus.** Logseq's plugin list, the notices the plugin shows, the diagnostic report and the Alfred workflow's words now say Nodus instead of Logseq Plugin. Nothing else changes: the settings, the keys and everything you have set stay as they are, because the plugin's inner id is the same.

### Changed in 0.73.4

The repository is now called nodus on GitHub, to match the plugin's new name, and the plugin's own address (in its package file, the diagnostic report and the Alfred workflow) says so. Nothing changes in how it works; the old address still leads to the new one.

### Changed in 0.73.5

The owner, 12 December 2026: "the plugin id still says logseq-plugin", then "yes change".

- **The plugin's id is now nodus**, as its name, so Logseq lists it as a new plugin called Nodus. What follows from that: the settings start again from the defaults, the keys given to its commands and its pinned toolbar buttons are set again, and the old copy stays installed until you remove it (turn it off first, or the two draw on the page together). Copies kept before a delete in the last 30 days stay with the old copy. The Alfred workflow now asks the plugin by its new id, so it needs the new workflow installed. Not tried in a real Logseq here: it would not start in the cloud this time.

### Added in 0.74.0

The owner, 12 December 2026, of Quiet, the menu bar app for focus sessions: "quiet is all about the experience, not the setup", then "make adjustments to nodus plugin to make it connect and have a setup".

- **Focus in Quiet** starts a focus session in Quiet from a bullet or a page: in the command palette, a bullet's menu and a page's menu. The bullet's words become the sentence Quiet starts from ("For the next 50 minutes, I'm going to …"), and Quiet opens its start window filled in; nothing starts until Begin is pressed there.
- **The setup is four properties of your own**, made like any other by typing their names on a project's page or on a bullet: **Focus minutes**, **Focus apps** (names, such as Safari, Terminal), **Focus sites** (such as github.com) and **Focus opens** (web pages, files and folders by their path, such as ~/Documents/Book). A value can list several, one to a line or after commas. The page's and the bullet's apps, sites and opens go together, so a project's page holds what every session of it needs and a task under it adds its own; the bullet's Focus minutes comes before the page's. Web addresses written in the bullet open too.
- Quiet opens each in a session app (a folder in Terminal when Terminal is one), and Tessera tiles them. Nothing is written to the notes. Needs Quiet 0.6 or later.

### Changed in 0.75.0

The owner, 12 December 2026, of the four Focus properties of 0.74.0: "that is odd properties to add to a project page", then "This is getting unwieldy" and "yes, cut it down".

- **Focus in Quiet sends only the words.** The bullet's words, or the page's name, become the sentence Quiet starts from, and you choose the apps in Quiet's own window. The Focus minutes, Focus apps, Focus sites and Focus opens properties are no longer read: any you added can be deleted. Needs Quiet 0.6.1 or later.

### Fixed in 0.75.1

The owner, 13 December 2026: "the tag and property suggestions aren't very good", then: wrong tags, wrong values, the plain ones missed, and too much. Ten everyday bullets were written in the test Logseq to see where; these four were at fault.

- **A bullet that calls a tag by its name is offered that tag.** "Called the plumber…" is offered Call, "Cancelled the magazine…" Cancellation, "Email from…" Email, in any form of the word. Before, these were offered nothing unless earlier bullets had taught it.
- **The longer name wins.** "Paid the electricity bill" is offered Bill payment, not Bills: "bill" is part of the longer name the words say. A word that only describes the next is not read as a tag ("car" in "car insurance").
- **"Like last time" no longer copies from a bullet that only shares an account.** A gym's bill paid from the same account as the internet bill was offered the internet company as who charged it. Now a value is offered from earlier bullets only where the newest two that name the same thing agree.
- **"Paid on the 15th" is the 15th that went**, not the one ahead: a payment written on the 13th was given a day two days away.

### Fixed in 0.75.2

The owner, 13 December 2026: "test it with EmbeddingGemma and Qwen3 0.6B and the writing model". About 180 made-up bullets were added to the test Logseq and every reading run with each model.

- **Where the words and the meaning name different tags, the meaning's tag is offered.** Before, nothing was offered then. With EmbeddingGemma the tag by meaning was the bullet's own 75 times in 76, the tag by its words 17 times in 26, and every bullet where the two differed was the meaning's. "Settled the water bill, $90" is now offered Bill payment, "A letter came from the tax office about the return" Correspondence.
- **"Called off" is not a call**, and the last word of a name ("Northwind Bank") is not taken for the kind of thing the bullet is about.

### Fixed in 0.75.3

The owner, 13 December 2026: "can your prompt be improved to be more aligned with liquid's model". Two newer small models (LFM2.5 350M and 1.2B, from Liquid AI) were tried as the writing model on 56 made-up bullets and are not used: Qwen3 still chose better. What the trial found instead was a better way to ask.

- **The writing model picks the wrong value about half as often.** Where a bullet names two amounts, two days or two people ("Budget 800, spent 530", "Jonas sent the contract to Priya"), Qwen3 now chose the right one 90 times in 99 on made-up bullets, against 80 before. It is asked the way Liquid's models are trained: as a form to fill in, each property allowed only the values the bullet names.

### Changed in 0.75.4

The owner, 13 December 2026: "I found embeddinggemma not useful and overly tagging", then "back to the small model".

- **Tags are suggested with the built-in model again.** Where EmbeddingGemma was picked, the plugin goes back to the built-in model once, by itself. EmbeddingGemma stays in the menu, and what was downloaded is kept, so picking it again takes it up at once.
- **Where a bullet's words name one tag and its meaning another, nothing is offered again**, as before 0.75.2: offering the meaning's tag then made more tags, not fewer.

### Added in 0.76.0

The owner, 13 December 2026: "yes add the 2B as a second choice", after MiniCPM5 2B chose right 97 times in 99 on made-up bullets where Qwen3 chose 90.

- **A second writing model: MiniCPM5 2B.** Pick it under "Writing model" in Auto-fill's settings. It chooses better where a bullet names two amounts, two days or two people ("Budget 800, spent 530", "Jonas sent the contract to Priya"). It costs more: about 1.8 GB to download, about 2 GB of memory while it reads, and about three times as long a bullet. It runs only on a graphics chip that can do half-size numbers, as Apple's chips can; where it cannot run, the plugin says so and Qwen3 is the one to pick. Only the model picked is kept on the Mac: once one has read a bullet, the other one's files are let go.
- The command that says whether the writing model is downloaded now names the one picked.
- **Picking a writing model now starts its download at once**, with the bar, as the setting says; switching it to Off lets go of its memory at once. Before, Logseq's way of telling the plugin about a changed setting hid the change, so the Download button had to be pressed.

### Added in 0.77.0

The owner, 14 December 2026: "yes add the command", to see how fast MiniCPM5 2B is on another Mac (an M5) without a copy of the code.

- **A command that times the writing models on this Mac.** In the command palette, **Auto-fill: Time the writing models on this Mac and copy the results** has Qwen3 and then MiniCPM5 2B read 56 made-up bullets, and copies how long a bullet takes with each and how often each chose right, to paste to a language model. About five minutes. A model that is not downloaded yet is downloaded for it and removed again afterwards, so what you picked stays as it was. Nothing of your notes is read and nothing is written.

### Changed in 0.78.0

The owner, 14 December 2026: "make MiniCPM5 2B the first choice", after it read a bullet in under half a second on an M5 (0.43 s; Qwen3 0.20 s), choosing right 97 times in 99 on made-up bullets to Qwen3's 88.

- **MiniCPM5 2B is now the first writing model.** It stands first under "Writing model" in Auto-fill's settings, and pressing Download with nothing picked picks it. On a Mac whose graphics chip cannot run it, Download picks Qwen3 as before. A model you already picked stays picked: to change, pick MiniCPM5 2B in the menu.

### Changed in 0.78.1

The owner, 14 December 2026: "emails shouldn't have this. propose a different icon than the arrow for regular external links, but that still shows movement but with an email", then "1, envelope with ↗".

- **An email address looks like a link, with an envelope after it.** It is in the text's own colour and underlined, as web links are, instead of Logseq's blue, and a small grey envelope carrying the web link's arrow follows it, in bullets and in properties.

### Changed in 0.78.2

- Deleted-page backups use Logseq’s local graph ID so similarly named graphs keep separate backup lists. Older name-based copies remain on disk outside the new list.
- If a save stops after writing a complete copy, Nodus can finish updating the backup list the next time it reads it.
- New deleted-page backups expire after 7 days instead of 30. Cleanup runs when Nodus starts with the graph open or when you open its backup list.

### Added in 0.79.0

- In **Nodus Preferences → Writing → Start a link**, click **Link shortcut** and press a combination such as Ctrl+Shift+L or a function key such as F18. Choose a shortcut your Mac and Logseq leave free. No shortcut is assigned by default. You can also press and release Hyper to assign it. Press Backspace in the field to clear the shortcut.

### Changed in 0.80.0

- Nodus no longer bundles or downloads neural models. This removes MiniLM, both ONNX runtimes and the optional model controls.
- Auto-fill still uses grammar, links, word patterns, nearby notes and feedback. It starts fresh with local scoring and ignores earlier pending suggestions. Existing note values and previously downloaded files are left alone.
- Ontology still checks spelling, abbreviations and property usage. Suggestions based on comparing the meaning of notes are gone.

### Changed in 0.81.0

The owner, 16 December 2026: "I have begun to trim nodus. i want to go further", then, from a page of seventeen features that could still go, each with its picture from Preferences: "Cut 1, 2, 5, 10, 13".

- **Auto-fill test is gone.** The command that read your filled bullets and copied counts was made to compare the writing models, which went in 0.80.0. Auto-fill still learns how sure to be from what you press, and from the bullets an earlier test kept on this Mac.
- **Diagnostics is gone.** Its command and everything that kept watch for its report all day: the timing of every read, the record of the heading and task keys, and where each message came from.
- **"Update itself" is gone from Preferences.** A new release comes in when you press u p, or from Logseq's plugins page, as it did with the setting off.
- **Alfred is gone**: the plugin's side of it and the workflow kept with Nodus. Search, Todo and Export work as before inside Logseq.
- **Side-by-side pages is gone.** ⌘-click on a link is Logseq's own again; Shift-click still opens the page in the right sidebar.
- Nodus is about 1,900 lines (8%) smaller, besides the Alfred workflow, and Preferences lists four features and one option fewer.

### Changed in 0.82.0

The owner, 16 December 2026, after 0.81.0: "Also remove 17", Focus in Quiet on the page of features that could still go.

- **Focus in Quiet is gone**: the command, and its line in a bullet's and a page's right-click menu. Quiet itself is not touched; start a session from Quiet as usual.
- In Preferences, the last group is now called **Upkeep**, since no other app is left in it.

### Added in 0.83.0

The owner, 16 December 2026: "create a set of different approaches and statistical methods to associate meaning with tags, then test them over a large sample size, then we will compare results", "the notes should be a mix of short, medium, long", and, asked whether to release the command once to run on their own notes and take it out again afterwards, "yes release it once".

- **A command, for once, that compares ways of telling a bullet’s tag on your notes.** In the command palette, **Tags: Compare the ways of telling a bullet’s tag on my notes and copy the counts** takes your newest 3,000 tagged bullets, hides each one’s tag in turn, and has eleven ways guess it, each having learned from the other bullets. It copies how often each way was right first time, right among its first two, and how many bullets it was sure enough of to tag by itself, for short, medium and long bullets apart, to paste to a language model. Counts only: no words of your notes, no names of tags or pages. Nothing is written. A few minutes; Logseq stays usable meanwhile. It goes again in a later release, once its counts are in.
- On public notes (forum comments, short requests and emails, 23,694 in all), putting all the ways together named the right tag first for 47, 93 and 74 in 100; the way the plugin tags today for 5, 33 and 39, as it stays quiet when unsure. Long notes were the easiest, short ones the hardest.

### Changed in 0.84.0

The owner, 16 December 2026, pasting the counts of 0.83.0's command, which was released to be run once ("yes release it once").

- **The command that compared ways of telling a bullet’s tag is gone again.** Its counts are in. Nothing else changes.
- On your notes (117 tagged bullets under 10 tags), the best ways named the right tag first for about 74 in 100, the way Auto-fill picks a tag today for 27. The best of them, which learns how far each word and each bit of a word points to each tag, was sure enough to tag 59 in 100 by itself, keeping to 9 right in 10; Auto-fill’s way today, 12.

### Added in 0.85.0

The owner, 16 December 2026, after comparing the ways of telling a bullet's tag on their own notes: "so what works best?", then, asked whether Auto-fill should suggest tags the best way, only where it is right 9 times in 10, "yes build it".

- **The tag offered to a bullet with none is now learned from your own tagged bullets.** Each word, and each bit of a word, learns how far it points to each of your tags. On your notes this way named the right tag first for 74 in 100 bullets, where Auto-fill's old way got 27. A tag is offered only where it is sure enough to be right 9 times in 10 on your own bullets: on your notes, that was 59 bullets in 100, against 12 before. The suggestion says which of your words pointed to it. It is still only offered, never put on by itself.
- Where it is not that sure, the old way's tag is offered only when the new way agrees, when the tag is too new to have been learned (fewer than five bullets), or when your words name the tag ("Called the dentist" still gets Call).
- It learns quietly in the background a few seconds after Logseq starts, then again every ten minutes or so if your tags have changed, in small pieces so typing never waits. For your notes that takes well under a second.

### Added in 0.86.0

A folded bullet's summary now counts emails too: an envelope with the number of bullets tagged Email under it, at any depth, counted the way unfinished tasks are (the owner, 16 December 2026: "we should at emails as part of the items to count", then "Bullets tagged #Email"). The tag is found whatever its capitals, and a tag under Email counts as well. Preferences' picture of the folded summary shows it.

### Changed in 0.87.0

The owner, 16 December 2026, after 0.85.0 kept the old way as a fallback: "I don't like the old ways tag system".

- **A tag is now suggested only by the way that learns from your own tagged bullets**, and only where it is sure enough to be right 9 times in 10. Where it is not that sure, no tag is offered.
- The old way is gone: a tag offered because your words name it ("Called the dentist" was offered Call), because the amount and names you typed fit its properties, or because of words that often came with it. A tag your bullets have taught still comes; "Called the dentist" gets Call only if your Call bullets taught it.
- Tag suggestions the old way had left waiting under your bullets are cleared.
- A tag needs at least five bullets before it is suggested.

### Added in 0.88.0

The owner, 16 December 2026, asked whether the new tag suggestion had settings of its own: "yes give tags their own switch".

- **Tag suggestions have their own switch: "Suggest a tag", in Preferences under Auto-fill.** It is on to start with. Switch it off and no tag is suggested, while your properties are still filled as you leave a bullet.
- The two work apart: with "Fill as I leave a bullet" off and "Suggest a tag" on, a tag is still suggested; pressing it puts the tag on and fills nothing.
- Auto-fill's description and its picture in Preferences now say that it suggests a tag too.

### Changed in 0.89.0

The owner, 16 December 2026: "It is not that very good at filling in the properties. create proposals that don't use LLM", then, offered six ways: "Compare all seprately first to see, then, if needed, we can combine them to complement each other. get rid of the current system of filling properties first".

- **Auto-fill no longer fills your properties.** The old way of reading a bullet's words to fill its properties is gone, with its two switches in Preferences ("Fill as I leave a bullet" and the one for the menu) and its command. Auto-fill now only suggests a tag, as before with "Suggest a tag".
- **A new command, to run once: "Auto-fill: Compare the ways of filling properties on my notes and copy the counts".** It tries six ways of filling properties, none of them a language model, on your own tagged bullets: each value you filled is hidden in turn and every way guesses it. Nothing is written. The counts (no words, no names) are copied for you to paste back. It will be taken out again once the counts are in.
- The plugin is smaller: the sentence reader and the word lists it carried are gone.

### Changed in 0.90.0

The owner pasted the counts from the comparison of ways of filling properties, the day 0.89.0 came out.

- **The command "Auto-fill: Compare the ways of filling properties on my notes and copy the counts" is taken out**, as it was meant to be run once.
- What it found on your notes: only about a quarter of your values are written in the bullet's words. The best two ways (copying from the most alike bullet, and learning which words point to which value) each got about 3 in 10 right, and none was ever sure enough to fill a value by itself. Auto-fill still fills nothing.

### Added in 0.91.0

The owner, 16 December 2026, on a page of ideas for Todo: they wanted to keep tasks where they were written and still see them by project, and to gather the ones they want to work on now. They chose how a task joins a project ("all of them"), that Now is a pick and not the Doing status, a checkbox Now that is unticked once the task is done, an easier way than the right-click (the word at a line's end, and n), and the word "Now" for it.

- **Projects without moving tasks.** A page or bullet tagged Project is a project. A task belongs to it when it has it under the property Task of, sits anywhere under it, or links it in its words. **By project**, in the second word's menu, lists each project with its tasks, and those of none under No project.
- **The project under a task.** In the other groupings a task's small grey line now says its project in place of the page it sits on (not again where its words already link it).
- **Project… in a task's right-click**, your projects the most used first; it puts the task under Task of, which is made the first time. Typing "for kitchen" in the line at the top puts the new task in Kitchen repaint, said at the line's right before Return, as a day is.
- **Now.** The tasks you pick stand together in **Now**, at the top of every grouping, each with its project, whatever their status. With the pointer on a task the word **Now** shows past its day: press it to add the task, press it again (blue) to take it out. The key **n** does the same, for the task under the pointer or the tasks selected on a page. It is a checkbox Now on the task, out of sight on the bullet, and finishing the task unticks it.
- **Now only**, at the foot of the first word's menu (All open), lists only Now.
- Checks: a new check in the real Logseq makes a project with a task under it, one under Task of, one linking it and one with none, groups them by project, puts two in Now with the word and with n, finishes one and finds it out of Now, and reads the project said after "for".

### Added in 0.92.0

The owner, 16 December 2026, asked how to treat a tag like Product Return, a project in practice but placed elsewhere in their tree; a second parent would have mixed its properties, so: "should we just add Project as binary to tags properties so that is independent even of Todo plugin?", and the name "Is project".

- **Is project.** A checkbox you can tick on a tag's page: every page of that tag (and of the tags under it) then counts as a project in Todo, where the tag stands in your tree, with no second parent and no new properties on those pages. Ticked on a single page or bullet, that one is a project.
- **Is project: tick or untick this page** in the command palette ticks the page on screen, or the bullet selected. You can also add the property by hand. It is in your notes, so it holds without the plugin.
- Task of now takes any project, not only those tagged Project.
- Checks: a new check in the real Logseq ticks a tag of its own and a lone page with the command, and finds a task on that tag's page and a task naming the lone page each in its project.

### Added in 0.93.0

From a report on filling properties without a language model: a value can only be found where it stands, so first see where yours stand.

- **A new command, to run once: "Auto-fill: Count where my filled values came from and copy the counts".** For every value you filled on a tagged bullet it says where it could have been found: in the bullet's words, a page the bullet links, its parent, a bullet beside it, the journal day, a value you used before, or nowhere. It also counts what is filled and empty, and how often a repeated value is the one you used last or the most common one. Nothing is written. Only counts are copied (no words, no names; tags and properties are "tag 1", "property 3"), for you to paste back. It will be taken out again once the counts are in.
- Auto-fill itself is unchanged: it suggests a tag and fills nothing.

### Added in 0.94.0

The owner, 16 December 2026: "Can we add a subtitle to bullets so they are always seen like in workflowy?", to be reached with a modifier and Return, looking like Workflowy's, staying when folded, with no name before it and in a plain face.

- **A note under a bullet.** While writing a bullet, **Ctrl-Return** puts you in its note; Ctrl-Return again takes you back to the bullet's words. Return in a note starts a new line of the note, as in Workflowy. A note you leave empty goes away.
- The note is the bullet's second line: smaller, grey, in the same face as the bullet's words, with no name before it, right under the words. It stays when the bullet is folded; a press on it there opens the bullet for you to write in the note, and folds it again once you leave.
- It is kept as a property called **Note**, made the first time you write one, so your notes stay in your graph without the plugin.
- Checks: a new check in the real Logseq writes a two-line note with Ctrl-Return and Return, goes back, finds it with no name and smaller under the words, folds the bullet and finds it still there, and leaves an empty one that goes.

### Changed in 0.95.0

The owner pasted the counts of where their filled values came from, the day 0.93.0 came out.

- **The command "Auto-fill: Count where my filled values came from and copy the counts" is taken out**, as it was meant to be run once.
- What it found on your notes: about 4 in 10 of your values stand nowhere else, so nothing could have guessed them. About 2 in 10 are written in the bullet's words, 1 in 10 is a page the bullet links, and the rest are mostly the same as in a bullet beside it, the journal day, or a value used before. Auto-fill still fills nothing.

### Added in 0.96.0

The owner, 16 December 2026, of the three ideas the last count favoured: "Yes, test them".

- **A new command, to run once: "Auto-fill: Test three ideas for filling on my notes and copy the counts".** It goes through your tagged bullets in the order you wrote them and, for each, guesses its properties from the earlier ones alone: by reading what is written, by copying from around the bullet (a page it links, the bullet beside it, the journal day), and by telling first whether a property is filled at all. Nothing is written. Only counts are copied, for you to paste back. It will be taken out again once the counts are in.
- Auto-fill itself is unchanged: it suggests a tag and fills nothing.

### Fixed in 0.96.1

- **A bullet's note stands right under its words**, above the line of its other properties, and no longer flickers when you show all of a bullet's properties. While you write in it, the line of properties steps aside so the note stays where it was.
- It stays called **Note** (the owner, 16 December 2026: "actually just do Note").

### Changed in 0.97.0

The owner pasted the counts of the three ideas for filling, the day 0.96.0 came out.

- **The command "Auto-fill: Test three ideas for filling on my notes and copy the counts" is taken out**, as it was meant to be run once.
- What it found on your notes: reading what is written and copying from around the bullet, together, guess right first for 38 in 100 of your values, against 15 for copying the nearest earlier bullet. Leaving text properties out, it is 50 in 100. Auto-fill still fills nothing.

### Changed in 0.98.0

The owner, 16 December 2026: "enter should go and create a new bullet. If I want to add a new line, ill use shift-enter like the common hotkey".

- **Return in a note now starts the next bullet**, with the caret in it: the first bullet under it when it shows bullets under it, otherwise the next one beside it, as Return does at the end of a bullet's words.
- **Shift-Return adds a new line to the note.**

### Added in 0.99.0

- **A tagged bullet is offered what its empty properties may hold** (the owner, 16 December 2026: "Yes, build it"). A second after you stop typing, and after you leave the bullet, guesses for its pages, numbers and dates stand by its words, dashed. Press one to put it in, × to leave it for good, or Option-Return while writing to accept all. Nothing is filled by itself.
- The guesses come from the words, a page the bullet links, the journal day, or what the bullet beside it or above it holds. Which of these to trust is learned from the bullets you filled yourself. Rest the pointer on a guess to see where it came from.
- Text properties are left out: they could hardly ever be guessed. A switch in Preferences, under Auto-fill: **Suggest pages, numbers and dates**.
- Fixed: suggestions that go under the words stand at the edge of the words, as while writing, not a little to the right.
- Checks: 6 new checks of the deciding pieces (`test/around.test.js`) and one in the real Logseq.

### Fixed in 0.99.1

- **A bullet's note stays where it is** as you open it, write in it and leave it (the owner, 16 December 2026, with a recording: "the subtitle on a node is extremely buggy"). It rose as it was opened and stood a little to the right as it was left, and the line of other properties went and came back, moving everything under it. That line now stays in sight while you write the note.
- **What you typed in a note stands at once when you leave it.** For a moment the older words came back, then no note at all.
- Notes no longer blink each time something else in your notes changes.
- A link in a note shows the name of what it links, not its long code.
- Checks: a new check in the real Logseq follows the note at every frame as it is opened, typed in and left.

### Added in 0.100.0

- **A bullet's note reads formatted once you leave it** (the owner, 16 December 2026: "it should allow md to be in formatted mode once out of there"): bold, italic, struck out, highlighted, code and links. Bold and italic are as dark as the bullet's own words. While you write in the note it shows as typed.
- A press on a link in a note goes to what it links; Shift opens it in the sidebar. A press anywhere else in the note opens it to write.
- **Return in a note makes the next bullet about three times quicker** ("the enter and creation of new node is slow"), and what you type right after Return goes into the new bullet.
- Checks: a new check in the real Logseq for both.

### Changed in 0.100.1

- **Bold words in a bullet's note are darker, not heavier** (the owner, 16 December 2026: bold under a bullet that is not bold "looks sort of odd and less like a subtitle"). Italic stays as it was.

### Fixed in 0.100.2

- **A press in a bullet's note puts the cursor at the letter you pressed** (the owner, 16 December 2026: "clicking in the subtitle area does not place the cursor where you intend, but at the end each time"), in bold or italic words, on a later line and in a folded bullet too.

### Fixed in 0.100.3

- **Words pasted into a bullet's note stay in the note** (the owner, 16 December 2026: an Alfred snippet, "- **UPDATE, Dec 16, 2026:**", pasted into a note became a bullet of its own and the note stayed empty). A pasted line written as a bullet loses its dash, as it does in a bullet's words. A pasted file is still Logseq's to take.
- Checks: a check of how pasted words are taken, and one in the real Logseq, not yet run.

### Fixed in 0.100.4

- **Words pasted into a bullet's note keep their dash** (the owner, 16 December 2026, of 0.100.3: "it still takes away the -"). What you paste goes in exactly as it is.

### Changed in 0.101.0

- **A page that shows one of Logseq's tables is always wide**, as Ontology is (the owner, 17 December 2026: "can we make pages with tables always in wide mode just like we did for ontology"): a tag's page, a property's page, or any page with a table view in it takes the width Logseq's wide mode (t w) gives, whether that mode is on or off. Other pages keep the width Logseq gives them, and the sidebar keeps its own.
- Checks: the real-Logseq check of Ontology's width now also opens a tag's page and finds it wide.

### Added in 0.102.0

The owner, 17 December 2026: "finish the two Todo ideas" (6 and 7 of the page "Todo: projects and now").

- **By project, a project shows its next step, not all of it**: the task due soonest, or with no day the one written first. **Show 3 more** under it brings the rest. A long list of projects stays short.
- **A project's heading says how far along it is**, small and grey: "2 of 6 done". A cancelled task is not counted, and a project with nothing done yet says nothing. While you type words to find a task, every task found shows.
- **What for today?** The first time Todo opens on a new day, while Now is empty, it stands first in the list with what is overdue, what is due today and each project's next step. A press on a line adds it to Now; **Done** at the heading's right puts the pick away until tomorrow. Nothing is added for you. A day that begins with tasks still in Now offers no pick.
- A switch in Preferences, under Tasks: **Offer a pick for the day**.
- Checks: 2 new checks of the deciding pieces and one in the real Logseq. The checks in the real Logseq were also made steady from run to run (all 109 passed on 0.101.0).

### Fixed in 0.102.1

The owner, 17 December 2026, after a security check of the plugin: "go ahead with the fixes". Four ways a file or an export from someone else could do harm are closed.

- **A Pages, Numbers or Keynote file made to trick the plugin can no longer freeze Logseq** while Search reads its words.
- **A message that pops up at the bottom can no longer run hidden markup** when it starts with a name shaped like it.
- **The import preview shows page titles as plain words**, never as markup, when it asks about more than three pages.
- **Copying a graph or importing pages copies a picture or file only into the assets folder**, never somewhere else on the Mac.
- Checks: 5 new checks of the deciding pieces.

### Fixed in 0.102.2

The owner, 18 December 2026: "the autmoatic creation of links is getting in the way of PDF names I create".

- **A file's name is no longer turned into links.** A bullet whose words hold a file's name, such as "Metro Water statement December.pdf", is left exactly as you typed it when you leave it: Auto-link names no longer makes a page's name inside it a link. The same for Word, Excel, PowerPoint, pictures, sound, video and zip files, and for a file's own name in Logseq. A page's name in any other bullet is still made a link as before.
- Checks: a new check of the deciding pieces and one in the real Logseq (it fails without the change).

### Added in 0.103.0

The owner, 19 December 2026: "yes make the Nemotron test command", then "Go the route when I used qwen" and "Why don't I just test it on my macbook".

- **A one-time test of Nemotron on your own tagged bullets.** In the command palette: **Tags: Test Nemotron on my tagged bullets and copy the counts**. It downloads the model and what runs it once (about 5 GB, each file checked as it comes in), runs it on your Mac's graphics chip inside Logseq, and for each tagged bullet asks both Nemotron and today's way which tag fits, without showing them the bullet's own tag. When it is done the counts are copied (right, wrong, nothing; nothing of your notes) and the model is taken off your Mac. Nothing leaves your computer but the download.
- It needs Apple's graphics chip; on a Mac without one it says so and stops. It takes a while: let it run.
- Checks: 6 new checks of the deciding pieces and one in the real Logseq (with a stand-in for the model).

### Fixed in 0.103.1

The owner, 19 December 2026, of the Nemotron test on their Mac: "i am stuck here" (at "bullet 121 of 121").

- **The Nemotron test no longer stands still at the end.** The counts are copied first, and the model is taken off the Mac after. If that takes more than a minute, the test lets it be and says so.
- **An answer that never comes stops the test after 3 minutes**, and the counts of the bullets answered by then are still copied. The model stays on the Mac then, so running the test again does not download it again.
- Checks: a new check in the real Logseq, where an answer never comes and the removal never ends (on 0.103.0 it stands still).

### Added in 0.104.0

- **Analyze graph structure** lets you explore connections by tag with examples from the open graph.

### Changed in 0.104.1

The owner, 19 December 2026: "make sure I get option to delete after".

- **A command that deletes the Nemotron model whenever you like**: **Tags: Delete the Nemotron model from this Mac**, in the command palette. It frees about 5 GB, and says so; with nothing of the model on the Mac it says that instead.
- **Whenever the test leaves the model on your Mac** (it stopped half way, could not run, or could not delete it), its last notice says so and names that command. After a full run the model is still deleted by itself, as before.
- Checks: the real-Logseq check of a test that stands still now also checks those notices and the command.

### Fixed in 0.104.2

The owner, 19 December 2026: a run on their Mac stood at "Nemotron test: counting…" ("How long does this take").

- **The Nemotron test no longer stands still at "counting…"**. Counting takes a second; what stood still was the copy of the counts. Logseq can put words on the clipboard only while it is the app in front, and after a long run left alone it was not, so the window asking for a folder to save the counts in opened unseen behind another app. Now the notice says **Click anywhere in Logseq to copy the counts**, and the counts are copied the moment you do. Only if Logseq stays behind for ten minutes does the folder window open, and the notice says so first.
- Checks: a real-Logseq check of the copy waiting for Logseq to be in front, and of the folder window said first.

### Added in 0.105.0

- **Compare suggestions** tests three ways to choose indirect connections in one scan, with optional local ratings and a numbers-only summary.

### Changed in 0.106.0

The owner, 19 December 2026, after the Nemotron counts: today's tag suggestions are "awful" (wrong tags, and obvious ones missed), "I need something fast", then "yes build the test".

- **The Nemotron test runs another way**, still from **Tags: Test Nemotron on my tagged bullets and copy the counts**, still reading only:
  - **Faster.** Your tags and their example bullets are read once for each round and kept, so each bullet costs only its own words; and the model works out its scores for the last word only, not for every word of the question. On this computer's processor the same answers came six times faster.
  - **How sure it is.** Nemotron now says how sure it is of each answer, and the counts show what it would get right and wrong if it offered a tag only when at least that sure (any, 50, 70, 80, 90 and 95 in 100), and how many of those fall where today's way offers nothing.
  - **Small tags too.** Tags with two to four tagged bullets are asked as well, in a row of their own: today's way never offers them, as it learns a tag only from five.
- The model was deleted after the last run, so this run downloads it again (about 5 GB) and deletes it again after.
- Checks: the counting's tests and the real-Logseq check of the test now cover the kept tags, the sureness and the small tags.

### Added in 0.107.0

- **Derived relations** now follow two property links in all four directions without setup. Open ƒ on a list or under Via. Happenings root tag is optional and only affects ranking.

### Changed in 0.107.1

The owner, 19 December 2026, asked why a run downloaded the model again, then: "yes keep the model".

- **The Nemotron test keeps the model on your Mac after a run**, so the next run does not download its 5 GB again. Its last notice says the model is still on the Mac and names **Tags: Delete the Nemotron model from this Mac**, which deletes it whenever you like.
- Checks: the real-Logseq check of a full run now checks that the model is kept and the delete command named.
