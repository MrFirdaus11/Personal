// TAXI world: a night road outside town + the taxi (cut-away-free: a real shell with glass) + a roadside warung.
// The CAR NEVER MOVES: it sits at the origin facing -z (right-hand drive: driver on +x). The world scrolls past it:
// d = distance driven (m); road textures offset by d, repeating props wrap, unique props sit at road coordinate s (z = d - s).
// CAR (metres, y up): body x -1.1..1.1, z -2.75 (front bumper)..2.55 (rear); floor 0.22; seat cushions top 0.55 (rear 0.52);
//   belt line (window bottom) 0.95; roof underside 1.78. Windshield (y0.95,z-1.65)->(y1.78,z-1.1); rear glass (y1.78,z1.25)->(y0.95,z1.75).
//   DRIVER hip (0.5, 0.55, -0.3); PASSENGER (rear left) hip (-0.5, 0.5, 0.92). Mirror (0, 1.66, -1.05). Phone (0.1, 1.08, -1.2).
// ROAD: asphalt x -1.8..5.4 (centre line x 1.8; we drive in the left lane), left shoulder x < -1.8, right shoulder x > 5.4.
import { THREE, box, sph, rcyl, tor, at, grp, ctex, plane, textTex, glow, floor, skyDome, reseed, rnd } from "./lib.js";

export const CAR = { hw: 1.1, floor: 0.22, seat: 0.55, rseat: 0.52, belt: 0.95, roof: 1.78, zf: -2.75, zr: 2.55 };
export const DRIVER_HIP = [0.5, 0.55, -0.3], PASS_HIP = [-0.5, 0.5, 0.92];
export const MIRROR = [0, 1.66, -1.05], PHONE = [0.1, 1.08, -1.2], RADIO = [0, 0.8, -1.118], METER = [-0.22, 0.99, -1.32];
export const ROAD = { x0: -1.8, x1: 5.4, cx: 1.8 };
export const WARUNG_X = 8.2, PICK_X = -2.7;
const WRAP = 120, ZN = -90; // repeating props live in z in [ZN, ZN + WRAP]

function asphaltTex() {
  return ctex(512, 1024, (g, W, H) => { g.fillStyle = "#34343c"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { const v = 40 + rnd() * 40; g.fillStyle = `rgba(${v},${v},${v + 6},${0.35 + rnd() * 0.4})`; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 3, 2 + rnd() * 3); }
    for (let i = 0; i < 7; i++) { g.strokeStyle = "rgba(20,20,26,.5)"; g.lineWidth = 2 + rnd() * 3; g.beginPath(); let x = rnd() * W, y = rnd() * H; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 60; y += rnd() * 60; g.lineTo(x, y); } g.stroke(); }
    // edge lines (solid white) + dashed centre line; texture spans x -1.8..5.4 (7.2 m) and 16 m of road
    const px = (x) => ((x + 1.8) / 7.2) * W;
    g.fillStyle = "#d8d6cc"; g.fillRect(px(-1.65), 0, 7, H); g.fillRect(px(5.25) - 7, 0, 7, H);
    g.fillStyle = "#e8d070"; for (let k = 0; k < 2; k++) g.fillRect(px(1.8) - 5, k * H / 2 + H * 0.1, 10, H * 0.25);
  }, 1, 1);
}
function dirtTex(a, b) {
  return ctex(256, 256, (g, W, H) => { g.fillStyle = a; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? b : "rgba(0,0,0,.25)"; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 4, 2 + rnd() * 6); } }, 1, 1);
}
function frostTex() {
  return ctex(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); const gr = g.createRadialGradient(W / 2, H / 2, W * 0.15, W / 2, H / 2, W * 0.72); gr.addColorStop(0, "rgba(220,235,255,0.05)"); gr.addColorStop(1, "rgba(225,240,255,0.85)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(240,250,255,.45)"; g.lineWidth = 0.8; for (let i = 0; i < 160; i++) { const a = rnd() * 6.28, r = W * (0.36 + rnd() * 0.16), x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r, L = 3 + rnd() * 6; for (let k = 0; k < 3; k++) { const b = k * 1.047 + a; g.beginPath(); g.moveTo(x - Math.cos(b) * L, y - Math.sin(b) * L); g.lineTo(x + Math.cos(b) * L, y + Math.sin(b) * L); g.stroke(); } } }, 1, 1);
}
// a glass sheet from a 2D outline (u along z, v = y) at x
function sideGlass(x, pts, mat) {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) s.lineTo(p[0], p[1]); s.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat); m.rotation.y = -Math.PI / 2; m.position.x = x; return m; // local x -> world z
}
function slab(p0, p1, w, mat) { // a flat sheet between two points in the y-z plane, width w along x
  const dy = p1[1] - p0[1], dz = p1[0] - p0[0], L = Math.hypot(dy, dz); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, L), mat);
  m.position.set(0, (p0[1] + p1[1]) / 2, (p0[0] + p1[0]) / 2); m.rotation.x = Math.atan2(dz, dy); return m;
}

