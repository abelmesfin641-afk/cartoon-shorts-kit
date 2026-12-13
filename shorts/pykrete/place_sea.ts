// Pykrete · PLACE "sea": open ocean at dusk, seen from a convoy ship's rail. Only two shots (the context lines).
// Local space: y = 0 is the water line; the camera stands on a deck at 1.1 m behind a rail.
import * as THREE from "three";
import { Sea } from "../../kit/sea";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { COL } from "./props";

export const DUSK_SEA = { near: "#2c5a74", far: "#4a7e92", crest: "#8fc4cc", sky: "#e8c8ae", horizon: "#ffd8b0", foam: "#fff4e8", stroke: 1.0, sunGlint: 1.2,
  fog: "#e0d0c8", fogD: [140, 900], warm: 0.4 } as const;

export const buildSea = (parent: THREE.Object3D) => {
  const g = new THREE.Group(), sea = new Sea(g, undefined, { radius: 2500 });
  // the convoy ship's rail and forecastle, right where the camera stands: a deck plate, rail posts, a rope
  const deck = new Builder(), wood = paintedWood({ base: "#8d6a48", metres: 1.2, box: false, width: 0.14, len: 0, nails: true });
  deck.box(4.2, 0.12, 3.4, wood, 0, 1.0, -1.9, 0.02);
  deck.box(4.2, 0.5, 1.2, paintedMetal("#4d545e", { rough: 0.5, metal: 0.3 }), 0, 0.8, -0.4, 0.02);
  const iron = paintedMetal("#3f4650", { rough: 0.45, metal: 0.35 });
  for (let i = 0; i <= 6; i++) deck.cyl(0.035, 1.05, iron, -2.1 + i * 0.7, 1.55, 0.15, [0, 0, 0], 8);
  deck.box(4.2, 0.06, 0.06, iron, 0, 2.06, 0.15, 0.01);
  deck.box(4.2, 0.05, 0.05, iron, 0, 1.6, 0.15, 0.01);
  // a lifeboat davit and a funnel behind: the ship reads as a convoy ship without a whole model
  deck.cyl(0.28, 1.8, iron, -1.7, 2.0, -1.2, [0, 0, 0], 12);
  deck.box(0.12, 2.4, 0.12, iron, -1.7, 2.4, -1.2, 0.01);
  deck.box(1.4, 0.1, 0.1, iron, -1.2, 3.5, -1.2, 0.01);
  g.add(deck.done(true));
  // a bollard and a coil of rope in the foreground (never a bare frame edge)
  const fg = new Builder(); fg.cyl(0.16, 0.55, paintedMetal("#5a5f66", { rough: 0.5, metal: 0.25 }), 1.55, 1.35, 0.2, [0, 0, 0], 12);
  fg.cyl(0.24, 0.16, worldMat(COL.rope), -1.55, 1.14, 0.35, [0, 0, 0], 14);
  g.add(fg.done(true));
  const horizonGlow = new THREE.Mesh(new THREE.PlaneGeometry(60, 10), new THREE.MeshBasicMaterial({ color: "#ffe2be", transparent: true, opacity: 0.35, depthWrite: false }));
  horizonGlow.position.set(-28, 1.2, 40); horizonGlow.lookAt(0, 1.2, 0); g.add(horizonGlow);
  void parent;
  return {
    g, sea,
    /** a convoy ship that sinks during the context line: returns it to the world; k 0-1 is how far it has gone under */
    convoyShip: () => {
      const ship = new THREE.Group(), sb = new Builder(), hull = paintedWood({ base: "#3b4250", metres: 2, box: false, width: 0.3, len: 0, nails: false });
      sb.box(11, 1.4, 2.6, hull, 0, 0.2, 0, 0.08); sb.box(7.5, 0.8, 1.9, worldMat("#c8cfd8"), 0, 1.2, 0, 0.06);
      sb.box(1.5, 1.6, 1.5, paintedMetal("#8a4a3a", { rough: 0.6, metal: 0.2 }), -1.6, 2.4, 0, 0.05);
      sb.cyl(0.16, 4.0, paintedMetal("#6a7078", { rough: 0.5, metal: 0.3 }), 0.4, 3.4, 0, [0, 0, 0], 8);
      sb.box(2.4, 0.05, 0.05, worldMat("#c9a46a"), 1.5, 4.4, 0, 0.01);
      ship.add(sb.done(true)); ship.position.set(-16, 0, 14); ship.rotation.y = 0.35; return ship;
    },
  };
};
export type SeaPlace = ReturnType<typeof buildSea>;
