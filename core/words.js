/* A node's words as stored, read into parts a line can draw. No Logseq here: runs in Node for its test.
   Logseq keeps a link in the words as [[uuid]], a tag as #[[uuid]], a link with its own words as [words]([[uuid]]); words
   brought in from elsewhere may name a page outright, [[Its name]], and that reads as a link too (name, no uuid).
   parts(words, names) answers a flat list of { kind, text, uuid? | name?, href?, marks? }:
     kind 'text' | 'link' (a node) | 'tag' | 'url'; marks: a set of 'b' 'i' 'code' 'del' 'mark' the part stands in.
   pastedNote(text): words pasted into a note, as the note takes them.
   typedAt(typed, n): where the n-th letter of the words as they read stands in the words as typed.
   names: uuid -> the node's name. A node no name is known for reads as "…", never as its id. */
(function (root) {
const UUID = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';
const TOKEN = new RegExp([
  `\\[([^\\]\\n]+)\\]\\(\\[\\[(${UUID})\\]\\]\\)`,      // 1,2  [words]([[uuid]])
  `\\[([^\\]\\n]+)\\]\\(((?:https?|file|assets|mailto|tel):[^)\\s]+|(?!(?:javascript|data|vbscript):)[a-zA-Z][a-zA-Z0-9+.-]*:\\/\\/[^)\\s]+)\\)`,   // 3,4  [words](address): a web one, or an app's (message://, obsidian://), never a script's
  `#\\[\\[(${UUID})\\]\\]`,                              // 5    #[[uuid]]
  `\\[\\[(${UUID})\\]\\]`,                               // 6    [[uuid]]
  `\\(\\((${UUID})\\)\\)`,                               // 7    ((uuid))
  `(https?:\\/\\/[^\\s<>)\\]]+)`,                        // 8    a bare address
  '`([^`\\n]+)`',                                        // 9    code
  '\\*\\*\\*([^*\\n]+?)\\*\\*\\*',                        // 10   bold and italic
  '\\*\\*([^\\n]+?)\\*\\*',                              // 11   bold
  '~~([^\\n]+?)~~',                                      // 12   struck
  '(?:==|\\^\\^)([^\\n]+?)(?:==|\\^\\^)',                // 13   highlight
  '(?<![\\w*])\\*(?!\\s)([^*\\n]+?)(?<!\\s)\\*(?![\\w*])', // 14 italic, stars
  '(?<![\\w_])_(?!\\s)([^_\\n]+?)(?<!\\s)_(?![\\w_])',     // 15 italic, underscores
  '#\\[\\[([^\\[\\]\\n]+)\\]\\]',                          // 16   #[[A name]]
  '\\[\\[([^\\[\\]\\n]+)\\]\\]',                           // 17   [[A name]]
].join('|'), 'g');
const nameOf = (names, uuid) => { const name = names && names.get(String(uuid).toLowerCase()); return name == null || name === '' ? '…' : String(name); };

function parts(words, names, marks = []) {
  const out = [], text = String(words == null ? '' : words);
  const push = part => { if (part.text !== '') out.push(marks.length ? { ...part, marks: [...marks] } : part); };
  let at = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > at) push({ kind: 'text', text: text.slice(at, m.index) });
    at = m.index + m[0].length;
    if (m[2]) push({ kind: 'link', uuid: m[2].toLowerCase(), text: m[1] });
    else if (m[4]) push({ kind: 'url', href: m[4], text: m[3] });
    else if (m[5]) push({ kind: 'tag', uuid: m[5].toLowerCase(), text: nameOf(names, m[5]) });
    else if (m[6]) push({ kind: 'link', uuid: m[6].toLowerCase(), text: nameOf(names, m[6]) });
    else if (m[7]) push({ kind: 'link', uuid: m[7].toLowerCase(), text: nameOf(names, m[7]) });
    else if (m[8]) { const href = m[8].replace(/[.,;:!?]+$/, ''); push({ kind: 'url', href, text: href }); at -= m[8].length - href.length; }
    else if (m[9] != null) push({ kind: 'text', text: m[9], marks: undefined, code: true });
    else if (m[16] != null) push({ kind: 'tag', name: m[16], text: m[16] });
    else if (m[17] != null) push({ kind: 'link', name: m[17], text: m[17] });
    else {
      const made = m[10] != null ? ['b', 'i'] : m[11] != null ? ['b'] : m[12] != null ? ['del'] : m[13] != null ? ['mark'] : ['i'];
      const inner = m[10] ?? m[11] ?? m[12] ?? m[13] ?? m[14] ?? m[15];
      for (const part of parts(inner, names, [...marks, ...made])) out.push(part);
    }
  }
  if (at < text.length) push({ kind: 'text', text: text.slice(at) });
  return out.map(part => { if (part.code) { const { code, ...rest } = part; return { ...rest, marks: [...(rest.marks || marks), 'code'] }; } return part; });
}
/* Where in the words as typed a place in the words as they read stands: shown letters are counted, the signs about them (stars,
   brackets, an address) are not. A place at a mark's edge stays with the letter before it. Links as their writing box has them,
   [[the name]]. For a press on drawn words to put the caret at the same letter. */
