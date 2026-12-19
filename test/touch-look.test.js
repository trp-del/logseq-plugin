// The look stands in a file of its own beside the touch (18 December 2026): ground/touch.js hands it the selectors they
// share (touch.at), and ground/touch-look.js builds the sheets from them. Both run here as Logseq loads them, in order, so a
// name the sheets borrow and nobody hands over fails here, not in Logseq with every sheet gone.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const SHEETS = ['OPENED', 'MARKS', 'MENDS', 'FILL', 'HELD_PROPERTIES'];

function load(files) {
  const G = { host: () => ({}), setting: () => undefined }, context = { window: { PluginDoor: G } };
  for (const file of files) vm.runInNewContext(fs.readFileSync(require.resolve('../' + file), 'utf8'), context);
  return G;
}

test('ground/touch.js alone gives none of the sheets', () => {
  const G = load(['ground/look.js', 'ground/touch.js']);
  for (const key of [...SHEETS, 'CALM']) assert.equal(key in G.touch, false, key);
  assert.equal(typeof G.touch.at, 'object');
});

test('ground/touch-look.js builds every sheet apart from Logseq', () => {
  const G = load(['ground/look.js', 'ground/touch.js', 'ground/touch-look.js']);
  for (const key of SHEETS) assert.ok(typeof G.touch[key] === 'string' && G.touch[key].length > 0, key);
  assert.equal(Object.keys(G.touch.CALM).length, 21);
  for (const [key, sheet] of Object.entries(G.touch.CALM)) assert.equal(typeof sheet, 'string', 'CALM.' + key);
});
