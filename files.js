// The plugin's files, in the order they load (loader.js reads this list). The order is the stack: the frame, the pieces that
// decide (core, no Logseq in them), the ground, the node, then each part that stands on them. main.js, last, starts the parts.
window.PluginFiles = [
  'plugin.js',
  'core/meaning.js',   // reading by meaning (core/extract.js asks it), needing no other piece
  'core/words.js', 'core/days.js', 'core/lists.js', 'core/tags.js', 'core/sentence.js', 'core/todo.js', 'core/sure.js',
  'core/read-text.js', 'core/read-engine.js', 'core/read-schema.js', 'core/read-names.js', 'core/read-dates.js', 'core/read-roles.js', 'core/read-context.js', 'core/read-propose.js', 'core/reader.js',   // the sentence reader under Auto-fill, each standing on those before it
  'core/extract.js', 'core/embed.js', 'core/regions.js', 'core/same.js', 'core/coherence.js', 'core/writer.js', 'core/benchset.js', 'core/wants.js', 'core/frames.js', 'core/context.js', 'core/score.js', 'core/filltest.js', 'core/search.js', 'core/filewords.js', 'core/move.js', 'core/update.js', 'core/view.js', 'core/reads.js', 'core/time.js', 'core/export.js', 'core/diagnose.js', 'core/markdown.js', 'core/paper.js', 'core/sheet.js', 'core/hidden.js', 'core/graphs.js', 'core/groups.js', 'core/through.js', 'core/copies.js', 'core/edn.js', 'core/imports.js',
  'ground/look.js', 'ground/read.js', 'ground/write.js', 'ground/backup.js', 'ground/outside.js', 'ground/touch.js', 'ground/inside.js', 'ground/found.js', 'ground/imports.js', 'ground/diagnose.js', 'ground/grammar.js', 'ground/sense.js', 'ground/kinds.js', 'ground/likewise.js', 'ground/writer.js',
  'node/menu.js', 'node/undo.js', 'node/ask.js', 'node/line.js', 'node/node.js', 'node/view.js', 'node/followed.js', 'node/add.js', 'node/pick.js', 'node/time.js', 'node/table.js', 'node/empty.js',
  'page/relations.js', 'page/place.js', 'page/recycle.js', 'page/backups.js', 'page/imports.js',
  'arrive/search.js', 'arrive/todo.js',
  'write/sure.js', 'write/formalise.js', 'write/where.js', 'write/place.js', 'write/link.js',
  'tend/move.js', 'tend/ontology.js',
  'beside/calm.js', 'beside/dollar.js', 'beside/folded.js', 'beside/split.js', 'beside/glide.js', 'beside/update.js', 'beside/outside.js', 'beside/quiet.js', 'beside/sheets.js', 'beside/export.js', 'beside/keys.js', 'beside/graphs.js', 'beside/headings.js', 'beside/propmenu.js', 'beside/hidden.js', 'beside/diagnose.js', 'beside/writerbench.js', 'beside/filltest.js', 'beside/settings.js',
  'main.js',
];
