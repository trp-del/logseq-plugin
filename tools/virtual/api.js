/* The virtual Logseq's plugin API: a `logseq` object standing where Logseq's own stands for a plugin. The graph answers
   datascript queries; whatever the plugin calls that is not here does nothing and answers null, and is listed in logseq.__calls. */
(function () {
  const ds = window.datascript, conn = ds.create_conn(VirtualGraph.SCHEMA);
  ds.transact(conn, VirtualGraph.facts());
  const calls = {}, note = path => { calls[path] = (calls[path] || 0) + 1; };
  const settings = {};
  const own = {
    ready: fn => Promise.resolve().then(() => fn && fn()), beforeunload: () => {}, useSettingsSchema: () => {}, onSettingsChanged: () => {},
    resolveResourceFullUrl: file => new URL(file, location.origin + '/').href, provideStyle: () => {}, provideUI: () => {},
    DB: { datascriptQuery: async query => {
      // keywords with a namespace (attributes and idents) become plain strings, as the graph holds them; :find, :where and the like stay
      const text = String(query).replace(/#uuid "([^"]+)"/g, '"$1"').replace(/(^|[\s\[(#{])(:[\w.-]+\/[\w.\-?*!]+)/g, (all, lead, word) => `${lead}"${word.slice(1)}"`);
      try { return ds.q(text, ds.db(conn)).map(row => Array.isArray(row) ? row : [row]); } catch (error) { note('DB.datascriptQuery failed: ' + String(error.message || error).slice(0, 90)); return []; }
    }, onChanged: () => () => {}, q: async () => [] },
    App: { registerCommandPalette: () => {}, registerCommandShortcut: () => {}, registerUIItem: () => {}, onCurrentGraphChanged: () => () => {}, onRouteChanged: () => () => {}, onSidebarVisibleChanged: () => () => {}, getUserConfigs: async () => ({ preferredLanguage: 'en', preferredDateFormat: 'MMM do, yyyy' }), getCurrentGraph: async () => ({ name: 'Virtual Graph', path: '/virtual' }), pushState: () => {}, openExternalLink: () => {} },
    Editor: { registerSlashCommand: () => {}, registerBlockContextMenuItem: () => {}, getCurrentPage: async () => ({ name: 'ideas', uuid: VirtualGraph.IDS.page }) },
    UI: { showMsg: (text, status) => { (window.__notices ||= []).push({ text, status }); } },
    settings, __calls: calls,
  };
  const wrap = (target, path) => new Proxy(target, {
    get(t, k) {
      if (typeof k === 'symbol' || k === 'then') return t[k];
      if (k === 'settings' || k === '__calls') return t[k];
      if (k in t) return t[k] && typeof t[k] === 'object' ? wrap(t[k], path + k + '.') : t[k];
      note('missing ' + path + String(k));
      return (...args) => Promise.resolve(null);
    },
  });
  window.logseq = wrap(own, '');
  window.logseq.useSettings = () => settings;
})();
