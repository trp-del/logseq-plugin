/* BESIDE: a $ typed in a bullet stays one $ (the owner, 2 December 2026: "can we get rid of that $$?"). Logseq puts $$ and has
   no setting for it; ground/touch.js singleDollar types the one $. Switch it off to have Logseq's $$ back. */
(function () {
const G = window.PluginDoor;
G.part({
  key: 'dollar', title: 'One $ when typing $', about: 'A $ typed in a bullet stays one $, so an amount such as $97.10 is not taken for maths. Logseq on its own types $$.',
  start(base) { G.touch.singleDollar(base); },
});
})();
