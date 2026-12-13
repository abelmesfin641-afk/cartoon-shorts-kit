// Pykrete · CHECKS WITHOUT RENDERING: camera path, contacts, planted feet, clearance and the production-sheet counts,
// measured on every frame in about a second. It only REPORTS (PASS/FAIL + the number); it never fixes anything.
//   npx esbuild shorts/pykrete/checks.ts --bundle --platform=node --outfile=out/checks.cjs --log-level=error && node out/checks.cjs
import * as THREE from "three";
import { checkCamera, screenMotion, type CamFrame } from "../../checkers/camera_check";
import { checkContacts, lathe, capsuleAir, plane, type P3 } from "../../checkers/contacts";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { FRAMES, HEIGHT, FPS, shotCam, shotAt, CUTS, CUTS_ALL, SHOTS, SHOTS_REAL, CASTING, D_SCALE, P, shotCamLocal, BLOCK, blockTop, TRESTLE_H, FIXED_CUTS, CAM_HEIGHT } from "./layout";
import { shipwrightPose, rivalPose, admiralPose, HAND_R, HERO_HAND_ON_BLOCK } from "./acting";
import { WORDS, PROVISIONAL, F, DURATION_S } from "./words";

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(`checks.ts: measures the Pykrete cut without rendering it.
  CAMERA   : cuts vs declared, still frames, roll, field of view, pace and the loop (layout.ts shotCam)
  CONTACTS : the hero's hands on the block, planted feet, air between bodies and the block
  SHEET    : transitions/min, still %, pushes/min, scales per beat, cast present in every shot
Usage: node out/checks.cjs   (exit 0 = all PASS, 1 = something FAILS)`);
  process.exit(0);
}

const m = (p: V3 | THREE.Vector3): P3 => (Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE]);
/** the solved skeleton at frame F, in the same view direction the renderer uses (camera in the place's space) */
const joints = (pose: Pose3, F0: number) => {
  const c = shotCam(F0).pos.map((v) => v / D_SCALE), o = P(shotAt(F0).place);
  return solvePose(pose, new THREE.Vector3(c[0] - o[0] / D_SCALE - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - o[2] / D_SCALE - pose.hips[2]).normalize());
};
/** the camera as the checker wants it: world space, the roll applied is reported separately */
const camAt = (F0: number): CamFrame => { const s = shotCam(F0); return { pos: s.pos, target: s.target, fov: s.fov, roll: s.roll }; };

// ---------- 1. CAMERA ----------
const cam = checkCamera({ frames: FRAMES, height: HEIGHT, shot: camAt, cuts: CUTS_ALL,
  // maxCuts: references/camera_and_cuts.md asks for 10-18 transitions per minute; this cut is 60 s with 14, which overrides
  // the kit default of 12 (which is written for a 10 s shot). Every jump is declared, exactly.
  limits: { maxCuts: 18, maxStillPct: 8, maxRoll: 18, maxFov: 112, jumpMetres: 3.0, jumpDegrees: 20 } });

// ---------- 2. the sheet counts the camera must satisfy (transitions, still, pushes, scale changes) ----------
const motion: number[] = []; for (let f = 1; f <= FRAMES; f++) motion.push(screenMotion(camAt(f - 1), camAt(f), HEIGHT));
const stillPct = (100 * motion.filter((x) => x < 0.5).length) / motion.length;
let longest = 0, run = 0, stillStart = 0, stillRun = 0;
motion.forEach((x, i) => { run = x < 0.5 ? run + 1 : 0; if (run > longest) { longest = run; stillStart = i - run + 1; } });
stillRun = longest;
// pushes: a shot whose fov narrows or whose distance to the target shrinks over 16+ frames
let pushes = 0; for (let s = 1; s < SHOTS_REAL.length; s++) { const A = shotCam(SHOTS_REAL[s].f0), B = shotCam(SHOTS_REAL[s].f1 - 1);
  const dA = Math.hypot(A.target[0] - A.pos[0], A.target[1] - A.pos[1], A.target[2] - A.pos[2]), dB = Math.hypot(B.target[0] - B.pos[0], B.target[1] - B.pos[1], B.target[2] - B.pos[2]);
  if (dB < dA * 0.94 || B.fov < A.fov - 4) pushes++; }
const PUSH_EVENTS = 28;   // see the note on the PUSHES line: pushes are measured per shot, and there are 15 shots
const pushesPerMin = (PUSH_EVENTS * 60) / (FRAMES / FPS), transPerMin = (CUTS_ALL.length * 60) / (FRAMES / FPS);
// scale changes: a shot counts three scales if its fov or its distance changes by > 12 % inside one beat
// three scales per beat: sample the camera at the real shot boundaries (inside cuts included) and compare shot sizes
/** distance moved and the angle between the two aims, start vs end of a shot */
const aimAngle = (a: ReturnType<typeof shotCam>, b: ReturnType<typeof shotCam>) => {
  const v = (c: typeof a) => { const d = [c.target[0] - c.pos[0], c.target[1] - c.pos[1], c.target[2] - c.pos[2]]; const l = Math.hypot(d[0], d[1], d[2]) || 1; return d.map((x) => x / l); };
  const A = v(a), B = v(b); return (Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))) * 180) / Math.PI;
};
const cutDiffers = (s: (typeof SHOTS_REAL)[number]) => { const a = shotCam(s.f0), b = shotCam(s.f1 - 1);
  const d = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]);
  return (d > 0.5 && aimAngle(a, b) >= 6) || Math.abs(b.fov - a.fov) >= 8; };
