/* WRITING: formalising a bullet. A command reads what the words of the bullet being written (or selected) say for the empty
   properties its tags give it (core/extract.js), with where each value was read, and lists it in a menu: each line fills that
   one property, the last line fills them all. (The owner, 2 December 2026: "formalizes the bullet into a unit for databases";
   the accepting card, choice a.)
   Safe by these rules: nothing is written but on a press, and only while "Formalise: fill properties" is switched on (off
   until the person switches it on; the menu then says so and writes nothing). Right before each write the property is read
   again: one that holds a value by then is left as it is. Where the bullet's words changed since they were read, nothing is
   written. The Undo arrow takes back all that one press wrote, as does Logseq's Undo, a step for each value. Values are shown
   on the screen, never put in the console: an account or policy number is the person's own. */
(function () {
const G = window.PluginDoor;
const TYPES = ['checkbox', 'node'];   // history never offers an amount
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
  // A mail address is a node of the graph: offered only where one by that name is there (none is made here).
  got = got.filter(v => v.how !== 'email' || facts.names.some(n => n.name.toLowerCase() === String(v.value).toLowerCase()))
    .map(v => v.how === 'email' ? { ...v, value: facts.names.find(n => n.name.toLowerCase() === String(v.value).toLowerCase()).id } : v);
  return { facts, got };
}
const prop = (facts, ident) => facts.props.find(p => p.ident === ident) || { ident, title: ident, type: 'default' };
const shown = v => v.how === 'money' ? (Number.isInteger(v.value) ? String(v.value) : v.value.toFixed(2)) : v.label;
const from = (facts, v) => v.how === 'last' ? 'last time' : v.spelled ? `spelled “${v.spelled}”` : `“${facts.text.slice(v.at, v.end)}”`;
function said({ facts, got }) {
  if (!got.length) return 'Formalise: nothing in these words fills an empty property. Nothing was written.';
  return `Formalise (preview, nothing written):\n${got.map(v => `${prop(facts, v.ident).title}: ${shown(v)}  (from ${from(facts, v)})`).join('\n')}`;
}
// One value written, as its property takes it; answers the steps of Undo it made (0: it was left).
async function one(uuid, facts, v) {
  if ((await G.read.under(uuid, v.ident)).held.length) return 0;   // filled since it was read: the person's value stays
  const p = prop(facts, v.ident);
  if (p.type === 'date') return G.write.setDay(uuid, v.ident, v.value);
  if (p.type === 'node' || facts.choices.has(v.ident)) { await G.write.setNode(uuid, v.ident, v.value); return 1; }
  await G.write.setText(uuid, v.ident, p.type === 'number' ? Number(v.value) : v.value);
  return 1;
}
async function fill(uuid, facts, chosen) {
  if (!G.on('formaliseFill')) { G.say('Formalise: filling is off, so nothing was written. Switch on “Formalise: fill properties” in the plugin’s settings.', 'warning'); return 0; }
  if ((await G.read.typed(uuid)) !== facts.text) { G.say('Formalise: the bullet’s words changed since they were read. Nothing was written; run it again.', 'warning'); return 0; }
  let steps = 0, left = 0;
  const writes = (async () => {
    for (const v of chosen) {
      const made = await one(uuid, facts, v);
      if (made) { steps += made; console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}) on bullet ${uuid}; it was empty`); } else left++;
    }
    return steps;
  })();
  try { await G.undo.after(uuid, writes); }
  catch (error) { console.error('Logseq Plugin: formalise could not write a value', error?.message); G.say(`Formalise: a value was refused. ${steps ? 'What was written stays; Undo takes it back.' : 'Nothing was written.'}`, 'warning'); return steps; }
  const n = chosen.length - left;
  G.say(`Formalise: ${n} ${n === 1 ? 'property' : 'properties'} filled${left ? `; ${left} left as they were, filled meanwhile` : ''}. Undo takes ${n === 1 ? 'it' : 'them'} back.`);
  return steps;
}
G.part({
  key: 'formalise', title: 'Formalise', about: 'A command that lists what a bullet\'s words say for its empty properties, and where each was read. Filling them is a setting of its own, off until switched on.',
  settings: [{ key: 'formaliseFillOn', type: 'boolean', default: false, title: 'Formalise: fill properties', description: 'Off unless switched on. With it on, a line of the Formalise menu fills that empty property of the bullet, and the last line fills them all. Nothing is written without a press, and a property that holds a value is never changed.' }],
  start() {
    G.touch.command('lk-formalise', 'Formalise this bullet', async () => {
      const [uuid] = G.touch.actingBlocks();
      if (!uuid) { G.say('Formalise: write in a bullet or select one first.', 'warning'); return; }
      let found;
      try { found = await proposals(uuid); }
      catch (error) { console.error('Logseq Plugin: formalise could not read the bullet', error?.message); G.say('Formalise: the bullet could not be read. Nothing was written.', 'warning'); return; }
      if (!found) { G.say('Formalise: this bullet has no tag of yours, so there are no properties to fill.'); return; }
      if (!found.got.length) { G.say(said(found)); return; }
      const on = G.on('formaliseFill'), { facts, got } = found;
      const items = [{ group: on ? 'Formalise: nothing is written until you choose' : 'Formalise (filling is off in settings): a preview' },
        ...got.map(v => ({ word: `${prop(facts, v.ident).title}: ${shown(v)}`, value: from(facts, v), take: () => fill(uuid, facts, [v]) }))];
      if (got.length > 1) items.push({ gap: true }, { word: `Fill all ${got.length}`, take: () => fill(uuid, facts, got) });
      const doc = G.host(), win = doc.defaultView;
      G.menu({ x: Math.round(win.innerWidth / 2 - 180), y: 96, from: doc.activeElement || doc.body }, items);
    });
  },
});
G.formalise = { proposals, said, fill };
})();
