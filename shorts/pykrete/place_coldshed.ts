// Pykrete · PLACE "coldshed": a freezer room with a top-down cutaway table — the mechanism lives here.
// The cutaway is the block CUT OPEN: a sheet of ice with a crack in it, then the same sheet with the pulp net inside.
// Local space: y = 0 is the floor, the table top at TABLE.y (layout.ts).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { mt, COL, sign } from "./props";
import { TABLE, BLOCK } from "./layout";

/** the cutaway graphics: drawn once into canvases, animated by swapping the texture (the crack runs, the fibres light up) */
const drawCutaway = (stage: "glass" | "crack" | "net" | "stop" | "dent") => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 640;
  const x = c.getContext("2d")!;
  const ice = x.createLinearGradient(0, 0, 1024, 640); ice.addColorStop(0, "#e8f7fb"); ice.addColorStop(0.5, "#cfeaf3"); ice.addColorStop(1, "#b6dcea");
  x.fillStyle = ice; x.fillRect(0, 0, 1024, 640);
  x.strokeStyle = "#9cc9df"; x.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const y = 20 + i * 24; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(300, y + 6, 700, y - 8, 1024, y + 2); x.globalAlpha = 0.35; x.stroke(); }   // frozen layers
  x.globalAlpha = 1;
  x.strokeStyle = "#7fb0c8"; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 320); x.lineTo(1024, 320); x.stroke();   // the reference line of the cut
  if (stage === "glass") {
    x.strokeStyle = "#ffffff"; x.lineWidth = 8; x.beginPath(); x.moveTo(120, 300); x.lineTo(320, 340); x.stroke();   // a hairline, quiet
  }
  if (stage === "crack" || stage === "stop" || stage === "dent") {
    x.strokeStyle = "#3f6b86"; x.lineWidth = 7; x.beginPath(); x.moveTo(120, 300); x.lineTo(300, 342); x.lineTo(470, 318); x.lineTo(640, 352); x.lineTo(760, 330); x.stroke();
    x.lineWidth = 4; for (const [bx, by] of [[300, 342], [470, 318], [640, 352]]) { x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + 46, by - 40); x.stroke(); }
  }
  if (stage === "net" || stage === "stop" || stage === "dent") {
    x.strokeStyle = "#b98a4e"; x.globalAlpha = 0.9; x.lineWidth = 5;
    for (let i = 0; i < 18; i++) { const y = 40 + i * 32; x.beginPath(); x.moveTo(0, y); x.lineTo(1024, y + 14 * Math.sin(i)); x.stroke(); }
    for (let i = 0; i < 22; i++) { const px = 30 + i * 46; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + 24, 640); x.stroke(); }
    x.globalAlpha = 1;
    x.fillStyle = "#d9a96a"; for (let i = 0; i < 90; i++) { const px = (i * 137) % 1024, py = (i * 311) % 640; x.fillRect(px, py, 9, 5); }   // chips
  }
  if (stage === "dent") {
    x.strokeStyle = "#2e5a74"; x.lineWidth = 8; x.beginPath(); x.ellipse(560, 330, 150, 46, 0, 0, Math.PI * 2); x.stroke();
    x.fillStyle = "rgba(255,255,255,0.55)"; x.beginPath(); x.ellipse(560, 330, 130, 34, 0, 0, Math.PI * 2); x.fill();
  }
  x.fillStyle = "#1f3a4a"; x.font = "bold 40px Arial, sans-serif";
  x.fillText(stage === "glass" || stage === "crack" ? "ICE" : stage === "net" ? "ICE + SAWDUST" : "THE FIBRES STOP THE CRACK", 28, 600);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