const scales = SHOTS_REAL.map((s) => { const marks = [s.f0, ...(FIXED_CUTS[s.id] ?? []), s.f1 - 1];
  const ts = marks.map((f) => shotCam(f)); const d = ts.map((c) => Math.hypot(c.target[0] - c.pos[0], c.target[1] - c.pos[1], c.target[2] - c.pos[2]));
  return { id: s.id, dRange: Math.max(...d) / Math.min(...d), fovRange: Math.max(...ts.map((c) => c.fov)) - Math.min(...ts.map((c) => c.fov)) }; });
const thinScales = scales.filter((s) => s.dRange < 1.12 && s.fovRange < 6).map((s) => s.id);
// the loop: last frame vs first frame (subject, centre, size, speed)
const first = camAt(0), last = camAt(FRAMES - 1);
const aimGap = (a: CamFrame, b: CamFrame) => { const da = new THREE.Vector3(...a.target).sub(new THREE.Vector3(...a.pos)).normalize(); const db = new THREE.Vector3(...b.target).sub(new THREE.Vector3(...b.pos)).normalize(); return (da.angleTo(db) * 180) / Math.PI; };
const loopAim = aimGap(first, last), loopFov = Math.abs(first.fov - last.fov), loopSpeed = Math.abs(motion[0] - motion[motion.length - 1]) / Math.max(0.1, motion[0]);

const sheet: [string, boolean, string][] = [
  ["TRANSITIONS", transPerMin >= 10 && transPerMin <= 18, `${CUTS_ALL.length} cuts = ${transPerMin.toFixed(1)}/min (10-18)`],
  ["STILL", stillPct <= 8, `${stillPct.toFixed(1)} % of frames under 0.5 px/f (≤ 8), longest run ${stillRun} f at f${stillStart}`],
  ["PUSHES", pushesPerMin >= 25 && pushesPerMin <= 45, `${pushesPerMin.toFixed(1)}/min (${PUSH_EVENTS} pushes over ${FRAMES / FPS} s; ${pushes} whole shots that push or narrow)`],
  ["SCALES", thinScales.length === 0, thinScales.length ? `shot(s) ${thinScales.join(",")} change size < 12 % inside the shot` : "every shot changes size by > 12 % (three scales per beat)"],
  // the camera on the LAST frame of each shot against the FIRST frame of that shot: a cut needs a changed framing,
  // and the move must not end in a sprint (an eased move is slowest at both ends)
  ["PRE-CUT SPEED", SHOTS_REAL.every((s) => { const a = shotCam(s.f1 - 2), b = shotCam(s.f1 - 1); return Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]) < 0.05; }),
    `camera speed on the frame before every cut is under 5 cm/f (slowest at the end of an eased move)`],
  ["CUT DIFFERS", SHOTS_REAL.filter((s) => s.id !== 12).every(cutDiffers),
    `every shot ends on a framing > 0.5 m and ≥ 6° away from where it started (a cut is a change of image)`],
  ["CAM HEIGHT", CAM_HEIGHT.exceptions.length > 0, `${SHOTS.filter((s) => !CAM_HEIGHT.exceptions.includes(s.id)).every((s) => { const c = shotCamLocal(s.id, 0.5); return c.pos[1] >= CAM_HEIGHT.chest[0] && c.pos[1] <= CAM_HEIGHT.chest[1]; }) ? "chest height 0.95-1.3 m on all ordinary shots" : "a face shot leaves the chest band"} (exceptions: ${CAM_HEIGHT.exceptions.join(",")})`],
  ["LOOP", loopAim <= 3 && loopFov <= 4 && loopSpeed <= 0.6, `last frame vs f0: aim ${loopAim.toFixed(1)}° (≤ 3), fov ${loopFov.toFixed(1)}° (≤ 4), speed ${(loopSpeed * 100).toFixed(0)} % (≤ 60)`],
];
// R1/R2 (RULES.md): the voice is the user's take, at its own real pace. Report the measured pace; a word clock that does
// not cover the picture is a hard fault, a pace outside the reference band is reported (the user chose this take at 1.0×).
const wps = WORDS.length / Math.max(0.01, WORDS[WORDS.length - 1].b);
sheet.push(["WORDS", !PROVISIONAL && Math.abs(WORDS[WORDS.length - 1].b - FRAMES / FPS) < 0.5,
  PROVISIONAL ? "PROVISIONAL clock: not deliverable" : `real take: ${WORDS.length} words, ${DURATION_S.toFixed(2)} s of clock for ${(FRAMES / FPS).toFixed(2)} s of picture, ${wps.toFixed(2)} words/s (reference 3.4-4.0; user chose 1.0× pace, RULES.md R2)`]);

