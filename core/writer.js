/* The writing model's side that needs no model (the owner, 7 December 2026: "build 4": a small writing model on this Mac reads
   a whole sentence and fills every property it names at once). Its words are cut into pieces as the model learned them
   (byte-level BPE, as Qwen's tokenizer.json gives it), the question is written in the model's chat form, and what it answers
   (a JSON object) is read back and checked against the bullet's own words, so a value it made up is never offered. No Logseq here.
     compact(json)          tokenizer.json -> { vocab: [piece], merges: [[a, b]], added: [[content, id]] } (kept on this Mac)
     cutter(small, family)  the pieces ready to cut with: { ids, ranks, added, pieces, split }; family 'qwen' or 'cpm'
     encode(text, c)        the ids of a text, with <|im_start|> and the like read as one each
     decode(ids, c)         the words of ids
     ask(facts, family)     the chat for one bullet, as a tool to call: each empty property an argument with its kind and the
                            values it may hold, then today and the words -> text to encode; facts: { text, today, props: [{ title, kind: 'number' | 'date' | 'yes or
                            no' | 'words' | 'page', choices?: [words], pages?: [names] }] }
     answer(raw)            the JSON object in what the model wrote, or null
     keys(props)            what the model is led through, one property at a time: [{ title, quoted }] (the plugin writes each
                            name and the model only its value, so it cannot wander off into names of its own)
     read(said, facts)      what it said, held against the bullet's words: [{ ident, value, label }], only values the words
                            bear out: a number written in them, a day they say, a page whose name or a word of it they hold,
                            words they hold, a choice named. facts: { text, today, props: [{ ident, title, kind, options:
                            [{ value, label }] }] } */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const X = node ? require('./extract.js') : (root.PluginDoor || {}).extract;   // not in the worker, which only cuts words
// GPT-2's byte to letter map: every byte has a printable letter of its own.
const BYTES = (() => {
  const keep = []; for (let b = 33; b <= 126; b++) keep.push(b); for (let b = 161; b <= 172; b++) keep.push(b); for (let b = 174; b <= 255; b++) keep.push(b);
  const to = new Array(256); let n = 0;
  for (let b = 0; b < 256; b++) to[b] = String.fromCharCode(keep.includes(b) ? b : 256 + n++);
  return to;
})();
const FROM = new Map(BYTES.map((ch, b) => [ch, b]));
/* How the words are split before their pieces are found, as each model learned it: Qwen takes a number a digit at a time,
   MiniCPM5 up to three digits together (their tokenizer.json; checked against Hugging Face's own tokenizer on 113 questions). */