function buildCar(H, opts = {}) {
  const SD = !!opts.splitDoor; // Part 2: the driver's (+x) front door is its own hinged group (H.door)
  const RD = SD && !!opts.rearDoor; // Part 3: the rear (+x) door is hinged too (H.rdoor); opts.knobs: door lock knobs (H.knobs)
  const car = new THREE.Group(); H.car = car;
  const paint = "#2f6b4f", paintDk = "#1f4a37", trim = "#1a1a20", seatC = "#4c4c5a", dashC = "#26262c";
  // ---------- lower shell (hollow cabin between z -1.65..1.75)
  car.add(at(box(2.2, 0.62, 1.1, paint, { r: 0.12 }), 0, 0.59, -2.2)); // hood block
  car.add(at(box(2.2, 0.6, 0.8, paint, { r: 0.12 }), 0, 0.6, 2.15)); // trunk block
  for (const s of [-1, 1]) if (!(SD && s > 0)) car.add(at(box(0.07, 0.68, 3.45, paint, { r: 0.03 }), s * 1.065, 0.6, 0.05)); // doors
  if (SD && !RD) car.add(at(box(0.07, 0.68, 1.475, paint, { r: 0.03 }), 1.065, 0.6, 1.0375)); // rear door (+x)
  car.add(at(box(2.1, 0.1, 3.45, "#1d1d22", { r: 0.02, out: false }), 0, 0.22, 0.05)); // floor pan
  car.add(at(box(2.2, 0.16, 0.18, "#bfc3c8", { r: 0.06 }), 0, 0.4, -2.78)); car.add(at(box(2.2, 0.16, 0.18, "#bfc3c8", { r: 0.06 }), 0, 0.4, 2.58)); // bumpers
  // yellow side stripe + door seams + handles
  for (const s of [-1, 1]) { if (SD && s > 0) { car.add(at(box(0.012, 0.07, 0.95, "#f2c430", { out: false }), 1.105, 0.72, -2.125)); if (RD) car.add(at(box(0.012, 0.07, 0.65, "#f2c430", { out: false }), 1.105, 0.72, 2.075)); else car.add(at(box(0.012, 0.07, 2.1, "#f2c430", { out: false }), 1.105, 0.72, 1.35)); } else car.add(at(box(0.012, 0.07, 5.0, "#f2c430", { out: false }), s * 1.105, 0.72, -0.1)); car.add(at(box(0.012, 0.6, 0.012, paintDk, { out: false }), s * 1.105, 0.62, 0.3)); for (const z of (SD && s > 0 ? (RD ? [] : [0.95]) : [-0.35, 0.95])) car.add(at(box(0.03, 0.04, 0.18, "#c8ccd2", { r: 0.01 }), s * 1.11, 0.86, z)); }
  // grille + headlights + plate
  car.add(at(box(1.1, 0.18, 0.04, "#18181c", { r: 0.02 }), 0, 0.62, -2.76));
  H.heads = []; for (const s of [-1, 1]) { const hl = at(box(0.42, 0.16, 0.06, "#fff6d8", { emissive: "#fff0c0", ei: 1.4, r: 0.04 }), s * 0.72, 0.66, -2.77); car.add(hl); const g = glow(0xfff0c0, 1.3, 0.75); g.position.set(s * 0.72, 0.66, -2.84); car.add(g); H.heads.push(g); }
  H.tails = []; for (const s of [-1, 1]) { const tl = at(box(0.36, 0.14, 0.05, "#a01818", { emissive: "#ff2a1a", ei: 0.5, r: 0.03 }), s * 0.75, 0.74, 2.57); car.add(tl); const g = glow(0xff3020, 0.5, 0.35); g.position.set(s * 0.75, 0.74, 2.64); car.add(g); H.tails.push({ m: tl, g }); }
  car.add(at(plane(0.5, 0.13, textTex("B 1123 TK", "#f2f2ee", "#111", 512, 128, { size: 70, border: "#111", bw: 6 }), { basic: true }), 0, 0.42, 2.68, Math.PI));
  car.add(at(plane(0.5, 0.13, textTex("B 1123 TK", "#f2f2ee", "#111", 512, 128, { size: 70, border: "#111", bw: 6 }), { basic: true }), 0, 0.42, -2.88));
  // wheels
  H.wheels = []; for (const [x, z] of [[-1.07, -1.85], [1.07, -1.85], [-1.07, 1.7], [1.07, 1.7]]) { const w = new THREE.Group(); w.add(at(rcyl(0.32, 0.32, 0.24, "#15151a", { r: 0.05 }), 0, 0, 0, 0, 0, Math.PI / 2)); w.add(at(rcyl(0.17, 0.17, 0.25, "#9aa0a8", { r: 0.02 }), 0, 0, 0, 0, 0, Math.PI / 2)); for (let i = 0; i < 5; i++) { const sp = at(box(0.26, 0.04, 0.04, "#6a7078", { out: false }), x > 0 ? 0.13 : -0.13, 0, 0); sp.rotation.x = i * Math.PI * 2 / 5; w.add(sp); } w.position.set(x, 0.32, z); car.add(w); H.wheels.push(w); }
  // ---------- pillars, roof, sign
  const pil = (p0, p1, x) => { const dy = p1[1] - p0[1], dz = p1[0] - p0[0], L = Math.hypot(dy, dz); const b = at(box(0.08, L + 0.06, 0.09, paint, { r: 0.03 }), x, (p0[1] + p1[1]) / 2, (p0[0] + p1[0]) / 2); b.rotation.x = Math.atan2(dz, dy); car.add(b); };
  for (const s of [-1, 1]) { pil([-1.65, 0.95], [-1.1, 1.78], s * 1.05); pil([0.3, 0.95], [0.3, 1.78], s * 1.07); pil([1.75, 0.95], [1.25, 1.78], s * 1.05); }
  car.add(at(box(2.14, 0.07, 2.42, paint, { r: 0.04 }), 0, 1.815, 0.08)); // roof
  car.add(at(box(2.0, 0.02, 2.3, "#5a5a62", { out: false, r: 0.005 }), 0, 1.772, 0.08)); // headliner
  car.add(at(box(0.62, 0.2, 0.24, "#f2c430", { emissive: "#ffcc33", ei: 0.9, r: 0.05 }), 0, 1.95, 0.0));
  for (const r of [0, Math.PI]) car.add(at(plane(0.5, 0.13, textTex("TAKSI", null, "#1a1a1a", 512, 128, { size: 100 }), { basic: true, transparent: true }), 0, 1.95, r ? 0.125 : -0.125, r ? 0 : Math.PI));
  // ---------- glass (transparent; frost overlay ramps up with the cold)
  const gm = H.glassMat = new THREE.MeshStandardMaterial({ color: "#a8c4d8", transparent: true, opacity: 0.14, roughness: 0.1, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const fm = H.frostMat = new THREE.MeshBasicMaterial({ map: frostTex(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (const mat of [gm, fm]) {
    const off = mat === fm ? 0.004 : 0;
    if (mat === gm) { const ws = slab([-1.65, 0.95], [-1.1, 1.78], 2.08, mat); car.add(ws); }
    const rs = slab([1.75, 0.95], [1.25, 1.78], 2.08, mat); rs.position.z += off; car.add(rs);
    for (const s of [-1, 1]) { if (SD && s > 0) { if (!RD) car.add(sideGlass(1.06 - off, [[0.3, 0.95], [0.3, 1.78], [1.25, 1.78], [1.75, 0.95]], mat)); continue; } car.add(sideGlass(s * (1.06 - off), [[-1.65, 0.95], [-1.1, 1.78], [1.25, 1.78], [1.75, 0.95]], mat)); }
  }
  // ---------- interior
  car.add(at(box(2.1, 0.36, 0.55, dashC, { r: 0.08 }), 0, 0.78, -1.42)); // dashboard
  car.add(at(box(2.06, 0.06, 0.5, "#1e1e24", { r: 0.03 }), 0, 0.96, -1.45)); // dash top
  car.add(at(box(0.5, 0.12, 0.22, "#1e1e24", { r: 0.05 }), 0.5, 1.0, -1.28)); // instrument hood
  car.add(at(box(0.36, 0.5, 0.42, dashC, { r: 0.05 }), 0, 0.5, -1.05)); // centre console
  { const cl = ctex(256, 96, (g, W, Hh) => { g.fillStyle = "#0b0f14"; g.fillRect(0, 0, W, Hh); g.strokeStyle = "#5ad0ff"; g.lineWidth = 4; for (const cx of [70, 186]) { g.beginPath(); g.arc(cx, 52, 34, 0.8 * Math.PI, 2.2 * Math.PI); g.stroke(); } g.fillStyle = "#ff8a3a"; g.fillRect(66, 22, 6, 30); });
    car.add(at(plane(0.4, 0.15, cl, { basic: true }), 0.5, 0.98, -1.165)); }
  // steering wheel (faces the driver)
  { const sw = new THREE.Group(); sw.add(tor(0.19, 0.025, "#141418", { seg: 40 })); sw.add(at(box(0.36, 0.04, 0.03, "#141418", { out: false }), 0, 0, 0)); sw.add(at(rcyl(0.05, 0.05, 0.05, "#2a2a30"), 0, 0, 0, 0, Math.PI / 2)); sw.position.set(0.5, 0.98, -0.95); sw.rotation.x = -0.45; car.add(sw);
    car.add(at(rcyl(0.035, 0.035, 0.35, "#141418"), 0.5, 0.92, -1.1, 0, 1.1)); }
  // radio face + LCD (canvas, updated per frame)
  { const c = document.createElement("canvas"); c.width = 256; c.height = 128; H.radioC = c; H.radioTex = new THREE.CanvasTexture(c); H.radioTex.colorSpace = THREE.SRGBColorSpace;
    car.add(at(box(0.3, 0.16, 0.03, "#18181c", { r: 0.01 }), RADIO[0], RADIO[1], RADIO[2] - 0.012));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.08), new THREE.MeshBasicMaterial({ map: H.radioTex, fog: false })); p.position.set(RADIO[0] - 0.02, RADIO[1] + 0.02, RADIO[2] + 0.006); car.add(p);
    for (const dx of [-0.12, 0.1]) car.add(at(rcyl(0.022, 0.022, 0.03, "#8a8e96", { r: 0.008 }), RADIO[0] + dx, RADIO[1] - 0.045, RADIO[2] + 0.01, 0, Math.PI / 2)); }
  // taxi meter on the dash: time + fare
  { const c = document.createElement("canvas"); c.width = 256; c.height = 96; H.meterC = c; H.meterTex = new THREE.CanvasTexture(c); H.meterTex.colorSpace = THREE.SRGBColorSpace;
    const mg = new THREE.Group(); mg.add(at(box(0.26, 0.1, 0.12, "#202024", { r: 0.02 }), 0, 0, 0)); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.075), new THREE.MeshBasicMaterial({ map: H.meterTex, fog: false })); p.position.set(0, 0, 0.062); mg.add(p);
    mg.position.set(...METER); mg.rotation.y = 0.25; mg.rotation.x = -0.15; car.add(mg); }
  // phone on a dash mount, screen canvas (black until it rings)
  { const c = document.createElement("canvas"); c.width = 360; c.height = 720; H.phoneC = c; H.phoneTex = new THREE.CanvasTexture(c); H.phoneTex.colorSpace = THREE.SRGBColorSpace;
    const pg = H.phone = new THREE.Group(); pg.add(at(box(0.1, 0.19, 0.014, "#111114", { r: 0.012 }), 0, 0, 0)); const sc = H.phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.172), new THREE.MeshBasicMaterial({ map: H.phoneTex, fog: false })); sc.position.z = 0.0075; pg.add(sc);
    pg.position.set(...PHONE); pg.rotation.set(-0.2, 0.32, 0); car.add(pg); car.add(at(rcyl(0.012, 0.012, 0.12, "#202024"), PHONE[0], PHONE[1] - 0.12, PHONE[2] - 0.03)); }
  // rear-view mirror
  car.add(at(box(0.3, 0.085, 0.03, "#141418", { r: 0.02 }), MIRROR[0], MIRROR[1], MIRROR[2])); car.add(at(rcyl(0.01, 0.01, 0.1, "#141418"), MIRROR[0], MIRROR[1] + 0.07, MIRROR[2]));
  car.add(at(plane(0.27, 0.065, null, { basic: true, color: 0x5a6878 }), MIRROR[0], MIRROR[1], MIRROR[2] + 0.016)); // (mirror face from behind = the mirror shot is its own camera)
  // a little hanging air freshener (pine) under the mirror
  H.fresh = new THREE.Group(); H.fresh.add(at(rcyl(0.002, 0.002, 0.16, "#ddd", { out: false }), 0, -0.08, 0)); H.fresh.add(at(box(0.05, 0.07, 0.006, "#3aa860", { r: 0.004 }), 0, -0.19, 0)); H.fresh.position.set(MIRROR[0] + 0.05, MIRROR[1] - 0.04, MIRROR[2]); car.add(H.fresh);
  // seats
  for (const s of [-1, 1]) { const x = s * 0.5; car.add(at(box(0.66, 0.2, 0.62, seatC, { r: 0.06 }), x, 0.45, -0.3)); const br = at(box(0.66, 0.68, 0.16, seatC, { r: 0.07 }), x, 0.88, 0.08); br.rotation.x = -0.12; car.add(br); car.add(at(box(0.34, 0.2, 0.12, seatC, { r: 0.05 }), x, 1.32, 0.15)); car.add(at(rcyl(0.012, 0.012, 0.1, "#8a8e96", { out: false }), x - 0.1, 1.2, 0.14)); car.add(at(rcyl(0.012, 0.012, 0.1, "#8a8e96", { out: false }), x + 0.1, 1.2, 0.14)); }
  car.add(at(box(1.98, 0.2, 0.62, seatC, { r: 0.06 }), 0, 0.42, 0.95)); // rear bench
  { const br = at(box(1.98, 0.66, 0.16, seatC, { r: 0.07 }), 0, 0.84, 1.36); br.rotation.x = -0.14; car.add(br); }
  car.add(at(box(2.0, 0.04, 0.42, "#202026", { r: 0.01 }), 0, 0.95, 1.6)); // parcel shelf
  // seat stitching hints
  for (const z of [0.78, 1.1]) car.add(at(box(1.9, 0.005, 0.01, "#2c2c35", { out: false }), 0, 0.525, z));
  // door cards inside
  for (const s of [-1, 1]) if (!(SD && s > 0)) car.add(at(box(0.03, 0.4, 3.3, "#2e2e36", { r: 0.01, out: false }), s * 1.02, 0.72, 0.05));
  if (SD) { if (!RD) car.add(at(box(0.03, 0.4, 1.42, "#2e2e36", { r: 0.01, out: false }), 1.02, 0.72, 1.03));
    // the hinged front door: pivot on the A-pillar (z -1.65); local z 0..1.95 runs back to the B-pillar
    const dg = H.door = new THREE.Group(); dg.position.set(1.065, 0, -1.65); car.add(dg);
    dg.add(at(box(0.07, 0.68, 1.93, paint, { r: 0.03 }), 0, 0.6, 0.975)); dg.add(at(box(0.012, 0.07, 1.93, "#f2c430", { out: false }), 0.04, 0.72, 0.975));
    dg.add(at(box(0.03, 0.04, 0.18, "#c8ccd2", { r: 0.01 }), 0.045, 0.86, 1.3)); dg.add(at(box(0.03, 0.4, 1.88, "#2e2e36", { r: 0.01, out: false }), -0.045, 0.72, 0.975));
    dg.add(at(box(0.05, 0.05, 1.42, paint, { r: 0.015 }), 0, 1.78, 1.24)); dg.add(at(box(0.05, 0.86, 0.05, paint, { r: 0.015 }), 0, 1.36, 1.93)); // window frame
    dg.add(at(box(0.05, 0.02, 0.3, "#141418", { out: false }), -0.05, 0.9, 1.6)); // inner pull handle
    const gd = sideGlass(-0.005, [[0, 0.95], [0.55, 1.78], [1.93, 1.78], [1.93, 0.95]], gm); dg.add(gd); const fd = sideGlass(-0.009, [[0, 0.95], [0.55, 1.78], [1.93, 1.78], [1.93, 0.95]], fm); dg.add(fd);
    if (RD) { // the rear door: pivot on the B-pillar (z 0.3); local z 0..1.45
      const rg = H.rdoor = new THREE.Group(); rg.position.set(1.065, 0, 0.3); car.add(rg);
      rg.add(at(box(0.07, 0.68, 1.45, paint, { r: 0.03 }), 0, 0.6, 0.725)); rg.add(at(box(0.012, 0.07, 1.45, "#f2c430", { out: false }), 0.04, 0.72, 0.725));
      rg.add(at(box(0.03, 0.04, 0.18, "#c8ccd2", { r: 0.01 }), 0.045, 0.86, 0.65)); rg.add(at(box(0.03, 0.4, 1.4, "#2e2e36", { r: 0.01, out: false }), -0.045, 0.72, 0.72));
      rg.add(at(box(0.05, 0.05, 0.95, paint, { r: 0.015 }), 0, 1.78, 0.475)); rg.add(at(box(0.05, 0.02, 0.3, "#141418", { out: false }), -0.05, 0.9, 0.3));
      rg.add(sideGlass(-0.005, [[0.02, 0.95], [0.02, 1.78], [0.95, 1.78], [1.45, 0.95]], gm)); rg.add(sideGlass(-0.009, [[0.02, 0.95], [0.02, 1.78], [0.95, 1.78], [1.45, 0.95]], fm)); }
    if (opts.knobs) { H.knobs = []; const kn = (parent, x, z) => { const k = at(rcyl(0.009, 0.009, 0.06, "#c8c4b8", { r: 0.004 }), x, 0.985, z); k.userData.y0 = 0.985; parent.add(k); H.knobs.push(k); };
      kn(dg, -0.05, 1.8); if (RD) kn(H.rdoor, -0.05, 0.75); kn(car, -1.015, -0.2); kn(car, -1.015, 1.45); } }
  // wet mud on the rear seat + puddle on the floor mat (opacity ramps up during the ride)
  H.mud = []; const mudT = ctex(256, 256, (g, W, Hh) => { g.clearRect(0, 0, W, Hh); for (let i = 0; i < 26; i++) { const x = W / 2 + (rnd() - 0.5) * W * 0.55, y = Hh / 2 + (rnd() - 0.5) * Hh * 0.55, r = 18 + rnd() * 40; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(120,84,46,.95)"); gr.addColorStop(0.7, "rgba(104,72,40,.75)"); gr.addColorStop(1, "rgba(104,72,40,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = "rgba(160,200,220,.5)"; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(W / 2 + (rnd() - 0.5) * 100, Hh / 2 + (rnd() - 0.5) * 100, 8 + rnd() * 10, 4 + rnd() * 5, 0, 0, 7); g.fill(); } });
  for (const [x, y, z, w, d] of [[-0.05, 0.526, 0.95, 0.7, 0.52], [-0.5, 0.275, 0.42, 0.72, 0.42]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: mudT, transparent: true, opacity: 0, roughness: 0.25, metalness: 0.1, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); car.add(m); H.mud.push(m); }
  // clumps of wet soil on the seat and the mat (visible with the mud)
  H.clumps = []; for (let i = 0; i < 16; i++) { const onSeat = i < 9; const c = sph(0.018 + rnd() * 0.022, i % 3 ? "#6a4a2a" : "#4e3620", { out: false, seg: 8 }); c.scale.y = 0.55; c.position.set(onSeat ? -0.25 + rnd() * 0.45 : -0.75 + rnd() * 0.5, onSeat ? 0.53 : 0.28, onSeat ? 0.7 + rnd() * 0.45 : 0.25 + rnd() * 0.3); car.add(c); H.clumps.push(c); }
  H.drips = []; for (let i = 0; i < 4; i++) { const dr = sph(0.012, "#a8c8d8", { out: false, emissive: "#30485a", ei: 0.4 }); dr.scale.y = 1.5; car.add(dr); H.drips.push(dr); }
  // interior lights: dash glow (cyan), a faint cabin fill
  H.dashLight = new THREE.PointLight("#5ad0ff", 0.9, 2.6, 1.6); H.dashLight.position.set(0.1, 1.05, -1.1); car.add(H.dashLight);
  H.cabin = new THREE.PointLight("#8ea4d8", 1.0, 3.2, 1.4); H.cabin.position.set(0, 1.6, 0.7); car.add(H.cabin);
  H.domeLight = new THREE.PointLight("#ffd9a0", 0, 4.0, 1.2); H.domeLight.position.set(0, 1.68, 0.6); car.add(H.domeLight);
  H.domeLamp = at(box(0.22, 0.03, 0.12, "#e8e0c8", { emissive: "#ffd9a0", ei: 0, r: 0.01, out: false }), 0, 1.76, 0.35); car.add(H.domeLamp);
  H.phoneLight = new THREE.PointLight("#bfe0ff", 0, 1.4, 1.6); H.phoneLight.position.set(PHONE[0], PHONE[1], PHONE[2] + 0.12); car.add(H.phoneLight);
  // headlight beams
  H.beams = []; for (const s of [-1, 1]) { const L = new THREE.SpotLight("#fff0c8", 55, 34, 0.42, 0.55, 1.2); L.position.set(s * 0.72, 0.68, -2.8); L.target.position.set(s * 0.6 + 0.4, 0, -18); car.add(L, L.target); H.beams.push(L); }
  H.beams[0].castShadow = true; H.beams[0].shadow.mapSize.set(1024, 1024); H.beams[0].shadow.bias = -0.002;
  H.brakeLight = new THREE.PointLight("#ff2a1a", 0, 4, 1.6); H.brakeLight.position.set(0, 0.7, 3.0); car.add(H.brakeLight);
  H.glassAll = []; car.traverse((o) => { if (o.material === gm || o.material === fm) H.glassAll.push(o); });
  car.traverse((o) => { if (o.isMesh) { o.castShadow = o.material !== gm && o.material !== fm && !o.material.transparent; o.receiveShadow = true; } });
  return car;
}

