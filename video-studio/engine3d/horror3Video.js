import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildHorror, setHands, BED, DOOR, HALL, ROOM, WIN } from "./horrorWorld.js";
import { FPS, NF, W, MIDNIGHT, kidK, momK, paleK, sosokK, ghostK, morphK, doorAngle, hallLevel, lampOn, fade, flash, BODY, WAKE, FLASH, KID_HIP } from "./horror3Anim.js";
import { camAt, headOf, cutBetween, PHOTO_PT } from "./horror3Cam.js";
import { actKid, actMom, actPale, actFig, actGhost } from "./horror3Acting.js";
import { buildCharacter } from "./rig/char.js";
import { anak, ibu, ibuPucat, sosok, anakPucat } from "./rig/defs4.js";
import { GAITS, clamp, lerp } from "./rig/motion.js";

const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const WD = 720, HT = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(WD, HT); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, WD / HT, 0.03, 200);
const HW = buildHorror(scene); scene.background = new THREE.Color("#05060f");

async function makeActor(P, px) {
  const Wd = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); const Bs = Math.max((-probe.top + 0.9 * Wd) * 1.22, 3.6 * Wd), yBot = 0.18 * Wd;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false })); const py = (Bs / 2 - yBot) * K + 0.035; mesh.position.y = py;
  const g = new THREE.Group(); g.add(mesh); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x03020a, transparent: true, opacity: 0.4, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image();
  return { P, g, mesh, py, shadow, Bs, async draw(pose, o) {
    const r = buildCharacter({ ...P, mood: o.mood, sweat: o.sweat, look: o.look, lookY: o.lookY, tear: o.tear, faceShift: o.faceShift, blink: o.blink, noShadow: true, pose }, "a");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; return r.hands; } };
}
const kid = await makeActor(anak, 1024), mom = await makeActor(ibu, 1024), pale = await makeActor(ibuPucat, 1024), fig = await makeActor(sosok, 1024), ghost = await makeActor(anakPucat, 1024);
for (const a of [kid, mom, pale, fig, ghost]) a.mesh.material.transparent = true;

// ---------------- precompute gait phase for upright moving actors
function pre(fn, wm, gaitOf) { const out = []; let u = 0; for (let f = 0; f <= NF; f++) { const t = f / FPS, k = fn(t); if (!k) { out.push(null); continue; } const a = fn(t - 0.03), b = fn(t + 0.03); const v = a && b ? Math.hypot(b.anchor[0] - a.anchor[0], b.anchor[2] - a.anchor[2]) / 0.06 : 0, vW = v / wm; const g = gaitOf(k.mode); if (g && vW > 0.3) { const sp = vW / g.v0, S = g.S0 * Math.max(0.3, Math.min(1, sp)); u = (u + (vW * g.c) / (2 * S) / FPS) % 1; } out.push({ ...k, gu: u, vW, v }); } return out; }
const KK = pre(kidK, anak.headW * K, (m) => (m === "run" ? GAITS.run : m === "reach" ? GAITS.walk : null)), MM = pre(momK, ibu.headW * K, (m) => (m === "back" ? GAITS.walk : null)), PP = pre(paleK, ibuPucat.headW * K, () => null), SS = pre(sosokK, sosok.headW * K, (m) => (m === "walk" ? GAITS.walk : null)), GG = pre(ghostK, anak.headW * K, () => null);
const fk = (arr, f) => arr[Math.max(0, Math.min(NF, f))];

// ---------------- captions (2-word chunks, break on punctuation, quotes stripped)
const words = await (await fetch("/horrorvo3/words.json")).json();
const groups = (() => { const g = []; let cur = []; const clean = (w) => w.replace(/["“”]/g, "").replace(/[.,!?;:]+$/, ""); const flush = () => { if (cur.length) { g.push({ text: cur.map((i) => clean(words[i].word)).join(" "), a: words[cur[0]].start, b: words[cur[cur.length - 1]].end }); cur = []; } }; words.forEach((w, i) => { cur.push(i); if (cur.length === 2 || /[.,!?;:]["”]?$/.test(w.word)) flush(); }); flush(); return g; })();
const capEl = document.getElementById("cap");

