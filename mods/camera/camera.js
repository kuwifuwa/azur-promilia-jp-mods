'use strict';

// Both ends of each pitch fade band must be moved below the camera's reachable pitch.
// A distance of zero disables the distance fade.
const NO_FADE = {
  void_start_angle: -90,
  void_max_angle: -90,
  void_distance: 0,
  void_start_angle_mount: -90,
  void_max_angle_mount: -90,
  void_npc_angle: -90,
  void_npc_distance: 0,
};

function prepare({ settings }) {
  return { fingerprint: settings.enabled === true ? 'camera:no-fade' : null };
}

function edits({ settings }) {
  if (settings.enabled !== true) return {};
  return {
    'camera-config': ({ cameras }) => {
      const stats = {};
      for (const [name, camera] of Object.entries(cameras)) {
        stats[name] = {};
        for (const [field, value] of Object.entries(NO_FADE)) {
          stats[name][field] = { before: camera.get(field), after: value };
          camera.set(field, value);
        }
      }
      return stats;
    },
  };
}

const brief = ({ settings }) => (settings.enabled === true ? 'No fade' : '');

module.exports = { prepare, edits, brief };
