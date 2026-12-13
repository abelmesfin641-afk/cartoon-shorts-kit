# Production sheet — The Warship Built From Sawdust and Ice

**State:** v2, anchored on the **real take**. The sheet's frame numbers below are the v1 provisional ones (3.65 w/s) and
are kept only to show the design; the frames that are actually used come from `words.ts` (219 words from the user's
take, 50.73 s = 1522 f) through `cuts.ts`, and every beat looks up its anchor **word index**, never a typed frame. The
measured beats (seconds) are printed by `node out/checks_pykrete.cjs` (the BEATS table):
0.00 hook · 3.83 ocean · 9.30 the bet · 13.97 night · 20.27 the kick · 22.47 the three tools · 26.03 the admirals ·
30.13 summer · 34.80 glass/crack/dent · 44.67 the coat · 48.23 the bullet · 51.23 the plan and the catch · 56.17 ending.

**Places (5):** `shipyard` frozen lake, winter morning · `shed` ice shed, night · `lake` summer sun · `coldshed`
freezer room · `sea` lower-deck of a convoy ship at dusk (only for the context line). Cut family: **hard cuts**
(the main one) + 2 six-frame cross-fades (night→morning, winter→summer). Every place sits at its own world offset.

**Camera:** three keys per shot in `layout.ts`; rectilinear 87.7° base (74° tight on faces, 100° fisheye on the
stirring macro and the ricochet); never still (procedural 3 % breathing + a push ≥ 0.08 rad/s on every shot).

