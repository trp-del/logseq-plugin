// The plugin's files, in the order they load (loader.js reads this list). The order is the stack: the frame, the pieces that
// decide (core, no Logseq in them), the ground, the node, then each part that stands on them. main.js, last, starts the parts.
window.PluginFiles = [
  'plugin.js',
  'core/words.js', 'core/days.js', 'core/lists.js', 'core/tags.js', 'core/sentence.js', 'core/todo.js', 'core/sure.js',
  'core/extract.js', 'core/tagweights.js', 'core/around.js', 'core/same.js', 'core/coherence.js', 'core/wants.js', 'core/search.js', 'core/filewords.js', 'core/move.js', 'core/update.js', 'core/view.js', 'core/reads.js', 'core/time.js', 'core/export.js', 'core/markdown.js', 'core/paper.js', 'core/sheet.js', 'core/hidden.js', 'core/graphs.js', 'core/groups.js', 'core/structure.js', 'core/through.js', 'core/copies.js', 'core/edn.js', 'core/imports.js', 'core/checksum.js', 'core/tagtrial.js',
  'ground/look.js', 'ground/read.js', 'ground/write.js', 'ground/backup.js', 'ground/touch.js', 'ground/touch-look.js', 'ground/inside.js', 'ground/found.js', 'ground/imports.js', 'ground/nemotron.js',
  'node/menu.js', 'node/undo.js', 'node/ask.js', 'node/line.js', 'node/node.js', 'node/view.js', 'node/followed.js', 'node/add.js', 'node/pick.js', 'node/time.js', 'node/table.js', 'node/empty.js',
  'page/relations.js', 'page/place.js', 'page/recycle.js', 'page/backups.js', 'page/imports.js',
  'arrive/search.js', 'arrive/todo.js',
  'write/sure.js', 'write/formalise.js', 'write/where.js', 'write/place.js', 'write/link.js',
  'tend/move.js', 'tend/ontology.js',
  'beside/calm.js', 'beside/dollar.js', 'beside/notes.js', 'beside/folded.js', 'beside/glide.js', 'beside/update.js', 'beside/sheets.js', 'beside/export.js', 'beside/keys.js', 'beside/structure.js', 'beside/graphs.js', 'beside/headings.js', 'beside/propmenu.js', 'beside/hidden.js', 'beside/nemotron.js', 'beside/settings.js',
  'main.js',
];
