// node tools/writer-bench/run.js [--models qwen3,minicpm5] [--on cpu] [--n 56] [--port 8777] [--out results.json]
// Serves the repository on localhost (a page needs a secure origin for the graphics chip), opens the bench in a visible Chrome
// window (a hidden one is often given no graphics chip), waits for it, prints the table and writes the results as JSON.
// Needs Playwright (npm i playwright, in any folder; set NODE_PATH to its node_modules) and Google Chrome, or Playwright's own
// Chromium (npx playwright install chromium). Without either, open the page by hand: see README.md.
const http = require('http'), fs = require('fs'), path = require('path');
const arg = (name, d) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(__dirname, '../..'), port = +arg('port', 8777), out = arg('out', path.join(__dirname, 'results.json'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (e, st) => {
    const f = !e && st.isDirectory() ? path.join(file, 'index.html') : file;
    fs.readFile(f, (err, body) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(body); });
  });
}).listen(port, '127.0.0.1');
(async () => {
  const { chromium } = require('playwright');
  const args = ['--enable-unsafe-webgpu'], profile = path.join(require('os').homedir(), '.writer-bench-profile');   // the profile keeps the downloaded models between runs
  let ctx;
  try { ctx = await chromium.launchPersistentContext(profile, { channel: 'chrome', headless: false, args }); }
  catch (error) { console.log('Google Chrome not found; using Playwright\'s Chromium'); ctx = await chromium.launchPersistentContext(profile, { headless: false, args }); }
  const page = ctx.pages()[0] || await ctx.newPage();
  page.on('console', m => { if (m.type() === 'log') console.log(m.text()); });
  const q = new URLSearchParams({ auto: '', models: arg('models', 'qwen3,minicpm5'), n: arg('n', '56'), ...(arg('on') ? { on: arg('on') } : {}) });
  await page.goto(`http://localhost:${port}/tools/writer-bench/?${q}`);
  await page.waitForFunction(() => window.benchResult, null, { timeout: 0, polling: 2000 });
  const r = await page.evaluate(() => window.benchResult);
  fs.writeFileSync(out, JSON.stringify(r, null, 1));
  console.log('\nResults written to ' + out);
  for (const m of r.models) console.log(`${m.model}: ${m.cannot ? 'cannot run here' : m.error ? 'failed: ' + m.error : `on the ${m.way === 'cpu' ? 'processor' : 'graphics chip'}; load ${m.loadSeconds} s; a bullet ${m.medianMs} ms (median), ${m.p90Ms} ms (9 in 10 under), first ${m.firstBulletMs} ms; ${m.right} of ${m.choices} right`}`);
  await ctx.close(); server.close();
})().catch(error => { console.error(error); server.close(); process.exit(1); });
