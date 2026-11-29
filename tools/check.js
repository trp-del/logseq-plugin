#!/usr/bin/env node
/* The one check. Run from your copy of the plugin:
     node tools/check.js            the pieces that decide (no Logseq), then the stack's layering: a second or two
   A change to what shows in Logseq is tried in Logseq itself, on the ontology test graph (tools/ontology-graph.js).
   It passes on an unchanged plugin, so a failure is about the change: mend the plugin, never the check. (--quick is still taken,
   and does the same.) */
const { spawnSync } = require('node:child_process'), path = require('node:path'), fs = require('node:fs');
const ROOT = path.resolve(__dirname, '..'), t0 = Date.now();
const run = (name, args) => { const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' }); const out = (r.stdout + r.stderr).trim(); return { name, ok: r.status === 0, out }; };
// Each test file by name: a folder given to --test is read as one file by some versions of Node.
const tests = fs.readdirSync(path.join(ROOT, 'test')).filter(name => name.endsWith('.test.js')).map(name => path.join('test', name));
const results = [run('pieces', ['--test', ...tests]), run('stack', ['tools/layers.js'])];
for (const r of results) {
  if (r.ok) console.log(`ok    ${r.name}: ${r.name === 'pieces' ? (r.out.match(/(?:ℹ|#) pass (\d+)/) || [])[1] + ' checks of the deciding pieces' : r.out.split('\n').pop()}`);
  else console.log(`FAIL  ${r.name}\n${r.out.split('\n').filter(line => !/^ℹ|^✔/.test(line)).join('\n')}`);
}
const failed = results.filter(r => !r.ok).length;
console.log(`${failed ? 'The check failed' : 'The check passed'} in ${Math.round((Date.now() - t0) / 1000)} s.`);
process.exit(failed ? 1 : 0);
