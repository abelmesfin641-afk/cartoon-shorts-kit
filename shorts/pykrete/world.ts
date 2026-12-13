// Pykrete · THE WORLD: the five places mounted at their own offsets, the lights, and the characters' group.
//   const W = mountWorld(scene, gl);  await W.load();
//   every frame:  W.update(F, cam)  →  light mix + the living world (sea, flame, the sinking ship, the crack sheet)
//   then:         W.buildCast(F, env-mix)  →  one character group per cast member in the shot
import * as THREE from "three";
import { mountLights } from "./lights";
import { buildShipyard } from "./place_shipyard";
import { buildSea, DUSK_SEA } from "./place_sea";
import { buildShed } from "./place_shed";
import { buildLake } from "./place_lake";
import { buildColdshed } from "./place_coldshed";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { POSES, castInShot } from "./acting";
import { D_SCALE, P, shotAt, CASTING, type Mark } from "./layout";
import { F } from "./words";
import { heldAxe, heldHammer, heldPaddle, heldRifle, mt } from "./props";

export type PlaceName = ReturnType<typeof shotAt>["place"];
const HOUR_OF: Record<PlaceName, "winter" | "night" | "summer" | "freezer" | "dusk"> = {
  shipyard: "winter", sea: "dusk", shed: "night", lake: "summer", coldshed: "freezer",
};

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.localClippingEnabled = true;
  const root = new THREE.Group(), L = mountLights(scene, gl);
  // each place at its own offset: a change of place is a cut, never a camera trip
  const shipyard = buildShipyard(); shipyard.position.set(...P("shipyard"));
  const sea = buildSea(root); sea.g.position.set(...P("sea"));
  const shed = buildShed(); shed.g.position.set(...P("shed"));
  const lake = buildLake(); lake.g.position.set(...P("lake"));
  const cold = buildColdshed(); cold.g.position.set(...P("coldshed"));
  const PLACES = { shipyard, sea: sea.g, shed, lake, coldshed: cold } as const;
  root.add(shipyard, sea.g, shed.g, lake.g, cold.g); scene.add(root);
  const convoy = sea.convoyShip(); sea.g.add(convoy);
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.receiveShadow = true; });

  // the characters' group: 1 unit = 1 D. It is PARENTED TO THE PLACE of the shot (so a mark in layout.ts is a mark in the
  // place's own space) and scaled by D_SCALE; each frame it is re-parented when the shot changes place.
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); scene.add(chars);
  const held = { axe: heldAxe(), hammer: heldHammer(), rifle: heldRifle(), paddle: heldPaddle() };

  /** which hand holds which tool, per shot (the tool is parented to the hand at render time) */
  const HELD_IN: Record<number, { id: keyof typeof held; by: string; hand: "R" | "L" }[]> = {
    0: [], 1: [], 2: [], 3: [{ id: "paddle", by: "shipwright", hand: "R" }], 4: [], 5: [{ id: "axe", by: "shipwright", hand: "R" }],
    6: [], 7: [], 8: [], 9: [], 10: [{ id: "rifle", by: "shipwright", hand: "R" }], 11: [], 12: [],
  };

  return {
    root, L, chars, places: PLACES, sea, shed, lake, cold, convoy, held,
    load: async () => { /* no HDRI, no external textures: the painted sky needs nothing */ },
    /** everything that moves in the world at frame F; returns the light mix the characters read */
    update: (F0: number, cam: THREE.PerspectiveCamera) => {
      const shot = shotAt(F0), hour = HOUR_OF[shot.place];
      const preset = L.set(hour);
      L.frame(cam);
      // only the place of the shot is visible: no leaking light or geometry from the others
      (Object.keys(PLACES) as (keyof typeof PLACES)[]).forEach((k) => { (PLACES[k] as THREE.Group).visible = k === shot.place; });
      chars.visible = true;
      // living world
      const t = F0 / 30;
      if (shot.place === "sea") {
        sea.sea.update(t, cam, { ...DUSK_SEA, fogD: [DUSK_SEA.fogD[0], DUSK_SEA.fogD[1]], sun: L.light.sunDir, sunCol: L.preset().light.warm });
        // the convoy ship sinks across the context lines: it lists, then goes under, and stays down
        const k = Math.min(1, Math.max(0, (F0 - F("You")) / (F("men") - F("You"))));
        convoy.position.y = -0.2 - 3.2 * k * k; convoy.rotation.z = 0.5 * k; convoy.visible = k < 1.02;
        sea.sea.foam = k > 0.05 ? [{ a: [-16, 14], b: [-16, 14], r: 2.6 + 2 * k }] : [];
      }
      if (shot.place === "shed") {
        // the lantern flame breathes ±4 % and the water stirs while he stirs
        shed.lantern.light(0.92 + 0.08 * Math.sin(t * 7.3));
        const stir = Math.max(0, Math.sin((F0 - F("night")) * 0.22));
        shed.water.position.y += 0; shed.paddle.rotation.z = -0.16 + 0.1 * stir;
      }
      if (shot.place === "lake") {
        // the gulls shift a step every ~2 s; the puddle ring shrinks as the sun works
        lake.gulls.children.forEach((g, i) => { g.position.x += 0.0016 * Math.sin(t * 0.5 + i * 2); });
        lake.puddle.scale.setScalar(1 - 0.03 * Math.min(1, (F0 - 900) / 300));
      }
      if (shot.place === "coldshed") {
        // the cutaway sheet follows the mechanism: glass → crack → net → the fibres stop it / the dent
        const stage: "glass" | "crack" | "net" | "stop" | "dent" =
          F0 < F("Well") ? "glass" : F0 < F("fibres") ? "crack" : F0 < F("stop") ? "net" : F0 < F("traps") ? "dent" : "stop";
        cold.sheet.material = new THREE.MeshStandardMaterial({ map: cold.tex[stage], roughness: 0.35 });
        cold.sheet.material.needsUpdate = true;
        // the coat shot: the cold fog thickens while the heat lamp glows
        const coat = Math.min(1, Math.max(0, (F0 - F("traps")) / 40));
        (cold.fogBank.material as THREE.MeshBasicMaterial).opacity = 0.22 * coat;
        cold.heat.visible = coat > 0.01;
      }
      // the light the characters read (applySiteLight): lit side, shaded side, the nearest lamps at night
      const lamps: Lamp[] = L.hour() === "night" ? (() => { const p = chars.worldToLocal(shed.lantern.getWorldPosition(new THREE.Vector3()));
        return [{ pos: [p.x, p.y, p.z] as [number, number, number], color: "#ffb050", strength: 1.4, reach: 5 / D_SCALE }]; })() : [];
      applySiteLight(chars, { color: preset.character.color, ambient: preset.character.ambient, lamps });
      return { preset, character: L.characterLight(), hour };
    },
    /** build one character group per cast member in the shot, with the tool in hand (gripped on the real solved hand) */
    buildCast: (F0: number, cam: THREE.PerspectiveCamera, e: { character: { key: { dir: [number, number, number] }; shadow: string; strength: number; length: number } }) => {
      const shot = shotAt(F0), ids = castInShot(F0), holder = PLACES[shot.place] as unknown as THREE.Group;
      if (chars.parent !== holder) holder.add(chars);       // the group lives in the place's own space
      const camD = chars.worldToLocal(cam.position.clone()), qInv = chars.getWorldQuaternion(new THREE.Quaternion()).invert();
      const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
      const env: Env = { cam: [camD.x, camD.y, camD.z], light: [keyD.x, keyD.y, keyD.z], shadow: e.character.shadow, shadowStrength: e.character.strength, shadowLength: e.character.length };
      const out: { id: string; g: THREE.Group }[] = [];
      for (const c of POSES) {
        if (!ids.includes(c.id as Mark["id"])) continue;
        const m = (CASTING[shot.id] as Mark[] ?? []).find((x) => x.id === c.id);
        if (!m) continue;
        const g = buildCharacter(c.pose(F0), c.style, env);
        g.position.set(m.at[0] / D_SCALE, 0, m.at[1] / D_SCALE);   // metres of the place → D, inside the scaled group
        out.push({ id: c.id, g });
      }
      // the tool in hand: gripped at its own origin, sitting on the solved hand ball of that character
      for (const h of HELD_IN[shot.id] ?? []) {
        const tool = held[h.id], who = out.find((x) => x.id === h.by);
        if (!tool || !who) continue;
        const jt = who.g.userData.joints as Record<string, THREE.Vector3> | undefined;
        const hand = jt?.[h.hand === "R" ? "handR" : "handL"]; if (!hand) continue;
        tool.position.copy(hand); tool.rotation.set(0, 0, h.hand === "R" ? -0.5 : 0.5); tool.visible = true;
        if (tool.parent !== who.g) who.g.add(tool);
        tool.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) mm.castShadow = true; });
      }
      return out.map((x) => x.g);
    },
    dispose: () => { chars.children.slice().forEach((c) => { if (!(Object.values(held) as THREE.Object3D[]).includes(c)) disposeCharacter(c); }); },
    hours: HOUR_OF, heldIn: HELD_IN,
  };
};
export type World = ReturnType<typeof mountWorld>;
void mt;
