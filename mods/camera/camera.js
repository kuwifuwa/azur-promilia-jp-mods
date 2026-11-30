'use strict';
// Camera options, one checkbox each, on the two cameras confirmed in-game:
// pre_worldVirtualCamera (normal gameplay) and pre_photoCamera (photo mode). The player fades
// at a steep pitch and at a short distance (void_distance); while mounted the fade uses its
// own angle band; NPCs fade by pitch and distance (void_npc_angle / void_npc_distance /
// void_npc_radius); the pitch is clamped by the Cinemachine vertical axis
// (m_VerticalAxis.m_MinValue / m_MaxValue, ±70 in the game). Field tests confirmed the pitch
// fade ramps from void_start_angle and only completes at void_max_angle
// (void_max_angle_mount while mounted), so the fade options move the whole band to -90,
// past any pitch the camera can reach. hide_distance and voidNpcRadius had no visible
// effect anywhere tested and look stale; both are left untouched. The other prefabs from the
// no_camera_fade mapping (photograph scene / point, face) showed no observable role in-game
// and were removed; the mounted zoom camera that still fades is unidentified. An exhaustive
// scan of every prefab in the game's download cache found no fade controller anywhere else
// (all 51 are on camera prefabs), and with all of them neutralized the mount zoom fade
// persists — so it is driven by the game's code, not serialized data, and is out of reach.
const OPTIONS = {
  noPlayerPitchFade: { void_start_angle: -90, void_max_angle: -90 },
  noPlayerDistanceFade: { void_distance: 0 },
  noMountFade: { void_start_angle_mount: -90, void_max_angle_mount: -90 },
  noNpcFade: { void_npc_angle: -90, void_npc_distance: 0, void_npc_radius: 0 },
  noPitchClamp: { 'm_VerticalAxis.m_MinValue': -90, 'm_VerticalAxis.m_MaxValue': 90 },
};

function prepare() {
  // the core's fingerprint already covers the settings; this marks the mod's logic version
  return { fingerprint: 'camera:v11' };
}

/** The checked cells: [[camera, option], ...]. */
function wanted(cells) {
  const on = [];
  for (const [camera, cols] of Object.entries(cells || {})) {
    for (const [col, checked] of Object.entries(cols || {})) {
      if (checked === true) on.push([camera, col]);
    }
  }
  return on;
}

function edits({ settings }) {
  const on = wanted(settings.cells);
  if (!on.length) return {};
  return {
    'camera-config': (editor) => {
      const stats = {};
      for (const [camera, option] of on) {
        const cam = editor.cameras[camera];
        if (!cam) throw new Error(`Unknown camera "${camera}".`);
        const changes = OPTIONS[option];
        if (!changes) throw new Error(`Unknown camera option "${option}".`);
        stats[camera] = stats[camera] || {};
        for (const [path, value] of Object.entries(changes)) {
          stats[camera][path] = { before: cam.get(path), after: value };
          cam.set(path, value);
        }
      }
      return stats;
    },
  };
}

const count = ({ settings }) => wanted(settings.cells).length;
const plural = (n) => `option${n === 1 ? '' : 's'}`;
const summary = (ctx) => {
  const n = count(ctx);
  return n ? `${n} camera ${plural(n)} on.` : 'The game\'s original camera.';
};
const badge = (ctx) => {
  const n = count(ctx);
  return n ? `Camera: ${n} ${plural(n)}` : '';
};

module.exports = { prepare, edits, summary, badge };
