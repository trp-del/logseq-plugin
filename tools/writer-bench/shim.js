// What ground/writer.js needs of the plugin and of Logseq to load outside them. Nothing here is used by the bench itself.
window.PluginDoor = { setting: () => 'Off', say: Object.assign(() => {}, { kept: new Set() }), touch: { kept: () => ({ get: () => null, set: () => {} }), keep: async () => {}, progress: () => {} } };
window.logseq = { onSettingsChanged: () => {} };
