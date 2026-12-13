// Pykrete · PLACE "shed": the ice shed at night. Barrel of water + sawdust, lantern, sacks, a bench, frost on the boards.
// Local space: y = 0 is the plank floor; the door is on the +z side (behind the camera in most shots).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { mt, COL, sign, barrel, sawdustSack, iceBlock } from "./props";
import { SHED, BARREL } from "./layout";
import { lantern } from "./props";

export const buildShed = () => {
  const g = new THREE.Group();
  const planks = paintedWood({ base: "#8a5a36", metres: 1.2, box: false, width: 0.16, len: 0, nails: true, grain: 1.4 });
  const wall = paintedWood({ base: "#6f4728", metres: 1.4, box: false, width: 0.22, len: 0, nails: true, grain: 1.8 });
  const B = new Builder();
  // floor, four walls with a door gap on +z, a plank roof
  const W = SHED.w, D = SHED.d, H = SHED.h;
  for (let i = 0; i < 26; i++) B.box(W, 0.06, D / 26 - 0.01, planks, 0, 0, -D / 2 + (i + 0.5) * (D / 26), 0.008);
  B.box(W, H, 0.14, wall, 0, H / 2, -D / 2, 0.02);
  for (const sx of [-1, 1]) B.box(0.14, H, D, wall, sx * W / 2, H / 2, 0, 0.02);
  for (const sx of [-1, 1]) B.box(W / 2 - 0.55, H, 0.14, wall, sx * (W / 4 + 0.28), H / 2, D / 2, 0.02);      // door gap in the middle
  B.box(W / 2 - 0.55, H - 1.9, 0.14, wall, -W / 4 - 0.28, H - (H - 1.9) / 2, D / 2, 0.02);
  B.box(W / 2 - 0.55, H - 1.9, 0.14, wall, W / 4 + 0.28, H - (H - 1.9) / 2, D / 2, 0.02);
  for (let i = 0; i < 12; i++) B.box(W + 0.3, 0.1, D / 12 - 0.02, planks, 0, H + 0.05, -D / 2 + (i + 0.5) * (D / 12), 0.01);
  // roof beams
  for (let i = 0; i < 5; i++) B.box(W, 0.14, 0.14, paintedWood({ base: "#5a3a22", metres: 1, box: false, width: 0.15, len: 0, nails: false }), 0, H - 0.2, -D / 2 + 0.4 + i * (D - 0.8) / 4, 0.01);
  g.add(B.done(true));

  // the barrel of water with sawdust floating on it, on a stand at working height
  const stand = new Builder(), dark = paintedWood({ base: COL.woodDark, metres: 0.9, box: false, width: 0.12, len: 0, nails: true });
  stand.box(1.0, 0.1, 1.0, dark, BARREL.at[0], BARREL.h, BARREL.at[1], 0.02);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) stand.box(0.1, BARREL.h, 0.1, dark, BARREL.at[0] + sx * 0.38, BARREL.h / 2, BARREL.at[1] + sz * 0.38, 0.01);
  g.add(stand.done(true));
  const br = barrel(BARREL.r, 0.62); br.position.set(BARREL.at[0], BARREL.h + 0.1, BARREL.at[1]); g.add(br);
  // water surface: a disc that catches the lantern
  const water = new THREE.Mesh(new THREE.CircleGeometry(BARREL.r * 0.93, 32), new THREE.MeshStandardMaterial({ color: "#2f5f7a", roughness: 0.12, metalness: 0.1 }));
  water.rotation.x = -Math.PI / 2; water.position.set(BARREL.at[0], BARREL.h + 0.1 + 0.56, BARREL.at[1]); g.add(water);
  // the paddle leaning in the barrel
  const paddle = new THREE.Group(), pb = new Builder();
  pb.box(0.09, 1.3, 0.05, paintedWood({ base: "#c9a06a", metres: 0.6, box: false, width: 0.1, len: 0, nails: false }), 0, 0.65, 0, 0.01);
  pb.box(0.26, 0.34, 0.03, paintedWood({ base: "#b98c58", metres: 0.4, box: false, width: 0.1, len: 0, nails: false }), 0, 0.17, 0, 0.01);
  paddle.add(pb.done(true)); paddle.position.set(BARREL.at[0] + 0.05, BARREL.h + 0.3, BARREL.at[1] + 0.12); paddle.rotation.set(0.22, 0.4, -0.16); g.add(paddle);

  // sacks, a bench with tools, a bucket of sawdust, frost on the boards
  const s1 = sawdustSack(1.0); s1.position.set(-1.75, 0, 0.55); s1.rotation.y = 0.6; g.add(s1);
  const s2 = sawdustSack(0.8); s2.position.set(-1.45, 0, 1.15); s2.rotation.y = -0.3; g.add(s2);
  const bench = new Builder();
  bench.box(1.7, 0.09, 0.45, paintedWood({ base: COL.wood, metres: 0.8, box: false, width: 0.1, len: 0, nails: true }), 1.35, 0.68, -1.45, 0.02);
  for (const sx of [-1, 1]) bench.box(0.1, 0.68, 0.1, dark, 1.35 + sx * 0.7, 0.34, -1.45, 0.01);
  // a claw hammer and a chisel on the bench
  bench.box(0.3, 0.05, 0.05, paintedWood({ base: "#b98c58", metres: 0.3, box: false, width: 0.08, len: 0, nails: false }), 1.1, 0.74, -1.4, 0.01, [0, 0.5, 0]);
  bench.box(0.12, 0.06, 0.06, paintedMetal("#6a7078", { rough: 0.4, metal: 0.5 }), 1.24, 0.75, -1.4, 0.01, [0, 0.5, 0]);
  bench.box(0.2, 0.03, 0.03, paintedMetal("#9aa0a8", { rough: 0.3, metal: 0.6 }), 1.7, 0.73, -1.45, 0.005, [0, -0.3, 0]);
  g.add(bench.done(true));
  const bucket = new Builder();
  bucket.cyl(0.17, 0.3, paintedMetal("#8a8f96", { rough: 0.5, metal: 0.2 }), -0.95, 0.15, -0.85, [0, 0, 0], 16);
  bucket.cyl(0.14, 0.02, mt(COL.sawdust), -0.95, 0.29, -0.85, [0, 0, 0], 16);
  g.add(bucket.done(true));
  const sgn = sign("SHED", 0.95, 0.34, { bg: COL.canvas, post: 0.0 });
  sgn.position.set(0, 1.15, D / 2 + 0.1); sgn.rotation.y = Math.PI; g.add(sgn);

  // the lantern on a hook over the barrel: the warm source of the place (light comes from something you can see)
  const lan = lantern(true);
  lan.position.set(BARREL.at[0] + 0.25, 2.15, BARREL.at[1] - 0.35); lan.light(1); g.add(lan);
  const hook = new Builder(), iron = paintedMetal("#3f4650", { rough: 0.45, metal: 0.35 });
  hook.box(0.03, 0.5, 0.03, iron, BARREL.at[0] + 0.25, 2.4, BARREL.at[1] - 0.35, 0.005);
  g.add(hook.done(true));
  // a block of yesterday's ice in the corner: the plant for "by morning it floated"
  const old = iceBlock(0.7, 0.55, 0.6, { seed: 3 }); old.position.set(1.9, 0, 0.9); g.add(old);
  return { g, lantern: lan, water, paddle, barrel: br };
};
export type ShedPlace = ReturnType<typeof buildShed>;
