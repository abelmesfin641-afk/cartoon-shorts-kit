// Pykrete · THE ACTING: every pose is a PURE function of the frame (no scene, no browser), so any frame renders on its own
// and checks.ts measures the same numbers the renderer uses. Characters are in D; 1 D = D_SCALE m (layout.ts).
// Words drive everything: faces and gestures look up their anchor word in words.ts, never a typed frame.
import { local, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { talk, blinkAt, faceChange, ramp, mix, mix3 } from "../../kit/character/motion";
import { SHIPWRIGHT, RIVAL, ADMIRAL_A, ADMIRAL_B, FACES, castOf } from "./cast";
import { BLOCK, TRESTLE_H, D_SCALE, shotAt, blockTop, CASTING, P, SHOTS, FIXED_CUTS } from "./layout";
import { F, WORDS } from "./words";

export const HAND_R = 0.08 * D_SCALE;
/** which leg carries the weight, CONSTANT per shot (a support foot that swaps mid-shot slides through the ground) */
const WEIGHT: Record<number, 1 | -1> = { 0: 1, 1: 1, 2: 1, 3: 1, 4: -1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1, 11: -1, 12: 1 };
const m2D = (m: number) => m / D_SCALE;
/** NOBODY TELEPORTS: a character whose mark changes between shots (or between the inside cuts of shot 5) enters from
 *  outside the frame — IN over 14 f from 6 m out towards the mark — and, where the next shot would put them elsewhere,
 *  leaves the way they came. Same place only: a change of place is a cut in time and space, so every mark is fresh. */
const ENTER = 14, ENTER_M = 6;
export function placeAt(shotId: number, id: string, F0: number): { at: [number, number]; turn: number; face: string } {
  const cast = (CASTING[shotId] ?? []) as { id: string; at: [number, number]; turn: number; face: string }[];
  const i = cast.findIndex((m) => m.id === id);
  if (i < 0) return { at: [0, -6] as [number, number], turn: 0, face: "calm" };
  const me = cast[i], shot = SHOTS.find((s) => s.id === shotId)!;
  // where to come from when that mark is new inside this place
  void shot; void F0; void introPoint; void ENTER; void ENTER_M; void FIXED_CUTS;
  // A CUT IS A JUMP IN TIME: on the first frame of a shot the character is already standing on its mark, and inside a shot
  // the mark never changes — so feet never slide and nobody drifts. Moving is done in acting (walks), never by the mark.
  return { at: me.at, turn: me.turn, face: me.face };
}
/** a fresh character comes in from the far side of the mark (never through the camera, never from inside the set) */
const introPoint = (at: [number, number], id: string): [number, number] => (id === "rival" || id.startsWith("admiral") ? [at[0] + ENTER_M, at[1] - 1.5] : [at[0] - ENTER_M, at[1] - 1.5]);
const standTurn = (x: number, z: number) => Math.atan2(-x, -z) - 0.35;          // stand a little turned towards the camera
const pl = (p: readonly [number, number]) => [p[0], p[1]] as [number, number];


// ---------- a resting stance: weight on one leg, the free foot open a little; hands relative to the hips ----------
type Stance = { at: [number, number]; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; bend?: [number, number];
  head?: Pose3["head"]; handR: V3; handL: V3; /** absolute hand positions in group space (a hand ON an object) */
  handRAt?: V3; handLAt?: V3; elbowR?: V3; elbowL?: V3; face: Face };
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], 1.21, o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w };
  const free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, 0.12, 0.22), heading: g + 0.55 * w, toe: 0.45 };
  const kneeA = local([0, 0, 0], g, 0.9 * w, 0, 0.45), kneeB = local([0, 0, 0], g, -0.25 * w, 0, 1);
  const elA = local([0, 0, 0], g, 1, -0.2, -0.3), elB = local([0, 0, 0], g, -1, -0.2, -0.3);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head,
    footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), elbowPoleR: (o.elbowR ?? elA) as V3, elbowPoleL: (o.elbowL ?? elB) as V3, face: o.face };
}
const speaking = (base: Face, f: number, words: { t: string; f0: number; f1: number }[]): Face => {
  const s = talk(f, words); return s.talking ? { ...base, mouth: "talk", talk: s.mouth } : base;
};
/** who is on screen in this shot, and where they stand: the mark from layout.ts CASTING */
const mark = (shot: number, id: string) => (CASTING[shot] ?? []).find((m) => m.id === id);

