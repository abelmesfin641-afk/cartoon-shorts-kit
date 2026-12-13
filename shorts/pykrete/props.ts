// Pykrete · PROPS: the small things of the five places, built from kit functions (Builder, paintedWood, worldMat).
// Flat painted colour, rounded edges, one sign per place. Nothing here knows about time: the world animates these.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";

const MATS = new Map<string, THREE.MeshStandardMaterial>();
/** cached flat material (double-sided); shine 0 = matte, 1 = polished */
export const mt = (c: string, shine = 0, o: { emissive?: string; e?: number } = {}) => {
  const key = `${c}|${shine}|${o.emissive ?? ""}|${o.e ?? 1}`;
  let m = MATS.get(key);
  if (!m) { m = worldMat(c, { shine, emissive: o.emissive, e: o.e }); m.side = THREE.DoubleSide; MATS.set(key, m); }
  return m;
};
export const COL = {
  snow: "#f2f7fb", snowShade: "#dfe9f3", ice: "#cfeaf3", iceDeep: "#9cc9df", iceWhite: "#eef9fc", sawdust: "#e0b878",
  pine: "#3f8a5e", pineDark: "#2f6a49", wood: "#c08a52", woodDark: "#8a5a34", rope: "#d9c08a", iron: "#4d545e", brass: "#d9a93e",
  tar: "#2b2f3a", plume: "#3a4a6b", canvas: "#efe6d2", paintRed: "#d8452f", paintYellow: "#efc23a", ink: "#241a1a",
};

/** ICE: painted ice — a pale blue body with a white frost on top and visible courses of frozen blocks */
export const iceBlock = (w: number, h: number, d: number, o: { seed?: number; tint?: string } = {}) => {
  const B = new Builder(), tint = o.tint ?? COL.ice, s = o.seed ?? 1;
  B.box(w, h, d, mt(tint, 0.55), 0, h / 2, 0, 0.035);
  // frost skin on the top and the two lit sides (a second, paler box just inside)
  B.box(w * 0.995, h * 0.02, d * 0.995, mt(COL.iceWhite, 0.4), 0, h + 0.004, 0, 0.02);
  // courses: thin dark seams every 0.4 m, staggered like a wall of frozen blocks
  const rows = Math.max(1, Math.round(h / 0.42));
  for (let i = 1; i < rows; i++) {
    const y = (i * h) / rows;
    B.box(w + 0.012, 0.012, d + 0.012, mt(COL.iceDeep, 0.2), 0, y, 0, 0);
    const off = (i % 2 ? 0.5 : 0.25) - 0.5;
    B.box(0.014, h / rows, d + 0.014, mt(COL.iceDeep, 0.2), off * w, y - h / rows / 2, 0, 0);
  }
  const g = B.done(false); g.traverse((o2) => { const m = o2 as THREE.Mesh; if (m.isMesh) { m.receiveShadow = true; } }); g.userData.seed = s;
  return g;
};

/** the hero sawdust-ice block: cloudy ice full of sawdust flecks — the material the whole fable is about */
export const pykreteBlock = (w: number, h: number, d: number) => {
  const B = new Builder();
  B.box(w, h, d, mt("#d8e8ee", 0.35), 0, h / 2, 0, 0.04);
  // sawdust flecks: 90 small pale-brown chips just under the surface, in a fixed pseudo-random pattern
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 110; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.5, y = 0.06 + rnd() * (h - 0.12);
    const face = Math.floor(rnd() * 4), s = 0.012 + rnd() * 0.02;
    const px = face === 0 ? w / 2 - 0.004 : face === 1 ? -w / 2 + 0.004 : Math.cos(a) * r * w;
    const pz = face === 2 ? d / 2 - 0.004 : face === 3 ? -d / 2 + 0.004 : Math.sin(a) * r * d;
    B.box(s * 1.8, s, 0.008, mt(COL.sawdust, 0.1), face < 2 ? px : Math.cos(a) * r * w, y, face >= 2 ? pz : Math.sin(a) * r * d, 0, [0, 0, rnd() * 3]);
  }
  return B.done(false);
};

