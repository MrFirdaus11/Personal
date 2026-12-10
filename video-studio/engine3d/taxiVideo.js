import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildTaxi, updateWorld, CAR, PHONE, PASS_HIP } from "./taxiWorld.js";
import { FPS, NF, W, sopirK, penK, jagK, BODY, dist, speed, brakeAt, PICK_S, WARUNG_S, MAN_S, coldAt, mudAt, fade, clockAt, fareAt, phoneState, FLASHBACK, ONBOARD_END, BACK_AGAIN } from "./taxiAnim.js";
import { camAt, headOf, cutBetween } from "./taxiCam.js";
import { actSopir, actPen, actJag } from "./taxiActing.js";
import { buildCharacter } from "./rig/char.js";
import { sopir, penumpang, penjaga } from "./rig/defs5.js";
import { GAITS, clamp, lerp } from "./rig/motion.js";

const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const WD = 720, HT = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(WD, HT); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, WD / HT, 0.02, 220);
const HW = buildTaxi(scene); scene.background = new THREE.Color("#04050d");

async function makeActor(P, px) {
  const Wd = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); const Bs = Math.max((-probe.top + 0.9 * Wd) * 1.22, 3.6 * Wd), yBot = 0.18 * Wd;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false, clippingPlanes: [clip] })); const py = (Bs / 2 - yBot) * K + 0.035; mesh.position.y = py;
  const g = new THREE.Group(); g.add(mesh); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x03020a, transparent: true, opacity: 0.4, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image();
  return { P, g, mesh, py, shadow, Bs, clip, async draw(pose, o) {
    const r = buildCharacter({ ...P, mood: o.mood, sweat: o.sweat, look: o.look, lookY: o.lookY, tear: o.tear, faceShift: o.faceShift, blink: o.blink, noShadow: true, pose }, "a");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; return r.hands; } };
}
const drv = await makeActor(sopir, 1024), pen = await makeActor(penumpang, 1024), jag = await makeActor(penjaga, 1024);

function pre(fn, wm, gaitOf) { const out = []; let u = 0; for (let f = 0; f <= NF; f++) { const t = f / FPS, k = fn(t); if (!k) { out.push(null); continue; } const a = fn(t - 0.03), b = fn(t + 0.03); const v = a && b ? Math.hypot(b.anchor[0] - a.anchor[0], b.anchor[2] - a.anchor[2]) / 0.06 : 0, vW = v / wm; const g = gaitOf(k.mode); if (g && vW > 0.3) { const sp = vW / g.v0, S = g.S0 * Math.max(0.3, Math.min(1, sp)); u = (u + (vW * g.c) / (2 * S) / FPS) % 1; } out.push({ ...k, gu: u, vW, v }); } return out; }
// the keeper runs on the road; his gait speed is relative to the road, not to the (moving) car
const jagRoad = (t) => { const k = jagK(t); return k && { ...k, anchor: [k.anchor[0], 0, k.anchor[2] - dist(t)] }; };
const DD = pre(sopirK, sopir.headW * K, () => null), PP = pre(penK, penumpang.headW * K, () => null), JJr = pre(jagRoad, penjaga.headW * K, (m) => (m === "run" ? GAITS.run : null));
const JJ = JJr.map((k, f) => k && { ...jagK(f / FPS), gu: k.gu, vW: k.vW, v: k.v });
const fk = (arr, f) => arr[Math.max(0, Math.min(NF, f))];

// ---------------- captions (2-word chunks, break on punctuation, quotes stripped)
const words = await (await fetch("/taxivo/words.json")).json();
const groups = (() => { const g = []; let cur = []; const clean = (w) => w.replace(/["“”]/g, "").replace(/[.,!?;:]+$/, ""); const flush = () => { if (cur.length) { g.push({ text: cur.map((i) => clean(words[i].word)).join(" "), a: words[cur[0]].start, b: words[cur[cur.length - 1]].end }); cur = []; } }; words.forEach((w, i) => { cur.push(i); if (cur.length === 2 || /[.,!?;:]["”]?$/.test(w.word)) flush(); }); flush(); return g; })();
const capEl = document.getElementById("cap"), mirEl = document.getElementById("mirror");

