/* What a bullet's own words already say for certain about its properties. No Logseq here, and no guessing: a value is
   answered only where exactly one thing can be meant.
   sure(facts) answers [{ ident, value, why }]; value is the id of the node to put under the property.
     facts.tagIndex  id -> { id, parents: [id] }: every tag of the person's
     facts.props     the properties the bullet's tags give it, inherited ones included: [{ ident, type, range: [tag id], many }]
     facts.held      the idents the bullet already holds a value under: those are never touched
     facts.linked    the nodes its words link, [{ id, tags: [tag id] }]
     facts.page      the page it is written on, { id, tags, day } (day: its journal day, else 0)
     facts.dated     for a date property, how earlier nodes of these tags were dated: ident -> { same, other }, the number written
                     on a journal day with that very day under the property, and the number with another day
   The rules:
     1. A linked node fits a property when one of its tags, or a tag above one, is in the property's range. A property that only
        one linked node fits, and a node that fits only one empty property, are a sure pair.
     2. A property no linked node fits takes the page the bullet is on, when the page fits it and fits no other empty property.
     3. A date property takes the journal day the bullet is written on, when every earlier node dated that way did (three at least). */
(function (root) {
const T = typeof module !== 'undefined' && module.exports ? require('./tags.js') : root.PluginDoor.tags;
function sure(facts) {
  const { tagIndex = new Map(), props = [], held = new Set(), linked = [], page = null, dated = new Map() } = facts || {};
  const open = props.filter(prop => !held.has(prop.ident));
  const fits = (node, prop) => (prop.range || []).length > 0 && (node.tags || []).some(tag => { const up = T.above(tag, tagIndex); return prop.range.some(id => up.has(id)); });
  const nodeProps = open.filter(prop => prop.type === 'node');
  const out = [];
  const taken = new Set();
  const fitsOf = new Map(nodeProps.map(prop => [prop.ident, linked.filter(node => fits(node, prop))]));
  for (const prop of nodeProps) {
    const fit = fitsOf.get(prop.ident);
    if (fit.length !== 1) continue;
    const others = nodeProps.filter(other => other.ident !== prop.ident && fitsOf.get(other.ident).some(node => node.id === fit[0].id));
    if (others.length) continue;   // the node could be meant for another property as well: not sure
    out.push({ ident: prop.ident, value: fit[0].id, why: 'linked' }); taken.add(prop.ident);
  }
  if (page && !page.day && (page.tags || []).length) {
    const free = nodeProps.filter(prop => !taken.has(prop.ident) && !fitsOf.get(prop.ident).length && fits(page, prop));
    if (free.length === 1 && !linked.some(node => node.id === page.id)) out.push({ ident: free[0].ident, value: page.id, why: 'page' });
  }
  if (page && page.day) {
    for (const prop of open.filter(prop => prop.type === 'date')) {
      const seen = dated.get(prop.ident);
      if (seen && seen.same >= 3 && !seen.other) out.push({ ident: prop.ident, value: page.id, why: 'day' });
    }
  }
  return out;
}
/* A web address typed without http:// in front. Logseq makes a link only of an address with one, so the words are written as
   [as typed](https://as typed). addresses(words) answers the new words, or null where there is nothing to link.
   An address starts with www., or ends in a common ending (.com, .org, .gov …); an ending that is also an English word or a
   file's (.in, .me, .app) counts only with www. before it or a / after it. Left alone: a mail address, a file's name, code,
   a link already made, and anything in [[ ]]. */
const ENDINGS = new Set('com org net edu gov mil int io co ai dev info biz health xyz online site tech store blog news tv us uk ca de fr nl es se dk fi ch au nz jp cn br mx ie pt pl kr za eu'.split(' '));
const NEEDS_MORE = new Set('app me in it is at be no so to am ly gg gl'.split(' '));
const KEPT = /```[\s\S]*?(?:```|$)|`[^`\n]*`|\[[^\[\]\n]*\]\((?:[^()\n]|\([^()\n]*\))*\)|\[\[[^\n]*?\]\]|\(\([^\n]*?\)\)|\{\{[^\n]*?\}\}|<[^<>\n]*>|(?<![\w])[a-z][a-z0-9+.-]*:\/\/\S+|(?<![\w])(?:mailto|file|assets):\S+/gi;
const ADDRESS = /(?<![\w@.\/\\:#$=&?%~+-])((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+)([a-z]{2,})(?![\w@-]|\.\w)((?::\d+)?(?:[\/?#][^\s<>\[\]`"]*)?)/gi;
function linkOne(whole, host, ending, rest) {
  let tail = rest;
  for (;;) {   // the sentence's own marks are not the address's; nor is a bracket that closes one opened before it
    const last = tail.slice(-1);
    if (/[.,;:!'*_~^|]/.test(last) || (last === '?') || (last === ')' && tail.split('(').length < tail.split(')').length)) tail = tail.slice(0, -1);
    else break;
  }
  const www = /^www\./i.test(host), known = ending === ending.toLowerCase();
  if (!www && !(known && (ENDINGS.has(ending) || (NEEDS_MORE.has(ending) && tail.startsWith('/'))))) return whole;
  const typed = host + ending + tail;
  return `[${typed}](https://${typed.replace(/\(/g, '%28').replace(/\)/g, '%29')})${rest.slice(tail.length)}`;
}
function addresses(words) {
  const text = String(words == null ? '' : words);
  let out = '', at = 0;
  for (const kept of text.matchAll(KEPT)) { out += text.slice(at, kept.index).replace(ADDRESS, linkOne) + kept[0]; at = kept.index + kept[0].length; }
  out += text.slice(at).replace(ADDRESS, linkOne);
  return out === text ? null : out;
}
/* The words to write into a bullet just left so that its typed addresses are links, or null where nothing may be written.
   A bullet's words are written whole, so a copy that is not the bullet as it was left would take letters away:
     linking({ kept, left, writing })
       kept     the words the graph holds for the bullet at this moment
       left     the words its box held when it was left, in the form the graph keeps them (a link by its id)
       writing  whether it is the bullet being written in at this moment
   Nothing is written into a bullet being written in (Logseq would put the words into its open box), nor where the graph does
   not hold what was left: its last letters are not saved yet, or it was written on since. Logseq keeps a bullet's words
   without the spaces round them, so those do not count. */
function linking({ kept, left, writing } = {}) {
  if (writing || kept == null || left == null || String(kept).trim() !== String(left).trim()) return null;
  return addresses(String(kept));
}
/* The pages a bullet's words link by name, as they stand in its box while it is written: [[A name]]. links(words) answers the
   names in their order, each once; a link still empty or not yet closed is none. */
const links = words => [...new Set([...String(words == null ? '' : words).matchAll(/\[\[([^\[\]\n]+)\]\]/g)].map(found => found[1].trim()).filter(Boolean))];
/* A page's name written as plain words is made a link to the page (the owner, 4 December 2026: "linked even if [[ was not
   used because they didn't remember it existed").
     naming(words, names, done)  answers { words, linked: [uuid] }, or null where nothing is to link
       words  the bullet's words as the graph keeps them (a link there is [[its uuid]])
       names  Map(a name as norm() gives it -> { uuid, title }): the pages that may be linked
       done   uuid -> true for a page not to link in this bullet (linked there before and unlinked by the person)
   Careful, so that ordinary words stay words: a name of two words or more is found whatever its capitals; a name of one word
   only as the page writes it, with a capital in it and four letters or more ("Streamly", never "home" for a page Home… typed
   small). The longest name wins where two start at one word; a page is linked once, at its first place; a page the bullet
   links already is left alone; nothing is read inside code, a link, an address, or right after # or /.
   A bullet that holds a file's name (a word ending .pdf, .docx, .jpg …) is left as typed, all of it: where such a name begins
   cannot be told, and a link in it spoils the name (the owner, 18 December 2026: "the automatic creation of links is getting
   in the way of PDF names I create"). */
const norm = name => String(name == null ? '' : name).trim().toLowerCase().replace(/\s+/g, ' ');
const WORD = /[\p{L}\p{N}](?:[\p{L}\p{N}'’&.-]*[\p{L}\p{N}])?/gu, MOST = 6;
function namePiece(text, names, taken, out) {
  const words = [...text.matchAll(WORD)].map(found => ({ at: found.index, end: found.index + found[0].length }));
  let made = '', from = 0;
  for (let i = 0; i < words.length; i++) {
    if (/[#\/\\@]$/.test(text.slice(0, words[i].at))) continue;
    for (let n = Math.min(MOST, words.length - i); n >= 1; n--) {
      const typed = text.slice(words[i].at, words[i + n - 1].end);
      if (typed.includes('\n')) continue;
      const page = names.get(norm(typed));
      if (!page || taken.has(page.uuid)) continue;
      if (n === 1 && !(typed === String(page.title).trim() && typed.length >= 4 && /\p{Lu}/u.test(typed))) continue;
      made += text.slice(from, words[i].at) + `[[${page.uuid}]]`; from = words[i + n - 1].end;
      taken.add(page.uuid); out.push(page.uuid); i += n - 1;
      break;
    }
  }
  return made + text.slice(from);
}
const FILE_NAME = /[\p{L}\p{N})\]_-]\.(?:pdf|docx?|odt|rtf|txt|md|tex|epub|xlsx?|ods|csv|pptx?|odp|png|jpe?g|gif|heic|webp|svg|tiff?|mp4|mov|m4a|mp3|wav|zip)(?![\p{L}\p{N}])/iu;
function naming(words, names, done) {
  const text = String(words == null ? '' : words), linked = [], taken = new Set();
  if (!names || !names.size || !text.trim() || FILE_NAME.test(text)) return null;
  for (const found of text.matchAll(/\[\[([0-9a-f-]{36})\]\]/gi)) taken.add(found[1].toLowerCase());
  for (const page of names.values()) if (done && done(page.uuid)) taken.add(page.uuid);
  let out = '', at = 0;
  for (const kept of text.matchAll(KEPT)) { out += namePiece(text.slice(at, kept.index), names, taken, linked) + kept[0]; at = kept.index + kept[0].length; }
  out += namePiece(text.slice(at), names, taken, linked);
  return linked.length ? { words: out, linked } : null;
}
const api = { sure, addresses, linking, links, naming, norm };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).sure = api;
})(typeof window !== 'undefined' ? window : globalThis);
