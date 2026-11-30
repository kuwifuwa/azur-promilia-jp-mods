'use strict';
// Camera settings, one slider per field, on the two cameras confirmed in-game:
// pre_worldVirtualCamera (normal gameplay) and pre_photoCamera (photo mode). The sliders
// start at each camera's original values; every change stages into the popup's pending set
// and the global Apply changes button builds them together. Confirmed in-game: the pitch
// fade ramps from void_start_angle to full at void_max_angle (its own band while mounted);
// void_distance is the player fade distance; void_npc_angle / void_npc_distance /
// void_npc_radius fade NPCs; the pitch is clamped by the Cinemachine vertical axis
// (m_VerticalAxis.m_MinValue / m_MaxValue, ±70 in the game). A dual slider's two handles
// write both fields of a band, in bar order: [completes, starts] for a fade band,
// [min, max] for the pitch clamp. hide_distance and voidNpcRadius showed no visible effect
// anywhere and are left untouched. The Mount -> Zoom In fade survives with every prefab
// fade controller in the game's cache neutralized — it is code-driven, out of reach for a
// data-only mod.
const FIELDS = {
  playerFadePitch: ['void_max_angle', 'void_start_angle'],
  playerFadeDistance: ['void_distance'],
  mountFadePitch: ['void_max_angle_mount', 'void_start_angle_mount'],
  npcFadePitch: ['void_npc_angle'],
  npcFadeDistance: ['void_npc_distance'],
  npcFadeRadius: ['void_npc_radius'],
  pitchClamp: ['m_VerticalAxis.m_MinValue', 'm_VerticalAxis.m_MaxValue'],
};

/** One slider value (or a { min, max } pair) -> the fields it writes, in order. */
function writesFor(col, value) {
  const paths = FIELDS[col];
  if (!paths) return null;
  if (paths.length === 2) {
    if (typeof value !== 'object' || value === null) return null;
    return [[paths[0], value.min], [paths[1], value.max]];
  }
  return [[paths[0], value]];
}

function prepare() {
  // the core's fingerprint already covers the settings; this marks the mod's logic version
  return { fingerprint: 'camera:v13' };
}

function edits({ settings }) {
  const cells = settings.cells || {};
  const on = [];
  for (const [camera, cols] of Object.entries(cells)) {
    for (const [col, value] of Object.entries(cols || {})) on.push([camera, col, value]);
  }
  if (!on.length) return {};
  return {
    'camera-config': (editor) => {
      const stats = {};
      for (const [camera, col, value] of on) {
        const cam = editor.cameras[camera];
        if (!cam) throw new Error(`Unknown camera "${camera}".`);
        const writes = writesFor(col, value);
        if (!writes) throw new Error(`Unknown camera field "${col}".`);
        stats[camera] = stats[camera] || {};
        for (const [path, v] of writes) {
          if (!Number.isFinite(v)) throw new Error(`The camera field ${col} needs a number.`);
          stats[camera][path] = { before: cam.get(path), after: v };
          cam.set(path, v);
        }
      }
      return stats;
    },
  };
}

/** How many slider cells differ from the game's original values. */
const changed = ({ settings }) => {
  const mod = require('./mod.json');
  const originals = Object.fromEntries(mod.settings[0].rows.map((r) => [r.value, r.originals]));
  const cells = settings.cells || {};
  let n = 0;
  for (const [camera, cols] of Object.entries(cells)) {
    const orig = originals[camera] || {};
    for (const [col, value] of Object.entries(cols || {})) {
      if (JSON.stringify(value) !== JSON.stringify(orig[col])) n++;
    }
  }
  return n;
};
const plural = (n) => `change${n === 1 ? '' : 's'}`;
const brief = (ctx) => {
  const n = changed(ctx);
  return n ? `${n} ${plural(n)} from the game` : 'Game defaults';
};
const badge = (ctx) => {
  const n = changed(ctx);
  return n ? `Camera: ${n} ${plural(n)}` : '';
};

module.exports = { prepare, edits, summary: brief, brief, badge };
