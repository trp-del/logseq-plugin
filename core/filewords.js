/* The words a file holds, read from its bytes, so Search finds a file by what is written in it (the owner, 10 December 2026:
   "Searching withing files would be good"). Nothing here reaches Logseq or the window: the bytes come in, the words go out.
   Two things are handed in, as the window has them: inflate(bytes), a zip's packed piece unpacked (DecompressionStream
   'deflate-raw'), and pdf(bytes), a PDF's words (Logseq's own PDF reader, ground/touch.js pdfText).
     filewords.readable(type)            whether a file of that type is read (txt, md, csv, html, rtf, docx, xlsx, pptx, odt, ods,
                                         odp, epub, pages, numbers, key, doc, pdf)
     filewords.text(type, bytes, how)    its words as one text, at most MOST letters; '' where none could be read
     filewords.near(text, words)         the few words around the first of them, to show under what the file was found
     filewords.unzip(bytes, inflate)     a zip's pieces: name -> async () => bytes
     filewords.snappy(bytes)             a piece of Apple's Pages, Numbers and Keynote files unpacked (their .iwa)
     filewords.fromXml(xml)              the words of an XML or HTML file, a paragraph a line */
(function (root) {
const MOST = 400000;
const PLAIN = new Set(['txt', 'text', 'md', 'markdown', 'csv', 'tsv', 'json', 'log', 'org', 'tex', 'yaml', 'yml', 'xml']);
const WEB = new Set(['html', 'htm', 'xhtml']);
const OFFICE = new Set(['docx', 'xlsx', 'pptx', 'odt', 'ods', 'odp', 'epub', 'pages', 'numbers', 'key']);
const readable = type => { const t = String(type || '').toLowerCase(); return PLAIN.has(t) || WEB.has(t) || OFFICE.has(t) || t === 'rtf' || t === 'doc' || t === 'pdf'; };
const utf8 = bytes => new TextDecoder('utf-8', { fatal: false }).decode(bytes);
const ENT = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' ' };
const entities = text => text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, name) => name[0] === '#' ? String.fromCodePoint(parseInt(name[1] === 'x' || name[1] === 'X' ? name.slice(2) : name.slice(1), name[1] === 'x' || name[1] === 'X' ? 16 : 10) || 32) : ENT[name.toLowerCase()] ?? all);
// A paragraph, a cell, a slide's line or a break ends a line; a tab is a space; runs of one word stay joined.
function fromXml(xml) {
  return entities(String(xml)
    .replace(/<(script|style)\b[\s\S]*?(<\/\1\s*>|$)/gi, ' ')   // one left open, as in a file cut short at MOST, goes to the end
    .replace(/<(w:tab|w:br|a:br|text:tab|text:s|text:line-break|br)\b[^>]*\/?>/gi, ' ')
    .replace(/<\/(w:p|a:p|text:p|text:h|p|div|li|h\d|tr|td|th|si|row|c|title)>/gi, '\n')
    .replace(/<[^>]*(>|$)/g, ''))
    .replace(/[ \t ]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
}
function fromRtf(rtf) {
  // the groups that hold no words of the text (fonts, colours, styles, the file's own details, \* groups) are left out whole
  const all = String(rtf);
  let kept = '', skip = 0;
  for (let i = 0; i < all.length; i++) {
    const c = all[i];
    if (c === '\\' && skip === 0 && (all[i + 1] === '{' || all[i + 1] === '}' || all[i + 1] === '\\')) { kept += c + all[++i]; continue; }
    if (c === '{') { if (skip) skip++; else if (/^\{\\(\*|fonttbl|colortbl|stylesheet|info|listtable|listoverridetable|rsidtbl|generator|themedata|datastore|latentstyles)/.test(all.slice(i, i + 24))) skip = 1; else kept += c; continue; }
    if (c === '}') { if (skip) skip--; else kept += c; continue; }
    if (!skip) kept += c;
  }
  return kept.replace(/\\'([0-9a-f]{2})/gi, (one, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\u(-?\d+)\??/g, (one, n) => String.fromCharCode((Number(n) + 65536) % 65536))
    .replace(/\\(par|line|tab)\b ?/g, '\n').replace(/\\[a-z]+-?\d* ?/gi, '').replace(/\\([{}\\])/g, '$1').replace(/[{}]/g, '')
    .replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
}
// What a file of no readable layout holds as words: its runs of letters, in 8-bit and in 16-bit (an old Word file keeps either).
function runs(bytes, least = 4) {
  const out = [], words = run => /[a-z]{3}/i.test(run) && new Set(run).size > 2;
  let cur = '';
  for (const byte of bytes) { if (byte >= 32 && byte < 127) cur += String.fromCharCode(byte); else { if (cur.length >= least && words(cur)) out.push(cur); cur = ''; } }
  if (cur.length >= least && words(cur)) out.push(cur);
  for (const odd of [0, 1]) {
    cur = '';
    for (let i = odd; i + 1 < bytes.length; i += 2) { const code = bytes[i] | bytes[i + 1] << 8; if (code >= 32 && code < 0xd800 && code !== 0xfffd && code !== 0xffff) cur += String.fromCharCode(code); else { if (cur.length >= least && words(cur)) out.push(cur); cur = ''; } }
    if (cur.length >= least && words(cur)) out.push(cur);
  }
  return [...new Set(out)].join('\n');
}
// The words of a protobuf piece: its runs of readable UTF-8 (a word's length or tag before it can stand as one stray letter).
function printable(bytes) {
  return utf8(bytes).split(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f�]+/).filter(run => run.length >= 3 && /[a-zÀ-￿]{2}/i.test(run)).join('\n');
}
const u16 = (b, at) => b[at] | b[at + 1] << 8, u32 = (b, at) => (b[at] | b[at + 1] << 8 | b[at + 2] << 16 | b[at + 3] << 24) >>> 0;
// A zip read from its end: the central list of its pieces, each piece read when asked.
function unzip(bytes, inflate) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), out = new Map();
  let end = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (u32(b, i) === 0x06054b50) { end = i; break; }
  if (end < 0) return out;
  let at = u32(b, end + 16);
  for (let n = u16(b, end + 10); n > 0 && at + 46 <= b.length && u32(b, at) === 0x02014b50; n--) {
    const method = u16(b, at + 10), size = u32(b, at + 20), nameLen = u16(b, at + 28), extra = u16(b, at + 30), note = u16(b, at + 32), local = u32(b, at + 42);
    const name = utf8(b.subarray(at + 46, at + 46 + nameLen));
    out.set(name, async () => {
      if (u32(b, local) !== 0x04034b50) return new Uint8Array(0);
      const start = local + 30 + u16(b, local + 26) + u16(b, local + 28), packed = b.subarray(start, start + size);
      return method === 0 ? packed : method === 8 && inflate ? inflate(packed) : new Uint8Array(0);
    });
    at += 46 + nameLen + extra + note;
  }
  return out;
}
// Snappy, as Apple's .iwa holds it: pieces of [0, length in three bytes], each one Snappy block without the frame's checksum.
function snappy(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), parts = [];
  for (let at = 0; at + 4 <= b.length;) {
    const len = b[at + 1] | b[at + 2] << 8 | b[at + 3] << 16, block = b.subarray(at + 4, at + 4 + len);
    at += 4 + len;
    if (b[at - 4 - len] !== 0) continue;
    let p = 0, size = 0, shift = 0;
    while (p < block.length) { const v = block[p++]; size |= (v & 0x7f) << shift; shift += 7; if (v < 0x80) break; }
    const out = new Uint8Array(size); let o = 0;
    while (p < block.length && o < size) {
      const tag = block[p++], kind = tag & 3;
      if (kind === 0) {
        let n = tag >> 2;
        // the length read unsigned (>>> 0): a fourth byte of 0x80 or more must not make it negative and send p back (a loop without end)
        if (n >= 60) { const k = n - 59; n = 0; for (let i = 0; i < k; i++) n |= block[p + i] << (8 * i); n >>>= 0; p += k; }
        n += 1; out.set(block.subarray(p, p + n).subarray(0, size - o), o); o += n; p += n;
      } else {
        let n, off;
        if (kind === 1) { n = ((tag >> 2) & 7) + 4; off = ((tag >> 5) << 8) | block[p++]; }
        else if (kind === 2) { n = (tag >> 2) + 1; off = u16(block, p); p += 2; }
        else { n = (tag >> 2) + 1; off = u32(block, p); p += 4; }
        if (!off || off > o) break;
        for (let i = 0; i < n && o < size; i++, o++) out[o] = out[o - off];
      }
    }
    parts.push(out.subarray(0, o));
  }
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let o = 0; for (const part of parts) { all.set(part, o); o += part.length; }
  return all;
}
const byNumber = (a, b) => a.localeCompare(b, undefined, { numeric: true });
async function fromZip(type, bytes, inflate) {
  const zip = unzip(bytes, inflate), names = [...zip.keys()], read = async name => zip.has(name) ? utf8(await zip.get(name)()) : '';
  const xmls = async list => (await Promise.all(list.map(read))).map(fromXml).join('\n');
  if (type === 'docx') return xmls(names.filter(name => /^word\/(doc\w*|footnotes|endnotes|header\d*|footer\d*)\.xml$/.test(name)).sort((a, b) => !/^word\/doc/.test(a) - !/^word\/doc/.test(b) || byNumber(a, b)));
  if (type === 'xlsx') return xmls(names.filter(name => name === 'xl/sharedStrings.xml'));
  if (type === 'pptx') return xmls(names.filter(name => /^ppt\/(slides\/slide|notesSlides\/notesSlide)\d+\.xml$/.test(name)).sort(byNumber));
  if (type === 'odt' || type === 'ods' || type === 'odp') return xmls(['content.xml']);
  if (type === 'epub') return xmls(names.filter(name => /\.(x?html?)$/i.test(name)).sort(byNumber));
  // Pages, Numbers, Keynote: '09 and before an XML of their own; since, protobuf pieces packed with Snappy
  if (zip.has('index.xml')) return xmls(['index.xml']);
  const iwa = names.filter(name => /^Index\/.*\.iwa$/.test(name)).sort((a, b) => !/Document|Tables\/|Slide/.test(a) - !/Document|Tables\/|Slide/.test(b) || byNumber(a, b));
  const out = [];
  for (const name of iwa) { out.push(printable(snappy(await zip.get(name)()))); if (out.join('').length > MOST) break; }
  return out.join('\n');
}
async function text(type, bytes, how = {}) {
  const t = String(type || '').toLowerCase(), b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  if (!b.length || !readable(t)) return '';
  let out = '';
  try {
    if (PLAIN.has(t)) out = utf8(b);
    else if (WEB.has(t)) out = fromXml(utf8(b));
    else if (t === 'rtf') out = fromRtf(utf8(b));
    else if (t === 'doc') out = runs(b);
    else if (t === 'pdf') out = how.pdf ? String(await how.pdf(b) || '') : '';
    else if (OFFICE.has(t)) out = await fromZip(t, b, how.inflate);
  } catch (error) { out = ''; }
  return out.replace(/\r\n?/g, '\n').slice(0, MOST);
}
// The words around the first that the text holds, cut at word edges: "…paid the plumber on Friday…"
function near(text, words, before = 16, after = 30) {
  const all = String(text || '').trim(), low = all.toLowerCase(), list = (words || []).map(word => String(word).toLowerCase()).filter(Boolean);
  const at = list.map(word => low.indexOf(word)).filter(i => i >= 0).sort((a, b) => a - b)[0];
  if (at == null) return '';
  let from = Math.max(0, at - before), to = Math.min(all.length, at + after);
  if (from > 0) { const space = all.indexOf(' ', from); if (space >= 0 && space < at) from = space + 1; }
  if (to < all.length) { const space = all.lastIndexOf(' ', to); if (space > at) to = space; }
  return (from > 0 ? '…' : '') + all.slice(from, to).replace(/\s+/g, ' ').trim() + (to < all.length ? '…' : '');
}
const api = { readable, text, near, unzip, snappy, fromXml, MOST };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).filewords = api;
})(typeof window !== 'undefined' ? window : globalThis);