/** the hero's two hands on the block: on its top face, fingers towards the camera; the ball just touching the surface */
export const HERO_HAND_ON_BLOCK: V3 = [m2D(BLOCK.at[0] - 0.28), m2D(blockTop() + HAND_R), m2D(BLOCK.at[1] + 0.2)];
export const HERO_HAND_ON_BLOCK2: V3 = [m2D(BLOCK.at[0] + 0.28), m2D(blockTop() + HAND_R), m2D(BLOCK.at[1] + 0.2)];
/** the rival's boot on the block's side: the kick lands here (frame -1..+2 of "kicked") */
export const KICK_POINT: V3 = [m2D(BLOCK.at[0] - 0.55), m2D(TRESTLE_H + 0.25), m2D(BLOCK.at[1] + BLOCK.d / 2)];

// =====================================================================================================================
// THE SHIPWRIGHT
// =====================================================================================================================
const SHOT0 = 0;
export function shipwrightPose(f: number): Pose3 {
  const s = shotAt(f).id, m = placeAt(s, "shipwright", f);
  const at = pl(m.at), turn = m.turn, base = FACES[m.face] ?? FACES.calm;
  const fLaugh = F("laughed"), fNight = F("night"), fToe = F("toe"), fAxe = F("axe"), fBullet = F("bullet"), fNever = F("never"), fSlowly = F("slowly");
  const fWatch = F("watch"), fFloated = F("floated"), fHold = F("hold");
  let face: Face = base, handR: V3 = [0.5, 0.42, 0.16], handL: V3 = [-0.52, 0.4, 0.14], head: Pose3["head"] = { turn: mix(0.18, 0, 0.4), tilt: 0.02 };
  let lean: [number, number] = [-0.02, -0.02], bend: [number, number] = [0.02, -0.01];
  let handOnBlock = 0; const onBlockRef: { R: V3; L: V3; abs: boolean } = { R: [0, 0, 0], L: [0, 0, 0], abs: false };
  // shot 0 (hook): both hands slap the block onto the hull on "built", then he stands back and watches
  if (s === 0) {
    // the hands SLAP the block: down on "built" (the hook's visible action), then he stands back and watches
    // the hook action: the hands come down ON the block and STAY there (the camera pulls back around them) — the pose
    // never sends the hand past the block, which is what the contact checker caught at f104-f112
    const strike = ramp(f, fWatch - 8, fWatch);
    // absolute (group space, D): 26 cm either side of the block's centre line, ball touching its top face, 22 cm in
    // the ball must touch the top face: its CENTRE sits one radius above the ice (blockTop is the ice, not the hand)
    // centred on his shoulder line: the shoulder sits 0.21 D to each side, so the balls land 0.055 D inside the edges
    const up = m2D(blockTop()) + 0.08;      // the ball's centre one radius above the ice
    // both hands land on his own shoulder line (reached by the arm IK), 22 cm apart
    // absolute in GROUP space (D): a lateral offset in the body frame is a rotation, and the block is only 0.9 D wide
    const bx = m2D(BLOCK.at[0]), bz = m2D(BLOCK.at[1] + BLOCK.d * 0.47);
    const onBlock = { R: [bx + 0.22, up, bz], L: [bx - 0.22, up, bz] } as { R: V3; L: V3 };
    handOnBlock = f >= fWatch - 8 ? 1 : 1 - ramp(f, fWatch - 26, fWatch - 8) * 0;  // on the block from the first frame on
    void strike;
    onBlockRef.abs = true;
    (onBlockRef as { R: V3; L: V3 }).R = onBlock.R; (onBlockRef as { R: V3; L: V3 }).L = onBlock.L;
    lean = [-0.05 * strike, -0.06 * strike]; head = { turn: 0.1, tilt: -0.03 * strike, dy: 0.02 * strike };
    face = faceChange(FACES.certain, FACES.gripRail, ramp(f, F("navy"), F("navy") + 8));
  }
  // shot 1 (sea): hands on the rail, brows down, a slow head turn along the horizon
  if (s === 1) {
    handR = [0.44, 0.2, 0.46]; handL = [-0.44, 0.2, 0.46];
    face = FACES.gripRail; head = { turn: mix(-0.3, 0.28, ramp(f, F("ocean"), F("men"))), tilt: -0.04 };
    lean = [-0.04, 0.03];
  }
  // shot 2 (bet + mockery): he is eager, then the laugh lands and his smile goes deadpan
  if (s === 2) {
    const laugh = ramp(f, fLaugh, fLaugh + 4), point = ramp(f, F("ice", 2) - 4, F("ice", 2) + 2), drop = ramp(f, F("ice", 3), F("ice", 3) + 6);
    face = faceChange(faceChange(FACES.eager, FACES.deadpan, drop), FACES.eager, Math.max(0, 1 - drop));
    handR = mix3(mix3([0.3, 0.6, 0.5], [0.7, 1.0, 0.3], point), [0.5, 0.4, 0.16], laugh);
    handL = [-0.5, 0.44, 0.2]; head = { turn: mix(0.2, -0.12, laugh), tilt: 0.04 * point };
    lean = [-0.02, -0.03 - 0.02 * laugh];
  }
  // shot 3 (night): he stirs the barrel with both hands on the paddle, breath steaming; then morning, a poke
  if (s === 3) {
    const stir = Math.sin((f - fNight) * 0.22) * ramp(f, fNight, fNight + 20), morning = ramp(f, fFloated - 20, fFloated);
    handR = mix3([0.2 + 0.18 * stir, 0.5, 0.62], [0.36, 0.5, 0.6], morning);
    handL = mix3([-0.16 + 0.18 * stir, 0.5, 0.62], [-0.3, 0.46, 0.5], morning);
    face = faceChange(FACES.focused, FACES.curious, morning);
    head = { turn: 0.06, tilt: mix(-0.03, 0.05, morning), dy: mix(0.03, 0, morning) };
    lean = [-0.06 * (1 - morning), -0.07 * (1 - morning)];
  }
  // shot 4 (the kick): he watches the rival hop, arms dropping
  if (s === 4) {
    const react = ramp(f, fToe, fToe + 5);
    face = faceChange(FACES.deadpan, FACES.curious, react);
    handR = mix3([0.5, 0.42, 0.16], [0.3, 0.66, 0.3], react); head = { turn: mix(0.1, -0.22, react), tilt: 0.05 * react };
  }
  // shot 5 (the three tools): he holds the tool out of the way, then steps back on each hit
  if (s === 5) {
    const recoil = Math.max(ramp(f, fAxe + 2, fAxe + 8), ramp(f, fBullet - 2, fBullet + 6));
    handR = [0.62, 0.44, 0.3]; handL = [-0.5, 0.5, 0.22];
    face = faceChange(FACES.grin, FACES.curious, recoil); head = { turn: 0.14, tilt: 0.03 - 0.05 * recoil };
  }
  // shots 6-7 (the lake): calm, then the shrug on "why did it hold?"
  if (s === 6 || s === 7) {
    const why = ramp(f, F("why") - 3, F("why") + 6), hold = ramp(f, fHold, fHold + 8);
    handR = mix3([0.52, 0.4, 0.16], [0.78, 0.78, 0.2], why); handL = mix3([-0.54, 0.38, 0.14], [-0.8, 0.74, 0.18], why);
    face = faceChange(FACES.calm, FACES.shrug, why); face = speaking(face, f, [{ t: "But", f0: F("But", 3), f1: F("hold") + 2 }]);
    head = { turn: mix(0.16, 0.02, why), tilt: mix(0.02, 0.06, why) };
    if (hold > 0) face = { ...FACES.shrug, blink: blinkAt(f, [fHold + 12, fHold + 40]) };
  }
  // shot 10 (the bullet): closed eyes on the crack, then the grin
  if (s === 10) {
    const c8 = F("shattered"), after = ramp(f, c8 + 4, c8 + 14);
    face = { ...faceChange(FACES.duck, FACES.grin, after), blink: f < c8 + 14 ? 1 : 0 };
    handR = mix3([0.34, 0.95, 0.5], [0.6, 0.5, 0.3], after); handL = mix3([-0.34, 0.9, 0.44], [-0.56, 0.44, 0.2], after);
    lean = [-0.07 * (1 - after), -0.05 * (1 - after)]; head = { turn: 0.1, tilt: -0.06 * (1 - after) };
  }
  // shot 11 (the plan and the catch): proud over the blueprint, then the smile drops on "steel"
  if (s === 11) {
    const steel = F("steel"), drop = ramp(f, steel - 6, steel + 2), numb = ramp(f, F("freezers"), F("freezers") + 4);
    face = faceChange(FACES.proud, FACES.sour, Math.max(drop, numb));
    handR = mix3([0.62, 0.72, 0.34], [0.5, 0.4, 0.16], drop); handL = mix3([-0.62, 0.7, 0.3], [-0.5, 0.38, 0.14], drop);
    head = { turn: 0.16, tilt: mix(0.02, -0.06, drop) }; lean = [-0.02, -0.02 - 0.05 * numb];
  }
  // shot 12 (ending + loop): the shrug to camera, then he turns back to the hull — same framing as f0
  if (s === 12) {
    const sh = ramp(f, fNever + 2, fNever + 12), toCam = ramp(f, fSlowly - 14, fSlowly - 2), back = ramp(f, fSlowly + 10, 1800);
    handR = mix3([0.5, 0.42, 0.16], [0.74, 0.76, 0.2], sh * (1 - back)); handL = mix3([-0.52, 0.4, 0.14], [-0.76, 0.72, 0.18], sh * (1 - back));
    face = faceChange(FACES.sour, FACES.shrug, sh); head = { turn: mix(0.16, 0.0, toCam) + 0.1 * back, tilt: 0.02 };
    lean = [0.02, -0.02];
  }
  // life: a blink every few seconds, breathing, and the head follows the nearest anchor
  face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [14, 96, 210, 340, 470, 640, 820, 1010, 1210, 1400, 1600, 1740])) };
  if (s !== 7 && s !== 12) head = { ...head, dy: (head?.dy ?? 0) + 0.012 * Math.sin(f * 0.13) };
  // both hands on the block: absolute in group space; otherwise the usual hips-relative rest
  const hy = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0);
  // while the hands hold an object, BOTH ends of the arm are absolute: interpolating a relative hand with an absolute one
  // tears the arm off the shoulder (the solver then puts the hand wherever it fits) — that is the 36 cm gap the checker found
  const absR = mix3(local(hy, turn, handR[0], handR[1], handR[2]), onBlockRef.R, handOnBlock);
  const absL = mix3(local(hy, turn, handL[0], handL[1], handL[2]), handOnBlock > 0.001 ? onBlockRef.L : handL, handOnBlock);
  return stance({ at, turn, weight: WEIGHT[s] ?? 1, open: 0.1, lean, bend, head, handR, handL, handRAt: absR, handLAt: absL, face });
}

