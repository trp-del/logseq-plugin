#!/usr/bin/env node
/* The virtual Logseq: node tools/virtual/run.js [--shot file.png]
   Serves the plugin from the repo as it stands, opens a fake Logseq page and graph (host.html, graph.js, api.js) in headless
   Chromium with the plugin loaded into its frame, runs the checks in checks.js, and prints what the plugin did.
   Not Logseq itself: the markup and the plugin API are what this repo's code is known to read (see README.md here). */
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.resolve(__dirname, '..', '..'), TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.ttf': 'font/ttf', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/virtual\//, 'tools/virtual/')));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end(); }
  res.setHeader('content-type', TYPES[path.extname(file)] || 'application/octet-stream'); res.end(fs.readFileSync(file));
});
(async () => {
  const { chromium } = require('playwright');
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`, browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });
  const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + '/virtual/host.html');
  await page.waitForFunction(() => document.querySelector('.lk-held-note'), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
  const shot = process.argv.indexOf('--shot'); if (shot > 0) await page.screenshot({ path: process.argv[shot + 1] });
  const frame = page.frames().find(f => f.url().includes('plugin.html')), calls = await frame.evaluate(() => window.logseq.__calls);
  let failed = 0;
  for (const [name, check] of require('./checks.js')) { let ok = false, why = ''; try { ok = await check(page); } catch (error) { why = String(error.message || error); } if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${why ? ' — ' + why : ''}`); }
  console.log('\nthe plugin called, that the virtual Logseq does not have or could not answer:', calls);
  if (errors.length) console.log('\nerrors in the page:\n' + [...new Set(errors)].slice(0, 12).join('\n'));
  await browser.close(); server.close(); process.exit(failed ? 1 : 0);
})();
