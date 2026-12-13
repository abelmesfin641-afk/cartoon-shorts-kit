// Pykrete · LAYOUT: the one place the scene and the checkers import from. It is plan.ts (pure data, the beat plan in words
// and the camera keys) + cuts.ts (the same plan in frames, on the take's word clock) + a few timing helpers.
export * from "./plan";
export * from "./cuts";
import { SHOTS_REAL } from "./cuts";
import { FPS } from "./plan";
// ---------- TIMING ----------
/** frames per character line / beat, provisional until words_en.json exists */
export const BEATS = { rivalLine: [386, 419] as [number, number] };
/** the plan checker wants the loop: the last frame must flow into the first (same subject, size, speed) */
export const LOOP = true;

/** reanchor: replace the provisional frame spans with real word times (called once words_en.json is prepared). */
/** used by the checkers to print the beats: the cut in seconds, beat by beat */
export const BEAT_TABLE = () => SHOTS_REAL.map((s, i) => ({ n: i + 1, label: s.label, place: s.place, from: +(s.f0 / FPS).toFixed(2), to: +(s.f1 / FPS).toFixed(2), s: +((s.f1 - s.f0) / FPS).toFixed(2) }));
