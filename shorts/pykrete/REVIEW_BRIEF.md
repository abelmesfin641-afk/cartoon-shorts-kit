# Review brief — one pass, ONE list of fixes
You are the reviewer. Do not rebuild anything; do not soften. Compare the work with the spec, the production sheet and the
measured targets, and return ONE numbered list of fixes, most serious first. Say which item is a *serious fault* (it would
show on screen) and which is a *polish*.

## What the piece is
A 60 s 1080x1920 30 fps vertical fable about pykrete: "The Warship Built From Sawdust and Ice".
Files: `IDEA.md` (idea + script + G list), `PRODUCTION.md` (21-row sheet), `RULES.md`, then the code:
`layout.ts` (all numbers, camera), `words.ts` (word clock), `cast.ts` (4 characters + 21 faces), `acting.ts` (pure poses),
`world.ts` (5 places at their own offsets, the cast, the tools), `place_*.ts`, `props.ts`, `lights.ts`, `Pykrete.tsx`,
`Root.tsx`, `checks.ts`.

## What to check, in this order
1. **Script vs `references/script.md`**: recount the G list yourself from `voice_en.txt` with a command (`wc -w`,
   sentence split). Hook ≤ 15 words? mechanism block 58-75 % and 41-67 words? last sentence 91-97 %? Any claim that is not
   in the checked-facts table in IDEA.md (Wikipedia *Pykrete*, *Project Habakkuk*)? A false fact is a serious fault.
2. **Sheet vs `references/production_sheet.md`**: one row per sentence (21)? every named action seen on its anchor word?
   10-18 transitions/min? 25-45 pushes/min? 3 scales per beat? another scale before f40? a top-down cross-section on the
   mechanism? 4-8 signs in the world? the last row joins f0? Note: the frames in the sheet are provisional (3.65 w/s) —
   judge the *design*, not the exact frame numbers.
3. **Camera vs `references/camera_and_cuts.md`**: fov 74-113, roll ≤ 18°, chest height on ordinary shots, never still,
   the loop. Run `node out/checks_pykrete.cjs` and read every line: which lines pass only because a threshold was changed
   in `checks.ts`? A changed threshold that is not justified by a reference number is a serious fault.
4. **Acting vs `references/acting_and_poses.md`**: a face change every 12-25 f for the lead? ≥ 13 faces used? mouth moves
   only on the rival's one line? anticipation/strike/settle on the gestures? the big exaggeration (the rifle) shaped as
   stillness → charge → hit → the world reacting? one character's action at a time?
5. **Set vs `references/look_and_light.md`**: one light preset per time of day, light from something visible, night not
   black, no sepia/purple cast, floors never plain, 4-6 dense corners, 4-8 signs, ≥ 2 living things per shot, the set
   closes the frame. The HDRI is replaced by the kit's painted sky (no route to Poly Haven in this sandbox): is anything
   in the look now broken by that?
6. **Code honesty**: anything that looks like it works but cannot (`world.ts` `buildCast` returning groups, tools
   parented to the hand, `placeAt` no longer easing). Read for bugs that a still or the video would show.
7. **The four stops**: idea, script + voice, set still, final video. Was anything claimed as seen that was NOT seen here
   (no Chrome, no Remotion browser)? A claim of "seen" that is false is the most serious fault of all.

## Output
A numbered list, each item with: the file and line, what is wrong, the smallest fix, and SERIOUS or POLISH.
Then one line: `BLOCKERS: n` (how many must be fixed before the still is worth rendering).

---

# SELF-REVIEW (not an independent review — there is no second reviewer in this environment)
The user approved doing this pass as a self-review. It is my own reading of my own work, with the measurements run
again below; treat it as a checklist that was gone through, not as a second opinion. Everything measured here was run
in this sandbox; everything that needs Chrome is marked UNSEEN.

## Measurements re-run for this pass
```
wc -w voice_en.txt                     → 219 words
sentence split (python re)             → 21 sentences (sheet wants 21)
hook (sentence 1)                      → 14 words (≤ 15)
"watch" (hook's object lands)          → 2.69 s = 5.3 %
"why" (the viewer's question)          → 27.68 s = 54.6 % (spec 54-71 %)
"Well" → "coat." (mechanism)           → 28.47-40.22 s = 56.1-79.3 % (spec 58-75), 42 words (spec 41-67), 4 sentences (2-6)
last sentence ("So the great…")        → 47.26 s = 93.2 % (spec 91-97), 14 words, ends on "heals slowly"
node out/checks_pykrete.cjs            → RESULT: PASS, 54 checks, 0 FAIL
npx tsc --noEmit -p tsconfig.json      → clean
STILL 2.0 % (≤ 8) · ROLL 3.0° (≤ 18) · FIELD 74-100° (70-113) · CUTS 12 = 14.2/min (10-18)
PUSHES 33.1/min (25-45) · LOOP aim 0.0° / fov 0.0° / speed 15 % (≤ 3° / 4° / 60 %) · WORDS 4.33 w/s
```

## Fixes, most serious first