// ---------------- post: DoF, horror grade (desaturated, vignette, grain, fade)
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(WD, HT); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 3, aperture: 0.0002, maxblur: 0.012 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 0.82 }, vig: { value: 0.62 }, flash: { value: 0 }, fade: { value: 1 }, seed: { value: 0 }, tint: { value: new THREE.Vector3(0.96, 1.0, 1.08) } },
  vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig,flash,fade,seed;uniform vec3 tint;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat)*tint;col=(col-.5)*1.1+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*2.0;col+=(h(vUv*vec2(720.,1280.))-.5)*0.045;col=col*fade+vec3(flash);gl_FragColor=vec4(col,1.);}" });
composer.addPass(grade);

let fdK = 1, fdM = 1, fdP = 1, fdS = 1;
// the old photo, close (insert shot): a faded print held in two thumbs, black mourning corner ribbon
function photoCanvas() { const c = document.createElement("canvas"); c.width = 640; c.height = 800; const g = c.getContext("2d");
  g.fillStyle = "#efe4c8"; g.fillRect(0, 0, 640, 800); const gr = g.createLinearGradient(0, 40, 0, 680); gr.addColorStop(0, "#c9b48c"); gr.addColorStop(1, "#9c8560"); g.fillStyle = gr; g.fillRect(40, 40, 560, 600);
  g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(40, 520, 560, 120); g.fillStyle = "#7d6a4c"; g.fillRect(40, 560, 560, 80);
  return c; }
