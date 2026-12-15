const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

function setup() {
  const listeners = {}, box = { tagName: 'TEXTAREA', id: 'edit-block-test', dispatchEvent: () => true, value: '' };
  const doc = { activeElement: box, defaultView: { KeyboardEvent: class {} },
    execCommand(command, _, key) { assert.equal(command, 'insertText'); box.value += key; } };
  const G = { host: () => doc, look: { kind: () => '' }, setting: key => G[key] };
  vm.runInNewContext(fs.readFileSync(require.resolve('../ground/touch.js'), 'utf8'), { window: { PluginDoor: G } });
  G.touch.hyperLink({ listen(target, type, fn) { listeners[type] = fn; } });
  function press(event, type = 'keydown') {
    let taken = false;
    listeners[type]({ ...event, preventDefault() { taken = true; }, stopImmediatePropagation() {} });
    return taken;
  }
  return { G, doc, box, press };
}

const hyper = { key: 'Shift', metaKey: true, ctrlKey: true, altKey: true, shiftKey: true };
test('Hyper only starts a link when explicitly assigned', () => {
  const { G, press, box } = setup();
  press(hyper); press(hyper, 'keyup');
  assert.equal(box.value, '');
  G.linkShortcut = 'Hyper';
  press(hyper); press({ ...hyper, key: 'l', code: 'KeyL' }); press(hyper, 'keyup');
  assert.equal(box.value, '');
  press(hyper); press(hyper, 'keyup');
  assert.equal(box.value, '[[');
});

test('changing the shortcut replaces Hyper immediately and requires an exact match in a bullet', () => {
  const { G, doc, press, box } = setup();
  const combo = { ctrlKey: true, shiftKey: true, code: 'KeyL', key: 'L' };
  G.linkShortcut = G.touch.linkShortcut(combo);
  assert.equal(G.linkShortcut, 'Ctrl+Shift+L');
  press(hyper); press(hyper, 'keyup');
  assert.equal(press({ ...combo, altKey: true }), false);
  assert.equal(press({ ...combo, isComposing: true }), false);
  assert.equal(press(combo), true);
  assert.equal(press({ ...combo, repeat: true }), true);
  assert.equal(box.value, '[[');
  doc.activeElement = { tagName: 'TEXTAREA', id: 'search' };
  assert.equal(press(combo), false);
  doc.activeElement = box;
  G.linkShortcut = 'F18';
  assert.equal(press(combo), false);
  assert.equal(press({ key: 'F18', code: 'F18' }), true);
  assert.equal(box.value, '[[[[');
  assert.equal(G.touch.linkShortcut({ code: 'KeyL', shiftKey: true }), '');
});

test('Writing preferences record a shortcut and Backspace clears it', async () => {
  const { G } = setup(), el = {};
  Object.assign(G, { parts: [], part: part => G.parts.push(part), hidden: { list: () => [] }, on: () => true, esc: String });
  Object.assign(G.touch, {
    topMenu() {}, command() {}, icon: () => '', kept: () => ({ get() {}, drop() {} }),
    page(name, title, draw) { draw(el); return {}; },
    keep(settings) { Object.assign(G, settings); },
  });
  for (const path of ['../write/link.js', '../beside/settings.js']) {
    vm.runInNewContext(fs.readFileSync(require.resolve(path), 'utf8'), { window: { PluginDoor: G } });
  }
  G.parts.find(part => part.key === 'settings').start({ style() {}, onStop() {} });
  const record = event => el.onkeydown({ target: { matches: () => true }, preventDefault() {}, stopPropagation() {}, ...event });
  assert.match(el.innerHTML, /data-link-shortcut value=""/);
  await record({ key: 'l', code: 'KeyL' });
  assert.equal(G.linkShortcut, undefined);
  await record({ key: 'F18', code: 'F18' });
  assert.match(el.innerHTML, /data-link-shortcut value="F18"/);
  await record({ key: 'Backspace' });
  assert.equal(G.linkShortcut, '');
  assert.match(el.innerHTML, /data-link-shortcut value=""/);
  await record(hyper);
  await el.onkeyup({ target: { matches: () => true } });
  assert.equal(G.linkShortcut, 'Hyper');
});
