// Pykrete · THE SHOT: 60 s, five places, four characters, one continuous camera per shot, word-by-word captions.
//   npx remotion studio shorts/pykrete/index.ts
//   npx remotion still shorts/pykrete/index.ts Pykrete out/still.png --frame=6 --scale=0.5 --gl=angle
// Order inside every frame: light + living world → place the camera → rebuild the cast → the site light tints them.
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { disposeCharacter } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { mountWorld } from "./world";
import { shotCam, WIDTH, HEIGHT } from "./layout";
import { captionCards } from "./words";

export type PykreteProps = { skeleton?: boolean; captions?: boolean };

const Inner: React.FC<{ skeleton: boolean }> = ({ skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  useEffect(() => { void W.load(); }, [W]);

  // 1) the camera: a pure function of the frame, in world space (each shot's keys are mounted at its place offset)
  const s = shotCam(F);
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(new THREE.Vector3(...s.target));
  cam.rotateZ(THREE.MathUtils.degToRad(s.roll));
  cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // 2) light, the living world, and the site-light mix the characters read
  const e = W.update(F, cam);
  // 3) the cast: one build per frame (a pure function of the frame), thrown away after the frame
  useLayoutEffect(() => {
    const gs = W.buildCast(F, cam, e);
    if (skeleton) gs.forEach((g) => addSkeletonOverlay(g));
    invalidate();
    return () => gs.forEach((g) => { g.removeFromParent(); disposeCharacter(g); });
  });
  return null;
};

/** word-by-word captions: one white card per word, black outline, hard change on the word, y = 70 % of the height.
 *  Lower case with a capital at the start of a sentence, as references/sound_and_subtitles.md §5 asks. */
const Captions: React.FC = () => {
  const F = useCurrentFrame(), cards = useMemo(() => captionCards(), []);
  const i = cards.findIndex((c) => F >= c.f0 - 1 && F < c.f1 + 2);
  if (i < 0) return null;
  const c = cards[i], prev = cards[i - 1];
  const sentenceStart = i === 0 || /[.?!]$/.test(prev.t);
  const text = sentenceStart ? c.t.charAt(0).toUpperCase() + c.t.slice(1).toLowerCase() : c.t.toLowerCase();
  const long = text.length > 14;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1235, pointerEvents: "none" }}>
      <div style={{ fontFamily: "Montserrat, Arial Black, Arial, sans-serif", fontWeight: 900, fontSize: long ? 64 : 78, color: "#ffffff",
        WebkitTextStroke: "12px #16100e", paintOrder: "stroke", letterSpacing: 0, textAlign: "center", maxWidth: 940, lineHeight: 1.1 }}>{text}</div>
    </AbsoluteFill>
  );
};

export const Pykrete: React.FC<PykreteProps> = ({ skeleton, captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#dbeaf8" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: true }}
      camera={{ fov: 88, near: 0.05, far: 2500 }}>
      <Inner skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    {/* a very soft vignette (corner/centre ≈ 0.95), never a black frame */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 46%, rgba(0,0,0,0) 68%, rgba(26,18,14,0.16) 100%)", pointerEvents: "none" }} />
    {captions && <Captions />}
  </AbsoluteFill>
);
