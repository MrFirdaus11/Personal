// TAXI Part 3 set: Arman's old house on the right side of the road (+x). World x is absolute; the group's z follows the road
// (group.position.z = d - HOUSE_S), so it is 0 when the taxi has stopped (the gate faces the car's rear door).
// Fence (bamboo) x 6.3, gate gap z -0.8..1.0, gate lamp at (6.45, z -1.2). Porch floor y 0.35, x 7.9..9.5, z -4..4; step x 7.5..7.9.
// Front wall x 9.5..9.62 with the door opening z -0.3..0.7 (y 0.35..2.4), windows at z ±2.4. Porch roof posts at x 8.0, z ±3.6.
import { THREE, box, sph, rcyl, at, ctex, plane, glow, rnd, reseed } from "./lib.js";

function woodTex(base, line) { return ctex(256, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { g.strokeStyle = line; g.globalAlpha = 0.2 + rnd() * 0.3; g.lineWidth = 1 + rnd() * 2; const y = rnd() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + rnd() * 6 - 3, W * 0.6, y + rnd() * 6 - 3, W, y + rnd() * 4 - 2); g.stroke(); } g.globalAlpha = 1; }); }
function plaster() { return ctex(512, 512, (g, W, H) => { g.fillStyle = "#b8ae94"; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${60 + rnd() * 40},${50 + rnd() * 30},${30},${0.05 + rnd() * 0.08})`; g.beginPath(); g.arc(rnd() * W, rnd() * H, 2 + rnd() * 14, 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++) { const x = rnd() * W; const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(60,50,30,.0)"); gr.addColorStop(1, "rgba(60,50,30,.3)"); g.fillStyle = gr; g.fillRect(x, H * 0.4, 6 + rnd() * 18, H * 0.6); } // water stains
  g.fillStyle = "rgba(70,60,40,.35)"; g.fillRect(0, H * 0.86, W, H * 0.14); g.strokeStyle = "rgba(40,30,20,.5)"; g.lineWidth = 2; for (let i = 0; i < 5; i++) { let x = rnd() * W, y = rnd() * H * 0.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += rnd() * 30 - 15; y += 10 + rnd() * 20; g.lineTo(x, y); } g.stroke(); } }); } // cracks
function rustTex() { return ctex(256, 256, (g, W, H) => { g.fillStyle = "#6e4632"; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 16) { g.fillStyle = "rgba(255,220,180,.08)"; g.fillRect(x, 0, 6, H); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x + 10, 0, 4, H); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${120 + rnd() * 60},${50 + rnd() * 30},20,${0.2 + rnd() * 0.3})`; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 4 + rnd() * 16, 3 + rnd() * 10, rnd() * 3, 0, 7); g.fill(); } }); }