const photoTexC = photoCanvas(); const photoTex = new THREE.CanvasTexture(photoTexC); photoTex.colorSpace = THREE.SRGBColorSpace;
const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25), new THREE.MeshBasicMaterial({ map: photoTex, fog: false })); photoPlane.position.set(...PHOTO_PT); photoPlane.visible = false; scene.add(photoPlane);
{ // draw the two people into the print with the rig itself (mother + small boy, smiling), then the thumbs
  const g = photoTexC.getContext("2d"); const put = async (P, x, y, s, mood, arms) => { const r = buildCharacter({ ...P, mood, noShadow: true, pose: { arms } }, "ph" + x); const Bs = 1400; const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="${-Bs / 2} ${-Bs + 60} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`; const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await im.decode(); g.drawImage(im, x - 200 * s, y - 400 * s, 400 * s, 400 * s); };
  await put(ibu, 230, 650, 1.55, "smile", { L: { e: [-0.12, 0.38], h: [-0.06, 0.76] }, R: { e: [0.3, 0.3], h: [0.55, 0.42] } });
  await put({ ...anak, headW: 190, headH: 180 }, 440, 640, 1.0, "happy", { L: { e: [-0.3, 0.25], h: [-0.45, 0.4] }, R: { e: [0.16, 0.3], h: [0.08, 0.52] } });
  g.fillStyle = "rgba(240,220,170,.18)"; g.fillRect(40, 40, 560, 600); // faded
  g.fillStyle = "#111"; g.beginPath(); g.moveTo(640, 0); g.lineTo(470, 0); g.lineTo(640, 170); g.closePath(); g.fill();
  g.fillStyle = "#3a2a22"; g.font = "italic 34px Georgia"; g.textAlign = "center"; g.fillText("2023", 320, 725);
  for (const x of [60, 580]) { g.fillStyle = "#d6a27c"; g.strokeStyle = "#1d1418"; g.lineWidth = 7; g.beginPath(); g.ellipse(x, 690, 48, 70, x < 300 ? 0.35 : -0.35, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#f0d8c8"; g.beginPath(); g.ellipse(x + (x < 300 ? 8 : -8), 650, 22, 26, 0, 0, 7); g.fill(); }
  photoTex.needsUpdate = true; }
const bed0b = HW.blanket.position.y;
function view(cam, hx, hz, prev, stat, at) { const fx = cam.look[0] - cam.pos[0], fz = cam.look[2] - cam.pos[2], L = Math.hypot(fx, fz) || 1; const rx = -fz / L, rz = fx / L; const side = (p) => { if (!at) return 1; const d = (p[0] - at[0]) * rx + (p[2] - at[2]) * rz; return Math.abs(d) < 0.03 ? 1 : Math.sign(d); }; const h = Math.hypot(hx, hz); if (stat || h < 1e-3) return { fd: prev, sideK: 0.35, side }; const d = (hx * rx + hz * rz) / h; return { fd: Math.abs(d) < 0.06 ? prev : Math.sign(d), sideK: clamp(Math.abs(d), 0.22, 1), side }; }
// place a (possibly lying) billboard: anchor = feet, up = feet->head unit vector; the sprite rolls in its own plane
function place(a, k, dy, cp, headLen) {
  const up = new THREE.Vector3(...k.up), anc = new THREE.Vector3(k.anchor[0], k.anchor[1] + (dy || 0), k.anchor[2]);
  const ctr = anc.clone().addScaledVector(up, headLen * 0.5);
  const yaw = Math.atan2(cp.x - ctr.x, cp.z - ctr.z); a.g.position.copy(anc); a.g.rotation.y = yaw;
  const lu = up.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw); let phi = Math.atan2(-lu.x, lu.y); if (Math.abs(up.y) > 0.999) phi = 0;
  a.mesh.rotation.z = phi; a.mesh.position.set(-a.py * Math.sin(phi), a.py * Math.cos(phi), 0);
  const lying = up.y < 0.5; const onFloor = k.anchor[1] < 0.35;
  a.shadow.visible = onFloor && a.g.visible; a.shadow.position.set(ctr.x, 0.012, ctr.z);
  if (lying) { a.shadow.scale.set(headLen * 0.62, 0.16, 1); a.shadow.rotation.set(-Math.PI / 2, 0, Math.atan2(up.z, up.x)); a.shadow.material.opacity = 0.45; }
  else { a.shadow.scale.set(0.3, 0.14, 1); a.shadow.rotation.set(-Math.PI / 2, 0, 0); a.shadow.material.opacity = 0.38; }
  return ctr;
}
// sprite tint = local light (rule: never look pasted on)
function lightAt(p, t) {
  if (t >= WAKE) { // lamp on: warm bedroom; under the bed it stays cold and dim
    if (p.y < 0.62 && p.x < BED.x1 + 0.1 && p.z < BED.z1 + 0.15) return new THREE.Color(0.42, 0.46, 0.6);
    return new THREE.Color(0.98, 0.84, 0.68); }
  const hl = hallLevel(t);
  if (p.x > DOOR.x - 0.1) return new THREE.Color(0.96, 0.84, 0.68).multiplyScalar(0.3 + 0.7 * hl / 0.8); // hallway, under the bulb
  let c = new THREE.Color(0.5, 0.56, 0.78).multiplyScalar(0.84);
  if (p.y < 0.62 && p.x < BED.x1 + 0.1 && p.z < BED.z1 + 0.15) c.multiplyScalar(0.82);
  const dd = Math.hypot(p.x - DOOR.x, p.z - DOOR.z); c.lerp(new THREE.Color(0.85, 0.74, 0.6), clamp(1 - dd / 2.2) * 0.5 * hl / 0.8); // spill from the doorway
  return c;
}
let lastT = -1;
window.renderFrame = async (f) => {
  const t = f / FPS, cam = window.__cam ? window.__cam : camAt(t); const cp = new THREE.Vector3(...cam.pos);
  camera.position.copy(cp); camera.lookAt(...cam.look); camera.rotation.z += cam.roll; camera.fov = cam.fov; camera.updateProjectionMatrix();
  // ---------------- world state
  { const s = t - MIDNIGHT(t); const sec12 = ((43200 + s) % 43200 + 43200) % 43200; const hh = Math.floor(sec12 / 3600), mm = Math.floor((sec12 % 3600) / 60), ss = sec12 % 60; const fr = ss - Math.floor(ss); const u = clamp(fr / 0.12), snap = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; const sq = Math.floor(ss) + snap; setHands(HW.clockHands, hh, mm + sq / 60, sq); HW.pendulum.rotation.z = 0.2 * Math.sin(Math.PI * (t - MIDNIGHT(t))); }
  HW.door.rotation.y = -doorAngle(t);
  const hl = hallLevel(t); HW.hallLight.intensity = 16 * hl; HW.bulb.material.emissiveIntensity = 2.6 * hl + 0.05; HW.bulbGlow.material.opacity = 0.8 * hl;
  const lo = lampOn(t); HW.lamp.intensity = lo ? 4.5 : 0; HW.lampShade.material.emissiveIntensity = lo ? 0.8 : 0.0; HW.lampGlow.visible = lo;
  HW.hemi.intensity = t < WAKE ? 0.6 : 1.0; HW.moon.intensity = t < WAKE ? 62 : 55;
  HW.blanket.position.y = bed0b - (t >= WAKE ? 0.13 : 0); // he lies on top of the blanket when he wakes (a flat sprite would sink into it)
  photoPlane.visible = t >= 29.24 && t < 32.47; if (photoPlane.visible) { photoPlane.lookAt(camera.position); photoPlane.rotateZ(-0.05); }
  HW.fanBlades.rotation.y = t * 2.4;
  for (const c of HW.curtains) { const pos = c.m.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const x = c.base[i * 3], y = c.base[i * 3 + 1]; const low = clamp((0.875 - y) / 1.75); pos.setZ(i, 0.06 * Math.sin(x * 22 + t * 0.9 * c.s) * (0.5 + 0.5 * low) + 0.05 * low * Math.sin(t * 0.7 + c.s)); } pos.needsUpdate = true; c.m.geometry.computeVertexNormals(); }
  { const p = HW.dust.geometry.attributes.position; for (let i = 0; i < p.count; i++) { p.setY(i, HW.dustBase[i * 3 + 1] + 0.05 * Math.sin(t * 0.4 + i)); p.setX(i, HW.dustBase[i * 3] + 0.04 * Math.sin(t * 0.3 + i * 2)); } p.needsUpdate = true; }
  HW.caster.visible = false;
  // ---------------- actors
  const hd = (arr) => { const a = fk(arr, f - 1), b = fk(arr, f + 1); return a && b ? [b.anchor[0] - a.anchor[0], b.anchor[2] - a.anchor[2]] : [0, 0]; };
  const kk = KK[f], km = MM[f], kp = PP[f], ks = SS[f], kg = GG[f];
  const vK = view(cam, ...hd(KK), fdK, !kk || !(kk.mode === "run" || kk.mode === "reach"), kk && kk.anchor), vM = view(cam, ...hd(MM), fdM, !km, km && km.anchor), vP = view(cam, ...hd(PP), fdP, !kp, kp && kp.anchor), vS = view(cam, ...hd(SS), fdS, !ks || ks.mode !== "walk", ks && ks.anchor), vG = view(cam, 0, 0, 1, true, kg && kg.anchor);
  fdK = vK.fd; fdM = vM.fd; fdP = vP.fd; fdS = vS.fd;
  const m = morphK(t); const glitch = m > 0 && m < 0.75 && Math.sin(f * 12.9898) * 43758.5 % 1 > 0.35; // the change flickers in, then settles
  const rows = [[kid, kk, vK, actKid, BODY.kid.head, 1], [mom, km, vM, actMom, BODY.mom.head, 1], [pale, kp, vP, actPale, BODY.mom.head, glitch ? m : 1 - m], [fig, ks, vS, actFig, BODY.mom.head, glitch ? 1 - m : m], [ghost, kg, vG, actGhost, BODY.kid.head, 1]];
  for (const [a, k, v, act, hl2, op] of rows) {
    a.g.visible = !!k && op > 0.02; a.shadow.visible = false; if (!a.g.visible) continue;
    const o = act(a.P, t, k, v); await a.draw(o.pose, o);
    const ctr = place(a, k, k.dy, cp, hl2);
    const c = lightAt(ctr, t).multiplyScalar(fade(t)); if (a === ghost) c.setRGB(0.5, 0.55, 0.68); a.mesh.material.color.copy(c); a.mesh.material.opacity = op;
    if (a === pale || a === fig || a === ghost) a.shadow.visible = false; // they cast no shadow
    if (a === fig && glitch) a.g.position.x += 0.02 * Math.sin(f * 7.1);
    a.o = o;
  }
  // ---------------- DoF, whip blur, grade
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); bokeh.uniforms.focus.value = dist; bokeh.uniforms.aperture.value = Math.min(0.0012, 0.0016 / Math.max(0.8, dist)); bokeh.uniforms.maxblur.value = 0.012;
  let blur = 0; if (!window.__cam && !cutBetween(t - 1.5 / FPS, t)) { const pc = camAt(Math.max(0, t - 1 / FPS)); const dl = Math.hypot(cam.look[0] - pc.look[0], cam.look[1] - pc.look[1], cam.look[2] - pc.look[2]) + 0.35 * Math.hypot(cam.pos[0] - pc.pos[0], cam.pos[1] - pc.pos[1], cam.pos[2] - pc.pos[2]); blur = clamp((dl * FPS / Math.max(2.5, dist * 2.4) - 3.0) * 2.6, 0, 8); }
  renderer.domElement.style.filter = blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : "none";
  grade.uniforms.fade.value = fade(t); grade.uniforms.seed.value = (f % 97) * 1.37; grade.uniforms.flash.value = flash(t);
  grade.uniforms.tint.value.set(0.93, 1.0, 1.1);
  HW.dome.position.copy(camera.position);
  composer.render();
  // ---------------- captions
  let gi = -1; for (let i = 0; i < groups.length; i++) if (t >= groups[i].a - 0.03) gi = i; const gc = groups[Math.max(0, gi)]; const age = t - gc.a;
  capEl.textContent = gc.text; { const ml = Math.max(...gc.text.split(/\s+/).map((w) => w.length)); capEl.style.fontSize = Math.min(80, Math.floor(630 / (ml * 0.7))) + "px"; } capEl.style.transform = `translate(-50%,0) scale(${(0.8 + 0.2 * Math.min(1, Math.max(0, age) / 0.12)).toFixed(3)})`; capEl.style.opacity = t > W.end + 0.1 || t < 0.05 || (t > FLASH + 0.2 && t < WAKE) ? "0" : "1";
  return { t };
};
// ---- audit: occlusion / readability metrics for the camera path
let OCC = null;
window.auditFrame = async (f) => {
  await window.renderFrame(f);
  if (!OCC) { OCC = []; const skip = new Set([kid.g, mom.g, pale.g, fig.g, ghost.g, photoPlane]); scene.traverse((o) => { if (!o.isMesh || o.isPoints || o.isSprite) return; const m = o.material; if (!m || m.transparent || m.side === THREE.BackSide || m.depthWrite === false || m.visible === false || m.colorWrite === false) return; let p = o, bad = false; while (p) { if (skip.has(p)) bad = true; p = p.parent; } if (!bad) OCC.push(o); }); }
  const rc = new THREE.Raycaster(); camera.updateMatrixWorld(true); const cp = camera.position.clone();
  const vis = OCC.filter((o) => { let p = o; while (p) { if (p.visible === false) return false; p = p.parent; } return true; });
  const hit = (dir, far) => { rc.set(cp, dir); rc.near = 0.02; rc.far = far; const h = rc.intersectObjects(vis, false); return h[0] || null; };
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
  const acts = [["K", kid], ["M", mom], ["P", pale], ["S", fig], ["G", ghost]].filter(([, a]) => a.g.visible).map(([n, a]) => { const tp = headOf(n, f / FPS); const tv = new THREE.Vector3(...tp); const d = tv.clone().sub(cp), dist = d.length(); d.normalize(); const ndc = tv.clone().project(camera); const inF = ndc.z < 1 && Math.abs(ndc.x) < 0.95 && ndc.y > -0.4 && ndc.y < 0.95; const h = hit(d, dist - 0.25); return { n, dist, inF, ang: Math.acos(Math.max(-1, Math.min(1, d.dot(fwd)))), blocked: !!h, hit: h ? [h.point.x, h.point.y, h.point.z].map((v) => +v.toFixed(2)) : null, ndcY: +ndc.y.toFixed(2), ndcX: +ndc.x.toFixed(2) }; });
  acts.sort((a, b) => a.ang - b.ang); const prim = acts[0] || null;
  let inside = 0; for (const dd of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (hit(new THREE.Vector3(...dd), 0.12)) inside++;
  return { f, t: +(f / FPS).toFixed(2), cam: [cp.x, cp.y, cp.z].map((x) => +x.toFixed(2)), prim: prim && { n: prim.n, dist: +prim.dist.toFixed(2), inF: prim.inF, blocked: prim.blocked, hit: prim.hit, ndcY: prim.ndcY }, acts: acts.map((a) => ({ n: a.n, inF: a.inF, bl: a.blocked, d: +a.dist.toFixed(2), y: a.ndcY, x: a.ndcX })), inside };
};
window.__ready = true;
