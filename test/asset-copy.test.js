// node --test test/asset-copy.test.js     The files an import's bullets show are copied only from an assets folder into this graph's own.
const test = require('node:test'), assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs');

const HERE = '/graphs/here', THERE = '/graphs/there';
const U = n => `6b10f09b-1e0c-4017-a807-${String(n).padStart(12, '0')}`;

// ground/imports.js with the graph, the plugin's storage and the copy itself stood in for: nothing is read or written on disk.
function setup(files) {
  const kept = new Map([['imports-logseq_db_here.json', JSON.stringify([{ id: 'r1', files }])]]), copies = [];
  const G = {
    imports: {}, edn: {},
    read: { UUID: /^[0-9a-f-]{36}$/i, isId: () => false, among: () => '', amongUuids: () => '', graph: async () => 'logseq_db_here', forget() {} },
    touch: { copyFile: async (from, to) => { copies.push([from, to]); return 'copied'; } },
  };
  const logseq = {
    App: { getCurrentGraph: async () => ({ name: 'logseq_db_here', path: HERE + '/' }) },
    FileStorage: { setItem: async (k, v) => { kept.set(k, v); }, getItem: async k => kept.get(k), hasItem: async k => kept.has(k), removeItem: async k => { kept.delete(k); } },
  };
  vm.runInNewContext(fs.readFileSync(require.resolve('../ground/imports.js'), 'utf8'), { window: { PluginDoor: G }, logseq, console });
  return { files: async () => JSON.parse(JSON.stringify(await G.carried.files('r1'))), copies };   // its answer, in this test's own kind of object
}

test('a file whose type is an ordinary name is copied into this graph’s assets folder, under its bullet’s id', async () => {
  const { files, copies } = setup([
    { uuid: U(1), title: 'photo', type: 'png', from: `${THERE}/assets/${U(9)}.png` },
    { uuid: U(2), title: 'notes', type: 'tar.gz', from: `${THERE}/assets/${U(8)}.tar.gz` },
    // on a Mac a backslash is a letter of a file's name like any other: still one name, inside assets
    { uuid: U(3), title: 'odd', type: 'x\\..\\a', from: `${THERE}/assets/${U(7)}.x\\..\\a` },
    { uuid: U(4), title: 'gone', type: 'png', from: '' },
  ]);
  assert.deepEqual(await files(), { copied: 3, there: 0, missing: ['gone.png'] });
  assert.deepEqual(copies, [
    [`${THERE}/assets/${U(9)}.png`, `${HERE}/assets/${U(1)}.png`],
    [`${THERE}/assets/${U(8)}.tar.gz`, `${HERE}/assets/${U(2)}.tar.gz`],
    [`${THERE}/assets/${U(7)}.x\\..\\a`, `${HERE}/assets/${U(3)}.x\\..\\a`],
  ]);
});

test('a type, an id or a source that would lead out of an assets folder copies nothing, and is said to be missing', async () => {
  const good = `${THERE}/assets/${U(9)}.png`;
  const attacks = [
    { uuid: U(1), title: 'a', type: 'x/../../../../../Library/LaunchAgents/a.plist', from: good },
    { uuid: U(2), title: 'b', type: '/../../a', from: good },
    { uuid: '../../../Library/LaunchAgents/c', title: 'c', type: 'plist', from: good },
    { uuid: U(4), title: 'd', type: 'png', from: `${THERE}/assets/${U(9)}.png/../../../../etc/passwd` },
    { uuid: U(5), title: 'e', type: 'png', from: `${THERE}/assets/../../secret/${U(9)}.png` },
    { uuid: U(6), title: 'f', type: 'png', from: `${THERE}/notes/../assets/${U(9)}.png` },
    { uuid: U(7), title: 'g', type: 'png', from: `/etc/${U(9)}.png` },
  ];
  const { files, copies } = setup(attacks);
  assert.deepEqual(await files(), { copied: 0, there: 0, missing: attacks.map(one => `${one.title}.${one.type}`) });
  assert.deepEqual(copies, []);
});