const SPLITS = {
  qwen: /'(?:[sS]|[tT]|[rR][eE]|[vV][eE]|[mM]|[lL][lL]|[dD])|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu,
  cpm: /'(?:[sS]|[tT]|[rR][eE]|[vV][eE]|[mM]|[lL][lL]|[dD])|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu,
};
function compact(json) {
  const vocab = []; for (const [piece, id] of Object.entries(json.model.vocab)) vocab[id] = piece;
  return { vocab, merges: json.model.merges.map(m => Array.isArray(m) ? m : m.split(' ')), added: json.added_tokens.map(a => [a.content, a.id]) };
}
function cutter(small, family = 'qwen') {
  const ids = new Map(small.vocab.map((piece, id) => [piece, id])), ranks = new Map(small.merges.map(([a, b], i) => [a + ' ' + b, i]));
  const pieces = [...small.vocab]; for (const [content, id] of small.added) pieces[id] = content;
  return { ids, ranks, added: new Map(small.added), pieces, cache: new Map(), split: SPLITS[family] || SPLITS.qwen };
}
function word(w, c) {
  const had = c.cache.get(w); if (had) return had;
  let parts = [...w];
  while (parts.length > 1) {
    let best = -1, at = -1;
    for (let i = 0; i < parts.length - 1; i++) { const r = c.ranks.get(parts[i] + ' ' + parts[i + 1]); if (r !== undefined && (best < 0 || r < best)) { best = r; at = i; } }
    if (at < 0) break;
    const a = parts[at], b = parts[at + 1], next = [];
    for (let i = 0; i < parts.length; i++) { if (i < parts.length - 1 && parts[i] === a && parts[i + 1] === b) { next.push(a + b); i++; } else next.push(parts[i]); }
    parts = next;
  }
  const out = parts.map(p => c.ids.get(p)).filter(id => id !== undefined);
  if (c.cache.size > 20000) c.cache.clear();
  c.cache.set(w, out);
  return out;
}
function encode(text, c) {
  const out = [], specials = [...c.added.keys()].sort((a, b) => b.length - a.length), utf8 = new TextEncoder();
  let rest = String(text ?? '').normalize('NFC');
  while (rest) {
    let at = -1, which = '';
    for (const s of specials) { const i = rest.indexOf(s); if (i >= 0 && (at < 0 || i < at)) { at = i; which = s; } }
    const plain = at < 0 ? rest : rest.slice(0, at);
    for (const m of plain.matchAll(c.split || SPLITS.qwen)) out.push(...word([...utf8.encode(m[0])].map(b => BYTES[b]).join(''), c));
    if (at < 0) break;
    out.push(c.added.get(which)); rest = rest.slice(at + which.length);
  }
  return out;
}
function decode(ids, c) {
  const bytes = [];
  let text = '';
  const flush = () => { if (bytes.length) { text += new TextDecoder().decode(new Uint8Array(bytes)); bytes.length = 0; } };
  for (const id of ids) {
    const piece = c.pieces[id]; if (piece == null) continue;
    if (c.added.has(piece)) { flush(); text += piece; continue; }
    for (const ch of piece) { const b = FROM.get(ch); if (b !== undefined) bytes.push(b); }
  }
  flush();
  return text;
}
const DAYS = (day) => { const s = String(day); return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`; };
/* The question is put in the form Liquid's models are trained on, a tool to call (the owner, 13 December 2026: "can your prompt
   be improved to be more aligned with liquid's model"): the properties are the tool's arguments, each held to the values the
   words name, and the answer is the call. On 56 made-up bullets (99 choices between two values or more) Qwen3 chose right 90
   times asked this way, 80 asked plainly as before; MiniCPM5 2B 97 (references/decided.md). */
const TOOL = 'Fill in the properties of the note. Each property name says what it holds; pick the value from the note that plays that part, or "" if the note does not say it.';
function ask({ text, today, props }, family = 'qwen') {
  const kind = p => p.kind === 'date' ? 'a day, YYYY-MM-DD' : p.kind === 'number' ? 'a number' : p.kind === 'yes or no' ? 'true or false' : p.kind === 'words' ? 'a few words' : 'a page';
  const arg = p => ({ type: 'string', ...(p.values ? { enum: [...p.values, ''] } : p.choices ? { enum: [...p.choices, ''] } : {}), description: kind(p) + (!p.values && p.pages?.length ? `, such as ${p.pages.slice(0, 12).join(', ')}` : '') });
  const tool = { name: 'fill_properties', description: TOOL, parameters: { type: 'object', properties: Object.fromEntries(props.map(p => [p.title, arg(p)])) } };
  return `${family === 'cpm' ? '<s>' : ''}<|im_start|>system\nOutput function calls as JSON.\nList of tools: [${JSON.stringify(tool)}]<|im_end|>\n<|im_start|>user\nToday is ${DAYS(today)}. Note: ${JSON.stringify(String(text))}<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n<|tool_call_start|>[{"name": "fill_properties", "arguments": {\n`;
}
function answer(raw) {
  const text = '{' + String(raw ?? '');
  const end = text.indexOf('}');
  if (end < 0) return null;
  try { const got = JSON.parse(text.slice(0, end + 1)); return got && typeof got === 'object' && !Array.isArray(got) ? got : null; } catch (error) { return null; }
}
// Where the question stops being the same for every bullet: after the tool's first line, where a new line cuts the words as the
// whole is cut (the tool itself holds the bullet's values); the part before is read once and kept (ground/writer.js).
const opening = prompt => { const at = String(prompt).indexOf('JSON.\n'); return at > 0 ? at + 'JSON.\n'.length : 0; };
const keys = props => props.map(p => p.values ? { title: p.title, quoted: true, values: p.values } : { title: p.title, quoted: p.kind !== 'number' });
/* What each property could be given and still be offered (read below holds the same): the amounts and numbers the words name,
   the days they say, the pages and choices whose name, or a word of it, they hold. The model is asked to choose among these
   only, and only for the properties that have any (the owner, 7 December 2026: "try making the writing model faster"): it
   then decides at the first word-piece where the values part instead of writing each one out, and a bullet with nothing it
   could fill is not read at all. facts as read takes them; answers the props that have values, each with values: [words]. */
function candidates(facts) {
  const text = String(facts.text ?? ''), lower = low(text), uniq = list => [...new Set(list)];
  const found = X.dates(text, facts.today), days = uniq(found.map(d => DAYS(d.value)));
  const numbers = uniq([...X.money(text).map(m => String(m.value)), ...plain(text, found).map(m => String(Number(m[0])))]);
  const fits = o => lower.includes(low(o.label)) || low(o.label).split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !STOP.has(w)).some(w => new RegExp(`\\b${w}`).test(lower)) || o.linked;
  return facts.props.map(p => ({ ...p, values: p.kind === 'number' ? numbers : p.kind === 'date' ? days : p.options ? uniq(p.options.filter(fits).map(o => o.label)) : [] })).filter(p => p.values.length);
}
const STOP = new Set(['the', 'and', 'for', 'from', 'with', 'bank', 'card', 'account', 'company', 'inc']);
const low = text => String(text ?? '').toLowerCase();
// The plain numbers of the words, those inside a day they say left out ("Dec 3" is no amount of 3).
const plain = (text, days) => [...text.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?![\w])/g)].filter(m => !days.some(d => m.index >= d.at && m.index < d.end));
function read(said, facts) {
  const text = String(facts.text ?? ''), lower = low(text), out = [];
  const numbers = new Set([...X.money(text).map(m => m.value), ...plain(text, X.dates(text, facts.today)).map(m => Number(m[0]))]);
  const days = new Set(X.dates(text, facts.today).map(d => d.value));
  for (const p of facts.props) {
    const raw = String(said?.[p.title] ?? '').trim();
    if (!raw || /^(null|none|n\/a|unknown|-)$/i.test(raw)) continue;
    if (p.kind === 'number') { const n = Number(raw.replace(/[$,\s]/g, '')); if (Number.isFinite(n) && numbers.has(n)) out.push({ ident: p.ident, value: n, label: String(n) }); continue; }
    if (p.kind === 'date') { const m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), day = m ? Number(m[1]) * 10000 + Number(m[2]) * 100 + Number(m[3]) : 0; if (days.has(day)) out.push({ ident: p.ident, value: day, label: raw }); continue; }
    if (p.options) {
      const one = p.options.find(o => low(o.label) === low(raw)) || p.options.find(o => low(o.label).includes(low(raw)) && raw.length >= 4);
      if (!one) continue;
      const words = low(one.label).split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !STOP.has(w));
      if (lower.includes(low(one.label)) || words.some(w => new RegExp(`\\b${w}`).test(lower)) || one.linked) out.push({ ident: p.ident, value: one.value, label: one.label });
      continue;
    }
    if (p.kind === 'words' && raw.length <= 60 && lower.includes(low(raw))) out.push({ ident: p.ident, value: raw, label: raw });
  }
  return out;
}
const api = { compact, cutter, encode, decode, ask, opening, answer, keys, candidates, read, DAYS };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).writer = api;
})(typeof window !== 'undefined' ? window : globalThis);