function tree(s, kind) {
  const g = new THREE.Group();
  if (kind === 0) { // banana-ish broad leaves cluster
    g.add(at(rcyl(0.1, 0.13, 2.4, "#4a5a3a"), 0, 1.2, 0));
    for (let i = 0; i < 6; i++) { const l = at(box(0.5, 0.04, 1.6, "#2f5a34", { r: 0.02 }), 0, 2.3, 0); l.rotation.y = i * 1.05; l.rotation.x = 0.55; l.position.x = Math.sin(i * 1.05) * 0.5; l.position.z = Math.cos(i * 1.05) * 0.5; g.add(l); }
  } else if (kind === 1) { // round dark tree
    g.add(at(rcyl(0.16, 0.22, 2.6, "#3a2c22"), 0, 1.3, 0));
    for (const [dx, dy, dz, r] of [[0, 3.2, 0, 1.5], [0.9, 2.7, 0.3, 1.0], [-0.9, 2.8, -0.2, 1.1], [0.2, 4.0, 0.1, 1.0]]) g.add(at(sph(r, "#1f3a2a", { seg: 14 }), dx, dy, dz));
  } else { // coconut palm
    const tr = at(rcyl(0.11, 0.16, 5.2, "#5a4a38"), 0.2, 2.6, 0); tr.rotation.z = -0.08; g.add(tr);
    for (let i = 0; i < 7; i++) { const l = at(box(0.3, 0.03, 2.0, "#2c4a2c", { r: 0.01 }), 0.4, 5.1, 0); l.rotation.y = i * 0.9; l.rotation.x = 0.5; l.position.x = 0.4 + Math.sin(i * 0.9) * 0.8; l.position.z = Math.cos(i * 0.9) * 0.8; g.add(l); }
  }
  g.scale.setScalar(s); return g;
}
function pole() { const g = new THREE.Group(); g.add(at(rcyl(0.09, 0.12, 7.0, "#6a6660"), 0, 3.5, 0)); g.add(at(box(1.4, 0.08, 0.08, "#4a4640"), 0, 6.6, 0)); for (const x of [-0.6, 0, 0.6]) g.add(at(rcyl(0.04, 0.04, 0.12, "#d8d8d0", { out: false }), x, 6.7, 0)); return g; }
function streetLamp(H, withLight) {
  const g = new THREE.Group(); g.add(at(rcyl(0.07, 0.1, 6.0, "#4a4c56"), 0, 3.0, 0)); const arm = at(box(1.6, 0.07, 0.07, "#4a4c56", { r: 0.02 }), 0.8, 5.95, 0); g.add(arm);
  g.add(at(box(0.5, 0.12, 0.26, "#2a2c34", { r: 0.04 }), 1.55, 5.88, 0)); g.add(at(box(0.42, 0.04, 0.2, "#ffd59a", { emissive: "#ffb85a", ei: 2.2, out: false }), 1.55, 5.81, 0));
  const gl = glow(0xffb45a, 2.6, 0.8); gl.position.set(1.55, 5.7, 0); g.add(gl);
  if (withLight) { const L = new THREE.SpotLight("#ffae5a", 120, 16, 0.75, 0.6, 1.4); L.position.set(1.55, 5.75, 0); L.target.position.set(1.4, 0, 0); g.add(L, L.target); g.userData.L = L; }
  return g;
}
function house(w, h, d, col) {
  const g = new THREE.Group(); g.add(at(box(w, h, d, col, { r: 0.04 }), 0, h / 2, 0)); const roof = at(box(w + 0.5, 0.12, d * 0.62, "#5a2e24", { r: 0.02 }), 0, h + 0.5, -d * 0.24); roof.rotation.x = 0.5; g.add(roof); const r2 = at(box(w + 0.5, 0.12, d * 0.62, "#5a2e24", { r: 0.02 }), 0, h + 0.5, d * 0.24); r2.rotation.x = -0.5; g.add(r2);
  if (rnd() < 0.6) { g.add(at(box(0.6, 0.6, 0.04, "#ffcf7a", { emissive: "#ffb34a", ei: 1.2, out: false }), w * 0.2, h * 0.55, d / 2 + 0.02)); }
  g.add(at(box(0.7, 1.4, 0.04, "#3a2a22", { out: false }), -w * 0.2, 0.7, d / 2 + 0.02)); return g;
}

