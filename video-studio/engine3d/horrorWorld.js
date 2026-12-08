// HORROR world "Bawah Ranjang": a child's bedroom in an Indonesian house at night + the hallway behind the door.
// LAYOUT (metres, y up, floor y=0):
//   room  x -3.2..3.2, z -3.0 (back wall)..3.0 (front wall), ceiling 3.0
//   right wall x=3.2 has the door hole: centre z=-1.0, width 0.95, height 2.1; hinge at z=-1.475, door opens INTO the room
//   back wall z=-3.0 has the window: centre x=1.5, y 1.0..2.2, width 1.2
//   BED (head against left wall): x -3.05..-1.0, z -2.88..-1.55. Under-bed clearance y 0..0.62 (open on the +z side and the +x foot end)
//       frame rails 0.62..0.76, mattress 0.76..0.98. Hiding spots under the bed: z -1.9 (child), z -2.45 (mother).
//   pendulum wall clock above the bed: centre (-1.95, 2.12, -2.9), faces +z
//   nightstand (-0.6, z -2.68) with a lamp; wardrobe right-back corner; desk + chair front-left; rug centre; ceiling fan (0, 3, -0.3)
//   hallway x 3.2..5.4, z -4.2..2.2, ceiling 2.8, bulb (4.35, 2.5, -1.0)
import { THREE, box, sph, rcyl, tor, at, grp, ctex, plane, plankTex, plasterTex, tileTex, carpetTex, textTex, glow, shaft, floor, skyDome, reseed, rnd } from "./lib.js";
import { makeClockFace, setHands } from "./clock.js";

export const ROOM = { x0: -3.2, x1: 3.2, z0: -3.0, z1: 3.0, ceil: 3.0 };
export const DOOR = { x: 3.2, z: -1.0, w: 0.95, h: 2.1, hingeZ: -1.475 };
export const BED = { x0: -3.05, x1: -1.0, z0: -2.88, z1: -1.55, clear: 0.62, rail: 0.76, top: 0.98 };
export const CLOCK = { x: -1.95, y: 2.12, z: -2.9 };
export const HALL = { x0: 3.2, x1: 5.4, z0: -4.2, z1: 2.2, ceil: 2.8, bulb: new THREE.Vector3(4.35, 2.5, -1.0) };
export const WIN = { x: 1.5, y0: 1.0, y1: 2.2, w: 1.2 };

const wood = "#7a4a2c", woodDk = "#4e2c18", woodLt = "#a8703f";
function wallWithHoles(w, h, holes, map, depth = 0.14) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  for (const [cx, y0, hw, hh] of holes) { const p = new THREE.Path(); p.moveTo(cx - hw / 2, y0); p.lineTo(cx - hw / 2, y0 + hh); p.lineTo(cx + hw / 2, y0 + hh); p.lineTo(cx + hw / 2, y0); p.closePath(); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 1.6, pos.getY(i) / 1.6);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: 0.95 })); m.castShadow = true; m.receiveShadow = true; return m;
}
function batikTex() {
  return ctex(256, 256, (g, W, H) => { g.fillStyle = "#3d5a8a"; g.fillRect(0, 0, W, H); g.strokeStyle = "#d9c38a"; g.lineWidth = 3;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64 + 32, y = j * 64 + 32; g.beginPath(); g.ellipse(x, y, 22, 12, Math.PI / 4, 0, 7); g.stroke(); g.beginPath(); g.ellipse(x, y, 22, 12, -Math.PI / 4, 0, 7); g.stroke(); g.fillStyle = "#e8d7a8"; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
    g.strokeStyle = "#20355c"; g.lineWidth = 6; g.strokeRect(0, 0, W, H); }, 2, 1);
}
function photoTex(kind) {
  return ctex(128, 160, (g, W, H) => { g.fillStyle = "#e9dcc0"; g.fillRect(0, 0, W, H); g.fillStyle = kind ? "#8fa9c8" : "#b8a37a"; g.fillRect(10, 10, W - 20, H - 20);
    const fig = (x, s, c) => { g.fillStyle = "#c8946a"; g.beginPath(); g.arc(x, H * 0.45 - 20 * s, 14 * s, 0, 7); g.fill(); g.fillStyle = c; g.fillRect(x - 12 * s, H * 0.45 - 4 * s, 24 * s, 40 * s); g.fillStyle = "#1a1418"; g.beginPath(); g.arc(x, H * 0.45 - 26 * s, 14 * s, Math.PI, 0); g.fill(); };
    if (kind) { fig(W * 0.36, 1.25, "#7a2e48"); fig(W * 0.66, 0.85, "#6f97cc"); } else { fig(W * 0.5, 1.1, "#5a6a4a"); } });
}
function calendarTex() {
  return ctex(192, 256, (g, W, H) => { g.fillStyle = "#f4efe4"; g.fillRect(0, 0, W, H); g.fillStyle = "#b8312f"; g.fillRect(0, 0, W, 54); g.fillStyle = "#fff"; g.font = "800 30px Arial"; g.textAlign = "center"; g.fillText("DESEMBER", W / 2, 38);
    g.font = "600 15px Arial"; g.fillStyle = "#333"; for (let d = 0; d < 31; d++) { const c = d % 7, r = Math.floor(d / 7); g.fillStyle = c === 0 ? "#b8312f" : "#333"; g.fillText(String(d + 1), 18 + c * 26, 84 + r * 34); } g.strokeStyle = "#b8312f"; g.lineWidth = 3; g.beginPath(); g.arc(18 + 3 * 26, 84 + 1 * 34 - 5, 13, 0, 7); g.stroke(); });
}

