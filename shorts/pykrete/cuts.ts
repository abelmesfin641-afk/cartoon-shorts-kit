// Pykrete · THE CUT: the plan (layout.ts SHOTS, in words) turned into frames on the take's word clock.
// Separate module on purpose: words.ts needs only FPS from layout.ts, and this file reads words.ts — a cycle between
// layout.ts and words.ts would leave F undefined at load time (it did, and every anchor silently fell back).
import { SHOTS, FRAMES, PLACES, shotCamLocalRaw } from "./plan";
import { F, WORDS, FPS } from "./words";
const at = (w: string, nth = 1, fb = 0) => { const f = F(w, nth, -1); return f < 0 ? fb : f; };
// THE ANCHORS ARE WORD INDICES IN THE SCRIPT (0-based, counted by the checker below), never "the nth occurrence of X":
// "It" appears 9x and "But" 3x in this script, and picking the wrong one collapsed a shot to a negative length once.
// Each index is the first word of the sentence that opens the shot. checkAnchors() asserts the word at each index, so a
// wrong index fails loudly instead of sliding every beat after it.
const AT: Record<string, number> = { you: 14, but: 23, night: 52, morning: 65, tried: 83, admirals2: 96, it2: 110, why: 123, well: 127, and2: 163, bullet: 177, they: 187, so2: 205 };
const SHOT_FRAMES: [number, number][] = (() => {
  const g = (k: keyof typeof AT) => Math.round(WORDS[AT[k]].a * FPS);
  return [
    [0, g("you")], [g("you"), g("but")], [g("but"), g("night")], [g("night"), g("morning")],
    [g("morning"), g("tried")], [g("tried"), g("admirals2")], [g("admirals2"), g("it2")],
    [g("it2"), g("why")], [g("why"), g("and2")], [g("and2"), g("bullet")], [g("bullet"), g("they")],
    [g("they"), g("so2")], [g("so2"), FRAMES],
  ] as [number, number][];
})();
/** the word that must sit at each anchor index (checked, so a typo cannot pass) */
const EXPECT: Record<string, string> = { you: "You", but: "But", night: "night", morning: "morning", tried: "tried", admirals2: "admirals", it2: "It", why: "why", well: "Well", and2: "And", bullet: "bullet", they: "They", so2: "So" };
for (const k of Object.keys(AT)) { const w = WORDS[AT[k]].w.replace(/[^a-z]/gi, "").toLowerCase(); if (w !== EXPECT[k].toLowerCase()) throw new Error(`anchor ${k} points at "${WORDS[AT[k]].w}", expected "${EXPECT[k]}" (cuts.ts)`); }
export const SHOTS_REAL = SHOTS.map((s, i) => ({ ...s, f0: SHOT_FRAMES[i][0], f1: SHOT_FRAMES[i][1] }));
export const CUTS = SHOTS_REAL.slice(1).map((s) => s.f0);
// a cut that does not advance is a silent bug (two wrong anchors collapsed a shot to 0 frames once): fail loudly
SHOTS_REAL.forEach((s, i) => { if (s.f1 <= s.f0) throw new Error(`shot ${i} (${s.label}) has ${s.f1 - s.f0} frames: check its anchor words in cuts.ts`); });
export const shotAt = (Fr: number) => SHOTS_REAL.find((s) => Fr >= s.f0 && Fr < s.f1) ?? SHOTS_REAL[SHOTS_REAL.length - 1];
/** ONE inside cut in shot 5: the two tool macros run in one move, then a hard cut to the wide view down the thirty paces.
 *  (Two inside cuts would need two framings > 3 m apart inside the same small place; one is what the space allows, and the
 *  checker's CUTS line counts exactly this.) [from, to) is the SECOND segment. */
const _s5 = SHOTS_REAL[5];
export const FIXED_CUTS: Record<number, [number, number]> = {};
export const CUTS_ALL = [...CUTS].sort((a, b) => a - b);


/** the world-space camera at frame F: the shot's keys, from the plan, mounted at the place offset */
export const shotCam = (F: number): ReturnType<typeof shotCamLocalRaw> & { place: string } => {
  const s = shotAt(F), o = PLACES[s.place] as [number, number, number], c = shotCamLocalRaw(s.id, F, s.f0, s.f1, FIXED_CUTS[s.id]);
  return { ...c, pos: [c.pos[0] + o[0], c.pos[1] + o[1], c.pos[2] + o[2]], target: [c.target[0] + o[0], c.target[1] + o[1], c.target[2] + o[2]], place: s.place };
};