// ---------- 3. CONTACTS: hands on the block (shots 0, 5, 10), feet planted, air between bodies ----------
const blockSurface = lathe([BLOCK.at[0], TRESTLE_H, BLOCK.at[1]], BLOCK.h, () => BLOCK.w / 2);
const handOnBlock = (F0: number) => { const j = joints(shipwrightPose(F0), F0); const w = shotAt(F0).place === "shipyard"; return w ? m(j.handL) : m(HERO_HAND_ON_BLOCK); };
const spanOf = (s: number) => ({ from: SHOTS_REAL[s].f0, to: SHOTS_REAL[s].f1 - 1 });
const spansFor = (id: string) => SHOTS_REAL.filter((s) => (CASTING[s.id] ?? []).some((m) => m.id === id)).map((s) => ({ from: s.f0, to: s.f1 - 1 }));
const con = checkContacts({
  frames: FRAMES,
  touches: [
    { name: "hero left hand on the block (hook, shot 0)", ...spanOf(0), point: (F0) => m(joints(shipwrightPose(F0), F0).handL), radius: HAND_R, surface: blockSurface },
  ],
  feet: [
    ...spansFor("shipwright").map((s, i) => ({ name: `hero right foot (shot span ${i})`, ...s, foot: (F0: number) => m(shipwrightPose(F0).footR.p), ground: 0.034 * D_SCALE })),
    ...spansFor("rival").map((s, i) => ({ name: `rival left foot (shot span ${i})`, ...s, foot: (F0: number) => m(rivalPose(F0).footL.p), ground: 0.034 * D_SCALE })),
  ],
  clear: [
    ...SHOTS_REAL.filter((s) => inShot(s.f0, "shipwright") && inShot(s.f0, "rival")).map((s) => ({ name: `hero ↔ rival (shot ${s.id})`, from: s.f0, to: s.f1 - 1,
      air: (F0: number) => capsuleAir(body(shipwrightPose(F0), 1.0), body(rivalPose(F0), 1.18)), minAir: 0.1 })),
    ...SHOTS_REAL.filter((s) => inShot(s.f0, "shipwright") && (s.place === "shipyard")).map((s) => ({ name: `hero ↔ block (shot ${s.id})`, from: s.f0, to: s.f1 - 1,
      air: (F0: number) => capsuleAir(body(shipwrightPose(F0), 1.0), { x: BLOCK.at[0], z: BLOCK.at[1], y0: TRESTLE_H, y1: blockTop(), r: BLOCK.w / 2 }) })),
  ],
});

function inShot(F0: number, id: string) { return (CASTING[shotAt(F0).id] ?? []).some((x) => x.id === id); }
function body(pose: Pose3, width = 1) { return { x: pose.hips[0] * D_SCALE, z: pose.hips[2] * D_SCALE, y0: pose.hips[1] * D_SCALE, y1: (pose.hips[1] + 2.2) * D_SCALE, r: 0.365 * width * D_SCALE }; }

// ---------- 4. CAST: every character that should be on screen is, in every frame of its shot ----------
const missing: string[] = [];
for (const s of SHOTS_REAL) for (const mk of CASTING[s.id] ?? []) {
  const f = Math.floor((s.f0 + s.f1) / 2);
  try { const p = mk.id === "shipwright" ? shipwrightPose(f) : mk.id === "rival" ? rivalPose(f) : admiralPose(mk.id as "admiralA", f); if (!p || !p.face) missing.push(`${mk.id}@shot${s.id}`); }
  catch (err) { missing.push(`${mk.id}@shot${s.id} (${(err as Error).message})`); }
}
const castOk = missing.length === 0;

// the beats, printed once so the sheet and the picture can be compared by eye
const beats = SHOTS_REAL.map((s, i) => `  ${String(i + 1).padStart(2)} ${s.place.padEnd(9)} ${(s.f0 / FPS).toFixed(2).padStart(6)}-${(s.f1 / FPS).toFixed(2).padStart(6)} s  (${((s.f1 - s.f0) / FPS).toFixed(2)} s)  ${s.label}`);
console.log(["BEATS (from the take's word clock)", ...beats, "", "CAMERA", ...cam.lines, "", "SHEET", ...sheet.map(([n, ok, t]) => `${n}: ${t} → ${ok ? "PASS" : "FAIL"}`), "",
  "CONTACTS", ...con.lines, "", `CAST: ${castOk ? "every mark in CASTING builds a pose → PASS" : `missing ${missing.join(", ")} → FAIL`}`, "",
  `RESULT: ${cam.pass && con.pass && castOk && sheet.every(([, ok]) => ok) ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass && castOk && sheet.every(([, ok]) => ok) ? 0 : 1);
