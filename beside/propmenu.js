/* BESIDE: the list of properties Logseq opens to add or change one (P on a bullet, Add property in its menu) starts with the
   properties of the node's tag (the owner, 29 November 2026: "with P, the top of menu should be with properties associated with
   that tag, if there is a tag"). Logseq's list stays as it is, alphabetical, and keeps its own keys; above it stands a short
   list of the properties the node's tags give it, each a press that chooses that line of Logseq's list. The arrow keys go down
   through them and on into Logseq's list, and up again; Enter chooses the lit one; typed words narrow them as they narrow
   Logseq's. A node with no tag, or tags that give no property, has none of this. Nothing is written but what Logseq's own list
   writes. The list is drawn in the ground (touch.tagFirstProperties), which alone knows Logseq's markup. */
(function () {
const G = window.PluginDoor;
G.part({
  key: 'propmenu', title: 'Properties of its tag first', about: 'In the list of properties Logseq opens to add or change one, the properties of the node’s tag stand at the top.',
  start(base) { G.touch.tagFirstProperties(base); },
});
})();
