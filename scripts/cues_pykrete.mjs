// shorts/pykrete/cues.json — every cue time comes from the take's word clock (shorts/pykrete/words_en.json), so a cue
// can never drift from the picture. Run: node scripts/cues_pykrete.mjs
//   {"f": frame, "sfx": search words, "db": LU relative to the voice}   (audio/sound.py reads this)
import { readFileSync, writeFileSync } from "node:fs";
const FPS = 30, W = JSON.parse(readFileSync("shorts/pykrete/words_en.json", "utf8"));
const norm = (s) => s.replace(/[^a-z]/gi, "").toLowerCase();
/** frame of the nth occurrence of a word, + an offset in frames */
const at = (word, nth = 1, plus = 0) => {
  let c = 0;
  for (const w of W) if (norm(w.w) === norm(word)) { c += 1; if (c === nth) return Math.round(w.a * FPS) + plus; }
  throw new Error(`cues: "${word}" #${nth} is not in the script`);
};
// one effect per movement, ~1.5/s, no gap over 4 s. Footsteps and small detail at -16 LU.
const C = [
  // shot 1 · the hook: the block lands on the hull
  { f: 0, sfx: "impact deep thud", db: -8 }, { f: at("built"), sfx: "whoosh fast", db: -15 },
  { f: at("Navy"), sfx: "clipboard wood tick", db: -18 },
  // shot 2 · the open ocean: a plane overhead, then convoy water
  { f: at("plane"), sfx: "plane prop drone", db: -14, max: 2.4 }, { f: at("ocean"), sfx: "sea wind cold", db: -17 },
  // shot 3 · the sinking convoy
  { f: at("convoy"), sfx: "ship horn low", db: -12 }, { f: at("men"), sfx: "water surge", db: -8, max: 2.0 },
  { f: at("admirals"), sfx: "hat lift cloth", db: -18 },
  // shot 4 · the promise: the chart, the pencil
  { f: at("promised"), sfx: "paper unroll", db: -14 }, { f: at("ice", 4), sfx: "pencil tick", db: -18 },
  // shot 5 · the mockery
  { f: at("laughed"), sfx: "wood knock", db: -13 }, { f: at("laughed", 1, 9), sfx: "coat slap", db: -15 },
  // shot 6 · "A ship of ice?"
  { f: at("ship", 2), sfx: "whoosh soft", db: -16 },
  // shot 7 · the night work: stir, lantern, sawdust
  { f: at("barrel"), sfx: "wood stir water", db: -14, max: 2.2 }, { f: at("barrel", 1, 26), sfx: "water swirl", db: -17, max: 1.6 }, { f: at("night", 1, 12), sfx: "lantern flick", db: -18 },
  // shot 8 · the float
  { f: at("floated"), sfx: "water plop", db: -13 }, { f: at("morning", 1, 10), sfx: "barrel slosh", db: -18 }, { f: at("morning", 1, 20), sfx: "hen cluck soft", db: -20 },
  { f: at("lump"), sfx: "water shiver", db: -17 }, { f: at("simply"), sfx: "ice knock small", db: -18 },
  // shot 9 · the kick and the toe
  { f: at("kicked"), sfx: "boot ice thud", db: -9 }, { f: at("toe"), sfx: "pipe clatter", db: -16 },
  // shot 10 · axe, hammer, rifle at thirty paces
  { f: at("tried"), sfx: "axe swing", db: -13 }, { f: at("axe"), sfx: "axe ice hit", db: -8 },
  { f: at("then", 1), sfx: "hammer swing", db: -13 }, { f: at("hammer"), sfx: "hammer ice ring", db: -8 },
  { f: at("rifle"), sfx: "rifle shot crack", db: -6, max: 1.6 }, { f: at("rifle", 1, 12), sfx: "snow crunch", db: -17 },
  // shot 11 · the admirals on the lake
  { f: at("admirals", 2), sfx: "sledge bells", db: -15 }, { f: at("lake"), sfx: "ice crackle", db: -18 },
  // shot 12 · the summer sun
  { f: at("summer"), sfx: "single water drip", db: -15 }, { f: at("melted"), sfx: "gull cry", db: -17 },
  // shot 13 · the question
  { f: at("why"), sfx: "wood tick", db: -17 },
  // shot 14 · the glass sheet
  { f: at("Well"), sfx: "cutaway whoosh", db: -17 }, { f: at("glass"), sfx: "glass ping", db: -12 }, { f: at("glass", 1, 20), sfx: "ice crackle", db: -13 },
  { f: at("runs"), sfx: "crack run", db: -14 }, { f: at("net"), sfx: "fibre tick", db: -17 },
  { f: at("frozen", 2), sfx: "ice settle", db: -16 },
  { f: at("crack", 2), sfx: "crack tip tick", db: -16 }, { f: at("stop", 1, 8), sfx: "ice groan long", db: -15, max: 1.8 },
  { f: at("dents"), sfx: "dull thud", db: -12 }, { f: at("block"), sfx: "block settle creak", db: -18 },
  // shot 15/16 · the fibres, the crack stopping
  { f: at("fibres"), sfx: "fibre creak", db: -15 }, { f: at("burst"), sfx: "crack stop thud", db: -11 },
  // shot 17 · the coat of air
  { f: at("coat"), sfx: "lamp switch", db: -16 }, { f: at("pulp"), sfx: "air soft bed", db: -20, max: 2.0 },
  // shot 18 · the bullet bounces
  { f: at("bullet"), sfx: "bullet ricochet", db: -6, max: 1.4 }, { f: at("bounced"), sfx: "canvas tear", db: -14 },
  // shot 19/20 · the plan and the catch
  { f: at("planned"), sfx: "paper flap large", db: -13 }, { f: at("metres"), sfx: "blueprint slide", db: -17 },
  { f: at("freezers"), sfx: "hinge creak metal", db: -16 }, { f: at("steel"), sfx: "metal groan", db: -13 },
  // shot 21 · the ending
  { f: at("never"), sfx: "wind cold bed", db: -16, max: 2.6 }, { f: at("toe"), sfx: "bandage cloth", db: -18 }, { f: at("slowly"), sfx: "wood clack", db: -14 },
];
C.sort((a, b) => a.f - b.f);
writeFileSync("shorts/pykrete/cues.json", JSON.stringify(C, null, 1) + "\n");
const gaps = C.slice(1).map((c, i) => c.f - C[i].f);
console.log(`${C.length} cues over ${(1522 / FPS).toFixed(1)} s = ${(C.length / (1522 / FPS)).toFixed(2)}/s; longest gap ${(Math.max(...gaps) / FPS).toFixed(2)} s; first at f${C[0].f}`);
