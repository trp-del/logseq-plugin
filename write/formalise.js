/* WRITING: formalising a bullet, previewed. A command shows what the words of the bullet being written (or selected) say
   for the empty properties its tags give it (core/extract.js), and where each value was read. Nothing is written: this is the
   preview the accepting card will stand on (the owner, 2 December 2026). Values are shown on the screen, never put in the console:
   an account or policy number is the person's own. */
(function () {
const G = window.PluginDoor;
const TYPES = ['checkbox', 'node'];   // history never offers an amount
// The proposals for one bullet: the words first, then history (the last node with the same name under the same property) for
// what the words left empty.
async function proposals(uuid) {
  const facts = await G.read.formalising(uuid);
  if (!facts) return null;
  const today = G.days.number(new Date());
  let got = G.extract.extract({ ...facts, today });
  const named = got.find(v => v.how === 'name');
  if (named) {
    const open = facts.props.filter(p => !facts.held.has(p.ident) && (TYPES.includes(p.type) || facts.choices.has(p.ident)) && !got.some(v => v.ident === p.ident)).map(p => p.ident);
    const last = open.length ? await G.read.lastLike(facts.id, facts.tags, named.ident, named.value, open) : new Map();
    if (last.size) got = G.extract.extract({ ...facts, today, last });
  }
  return { facts, got };
}
const title = (facts, ident) => facts.props.find(p => p.ident === ident)?.title || ident;
function said({ facts, got }) {
  if (!got.length) return 'Formalise (preview): nothing in these words fills an empty property. Nothing was written.';
  const lines = got.map(v => {
    const label = v.how === 'money' ? String(v.value) : v.label;
    const from = v.how === 'last' ? 'from last time' : `from “${facts.text.slice(v.at, v.end)}”`;
    return `${title(facts, v.ident)}: ${label}  (${from})`;
  });
  return `Formalise (preview, nothing written):\n${lines.join('\n')}`;
}
G.part({
  key: 'formalise', title: 'Formalise: preview', about: 'A command that shows what a bullet\'s words say for its empty properties, and where each was read. It writes nothing.',
  start() {
    G.touch.command('lk-formalise-preview', 'Formalise: preview this bullet', async () => {
      const [uuid] = G.touch.actingBlocks();
      if (!uuid) { G.say('Formalise: write in a bullet or select one first.', 'warning'); return; }
      try {
        const found = await proposals(uuid);
        G.say(found ? said(found) : 'Formalise: this bullet has no tag of yours, so there are no properties to fill.', 'info', true, 'formalise');
      } catch (error) { console.error('Logseq Plugin: the formalising preview failed', error?.message); G.say('Formalise: the preview could not be read. Nothing was written.', 'warning'); }
    });
  },
});
G.formalise = { proposals, said };
})();
