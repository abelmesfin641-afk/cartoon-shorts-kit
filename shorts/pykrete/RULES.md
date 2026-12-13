# RULES — The Warship Built From Sawdust and Ice
Every note from the user becomes a numbered rule here, and, where it can be measured, a check in `shorts/pykrete/checks.ts`
that prints PASS or FAIL. Nothing is called finished on a FAIL.

| # | Rule | Tested by |
|---|---|---|
| R1 | The voice is the user's own take, never the built-in TTS (the user: "they sound too robotic"). | `checks.ts` → WORDS line: it FAILs while `words.ts` is provisional and reports the real take's clock now that it is not (`PROVISIONAL = false`). |
| R2 | The narrator is fast, punchy, young, conversational — not slow or formal. The user's take is kept at **1.0×** (they chose this over extending the script or slowing it), which gives 50.7 s at **4.32 words/s** — above the 3.4-4.0 reference, i.e. faster than the reference, which is what they asked for. | `audio/voice_prep.py --speed 1.0` report (`raw 58.51 s … tempo 1.000, final 50.73 s = 1522 f, 4.32 words/s`) + the WORDS line's word rate. |
| R3 | The ending loops into the first frame (same subject, centre, size and camera speed). | `checks.ts` → LOOP line. |
| R4 | Everything built here renders on the user's computer too: no HDRI download, no external asset, no `node_modules`-only trick. | Set is code + the kit's painted sky; `npm run typecheck` and the bundle test both pass; `voice_prep.py` only needs ffmpeg. |
| R5 | Say plainly when something cannot be verified here instead of claiming it was. | This file and the delivery note: the still and the final render have NOT been seen in this environment (no Chrome, no route to remotion.media). |

## The take (done)
`shorts/pykrete/voice_en.mp3` (fetched from the branch's upload) → `voice_prep.py --out voice_en.wav --lang en --text voice_en.txt --speed 1.0 --no-words`
= "raw 58.51 s, gain +2.4 dB, 33 pauses cut (median 0.43 s), fit 50.75 s, tempo 1.000, final 50.73 s = 1522 f, 4.32 words/s, −17.7 LUFS, true peak −4.1 dBTP".
The word clock had to come from a local forced aligner (pocketsphinx + `difflib`, 125 exact anchors of 219 words) because `faster-whisper` needs Hugging Face, which this sandbox cannot reach.

## Open items for the user (not rules yet)
- The still (Stop 3) and the render (Stop 4) have NOT been produced here: no Chrome, no route to `remotion.media`. Commands are in `README.md`.
- Every anchor in `cuts.ts` is now a word INDEX in the script and is asserted against the expected word, so a wrong anchor throws instead of sliding the beats.
