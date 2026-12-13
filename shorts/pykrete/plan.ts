// Pykrete · THE PLAN: pure data and pure functions of the frame — sizes, places, cast marks, the beat plan in words, the
// camera keys. It imports NOTHING (no other module of the short, no three.js), so the cut (cuts.ts) can turn it into frames
// on the take's word clock without a cycle: layout.ts = plan.ts + the cut, re-exported for the scene and the checkers.
export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
export const FRAMES = 1522;                 // the real take: 50.73 s at 30 fps (raw 58.51 s → trimmed, 1.0×; see RULES.md R2)
export const D_SCALE = 0.5;                       // 1 D = 0.5 m → a standing character ≈ 3.3 D = 1.65 m
export const m2D = (m: number) => m / D_SCALE;

// ---------- PLACES: each place sits at its own world offset, so a change of place is a cut, never a camera trip ----------
export const PLACES = {
  shipyard: [0, 0, 0],        // frozen lake, winter morning: half-built ice hull, jetty, fence, officers
  sea: [-90, 0, 0],           // open ocean at dusk, seen from a convoy ship's rail (only for the context lines)
  shed: [70, 0, 0],           // the ice shed at night: barrel, lantern, sawdust sacks
  lake: [0, 0, -80],          // the same frozen lake in summer sun: pallet, puddle, gulls
  coldshed: [70, 0, -80],     // freezer room / cutaway of the block, for the mechanism
} as const;
export type Place = keyof typeof PLACES;
export const P = (place: Place): [number, number, number] => [...PLACES[place]] as [number, number, number];

// ---------- THE HERO OBJECT: the sawdust-ice block ----------
/** the sawdust-ice block on its trestle: sits on a trestle BLOCK.base high, so its top is at BLOCK.base + BLOCK.h = 1.05 m
 *  (a working height: the hero's hands land on it at chest height, the cameras at 1.3 m look down on it) */
export const BLOCK = { at: [0.15, -1.35] as [number, number], w: 1.4, h: 0.55, d: 0.6, base: 0.5 };
export const TRESTLE_H = BLOCK.base;
export const blockTop = () => BLOCK.base + BLOCK.h;
/** the block's face towards the camera in the shipyard shots (for hands and tool contacts) */
export const blockFace = (place: Place = "shipyard") => ({ x: P(place)[0] + BLOCK.at[0], y: blockTop(), z: P(place)[2] + BLOCK.at[1] + BLOCK.d / 2 });

/** the half-built ice hull in the shipyard: a box of frozen blocks, 14 m long, 5 m wide, 2.4 m up */
export const HULL = { at: [-6.5, 6.0] as [number, number], L: 14, B: 5, H: 2.4, course: 0.42 };
/** the jetty the admirals stand on, and the fence */
export const JETTY = { at: [-1.2, 5.2] as [number, number], w: 9, d: 2.2, y: 0.55 };
export const FENCE = { at: [2.6, 2.4] as [number, number], w: 7.2 };
/** the shed: 5 × 4 m, door to the south, the barrel in the middle */
export const SHED = { at: [0, 0] as [number, number], w: 5.2, d: 4.2, h: 3.1 };
export const BARREL = { at: [-0.4, -0.2] as [number, number], r: 0.34, h: 0.95 };
export const barrelTop = () => BARREL.h;
/** summer lake: the pallet the block sits on, and the puddle ring around it */
export const PALLET = { at: [0.2, -1.1] as [number, number], w: 2.2, d: 1.7, y: 0.16 };
export const PUDDLE_R = 1.9;
/** the cold shed: a top-down cutaway table with the block, at 1.1 m */
export const TABLE = { at: [0.1, -0.9] as [number, number], w: 3.4, d: 2.4, y: 0.9 };