function typedAt(typed, shownAt) {
  const text = String(typed == null ? '' : typed), map = [];
  const letters = (from, length) => { for (let i = 0; i < length; i++) map.push(from + i); };
  const walk = (text, base) => {
    let at = 0;
    for (const m of text.matchAll(/\[([^\]\n]+)\]\(\[\[[^\[\]\n]+\]\]\)/g)) { signs(text.slice(at, m.index), base + at); letters(base + m.index + 1, m[1].length); at = m.index + m[0].length; }   // [words]([[a name]])
    signs(text.slice(at), base + at);
  };
  const signs = (text, base) => {
    let at = 0;
    for (const m of text.matchAll(TOKEN)) {
      letters(base + at, m.index - at); at = m.index + m[0].length;
      const inner = m.slice(10, 16).find(one => one != null), held = inner ?? m[1] ?? m[3] ?? m[9] ?? m[16] ?? m[17] ?? m[0], from = base + m.index + m[0].indexOf(held);
      if (inner != null) walk(inner, from); else letters(from, held.length);
    }
    letters(base + at, text.length - at);
  };
  walk(text, 0);
  return shownAt <= 0 ? 0 : shownAt >= map.length ? text.length : map[shownAt - 1] + 1;
}
/* Words pasted into a bullet's note, as the note takes them: the note's own words, never bullets of their own. Line ends made
   plain and the last one let go; one line written as a bullet ("- words", "* words") loses its dash, as Logseq takes it into a
   bullet's words (the owner, 16 December 2026: an Alfred snippet "- **UPDATE, …:**" pasted into a note became a bullet). */
function pastedNote(text) {
  const lines = String(text == null ? '' : text).replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  return lines.includes('\n') ? lines : lines.replace(/^\s*[-*+]\s+(?=\S)/, '');
}
// Every node the words name, for the names to be read before the words are drawn.
function named(words) {
  const found = new Set();
  for (const m of String(words == null ? '' : words).matchAll(new RegExp(`(?:\\[\\[|\\(\\()(${UUID})(?:\\]\\]|\\)\\))`, 'g'))) found.add(m[1].toLowerCase());
  return [...found];
}
// The words as one plain line, links read as their names: what a name inside another node's words is drawn from.
const plain = (words, names) => parts(words, names).map(part => part.text).join('');
// The first line of the words, and whether more follow.
function firstLine(words) {
  const text = String(words == null ? '' : words).replace(/^\s+/, ''), cut = text.indexOf('\n');
  return cut < 0 ? { line: text, more: false } : { line: text.slice(0, cut), more: text.slice(cut).trim() !== '' };
}
/* A value that is one web address and nothing else, said very short: the site's name, with … when the address goes further
   ("theirc.wd1.myworkdayjobs.com/en-US/…" reads "myworkdayjobs.com/…"). '' for anything else. */
function shortAddress(value) {
  const m = String(value == null ? '' : value).trim().match(/^https?:\/\/(?:[^\s\/?#@]*@)?([^\s\/?#:]+)(?::\d+)?(\S*)$/i);
  if (!m) return '';
  const names = m[1].replace(/\.$/, '').split('.'), number = /^\d+$/.test(names[names.length - 1]);
  const two = names.length > 2 && names[names.length - 1].length === 2 && /^(com|co|org|net|gov|edu|ac)$/i.test(names[names.length - 2]);   // bbc.co.uk keeps three
  return (number ? names : names.slice(two ? -3 : -2)).join('.') + (m[2].replace(/^\/$/, '') ? '/…' : '');
}
// The ids of the nodes linked in words ([[id]]), each once, in lower case.
const linked = text => [...new Set([...String(text).matchAll(/\[\[([0-9a-f-]{36})\]\]/gi)].map(found => found[1].toLowerCase()))];
const api = { parts, typedAt, pastedNote, named, plain, firstLine, shortAddress, linked };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).words = api;
})(typeof window !== 'undefined' ? window : globalThis);