export const buildColdshed = () => {
  const g = new THREE.Group();
  const B = new Builder();
  // the room: pale steel walls, a grid floor, two freezer pipes and a lamp hood (light from something you can see)
  const steel = paintedMetal("#9aa7b2", { rough: 0.55, metal: 0.25 }), wall = mt("#dfe9f0", 0.1), dark = mt("#7d8a96", 0.2);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) B.box(0.98, 0.04, 0.98, (i + j) % 2 ? wall : dark, -5.5 + i, 0.02, -5.5 + j, 0.01);
  B.box(0.2, 4.2, 11, steel, -5.9, 2.1, 0, 0.02); B.box(0.2, 4.2, 11, steel, 5.9, 2.1, 0, 0.02);
  B.box(11, 4.2, 0.2, steel, 0, 2.1, -5.9, 0.02); B.box(11, 4.2, 0.2, steel, 0, 2.1, 5.9, 0.02);
  B.box(11, 0.15, 11, steel, 0, 4.1, 0, 0.02);
  for (const sx of [-1, 1]) { B.cyl(0.09, 8, paintedMetal("#c8d2da", { rough: 0.4, metal: 0.4 }), sx * 3.4, 3.2, -4.2, [Math.PI / 2, 0, 0], 10); }
  // the table with the cutaway sheet on it
  const T = TABLE, wood = paintedWood({ base: "#b9c6ce", metres: 1.2, box: false, width: 0.2, len: 0, nails: false });
  B.box(T.w, 0.08, T.d, wood, T.at[0], T.y, T.at[1], 0.02);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box(0.08, T.y, 0.08, steel, T.at[0] + sx * (T.w / 2 - 0.15), T.y / 2, T.at[1] + sz * (T.d / 2 - 0.15), 0.01);
  // trays of frozen samples, a thermometer, a rack of tools
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.24), mt("#d8ecf4", 0.3)); b.position.set(T.at[0] + 1.35, T.y + 0.13, T.at[1] - 0.9 + i * 0.36); b.castShadow = b.receiveShadow = true; g.add(b); }
  const sgn = sign("-15 °C", 0.85, 0.38, { bg: COL.canvas, post: 2.2 }); sgn.position.set(2.9, 0, 1.6); sgn.rotation.y = -0.5; g.add(sgn);
  const sgn2 = sign("KEEP FROZEN", 1.35, 0.38, { bg: COL.paintRed, fg: "#fff4e2", post: 1.7 }); sgn2.position.set(-2.6, 0, 1.4); sgn2.rotation.y = 0.45; g.add(sgn2);
  B.cyl(0.5, 0.22, steel, T.at[0], 4.0, T.at[1], [0, 0, 0], 20);           // the lamp hood above the table
  const lampDisc = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), new THREE.MeshStandardMaterial({ color: "#f6fbff", emissive: new THREE.Color("#dff0ff"), emissiveIntensity: 1.6 }));
  lampDisc.rotation.x = Math.PI / 2; lampDisc.position.set(T.at[0], 3.88, T.at[1]); g.add(lampDisc);
  g.add(B.done(true));

  // the cutaway sheet: a plane lying on the table top, its texture swapped per stage (glass → crack → net → stop/dent)
  const tex = { glass: drawCutaway("glass"), crack: drawCutaway("crack"), net: drawCutaway("net"), stop: drawCutaway("stop"), dent: drawCutaway("dent") };
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.62), new THREE.MeshStandardMaterial({ map: tex.glass, roughness: 0.35 }));
  sheet.rotation.x = -Math.PI / 2; sheet.position.set(T.at[0], T.y + 0.05, T.at[1]); sheet.receiveShadow = true; g.add(sheet);
  // the fog bank of the "coat" shot: a soft volume of cold air round the block, and the heat lamp above it
  const fogMat = new THREE.MeshBasicMaterial({ color: "#eaf6ff", transparent: true, opacity: 0.0, depthWrite: false });
  const fogBank = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), fogMat); fogBank.position.set(T.at[0], 1.25, T.at[1]); fogBank.scale.set(1.2, 0.8, 1.2); g.add(fogBank);
  const heat = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshStandardMaterial({ color: "#ffb050", emissive: new THREE.Color("#ff7a20"), emissiveIntensity: 2.0 }));
  heat.position.set(T.at[0] + 1.1, 2.3, T.at[1] + 0.8); g.add(heat);
  void BLOCK;
  return { g, sheet, tex, fogBank, heat };
};
export type ColdshedPlace = ReturnType<typeof buildColdshed>;