function buildWarung(H) {
  const g = new THREE.Group(); const wood = "#7a5234", woodDk = "#4a3020";
  g.add(at(box(4.6, 0.12, 3.0, "#6a6058", { r: 0.02 }), 0, 0.06, 0)); // slab
  for (const [x, z] of [[-2.15, -1.35], [2.15, -1.35], [-2.15, 1.35], [2.15, 1.35]]) g.add(at(box(0.12, 2.6, 0.12, wood), x, 1.3, z));
  const roof = at(box(5.2, 0.06, 3.6, "#8a8e92", { r: 0.01 }), 0, 2.72, 0); roof.rotation.x = 0; roof.rotation.z = 0.12; g.add(roof); // tin roof sloping
  // counter facing the road (-x side faces the road: the warung sits at x>5.4, its front looks toward -x)
  g.add(at(box(0.6, 1.0, 2.6, woodDk, { r: 0.03 }), -1.6, 0.5, 0)); g.add(at(box(0.7, 0.06, 2.7, wood, { r: 0.02 }), -1.6, 1.03, 0));
  for (let i = 0; i < 5; i++) g.add(at(rcyl(0.09, 0.09, 0.22, ["#e8c860", "#d86a4a", "#6ab0d8", "#e8e0c8", "#8ad86a"][i], { r: 0.03, emissive: "#000" }), -1.6, 1.17, -1.0 + i * 0.5)); // jars
  g.add(at(box(0.08, 1.6, 2.6, woodDk, { r: 0.02 }), 1.9, 1.5, 0)); for (const y of [1.0, 1.5, 2.0]) g.add(at(box(0.4, 0.05, 2.5, wood, { r: 0.01 }), 1.7, y, 0)); // back shelves
  for (let i = 0; i < 12; i++) g.add(at(box(0.16, 0.22, 0.12, ["#d84a3a", "#3a7ad8", "#e8c840", "#4ab86a"][i % 4], { r: 0.02, out: false }), 1.68, 1.16 + Math.floor(i / 6) * 0.5, -1.0 + (i % 6) * 0.4));
  // hanging sachet strips + a bunch of bananas at the front edge
  for (let i = 0; i < 6; i++) { const st = at(box(0.14, 0.9, 0.02, ["#e84a6a", "#f2c430", "#3ab0e8"][i % 3], { r: 0.01, out: false }), -2.05, 2.1, -1.1 + i * 0.44); g.add(st); }
  for (let i = 0; i < 6; i++) g.add(at(box(0.06, 0.24, 0.06, "#e8c838", { r: 0.025 }), -2.05 + 0.04 * Math.sin(i), 2.2, 1.05 + i * 0.05));
  // bench in front
  g.add(at(box(0.4, 0.06, 2.0, wood, { r: 0.02 }), -2.7, 0.45, 0)); for (const z of [-0.85, 0.85]) g.add(at(box(0.36, 0.42, 0.06, woodDk), -2.7, 0.22, z));
  // sign
  g.add(at(plane(2.6, 0.5, textTex("WARUNG PAK MAN", "#f2e6c8", "#7a2a1a", 1024, 196, { size: 120, border: "#7a2a1a", bw: 10 }), { basic: true }), -2.22, 2.42, 0, -Math.PI / 2));
  // the bulb
  g.add(at(rcyl(0.008, 0.008, 0.3, "#222", { out: false }), -0.9, 2.55, 0)); const bulb = at(sph(0.09, "#fff2c0", { out: false, emissive: "#ffd27a", ei: 2.4 }), -0.9, 2.35, 0); g.add(bulb); const gl = glow(0xffc873, 2.2, 0.85); gl.position.set(-0.9, 2.35, 0); g.add(gl);
  const L = new THREE.PointLight("#ffc070", 14, 14, 1.5); L.position.set(-0.9, 2.25, 0); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.003; g.add(L); H.warungLight = L; H.warungBulb = bulb;
  // a kettle + glasses on the counter
  g.add(at(sph(0.12, "#b8bcc4", { seg: 16 }), -1.6, 1.18, 0.95)); for (const z of [-0.2, -0.05]) g.add(at(rcyl(0.035, 0.03, 0.09, "#d8e8f0", { r: 0.005, opacity: 0.6 }), -1.75, 1.1, z));
  return g;
}

