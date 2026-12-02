/* WRITING: sure values. When you leave a bullet you wrote in, what its words already say for certain is written into its
   properties: the doctor you linked goes under the property that takes doctors, the page you are on under the one that takes
   its kind, the day under the date. Only into empty properties, only where one thing alone can be meant (core/sure.js), and
   never on a bullet you did not change. Logseq shows the value on the bullet at once; its own Undo takes it back.
   A web address typed without http:// in front is made a link the same way, on leaving the bullet. Making the link writes the
   bullet's words whole, and Logseq puts words written into a bullet that is open into its box: so the link is written only
   when nobody is writing in that bullet, asked right before the write, and only while the graph still holds the words that
   were left (core/sure.js, linking). Gone back into at once, the bullet gets its link when it is next left.
   Off until switched on, and the links have a switch of their own (off too). A value is written into a property of a bullet once:
   each write is kept on this Mac (lk.sure-written) and said in the console, so a value the person took away again (by Undo or
   by hand) is never written back. */
(function () {
const G = window.PluginDoor;
G.part({
  key: 'sure', title: 'Sure values', defaultOn: false, about: 'Writes to your graph unasked. On leaving a bullet you wrote in, what its words say for certain is written into its empty properties, once: a value you take away is not written again.',
  settings: [{ key: 'sureLinksOn', type: 'boolean', default: false, title: 'Sure values: link web addresses', description: 'A web address typed without http:// (example.com) is made a link on leaving the bullet, which rewrites the bullet\'s words. Off unless switched on.' }],
  start(base) {
    const busy = new Set(), written = G.touch.keptParts('lk.sure-written', 2000);
    base.onStop(G.touch.left(async (uuid, left) => {
      if (busy.has(uuid)) return;
      busy.add(uuid);
      try {
        if (G.on('sureLinks') && G.sure.addresses(left) != null) {   // only a bullet left with an address in its words is read for a link
          const was = await G.read.asKept(uuid, left), kept = await G.read.typed(uuid);
          const linked = G.sure.linking({ kept, left: was, writing: (await G.touch.writingIn()) === uuid });   // asked last, right before the write
          if (linked != null) await G.write.setWords(uuid, linked);
        }
        const facts = await G.read.writing(uuid);
        // Once per bullet and property: what was written before and is empty now, the person took away.
        if (facts) facts.held = new Set([...(facts.held || []), ...(facts.props || []).map(prop => prop.ident).filter(ident => written.get(`${uuid}|${ident}`))]);
        for (const value of facts ? G.sure.sure(facts) : []) {
          await G.write.setNode(uuid, value.ident, value.value);
          written.set(`${uuid}|${value.ident}`, value.value);
          console.info(`Logseq Plugin: sure value written (${value.why}): ${value.ident} = node ${value.value} on bullet ${uuid}; it was empty`);
        }
      } catch (error) { console.error('Logseq Plugin: a bullet\'s sure values could not be written', error); }
      busy.delete(uuid);
    }));
  },
});
})();
