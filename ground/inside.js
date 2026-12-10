/* The words inside the graph's files, for Search (the owner, 10 December 2026: "Searching withing files would be good").
   core/filewords.js reads the words out of a file's bytes; here the bytes are fetched and what was read is kept. Each file is
   read once, in the background and one at a time, when Search is first opened: from the graph's assets folder, where Logseq
   keeps a file as <its node's uuid>.<type> (touch.file reads it there). What was read is kept on this Mac (IndexedDB,
   logseq-plugin-inside) under the file's node, so a later session reads only the files added since. Nothing leaves this computer.
     inside.start()            read the files not read yet; Search calls it each time it is opened
     inside.of(file)           the words read of a file ({ uuid }), in small letters; '' where none were read (yet)
     inside.near(file, words)  the words around the first of them, as written in the file
     inside.changed(fn)        fn() once a run has read files it had not (Search then asks again); returns the off switch */
(function () {
const G = window.PluginDoor, F = G.filewords;
const read = new Map(), low = new Map(), tried = new Set(), hear = new Set();
const BIGGEST = 80 * 1024 * 1024;   // a file larger is left unread: reading it would hold the window up
let base = null, running = null;
const store = () => base ||= new Promise(done => {
  try {
    const ask = indexedDB.open('logseq-plugin-inside', 1);
    ask.onupgradeneeded = () => ask.result.createObjectStore('words');
    ask.onsuccess = () => done(ask.result); ask.onerror = () => done(null);
  } catch (error) { done(null); }
});
const all = async () => { const db = await store(); if (!db) return []; return new Promise(done => { const out = [], cursor = db.transaction('words').objectStore('words').openCursor(); cursor.onsuccess = () => { const at = cursor.result; if (!at) return done(out); out.push([at.key, at.value]); at.continue(); }; cursor.onerror = () => done(out); }); };
const keep = async (uuid, text) => { const db = await store(); if (!db) return; await new Promise(done => { const t = db.transaction('words', 'readwrite'); t.objectStore('words').put(text, uuid); t.oncomplete = t.onerror = () => done(); }); };
const put = (uuid, text) => { read.set(uuid, text); low.set(uuid, text.toLowerCase()); };
const inflate = async bytes => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
const rest = () => new Promise(done => setTimeout(done, 40));
async function run() {
  if (!read.size) for (const [uuid, text] of await all()) if (typeof text === 'string') put(uuid, text);
  const folder = String((await logseq.App.getCurrentGraph())?.path || '').replace(/\/$/, '');
  if (!folder) return;
  const waiting = (await G.read.allFiles()).filter(file => F.readable(file.type) && !read.has(file.uuid) && !tried.has(file.uuid));
  let fresh = 0;
  for (const file of waiting) {
    tried.add(file.uuid);
    let text = null;
    try {
      const got = await G.touch.file(`${folder}/assets/${file.uuid}.${file.type}`);
      if (got.size <= BIGGEST) text = await F.text(file.type, got.bytes, { inflate, pdf: G.touch.pdfText });
    } catch (error) { text = null; }   // not in the folder (yet), or not readable: tried again next session
    if (text != null) { put(file.uuid, text); await keep(file.uuid, text); if (text) fresh++; }
    await rest();
  }
  if (fresh) for (const fn of hear) try { fn(); } catch (error) { console.warn('Logseq Plugin: after reading files', error); }
}
const start = () => running ||= run().catch(error => console.warn('Logseq Plugin: the files could not be read for Search', error)).finally(() => { running = null; });
const of = file => low.get(file?.uuid) || '';
const near = (file, words) => F.near(read.get(file?.uuid) || '', words);
const changed = fn => { hear.add(fn); return () => hear.delete(fn); };
G.inside = { start, of, near, changed };
})();