export function buildTaxi(scene, opts = {}) {
  reseed(77); const H = {};
  scene.fog = new THREE.Fog("#0a0d1c", 10, 70);
  H.dome = skyDome([[0, "#02030a"], [0.42, "#070b22"], [0.62, "#141a3c"], [0.8, "#1e2346"], [1, "#0c0e1c"]], true); scene.add(H.dome);
  { const moon = at(sph(1.6, "#f0f0e0", { out: false, emissive: "#e8e8d8", ei: 1.0 }), -30, 34, -90); moon.material.fog = false; scene.add(moon); const g = glow(0xc8d4ff, 16, 0.4); g.position.copy(moon.position); scene.add(g); }
  H.hemi = new THREE.HemisphereLight("#5a6aa8", "#14101a", 0.55); scene.add(H.hemi);
  H.moon = new THREE.DirectionalLight("#9db6ff", 0.55); H.moon.position.set(-12, 20, -14); H.moon.target.position.set(0, 0, 0); H.moon.castShadow = true; H.moon.shadow.mapSize.set(2048, 2048); const sc = H.moon.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.near = 1; sc.far = 60; H.moon.shadow.bias = -0.0015; scene.add(H.moon, H.moon.target);
  // ---------- ground (scrolling textures)
  H.asphalt = asphaltTex(); H.asphalt.repeat.set(1, 300 / 16);
  const road = at(floor(7.2, 300, H.asphalt), ROAD.cx, 0, -60); scene.add(road);
  H.dirtL = dirtTex("#2e2a20", "#4a4030"); H.dirtL.repeat.set(4, 80); const sl = at(floor(14, 300, H.dirtL), ROAD.x0 - 7, -0.01, -60); scene.add(sl);
  H.dirtR = dirtTex("#2a2a1e", "#40402a"); H.dirtR.repeat.set(4, 80); const sr = at(floor(20, 300, H.dirtR), ROAD.x1 + 10, -0.01, -60); scene.add(sr);
  // grass verge strips
  H.grass = dirtTex("#1e3020", "#2e4a2a"); H.grass.repeat.set(1, 100);
  for (const x of [ROAD.x0 - 0.7, ROAD.x1 + 0.7]) scene.add(at(floor(1.4, 300, H.grass, 0.004), x, 0, -60));
  // ---------- repeating props
  H.rep = [];
  const addRep = (obj, x, z0) => { scene.add(obj); obj.position.x = x; H.rep.push({ obj, z0 }); };
  for (let i = 0; i < 26; i++) { const z0 = ZN + i * (WRAP / 26) + rnd() * 2; addRep(tree(0.9 + rnd() * 0.5, Math.floor(rnd() * 3)), ROAD.x0 - 3.5 - rnd() * 7, z0); }
  for (let i = 0; i < 26; i++) { const z0 = ZN + i * (WRAP / 26) + rnd() * 2; addRep(tree(0.9 + rnd() * 0.5, Math.floor(rnd() * 3)), ROAD.x1 + 4.0 + rnd() * 9, z0); }
  for (let i = 0; i < 6; i++) { const h = house(4 + rnd() * 2, 2.6 + rnd() * 0.6, 4, ["#8a8070", "#6a7a80", "#9a8a6a"][i % 3]); h.rotation.y = Math.PI / 2; addRep(h, (i % 2 ? ROAD.x1 + 9 : ROAD.x0 - 9), ZN + i * 20 + 5); }
  for (let i = 0; i < 6; i++) { const p = pole(); addRep(p, ROAD.x0 - 1.2, ZN + i * 20); }
  for (let i = 0; i < 3; i++) { const l = streetLamp(H, true); addRep(l, ROAD.x0 - 1.0, ZN + 10 + i * 40); }
  // ---------- unique props
  H.pickLamp = streetLamp(H, true); H.pickLamp.position.x = ROAD.x0 - 1.0; scene.add(H.pickLamp);
  H.pickSign = new THREE.Group(); H.pickSign.add(at(rcyl(0.04, 0.04, 2.2, "#8a8e96"), 0, 1.1, 0)); H.pickSign.add(at(plane(0.9, 0.36, textTex("DESA SUKAMAJU 12 KM", "#1f6a3a", "#f2f2e8", 768, 300, { size: 64, round: 18, border: "#f2f2e8", bw: 10 }), { side: THREE.DoubleSide }), 0, 2.05, 0, Math.PI / 2)); H.pickSign.position.x = ROAD.x0 - 0.6; scene.add(H.pickSign);
  H.warung = buildWarung(H); H.warung.position.x = WARUNG_X; scene.add(H.warung);
  // ---------- the car
  scene.add(buildCar(H, opts));
  // breath puffs (sprites; positioned per frame)
  H.puffs = []; for (let i = 0; i < 3; i++) { const p = glow(0xe8f0ff, 0.25, 0); p.material.blending = THREE.NormalBlending; scene.add(p); H.puffs.push(p); }
  // dust motes in the headlight beams
  return H;
}

