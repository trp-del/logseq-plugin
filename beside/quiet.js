/* BESIDE: Quiet. A bullet or a page starts a focus session in Quiet, the menu bar app of the calm system (trp-del/quiet), which
   keeps no projects of its own: they live here (the owner, 12 December 2026: "quiet is all about the experience, not the setup",
   then "make adjustments to nodus plugin to make it connect and have a setup").
   "Focus in Quiet" (the command, the bullet's menu, the page's menu) hands Quiet the bullet's words as the sentence it starts
   from, and the setup held by four properties of the person's own, on its page and on the bullet: Focus minutes (the bullet's
   own first), Focus apps, Focus sites and Focus opens (the page's and the bullet's together, so a project's page holds what
   every session of it needs and a bullet adds its own). A value can list several, one to a line or after commas. Web
   addresses written in the bullet's words open too. Nothing is written to the notes; the properties are made the way any is,
   by typing their names.
   Quiet is reached by its own link, quiet://begin?intention=…&minutes=…&app=…&site=…&open=… (Quiet's README), opened the way
   the plugin opens any app's address. Quiet shows its start window filled in, and nothing starts until Begin is pressed. */
(function () {
const G = window.PluginDoor;
const PROPS = { minutes: 'focus minutes', app: 'focus apps', site: 'focus sites', open: 'focus opens' };
const WEB = /https?:\/\/[^\s)\]>"']+/g;

// Each value of the property named, on each node held (the bullet, then its page), split where one holds several.
const valuesIn = (one, name) => {
  const key = Object.keys(one || {}).find(title => title.trim().toLowerCase() === name);
  return key ? one[key].flatMap(value => String(value).split(/\n|,(?=\s)/)).map(value => value.trim()).filter(Boolean) : [];
};
const firstOf = (held, name) => held.map(one => valuesIn(one, name)).find(values => values.length)?.[0] || '';
const allOf = (held, name) => [...new Set([...held].reverse().flatMap(one => valuesIn(one, name)))];

// The bullet's words as a sentence: a link's own words kept, its address and Logseq's markup left out.
const sentence = words => String(words || '')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[\[([^\]]*)\]\]/g, '$1').replace(WEB, '')
  .replace(/\s+/g, ' ').trim();

function link({ intention, minutes, apps, sites, opens }) {
  const q = [['intention', intention], ['minutes', minutes], ...apps.map(v => ['app', v]), ...sites.map(v => ['site', v]), ...opens.map(v => ['open', v])]
    .filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
  return 'quiet://begin?' + q.join('&');
}

async function focus({ uuid, page } = {}) {
  const R = G.read;
  // A page's menu names the page; a bullet's gives its uuid; the command takes the bullet being written or the page on screen.
  const named = typeof page === 'string' ? await R.opened(page) : page;
  const at = uuid || named?.uuid || await G.touch.actingNode();
  const node = at && await R.node(String(at));
  if (!node) { G.say('Focus in Quiet: open a page or choose a bullet first.', 'warning'); return; }
  const me = (await R.describe([node.id])).get(node.id) || {};
  const pageUuid = me.isPage ? '' : (await R.where([node.id])).get(node.id)?.[0]?.uuid || '';
  const pageId = pageUuid ? (await R.node(pageUuid))?.id || 0 : 0;
  const held = await R.held([node.id, pageId].filter(Boolean));
  const setup = [held.get(node.id), pageId ? held.get(pageId) : null];
  const written = String(me.words || '').match(WEB) || [];
  const url = link({
    intention: sentence(me.words),
    minutes: firstOf(setup, PROPS.minutes),
    apps: allOf(setup, PROPS.app), sites: allOf(setup, PROPS.site),
    opens: [...new Set([...allOf(setup, PROPS.open), ...written])],
  });
  await G.touch.openUrl(url);
}

G.part({
  key: 'quiet', title: 'Focus in Quiet',
  about: 'Starts a focus session in Quiet from a bullet or a page: its words become the sentence, and its Focus minutes, Focus apps, Focus sites and Focus opens properties (or its page\'s) the setup.',
  start(base) {
    G.touch.command('lk-quiet-focus', 'Focus in Quiet', () => focus().catch(error => G.say(`Focus in Quiet: ${String(error?.message || error)}`, 'error')));
    G.touch.menuItem('Focus in Quiet', where => focus(where).catch(error => G.say(`Focus in Quiet: ${String(error?.message || error)}`, 'error')));
  },
});
G.quiet = { link, sentence, firstOf, allOf };   // for the checks
})();
