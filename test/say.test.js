// A notice never reaches Logseq's showMsg starting with "[:", which Logseq would run as hiccup in its own window.
const test = require('node:test'), assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs');

function frame() {
  const shown = [], window = {};
  const logseq = { UI: { showMsg: (text, status, opts) => { shown.push({ text, status, opts }); } } };
  vm.runInNewContext(fs.readFileSync(require.resolve('../plugin.js'), 'utf8'), { window, logseq, console });
  return { G: window.PluginDoor, shown };
}

test('words that would read as hiccup are handed with a zero-width space first', () => {
  const { G, shown } = frame();
  const title = '[:div {:dangerouslySetInnerHTML {:__html "<b>x</b>"}}] ;';
  for (const words of [`${title} is in Logseq’s Recycle.`, `  \n${title} is tagged Note`, `\u00a0\ufeff${title}`]) {
    G.say(words, 'success');
    const text = shown.at(-1).text;
    assert.equal(typeof text, 'string');
    assert.ok(!text.trimStart().startsWith('[:'), `still reads as hiccup: ${JSON.stringify(text)}`);
    assert.equal(text, '\u200B' + words);
  }
});

test('every other notice is handed as it was', () => {
  const { G, shown } = frame();
  for (const words of ['Moved 3 tags', '[[Page]] is tagged Note', '[x] done', 'A tag “[:b]” was made', '']) {
    G.say(words, 'info');
    assert.equal(shown.at(-1).text, words);
  }
});

test('a notice asked to stay keeps its own words, and its key and timeout', () => {
  const { G, shown } = frame();
  const words = '[:span "x"] could not be tagged';
  G.say(words, 'warning', true, 'calm');
  assert.ok(G.say.kept.has(words));
  assert.deepEqual({ ...shown.at(-1).opts }, { key: 'logseq-plugin-calm', timeout: 0 });
  assert.ok(shown.at(-1).text.includes(words));
});
