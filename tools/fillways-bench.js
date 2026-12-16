#!/usr/bin/env node
/* The ways of filling a bullet's properties (core/fillways.js), measured on public notes with filled-in fields, one JSON note a
   line: { text, tag, held: { property: value }, at }. Each graph is made as a person's may be: --tags tags drawn at random, and
   at most --size of their notes, in the order written; each is measured on its own notes only, and the graphs counted together.
     node --max-old-space-size=8192 tools/fillways-bench.js notes.jsonl [--size 400] [--tags 10] [--graphs 8] */
const fs = require('node:fs'), F = require('../core/fillways.js');
const arg = (name, d) => process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : d;
const file = process.argv[2], size = Number(arg('--size', 400)), graphs = Number(arg('--graphs', 8)), tagsEach = Number(arg('--tags', 10));
const notes = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
let r = 5; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
const shuffled = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const allTags = [...new Set(notes.map(n => n.tag))];
(async () => {
  const rows = [], time = {};
  for (let g = 0; g < graphs; g++) {
    const chosen = new Set(shuffled(allTags).slice(0, tagsEach)), t0 = Date.now();
    const part = shuffled(notes.filter(n => chosen.has(n.tag))).slice(0, size).sort((a, b) => a.at - b.at);
    rows.push(...await F.bench(part, { clock: (k, ms) => { time[k] = (time[k] || 0) + ms; } }));
    console.error(`graph ${g + 1}: ${part.length} notes, ${chosen.size} tags, ${Math.round((Date.now() - t0) / 1000)} s`);
  }
  const keys = F.WAYS.map(w => w.key), t = F.tally(rows, keys);
  fs.writeFileSync(file.replace(/\.jsonl$/, '') + `-fill-${size}-${tagsEach}.json`, JSON.stringify({ size, graphs, tally: t, time }, null, 1));
  const pct = (a, b) => b ? String(Math.round(100 * a / b)).padStart(3) : '  –';
  const all = t[keys[0]].all;
  console.log(`\n${file.split('/').pop()}, ${graphs} graphs of ${size} notes under ${tagsEach} tags: ${all.values} values held, ${all.empty} properties empty; ${pct(all.inWords, all.values)}% of values in the words`);
  console.log('way'.padEnd(13) + 'right wrong left | filled empty | sure: right wrong (into empty) | right of: in words, not');
  for (const k of keys) { const c = t[k].all; console.log(k.padEnd(13) + `${pct(c.right, c.values)}  ${pct(c.wrong, c.values)}  ${pct(c.left, c.values)} |   ${pct(c.filledEmpty, c.empty)}       |   ${pct(c.sureRight, c.values)}  ${pct(c.sureWrong, c.values)}  (${pct(c.sureEmpty, c.empty)})       |   ${pct(c.rightInWords, c.inWords)}  ${pct(c.rightNotInWords, c.values - c.inWords)}`); }
  console.log('by length, right:', Object.fromEntries(keys.map(k => [k, Object.fromEntries(F.BANDS.map(b => [b, pct(t[k][b].right, t[k][b].values).trim() + ' of ' + t[k][b].values]))])));
  console.log('seconds', Object.fromEntries(Object.entries(time).map(([k, ms]) => [k, Math.round(ms / 1000)])));
})();
