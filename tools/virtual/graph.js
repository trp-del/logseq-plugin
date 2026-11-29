/* The virtual graph: a small Logseq DB graph as datoms, in the attributes the plugin reads (ground/read.js). Browser and Node.
   Attributes and idents are written without the leading colon: the datascript build here keeps them as plain strings, and
   api.js says the plugin's queries the same way. */
(function (root) {
  const u = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  const IDS = { page: u(1), folded: u(10), task: u(11), photo: u(12), clip: u(13), plain: u(14), doc: u(15) };
  const SCHEMA = Object.fromEntries(['block/page', 'block/parent', 'block/tags', 'block/closed-value-property', 'logseq.property/status', 'logseq.property/asset'].map(a => [a, { ':db/valueType': ':db.type/ref' }]));
  let n = 0;
  const e = props => ({ ':db/id': --n, ...props });
  function facts() {
    n = 0;
    const out = [], add = x => { out.push(x); return x; };
    add(e({ 'db/ident': 'logseq.class/Tag', 'block/title': 'Tag' })); add(e({ 'db/ident': 'logseq.class/Property', 'block/title': 'Property' }));
    const status = add(e({ 'db/ident': 'logseq.property/status', 'block/title': 'Status' }));
    const doing = add(e({ 'db/ident': 'logseq.property/status.doing', 'block/title': 'Doing', 'block/order': 'a', 'block/closed-value-property': status[':db/id'] }));
    add(e({ 'db/ident': 'logseq.property/status.done', 'block/title': 'Done', 'block/order': 'b', 'block/closed-value-property': status[':db/id'] }));
    const page = add(e({ 'block/uuid': IDS.page, 'block/name': 'ideas', 'block/title': 'Ideas' }));
    const block = (key, title, parent, more = {}) => add(e({ 'block/uuid': IDS[key], 'block/title': title, 'block/page': page[':db/id'], 'block/parent': parent, ...more }));
    const folded = block('folded', 'Unfolding, even when no children, add space', page[':db/id']);
    block('task', 'Drag items in the ontology outline', folded[':db/id'], { 'logseq.property/status': doing[':db/id'] });
    for (const [key, title, type] of [['photo', 'photo.png', 'png'], ['clip', 'clip.mp4', 'mp4'], ['doc', 'notes.txt', 'txt']]) block(key, title, folded[':db/id'], { 'logseq.property.asset/type': type });
    block('plain', 'A bullet with nothing under it', page[':db/id']);
    return out;
  }
  root.VirtualGraph = { facts, IDS, SCHEMA };
  if (typeof module !== 'undefined') module.exports = root.VirtualGraph;
})(typeof window !== 'undefined' ? window : globalThis);