export function buildHouse(H) {
  reseed(303); const g = new THREE.Group(); H.house = g;
  const bamboo = "#9a8a52", bambooDk = "#6a5c34", wood = "#6a4a32", woodDk = "#3e2a1c";
  // ---------- the yard: packed earth + a stone path from the gate to the step
  { const yard = new THREE.Mesh(new THREE.PlaneGeometry(9, 12), new THREE.MeshStandardMaterial({ map: ctex(256, 256, (c, W, Hh) => { c.fillStyle = "#3a3424"; c.fillRect(0, 0, W, Hh); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${30 + rnd() * 50},${30 + rnd() * 40},${20},${0.3})`; c.beginPath(); c.arc(rnd() * W, rnd() * Hh, 1 + rnd() * 4, 0, 7); c.fill(); } }, 3, 4), roughness: 1 }));
    yard.rotation.x = -Math.PI / 2; yard.position.set(10.9, 0.004, 0); yard.receiveShadow = true; g.add(yard); }
  for (let i = 0; i < 4; i++) { const s = at(box(0.42, 0.04, 0.5, "#6a6a62", { r: 0.02 }), 6.75 + i * 0.22 * 0 + i * 0.0, 0.02, 0.15); s.position.x = 6.55 + i * 0.25; s.scale.set(0.9 + rnd() * 0.2, 1, 0.9 + rnd() * 0.2); s.rotation.y = rnd() * 0.4; g.add(s); }
  // ---------- bamboo fence, x 6.3: posts + two rails, broken here and there
  const fenceRun = (z0, z1) => { for (let z = z0; z <= z1 + 1e-6; z += 0.22) { const h = 0.95 + 0.1 * Math.sin(z * 7.3) + (rnd() < 0.08 ? -0.35 : 0); g.add(at(rcyl(0.035, 0.04, h, rnd() < 0.5 ? bamboo : bambooDk, { r: 0.01, t: 0.005 }), 6.3, h / 2, z)); }
    for (const y of [0.35, 0.75]) { const L = z1 - z0 + 0.3; const r = at(rcyl(0.03, 0.03, L, bambooDk, { r: 0.01, t: 0.005 }), 6.26, y, (z0 + z1) / 2); r.rotation.x = Math.PI / 2; g.add(r); } };
  fenceRun(-7.5, -0.85); fenceRun(1.05, 7.5);
  for (const z of [-0.85, 1.05]) { g.add(at(box(0.16, 1.45, 0.16, woodDk, { r: 0.02 }), 6.3, 0.72, z)); g.add(at(box(0.24, 0.06, 0.24, woodDk, { r: 0.01 }), 6.3, 1.47, z)); } // gate posts
  // a half-open bamboo gate leaf, swung into the yard
  { const leaf = new THREE.Group(); leaf.position.set(6.3, 0, 1.0); leaf.rotation.y = -1.9; for (let i = 0; i < 4; i++) leaf.add(at(rcyl(0.03, 0.03, 0.9, bamboo, { r: 0.01, t: 0.005 }), 0, 0.5, 0.1 + i * 0.2)); for (const y of [0.3, 0.75]) { const r = at(rcyl(0.025, 0.025, 0.75, bambooDk, { r: 0.01, t: 0.005 }), 0, y, 0.4); r.rotation.x = Math.PI / 2; leaf.add(r); } g.add(leaf); }
  // gate lamp on a crooked pole
  { const p = at(rcyl(0.05, 0.06, 2.7, "#4a4640"), 6.48, 1.35, -1.25); p.rotation.z = 0.03; g.add(p); g.add(at(box(0.5, 0.05, 0.05, "#4a4640", { r: 0.01 }), 6.3, 2.62, -1.25)); g.add(at(rcyl(0.06, 0.1, 0.08, "#2a2a2a", { out: false }), 6.1, 2.55, -1.25));
    const b = at(sph(0.055, "#fff0c0", { out: false, emissive: "#ffcf7a", ei: 2.2 }), 6.1, 2.48, -1.25); g.add(b); const gl = glow(0xffc070, 0.6, 0.7); gl.position.set(6.1, 2.47, -1.25); g.add(gl);
    const L = new THREE.PointLight("#ffbf70", 10, 10, 1.5); L.position.set(6.1, 2.4, -1.25); g.add(L); H.gateLight = L; }
  // ---------- the house: raised porch, front wall with a door, windows, porch roof, main roof
  const wt = woodTex("#5a3e2a", "#2a1a10"); wt.repeat.set(3, 1);
  g.add(at(box(1.6, 0.35, 8.2, "#5e5a50", { r: 0.02 }), 8.7, 0.175, 0)); // porch slab
  g.add(at(box(0.4, 0.18, 1.2, "#6a665c", { r: 0.02 }), 7.7, 0.09, 0.15)); // the step
  const pl = plaster(); pl.repeat.set(2, 1);
  const wallM = new THREE.MeshStandardMaterial({ map: pl, roughness: 0.95 });
  const wallBox = (z0, z1, y0, y1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, y1 - y0, z1 - z0), wallM); m.position.set(9.56, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; g.add(m); };
  wallBox(-4.1, -0.32, 0.35, 3.2); wallBox(0.72, 4.1, 0.35, 3.2); wallBox(-0.32, 0.72, 2.42, 3.2);
  // dark-wood trim along the base and the top
  g.add(at(box(0.18, 0.22, 8.3, woodDk, { r: 0.01 }), 9.5, 0.46, 0)); g.add(at(box(0.2, 0.14, 8.4, woodDk, { r: 0.01 }), 9.5, 3.14, 0));
  // the inside behind the door: a warm dim room
  { const back = at(box(0.1, 2.9, 3.0, "#4a3426", { emissive: "#3a2010", ei: 0.6, r: 0.01 }), 11.6, 1.8, 0.2); g.add(back); g.add(at(box(2.0, 0.06, 3.0, "#3a2a1e", { r: 0.01 }), 10.6, 0.36, 0.2)); g.add(at(box(2.0, 0.06, 3.0, "#2a1e16", { r: 0.01 }), 10.6, 3.2, 0.2));
    for (const z of [-1.3, 1.7]) g.add(at(box(2.0, 2.9, 0.1, "#4a3426", { r: 0.01 }), 10.6, 1.8, z));
    g.add(at(box(0.04, 0.5, 0.36, "#7a6a50", { r: 0.01 }), 11.54, 1.9, 0.6)); g.add(at(box(0.03, 0.4, 0.28, "#9a8a70", { out: false }), 11.52, 1.9, 0.6)); // a framed photo on the far wall
    const L = new THREE.PointLight("#ffb060", 3.5, 5, 1.6); L.position.set(10.8, 2.6, 0.2); g.add(L); H.roomLight = L; }
  // door frame + the door leaf (hinged at z -0.3, swings inward to +x)
  for (const z of [-0.33, 0.73]) g.add(at(box(0.18, 2.1, 0.08, woodDk, { r: 0.01 }), 9.52, 1.4, z)); g.add(at(box(0.18, 0.1, 1.14, woodDk, { r: 0.01 }), 9.52, 2.45, 0.2));
  { const dl = new THREE.Group(); dl.position.set(9.6, 0.35, -0.3); g.add(dl); H.houseDoor = dl;
    dl.add(at(box(0.06, 2.04, 1.0, wood, { r: 0.01, map: wt }), 0.0, 1.02, 0.5)); for (const [y, h] of [[0.5, 0.7], [1.45, 0.8]]) dl.add(at(box(0.02, h, 0.7, woodDk, { r: 0.01 }), -0.035, y, 0.5)); dl.add(at(sph(0.03, "#c8a860", { out: false, metal: 0.6 }), -0.06, 1.0, 0.88)); }
  // windows: warm light behind wooden bars, curtains half drawn
  H.windows = [];
  for (const z of [-2.4, 2.4]) {
    const win = at(box(0.04, 1.0, 1.0, "#ffcf80", { emissive: "#ffae50", ei: 0.9, out: false }), 9.48, 1.55, z); g.add(win); H.windows.push(win);
    g.add(at(box(0.08, 1.14, 0.08, woodDk, { r: 0.01 }), 9.46, 1.55, z - 0.54)); g.add(at(box(0.08, 1.14, 0.08, woodDk, { r: 0.01 }), 9.46, 1.55, z + 0.54)); g.add(at(box(0.08, 0.08, 1.16, woodDk, { r: 0.01 }), 9.46, 2.08, z)); g.add(at(box(0.1, 0.08, 1.2, woodDk, { r: 0.01 }), 9.44, 1.02, z));
    for (const dz of [-0.25, 0, 0.25]) g.add(at(box(0.04, 1.0, 0.04, woodDk, { r: 0.008 }), 9.44, 1.55, z + dz));
    g.add(at(box(0.02, 0.96, 0.32, "#8a3a3a", { out: false }), 9.455, 1.56, z - 0.32)); // curtain
    const gl = glow(0xffb060, 0.9, 0.3); gl.position.set(9.3, 1.55, z); g.add(gl);
  }
  // porch roof (rusty zinc) on four posts
  const rt = rustTex(); rt.repeat.set(4, 1);
  { const r = at(box(2.0, 0.04, 8.6, "#7a4a34", { map: rt, r: 0.01 }), 8.55, 2.85, 0); r.rotation.z = 0.28; g.add(r); }
  for (const z of [-3.7, 3.7]) { g.add(at(box(0.12, 2.6, 0.12, wood, { r: 0.02 }), 7.9, 1.6, z)); }
  g.add(at(box(0.12, 0.12, 7.6, wood, { r: 0.02 }), 7.9, 2.62, 0));
  // main roof: two pitched planes + gable
  { const r1 = at(box(3.4, 0.05, 8.8, "#6a3e2e", { map: rt, r: 0.01 }), 10.9, 4.2, 0); r1.rotation.z = 0.62; g.add(r1); const r2 = at(box(3.4, 0.05, 8.8, "#5a3426", { map: rt, r: 0.01 }), 13.7, 4.2, 0); r2.rotation.z = -0.62; g.add(r2);
    g.add(at(box(2.6, 2.9, 8.0, "#8a8270", { r: 0.02 }), 13.0, 1.8, 0)); for (const z of [-4.05, 4.05]) g.add(at(box(2.2, 2.9, 0.1, "#8a8270", { r: 0.01 }), 10.65, 1.8, z)); } // the house body behind the front wall
  // the porch bulb, hanging bare
  g.add(at(rcyl(0.006, 0.006, 0.3, "#222", { out: false }), 8.8, 2.72, 0.9)); { const b = at(sph(0.06, "#fff2c0", { out: false, emissive: "#ffd27a", ei: 2.0 }), 8.8, 2.55, 0.9); g.add(b); const gl = glow(0xffc873, 0.7, 0.75); gl.position.set(8.8, 2.55, 0.9); g.add(gl);
    const L = new THREE.PointLight("#ffc070", 12, 11, 1.4); L.position.set(8.7, 2.45, 0.9); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.003; g.add(L); H.porchLight = L; }
  // a bamboo bench on the porch + sandals by the door
  g.add(at(box(0.5, 0.05, 1.6, bamboo, { r: 0.02 }), 9.1, 0.78, -2.6)); for (const z of [-3.3, -1.9]) g.add(at(box(0.44, 0.42, 0.05, bambooDk), 9.1, 0.56, z));
  for (const [x, z] of [[9.2, 0.95], [9.25, 1.1]]) g.add(at(box(0.1, 0.02, 0.24, "#3a5a8a", { r: 0.01 }), x, 0.36, z));
  // ---------- plants: a kamboja (frangipani) by the fence, a banana clump, potted plants on the porch
  { const k = new THREE.Group(); k.position.set(7.3, 0, -4.4); const tr = at(rcyl(0.1, 0.16, 1.7, "#6a5a4a"), 0, 0.85, 0); k.add(tr);
    for (let i = 0; i < 5; i++) { const a = i * 1.26, br = at(rcyl(0.05, 0.08, 1.2, "#6a5a4a"), Math.cos(a) * 0.35, 1.95, Math.sin(a) * 0.35); br.rotation.z = Math.cos(a) * 0.6; br.rotation.x = -Math.sin(a) * 0.6; k.add(br);
      const tip = [Math.cos(a) * 0.7, 2.45, Math.sin(a) * 0.7]; for (let j = 0; j < 4; j++) { const l = at(box(0.12, 0.02, 0.38, "#2e5a30", { r: 0.01, t: 0.004 }), tip[0], tip[1], tip[2]); l.rotation.y = j * 1.57 + a; l.rotation.x = 0.6; k.add(l); }
      for (let j = 0; j < 4; j++) k.add(at(sph(0.05, "#f4f0e0", { out: false, emissive: "#6a6a5a", ei: 0.4, seg: 8 }), tip[0] + (rnd() - 0.5) * 0.25, tip[1] + 0.12 + rnd() * 0.08, tip[2] + (rnd() - 0.5) * 0.25)); }
    g.add(k); H.kamboja = k;
    for (let i = 0; i < 7; i++) g.add(at(sph(0.035, "#ece6d2", { out: false, seg: 6 }), 6.6 + rnd() * 1.2, 0.02, -4.9 + rnd() * 1.2)); } // fallen flowers
  { const b = new THREE.Group(); b.position.set(7.1, 0, 4.3); b.add(at(rcyl(0.11, 0.14, 2.0, "#4a5a3a"), 0, 1.0, 0));
    for (let i = 0; i < 6; i++) { const l = at(box(0.42, 0.03, 1.4, "#2f5a34", { r: 0.02 }), 0, 2.0, 0); l.rotation.y = i * 1.05; l.rotation.x = 0.62; l.position.x = Math.sin(i * 1.05) * 0.45; l.position.z = Math.cos(i * 1.05) * 0.45; b.add(l); } g.add(b); }
  for (const z of [-1.2, 1.6]) { g.add(at(rcyl(0.14, 0.11, 0.26, "#8a4a30"), 8.15, 0.48, z)); for (let j = 0; j < 5; j++) { const l = at(box(0.06, 0.02, 0.32, "#3a6a3a", { r: 0.01, t: 0.004 }), 8.15, 0.66, z); l.rotation.y = j * 1.25; l.rotation.x = 0.8; g.add(l); } }
  // ---------- a dry-leaf litter that the wind will lift
  H.leaves = []; const lm = (c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 1 });
  for (let i = 0; i < 26; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.04), lm(["#6a5030", "#8a6a3a", "#4a3a24"][i % 3])); const p0 = [2.0 + rnd() * 4.0, 0.01, -2.0 + rnd() * 4.0]; l.position.set(...p0); l.rotation.x = -Math.PI / 2; l.userData = { p0, ph: rnd() * 6, sp: 0.7 + rnd() * 0.6 }; g.add(l); H.leaves.push(l); }
  // a sign by the road: the village
  return g;
}

// a road sign for the village (placed by the caller at a road coordinate)
export function villageSign(textTex) { const s = new THREE.Group(); s.add(at(rcyl(0.04, 0.04, 2.2, "#8a8e96"), 0, 1.1, 0)); s.add(at(plane(0.9, 0.36, textTex("DESA SUKAMAJU", "#1f6a3a", "#f2f2e8", 768, 300, { size: 80, round: 18, border: "#f2f2e8", bw: 10 }), { side: THREE.DoubleSide }), 0, 2.05, 0, Math.PI / 2)); return s; }