// per-frame world update. d: distance driven, v: speed (m/s), s: unique prop road coordinates
export function updateWorld(H, { d, v, brake, pickS, warS, cold, mud, t }) {
  H.asphalt.offset.y = -(d / 16) % 1; H.dirtL.offset.y = -(d / 3.75) % 1; H.dirtR.offset.y = -(d / 3.75) % 1; H.grass.offset.y = -(d / 3) % 1;
  for (const r of H.rep) { let z = r.z0 + d; z = ((z - ZN) % WRAP + WRAP) % WRAP + ZN; r.obj.position.z = z; r.obj.visible = z < 25; }
  H.pickLamp.position.z = d - pickS + 1.2; H.pickSign.position.z = d - pickS - 3.0; H.warung.position.z = d - warS;
  for (const w of H.wheels) w.rotation.x = -d / 0.32;
  for (const tl of H.tails) { tl.m.material.emissiveIntensity = 0.5 + 2.2 * brake; tl.g.material.opacity = 0.3 + 0.6 * brake; tl.g.scale.setScalar(0.5 + 0.25 * brake); }
  H.brakeLight.intensity = 1.2 * brake;
  H.car.rotation.x = -0.012 * brake * (v > 0.2 ? 1 : 0.3); H.car.position.y = 0.005 * Math.sin(d * 1.7) * Math.min(1, v / 6);
  H.frostMat.opacity = 0.4 * cold; H.glassMat.opacity = 0.14 + 0.06 * cold;
  for (const m of H.mud) m.material.opacity = mud; for (const c of H.clumps) c.visible = mud > 0.4;
  H.fresh.rotation.z = 0.12 * Math.sin(t * 2.1) * Math.min(1, v / 5) + 0.25 * brake; // swings on braking
}
