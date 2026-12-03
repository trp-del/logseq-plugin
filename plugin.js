/* The frame every part stands in. Loaded first; holds nothing a person sees.
     G.part({ key, title, about, start(base), stop(), defaultOn })   a part says what it is; main.js starts the ones switched on
                     (defaultOn: false for a part that writes to the graph unasked, which the person switches on)
     G.base(key)     what a part adds to Logseq's window, kept so that all of it goes when the part stops:
                     listen(target, type, fn, opts), style(id, css), onStop(fn), stop()
     G.setting(key)  what a setting holds
     G.host()        Logseq's own page (the plugin runs in a frame beside it)
     G.esc(text)     words made safe to put into markup
     G.say(text, status, stays, key)   a notice, Logseq's own; stays: it waits to be closed instead of going after a moment;
                     key: a name for the notice, so that the next one said with the same key takes its place instead of
                     standing beside it ("Updating plugins…", then what came of it). G.say.kept: the words of those asked to stay
     G.styles        the frame's sheets as the plugin starts (F140): wait() keeps each new sheet unapplied until show() puts
                     them all in at once
   A file may use only what the layers under it gave G (tools/layers.js checks this): ground, then node, then page. */
(function () {
const G = (window.PluginDoor ||= {});
G.parts = []; G.started = [];
G.part = part => { G.parts.push(part); };
G.setting = key => logseq.settings?.[key];
// A switch never set reads as its default: a part's defaultOn (true unless it says otherwise), or a part setting's own default.
G.on = key => {
  const value = G.setting(key + 'On');
  if (typeof value === 'boolean') return value;
  const part = G.parts.find(one => one.key === key), own = G.parts.flatMap(one => one.settings || []).find(one => one.key === key + 'On');
  return part ? part.defaultOn !== false : own ? own.default !== false : true;
};
G.host = () => window.parent.document;
G.esc = text => String(text ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
/* Logseq's showMsg takes { key, timeout } (read in Logseq 2.0.2's own code, 27 November 2026; not yet seen on screen): a key
   alone leaves the time a notice shows as it is without one, and a notice whose status is 'error' stays whatever is handed;
   only timeout 0 makes another one stay. So a key is handed alone, and timeout 0 only where the caller asks it to stay. */
G.say = (text, status = 'info', stays = false, key = '') => {
  G.say.log.push({ status, at: Date.now(), stack: new Error().stack });   // where it was said, never its words
  if (G.say.log.length > 40) G.say.log.shift();
  if (stays) G.say.kept.add(String(text)); else G.say.kept.delete(String(text));
  const opts = stays || key ? { key: `logseq-plugin-${key || 'stays'}`, ...(stays ? { timeout: 0 } : {}) } : undefined;
  try { logseq.UI.showMsg(text, status, opts); } catch (error) { console.log('Logseq Plugin: ' + text); }
};
G.say.log = [];   // where the last notices were said, for the diagnostic report
G.say.kept = new Set();   // the words of each notice asked to stay, so that nothing closes it for the person (Calm's notices)
const sheets = { waiting: null };
G.styles = {
  wait() { sheets.waiting = []; },
  show() {
    const doc = G.host(), waiting = sheets.waiting || [];
    sheets.waiting = null;
    for (const [el, name] of waiting) { if (!el.isConnected) continue; doc.getElementById(name)?.remove(); el.id = name; el.removeAttribute('media'); }
  },
};
G.base = key => {
  const offs = [];
  const base = {
    key,
    onStop(off) { if (typeof off === 'function') offs.push(off); return off; },
    listen(target, types, fn, opts) {
      const list = [].concat(types);
      for (const type of list) target.addEventListener(type, fn, opts);
      G.base.live.listeners += list.length;
      return base.onStop(() => { for (const type of list) target.removeEventListener(type, fn, opts); G.base.live.listeners -= list.length; });
    },
    style(id, css) {
      const doc = G.host(), name = `lk-style-${key}-${id}`, el = doc.createElement('style');
      el.textContent = css;
      if (sheets.waiting) { el.media = 'not all'; sheets.waiting.push([el, name]); } else { doc.getElementById(name)?.remove(); el.id = name; }
      doc.head.appendChild(el);
      return base.onStop(() => el.remove());
    },
    async stop() { for (const off of offs.splice(0).reverse()) { try { await off(); } catch (error) { console.error(`Logseq Plugin: ${key} left something behind`, error); } } },
  };
  return base;
};
G.base.live = { listeners: 0 };
// The frame's clock: a timed step told to each ear (ground/read.js tells each query; the diagnostic report listens).
G.clock = (name, ms, failed = false) => { for (const ear of G.clock.ears) { try { ear(name, ms, failed); } catch (error) { /* an ear never breaks a read */ } } };
G.clock.ears = new Set();   // the listeners the parts hold now, for the diagnostic report
})();
