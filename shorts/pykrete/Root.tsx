// Pykrete · the compositions Remotion can see: the film, the film without captions (for checkers/flaw_scan.py),
// and the skeleton debug view.
import React from "react";
import { Composition } from "remotion";
import { Pykrete } from "./Pykrete";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="Pykrete" component={Pykrete} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false }} />
    {/* the same cut without captions: every word change would count as a pop in flaw_scan.py */}
    <Composition id="PykreteNoCaptions" component={Pykrete} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: false }} />
    {/* debug: the solved skeleton over the characters, to check feet, knees and hands */}
    <Composition id="PykreteSkeleton" component={Pykrete} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: true }} />
  </>
);