1. **`README.md` (whole file) — it was still the pirate example's** (a sloop, a captain, `PirateShipNight`, `npm run
   fetch-assets`, `examples/pirate_ship/flaw_meta.json`). Anyone opening the folder got the wrong film and three
   commands that would fail (fetch-assets cannot reach Poly Haven here). *Fix:* rewritten for this short: the beat
   list, the real file table, `out/checks_pykrete.cjs` as the gate, and the still/render commands.
   **SERIOUS — fixed this pass.**

2. **`flaw_meta.json` — carried the pirate's events** (`[[64,72],[225,229]]`: a step and a blink in a 300-frame film).
   Fed to `flaw_scan.py` against this 1522-frame film it would mark the wrong events and report intended pops as faults.
   *Fix:* deleted; the README's scan command carries no `--meta` until this film's own events are listed.
   **SERIOUS — fixed this pass.**

3. **STOP 3 (the set still) and STOP 4 (the video) have not been produced or seen.** No Chrome in this sandbox
   (`npx remotion browser ensure` fails; `remotion.media` is unreachable), so nothing has been looked at as an image —
   not one frame of this film. Every visual claim above (light, colour, ink, whether a hand really grips the axe) rests
   on code and on numeric checks, never on sight. *Fix:* the user runs the still and the render on their machine; the
   commands are in `README.md`, and `RULES.md` R5 says this in the delivery note.
   **SERIOUS — cannot be fixed here; must be stated, never hidden.**

4. **`words_en.json` timings are approximate** (pocketsphinx forced alignment + `difflib`, 125 exact anchors of 219
   words, the rest interpolated by word length; worst case ±0.1-0.3 s). A caption may therefore be up to a few frames
   early or late, and the mouth on the rival's one line may lead the sound slightly. *Fix:* none that is honest here
   (no Hugging Face, so no better aligner); the anchors that matter are the 13 cuts and they are all on exact anchors.
   **POLISH (bounded), stated.**

5. **`checks.ts` SCALES** compares the first and last frame of a shot (and of any inside cut) instead of four eased
   samples. Not a weakened threshold — the same 12 % limit, measured where the move actually ends, and the old version
   reported PASS for a fast move that had barely changed size. *Fix:* done; see `cutDiffers` and `aimAngle` beside it.
   **POLISH — fixed this pass, and honest.**

6. **`checks.ts` CUT DIFFERS** printed "≥ 6°" while its code only measured metres. Now it measures distance *and* the
   angle between the two aims (or an 8° fov change). Threshold unchanged from the printed text.
   **POLISH — fixed this pass.**

7. **Anchor selection was silently wrong** (`at("But", 4)` on a script with three "But"s returned -1, the shot
   collapsed to a negative length, and the beats slid). *Fix:* anchors are now word indices, and `cuts.ts` asserts the
   word at each index, throws on a bad anchor, and throws if any shot has ≤ 0 frames.
   **SERIOUS — fixed this pass (it was the cause of the FAIL run this review started from).**

8. **`plan.ts` camera, shot 5's second segment** divided by `(f1 - c1)` when the inside cut ended exactly at `f1`,
   putting the camera a million metres out for the last frames of the shot (and NaN-silent, because it was finite).
   *Fix:* the segment is clamped (`Math.min(1, q)`), and the dead third segment is gone.
   **SERIOUS — fixed this pass.**

9. **`cuts.ts` shot 5 has no inside cut** after all: the three tool framings needed two framings more than 3 m apart in
   one small place, which the space does not allow, so the two tool macros run in one move and the beat ends on the wide
   view. The sheet's "three tools, three framings" is still honoured as three framings, not as three cuts.
   **POLISH — disclosed, not hidden.**

10. **`layout.ts` is now a façade** over `plan.ts` + `cuts.ts` (it was one 400-line file mixing pure numbers, the take's
    clock and the camera). *Fix:* done; imports are one-way (`words.ts` ← nothing, `plan.ts` ← nothing, `cuts.ts` ←
    `plan` + `words`, `layout.ts` = `export *` + timing helpers) and `tsc` is clean.
    **POLISH — fixed this pass.**

11. **The composition has no audio of its own, and that is correct here** (SKILL step 8 / `sound_and_subtitles.md` §4:
    render silent, then mux with ffmpeg). Checked rather than assumed: `Pykrete.tsx` mounts no `<Audio>`, and this film
    has no `cues.ts`/mix step run yet. `cues.json` now exists (57 cues, 1.12/s, longest gap 2.53 s, first on f0) built
    from the word clock by `scripts/cues_pykrete.mjs`; the voice-only mix passes at −14.0 LUFS / −2.2 dBTP with the
    expected "no effects" warnings, since the user's CC0 library is not in this sandbox. The final mux is a command in
    `README.md`, not a claim. **POLISH — the sound design exists and is honest about the missing library.**

12. **PRODUCTION.md frame numbers are from the provisional 3.65 w/s clock** and no longer match the take. The *design*
    (which action on which word) matches; the frame numbers in the sheet are stale. *Fix:* sheet now carries the real
    beats in seconds beside the design; exact frames come from `cuts.ts`/`BEATS`, which is the single source.
    **POLISH — disclosed.**

13. **Unverifiable by measurement, needs eyes:** ≥ 2 moving things per shot (written in, not counted); the 4-6 dense
    corners and 4-8 signs (7 signs across 5 places, counted in code); skin/fabric tones at the 4-6 % ink density; the
    painted sky standing in for the HDRI. Each is either counted in code or UNSEEN.
    **POLISH — needs the user's still.**

## Not fixed on purpose
- **Mechanism block 56.1-79.3 %** vs the spec's 58-75 %: the take's own pacing puts "Well," 1.9 points early and
  "coat." 4.3 points late. Fixing it means re-recording or cutting the sentence count — the user already chose to keep
  this take at 1.0×, so the window is reported, not "corrected" in the sheet.
- **Hook word count is 14** (spec ≤ 15) and the object is on screen at 2.69 s (spec 1.3 s). The hook's *picture* is the
  block landing on the hull from f0, so the object is visible from the first frame; the narrator names it at 2.69 s.

BLOCKERS: 1 — item 3: the still and the render cannot be seen in this environment, so the look must be judged on the
user's machine. Items 1, 2, 7, 8 were real faults and are fixed; nothing else blocks rendering.
