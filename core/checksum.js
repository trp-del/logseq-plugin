/* SHA-256, a piece at a time, so a file of gigabytes is checked as it comes in without being held whole (the browser's own
   crypto.subtle.digest takes a file only whole). Used to check each file of a model downloaded from Hugging Face against the
   checksum Hugging Face publishes for it (ground/nemotron.js). No Logseq here.
     const h = sha256(); h.add(bytes); h.add(more); h.hex()   bytes: Uint8Array pieces, of any length */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
function sha256() {
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const W = new Uint32Array(64), block = new Uint8Array(64);
  let used = 0, total = 0, done = null;
  // one block of 64 bytes, from `bytes` at `at`
  function step(bytes, at) {
    for (let i = 0; i < 16; i++, at += 4) W[i] = (bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3];
    for (let i = 16; i < 64; i++) {
      const a = W[i - 15], b = W[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3), s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7)), ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10)), maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  const api = {
    add(bytes) {
      if (done) throw new Error('sha256: add after hex');
      let at = 0;
      total += bytes.length;
      if (used) { const take = Math.min(64 - used, bytes.length); block.set(bytes.subarray(0, take), used); used += take; at = take; if (used === 64) { step(block, 0); used = 0; } }
      for (; at + 64 <= bytes.length; at += 64) step(bytes, at);
      if (at < bytes.length) { block.set(bytes.subarray(at), 0); used = bytes.length - at; }
      return api;
    },
    hex() {
      if (done) return done;
      const bits = total * 8, tail = new Uint8Array((used < 56 ? 64 : 128) - used);
      tail[0] = 0x80;
      for (let i = 0; i < 8; i++) tail[tail.length - 1 - i] = Math.floor(bits / 2 ** (8 * i)) & 0xff;
      const keep = total; api.add(tail); total = keep;
      done = [...H].map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
      return done;
    },
  };
  return api;
}
if (node) module.exports = sha256;
else (root.PluginDoor ||= {}).sha256 = sha256;
})(typeof window !== 'undefined' ? window : globalThis);
