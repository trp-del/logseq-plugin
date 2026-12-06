/* The grammar library (vendor/compromise.js: English verb forms, plurals, parts of speech; 350 KB, other people's code, loaded
   as it came). The sentence reader under Auto-fill needs it (core/reader.js). It is not loaded with the plugin: G.grammar()
   loads it when first asked, once, and answers whether it is there. Nothing is fetched from the network: the file comes with
   the plugin. G.grammar.frames() loads the verb dictionary the same way. */
(function () {
const G = window.PluginDoor, here = document.currentScript?.src || '';
let asked = null;
G.grammar = () => asked ||= new Promise(done => {
  if (typeof window.nlp === 'function') { done(true); return; }
  const script = document.createElement('script');
  script.src = new URL('../vendor/compromise.js', here).href;
  script.onload = () => done(typeof window.nlp === 'function');
  script.onerror = () => { console.error('Logseq Plugin: the grammar library could not be loaded; Auto-fill reads without it'); done(false); };
  document.body.appendChild(script);
});
/* VerbNet's verbs (vendor/verbnet-frames.json, 250 KB; tools/verbnet-frames.py makes it), for core/frames.js: loaded when
   first asked, once; null where it cannot be. */
let lexicon = null;
G.grammar.frames = () => lexicon ||= fetch(new URL('../vendor/verbnet-frames.json', here).href).then(r => r.json()).catch(error => { console.error('Logseq Plugin: the verb dictionary could not be loaded; Auto-fill reads without it', error?.message); return null; });
})();
