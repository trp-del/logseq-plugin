#!/usr/bin/env node
/* The ways of telling a note's tag (core/tagways.js), measured on labelled notes from a file, one JSON note a line:
   { text, tag, title?, group, links?, day?, hour? }. Each group is read as one person's graph: its notes are tested on its own
   notes only. Prints counts per way and per length, and writes them as JSON beside the input (…-results.json).
     node --max-old-space-size=8192 tools/tagways-bench.js notes.jsonl [--only group-prefix] [--no-stack] */
const fs = require('node:fs'), W = require('../core/tagways.js');
const file = process.argv[2], only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : '', stack = !process.argv.includes('--no-stack');
const notes = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line)).filter(n => !only || n.group.startsWith(only));
const groups = new Map(); for (const n of notes) (groups.get(n.group) || groups.set(n.group, []).get(n.group)).push(n);
(async () => {
const keys = [...W.WAYS.map(w => w.key), ...(stack ? [W.ALL_TOGETHER.key] : [])], all = {}, time = {};
for (const [group, list] of groups) {
  const titles = new Map(list.map(n => [n.tag, n.title || n.tag])), tags = [...titles].map(([key, title]) => ({ key, title }));
  const t0 = Date.now();
  const results = await W.bench(list, { tags, stack, clock: (k, ms) => { time[k] = (time[k] || 0) + ms; } });
  all[group] = results.map(r => ({ band: r.band, tag: r.tag, truth: r.truth, by: r.by }));
  console.error(`${group}: ${list.length} notes, ${tags.length} tags, ${Math.round((Date.now() - t0) / 1000)} s`);
}
const pooled = name => Object.entries(all).filter(([g]) => !name || g.startsWith(name)).flatMap(([, r]) => r);
const out = {};
for (const name of ['', ...new Set([...groups.keys()].map(g => g.split('-')[0]))]) out[name || 'all'] = W.tally(pooled(name), keys);
out.time = time;
const base = file.replace(/\.jsonl$/, '') + (only ? '-' + only : '');
fs.writeFileSync(base + '-results.json', JSON.stringify(out, null, 1));
fs.writeFileSync(base + '-raw.json', JSON.stringify(all));   // each note's answers, to count again another way
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '–';
for (const [name, t] of Object.entries(out)) {
  if (name === 'time') continue;
  console.log(`\n${name}`);
  console.log('way'.padEnd(11) + ['all', ...W.BANDS].map(b => `${b}: first two | sure right wrong`.padEnd(40)).join(''));
  for (const k of keys) console.log(k.padEnd(11) + ['all', ...W.BANDS].map(b => { const v = t[k][b]; return `${pct(v.right, v.notes)} ${pct(v.two, v.notes)} | ${pct(v.sureRight, v.notes)} ${pct(v.sureWrong, v.notes)}`.padEnd(40); }).join(''));
}
console.log('\nseconds per way', Object.fromEntries(Object.entries(time).map(([k, ms]) => [k, Math.round(ms / 1000)])));
})();
