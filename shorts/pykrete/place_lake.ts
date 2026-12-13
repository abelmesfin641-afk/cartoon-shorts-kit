// Pykrete · PLACE "lake": the same frozen lake in SUMMER. Meltwater sheen, a pallet under the block, gulls, a sun that
// runs through the ice. Local space: y = 0 is the lake surface; palette from layout.ts (PALLET, PUDDLE_R, BLOCK).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood } from "../../kit/painted_wood";
import { mt, COL, sign, trestle, snowGround, pykreteBlock } from "./props";
import { PALLET, PUDDLE_R, BLOCK, TRESTLE_H } from "./layout";

export const buildLake = () => {
  const g = new THREE.Group();
  // the lake: wet dark ice with a shallow melt sheen, snow only in patches (summer, not winter)
  g.add(snowGround(70, 70, { base: "#cfe4ee", patches: 30, seed: 21 }));
  const sheen = new THREE.Mesh(new THREE.CircleGeometry(24, 48), new THREE.MeshStandardMaterial({ color: "#a8d4e6", roughness: 0.14, metalness: 0.15, transparent: true, opacity: 0.55 }));
  sheen.rotation.x = -Math.PI / 2; sheen.position.y = 0.008; g.add(sheen);
  // the puddle ring under the block: a shallow disc of water with a white melt rim
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(PUDDLE_R, 40), new THREE.MeshStandardMaterial({ color: "#7fb8d6", roughness: 0.06, metalness: 0.2, transparent: true, opacity: 0.85 }));
  puddle.rotation.x = -Math.PI / 2; puddle.position.set(PALLET.at[0], 0.012, PALLET.at[1]); g.add(puddle);
  const rim = new THREE.Mesh(new THREE.RingGeometry(PUDDLE_R - 0.12, PUDDLE_R + 0.1, 40), mt(COL.iceWhite, 0.1));
  rim.rotation.x = -Math.PI / 2; rim.position.set(PALLET.at[0], 0.014, PALLET.at[1]); g.add(rim);

  // the pallet and the hero block on it (the block is the hero object of the whole short: 2-4 × the character)
  const pal = new Builder(), wood = paintedWood({ base: COL.wood, metres: 1.0, box: false, width: 0.14, len: 0, nails: true });
  for (let i = 0; i < 7; i++) pal.box(PALLET.w, 0.05, PALLET.d / 7 - 0.03, wood, 0, PALLET.y, PALLET.at[1] - PALLET.d / 2 + (i + 0.5) * (PALLET.d / 7), 0.008);
  for (const sx of [-1, 1]) pal.box(0.12, PALLET.y, PALLET.d, wood, PALLET.at[0] + sx * (PALLET.w / 2 - 0.2), PALLET.y / 2, PALLET.at[1], 0.01);
  g.add(pal.done(true));
  const block = pykreteBlock(BLOCK.w, BLOCK.h, BLOCK.d); block.position.set(PALLET.at[0], PALLET.y + 0.05, PALLET.at[1]); g.add(block);
  const t = trestle(BLOCK.w + 0.25, TRESTLE_H, BLOCK.d + 0.2); t.position.set(BLOCK.at[0] + 1.17, 0, BLOCK.at[1] + 0.25); t.visible = false; g.add(t);

  // a bench, coats hung on a rail, a thermometer board with the freeze line (the catch, planted early)
  const bench = new Builder();
  bench.box(2.0, 0.1, 0.5, wood, 2.5, 0.55, 0.4, 0.02);
  for (const sx of [-1, 1]) bench.box(0.1, 0.55, 0.1, wood, 2.5 + sx * 0.85, 0.27, 0.4, 0.01);
  g.add(bench.done(true));
  const coatRail = new Builder(), iron = paintedWood({ base: COL.woodDark, metres: 0.8, box: false, width: 0.1, len: 0, nails: true });
  coatRail.box(0.09, 1.7, 0.09, iron, -2.2, 0.85, 1.2, 0.01); coatRail.box(0.09, 1.7, 0.09, iron, -0.4, 0.85, 1.2, 0.01); coatRail.box(1.9, 0.07, 0.07, iron, -1.3, 1.65, 1.2, 0.01);
  g.add(coatRail.done(true));
  const therm = sign("-15 °C", 0.9, 0.4, { bg: COL.canvas, post: 1.3 }); therm.position.set(-2.9, 0, -0.4); therm.rotation.y = 0.4; g.add(therm);
  const sgn = sign("FROZEN LAKE", 1.6, 0.4, { bg: COL.paintRed, fg: "#fff4e2", post: 1.1 }); sgn.position.set(3.4, 0, -2.6); sgn.rotation.y = -0.35; g.add(sgn);

  // living things: three gulls on the ice, a bucket, a coil of rope; the sun comes through the block from behind
  const gulls = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const B = new Builder(), white = mt("#f4f6f8", 0.1), beak = mt("#e8b63a", 0.2);
    B.ball(0.11, white, 0, 0.16, 0, [1, 0.8, 1.5]); B.ball(0.06, white, 0, 0.28, 0.1); B.box(0.03, 0.02, 0.07, beak, 0, 0.27, 0.17, 0.004);
    B.box(0.03, 0.16, 0.03, mt("#d8b040", 0.2), 0, 0.08, 0.02, 0.004);
    const gu = B.done(true); gu.position.set(-2.5 + i * 2.9, 0, -3.2 + (i % 2) * 1.1); gu.rotation.y = 0.7 + i; gulls.add(gu);
  }
  g.add(gulls);
  const buck = new Builder(); buck.cyl(0.2, 0.34, mt("#8a8f96", 0.3), 1.5, 0.17, -1.8, [0, 0, 0], 16); g.add(buck.done(true));
  return { g, block, puddle, gulls };
};
export type LakePlace = ReturnType<typeof buildLake>;