// ---------------- post
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(WD, HT); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 3, aperture: 0.0002, maxblur: 0.012 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 0.85 }, vig: { value: 0.62 }, fade: { value: 1 }, seed: { value: 0 }, tint: { value: new THREE.Vector3(0.95, 1.0, 1.08) }, sepia: { value: 0 } },
  vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig,fade,seed,sepia;uniform vec3 tint;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat)*tint;col=mix(col,vec3(l*1.08,l*0.95,l*0.78),sepia);col=(col-.5)*1.1+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*2.0;col+=(h(vUv*vec2(720.,1280.))-.5)*(0.045+0.03*sepia);col=col*fade;gl_FragColor=vec4(col,1.);}" });
composer.addPass(grade);

// ---------------- screens: radio LCD, taxi meter, phone
function drawRadio(t) { const g = HW.radioC.getContext("2d"), Wc = 256, Hc = 128; g.fillStyle = "#06121a"; g.fillRect(0, 0, Wc, Hc); g.fillStyle = "#5ad0ff"; g.font = "700 34px monospace"; g.textAlign = "left";
  const glitch = t < 4.6 && Math.sin(t * 53) > 0.6; g.fillText(glitch ? "FM 9?.?" : "FM 99.1", 14, 44); g.font = "600 18px monospace"; g.fillText(t < 4.6 ? "SINYAL ???" : "RADIO MALAM", 14, 72);
  for (let i = 0; i < 18; i++) { const a = t < 4.6 ? 0.3 + 0.7 * Math.abs(Math.sin(t * 17 + i * 1.7) * Math.sin(t * 5 + i)) : 0.15 + 0.1 * Math.abs(Math.sin(t * 3 + i)); g.fillRect(14 + i * 13, Hc - 10 - a * 30, 8, a * 30); } HW.radioTex.needsUpdate = true; }
