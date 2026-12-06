/* The meaning model's own arithmetic (the owner, 6 December 2026: "yes build 1 and 3", a small model that understands what a
   note is about, beside frame semantics). The model is all-MiniLM-L6-v2 (Apache-2.0), quantized, in vendor/minilm.onnx, run by
   onnxruntime-web (MIT) in ground/sense.js. Here: how its words are cut into the pieces it knows (BERT's WordPiece, lower case,
   accents taken off), and how its answer for each piece is made one vector for the whole text (the mean, made length 1). No
   Logseq here, and nothing of a note leaves this computer.
     vocab(text)              the word pieces the model knows, one a line (vendor/minilm-vocab.txt) -> Map(piece -> id)
     encode(words, vocab, most)  -> { ids, mask } with [CLS] first and [SEP] last, at most `most` pieces in all (128)
     pool(hidden, mask, dims) the vectors of the pieces (a flat array, piece after piece) -> one vector of length 1
     cosine(a, b)             how alike two such vectors are: 1 the same, 0 nothing in common */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
function vocab(text) { const out = new Map(); String(text).split('\n').forEach((piece, i) => { if (piece) out.set(piece, i); }); return out; }
const PUNCT = /[\p{P}\p{S}]/u, CJK = /[一-鿿㐀-䶿豈-﫿]/u;
// BERT's basic cut: control characters out, lower case, accents off, every punctuation mark and Chinese character a word of its own.
function basic(words) {
  const clean = String(words ?? '').replace(/[\u0000�]|[\p{Cc}\p{Cf}]/gu, c => /\s/.test(c) ? ' ' : '').toLowerCase().normalize('NFD').replace(/\p{Mn}/gu, '');
  const out = [];
  for (const word of clean.split(/\s+/)) {
    let at = '';
    for (const c of word) { if (PUNCT.test(c) || CJK.test(c)) { if (at) out.push(at); out.push(c); at = ''; } else at += c; }
    if (at) out.push(at);
  }
  return out;
}
// The longest piece the model knows from the start of a word, then the longest "##" piece after it; a word it cannot cut is [UNK].
function pieces(word, vocab) {
  if (word.length > 100) return ['[UNK]'];
  const out = [];
  for (let start = 0; start < word.length;) {
    let end = word.length, got = null;
    while (start < end) { const piece = (start ? '##' : '') + word.slice(start, end); if (vocab.has(piece)) { got = piece; break; } end--; }
    if (!got) return ['[UNK]'];
    out.push(got); start = end;
  }
  return out;
}
function encode(words, vocab, most = 128) {
  const all = basic(words).flatMap(w => pieces(w, vocab)).slice(0, most - 2), ids = [vocab.get('[CLS]'), ...all.map(p => vocab.get(p) ?? vocab.get('[UNK]')), vocab.get('[SEP]')];
  return { ids, mask: ids.map(() => 1) };
}
function pool(hidden, mask, dims) {
  const out = new Float32Array(dims); let n = 0;
  mask.forEach((m, t) => { if (!m) return; n++; for (let d = 0; d < dims; d++) out[d] += hidden[t * dims + d]; });
  let len = 0;
  for (let d = 0; d < dims; d++) { out[d] /= n || 1; len += out[d] * out[d]; }
  len = Math.sqrt(len) || 1;
  for (let d = 0; d < dims; d++) out[d] /= len;
  return out;
}
function cosine(a, b) { if (!a || !b || a.length !== b.length) return 0; let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }
const api = { vocab, basic, pieces, encode, pool, cosine };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).embed = api;
})(typeof window !== 'undefined' ? window : globalThis);