/** the trestle the block stands on: two A-frames and a rail, painted timber */
export const trestle = (w: number, h: number, d: number) => {
  const B = new Builder(), wood = paintedWood({ base: COL.wood, metres: 0.8, box: false, width: 0.09, len: 0, nails: true, grain: 1.2 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box(0.09, h, 0.09, wood, sx * (w / 2 - 0.12), h / 2, sz * (d / 2 - 0.12), 0.012, [0, 0, sx * 0.05]);
  B.box(w, 0.1, 0.12, wood, 0, h - 0.05, -d / 2 + 0.12, 0.012);
  B.box(w, 0.1, 0.12, wood, 0, h - 0.05, d / 2 - 0.12, 0.012);
  B.box(w * 0.9, 0.07, 0.07, wood, 0, 0.3, 0, 0.01);
  return B.done(true);
};

/** a barrel (the shed): bulging staves + two hoops, lid on top */
export const barrel = (r: number, h: number) => {
  const B = new Builder(), wood = paintedWood({ base: "#b57a3c", metres: 0.7, box: false, width: 0.1, len: 0, nails: true, grain: 1.4 });
  B.cyl(r * 0.9, h, wood, 0, h / 2, 0, [0, 0, 0], 24, r * 0.9);
  B.cyl(r, h * 0.62, wood, 0, h / 2, 0, [0, 0, 0], 24, r);
  for (const u of [0.12, 0.88]) B.cyl(r * 1.01, 0.05, paintedMetal(COL.iron, { rough: 0.4, metal: 0.3 }), 0, u * h, 0, [0, 0, 0], 24);
  B.cyl(r * 0.92, 0.03, paintedWood({ base: "#c99050", metres: 0.4, box: false, width: 0.08, len: 0, nails: false }), 0, h + 0.015, 0, [0, 0, 0], 24);
  return B.done(true);
};

/** LANTERN: hangs from its ring (origin) downwards; `light(k)` turns the glass off or on (0-1). Same shape as the kit example's. */
export type Lantern = THREE.Group & { light: (k: number) => void };
export const lantern = (withLight = false): Lantern => {
  const H = paintedMetal(COL.iron, { rough: 0.4, metal: 0.5 });
  const flame = new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: new THREE.Color("#ff9a2a"), emissiveIntensity: 2.2, roughness: 0.6 });
  const B = new Builder();
  B.cyl(0.07, 0.03, H, 0, -0.36, 0, [0, 0, 0], 12); B.cyl(0.08, 0.06, H, 0, -0.115, 0, [0, 0, 0], 12);
  for (let i = 0; i < 4; i++) B.cyl(0.005, 0.2, H, 0.062 * Math.cos((i * Math.PI) / 2 + 0.78), -0.245, 0.062 * Math.sin((i * Math.PI) / 2 + 0.78), [0, 0, 0], 6);
  const g = B.done(false) as Lantern;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.2, 12), flame); glass.position.y = -0.245; g.add(glass);
  const pl = withLight ? new THREE.PointLight("#ffb050", 1.4, 5, 2) : null;
  if (pl) { pl.position.y = -0.245; g.add(pl); }
  g.light = (k: number) => { flame.emissiveIntensity = 2.2 * k; flame.color.set(k > 0.05 ? "#ffd27a" : "#5a544a"); if (pl) pl.intensity = 1.4 * k; };
  return g;
};

/** the paddles, hammers and rifles the acting needs, held in the hand: origin at the grip */
export const heldPaddle = () => { const B = new Builder(), w = paintedWood({ base: "#c9a06a", metres: 0.5, box: false, width: 0.1, len: 0, nails: false });
  B.box(0.07, 1.1, 0.045, w, 0, 0.45, 0, 0.01); B.box(0.24, 0.32, 0.03, w, 0, 0.18, 0, 0.01); return B.done(true); };
export const heldAxe = () => { const B = new Builder(), w = paintedWood({ base: "#c9a06a", metres: 0.4, box: false, width: 0.1, len: 0, nails: false });
  B.box(0.05, 0.8, 0.05, w, 0, 0.3, 0, 0.01); B.box(0.26, 0.17, 0.05, paintedMetal("#8f959c", { rough: 0.35, metal: 0.6 }), 0.1, 0.7, 0, 0.01, [0, 0, 0.15]); return B.done(true); };
export const heldHammer = () => { const B = new Builder(), w = paintedWood({ base: "#c9a06a", metres: 0.4, box: false, width: 0.1, len: 0, nails: false });
  B.box(0.045, 0.42, 0.045, w, 0, 0.16, 0, 0.01); B.box(0.22, 0.075, 0.075, paintedMetal("#6a7078", { rough: 0.4, metal: 0.55 }), 0, 0.38, 0, 0.01); return B.done(true); };
export const heldRifle = () => { const B = new Builder(), w = paintedWood({ base: "#6b4426", metres: 0.5, box: false, width: 0.1, len: 0, nails: false }), iron = paintedMetal("#3f4650", { rough: 0.4, metal: 0.5 });
  B.box(0.055, 1.05, 0.05, w, 0, 0.42, 0, 0.01); B.box(0.035, 0.75, 0.035, iron, 0, 0.95, 0, 0.005); B.box(0.05, 0.16, 0.05, iron, 0, 0.6, 0.03, 0.005, [0.5, 0, 0]); return B.done(true); };