// ---------- CAST MARKS (place space, x/z) + which way they face (radians, 0 = +z towards the camera side) ----------
export type Mark = { id: "shipwright" | "rival" | "admiralA" | "admiralB"; at: [number, number]; turn: number; face: string };
/** per shot: who stands where. `face` names the face the acting code switches to at the shot's anchor. */
export const CASTING: Record<number, Mark[]> = {
  0: [{ id: "shipwright", at: [-0.35, -1.05], turn: 0.24, face: "certain" },   // at the block: the hands must reach its top
      { id: "rival", at: [1.25, -0.75], turn: -0.34, face: "armsFolded" }],
  1: [{ id: "shipwright", at: [2.2, -1.2], turn: 0.15, face: "gripRail" }],
  2: [{ id: "shipwright", at: [-0.7, -0.62], turn: 0.2, face: "eager" },
      { id: "rival", at: [1.2, -0.5], turn: -0.3, face: "laugh" },
      { id: "admiralA", at: [0.35, 1.5], turn: 0.05, face: "watching" },
      { id: "admiralB", at: [1.4, 1.7], turn: -0.1, face: "watching" }],
  3: [{ id: "shipwright", at: [-0.55, -0.5], turn: 0.25, face: "focused" }],
  4: [{ id: "shipwright", at: [-0.4, -0.4], turn: 0.3, face: "deadpan" },
      { id: "rival", at: [1.0, -0.2], turn: -0.35, face: "smug" }],
  5: [{ id: "shipwright", at: [-0.9, -0.35], turn: 0.2, face: "calm" },
      { id: "rival", at: [0.95, 0.05], turn: -0.2, face: "toe" }],
  6: [{ id: "shipwright", at: [-0.8, -0.5], turn: 0.2, face: "calm" },
      { id: "rival", at: [1.0, 0.0], turn: -0.25, face: "disbelief" },
      { id: "admiralA", at: [-0.1, 2.4], turn: 0.0, face: "watching" },
      { id: "admiralB", at: [1.1, 2.6], turn: -0.05, face: "watching" }],
  7: [{ id: "shipwright", at: [-0.7, -0.5], turn: 0.2, face: "calm" }],
  8: [{ id: "shipwright", at: [-0.85, -0.45], turn: 0.15, face: "curious" },
      { id: "rival", at: [0.9, 0.15], turn: -0.3, face: "sheepish" },
      { id: "admiralA", at: [1.9, 1.5], turn: -0.15, face: "hot" },
      { id: "admiralB", at: [2.6, 1.9], turn: -0.1, face: "hot" }],
  9: [{ id: "shipwright", at: [-0.8, -0.55], turn: 0.18, face: "calm" },
      { id: "rival", at: [1.0, -0.4], turn: -0.22, face: "disbelief" }],
  10: [{ id: "shipwright", at: [-0.75, -0.6], turn: 0.2, face: "grin" },
       { id: "rival", at: [1.05, -0.45], turn: -0.25, face: "duck" },
       { id: "admiralA", at: [0.2, 2.2], turn: 0.0, face: "duck" },
       { id: "admiralB", at: [1.3, 2.4], turn: -0.05, face: "duck" }],
  11: [{ id: "shipwright", at: [-0.7, -0.5], turn: 0.2, face: "proud" },
       { id: "rival", at: [1.1, 0.1], turn: -0.3, face: "sour" },
       { id: "admiralA", at: [0.3, 2.0], turn: 0.0, face: "watching" },
       { id: "admiralB", at: [1.5, 2.2], turn: -0.05, face: "watching" }],
  12: [{ id: "shipwright", at: [-0.85, -0.6], turn: 0.18, face: "shrug" },
       { id: "rival", at: [1.15, -0.1], turn: -0.3, face: "sheepish" }],
};

