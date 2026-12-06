// Looking at the plugin in the test Logseq (tools/virtual/start.sh must be running; see tools/virtual/README.md).
//   const { open, sleep } = require('./look.js');
//   const L = await open({ width: 1100, height: 620 });       // a short window keeps what matters close together
//   await L.go('Plugin test: folded'); await L.run('lk-untagged'); await L.shot('/path/now.png');
//   const undo = await L.hide('.some-thing'); await L.shot('/path/proposed.png'); await undo();
//   await L.tidy();                                            // always, at the end: see below
// From the shell:  node look.js reload | tidy | shot <out.png> [page name]
// Needs: export NODE_PATH=$(npm root -g):tools/virtual/node_modules
const { chromium } = require('playwright'), fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
exports.sleep = sleep;
exports.open = async ({ width = 1100, height = 620, scale = 2, port = 9333 } = {}) => {
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
  const page = browser.contexts().flatMap(c => c.pages()).find(p => /index\.html/.test(p.url()));
  if (!page) throw new Error('No Logseq window on port ' + port + ': start it with sh tools/virtual/start.sh (in the background)');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
  const frame = () => page.frames().find(f => f.url().includes('logseq-plugin'));
  const L = { browser, page, cdp, frame, sleep };
  // A picture at the window's true sharpness (page.screenshot answers at 1x here whatever the scale). clip: { x, y, width, height } in page points.
  L.shot = async (path, clip) => { const r = await cdp.send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) }); fs.writeFileSync(path, Buffer.from(r.data, 'base64')); return path; };
  L.go = async name => { await page.evaluate(n => window.logseq.api.push_state('page', { name: n }), name); await sleep(2500); await page.mouse.move(width - 10, height - 10); await sleep(300); };
  L.run = async command => { await frame().evaluate(n => window.PluginDoor.touch.commands().find(c => c.name === n).run(), command); await sleep(2500); };   // a command of the plugin's, by its name ('lk-untagged')
  L.commands = () => frame().evaluate(() => window.PluginDoor.touch.commands().map(c => c.name));
  // The plugin loaded again from the repository's files: after every edit, before looking or checking.
  L.reload = async () => { await page.evaluate(async () => { await window.LSPluginCore.reload?.('logseq-plugin'); }); await sleep(1500); for (let i = 0; i < 60 && !(await frame()?.evaluate(() => window.PluginDoor?.started?.length).catch(() => 0)); i++) await sleep(500); await sleep(2500); return frame().evaluate(() => window.PluginDoor.started.length); };
  // Something taken out of the picture to show a proposal. Answers what puts it back. tidy() takes away any that were left.
  L.hide = async css => { await page.evaluate(css => { const s = document.createElement('style'); s.dataset.lkLook = '1'; s.textContent = css + '{visibility:hidden!important}'; document.head.append(s); }, css); await sleep(120); return () => page.evaluate(() => document.querySelectorAll('style[data-lk-look]').forEach(s => s.remove())); };
  // Leaves the test Logseq as the checks expect it: no styles of ours, its own window size. A forgotten size or style has made
  // a real check fail and a "now" picture show the proposal (6 December 2026).
  L.tidy = async () => { await page.evaluate(() => document.querySelectorAll('style[data-lk-look]').forEach(s => s.remove())); await cdp.send('Emulation.clearDeviceMetricsOverride'); };
  return L;
};
if (require.main === module) (async () => {
  const [what, a, b] = process.argv.slice(2), L = await exports.open(what === 'shot' ? {} : { width: 1280, height: 820, scale: 1 });
  if (what === 'reload') console.log('reloaded, parts started:', await L.reload());
  else if (what === 'shot') { if (b) await L.go(b); console.log(await L.shot(a)); }
  else if (what !== 'tidy') { console.log('node look.js reload | tidy | shot <out.png> [page name]'); }
  await L.tidy(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