function drawMeter(t) { const g = HW.meterC.getContext("2d"), Wc = 256, Hc = 96; g.fillStyle = "#120404"; g.fillRect(0, 0, Wc, Hc); g.fillStyle = "#ff3a2a"; g.shadowColor = "#ff3a2a"; g.shadowBlur = 10; g.font = "700 50px monospace"; g.textAlign = "left"; g.fillText(clockAt(t), 10, 52); g.font = "700 22px monospace"; g.fillStyle = "#ffb02a"; g.shadowColor = "#ffb02a"; g.fillText("Rp " + (fareAt(t) * 1000).toLocaleString("id-ID"), 12, 84); g.shadowBlur = 0; HW.meterTex.needsUpdate = true; }
const MSG = ["Pak, kenapa berhenti?", "Saya masih duduk", "di belakang."];
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function drawPhone(t) { const g = HW.phoneC.getContext("2d"), Wc = 360, Hc = 720; const st = phoneState(t);
  if (st === "off") { g.fillStyle = "#050608"; g.fillRect(0, 0, Wc, Hc); const gr = g.createLinearGradient(0, 0, Wc, Hc); gr.addColorStop(0, "rgba(255,255,255,.07)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc); HW.phoneTex.needsUpdate = true; return 0; }
  const bg = g.createLinearGradient(0, 0, 0, Hc); bg.addColorStop(0, "#1a2440"); bg.addColorStop(1, "#0a0e1a"); g.fillStyle = bg; g.fillRect(0, 0, Wc, Hc);
  g.fillStyle = "#e8ecf4"; g.textAlign = "center";
  if (st === "ring") { g.font = "300 96px Arial"; g.fillText("00:12", Wc / 2, 190); g.font = "400 22px Arial"; g.fillText("Sabtu, 14 Desember", Wc / 2, 228);
    const u = clamp((t - W.ponselnya) / 0.25); g.globalAlpha = u; g.fillStyle = "rgba(240,244,250,.94)"; rr(g, 18, 270, Wc - 36, 120, 22); g.fill(); g.fillStyle = "#2a7a4a"; rr(g, 34, 290, 46, 46, 12); g.fill(); g.fillStyle = "#fff"; g.font = "700 30px Arial"; g.fillText("✉", 57, 324);
    g.textAlign = "left"; g.fillStyle = "#111"; g.font = "700 22px Arial"; g.fillText("Pesan baru", 94, 306); g.font = "400 19px Arial"; g.fillStyle = "#333"; g.fillText("+62 812-0•••-0317", 94, 334); g.fillStyle = "#777"; g.font = "400 17px Arial"; g.fillText("Nomor tidak dikenal · sekarang", 94, 362); g.globalAlpha = 1; }
  else { g.fillStyle = "#121a2c"; g.fillRect(0, 0, Wc, 110); g.fillStyle = "#3a4664"; g.beginPath(); g.arc(52, 62, 26, 0, 7); g.fill(); g.fillStyle = "#c8d0e0"; g.font = "700 26px Arial"; g.fillText("?", 52, 72);
    g.textAlign = "left"; g.fillStyle = "#f0f2f8"; g.font = "700 22px Arial"; g.fillText("+62 812-0•••-0317", 92, 56); g.fillStyle = "#8a94aa"; g.font = "400 17px Arial"; g.fillText("Nomor tak dikenal", 92, 82);
    g.textAlign = "center"; g.fillStyle = "#6a7488"; g.font = "400 16px Arial"; g.fillText("Hari ini", Wc / 2, 150);
    if (t < W.kalimat) { const k = Math.floor(t * 4) % 4; g.fillStyle = "#2a3550"; rr(g, 20, 180, 96, 52, 22); g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = i === k % 3 ? "#e8ecf4" : "#7a849a"; g.beginPath(); g.arc(46 + i * 22, 206, 7, 0, 7); g.fill(); } }
    else { const u = clamp((t - W.kalimat) / 0.25); g.globalAlpha = u; g.fillStyle = "#2a3550"; rr(g, 20, 180, 300, 150, 24); g.fill(); g.fillStyle = "#f2f4fa"; g.font = "600 25px Arial"; g.textAlign = "left"; MSG.forEach((l, i) => g.fillText(l, 40, 222 + i * 34)); g.fillStyle = "#8a94aa"; g.font = "400 15px Arial"; g.textAlign = "right"; g.fillText("00:12", 306, 318); g.globalAlpha = 1; }
    g.fillStyle = "#1a2238"; rr(g, 16, Hc - 74, Wc - 32, 54, 27); g.fill(); g.fillStyle = "#6a7488"; g.font = "400 19px Arial"; g.textAlign = "left"; g.fillText("Ketik pesan…", 40, Hc - 40); }
  HW.phoneTex.needsUpdate = true; return 1; }

function view(cam, hx, hz, prev, stat, at) { const fx = cam.look[0] - cam.pos[0], fz = cam.look[2] - cam.pos[2], L = Math.hypot(fx, fz) || 1; const rx = -fz / L, rz = fx / L; const side = (p) => { if (!at) return 1; const d = (p[0] - at[0]) * rx + (p[2] - at[2]) * rz; return Math.abs(d) < 0.03 ? 1 : Math.sign(d); }; const h = Math.hypot(hx, hz); if (stat || h < 1e-3) return { fd: prev, sideK: 0.35, side }; const d = (hx * rx + hz * rz) / h; return { fd: Math.abs(d) < 0.06 ? prev : Math.sign(d), sideK: clamp(Math.abs(d), 0.22, 1), side }; }
function place(a, k, cp) {
  const anc = new THREE.Vector3(...k.anchor); const yaw = Math.atan2(cp.x - anc.x, cp.z - anc.z); a.g.position.copy(anc); a.g.rotation.y = yaw; a.mesh.rotation.z = 0; a.mesh.position.set(0, a.py, 0);
  a.shadow.visible = !k.seated && a.g.visible; a.shadow.position.set(anc.x, 0.012, anc.z); a.shadow.scale.set(0.3, 0.14, 1); a.shadow.material.opacity = 0.42;
  a.clip.constant = k.seated ? -k.seated : 1e3; // keep only y > seat (legs vanish into the seat)
}
const inCar = (p) => Math.abs(p.x) < 1.12 && p.z > -1.75 && p.z < 1.8 && p.y < 1.85;
function lightAt(p, t, who) {
  const fb = t >= FLASHBACK[0] && t < FLASHBACK[1];
  let c;
  if (inCar(p)) { c = new THREE.Color(0.52, 0.58, 0.76); c.lerp(new THREE.Color(0.45, 0.75, 0.9), p.z < 0 ? 0.25 : 0.05); // dash glow on the front seat
    const ph = phoneState(t) !== "off" && t < W.saya7 + 3 ? 1 : 0; if (who === "D" && ph) c.add(new THREE.Color(0.12, 0.16, 0.24));
    if (t >= W.saat) { const wz = dist(t) - WARUNG_S; const k2 = clamp(1 - Math.hypot(p.x - 7.3, p.z - wz) / 12); c.lerp(new THREE.Color(0.92, 0.78, 0.6), 0.45 * k2); }
    if (fb) c.lerp(new THREE.Color(0.95, 0.72, 0.5), 0.35);
    return c.multiplyScalar(0.92); }
  c = new THREE.Color(0.45, 0.5, 0.7);
  if (fb) { const lz = dist(t) - PICK_S + 1.2; const k2 = clamp(1 - Math.hypot(p.x - (-1.25), p.z - lz) / 6); c.lerp(new THREE.Color(1.0, 0.76, 0.5), 0.85 * k2); }
  if (t >= W.saat) { const wz = dist(t) - WARUNG_S; const k2 = clamp(1 - Math.hypot(p.x - 7.3, p.z - wz) / 9); c.lerp(new THREE.Color(1.0, 0.84, 0.64), 0.9 * k2); }
  return c;
}
let fdD = 1, fdP = 1, fdJ = 1;
window.renderFrame = async (f) => {
  const t = f / FPS, cam = window.__cam ? window.__cam : camAt(t); const cp = new THREE.Vector3(...cam.pos);
  // ---------------- world state
  const d = dist(t), v = speed(t), br = brakeAt(t);
  updateWorld(HW, { d, v, brake: br, pickS: PICK_S, warS: WARUNG_S, cold: coldAt(t), mud: mudAt(t), t });
  const fb = t >= FLASHBACK[0] && t < FLASHBACK[1];
  HW.pickLamp.visible = HW.pickSign.visible = fb || Math.abs(d - PICK_S) < 60; HW.warung.visible = t >= W.saat - 1;
  drawRadio(t); drawMeter(t); const on = drawPhone(t);
  HW.phoneLight.intensity = on ? 0.9 : 0; HW.phone.position.x = PHONE[0] + (t >= W.ponselnya && t < W.sebuah ? 0.004 * Math.sin(t * 90) * (Math.sin(t * 6) > -0.2 ? 1 : 0) : 0);
  for (const b of HW.beams) b.intensity = 55;
  const dome = t >= 50.4 && !(t >= W.kursi5 - 0.2 && t < W.kursi5) ? 1 : 0; HW.domeLight.intensity = 2.6 * dome; HW.cabin.intensity = t >= W.tanah && t < W.ia3 ? 2.4 : 1.0; HW.domeLamp.material.emissiveIntensity = 1.4 * dome; // he switches the cabin light on once stopped
  // camera (the car body pitches/bobs: car-fixed shots ride with it)
  const carFixed = !(cam.pos[0] > 2 || cam.pos[0] < -2.5 || Math.abs(cam.pos[2]) > 3.2);
  camera.position.copy(cp); if (carFixed) camera.position.y += HW.car.position.y; camera.lookAt(cam.look[0], cam.look[1] + (carFixed ? HW.car.position.y : 0), cam.look[2]); camera.rotation.z += cam.roll; camera.fov = cam.fov; camera.updateProjectionMatrix();
  // ---------------- actors
  const hd = (arr) => { const a = fk(arr, f - 1), b = fk(arr, f + 1); return a && b ? [b.anchor[0] - a.anchor[0], b.anchor[2] - a.anchor[2]] : [0, 0]; };
  const kd = DD[f], kp = PP[f], kj = JJ[f];
  const jr = (arr) => { const a = fk(JJr, f - 1), b = fk(JJr, f + 1); return a && b ? [b.anchor[0] - a.anchor[0], b.anchor[2] - a.anchor[2]] : [0, 0]; };
  const vD = view(cam, 0, 0, fdD, true, kd && kd.anchor), vP = view(cam, 0, 0, fdP, true, kp && kp.anchor), vJ = view(cam, ...jr(), fdJ, !kj || kj.mode !== "run", kj && kj.anchor);
  fdJ = vJ.fd;
  const ctx = { v, guard: kj ? headOf("G", t) : null, man: kp && kp.mode !== "ride" ? headOf("P", t) : null, carFront: [0, 1.1, -2.6], carPt: [1.2, 1.1, -0.3] };
  const rows = [[drv, kd, vD, actSopir, "D"], [pen, kp, vP, actPen, "P"], [jag, kj, vJ, actJag, "G"]];
  for (const [a, k, vw, act, who] of rows) {
    a.g.visible = !!k && (k.op ?? 1) > 0.02; a.shadow.visible = false; if (!a.g.visible) continue;
    const o = act(a.P, t, k, vw, ctx); await a.draw(o.pose, o);
    place(a, k, camera.position);
    const ctr = new THREE.Vector3(k.anchor[0], k.anchor[1] + 1.0, k.anchor[2]);
    const c = lightAt(ctr, t, who); a.mesh.material.color.copy(c); a.mesh.material.opacity = k.op ?? 1;
    if (who === "P" && t >= BACK_AGAIN) a.mesh.material.color.multiplyScalar(0.75 + 0.25 * Math.sin(t * 31) * (t < BACK_AGAIN + 0.9 ? 1 : 0.2)); // flickers in
    a.o = o;
  }
  // ---------------- breath (cold) + drips from his wet clothes
  { const hp = headOf("D", t); const cold = coldAt(t); const toCam = new THREE.Vector3(cp.x - hp[0], 0, cp.z - hp[2]).normalize();
    HW.puffs.forEach((p, i) => { const ph = ((t + i * 0.42) % 1.26) / 1.26; const on = cold > 0.5 && kd; p.visible = !!on; if (!on) return; const side = new THREE.Vector3(-toCam.z, 0, toCam.x); p.position.set(hp[0] + toCam.x * 0.06 + side.x * (0.12 + 0.16 * ph), hp[1] - 0.13 + 0.12 * ph, hp[2] + toCam.z * 0.06 + side.z * (0.12 + 0.16 * ph)); p.scale.setScalar(0.06 + 0.16 * ph); p.material.opacity = 0.26 * Math.sin(Math.PI * ph) * clamp((cold - 0.5) * 3); }); }
  HW.drips.forEach((dr, i) => { const on = kp && kp.mode === "ride"; dr.visible = !!on; if (!on) return; const ph = ((t * 1.1 + i * 0.37) % 1); dr.position.set(PASS_HIP[0] + [-0.16, 0.12, -0.05, 0.2][i], 0.74 - 0.21 * ph * ph, PASS_HIP[2] - 0.05 + 0.04 * i); });
  // ---------------- mirror shot: the image is flipped, framed by the mirror
  renderer.domElement.style.transform = cam.mirror ? "scaleX(-1)" : "none"; mirEl.style.display = cam.mirror ? "block" : "none";
  // ---------------- DoF, whip blur, grade
  const dist3 = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); bokeh.uniforms.focus.value = dist3; bokeh.uniforms.aperture.value = Math.min(0.0012, 0.0016 / Math.max(0.8, dist3)); bokeh.uniforms.maxblur.value = 0.012;
  let blur = 0; if (!window.__cam && !cutBetween(t - 1.5 / FPS, t)) { const pc = camAt(Math.max(0, t - 1 / FPS)); const dl = Math.hypot(cam.look[0] - pc.look[0], cam.look[1] - pc.look[1], cam.look[2] - pc.look[2]) + 0.35 * Math.hypot(cam.pos[0] - pc.pos[0], cam.pos[1] - pc.pos[1], cam.pos[2] - pc.pos[2]); blur = clamp((dl * FPS / Math.max(2.5, dist3 * 2.4) - 3.0) * 2.6, 0, 8); }
  renderer.domElement.style.filter = blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : "none";
  grade.uniforms.fade.value = fade(t); grade.uniforms.seed.value = (f % 97) * 1.37; grade.uniforms.sepia.value = fb ? 0.55 : 0; grade.uniforms.sat.value = fb ? 0.7 : 0.85;
  HW.dome.position.copy(camera.position);
  composer.render();
  // ---------------- captions
  let gi = -1; for (let i = 0; i < groups.length; i++) if (t >= groups[i].a - 0.03) gi = i; const gc = groups[Math.max(0, gi)]; const age = t - gc.a;
  capEl.textContent = gc.text; { const ml = Math.max(...gc.text.split(/\s+/).map((w) => w.length)); capEl.style.fontSize = Math.min(80, Math.floor(630 / (ml * 0.7))) + "px"; } capEl.style.transform = `translate(-50%,0) scale(${(0.8 + 0.2 * Math.min(1, Math.max(0, age) / 0.12)).toFixed(3)})`; capEl.style.opacity = t > W.end + 0.1 || t < 0.03 ? "0" : "1";
  return { t };
};
// ---- audit: occlusion / readability metrics for the camera path
let OCC = null;
window.auditFrame = async (f) => {
  await window.renderFrame(f);
  if (!OCC) { OCC = []; const skip = new Set([drv.g, pen.g, jag.g]); scene.traverse((o) => { if (!o.isMesh || o.isPoints || o.isSprite) return; const m = o.material; if (!m || m.transparent || m.side === THREE.BackSide || m.depthWrite === false || m.visible === false || m.colorWrite === false) return; let p = o, bad = false; while (p) { if (skip.has(p)) bad = true; p = p.parent; } if (!bad) OCC.push(o); }); }
  const rc = new THREE.Raycaster(); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); const cp = camera.position.clone();
  const vis = OCC.filter((o) => { let p = o; while (p) { if (p.visible === false) return false; p = p.parent; } return true; });
  const hit = (dir, far) => { rc.set(cp, dir); rc.near = 0.02; rc.far = far; const h = rc.intersectObjects(vis, false); return h[0] || null; };
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
  const acts = [["D", drv], ["P", pen], ["G", jag]].filter(([, a]) => a.g.visible).map(([n, a]) => { const tp = headOf(n, f / FPS); const tv = new THREE.Vector3(...tp); const d = tv.clone().sub(cp), dist = d.length(); d.normalize(); const ndc = tv.clone().project(camera); const inF = ndc.z < 1 && Math.abs(ndc.x) < 0.95 && ndc.y > -0.4 && ndc.y < 0.95; const h = hit(d, dist - 0.25); return { n, dist, inF, ang: Math.acos(Math.max(-1, Math.min(1, d.dot(fwd)))), blocked: !!h, hit: h ? [h.point.x, h.point.y, h.point.z].map((v) => +v.toFixed(2)) : null, ndcY: +ndc.y.toFixed(2), ndcX: +ndc.x.toFixed(2) }; });
  acts.sort((a, b) => a.ang - b.ang); const prim = acts[0] || null;
  let inside = 0; for (const dd of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (hit(new THREE.Vector3(...dd), 0.08)) inside++;
  return { f, t: +(f / FPS).toFixed(2), cam: [cp.x, cp.y, cp.z].map((x) => +x.toFixed(2)), prim: prim && { n: prim.n, dist: +prim.dist.toFixed(2), inF: prim.inF, blocked: prim.blocked, hit: prim.hit, ndcY: prim.ndcY }, acts: acts.map((a) => ({ n: a.n, inF: a.inF, bl: a.blocked, d: +a.dist.toFixed(2), y: a.ndcY, x: a.ndcX })), inside };
};
window.__ready = true;