// ---------- THE SHOTS: 13 shots = 12 cuts. Anchored on words; frames provisional (3.65 w/s). ----------
export type ShotId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type Shot = { id: ShotId; place: Place; f0: number; f1: number; anchor: string; label: string };
/** the PLAN, in words (order and place of every beat; it never changes when the take changes) */
export const SHOTS: Shot[] = [
  { id: 0, place: "shipyard", f0: 0, f1: 115, anchor: "built", label: "hook: block onto the hull" },
  { id: 1, place: "sea", f0: 115, f1: 279, anchor: "ocean", label: "no plane reaches the open ocean; convoys go down" },
  { id: 2, place: "shipyard", f0: 279, f1: 419, anchor: "promised", label: "the bet; the rival laughs; 'a ship of ice?'" },
  { id: 3, place: "shed", f0: 419, f1: 608, anchor: "night", label: "night: sawdust into water, the block floats" },
  { id: 4, place: "shed", f0: 608, f1: 674, anchor: "toe", label: "gag 1: the kick, the toe" },
  { id: 5, place: "shipyard", f0: 674, f1: 781, anchor: "axe", label: "gag 2: axe, hammer, rifle at thirty paces" },
  { id: 6, place: "lake", f0: 781, f1: 904, anchor: "admirals", label: "the admirals arrive on the frozen lake" },
  { id: 7, place: "lake", f0: 904, f1: 1044, anchor: "melted", label: "false alarm: summer sun, barely melted; 'But why did it hold?'" },
  { id: 8, place: "coldshed", f0: 1044, f1: 1340, anchor: "glass", label: "mechanism: glass sheet, the fibre net, the crack stops" },
  { id: 9, place: "coldshed", f0: 1340, f1: 1447, anchor: "coat", label: "mechanism: the pulp traps air, like a coat" },
  { id: 10, place: "shipyard", f0: 1447, f1: 1537, anchor: "bounced", label: "payoff: the bullet bounces" },
  { id: 11, place: "coldshed", f0: 1537, f1: 1685, anchor: "long", label: "the plan (600 m) and the catch (freezer steel)" },
  { id: 12, place: "shipyard", f0: 1685, f1: 1800, anchor: "never", label: "ending + loop: never built, the toe heals slowly" },
];
// ---------- THE CAMERA: one pure function of the frame; keys per shot (from → to), eased, never still ----------
export type CamKey = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
export type ShotCam = { a: CamKey; b: CamKey; fov2?: number };
const k = (pos: [number, number, number], target: [number, number, number], fov = 87.7, roll = 0): CamKey => ({ pos, target, fov, roll });
/** in place space; the world mounts each key list at its place offset */
export const SHOT_CAMS: Record<ShotId, ShotCam> = {
  // 0 · hook: hands macro → medium → pull-back to the whole hull (three scales in 2.7 s)
  0: { a: k([-0.35, 1.35, 1.15], [0.15, 1.32, -1.3], 74, 0), b: k([1.7, 1.95, 3.6], [-0.3, 1.1, -1.6], 87.7, 1.2) },
  // 1 · open ocean from the convoy's rail, cross-section language: from a macro of the hull going under to the empty
  //     horizon (no plane can reach it), so the shot changes its subject in frame
  1: { a: k([1.9, 1.2, -1.0], [-12.5, 0.4, 12.5], 100, -2), b: k([2.6, 1.0, -1.5], [-22, 0.15, -3], 90, -1.2) },
  // 2 · the bet: medium two-shot on the chart, push in as the rival laughs, then the line to camera
  2: { a: k([0.15, 1.3, 2.15], [0.2, 1.05, -0.6], 87.7, 1.4), b: k([0.62, 1.16, 0.95], [0.62, 1.2, -0.5], 74, -1.6) },
  // 3 · night: fisheye on the swirl, then the lantern-lit whole shed from the door
  3: { a: k([-0.15, 1.02, 0.5], [-0.4, 0.95, -0.2], 100, 0), b: k([1.6, 1.5, 2.6], [-0.3, 0.85, -0.3], 92, 2.0) },
  // 4 · the kick: feet macro, then the rival full at his own height
  4: { a: k([0.45, 0.55, 1.05], [0.3, 0.5, -0.7], 74, -3), b: k([1.35, 1.05, 1.85], [0.7, 0.95, -0.3], 80, -2) },
  // 5 · three tools, three cameras inside the place (axe macro · hammer macro · the thirty paces, wide): two hard cuts
  5: { a: k([-1.55, 1.42, 0.34], [-0.4, 1.28, -1.4], 74, 0.6), b: k([-0.35, 1.2, -0.02], [0.55, 1.34, -1.4], 74, -1.4) },
  // 6 · the admirals arrive: a huge view of the frozen lake, a crane down with them as they walk to the block
  6: { a: k([3.2, 4.6, 8.5], [-2.0, 0.6, -2.0], 87.7, 0), b: k([1.35, 1.35, 3.05], [0.2, 1.1, -1.35], 80, 0.8) },
  // 7 · summer sun: the puddle macro, then the block with the sun through it
  7: { a: k([1.15, 0.42, 0.0], [0.2, 0.2, -1.1], 74, 0), b: k([2.65, 1.62, 2.75], [0.35, 0.9, -1.3], 92, 2.2) },
  // 8 · the mechanism, top-down cutaway: the whole sheet, then a macro of the crack tip with the fibre net
  8: { a: k([0.1, 3.3, 0.6], [0.1, 0.9, -0.9], 74, 0), b: k([0.45, 1.55, -0.05], [0.12, 0.92, -0.8], 100, 1.4) },
  // 9 · the coat: fisheye inside the fog bank, the lamp above
  9: { a: k([1.45, 1.3, 1.7], [0.1, 0.86, -0.9], 100, 2), b: k([0.55, 1.55, 0.55], [0.15, 1.05, -0.95], 92, -3) },
  // 10 · the bullet: insert of the impact, then the officers ducking
  10: { a: k([0.6, 1.15, 0.15], [0.15, 1.1, -1.33], 74, 0), b: k([1.75, 1.35, 1.7], [0.3, 1.05, -1.2], 96, -2.5) },
  // 11 · the plan: top-down over the blueprint, pull back to the sagging hull
  11: { a: k([0.1, 4.4, 0.5], [0.1, 0.9, -0.9], 100, 0), b: k([1.55, 1.15, 1.45], [0.3, 1.25, -0.9], 74, 1.8) },
  // 12 · ending + loop: the same subject, centre, size and camera speed as f0 (the loop)
  12: { a: k([1.7, 1.95, 3.6], [-0.3, 1.1, -1.6], 87.7, 1.2), b: k([-0.35, 1.35, 1.15], [0.15, 1.32, -1.3], 74, 0) },
};

