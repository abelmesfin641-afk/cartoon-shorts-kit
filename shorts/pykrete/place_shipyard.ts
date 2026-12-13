// Pykrete · PLACE "shipyard": a frozen lake in winter, a half-built ice hull, a jetty of admirals, a fence, sawdust.
// Local space: y = 0 is the lake ice. x/z follow layout.ts (HULL, JETTY, FENCE, BLOCK) so the checkers can measure it.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { iceBlock, mt, COL, sign, trestle, snowGround, sawdustSack, pykreteBlock } from "./props";
import { HULL, JETTY, FENCE, BLOCK, TRESTLE_H } from "./layout";

const msh = (g: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) => {
  const me = new THREE.Mesh(g, m); me.position.set(...p); me.rotation.set(...r); me.castShadow = true; me.receiveShadow = true; return me;
};

export const buildShipyard = () => {
  const g = new THREE.Group();
  // ---------- the lake ice: a big slab with cracks and snow patches (never a plain plane) ----------
  g.add(snowGround(90, 90, { base: COL.ice, patches: 40, seed: 11 }));
  const cracks = new Builder(), crackMat = mt(COL.iceDeep, 0.1);
  let s = 5; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 22; i++) { const a = rnd() * Math.PI, L = 3 + rnd() * 14, x = (rnd() - 0.5) * 40, z = (rnd() - 0.5) * 40;
    cracks.box(L, 0.02, 0.06 + rnd() * 0.1, crackMat, x, 0.012, z, 0, [0, a, 0]); }
  g.add(cracks.done(false));

  // ---------- the half-built hull: courses of frozen blocks, 14 m long, with a gap where the hero works ----------
  const H = HULL, hull = new THREE.Group();
  const wood = paintedWood({ base: COL.wood, metres: 1.1, box: false, width: 0.12, len: 0, nails: true, grain: 1.2 });
  hull.add(msh(new THREE.BoxGeometry(H.L + 0.6, 0.16, H.B + 0.6), wood, [0, 0.08, 0]));
  for (let c = 0; c < Math.floor(H.H / H.course); c++) {
    const y = 0.16 + c * H.course, inset = c * 0.07;                        // the hull narrows as it rises
    const n = Math.floor((H.L - inset * 2) / 1.7);
    for (let i = 0; i < n; i++) {
      const x = -(H.L - inset * 2) / 2 + 0.85 + i * 1.7;
      // the hero's gap: the last course is missing 2 blocks on the near side (that is where the block goes)
      const skip = c >= Math.floor(H.H / H.course) - 1 && x > -1.6 && x < 1.6;
      for (const zz of [-H.B / 2 + inset + 0.5, H.B / 2 - inset - 0.5]) {
        if (skip && zz > 0) continue;
        const b = iceBlock(1.62, H.course - 0.03, 0.95, { seed: c * 31 + i });
        b.position.set(x + (c % 2 ? 0.4 : 0), y + (H.course - 0.03) / 2, zz);
        hull.add(b);
      }
      if (!skip) { const b = iceBlock(1.62, H.course - 0.03, H.B - inset * 2 - 0.2, { seed: c * 17 + i }); b.position.set(x, y + (H.course - 0.03) / 2, 0); hull.add(b); }
    }
  }
  // the rising stem and stern: two tall ice posts, so the silhouette reads as a ship
  for (const sx of [-1, 1]) { const p = iceBlock(0.9, H.H + 0.9, 0.9, { seed: sx }); p.position.set(sx * (H.L / 2 - 0.45), (H.H + 0.9) / 2, 0); hull.add(p); }
  hull.position.set(H.at[0], 0, H.at[1]);
  g.add(hull);

  // rafters over the hull (a building under construction: ladder, scaffold poles, hanging lamp)
  const scaffold = new Builder(), iron = paintedMetal(COL.iron, { rough: 0.45, metal: 0.35 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) scaffold.cyl(0.05, 4.2, iron, sx * 3.2, 2.1, sz * 3.0, [0, 0, 0], 8);
  for (const y of [1.6, 3.0, 4.1]) scaffold.box(6.5, 0.07, 0.07, iron, 0, y, -3.0, 0.01);
  scaffold.box(0.1, 0.1, 6.2, wood, -3.2, 4.15, 0, 0.01);
  g.add(scaffold.done(true));

  // ---------- the jetty of admirals + the fence ----------
  const J = JETTY, jetty = new Builder(), dark = paintedWood({ base: COL.woodDark, metres: 1.0, box: false, width: 0.16, len: 0, nails: true });
  for (let i = 0; i < 18; i++) jetty.box(J.w / 18 - 0.03, 0.08, J.d, dark, -J.w / 2 + (i + 0.5) * (J.w / 18), J.y, 0, 0.012);
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) jetty.box(0.14, J.y + 0.4, 0.14, dark, sx * (J.w / 2 - 0.6 - i * 2.2), (J.y + 0.4) / 2 - 0.2, 0, 0.012);
  const jg = jetty.done(true); jg.position.set(J.at[0], 0, J.at[1]); g.add(jg);

  const F = FENCE, fence = new Builder();
  for (let i = 0; i <= 8; i++) fence.box(0.09, 1.25, 0.09, dark, -F.w / 2 + (i * F.w) / 8, 0.62, 0, 0.01);
  for (const y of [0.55, 1.1]) fence.box(F.w, 0.08, 0.05, dark, 0, y, 0, 0.01);
  const fg = fence.done(true); fg.position.set(F.at[0], 0, F.at[1]); fg.rotation.y = -0.06; g.add(fg);

  // ---------- the hero block on its trestle, sawdust sacks, a bucket, the sign ----------
  const t = trestle(BLOCK.w + 0.25, TRESTLE_H, BLOCK.d + 0.2); t.position.set(BLOCK.at[0], 0, BLOCK.at[1]); g.add(t);
  const blk = pykreteBlock(BLOCK.w, BLOCK.h, BLOCK.d); blk.position.set(BLOCK.at[0], TRESTLE_H, BLOCK.at[1]); g.add(blk);
  const sack = sawdustSack(1.1); sack.position.set(BLOCK.at[0] + 1.55, 0, BLOCK.at[1] + 0.45); sack.rotation.y = 0.7; g.add(sack);
  const sack2 = sawdustSack(0.85); sack2.position.set(BLOCK.at[0] + 1.95, 0, BLOCK.at[1] - 0.15); sack2.rotation.y = -0.4; g.add(sack2);
  g.add(msh(new THREE.CylinderGeometry(0.2, 0.16, 0.3, 14), paintedMetal("#8a8f96", { rough: 0.5, metal: 0.2 }), [BLOCK.at[0] - 1.25, 0.15, BLOCK.at[1] + 0.5]));
  const sgn = sign("30 PACES", 1.15, 0.38, { bg: COL.paintYellow, post: 0.9 });
  sgn.position.set(BLOCK.at[0] + 2.6, 0, BLOCK.at[1] - 2.1); sgn.rotation.y = 0.25; g.add(sgn);
  const sgn2 = sign("ICEBERG CO.", 1.5, 0.42, { bg: COL.canvas, post: 1.6 });
  sgn2.position.set(-4.2, 0, -2.0); sgn2.rotation.y = 0.5; g.add(sgn2);

  // ---------- the sledge of the admirals: runners, a bench with a fur rug, a horse post ----------
  const sl = new THREE.Group(), sb = new Builder();
  for (const sx of [-1, 1]) { sb.box(2.1, 0.06, 0.06, iron, 0, 0.05, sx * 0.55, 0.01); sb.box(0.06, 0.3, 0.06, iron, -1.0, 0.2, sx * 0.55, 0.01); sb.box(0.06, 0.3, 0.06, iron, 0.9, 0.2, sx * 0.55, 0.01); }
  sb.box(1.9, 0.1, 1.15, wood, 0, 0.45, 0, 0.02); sb.box(0.9, 0.42, 1.0, mt("#8a3f52", 0), -0.45, 0.7, 0, 0.03);
  sb.box(1.6, 0.18, 0.9, mt("#efe6d2", 0), 0.2, 0.62, 0, 0.05);
  sl.add(sb.done(true)); sl.position.set(3.6, 0, 6.4); sl.rotation.y = 0.5; g.add(sl);
  return g;
};