| # | Function | Anchor word (prov. frame) | What is seen | Images & scale | Camera | Place / hero object | Transition | Pose and face | Reaction & world | Sound (frame) | Plant / payoff | New |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | hook | "built" (f8) | The hero slaps a sawdust-ice block onto a half-built ice hull; officers behind the fence; the rival folds his arms | ① hands+grain macro ② hero medium ③ pull-back: whole hull (3 scales in 2.7 s) | 87.7°, chest height, pull-back ×0.55→×0.2 in 20 f | shipyard / ice block | — (opens moving) | smug-certain; brows up on "built" | sacks tear, sawdust drifts, a gull crosses; an officer lowers his clipboard | ice knock on f0; sleet wind bed | sawdust sack (returns in #7) | ice-brick tool |
| 2 | context ("You see,") | "see" (f117) | Cross-section through the ocean: no land, a plane that turns back | ① top-down cross-section, ③ huge ocean at the end | 74°, top-down at 30 m, slow drift | sea / ocean map | cut on "ocean" | hero neutral, brow lift | depth numbers on a gauge; a fuel needle falls | plane drone, then it fades (f130-175) | "open ocean" (payoff #21) | sea cutaway |
| 3 | turn 1 | "But" (f190) | Convoy ship lists and goes under; lifeboat | ② macro of the water where it was | 100° fisheye, camera 0.6 m over water, whip 12 f | sea / convoy | hard cut on "down" | hero grips the rail, brows V | water climbs 0.4 m, hooter blows | hooter (f200), water surge (f250) | stake (ships and men) | sinking ship |
| 4 | bet | "promised" (f290) | On the jetty he unrolls a chart: a runway drawn on an ice block; admirals lean in | ③ two-shot full | 87.7°, chest height, push +18 % in 18 f | shipyard / chart | cut on "runway" | eager, mouth open on "ice" | a pencil rolls off the chart; an officer's hat lifts | paper unroll, pencil tick (f345) | "a runway made of ice" (payoff #1 f0 hull) | chart |
| 5 | mockery | "laughed" (f378) | The rival laughs, slaps his knee; three officers join in different phases | ① rival close-up ② officers medium | 74° on the rival, low angle 15° | shipyard / rival | cut on "laughed" | rival laugh (3 poses × 6 f) | a bucket tips over at +9 f; one officer does not laugh (the joke) | laugh group (no voice-like sound → wood knocks + coat slap) | the toe (payoff #9) | — |
| 6 | character line | "ice?" (f414) | The rival mimes a boat melting between his hands; his moustache lifts | ① insert of his hands ② back to face | 87.7°, push toward the hands, then snap to face | shipyard / rival | cut on the line end | mouth moves only here (12 ch/s) | the officers' laughs die 1 by 1 (+3 f apart) | mime whoosh (f418) | — | mouth shapes on his Face |
| 7 | night work | "night" (f427) | In the shed he stirs sawdust into water with a paddle; steam breath; lantern | ② macro of the swirl ③ lantern-lit full | 100° fisheye on the swirl, then 87.7° from the door | shed / barrel | 6 f cross-fade on "night" | focused, small smile on "water" | the lantern flame bends at +4 f; sawdust falls from his cap | wood stir (f440, f470), flame flicker | sawdust sack (from #1) | barrel, paddle |
| 8 | false alarm 1 | "floated" (f600) | Morning: the block sits in the barrel, cloudy, floating; he pokes it | ① block macro (2-4 × hero) ② hero medium | 87.7°, 0.4 m from the block, slow arc | shed / block | cut on "morning" | deadpan, one blink | the water in the barrel shivers at +6 f; a hen walks past the door | water plop (f600) | "floated" → payoff #21 | hen |
| 9 | gag 1 (toe) | "toe" (f666) | The rival kicks the block, hops on one foot, the boot stays in the ice | ① feet macro ② rival full at his own height | 74°, macro at 0.2 m, then 87.7° | shed / block | cut on "kicked" | rival: smug → O O eyes → wavy mouth | his pipe falls at +8 f; the officers flinch +2-3 f | boot thud f630, pipe clatter f672 | broken toe → last shot | pipe |
| 10 | gag 2 (three tools) | "axe" f680 / "hammer" f712 / "paces" (f773) | Three hits in one shot each: the axe bounces, the hammer dents, thirty paces of snow to the rifle | ② three object macros at the same size, ③ the pacing full | each macro a 2 f zoom hit on contact | shipyard / block | 4 fast cuts inside the place | rival: determined → disbelief | sawdust puffs at each contact; the rifle shot echoes off the ice | axe (f686), hammer (f718), rifle (f778) + shake 6 f on the rifle only | "thirty paces" (figure G16) | rifle, axe, hammer |
| 11 | witnesses | "admirals" (f786) | The admirals arrive in a sledge, climb down, walk in a line to the block | ③ huge view of the frozen lake | 87.7°, high 20° then level | shipyard / lake wide | cut on "lake" | admirals: bored → interested | the sledge horse snorts steam; a flag cracks | sledge bells, ice crackle | "summer sun" set-up | sledge, horse |
| 12 | false alarm 2 | "melted" (f990) | Summer: the block on a pallet in sun, a puddle that is only a ring; admirals sweating in coats | ② puddle macro ③ full with the sun | 87.7°, sun flare through the ice; slow push | lake / block | 6 f cross-fade on "summer" | hero calm, admirals' brows up | a drop falls, a gull lands on the block, one admiral fans himself | single drip (f975), gull | the drop becomes the mechanism #14 | — |
| 13 | question | "hold?" (f1036) | The block in the sun; the hero steps into frame and looks straight at the lens | ① close-up face → cutaway | 74°, still camera 24 f (reaction hold) | lake / hero | hard cut on "But" | curious, head tilt 5° | the puddle ripple stops; a fly | silence bed, one wood tick | "why" leads to #14 | — |
| 14 | mechanism 1 | "glass" (f1101) | Cutaway of the block: ice as a sheet of glass; a hairline crack runs the width | ① cross-section (top-down of the block), ② 10× macro of the crack tip | 74°, locked, drift 4 %/s | coldshed / block section | cut on "Well" | narrator-only; hero absent (POV of the lens) | the crack spreads 0.8 m in 6 f, stops at the edge | glass ping (f1108), crackle (f1140) | the crack returns in #16 | cross-section rig |
| 15 | mechanism 2 | "fibres" (f1170) | The same cutaway with a net of wood fibres frozen inside the ice | ① same framing as #14 (shape match), ② macro of one fibre | 74°, matched frame | coldshed / block section | shape cross-fade 6 f from #14 | — | the net lights up fibre by fibre in 9 f | fibre ticks, one per 2 f | net → payoff #18 | net asset |
| 16 | mechanism 3 | "burst" (f1332) | The crack hits the net and stops; the block dents instead of shattering | ② macro of the crack tip, ③ full block denting | 74° locked, 2 f zoom hit on "burst" | coldshed / block | cut on "so" | — | the dent springs back in 8 f; sawdust dust | crack stop (f1329), dull thud (f1334) | explains #10's axe | dent rig |
| 17 | mechanism 4 | "coat" (f1420) | Heat rays from a lamp bounce off the pulp-air layer; the cold stays in; a coat metaphor shape | ③ huge view of the block in an ice fog | 100° fisheye, inside the fog | lake / block at dusk | cut on "And" | — | the fog thickens 0.3 m; the lamp dims | lamp switch, low airy bed | explains #12's slow melt | fog, lamp |
| 18 | payoff (bullet) | "bounced" (f1529) | The rifle again: the bullet hits, pings off, the officers duck | ① insert of the impact ② officers ducking | 100°, 3 f shake on impact only | shipyard / block | cut on "A bullet" | hero: closed eyes 2 f then grin | a hole appears in the canvas behind at +14 f; hats fly | bullet crack (f1520), ricochet (f1524), canvas tear | #10's rifle pays off | — |
| 19 | the plan | "warship" (f1545) | A blueprint of a 600 m ice carrier unrolls over the whole lake | ③ huge view, top-down | 74°, top-down 40 m, pull-back ×0.3 | coldshed / blueprint | cut on "six hundred" | hero proud | the blueprint's edges lift in the wind; two admirals hold them | paper flap, wind gust | numbers on the plan (sign) | blueprint |
| 20 | the catch | "steel" (f1660) | The freezer plant drawn beside the hull: its steel outweighs the ship; the hull sags 1 m | ① cross-section of the sag ② plant macro | 87.7°, side-on, drift | coldshed / hull section | cut on "But" | hero's smile drops in 6 f | the sag deepens 0.4 m; the blueprint tears at a fold | metal groan, tear | the "colder than a freezer" line is now an object (thermometer sign) | plant, thermometer sign |
| 21 | ending + loop | "never" f1692 / "slowly" (f1792) | The empty frozen lake, the half hull from #1 decaying; the rival walking away with a bandaged toe; cut dead | ③ same subject, centre and size as f0, same camera speed | identical to #1's f0 (loop) | shipyard / hull | dead cut 0.4 s after "slowly", no fade | rival: sheepish; hero: small shrug to camera | the toe bandage; the hull's brick from #1 slides off | wind, one wooden clack on the cut | closes the loop on the first frame (hull + block at centre) | bandage |

## Sheet check
- [x] Every sentence has a row (21 sentences, 21 rows); every named action is seen on its anchor word.
- [x] Close-up face in the first second (rival medium at f0-8) + f0 already moving (pull-back starts at f0) + sound hit on f0.
- [x] Another scale before f40 (hands macro at f6); 3 scales in the first beat; no 6 s at one size (max 4.1 s, row 11).
- [x] 4-7 emotion hits with a chain reaction (rows 5, 9, 11, 18, 21); 11 emotion changes with a world effect.
- [x] One big exaggeration: the rifle at thirty paces in one afternoon (rows 10 + 18, peak on "bounced").
- [x] 1 top-down cross-section on the mechanism (rows 14-16) + the ocean cross-section (row 2); ≥ 2 object macros (8, 10, 12); 1 shot through something (row 12, sun through the ice); 1 fisheye used on purpose (7, 18).
- [x] 4-8 signs in the world: "SHED", "30 PACES", "FROZEN LAKE", "-15 °C", "600 m" on the plan, "ICEBERG CO." on the sledge.
- [x] Last row joins f0: same place, subject, centre, size, camera speed.
- [x] Counted spans, measured on the real take: still 2.0 % (≤ 8), longest still run 9 f, pushes 33.1/min (25-45),
  transitions 12 cuts = 14.2/min (10-18), scales > 12 % on every shot, loop aim 0.0° / fov 0.0°.
  `node out/checks_pykrete.cjs` → `RESULT: PASS` (54 checks).

## Figures and sound plan
- Cue table DONE: `cues.json`, **57 cues over 50.7 s = 1.12/s**, longest gap 2.53 s, first cue on f0, all frames from
  `scripts/cues_pykrete.mjs` (word clock → frames), never typed by hand. The voice-only mix passes
  (`sound.py`: −14.0 LUFS, true peak −2.2 dBTP, "PASS loudness/peak"); it warns about the missing effects, correctly,
  because the user's CC0 library is not in this environment and no fake effect was invented to fill the gap.
- The kit ships **no sounds**: the user's CC0 library goes in `sfx_lib/` (one folder per category, `audio/sfxlib.py`).
  Until then `audio/sound.py` runs with the voice only and reports the missing cues — never a fake effect.
- Music very low (18-22 LU under the voice), no percussion, hits on rows 10, 18, 21.

## Cast
- `shipwright` (hero): lean, ice-blue apron, sawdust cap, chisel on the belt, big square hands.
- `shipwright_rival` (mocker): stocky, tar-black coat + copper buckle, unlit pipe, grey moustache, the toe.
- `admiral_a`, `admiral_b` (2 extras, group shots only, same face for 60-110 f, react +3 f apart).