const ease = (t: number) => t * t * (3 - 2 * t);
/** progress inside a shot: the move is DONE by 70 % of the shot, so the last 30 % is a slow drift on the final key.
 *  That removes the pre-cut spike (max speed right before a cut) and makes the cut land on a settled frame. */
const settle = (q: number) => ease(Math.min(1, Math.max(0, q) / 0.7));
/** the shot is a LOOP both ways: it starts on its first key and ends on its second one */
const lerp3 = (a: number[], b: number[], t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** the camera of shot s at local progress t (0..1): eased keys + a 3 % breathing drift so no frame is dead still */
export const shotCamLocal = (s: ShotId, t: number): CamKey => {
  const c = SHOT_CAMS[s], e = ease(Math.min(1, Math.max(0, t)));
  const br = 0.03 * Math.sin(t * Math.PI * 1.7 + s), br2 = 0.02 * Math.cos(t * Math.PI * 1.3 + s * 2);
  return { pos: lerp3(c.a.pos, c.b.pos, e), target: lerp3(c.a.target, c.b.target, e), fov: c.a.fov + (c.b.fov - c.a.fov) * e,
    roll: c.a.roll + (c.b.roll - c.a.roll) * e + br2 };
};
/** shot 5's two inside cuts get their own keys: the hammer macro, then the wide view down the thirty paces */
const S5_KEYS = { hammer: { a: k([0.95, 1.34, 0.22], [0.7, 1.3, -1.4], 74, 1.0), b: k([1.1, 1.31, 0.36], [0.72, 1.31, -1.4], 74, 0.2) },
  // the third camera stands well to the SIDE of the firing line (camera → block), never down the barrel
  // the wide view down the sixty paces: the camera sits behind the shooter's shoulder, well off the firing line
  paces: { a: k([5.6, 2.3, -2.9], [0.2, 0.85, -1.3], 88, -2.2), b: k([4.5, 2.0, -1.6], [0.2, 0.95, -1.35], 96, 2.0) } };
/** shot 6 has its own opening key, so the cut at its first frame is a real change of framing */
const S6 = { a: k([6.4, 7.6, 16.0], [-2.4, 0.0, -2.2], 74, 0), b: k([1.35, 1.4, 3.2], [0.25, 1.1, -1.3], 92, 1.2) };
export const shotCamLocalRaw = (s: ShotId, F: number, f0: number, f1: number, fc?: [number, number]): CamKey => {
  const [c0, c1] = fc ?? [null as unknown as number, null as unknown as number];
  if (s === 5 && c0 != null && c1 != null) {
    if (F < c0) return shotCamLocal(5, ease((F - f0) / Math.max(1, c0 - f0)));
    // (c1 = f1 means "no third segment": the second one carries the shot to its end)
    if (F < c1) { const q = (F - c0) / Math.max(1, c1 - c0), e = ease(q);
      return { pos: lerp3(S5_KEYS.hammer.a.pos, S5_KEYS.hammer.b.pos, e), target: lerp3(S5_KEYS.hammer.a.target, S5_KEYS.hammer.b.target, e), fov: 74, roll: 1 - 1.2 * e }; }
    // the SECOND segment runs to f1: dividing by (f1 - c1) when c1 === f1 blew the camera a million metres out once
    const q = (F - c1) / Math.max(1, f1 - c1), e = ease(Math.min(1, q));
    return { pos: lerp3(S5_KEYS.paces.a.pos, S5_KEYS.paces.b.pos, e), target: lerp3(S5_KEYS.paces.a.target, S5_KEYS.paces.b.target, e), fov: 87.7 - 3.7 * e, roll: -1 + 2.5 * e };
  }
  if (s === 6) { const q = (F - f0) / Math.max(1, f1 - f0), e = ease(q);
    return { pos: lerp3(S6.a.pos, S6.b.pos, e), target: lerp3(S6.a.target, S6.b.target, e), fov: S6.a.fov + (S6.b.fov - S6.a.fov) * e, roll: 0.8 * e }; }
  return shotCamLocal(s, (F - f0) / Math.max(1, f1 - f0));
};
/** is this frame's camera at chest height (0.6-0.75 × the character)? The mechanism and the scale shots are the exceptions. */
export const CAM_HEIGHT = { chest: [0.95, 1.3] as [number, number], exceptions: [2, 4, 8, 10, 11] };


/** the camera at frame F, local to the shot (no cut knowledge: cuts.ts supplies the frames) */
export const camLocal = (s: ShotId, F: number, f0: number, f1: number, fc?: [number, number]) => shotCamLocalRaw(s, F, f0, f1, fc);