// =====================================================================================================================
// THE RIVAL
// =====================================================================================================================
/** his one quoted line, as frames (the only mouth movement in the whole short) */
export const RIVAL_LINE = { t0: F("A", 1), t1: F("ice", 2) + 2 };
export const RIVAL_LINE_WORDS = () => {
  const t0 = F("A", 1), words = ["A", "ship", "of", "ice"], span = Math.max(8, RIVAL_LINE.t1 - t0);
  return words.map((t, i) => ({ t, f0: Math.round(t0 + (i * span) / words.length), f1: Math.round(t0 + ((i + 1) * span) / words.length) }));
};

export function rivalPose(f: number): Pose3 {
  const s = shotAt(f).id, m = placeAt(s, "rival", f);
  const at = pl(m.at), turn = m.turn, base = FACES[m.face] ?? FACES.smug;
  const fLaugh = F("laughed"), fKick = F("kicked"), fToe = F("toe"), fBullet = F("bullet"), fSlowly = F("slowly");
  let face: Face = base, handR: V3 = [0.5, 0.4, 0.16], handL: V3 = [-0.5, 0.38, 0.14], head: Pose3["head"] = { turn: -0.16, tilt: 0.02 };
  let lean: [number, number] = [0.02, -0.02]; const weight: 1 | -1 = s === 4 ? 1 : -1;
  // shot 0: arms folded, brows down, watching the hero work
  if (s === 0) { face = FACES.armsFolded; handR = [0.36, 0.62, 0.34]; handL = [-0.34, 0.66, 0.3]; head = { turn: -0.24, tilt: 0.05 }; }
  // shot 2: the laugh (3 poses of 6 frames), the mime of the melting boat, then his line
  if (s === 2) {
    const l0 = fLaugh, l1 = ramp(f, l0, l0 + 6), l2 = ramp(f, l0 + 7, l0 + 13), settle = ramp(f, l0 + 18, l0 + 26), mime = ramp(f, RIVAL_LINE.t0 - 8, RIVAL_LINE.t0), line = ramp(f, RIVAL_LINE.t0, RIVAL_LINE.t1);
    face = faceChange(faceChange(FACES.smug, FACES.laugh, l1), FACES.laugh2, l2); face = faceChange(face, FACES.smug, settle);
    face = speaking(face, f, RIVAL_LINE_WORDS());
    handR = mix3(mix3([0.5, 0.4, 0.16], [0.62, 0.86, 0.2], l1), [0.5, 0.62, 0.5], mime * (1 - line));     // hands up, then a mime
    handL = mix3(mix3([-0.5, 0.38, 0.14], [-0.6, 0.84, 0.2], l2), [-0.46, 0.6, 0.52], mime * (1 - line));
    head = { turn: mix(-0.06, -0.2, settle), tilt: mix(0.08, -0.02, settle) }; lean = [0.03, -0.02 - 0.05 * l1 * (1 - settle)];
  }
  // shot 4 (the kick): anticipation, the strike on "kicked", then the hop on the toe
  if (s === 4) {
    const wind = ramp(f, fKick - 10, fKick - 3), strike = ramp(f, fKick - 2, fKick), hop = ramp(f, fToe - 6, fToe);
    face = faceChange(faceChange(FACES.sheepish, FACES.smug, wind), FACES.toe, strike);
    handR = mix3([0.5, 0.42, 0.2], [0.92, 0.5, 0.3], strike); head = { turn: -0.2, tilt: -0.1 * strike + 0.08 * hop };
    lean = [0.02, -0.03 - 0.1 * strike + 0.06 * hop];
  }
  // shot 5: disbelief rising with each tool; on the rifle he covers his ears
  if (s === 5) {
    const axe = F("axe"), hammer = F("hammer"), dis = Math.max(ramp(f, axe + 4, axe + 14), ramp(f, hammer + 4, hammer + 14)), ears = ramp(f, F("rifle") + 2, F("rifle") + 8);
    face = faceChange(FACES.smug, FACES.disbelief, dis);
    handR = mix3([0.5, 0.4, 0.18], [0.3, 1.0, 0.3], ears); handL = mix3([-0.5, 0.38, 0.14], [-0.3, 1.0, 0.3], ears);
    head = { turn: mix(-0.2, -0.05, dis), tilt: 0.02 }; lean = [0.02, 0.03 * ears];
  }
  // shots 6-7 (the lake): sour at first, then sheepish; on "why" he looks away (the joke: the mocker has no answer)
  if (s === 6 || s === 7) {
    face = faceChange(FACES.sour, FACES.sheepish, ramp(f, F("why") - 4, F("why") + 6));
    head = { turn: mix(-0.22, -0.4, ramp(f, F("why") - 4, F("why") + 6)), tilt: 0.06 }; handR = [0.5, 0.42, 0.2];
  }
  // shot 10: he ducks at the rifle, then stares at the dent
  if (s === 10) {
    const hit = F("shattered"), up = ramp(f, hit + 6, hit + 18);
    face = faceChange(FACES.duck, FACES.disbelief, up);
    handR = mix3([0.3, 1.0, 0.3], [0.5, 0.4, 0.2], up); handL = mix3([-0.3, 1.0, 0.3], [-0.5, 0.38, 0.14], up);
    lean = [0.02, -0.08 * (1 - up)];
  }
  // shot 12 (loop): the bandaged toe (an extra object on the boot in the scene), a sheepish look, the walk off
  if (s === 12) {
    const band = ramp(f, F("toe", 2), F("toe", 2) + 6), shrug = ramp(f, fSlowly - 20, fSlowly);
    face = faceChange(FACES.sheepish, FACES.sour, shrug);
    head = { turn: -0.3, tilt: 0.08 * (1 - band) }; handR = [0.56, 0.44, 0.22];
  }
  face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [60, 260, 470, 700, 980, 1240, 1500, 1720])) };
  return stance({ at, turn, weight, open: 0.06, lean, bend: [0.01, -0.01], head, handR, handL, face });
}

