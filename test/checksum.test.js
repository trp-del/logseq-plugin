// node --test test/     SHA-256 a piece at a time (core/checksum.js), against Node's own, for pieces of every size.
const test = require('node:test'), assert = require('node:assert'), crypto = require('node:crypto');
const sha256 = require('../core/checksum.js');
const node = bytes => crypto.createHash('sha256').update(bytes).digest('hex');

test('the empty file and "abc" give the published checksums', () => {
  assert.strictEqual(sha256().hex(), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.strictEqual(sha256().add(Buffer.from('abc')).hex(), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('any length, in pieces of any size, gives what Node gives for the whole', () => {
  const bytes = crypto.randomBytes(5000);
  for (const length of [1, 55, 56, 63, 64, 65, 119, 120, 128, 1000, 5000]) {
    const whole = bytes.subarray(0, length);
    for (const piece of [1, 7, 64, 100, 5000]) {
      const h = sha256();
      for (let at = 0; at < length; at += piece) h.add(whole.subarray(at, at + piece));
      assert.strictEqual(h.hex(), node(whole), `${length} bytes in pieces of ${piece}`);
    }
  }
});
