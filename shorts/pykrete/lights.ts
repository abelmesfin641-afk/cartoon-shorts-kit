// Pykrete · LIGHTS: one preset per time of day, all built on kit/light (mountLight + paintedSky + fog).
// The kit's example uses Poly Haven HDRIs as the environment; this working copy has no route to Poly Haven and no
// free HDRI is reachable, so the sky is the kit's PAINTED sky (gradient + sun halo + painted cumulus), and the sky's
// blue fill comes from the hemisphere light instead of an HDRI environment. Same light sources, same shadows.
import * as THREE from "three";
import { palette, mountLight, paintedSky, type Light, type Palette } from "../../kit/light";

export type Hour = "winter" | "night" | "summer" | "freezer" | "dusk";

export type Preset = {
  light: { sun: [number, number, number]; strength: number; fill: number; warm: string; soft: number; skyCol: string; groundCol: string };
  sky: { top: string; hor: string; halo: number };
  fog: { color: string; near: number; far: number };
  expo: number;
  /** what the characters read: contact shadow colour/strength/length, lit side and shaded side (applySiteLight) */
  character: { shadow: string; strength: number; length: number; color: string; ambient: string };
  /** living light: lamps placed in the world (lantern, furnace, sun through ice) */
  lamps: "none" | "lantern" | "freezer";
};

export const PRESETS: Record<Hour, Preset> = {
  /** WINTER MORNING on the frozen lake: low warm sun from the left, crisp long blue shadows, pale blue sky, no sepia */
  winter: {
    light: { sun: [-0.62, 0.42, 0.55], strength: 3.4, fill: 1.35, warm: "#fff1d8", soft: 1.5, skyCol: "#a8c8ff", groundCol: "#eef3fb" },
    sky: { top: "#5b9be0", hor: "#e8f2ff", halo: 0.9 },
    fog: { color: "#dbeaf8", near: 40, far: 320 },
    expo: 1.0,
    character: { shadow: "#2f4a86", strength: 0.52, length: 1.9, color: "#fff1e2", ambient: "#b6c8e8" },
    lamps: "none",
  },
  /** NIGHT in the ice shed: a warm lantern at the characters' height + blue moon through the door; never black */
  night: {
    light: { sun: [-0.3, 0.55, 0.78], strength: 1.05, fill: 0.95, warm: "#9fb6ff", soft: 2.4, skyCol: "#7d95e8", groundCol: "#4a5a86" },
    sky: { top: "#1b2f74", hor: "#4a6fc0", halo: 0.35 },
    fog: { color: "#33477e", near: 12, far: 90 },
    expo: 1.05,
    character: { shadow: "#101a3a", strength: 0.55, length: 1.1, color: "#cdd8ff", ambient: "#7f8fc8" },
    lamps: "lantern",
  },
  /** SUMMER SUN on the lake: high hard sun, hot pale sky, strong contrast, small shadows; blue shadows stay blue */
  summer: {
    light: { sun: [0.28, 0.86, 0.42], strength: 3.8, fill: 1.2, warm: "#fff6e0", soft: 1.2, skyCol: "#9fc6ff", groundCol: "#f4f0e4" },
    sky: { top: "#3f8fdc", hor: "#d8ecf8", halo: 1.0 },
    fog: { color: "#dcecf6", near: 55, far: 380 },
    expo: 1.0,
    character: { shadow: "#33429a", strength: 0.5, length: 0.9, color: "#fff4e4", ambient: "#b0c2e4" },
    lamps: "none",
  },
  /** the FREEZER ROOM / cutaway: cool bright interior, cyan-white lamps from above, no window; interior L50 57-64 */
  freezer: {
    light: { sun: [0.15, 0.92, 0.35], strength: 2.2, fill: 1.5, warm: "#e8f6ff", soft: 1.4, skyCol: "#bcd8ff", groundCol: "#dbe6f4" },
    sky: { top: "#4f7fc0", hor: "#dceefb", halo: 0.5 },
    fog: { color: "#cfe2f0", near: 18, far: 120 },
    expo: 1.0,
    character: { shadow: "#2a3a6a", strength: 0.45, length: 0.8, color: "#eaf6ff", ambient: "#b8c8e0" },
    lamps: "freezer",
  },
  /** DUSK at sea, from a convoy ship's rail: low orange sun on the water, blue-violet shade above, warm rim */
  dusk: {
    light: { sun: [0.45, 0.18, -0.87], strength: 3.0, fill: 1.15, warm: "#ffd9b0", soft: 1.8, skyCol: "#8fa8e8", groundCol: "#c8b8b0" },
    sky: { top: "#3d5aa0", hor: "#ffd8b0", halo: 1.0 },
    fog: { color: "#e0d0c8", near: 70, far: 420 },
    expo: 1.0,
    character: { shadow: "#2a2c5a", strength: 0.5, length: 2.2, color: "#ffe0c0", ambient: "#a8b0d0" },
    lamps: "none",
  },
};

export type CharacterLight = { key: { dir: [number, number, number]; color: string; strength: number }; shadow: string; strength: number; length: number; color: string; ambient: string };

/** one set of lights for the whole video; `set(hour)` moves the sun and repaints the sky.
 *  One light rig at a time keeps the shadow cost flat; cut between places = set() on the cut. */
export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  const A0 = PRESETS.winter;
  const P: Palette = palette("#efe2c4", "#1fb3bd", "#ffb050");
  P.skyTop = new THREE.Color(A0.sky.top); P.horizon = new THREE.Color(A0.sky.hor);
  const light: Light = mountLight(scene, gl, P, { ...A0.light, map: 4096 });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fog.color), A0.fog.near, A0.fog.far);
  const paint = paintedSky(scene, P, light.sunDir, { halo: A0.sky.halo });
  paint.renderOrder = -9;
  const pm = paint.material as THREE.ShaderMaterial; pm.transparent = true;
  let hour: Hour = "winter";
  const set = (h: Hour) => {
    const Q = PRESETS[h]; hour = h;
    light.move(new THREE.Vector3(...Q.light.sun));
    light.sun.color.set(Q.light.warm); light.sun.intensity = Q.light.strength;
    light.sky.color.set(Q.light.skyCol); light.sky.groundColor.set(Q.light.groundCol); light.sky.intensity = Q.light.fill;
    (pm.uniforms.uA.value as THREE.Color).set(Q.sky.top); (pm.uniforms.uH.value as THREE.Color).set(Q.sky.hor); pm.uniforms.uK.value = Q.sky.halo;
    (scene.fog as THREE.Fog).color.set(Q.fog.color); (scene.fog as THREE.Fog).near = Q.fog.near; (scene.fog as THREE.Fog).far = Q.fog.far;
    gl.toneMappingExposure = Q.expo;
    return Q;
  };
  return {
    light, paint, hour: () => hour, set,
    /** fit the shadow box to what this camera sees; call every frame */
    frame: (cam: THREE.PerspectiveCamera) => { light.fit(cam, hour === "night" ? 26 : 42, hour === "night" ? 5 : 13); },
    characterLight: (): CharacterLight => { const Q = PRESETS[hour];
      return { key: { dir: Q.light.sun, color: Q.light.warm, strength: Q.light.strength }, shadow: Q.character.shadow, strength: Q.character.strength,
        length: Q.character.length, color: Q.character.color, ambient: Q.character.ambient }; },
    preset: (): Preset => PRESETS[hour],
  };
};
export type Lights = ReturnType<typeof mountLights>;