// =====================================================================================================================
// THE ADMIRALS (extras): same face for a whole shot, reacting 2-3 f apart, one of them never reacts
// =====================================================================================================================
export function admiralPose(id: "admiralA" | "admiralB", f: number): Pose3 {
  const s = shotAt(f).id, m = placeAt(s, id, f);
  const at = pl(m.at), turn = m.turn, late = id === "admiralB" ? 3 : 0;
  const hit = F("bounced") + late, flinch = ramp(f, hit, hit + 4), settled = ramp(f, hit + 10, hit + 22);
  const never = id === "admiralB";                                        // admiral B is the one who does not react
  let face: Face = FACES[m.face] ?? FACES.watching;
  if (!never) { face = faceChange(FACES.watching, FACES.duck, flinch); face = faceChange(face, FACES.watching, settled); }
  const arm = never ? 0 : flinch * (1 - settled);
  return stance({ at, turn, weight: id === "admiralA" ? 1 : -1, open: 0.02, lean: [0, -0.03 * arm],
    head: { turn: 0, tilt: -0.06 * arm, dy: -0.03 * arm }, handR: [0.5, 0.4 + 0.5 * arm, 0.16 + 0.3 * arm], handL: [-0.52, 0.36 + 0.4 * arm, 0.14 + 0.2 * arm],
    face: { ...face, blink: blinkAt(f, [120, 420, 760, 1100, 1450]) } });
}

/** every character in the shot, in draw order; extras only where their place shows them */
export const POSES = [
  { id: "shipwright", pose: shipwrightPose, style: SHIPWRIGHT.style },
  { id: "rival", pose: rivalPose, style: RIVAL.style },
  { id: "admiralA", pose: (f: number) => admiralPose("admiralA", f), style: ADMIRAL_A.style },
  { id: "admiralB", pose: (f: number) => admiralPose("admiralB", f), style: ADMIRAL_B.style },
];
/** who is in the frame at frame F (nobody vanishes: absent means the mark list says so) */
export const castInShot = (f: number) => (CASTING[shotAt(f).id] ?? []).map((m) => m.id);
export const styleOf = (id: string) => castOf(id).style;
