// Pykrete · THE CAST: data only (styles and resting faces). The shape of the character is the kit's; the designs are invented.
// Rule (references/character_sheet.md): 2-4 big saturated shapes per character, readable by the hat or the hair and one or
// two garments; at most ONE mark on the face. No names, logos or symbols from any existing series.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#fff4e6";
const BASE = { stripeA: "#2f6f9e", stripeB: "#f4efe4", bandana: "#2f6f9e", dots: "#f2f8fb", skin: SKIN, skinShade: [0.84, 0.79, 0.93] as [number, number, number] };

export interface CastMember { id: string; style: Style3; face: Face }

/** THE SHIPWRIGHT (hero): an ice-blue work coat with a cream apron panel, a copper belt, dark hair, big square hands.
 *  Two saturated shapes (ice-blue coat, cream apron + copper belt) so he reads at a glance in a wide shot. */
export const SHIPWRIGHT: CastMember = {
  id: "shipwright",
  style: {
    ...BASE, width: 1.0, size: 1.05,
    clothes: [{ t: "plain", color: "#2f6f9e" },
      { t: "panel", s0: 0.34, s1: 0.97, a: 0.36, color: "#efe4cc" },          // the apron
      { t: "band", s0: 0.3, s1: 0.44, color: "#c9772e" },                      // copper belt
      { t: "buttons", ang: 0, s0: 0.52, s1: 0.92, n: 3, r: 0.028, color: "#c9772e" }],
    hat: null,
    hair: { color: "#3a2c26", theta: 0.72, tufts: 3, amp: 0.05 },
    mark: null as unknown as undefined,   // no mark on the hero's face
  },
  face: { eyes: "moon", lid: 0.4, mouth: "line", brows: { ang: 0.04, height: 0 }, eyesY: 0.02 },
};

/** THE SHIPWRIGHT'S RIVAL (the mocker): a tar-black coat with a copper buckle, grey hair, a grey moustache and a short
 *  unlit cigar (the kit has cigar geometry; a clay pipe would be a face prop the kit does not have). He wears a bandaged
 *  boot after the kick — the running gag. */
export const RIVAL: CastMember = {
  id: "rival",
  style: {
    ...BASE, width: 1.18, size: 0.98,
    clothes: [{ t: "plain", color: "#2b2f3a" },
      { t: "open", s0: 0.3, s1: 1.24, a0: 0.12, a1: 0.3, inner: "#f2ece0" },   // coat open over a pale shirt
      { t: "band", s0: 0.24, s1: 0.34, color: "#c9772e" },                     // the copper buckle
      { t: "buttons", ang: 0.5, s0: 0.5, s1: 0.9, n: 2, r: 0.03, color: "#c9772e" }],
    hat: null,
    hair: { color: "#b9bcc4", theta: 0.8, tufts: 2 },
    mark: { t: "mustache" },
  },
  face: { eyes: "moon", lid: 0.5, mouth: "smirk", brows: { ang: -0.1, height: 0 }, eyesY: 0.02, cigar: { t: 0, ang: -0.3, unlit: true, kind: "cigar" } },
};

/** THE ADMIRALS: two group-shot extras in navy coats with gold trim and tricorns. Same face for a whole shot; they
 *  react 2-3 frames apart and ONE of them never reacts (the joke). */
export const ADMIRAL_A: CastMember = {
  id: "admiralA",
  style: { ...BASE, width: 1.1, size: 1.02, clothes: [{ t: "plain", color: "#26356e" }, { t: "band", s0: 0.3, s1: 0.42, color: "#e8b63a" }],
    hat: { t: "tricorn", color: "#26356e", trim: "#e8b63a" }, hair: { color: "#e8e2d4", theta: 0.62 } },
  face: { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: 0, height: 0 } },
};
export const ADMIRAL_B: CastMember = {
  id: "admiralB",
  style: { ...BASE, width: 0.96, size: 0.97, clothes: [{ t: "plain", color: "#1f4d5c" }, { t: "band", s0: 0.3, s1: 0.42, color: "#f2b92e" }],
    hat: { t: "tricorn", color: "#1f4d5c", trim: "#f2b92e" }, hair: { color: "#d8d2c6", theta: 0.64 } },
  face: { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: 0, height: 0 }, mark: undefined } as Face,
};
export const CAST: CastMember[] = [SHIPWRIGHT, RIVAL, ADMIRAL_A, ADMIRAL_B];
export const castOf = (id: string) => CAST.find((c) => c.id === id)!;

/** THE FACES: at least 13, one name per beat. A face is a pure value; acting.ts swaps them inside a blink. */
export const FACES = {
  certain:   { eyes: "moon", lid: 0.4, mouth: "line", brows: { ang: 0.06, height: 0.02 } },
  armsFolded:{ eyes: "moon", lid: 0.55, mouth: "smirk", brows: { ang: -0.08, height: -0.01 } },
  gripRail:  { eyes: "moon", lid: 0.55, mouth: "line", brows: { ang: -0.14, height: 0 },
               // the hero reading the dark water: brows pulled down
             },
  eager:     { eyes: "O", lid: 0.3, mouth: "teeth", mouthOpen: 0.5, brows: { ang: 0.12, height: 0.04 } },
  laugh:     { eyes: "arc", lid: 0.2, mouth: "laugh", mouthOpen: 0.9, brows: { ang: 0.18, height: 0.05 } },
  laugh2:    { eyes: "arc", lid: 0.1, mouth: "laugh", mouthOpen: 0.6, brows: { ang: 0.2, height: 0.06 } },
  watching:  { eyes: "moon", lid: 0.5, mouth: "line", brows: { ang: 0.02, height: 0.01 } },
  focused:   { eyes: "moon", lid: 0.62, mouth: "line", brows: { ang: -0.16, height: -0.02 } },
  deadpan:   { eyes: "line", lid: 0.5, mouth: "line", brows: null },
  smug:      { eyes: "moon", lid: 0.6, mouth: "smirk", brows: { ang: -0.12, height: 0.02 }, mouthTilt: -0.1 },
  calm:      { eyes: "moon", lid: 0.45, mouth: "smile", brows: { ang: 0.04, height: 0 } },
  toe:       { eyes: "O", lid: 0.2, mouth: "wavy", brows: { ang: -0.3, height: -0.04 } },
  disbelief: { eyes: "O", lid: 0.15, mouth: "o", mouthOpen: 0.6, brows: { ang: 0.26, height: 0.06 } },
  curious:   { eyes: "moon", lid: 0.35, mouth: "smile", brows: { ang: 0.1, height: 0.03 } },
  sheepish:  { eyes: "moon", lid: 0.7, mouth: "wavy", brows: { ang: -0.06, height: -0.03 } },
  hot:       { eyes: "line", lid: 0.3, mouth: "teeth", mouthOpen: 0.2, brows: { ang: -0.2, height: 0 }, eyesY: 0.05 },
  grin:      { eyes: "arc", lid: 0.2, mouth: "laugh", mouthOpen: 0.5, brows: { ang: 0.14, height: 0.04 } },
  duck:      { eyes: "line", lid: 0.2, mouth: "o", mouthOpen: 0.7, brows: { ang: -0.24, height: 0.02 } },
  proud:     { eyes: "moon", lid: 0.3, mouth: "teeth", mouthOpen: 0.3, brows: { ang: 0.16, height: 0.05 } },
  sour:      { eyes: "moon", lid: 0.65, mouth: "wavy", brows: { ang: -0.22, height: -0.01 } },
  shrug:     { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: 0.14, height: 0.03 } },
} as Record<string, Face>;
