/* The order of the graphs in the graph switcher. No Logseq here.
     order(graphs)           graphs: each graph's address, as Logseq lists it, by name: every graph keeps its place in the list
                             (the owner, 2 December 2026: "keep graphs in same place in list, just make it alphabetical")
     previous(graphs, recent, here)  the graph opened before the open one, which a Control-Tab goes to: recent: those opened, the
                             latest first; null where none of them is in the list
     opened(recent, url)     recent with a graph just opened put at the head
     name(url)               the words a graph is called by
     step(at, by, n)         the place lit after a step, round past either end */
(function (root) {
const name = url => String(url || '').replace(/^logseq_db_/, '');
const order = (graphs = []) => [...new Set(graphs)].sort((a, b) => name(a).localeCompare(name(b), undefined, { sensitivity: 'base', numeric: true }));
const previous = (graphs = [], recent = [], here = '') => (Array.isArray(recent) ? recent : []).find(url => url !== here && graphs.includes(url)) || null;
const opened = (recent, url) => url ? [url].concat((Array.isArray(recent) ? recent : []).filter(one => one !== url)).slice(0, 50) : [].concat(recent || []);
const step = (at, by, n) => n ? ((at + by) % n + n) % n : 0;
const api = { order, previous, opened, name, step };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).graphs = api;
})(typeof window !== 'undefined' ? window : globalThis);
