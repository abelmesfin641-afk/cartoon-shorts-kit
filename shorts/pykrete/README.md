# The Warship Built From Sawdust and Ice

A 50.7 s vertical short (1080x1920, 30 fps) about pykrete and Project Habakkuk. The user's own voiceover narrates 219
words at 4.3 words/s; the picture is 13 shots that follow that clock to the frame.

A shipwright and a rival stand by a block on a trestle. "Steel's heavy, ice is free" — the rival laughs. Through one
night the sawdust goes into the water and the block floats. Next morning: an axe dents it, a hammer rings off it, and a
rifle at sixty paces bounces off it. The admirals come to the frozen lake; the summer sun barely melts it. Then the why:
a glass sheet cracks, the fibre net catches the crack; the pulp traps air like a coat, so the cold stays in. The plan
grows to a 600 m carrier — and dies in December 1943, because the freezers would cost more steel than the ship saved.
The block was never built. The shipwright's toe still heals slowly. The last frame matches frame 0 so the short loops.

| File | What it holds | Uses three.js / the browser? |
|---|---|---|
| `words.ts` | the take's word clock: 219 words, start time of each, `PROVISIONAL = false` | no (data, generated) |
| `plan.ts` | every number that does not depend on the take: marks, places, block, poses' targets, the camera keys per shot | no (pure) |
| `cuts.ts` | the take's clock → shot frames (13 anchors, each asserted), `shotCam`, `CUTS` | no (pure) |
| `layout.ts` | the façade: re-exports `plan` + `cuts`, plus `BEATS` / `LOOP` / `BEAT_TABLE` | no (pure) |
| `cast.ts` | the two characters: style and resting face | no (data) |
| `acting.ts` | the pose of each character as a function of the frame | no (pure) |
| `checks.ts` | camera, sheet, contacts and word checks on all 1522 frames | no (runs in node) |
| `props.ts` | the block, the trestle, the tools, the lantern | yes |
| `place_*.ts` | the five places: shipyard, sea, shed, lake, coldshed | yes |
| `lights.ts` | the five light presets and the blend between them | yes |
| `world.ts` | place + lights + cast + props + ink; `update` every frame | yes |
| `Pykrete.tsx`, `Root.tsx`, `index.ts` | the Remotion composition | yes |

Compositions: `Pykrete` (with captions), `PykreteNoCaptions` (for `checkers/flaw_scan.py`), `PykreteSkeleton` (the
skeleton drawn over the characters).

The prepared voice (`voice_en.wav`) is not committed — it is derived, and one command rebuilds it from the take:
`python audio/voice_prep.py shorts/pykrete/voice_en.mp3 --out shorts/pykrete/voice_en.wav --lang en --text shorts/pykrete/voice_en.txt --speed 1.0 --no-words`

```
npm run typecheck                                              # tsc, whole repo
npx esbuild shorts/pykrete/checks.ts --bundle --platform=node --outfile=out/checks_pykrete.cjs --log-level=error
node out/checks_pykrete.cjs                                    # camera + sheet + contacts + words, PASS / FAIL
npx remotion still shorts/pykrete/index.ts Pykrete out/still.png --frame=6 --scale=0.5 --gl=angle
npx remotion render shorts/pykrete/index.ts Pykrete out/pykrete.mp4 --gl=angle
npx remotion studio shorts/pykrete/index.ts                     # preview in the browser
node scripts/cues_pykrete.mjs                                   # the cue sheet, from the word clock
python audio/sound.py --voice voice_en.wav --cues cues.json --sfx-lib sfx_lib --out mix_en.wav
ffmpeg -y -i out/pykrete.mp4 -i mix_en.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest pykrete_en_1080.mp4
```
The render is silent by design (SKILL step 8): the voice and the effects are muxed in afterwards. `cues.json` is built
from the word clock, so no cue time is typed by hand. The effects need the user's own CC0 library (`sfx_lib/`, see
`audio/sfxlib.py`); without it `sound.py` mixes the voice alone and says so — it never invents an effect.

The camera and contact checks are the gate: `node out/checks_pykrete.cjs` must end in `RESULT: PASS` (54 checks). The
still and the render need Chrome and a route to `remotion.media`, which the build environment this was written in did
not have — they have not been run here, so the first frames have not been seen. See `RULES.md` R5.

Flicker and pop scan (needs Python with numpy, scipy, pillow and ffmpeg). The captions change on every word, so scan the
composition without them; `--meta` lists the events the script intends (a cut, a hammer blow), and the scan must PASS:
```
npx remotion render shorts/pykrete/index.ts PykreteNoCaptions out/clean.mp4 --gl=angle
python checkers/flaw_scan.py out/clean.mp4 out/flaws
```

`IDEA.md` (Stop 1), `PRODUCTION.md` (the sheet: script, shots, sound, subtitles) and `RULES.md` (every user note as a
numbered rule) are the planning documents; `REVIEW_BRIEF.md` is the self-review checklist and its result.
