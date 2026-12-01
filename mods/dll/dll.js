'use strict';

// The DLL mod loader. The core adds the hook as data (two persistent calls of the game's own
// HybridCLR bootstrap, CsHotfix.ApplyHotfix2, on the world camera's camera-live event —
// core/formats/dll-loader-config.js) and writes the hotfix package the game then loads
// (dll\Assembly-CSharp.dll + a generated manifest — core/game-files/dll-package.js). Enter the
// world once and the game runs the DLL; the event fires on every world entry, so nothing else
// is needed to keep it loaded.
function prepare() {
  // the core's fingerprint already covers the settings; this marks the mod's logic version
  return { fingerprint: 'dll:v1' };
}

function edits({ settings }) {
  if (settings.enabled !== true) return {};
  return {
    // the event lives on the world camera: it fires on each world entry, which is the retry
    'dll-loader-config': (editor) => editor.patch('pre_worldVirtualCamera.prefab'),
  };
}

const brief = ({ settings }) => (settings.enabled === true ? 'On' : '');
const summary = ({ settings }) =>
  settings.enabled === true ? 'The mods\u2019 C# code is loaded in the game.' : 'The game runs its own code only.';

module.exports = { prepare, edits, brief, summary };
