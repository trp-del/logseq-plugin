/* EDN, the notation Logseq writes its exports in ("Export page EDN data"), and Transit, the form its plugin calls hand the
   same data over in. No Logseq here.
   A value read: null, true, false, a number (a whole number too large for a number is a BigInt), a string, a keyword (K),
   a uuid (U), a symbol (Sym), a character (Char), a vector (an Array), a list (List), a set (Set_, its items in the order
   written), a map (a Map: its keys are the values themselves, and a keyword or a uuid is one object for each name, so
   map.get(K('block/title')) finds it), and anything else written with a # before it (Tagged, kept as it was read).
     K(name), U(text)      the keyword :name, the uuid; the same object every time for the same name
     read(text)            the one value the text holds. Where the text is not EDN it throws an error a person can read
                           (plain: true): what is wrong, the line and the column, and cut: true where the text simply ends
                           too early (a copy that was cut off)
     write(value)          the text of a value, broken over lines where it is long
     toTransit(value)      the value as Transit JSON, which Logseq's import_edn takes
     fromTransit(text)     a value read from Transit JSON, which Logseq's export_edn gives
     isK(v), isU(v), isMap(v), isSet(v)   what a value is */
(function (root) {
class Kw { constructor(k) { this.k = k; } toString() { return ':' + this.k; } get ns() { const at = this.k.indexOf('/'); return at > 0 ? this.k.slice(0, at) : ''; } get name() { const at = this.k.indexOf('/'); return at > 0 ? this.k.slice(at + 1) : this.k; } }
class Uuid { constructor(u) { this.u = u; } toString() { return this.u; } }
class Sym { constructor(s) { this.s = s; } }
class Char { constructor(c) { this.c = c; } }
class List { constructor(items) { this.items = items; } }
class Set_ { constructor(items) { this.items = items; } }
class Tagged { constructor(tag, value) { this.tag = tag; this.value = value; } }
const kws = new Map(), uuids = new Map();
const K = name => { let k = kws.get(name); if (!k) kws.set(name, k = new Kw(name)); return k; };
const U = text => { const low = String(text).toLowerCase(); let u = uuids.get(low); if (!u) uuids.set(low, u = new Uuid(low)); return u; };
const isK = v => v instanceof Kw, isU = v => v instanceof Uuid, isMap = v => v instanceof Map, isSet = v => v instanceof Set_;
const plain = (message, more = {}) => Object.assign(new Error(message), { plain: true, ...more });

const SPACE = /[\s,]/, STOP = /[\s,()[\]{}";]/;
const NAMED = { newline: '\n', space: ' ', tab: '\t', return: '\r', backspace: '\b', formfeed: '\f' };
const OPEN = { '(': 'a (', '[': 'a [', '{': 'a {', '#{': 'a #{' }, CLOSE = { '(': ')', '[': ']', '{': '}', '#{': '}' };
function read(text) {
  const s = String(text ?? '');
  let i = 0;
  const where = at => { let line = 1, last = -1; for (let j = 0; j < at && j < s.length; j++) if (s[j] === '\n') { line++; last = j; } return { line, column: at - last }; };
  const fail = (words, at = i, more = {}) => { const spot = where(at); throw plain(`${words} (line ${spot.line}, column ${spot.column})`, { ...spot, ...more }); };
  const skip = () => { for (;;) { while (i < s.length && SPACE.test(s[i])) i++; if (s[i] === ';') { while (i < s.length && s[i] !== '\n') i++; continue; } if (s[i] === '#' && s[i + 1] === '_') { i += 2; form(); continue; } break; } };
  const token = () => { const from = i; while (i < s.length && !STOP.test(s[i])) i++; return s.slice(from, i); };
  function string() {
    const from = i++; let out = '';
    for (;;) {
      if (i >= s.length) fail('The text ends inside a quoted string that opens here', from, { cut: true });
      const ch = s[i++];
      if (ch === '"') return out;
      if (ch !== '\\') { out += ch; continue; }
      const e = s[i++];
      if (e === 'n') out += '\n'; else if (e === 't') out += '\t'; else if (e === 'r') out += '\r'; else if (e === 'b') out += '\b'; else if (e === 'f') out += '\f';
      else if (e === 'u') { const hex = s.slice(i, i + 4); if (!/^[0-9a-fA-F]{4}$/.test(hex)) fail('A \\u in a string is not followed by four hex digits', i - 2); out += String.fromCharCode(parseInt(hex, 16)); i += 4; }
      else if (e === undefined) fail('The text ends inside a quoted string that opens here', from, { cut: true });
      else out += e;   // \" \\ and anything else stand for themselves
    }
  }
  function seq(open) {
    const from = i; i += open.length; const end = CLOSE[open], items = [];
    for (;;) {
      skip();
      if (i >= s.length) fail(`The text ends before ${OPEN[open]} opened here is closed`, from, { cut: true });
      if (s[i] === end) { i++; return items; }
      if (s[i] === ')' || s[i] === ']' || s[i] === '}') fail(`${OPEN[open][0].toUpperCase()}${OPEN[open].slice(1)} is closed by a ${s[i]}`);
      items.push(form());
    }
  }
  function map(ns = '') {
    const from = i, items = seq('{'), out = new Map();
    if (items.length % 2) fail('A { } holds a key with no value after it', from);
    for (let j = 0; j < items.length; j += 2) {
      let key = items[j];
      if (ns && isK(key)) key = key.ns === '_' ? K(key.name) : key.ns ? key : K(ns + '/' + key.k);
      out.set(key, items[j + 1]);
    }
    return out;
  }
  function number(word, from) {
    if (/^[+-]?\d+N?$/.test(word)) { const digits = word.replace(/N$/, ''), n = Number(digits); return Number.isSafeInteger(n) ? n : BigInt(digits); }
    if (/^[+-]?\d+(\.\d*)?([eE][+-]?\d+)?M?$/.test(word)) return Number(word.replace(/M$/, ''));
    return fail(`“${word.slice(0, 30)}” is not a number`, from);
  }
  function form() {
    skip();
    if (i >= s.length) fail('The text ends where a value should stand', i, { cut: true });
    const from = i, ch = s[i];
    if (ch === '"') return string();
    if (ch === '[') return seq('[');
    if (ch === '(') return new List(seq('('));
    if (ch === '{') return map();
    if (ch === ')' || ch === ']' || ch === '}') fail(`A ${ch} has nothing to close`);
    if (ch === '^') { i++; form(); return form(); }   // what is written about a value, left out
    if (ch === '\\') { i++; const word = (s[i] && STOP.test(s[i]) ? s[i++] : token()); if (word.length === 1) return new Char(word); if (word in NAMED) return new Char(NAMED[word]); if (/^u[0-9a-fA-F]{4}$/.test(word)) return new Char(String.fromCharCode(parseInt(word.slice(1), 16))); return fail(`“\\${word.slice(0, 20)}” is not a character`, from); }
    if (ch === '#') {
      if (s[i + 1] === '{') return new Set_(seq('#{'));
      if (s[i + 1] === '#') { i += 2; const word = token(); if (word === 'Inf') return Infinity; if (word === '-Inf') return -Infinity; if (word === 'NaN') return NaN; return fail(`“##${word.slice(0, 20)}” is not a number`, from); }
      if (s[i + 1] === ':') { i += 2; const ns = token(); skip(); if (s[i] !== '{' || !ns) fail('A #: is not followed by a name and a { }', from); return map(ns); }
      i++; const tag = token();
      if (!tag) fail('A # stands alone', from);
      const value = form();
      if (tag === 'uuid') { if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) fail('A #uuid is not followed by an id', from); return U(value); }
      return new Tagged(tag, value);
    }
    if (ch === ':') { i++; const word = token(); if (!word || word.startsWith(':')) fail('A : is not followed by a name', from); return K(word); }
    const word = token();
    if (!word) fail(`A ${ch} cannot stand here`, from);
    if (word === 'nil') return null; if (word === 'true') return true; if (word === 'false') return false;
    if (/^[+-]?\d/.test(word)) return number(word, from);
    return new Sym(word);
  }
  skip();
  if (i >= s.length) throw plain('There is nothing here to read', { empty: true });
  const value = form();
  skip();
  if (i < s.length) fail('There is more text after the end of the data', i, { more: true });
  return value;
}

const quote = text => '"' + String(text).replace(/[\\"]/g, '\\$&').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t') + '"';
const CHARS = Object.fromEntries(Object.entries(NAMED).map(([name, ch]) => [ch, name]));
function flat(v) {
  if (v === null || v === undefined) return 'nil';
  if (typeof v === 'boolean') return String(v);
  if (typeof v === 'number') return Number.isNaN(v) ? '##NaN' : v === Infinity ? '##Inf' : v === -Infinity ? '##-Inf' : String(v);
  if (typeof v === 'bigint') return String(v) + 'N';
  if (typeof v === 'string') return quote(v);
  if (isK(v)) return ':' + v.k;
  if (isU(v)) return '#uuid ' + quote(v.u);
  if (v instanceof Sym) return v.s;
  if (v instanceof Char) return '\\' + (CHARS[v.c] || v.c);
  if (v instanceof Tagged) return '#' + v.tag + ' ' + flat(v.value);
  if (Array.isArray(v)) return '[' + v.map(flat).join(' ') + ']';
  if (v instanceof List) return '(' + v.items.map(flat).join(' ') + ')';
  if (isSet(v)) return '#{' + v.items.map(flat).join(' ') + '}';
  if (isMap(v)) return '{' + [...v].map(([key, value]) => flat(key) + ' ' + flat(value)).join(', ') + '}';
  throw plain('A value that is not EDN cannot be written');
}
function write(v, width = 80) {
  const lines = (value, pad, room) => {
    const one = flat(value);
    if (one.length <= room || value === null || typeof value !== 'object' || isK(value) || isU(value) || value instanceof Sym || value instanceof Char) return one;
    const inner = pad + ' ';
    if (value instanceof Tagged) return '#' + value.tag + ' ' + lines(value.value, pad, room);
    if (isMap(value)) return '{' + [...value].map(([key, val]) => { const k = flat(key), short = flat(val); return k.length + 1 + short.length <= room - 1 ? k + ' ' + short : k + '\n' + inner + lines(val, inner, width - inner.length); }).join(',\n' + inner) + '}';
    const [open, close, items] = Array.isArray(value) ? ['[', ']', value] : isSet(value) ? ['#{', '}', value.items] : ['(', ')', value.items];
    const deep = pad + ' '.repeat(open.length);
    return open + items.map(item => lines(item, deep, width - deep.length)).join('\n' + deep) + close;
  };
  return lines(v, '', width) + '\n';
}

/* Transit JSON as Logseq reads and writes it. Written plainly (no short codes for repeated names, which a reader does not
   need); read with them, as Logseq's own writer uses them: a name longer than three letters that is a map's key, a keyword, a
   symbol or a tag is given a code (^0, ^1 …) the first time, and is written as that code after. */
const INT64 = 2n ** 63n;
function enc(v, key = false) {
  if (v === null || v === undefined) return key ? '~_' : null;
  if (typeof v === 'boolean') return key ? '~?' + (v ? 't' : 'f') : v;
  if (typeof v === 'number') { if (Number.isNaN(v)) return '~zNaN'; if (v === Infinity) return '~zINF'; if (v === -Infinity) return '~z-INF'; return key ? (Number.isInteger(v) ? '~i' : '~d') + v : v; }
  if (typeof v === 'bigint') return (v < INT64 && v >= -INT64 ? '~i' : '~n') + v;
  if (typeof v === 'string') return /^[~^`]/.test(v) ? '~' + v : v;
  if (isK(v)) return '~:' + v.k;
  if (isU(v)) return '~u' + v.u;
  if (v instanceof Sym) return '~$' + v.s;
  if (v instanceof Char) return '~c' + v.c;
  if (Array.isArray(v)) return v.map(item => enc(item));
  if (v instanceof List) return ['~#list', v.items.map(item => enc(item))];
  if (isSet(v)) return ['~#set', v.items.map(item => enc(item))];
  if (isMap(v)) {
    const simple = [...v.keys()].every(k => k === null || ['string', 'number', 'boolean', 'bigint'].includes(typeof k) || isK(k) || isU(k) || k instanceof Sym);
    const flatList = [...v].flatMap(([k, value]) => [enc(k, simple), enc(value)]);
    return simple ? ['^ ', ...flatList] : ['~#cmap', flatList];
  }
  if (v instanceof Tagged) {
    if (v.tag === 'inst' && typeof v.value === 'string') return '~t' + v.value;
    throw plain(`It holds a value written #${v.tag}, which cannot be handed to Logseq`);
  }
  throw plain('It holds a value that cannot be handed to Logseq');
}
const toTransit = v => { const body = enc(v); return JSON.stringify(body !== null && typeof body === 'object' ? body : ["~#'", body]); };

const CODES = 44, MOST = CODES * CODES;
function fromTransit(text) {
  let node;
  try { node = JSON.parse(String(text)); } catch (error) { throw plain('What Logseq handed over could not be read'); }
  const cache = []; let idx = 0;
  const cacheable = (s, key) => s.length > 3 && (key || (s[0] === '~' && (s[1] === ':' || s[1] === '$' || s[1] === '#')));
  const coded = s => s[0] === '^' && s[1] !== ' ' && s.length > 1;
  const at = code => code.length === 2 ? code.charCodeAt(1) - 48 : (code.charCodeAt(1) - 48) * CODES + code.charCodeAt(2) - 48;
  const TAG = Symbol('tag');
  function word(s) {
    if (s[0] !== '~') return s;
    const c = s[1], rest = s.slice(2);
    if (c === '~' || c === '^' || c === '`') return s.slice(1);
    if (c === ':') return K(rest); if (c === '$') return new Sym(rest); if (c === 'u') return U(rest); if (c === 'c') return new Char(rest);
    if (c === '_') return null; if (c === '?') return rest === 't';
    if (c === 'i' || c === 'n') { const n = Number(rest); return Number.isSafeInteger(n) ? n : BigInt(rest); }
    if (c === 'd' || c === 'f') return Number(rest);
    if (c === 'z') return rest === 'NaN' ? NaN : rest === 'INF' ? Infinity : -Infinity;
    if (c === 'm') return new Tagged('inst', new Date(Number(rest)).toISOString()); if (c === 't') return new Tagged('inst', rest);
    if (c === '#') return { [TAG]: rest };
    return new Tagged(c, rest);
  }
  function str(s, key) {
    if (cacheable(s, key)) { if (idx === MOST) idx = 0; cache[idx++] = s; return word(s); }
    if (coded(s)) { const kept = cache[at(s)]; if (kept === undefined) throw plain('What Logseq handed over could not be read'); return word(kept); }
    return word(s);
  }
  const tagged = (tag, rep) => tag === 'set' ? new Set_(rep) : tag === 'list' ? new List(rep) : tag === "'" ? rep : tag === 'cmap' ? new Map(rep.reduce((rows, item, n) => { if (n % 2) rows[rows.length - 1].push(item); else rows.push([item]); return rows; }, [])) : new Tagged(tag, rep);
  function dec(n, key = false) {
    if (typeof n === 'string') return str(n, key);
    if (n === null || typeof n !== 'object') return n;
    if (Array.isArray(n)) {
      if (n[0] === '^ ') { const out = new Map(); for (let j = 1; j < n.length; j += 2) { const k = dec(n[j], true); out.set(k, dec(n[j + 1])); } return out; }
      if (n.length === 2 && typeof n[0] === 'string') {
        const was = idx, head = str(n[0], false);
        if (head && head[TAG] !== undefined) return tagged(head[TAG], dec(n[1]));
        idx = was;   // not a tag: read again below, as one of the items
      }
      return n.map(item => dec(item));
    }
    const keys = Object.keys(n);
    if (keys.length === 1) { const head = str(keys[0], true); if (head && head[TAG] !== undefined) return tagged(head[TAG], dec(n[keys[0]])); return new Map([[head, dec(n[keys[0]])]]); }
    return new Map(keys.map(k => [str(k, true), dec(n[k])]));
  }
  return dec(node);
}

const api = { K, U, Kw, Uuid, Sym, Char, List, Set: Set_, Tagged, isK, isU, isMap, isSet, read, write, toTransit, fromTransit };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).edn = api;
})(typeof window !== 'undefined' ? window : globalThis);