export function buildHorror(scene) {
  reseed(31); const H = {};
  scene.fog = new THREE.Fog("#090b1a", 5, 22);
  H.dome = skyDome([[0, "#03040f"], [0.45, "#0a1030"], [0.7, "#1a2350"], [1, "#2e3260"]], true); scene.add(H.dome);
  H.hemi = new THREE.HemisphereLight("#5a6fb0", "#120e18", 0.55); scene.add(H.hemi);

  // ---------------- shell
  const wallTex = plasterTex("#8fa3a0", 1, 1, 0.05); // faded green-grey Indonesian house paint
  const floorT = tileTex("#c9b79a", "#bba98a", "#8a7a60", 2, 6, 6, 256); // 40 cm ceramic tiles
  scene.add(at(floor(6.4, 6.0, floorT), 0, 0.0, 0));
  scene.add(at(box(6.4, 0.06, 6.0, "#d8d4c8", { out: false }), 0, ROOM.ceil + 0.03, 0));
  { const back = wallWithHoles(6.4, ROOM.ceil, [[WIN.x, WIN.y0, WIN.w, WIN.y1 - WIN.y0]], wallTex); back.position.set(0, 0, ROOM.z0 - 0.14); scene.add(back); }
  { const front = wallWithHoles(6.4, ROOM.ceil, [], wallTex); front.position.set(0, 0, ROOM.z1); scene.add(front); }
  { const left = wallWithHoles(6.0, ROOM.ceil, [], wallTex); left.rotation.y = Math.PI / 2; left.position.set(ROOM.x0 - 0.14, 0, 0); scene.add(left); }
  { const right = wallWithHoles(6.0, ROOM.ceil, [[DOOR.z, 0, DOOR.w, DOOR.h]], wallTex); right.rotation.y = -Math.PI / 2; right.position.set(ROOM.x1 + 0.14, 0, 0); scene.add(right); }
  // skirting boards + ceiling cornice
  for (const [x, z, w, d] of [[0, ROOM.z0 + 0.03, 6.4, 0.06], [0, ROOM.z1 - 0.03, 6.4, 0.06], [ROOM.x0 + 0.03, 0, 0.06, 6.0]]) scene.add(at(box(w, 0.12, d, "#e4ddcc", { r: 0.01 }), x, 0.06, z));
  for (const [z0, z1] of [[-3.0, DOOR.z - DOOR.w / 2], [DOOR.z + DOOR.w / 2, 3.0]]) scene.add(at(box(0.06, 0.12, z1 - z0, "#e4ddcc", { r: 0.01 }), ROOM.x1 - 0.03, 0.06, (z0 + z1) / 2));
  // door frame (architrave)
  for (const s of [-1, 1]) scene.add(at(box(0.08, DOOR.h + 0.05, 0.1, woodLt, { r: 0.01 }), ROOM.x1 - 0.04, (DOOR.h + 0.05) / 2, DOOR.z + s * (DOOR.w / 2 + 0.05)));
  scene.add(at(box(0.08, 0.1, DOOR.w + 0.2, woodLt, { r: 0.01 }), ROOM.x1 - 0.04, DOOR.h + 0.05, DOOR.z));

  // ---------------- door (pivot at the hinge, opens into the room with negative angle)
  { const pv = new THREE.Group(); pv.position.set(ROOM.x1 - 0.05, 0, DOOR.hingeZ); const L = DOOR.w - 0.03;
    const panel = box(0.045, DOOR.h - 0.02, L, "#8a5634", { r: 0.008 }); panel.position.set(0, (DOOR.h - 0.02) / 2, L / 2); pv.add(panel);
    for (const [y, h] of [[0.55, 0.7], [1.5, 0.8]]) { const ins = box(0.02, h, L - 0.24, "#7a4a2c", { r: 0.01, t: 0.004 }); ins.position.set(-0.03, y, L / 2); pv.add(ins); }
    const knob = sph(0.035, "#d9b25a", { metal: 0.6, rough: 0.35, out: false }); knob.position.set(-0.07, 1.0, L - 0.08); pv.add(knob);
    const plate = box(0.01, 0.16, 0.05, "#c9a24a", { out: false, metal: 0.5 }); plate.position.set(-0.03, 1.0, L - 0.08); pv.add(plate);
    scene.add(pv); H.door = pv; }

  // ---------------- hallway
  { const hw = plasterTex("#b9a98a", 1, 1, 0.05);
    scene.add(at(floor(2.2, 6.4, tileTex("#a89a80", "#998b72", "#6a5e4a", 2, 4, 10, 256)), 4.3, 0.0, -1.0));
    scene.add(at(box(2.2, 0.06, 6.4, "#cfc8b8", { out: false }), 4.3, HALL.ceil + 0.03, -1.0));
    { const far = wallWithHoles(6.4, HALL.ceil, [], hw); far.rotation.y = -Math.PI / 2; far.position.set(HALL.x1 + 0.14, 0, -1.0); scene.add(far); }
    for (const z of [HALL.z0 - 0.14, HALL.z1]) { const w = wallWithHoles(2.2, HALL.ceil, [], hw); w.position.set(4.3, 0, z); scene.add(w); }
    // hallway props: framed photo, side table with vase, bulb on a cord, a shoe rack
    const fr = box(0.04, 0.62, 0.5, woodDk, { r: 0.01 }); scene.add(at(fr, HALL.x1 - 0.03, 1.55, -1.0)); scene.add(at(plane(0.42, 0.54, photoTex(0)), HALL.x1 - 0.06, 1.55, -1.0, -Math.PI / 2));
    scene.add(at(box(0.4, 0.04, 0.8, woodLt, { r: 0.01 }), HALL.x1 - 0.25, 0.78, 0.4)); for (const [dx, dz] of [[-0.15, -0.35], [0.15, -0.35], [-0.15, 0.35], [0.15, 0.35]]) scene.add(at(box(0.04, 0.76, 0.04, woodDk, { r: 0.01 }), HALL.x1 - 0.25 + dx, 0.38, 0.4 + dz));
    scene.add(at(rcyl(0.06, 0.1, 0.26, "#6a8a9a"), HALL.x1 - 0.25, 0.93, 0.5));
    scene.add(at(box(0.36, 0.5, 0.9, woodDk, { r: 0.02 }), HALL.x1 - 0.2, 0.25, -2.9));
    scene.add(at(rcyl(0.008, 0.008, 0.28, "#222", { out: false }), HALL.bulb.x, HALL.ceil - 0.14, HALL.bulb.z));
    H.bulb = sph(0.07, "#fff1c4", { out: false, emissive: "#ffd88a", ei: 2.5 }); H.bulb.position.copy(HALL.bulb); scene.add(H.bulb);
    H.bulbGlow = glow(0xffcf80, 1.4, 0.8); H.bulbGlow.position.copy(HALL.bulb); scene.add(H.bulbGlow);
    const L = H.hallLight = new THREE.PointLight("#ffc979", 9, 9, 1.6); L.position.copy(HALL.bulb).add(new THREE.Vector3(0, -0.12, 0)); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.002; L.shadow.radius = 4; scene.add(L);
    // invisible shadow caster: someone walking in the hallway (shadow only, never seen)
    const caster = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.1, 4, 10), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); caster.castShadow = true; caster.visible = false; scene.add(caster); H.caster = caster;
  }

  // ---------------- window, moon, curtains
  { const fr = (w, h) => box(w, h, 0.12, "#e8e2d2", { r: 0.01 });
    for (const s of [-1, 1]) scene.add(at(fr(0.08, WIN.y1 - WIN.y0 + 0.08), WIN.x + s * (WIN.w / 2 + 0.0), (WIN.y0 + WIN.y1) / 2, ROOM.z0 - 0.07));
    for (const y of [WIN.y0, WIN.y1]) scene.add(at(fr(WIN.w + 0.08, 0.08), WIN.x, y, ROOM.z0 - 0.07));
    scene.add(at(fr(0.05, WIN.y1 - WIN.y0), WIN.x, (WIN.y0 + WIN.y1) / 2, ROOM.z0 - 0.07)); // mullion
    scene.add(at(box(WIN.w + 0.3, 0.05, 0.22, "#e8e2d2", { r: 0.01 }), WIN.x, WIN.y0 - 0.03, ROOM.z0 + 0.04)); // sill
    // iron trellis (teralis) outside the window
    for (let i = 1; i < 6; i++) scene.add(at(box(0.02, WIN.y1 - WIN.y0, 0.02, "#2a2a30", { out: false }), WIN.x - WIN.w / 2 + i * WIN.w / 6, (WIN.y0 + WIN.y1) / 2, ROOM.z0 - 0.2));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w, WIN.y1 - WIN.y0), new THREE.MeshBasicMaterial({ color: 0x9fb6ff, transparent: true, opacity: 0.12, depthWrite: false })); at(glass, WIN.x, (WIN.y0 + WIN.y1) / 2, ROOM.z0 - 0.1); scene.add(glass);
    // outside: garden wall + banana tree silhouettes + moon
    const outside = ctex(512, 256, (g, W, Hh) => { const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, "#0b1336"); gr.addColorStop(1, "#24305e"); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); g.fillStyle = "#fff6dc"; g.beginPath(); g.arc(W * 0.62, Hh * 0.28, 26, 0, 7); g.fill(); g.fillStyle = "rgba(200,215,255,.18)"; g.beginPath(); g.arc(W * 0.62, Hh * 0.28, 60, 0, 7); g.fill();
      g.fillStyle = "#070a1c"; g.fillRect(0, Hh * 0.78, W, Hh); for (let i = 0; i < 6; i++) { const x = 40 + i * 90 + rnd() * 30; g.fillRect(x, Hh * 0.35, 6, Hh); for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + (k % 2 ? 30 : -30), Hh * 0.35 + k * 10, 42, 12, (k % 2 ? 0.5 : -0.5), 0, 7); g.fill(); } } });
    scene.add(at(plane(5, 2.6, outside, { basic: true, fog: false }), WIN.x, 1.7, ROOM.z0 - 1.6));
    H.curtains = [];
    for (const s of [-1, 1]) { const ct = ctex(64, 256, (g, W, Hh) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#6a7fa8" : "#5a6e96"; g.fillRect(i * 8, 0, 8, Hh); } g.fillStyle = "rgba(255,255,255,.08)"; for (let y = 0; y < Hh; y += 24) g.fillRect(0, y, W, 3); });
      const geo = new THREE.PlaneGeometry(0.55, 1.75, 8, 8); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ct, roughness: 1, side: THREE.DoubleSide })); m.castShadow = true; m.position.set(WIN.x + s * (WIN.w / 2 + 0.12), 1.47, ROOM.z0 + 0.12); scene.add(m); H.curtains.push({ m, base: geo.attributes.position.array.slice(), s }); }
    scene.add(at(rcyl(0.015, 0.015, 2.0, "#c9a24a", { out: false }), WIN.x, 2.38, ROOM.z0 + 0.14)); H.curtainRod = true;
    // moonlight through the window: a spot light from outside + a visible shaft
    const moon = H.moon = new THREE.SpotLight("#9db6ff", 40, 16, 0.42, 0.6, 1.2); moon.position.set(WIN.x + 0.6, 3.6, ROOM.z0 - 3.2); moon.target.position.set(0.9, 0, -0.6); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.bias = -0.0008; scene.add(moon, moon.target);
    const sh = shaft(0xa9c0ff, 1.0, 3.6, 0.1); sh.position.set(WIN.x, 2.2, ROOM.z0 + 0.1); sh.rotation.x = -0.75; scene.add(sh); H.shaft = sh;
  }

  // ---------------- BED (wooden, tall legs, open underneath)
  { const cx = (BED.x0 + BED.x1) / 2, cz = (BED.z0 + BED.z1) / 2, L = BED.x1 - BED.x0, Wd = BED.z1 - BED.z0;
    const legs = [[BED.x0 + 0.06, BED.z0 + 0.06], [BED.x1 - 0.06, BED.z0 + 0.06], [BED.x0 + 0.06, BED.z1 - 0.06], [BED.x1 - 0.06, BED.z1 - 0.06]];
    for (const [x, z] of legs) { scene.add(at(rcyl(0.05, 0.04, BED.clear, woodDk), x, BED.clear / 2, z)); scene.add(at(tor(0.05, 0.012, woodLt), x, BED.clear - 0.08, z, 0, Math.PI / 2)); }
    for (const z of [BED.z0 + 0.04, BED.z1 - 0.04]) scene.add(at(box(L, BED.rail - BED.clear, 0.07, wood, { r: 0.015 }), cx, (BED.clear + BED.rail) / 2, z));
    for (const x of [BED.x0 + 0.04, BED.x1 - 0.04]) scene.add(at(box(0.07, BED.rail - BED.clear, Wd, wood, { r: 0.015 }), x, (BED.clear + BED.rail) / 2, cz));
    H.slats = []; for (let i = 0; i < 9; i++) { const sl = at(box(0.08, 0.025, Wd - 0.1, woodLt, { out: false }), BED.x0 + 0.15 + i * (L - 0.3) / 8, BED.rail - 0.03, cz); scene.add(sl); H.slats.push(sl); } // slats seen from below
    { const mt = at(box(L - 0.08, BED.top - BED.rail, Wd - 0.06, "#e9e4d6", { r: 0.06 }), cx, (BED.rail + BED.top) / 2, cz); scene.add(mt); H.mattress = mt; } // mattress
    // headboard with carved arch + footboard
    const hb = box(0.08, 1.55, Wd + 0.1, wood, { r: 0.02 }); scene.add(at(hb, BED.x0 - 0.02, 0.78, cz));
    scene.add(at(tor(0.38, 0.03, woodLt, { seg: 32 }), BED.x0 + 0.03, 1.2, cz, Math.PI / 2));
    for (const s of [-1, 1]) scene.add(at(rcyl(0.06, 0.06, 1.7, woodDk), BED.x0 - 0.02, 0.85, cz + s * (Wd / 2 + 0.05)), at(sph(0.08, woodLt), BED.x0 - 0.02, 1.74, cz + s * (Wd / 2 + 0.05)));
    scene.add(at(box(0.07, 0.42, Wd + 0.06, wood, { r: 0.02 }), BED.x1 - 0.02, BED.top + 0.08, cz));
    for (const s of [-1, 1]) scene.add(at(rcyl(0.05, 0.05, 1.12, woodDk), BED.x1 - 0.02, 0.56, cz + s * (Wd / 2 + 0.03)), at(sph(0.07, woodLt), BED.x1 - 0.02, 1.15, cz + s * (Wd / 2 + 0.03)));
    // pillow, bolster (guling), batik blanket (hides the child's legs when he lies in bed)
    const pillow = sph(0.3, "#f3efe4"); pillow.scale.set(0.8, 0.32, 1.25); scene.add(at(pillow, BED.x0 + 0.36, BED.top + 0.08, cz));
    const guling = rcyl(0.12, 0.12, 1.0, "#f0e6d0", { r: 0.1 }); guling.rotation.z = Math.PI / 2; scene.add(at(guling, BED.x0 + 0.95, BED.top + 0.11, BED.z0 + 0.22));
    const bl = box(1.45, 0.12, Wd + 0.12, "#3d5a8a", { r: 0.05, map: batikTex() }); scene.add(at(bl, BED.x1 - 0.78, BED.top + 0.05, cz)); H.blanket = bl;
    // blanket overhang on the open side (short, so the under-bed view stays open)
    scene.add(at(box(1.45, 0.16, 0.03, "#36507c", { r: 0.01, map: batikTex() }), BED.x1 - 0.78, BED.top - 0.06, BED.z1 + 0.06));
    // under-bed clutter against the back wall (not in the hiding spots)
    scene.add(at(box(0.42, 0.16, 0.26, "#b6553a", { r: 0.02 }), BED.x0 + 0.5, 0.08, BED.z0 + 0.15));
    scene.add(at(box(0.3, 0.12, 0.22, "#d9c38a", { r: 0.02 }), BED.x0 + 1.25, 0.06, BED.z0 + 0.14));
  }
  // slippers in front of the bed foot
  for (const s of [-1, 1]) { const sl = box(0.11, 0.035, 0.26, "#2f6f6a", { r: 0.015 }); scene.add(at(sl, -0.82 + s * 0.08, 0.018, -1.25, 0.25 * s)); }

  // ---------------- PENDULUM WALL CLOCK (hero prop)
  { const C = new THREE.Group(); C.position.set(CLOCK.x, CLOCK.y, CLOCK.z);
    C.add(at(box(0.56, 1.05, 0.14, woodDk, { r: 0.03 }), 0, -0.25, 0));
    C.add(at(box(0.66, 0.1, 0.18, wood, { r: 0.03 }), 0, 0.3, 0.01)); // crown
    const crest = tor(0.12, 0.025, woodLt, { seg: 24 }); C.add(at(crest, 0, 0.42, 0.02));
    C.add(at(box(0.6, 0.08, 0.17, wood, { r: 0.03 }), 0, -0.8, 0.01));
    for (const s of [-1, 1]) C.add(at(rcyl(0.025, 0.025, 1.0, woodLt), s * 0.26, -0.25, 0.07));
    const face = makeClockFace(0.2, "#d6b04a", true); face.group.position.set(0, 0.06, 0.075); C.add(face.group); H.clockHands = face.hands;
    // pendulum window + pendulum
    C.add(at(box(0.36, 0.5, 0.01, "#1c1418", { out: false }), 0, -0.45, 0.065));
    const pend = new THREE.Group(); pend.position.set(0, -0.2, 0.08); pend.add(at(box(0.012, 0.42, 0.01, "#c9a24a", { out: false, metal: 0.6 }), 0, -0.21, 0)); const bob = rcyl(0.07, 0.07, 0.02, "#e0b84a", { metal: 0.7, rough: 0.3 }); bob.rotation.x = Math.PI / 2; pend.add(at(bob, 0, -0.42, 0.01)); C.add(pend); H.pendulum = pend;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.5), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.1, depthWrite: false })); gl.position.set(0, -0.45, 0.1); C.add(gl);
    scene.add(C); H.clock = C; }

  // ---------------- nightstand + lamp
  { const x = -0.6, z = -2.68; scene.add(at(box(0.5, 0.6, 0.44, wood, { r: 0.03 }), x, 0.3, z)); scene.add(at(box(0.44, 0.18, 0.02, woodLt, { r: 0.01 }), x, 0.42, z + 0.22)); scene.add(at(sph(0.02, "#d9b25a", { out: false }), x, 0.42, z + 0.24));
    scene.add(at(rcyl(0.07, 0.09, 0.05, "#c9a24a"), x - 0.06, 0.625, z), at(rcyl(0.012, 0.012, 0.26, "#c9a24a", { out: false }), x - 0.06, 0.78, z));
    H.lampShade = rcyl(0.09, 0.15, 0.17, "#f2d9a8", { emissive: "#ffb45a", ei: 0.8 }); scene.add(at(H.lampShade, x - 0.06, 0.96, z));
    H.lamp = new THREE.PointLight("#ffb062", 2.2, 5, 1.8); H.lamp.position.set(x - 0.06, 0.92, z + 0.1); H.lamp.castShadow = true; H.lamp.shadow.mapSize.set(512, 512); H.lamp.shadow.bias = -0.003; scene.add(H.lamp);
    H.lampGlow = glow(0xffb45a, 0.9, 0.55); H.lampGlow.position.set(x - 0.06, 0.95, z); scene.add(H.lampGlow);
    scene.add(at(box(0.16, 0.03, 0.12, "#3a6a8a", { r: 0.01 }), x + 0.13, 0.615, z + 0.05)); // book
    const cup = rcyl(0.04, 0.035, 0.09, "#e9e4d6"); scene.add(at(cup, x + 0.14, 0.675, z + 0.06)); }

  // ---------------- wardrobe (right-back corner) with a mirror
  { const x = 2.62, z = -2.62; scene.add(at(box(1.0, 2.15, 0.62, wood, { r: 0.03 }), x, 1.075, z)); scene.add(at(box(1.06, 0.08, 0.66, woodDk, { r: 0.02 }), x, 2.17, z));
    scene.add(at(box(0.02, 1.9, 0.02, woodDk, { out: false }), x, 1.08, z + 0.32));
    const mir = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 1.2), new THREE.MeshStandardMaterial({ color: "#7d8fb5", metalness: 0.9, roughness: 0.15 })); at(mir, x - 0.25, 1.2, z + 0.315); scene.add(mir);
    for (const s of [-1, 1]) scene.add(at(sph(0.025, "#d9b25a", { out: false }), x + s * 0.06, 1.1, z + 0.33));
    scene.add(at(box(0.5, 0.3, 0.4, "#b8a37a", { r: 0.03 }), x + 0.1, 2.36, z)); }

  // ---------------- desk, chair, school bag, books (front-left)
  { const x = -2.55, z = 1.7; scene.add(at(box(1.1, 0.05, 0.6, woodLt, { r: 0.015 }), x, 0.74, z)); for (const [dx, dz] of [[-0.5, -0.26], [0.5, -0.26], [-0.5, 0.26], [0.5, 0.26]]) scene.add(at(box(0.05, 0.72, 0.05, wood, { r: 0.01 }), x + dx, 0.36, z + dz));
    for (let i = 0; i < 5; i++) scene.add(at(box(0.05, 0.22 + (i % 2) * 0.04, 0.17, ["#b8312f", "#3a6a8a", "#e0b84a", "#5a8a4a", "#6a4a8a"][i], { r: 0.01 }), x - 0.45 + i * 0.06, 0.88, z - 0.15));
    scene.add(at(box(0.3, 0.02, 0.22, "#f4efe4", { r: 0.005, out: false }), x + 0.15, 0.775, z));
    const ch = grp(at(box(0.42, 0.05, 0.42, wood, { r: 0.015 }), 0, 0.45, 0), at(box(0.42, 0.5, 0.04, wood, { r: 0.015 }), 0, 0.72, 0.2), ...[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([a, b]) => at(box(0.04, 0.45, 0.04, woodDk, { r: 0.01 }), a, 0.225, b))); ch.position.set(x + 0.3, 0, z - 0.28); ch.rotation.y = 0.4; scene.add(ch);
    const bag = box(0.3, 0.36, 0.14, "#c8402f", { r: 0.05 }); scene.add(at(bag, x + 0.3, 0.65, z - 0.13, 0.4));
    // shelf + family photo above the desk on the left wall
    scene.add(at(box(0.22, 0.03, 0.9, woodLt, { r: 0.01 }), ROOM.x0 + 0.11, 1.55, z));
    for (let i = 0; i < 4; i++) scene.add(at(box(0.15, 0.2, 0.05, ["#e0b84a", "#3a6a8a", "#b8312f", "#5a8a4a"][i], { r: 0.01 }), ROOM.x0 + 0.1, 1.67, z - 0.3 + i * 0.07));
    const toy = grp(at(box(0.16, 0.1, 0.09, "#d9a020", { r: 0.02 }), 0, 0.07, 0), ...[[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]].map(([a, b]) => at(rcyl(0.025, 0.025, 0.02, "#222", { out: false }), a, 0.025, b))); toy.position.set(ROOM.x0 + 0.1, 1.57, z + 0.3); scene.add(toy);
    const pf = box(0.03, 0.46, 0.38, woodDk, { r: 0.01 }); scene.add(at(pf, ROOM.x0 + 0.02, 2.15, z)); scene.add(at(plane(0.32, 0.4, photoTex(1)), ROOM.x0 + 0.045, 2.15, z, Math.PI / 2)); }

  // ---------------- rug, ball, toy box, calendar, switch, ceiling fan, ceiling lamp (off)
  { const rug = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ map: carpetTex("#8a3a3a", "#c9a24a", "#5a2020", 2, 2), roughness: 1 })); rug.scale.set(1.25, 0.85, 1); rug.rotation.x = -Math.PI / 2; rug.position.set(0.4, 0.006, -0.2); rug.receiveShadow = true; scene.add(rug);
    const ball = sph(0.12, "#e0503a"); scene.add(at(ball, 1.1, 0.12, 0.6)); scene.add(at(tor(0.12, 0.012, "#f4efe4", { seg: 24 }), 1.1, 0.12, 0.6, 0.6));
    scene.add(at(box(0.6, 0.4, 0.4, "#5a8a8a", { r: 0.03 }), -0.7, 0.2, 2.55)); scene.add(at(sph(0.1, "#e0b84a"), -0.85, 0.48, 2.55)); scene.add(at(box(0.12, 0.2, 0.12, "#b8312f", { r: 0.02 }), -0.55, 0.5, 2.5));
    scene.add(at(plane(0.32, 0.42, calendarTex()), ROOM.x1 - 0.01, 1.6, 0.6, -Math.PI / 2));
    scene.add(at(box(0.02, 0.12, 0.08, "#f4efe4", { r: 0.01 }), ROOM.x1 - 0.01, 1.25, DOOR.z + DOOR.w / 2 + 0.25));
    const fan = new THREE.Group(); fan.position.set(0, ROOM.ceil - 0.02, -0.3); fan.add(at(rcyl(0.02, 0.02, 0.35, "#e9e4d6", { out: false }), 0, -0.17, 0)); fan.add(at(rcyl(0.11, 0.09, 0.1, "#e9e4d6"), 0, -0.38, 0));
    const blades = new THREE.Group(); blades.position.y = -0.4; for (let i = 0; i < 3; i++) { const b = box(0.62, 0.012, 0.13, "#d8d0bc", { r: 0.005 }); b.position.x = 0.38; const a = new THREE.Group(); a.rotation.y = i * Math.PI * 2 / 3; a.add(b); blades.add(a); } fan.add(blades); scene.add(fan); H.fanBlades = blades;
    scene.add(at(rcyl(0.18, 0.22, 0.08, "#f4efe4", { out: false }), -1.2, ROOM.ceil - 0.04, 1.2));
  }
  // dust motes in the moon shaft
  { const n = 140, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = 0.2 + rnd() * 2.2; p[i * 3 + 1] = 0.2 + rnd() * 2.4; p[i * 3 + 2] = -2.8 + rnd() * 2.6; } g.setAttribute("position", new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xc8d6ff, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false })); scene.add(m); H.dust = m; H.dustBase = p.slice(); }
  return H;
}
export { setHands };