/** a canvas sack of sawdust, stuffed: three stacked lumps, with a tied neck */
export const sawdustSack = (s = 1) => {
  const B = new Builder(), canvas = mt(COL.canvas, 0.1);
  B.ball(0.3 * s, canvas, 0, 0.26 * s, 0, [1.15, 0.9, 1]);
  B.ball(0.22 * s, canvas, 0.02 * s, 0.52 * s, 0, [1, 0.8, 0.95]);
  B.ball(0.1 * s, mt(COL.rope, 0), 0, 0.66 * s, 0, [1, 0.8, 1]);
  return B.done(true);
};

/** SIGN in the world: a painted board with bold lettering (never a UI element: it lives on a post or a wall) */
export const sign = (text: string, w: number, h: number, o: { bg?: string; fg?: string; post?: number } = {}) => {
  const g = new THREE.Group(), canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = Math.round((512 * h) / w);
  const x = canvas.getContext("2d")!;
  x.fillStyle = o.bg ?? COL.paintYellow; x.fillRect(0, 0, canvas.width, canvas.height);
  x.strokeStyle = COL.ink; x.lineWidth = 14; x.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);
  x.fillStyle = o.fg ?? COL.ink; x.font = `bold ${Math.round(canvas.height * 0.52)}px Arial Black, Arial, sans-serif`;
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, canvas.width / 2, canvas.height * 0.55);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), [mt(o.bg ?? COL.paintYellow), mt(o.bg ?? COL.paintYellow), mt(o.bg ?? COL.paintYellow), mt(o.bg ?? COL.paintYellow),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })]);
  board.position.y = h / 2 + (o.post ?? 1.0); board.castShadow = true; g.add(board);
  if ((o.post ?? 1.0) > 0.05) { const B = new Builder(), wood = paintedWood({ base: COL.woodDark, metres: 0.6, box: false, width: 0.08, len: 0, nails: true });
    B.box(0.08, o.post! + h * 0.1, 0.08, wood, -w * 0.32, (o.post! + h * 0.1) / 2, 0, 0.01); B.box(0.08, o.post! + h * 0.1, 0.08, wood, w * 0.32, (o.post! + h * 0.1) / 2, 0, 0.01);
    g.add(B.done(true)); }
  return g;
};

/** the chart/blueprint sheet: a painted plan with an ice hull in profile and a scale bar; lies flat until the world lifts it */
export const blueprint = (w: number, h: number) => {
  const g = new THREE.Group(), canvas = document.createElement("canvas");
  canvas.width = 1024; canvas.height = Math.round((1024 * h) / w);
  const x = canvas.getContext("2d")!, W = canvas.width, H = canvas.height;
  x.fillStyle = "#2b62b8"; x.fillRect(0, 0, W, H);
  x.strokeStyle = "#eaf2ff"; x.lineWidth = 6; x.strokeRect(18, 18, W - 36, H - 36);
  x.strokeStyle = "#eaf2ff"; x.lineWidth = 4; x.beginPath();                                  // the hull in profile
  x.moveTo(W * 0.08, H * 0.62); x.lineTo(W * 0.92, H * 0.62); x.lineTo(W * 0.97, H * 0.5); x.lineTo(W * 0.03, H * 0.5); x.closePath(); x.stroke();
  for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(W * (0.1 + i * 0.1), H * 0.5); x.lineTo(W * (0.1 + i * 0.1), H * 0.62); x.stroke(); }   // 600 m scale marks
  x.fillStyle = "#eaf2ff"; x.font = `bold ${Math.round(H * 0.1)}px Arial, sans-serif`; x.fillText("600 m", W * 0.06, H * 0.86);
  x.font = `bold ${Math.round(H * 0.07)}px Arial, sans-serif`; x.fillText("FREEZING PLANT", W * 0.52, H * 0.86);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 12, 12), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide }));
  paper.rotation.x = -Math.PI / 2; paper.receiveShadow = true; g.add(paper); g.userData.paper = paper;
  return g;
};

/** a frost-crusted plank floor / snow ground with soft irregular patches (never a plain plane) */
export const snowGround = (w: number, d: number, o: { base?: string; patches?: number; seed?: number } = {}) => {
  const B = new Builder(), base = o.base ?? COL.snow, seed = o.seed ?? 3;
  let s = seed; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  B.box(w, 0.1, d, mt(base, 0.05), 0, -0.05, 0, 0.02);
  for (let i = 0; i < (o.patches ?? 26); i++) {
    const px = (rnd() - 0.5) * w, pz = (rnd() - 0.5) * d, r = 0.3 + rnd() * 1.1;
    B.cyl(r, 0.012, mt(COL.snowShade, 0.02), px, 0.006, pz, [0, 0, 0], 12);
  }
  return B.done(false);
};
