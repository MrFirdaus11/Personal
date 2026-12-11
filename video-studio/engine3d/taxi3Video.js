import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildTaxi, updateWorld, PHONE, PASS_HIP } from "./taxiWorld.js";
import { PICK_S } from "./taxiAnim.js";
import { buildHouse } from "./taxi3Set.js";
import { FPS, NF, W, sopirK, penK, jagK, istriK, BODY, fade, dist, speed, brakeAt, WAR_S, HOUSE_S, ARRIVE, DRVDOOR, RDOOR, LOCK_T, knobDrop, beltU, BELT_CLICK, breath, GHOST_PUFF, KPHONE, ENV_W, ENV_D, mistK, MIST, WIND, ARMAN_T, BACK_IN, SEATED_AT } from "./taxi3Anim.js";
import { camAt, headOf, cutBetween } from "./taxi3Cam.js";
import { actSopir, actPen, actJag, actIstri } from "./taxi3Acting.js";
import { buildCharacter } from "./rig/char.js";
import { sopir, penumpang, penjaga, arman, istri } from "./rig/defs5.js";
import { GAITS, clamp, lerp, idlePose, sm } from "./rig/motion.js";
import { glow } from "./lib.js";

const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const WD = 720, HT = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(WD, HT); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, WD / HT, 0.02, 220);
const HW = buildTaxi(scene, { splitDoor: true, rearDoor: true, knobs: true }); scene.background = new THREE.Color("#04050d");
HW.warung.traverse((o) => { if (o.isMesh && o.geometry.type === "SphereGeometry" && Math.abs(o.position.x + 1.6) < 0.01 && Math.abs(o.position.z - 0.95) < 0.01) o.position.z = -1.15; }); // the kettle, as in Part 2
const house = buildHouse(HW); scene.add(house);

async function makeActor(P, px) {
  const Wd = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); const Bs = Math.max((-probe.top + 0.9 * Wd) * 1.22, 3.6 * Wd), yBot = 0.18 * Wd;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false, clippingPlanes: [clip] })); const py = (Bs / 2 - yBot) * K + 0.035; mesh.position.y = py;
  const g = new THREE.Group(); g.add(mesh); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x03020a, transparent: true, opacity: 0.4, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image();
  return { P, g, mesh, py, shadow, Bs, clip, hands: null, async draw(pose, o) {
    const r = buildCharacter({ ...P, mood: o.mood, sweat: o.sweat, look: o.look, lookY: o.lookY, tear: o.tear, faceShift: o.faceShift, blink: o.blink, noShadow: true, pose }, "a");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; this.hands = r.hands; return r.hands; } };
}
const RIM = "#aebcd8"; // night: arms get a pale rim (rig P.armRim)
const drv = await makeActor({ ...sopir, armRim: RIM }, 1024), pen = await makeActor(penumpang, 1024), jag = await makeActor({ ...penjaga, armRim: RIM }, 1024), ist = await makeActor({ ...istri, armRim: RIM }, 1024);

// ---------------- Arman alive: a portrait for the news photo
const armanImg = await (async () => {
  const pose = idlePose(arman, 0, 1); pose.sy = 1; pose.sx = 1; pose.dx = 0; pose.lean = 0; pose.arms = { L: { e: [-0.14, 0.4], h: [-0.12, 0.8] }, R: { e: [0.14, 0.4], h: [0.12, 0.8] } };
  const r = buildCharacter({ ...arman, mood: "smile", noShadow: true, pose, look: 0, lookY: 0 }, "ar"); const Wd = arman.headW, vw = 1.9 * Wd, vh = vw * 1.25, y0 = r.top - 0.16 * Wd;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="${-vw / 2} ${y0} ${vw} ${vh}"><defs>${r.defs}</defs>${r.body}</svg>`;
  const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await im.decode(); return im;
})();
function photo(g, x, y, w, h) { const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, "#d8c0a0"); gr.addColorStop(1, "#8a6a50"); g.fillStyle = gr; g.fillRect(x, y, w, h);
  const s = Math.max(w / 600, h / 750); const dw = 600 * s, dh = 750 * s; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(armanImg, x + (w - dw) / 2, y + (h - dh) * 0.25, dw, dh); g.restore(); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function canvasTex(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, t }; }

// ---------------- the old phone (Part 2), dark, where it slid on the back seat
{ const OLD = [-0.38, 0.537, 0.86], Y = 0.2; const oy = new THREE.Group(); oy.position.set(OLD[0] + Math.sin(Y + 0.3) * 0.12, OLD[1], OLD[2] + Math.cos(Y) * 0.12); oy.rotation.y = Y + 0.55; HW.car.add(oy); HW.oldPhone = oy;
  const ph = new THREE.Group(); ph.rotation.set(-Math.PI / 2, 0, Math.PI); ph.position.y = 0.008; oy.add(ph); ph.add(new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.145, 0.014), new THREE.MeshStandardMaterial({ color: "#1c1c22", roughness: 0.45, metalness: 0.3 })));
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.127), new THREE.MeshStandardMaterial({ color: "#050608", roughness: 0.15, metalness: 0.4 })); sc.position.z = 0.0072; ph.add(sc); }

// ---------------- hand-held phones, the POV insert phone, the letter
function makePhone(tex, w = 0.1, h = 0.19) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), new THREE.MeshStandardMaterial({ color: "#111114", roughness: 0.4 }))); const sc = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.88, h * 0.905), new THREE.MeshBasicMaterial({ map: tex, fog: false })); sc.position.z = 0.0065; g.add(sc); g.userData.screen = sc; scene.add(g); return g; }
const NEWSC = canvasTex(360, 720);
const drvPhone = makePhone(HW.phoneTex, 0.075, 0.143), jagPhone = makePhone(NEWSC.t, 0.085, 0.165);
const inkM = new THREE.MeshBasicMaterial({ color: "#100c14" });
const insPhone = makePhone(NEWSC.t); for (const [x, y] of [[-0.056, -0.045], [0.056, -0.03]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.017, 16, 12), inkM); s.position.set(x, y, -0.004); insPhone.add(s); }
const LET = canvasTex(440, 640);
const letter = new THREE.Group(); scene.add(letter);
{ const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.112, 0.163), new THREE.MeshStandardMaterial({ map: LET.t, roughness: 0.9, side: THREE.DoubleSide })); letter.add(pm); letter.userData.paper = pm;
  for (const [x, y] of [[-0.058, -0.05], [-0.058, -0.03], [0.058, -0.045], [0.058, -0.022]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.013, 14, 10), inkM); s.position.set(x, y, -0.004); letter.add(s); }
  const L = new THREE.PointLight("#ffe0b0", 0.22, 0.8, 1.5); L.position.set(0.02, 0.06, 0.12); letter.add(L); }
// the envelope (in a hand); a paper tongue shows once it is opened
const envelope = new THREE.Group(); scene.add(envelope);
{ const ENVC = canvasTex(256, 168); const g = ENVC.c.getContext("2d"); g.fillStyle = "#ece2c8"; g.fillRect(0, 0, 256, 168); g.strokeStyle = "rgba(120,100,70,.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 92); g.lineTo(256, 0); g.stroke();
  g.fillStyle = "rgba(90,66,40,.35)"; for (const [x, y, r] of [[40, 130, 16], [200, 40, 12], [220, 140, 10]]) { g.beginPath(); g.ellipse(x, y, r * 1.4, r, 0.4, 0, 7); g.fill(); } // wet-earth stains
  g.fillStyle = "#3a2a20"; g.font = "italic 24px Georgia, serif"; g.textAlign = "center"; g.fillText("untuk yang mengantar", 128, 140); ENVC.t.needsUpdate = true;
  envelope.add(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.004), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial(i === 4 ? { map: ENVC.t, roughness: 0.9 } : { color: "#e4d9bc", roughness: 0.9 }))));
  const tongue = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.08), new THREE.MeshStandardMaterial({ color: "#f4efe2", roughness: 0.9 })); tongue.position.set(0, 0.06, 0.003); envelope.add(tongue); envelope.userData.tongue = tongue; }

// ---------------- the seatbelt (rear left): segments re-laid every frame, in car coordinates
const BLT = { ANCHOR: [-1.0, 1.5, 1.27], HANG: [-1.0, 0.8, 1.24], PMID: [-1.0, 1.2, 1.27], SHOULDER: [-0.74, 1.3, 1.0], CHEST: [-0.5, 1.02, 0.78], BUCKLE: [-0.12, 0.6, 0.98], LAP_A: [-0.98, 0.6, 1.0], LAP_M: [-0.52, 0.66, 0.76], PULL: [-0.86, 1.12, 0.86], OVER: [-0.42, 0.86, 0.72] };
const beltM = new THREE.MeshStandardMaterial({ color: "#a8a496", roughness: 0.7, emissive: "#24232a", emissiveIntensity: 1 }); // a worn light-grey belt: reads against the dark seat
const segs = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.008, 1), beltM); HW.car.add(m); segs.push(m); }
const tongueM = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.07), new THREE.MeshStandardMaterial({ color: "#c8ccd4", metalness: 0.7, roughness: 0.3 })); HW.car.add(tongueM);
{ const bk = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.1), new THREE.MeshStandardMaterial({ color: "#1a1a20", roughness: 0.6 })); bk.position.set(BLT.BUCKLE[0] + 0.01, BLT.BUCKLE[1] - 0.04, BLT.BUCKLE[2] + 0.02); HW.car.add(bk); const bt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.03), new THREE.MeshStandardMaterial({ color: "#b02020" })); bt.position.set(BLT.BUCKLE[0] + 0.01, BLT.BUCKLE[1] - 0.012, BLT.BUCKLE[2] + 0.04); HW.car.add(bt); }
const V3 = (a) => new THREE.Vector3(...a), Z = new THREE.Vector3(0, 0, 1);
function layStrap(lines) { let i = 0; for (const pts of lines) for (let k = 0; k < pts.length - 1; k++) { const a = V3(pts[k]), b = V3(pts[k + 1]), d = b.clone().sub(a), L = d.length(); const m = segs[i++]; m.visible = L > 1e-3; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, 1, L); m.quaternion.setFromUnitVectors(Z, d.normalize()); } for (; i < segs.length; i++) segs[i].visible = false; }
const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
function belt(t) {
  const u = beltU(t), br = breath(t) * 0.018, chest = [BLT.CHEST[0], BLT.CHEST[1], BLT.CHEST[2] - br], sh = [BLT.SHOULDER[0], BLT.SHOULDER[1], BLT.SHOULDER[2] - br * 0.5];
  if (t >= BELT_CLICK) { layStrap([[BLT.ANCHOR, sh, chest, BLT.BUCKLE], [BLT.LAP_A, BLT.LAP_M, BLT.BUCKLE]]); tongueM.position.set(...L3(chest, BLT.BUCKLE, 0.9)); return; }
  if (u <= 0) { layStrap([[BLT.ANCHOR, BLT.HANG]]); tongueM.position.set(...BLT.HANG); return; }
  const tp = u < 0.35 ? L3(BLT.HANG, BLT.PULL, sm(u / 0.35)) : u < 0.8 ? L3(BLT.PULL, BLT.OVER, sm((u - 0.35) / 0.45)) : L3(BLT.OVER, BLT.BUCKLE, sm((u - 0.8) / 0.2));
  const s = L3(BLT.PMID, BLT.SHOULDER, sm(u / 0.5)); const pts = [BLT.ANCHOR, s];
  if (u > 0.6) pts.push(L3(L3(s, tp, 0.5), BLT.CHEST, sm((u - 0.6) / 0.3))); pts.push(tp); layStrap([pts]);
  tongueM.position.set(...tp); tongueM.position.y += 0.004 * Math.sin(t * 40) * (u < 1 ? 1 : 0);
}
// ghost breath where a mouth would be; the mist; ground fog
const gPuffs = []; for (let i = 0; i < 3; i++) { const p = glow(0xe8f0ff, 0.2, 0); p.material.blending = THREE.NormalBlending; HW.car.add(p); gPuffs.push(p); }
const mist = []; for (let i = 0; i < 18; i++) { const p = glow(0xd6e4f2, 0.5, 0); p.material.blending = THREE.NormalBlending; p.material.depthWrite = false; scene.add(p); mist.push(p); }
const fog = []; for (let i = 0; i < 12; i++) { const p = glow(0xc8d6e8, 1.6, 0); p.material.blending = THREE.NormalBlending; scene.add(p); fog.push(p); }

// ---------------- captions (2-word chunks, break on punctuation, quotes stripped)
const words = await (await fetch("/taxivo3/words.json")).json();
const groups = (() => { const g = []; let cur = []; const clean = (w) => w.replace(/["“”]/g, "").replace(/[.,!?;:…]+$/, ""); const flush = () => { if (cur.length) { g.push({ text: cur.map((i) => clean(words[i].word)).join(" "), a: words[cur[0]].start, b: words[cur[cur.length - 1]].end }); cur = []; } }; words.forEach((w, i) => { cur.push(i); if (cur.length === 2 || /[.,!?;:…]["”]?$/.test(w.word)) flush(); }); flush(); return g; })();
const capEl = document.getElementById("cap"), mirEl = document.getElementById("mirror");

// ---------------- post
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(WD, HT); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 3, aperture: 0.0002, maxblur: 0.012 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 0.85 }, vig: { value: 0.62 }, fade: { value: 1 }, seed: { value: 0 }, tint: { value: new THREE.Vector3(0.95, 1.0, 1.08) }, sepia: { value: 0 } },
  vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig,fade,seed,sepia;uniform vec3 tint;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat)*tint;col=mix(col,vec3(l*1.08,l*0.95,l*0.78),sepia);col=(col-.5)*1.1+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*2.0;col+=(h(vUv*vec2(720.,1280.))-.5)*(0.045+0.03*sepia);col=col*fade;gl_FragColor=vec4(col,1.);}" });
composer.addPass(grade);

// ---------------- screens: the news (with the address), the map, the letter
const ADDR = "Jl. Kenanga No. 7, Desa Sukamaju";
function drawNews(t) { const g = NEWSC.c.getContext("2d"), Wc = 360, Hc = 720;
  g.fillStyle = "#f4f2ee"; g.fillRect(0, 0, Wc, Hc);
  g.fillStyle = "#b2221c"; g.fillRect(0, 0, Wc, 64); g.fillStyle = "#fff"; g.font = "800 24px Arial"; g.textAlign = "left"; g.fillText("BERITA DAERAH", 18, 41); g.font = "400 15px Arial"; g.textAlign = "right"; g.fillText("Arsip", Wc - 16, 40);
  g.fillStyle = "#1a1a1a"; g.textAlign = "left"; g.font = "800 24px Arial"; ["Mobil Terjun ke Sungai,", "Seorang Pria Tewas"].forEach((l, i) => g.fillText(l, 18, 98 + i * 30));
  photo(g, 18, 140, Wc - 36, 210); g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(18, 318, Wc - 36, 32); g.fillStyle = "#fff"; g.font = "600 15px Arial"; g.fillText("Korban: ARMAN (34)", 28, 340);
  g.fillStyle = "#333"; g.font = "400 17px Arial"; ["Korban diketahui tinggal di", "dekat lokasi kejadian."].forEach((l, i) => g.fillText(l, 18, 384 + i * 24));
  const hl = clamp((t - (W.alamat0 - 0.1)) / 0.5); // the address, highlighted as his eyes find it
  if (hl > 0) { g.fillStyle = `rgba(255,214,40,${0.75 * hl})`; rr(g, 12, 426, (Wc - 24) * hl, 62, 6); g.fill(); }
  g.fillStyle = "#1a1a1a"; g.font = "700 18px Arial"; g.fillText("Alamat: Jl. Kenanga No. 7,", 20, 452); g.fillText("Desa Sukamaju", 20, 476);
  g.fillStyle = "#333"; g.font = "400 17px Arial"; ["Malam itu korban sedang", "dalam perjalanan pulang", "menemui istrinya."].forEach((l, i) => g.fillText(l, 18, 520 + i * 24));
  g.fillStyle = "#999"; g.font = "400 13px Arial"; g.fillText("Dibagikan 1.204 kali", 18, 610);
  NEWSC.t.needsUpdate = true; }
function drawMap(t) { const g = HW.phoneC.getContext("2d"), Wc = 360, Hc = 720;
  if (t < SEATED_AT) { g.fillStyle = "#06070a"; g.fillRect(0, 0, Wc, Hc); g.fillStyle = "#2a3040"; g.font = "300 60px Arial"; g.textAlign = "center"; g.fillText("00:31", Wc / 2, 200); HW.phoneTex.needsUpdate = true; return 0.2; }
  g.fillStyle = "#1c2230"; g.fillRect(0, 0, Wc, Hc);
  const prog = clamp((t - 24.6) / (ARRIVE + 1.8 - 24.6)), oy = prog * 360;
  g.save(); g.translate(0, oy); g.strokeStyle = "#2c3446"; g.lineWidth = 16; for (const [x0, y0, x1, y1] of [[-20, 120, 380, 60], [-20, 300, 380, 340], [-20, 520, 380, 470], [60, -400, 90, 800], [300, -400, 260, 800], [-20, -120, 380, -80]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  g.fillStyle = "#243a2c"; rr(g, 200, 140, 120, 110, 10); g.fill(); rr(g, 20, 380, 90, 70, 10); g.fill(); // fields
  g.strokeStyle = "#3a8af0"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(180, 760); g.lineTo(180, 330); g.lineTo(178, -60); g.lineTo(270, -100); g.stroke(); // the route
  g.fillStyle = "#e0403a"; g.beginPath(); g.arc(270, -100, 13, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(270, -100, 5, 0, 7); g.fill(); g.restore();
  g.fillStyle = "#3a8af0"; g.beginPath(); g.moveTo(180, 470); g.lineTo(198, 512); g.lineTo(180, 502); g.lineTo(162, 512); g.closePath(); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 3; g.stroke(); // the car
  g.fillStyle = "#1e6a3a"; g.fillRect(0, 0, Wc, 118); g.fillStyle = "#fff"; g.textAlign = "left"; g.font = "800 40px Arial"; g.fillText("↑", 22, 74); g.font = "700 24px Arial"; g.fillText("Jl. Kenanga No. 7", 70, 56); g.font = "400 18px Arial"; g.fillText("Desa Sukamaju", 70, 86);
  const left = Math.max(0, Math.ceil(3 * (1 - prog))); g.fillStyle = "#121620"; g.fillRect(0, Hc - 96, Wc, 96); g.fillStyle = "#f0f2f8"; g.font = "700 30px Arial"; g.fillText(t > ARRIVE + 1.5 ? "Tiba di tujuan" : `${left || 1} mnt`, 24, Hc - 44); g.fillStyle = "#8a94aa"; g.font = "400 17px Arial"; g.fillText(t > ARRIVE + 1.5 ? "Jl. Kenanga No. 7" : `${(1.2 * (1 - prog)).toFixed(1).replace(".", ",")} km · 00:3${Math.min(9, 4 + Math.floor(prog * 3))}`, 24, Hc - 18);
  HW.phoneTex.needsUpdate = true; return 1; }
function drawLetter(t) { const g = LET.c.getContext("2d"), Wc = 440, Hc = 640;
  const pg = g.createLinearGradient(0, 0, Wc, Hc); pg.addColorStop(0, "#f2ead6"); pg.addColorStop(1, "#ddd0b0"); g.fillStyle = pg; g.fillRect(0, 0, Wc, Hc);
  g.strokeStyle = "rgba(120,140,170,.25)"; g.lineWidth = 2; for (let y = 120; y < Hc - 30; y += 62) { g.beginPath(); g.moveTo(30, y); g.lineTo(Wc - 30, y); g.stroke(); }
  g.strokeStyle = "rgba(140,110,70,.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, Hc * 0.5); g.lineTo(Wc, Hc * 0.5 + 6); g.stroke(); // the fold
  g.fillStyle = "rgba(96,70,40,.4)"; for (const [x, y, r] of [[380, 70, 22], [60, 590, 18], [400, 560, 12]]) { g.beginPath(); g.ellipse(x, y, r * 1.3, r, 0.5, 0, 7); g.fill(); } // muddy prints
  g.fillStyle = "#1e2a4a"; g.textAlign = "left"; g.font = "italic 44px Georgia, serif";
  const L1 = ["Terima kasih", "sudah mengantarkan", "saya."], L2 = ["Sekarang, giliran", "saya mengantarkan", "Bapak."];
  L1.forEach((l, i) => g.fillText(l, 36, 108 + i * 62));
  const a2 = clamp((t - (W.sekarang - 0.35)) / 0.6); g.globalAlpha = a2; g.fillStyle = "#3a1414"; L2.forEach((l, i) => g.fillText(l, 36, 108 + (i + 4) * 62)); g.globalAlpha = 1;
  if (a2 > 0) { g.fillStyle = `rgba(70,30,20,${0.5 * a2})`; g.beginPath(); g.ellipse(250, 600, 30, 10, 0, 0, 7); g.fill(); g.fillRect(244, 560, 4, 40 * a2); } // a run of ink, still wet
  LET.t.needsUpdate = true; }

function view(cam, hx, hz, prev, stat, at) { const fx = cam.look[0] - cam.pos[0], fz = cam.look[2] - cam.pos[2], L = Math.hypot(fx, fz) || 1; const rx = -fz / L, rz = fx / L; const side = (p) => { if (!at) return 1; const d = (p[0] - at[0]) * rx + (p[2] - at[2]) * rz; return Math.abs(d) < 0.03 ? 1 : Math.sign(d); }; const h = Math.hypot(hx, hz); if (stat || h < 1e-3) return { fd: prev, sideK: 0.35, side }; const d = (hx * rx + hz * rz) / h; return { fd: Math.abs(d) < 0.06 ? prev : Math.sign(d), sideK: clamp(Math.abs(d), 0.22, 1), side }; }
function place(a, k, cp) {
  const anc = new THREE.Vector3(...k.anchor); const yaw = Math.atan2(cp.x - anc.x, cp.z - anc.z); a.g.position.copy(anc); a.g.rotation.y = yaw; a.mesh.rotation.z = 0; a.mesh.position.set(0, a.py, 0);
  a.shadow.visible = !k.seated && a.g.visible; a.shadow.position.set(anc.x, anc.y + 0.012, anc.z); a.shadow.scale.set(0.3, 0.14, 1); a.shadow.material.opacity = 0.42;
  a.clip.constant = k.seated ? -k.seated : 1e3;
}
function handWorld(a, side) { const h = a.hands && a.hands[side]; if (!h) return null; a.g.updateMatrixWorld(true); return a.g.localToWorld(new THREE.Vector3(h[0] * K, 0.035 - h[1] * K, 0.04)); }
const inCar = (p) => Math.abs(p.x) < 1.12 && p.z > -1.75 && p.z < 1.8 && p.y < 1.85;
function lightAt(p, t) {
  let c;
  if (inCar(p)) { c = new THREE.Color(0.52, 0.58, 0.76); c.lerp(new THREE.Color(0.45, 0.75, 0.9), p.z < 0 ? 0.2 : 0.05); c.lerp(new THREE.Color(0.9, 0.78, 0.6), 0.22); return c.multiplyScalar(0.94); }
  c = new THREE.Color(0.45, 0.5, 0.7);
  if (t < ARRIVE) { const wz = dist(t) - WAR_S; const k2 = clamp(1 - Math.hypot(p.x - 7.3, p.z - wz) / 7); c.lerp(new THREE.Color(1.0, 0.82, 0.62), 0.9 * k2); }
  else { const hz = dist(t) - HOUSE_S; const k2 = clamp(1 - Math.hypot(p.x - 7.6, p.z - hz - 0.2) / 7.5); c.lerp(new THREE.Color(1.0, 0.8, 0.6), 0.75 * k2); }
  return c;
}
const houseDoorAng = (t) => 1.35 * sm((t - 31.25) / 0.55);
let fdD = 1, fdI = 1;
window.renderFrame = async (f) => {
  const t = f / FPS, cam = window.__cam ? window.__cam : camAt(t); const cp = new THREE.Vector3(...cam.pos);
  // ---------------- world state
  const d = dist(t), v = speed(t), there = t >= ARRIVE;
  const cold = t < SEATED_AT ? 0.5 : t < W.terima - 1 ? 0.65 : t < ARRIVE ? 0.85 : t < MIST[1] ? (cam.pos[0] > 1.5 && cam.pos[2] > 0.5 && t < 59 ? 0.25 : 0.5) : t < ARMAN_T ? 0.35 : 0.35 + 0.6 * clamp((t - ARMAN_T) / 2.5);
  updateWorld(HW, { d, v, brake: brakeAt(t), pickS: PICK_S, warS: WAR_S, cold, mud: 0.95, t });
  HW.pickLamp.visible = HW.pickSign.visible = false; HW.warung.visible = !there; house.visible = there; house.position.z = d - HOUSE_S;
  for (const r of HW.rep) { const p = r.obj.position; if (!there && p.x > 4 && p.x < 13 && Math.abs(p.z - (d - WAR_S)) < 6) r.obj.visible = false; if (there && p.x > 4 && Math.abs(p.z - house.position.z) < 11) r.obj.visible = false; }
  HW.door.rotation.y = DRVDOOR(t); HW.rdoor.rotation.y = RDOOR(t); HW.houseDoor.rotation.y = houseDoorAng(t);
  for (const k of HW.knobs) k.position.y = k.userData.y0 - 0.042 * knobDrop(t);
  for (const b of HW.beams) b.intensity = 55; for (const g of HW.heads) g.scale.setScalar(0.75);
  HW.domeLight.intensity = t < SEATED_AT ? 2.6 : t < W.dengan22 ? (there ? 2.2 : 1.6) : 2.2; HW.domeLamp.material.emissiveIntensity = 1.4; HW.cabin.intensity = 1.0;
  HW.oldPhone.visible = t < ARMAN_T;
  const on = drawMap(t); if (t < KPHONE[1]) drawNews(t); if (cam.insert === "letter") drawLetter(t);
  HW.phone.visible = t >= SEATED_AT; HW.phoneLight.intensity = t >= SEATED_AT && on > 0.5 ? 0.9 : 0;
  belt(t);
  // camera
  camera.position.copy(cp); camera.lookAt(...cam.look); camera.rotation.z += cam.roll; camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  // ---------------- actors
  const kd = DD[f], kp = penK(t), kj = jagK(t), ki = II[f], mk = mistK(t);
  const vD = view(cam, ...hd(DD, f), fdD, !kd || kd.mode !== "walk", kd && kd.anchor); fdD = vD.fd;
  const vI = view(cam, ...hd(II, f), fdI, !ki || ki.mode !== "walk", ki && ki.anchor); fdI = vI.fd;
  const vP = view(cam, 0, 0, 1, true, kp && kp.anchor), vJ = view(cam, 0, 0, 1, true, kj && kj.anchor);
  const ctx = { guard: kj ? headOf("G", t) : null, driver: kd ? headOf("D", t) : null, wife: ki ? headOf("I", t) : null, mist: mk ? [mk.pos[0], 1.3, mk.pos[2]] : null };
  const rows = [[drv, kd, vD, actSopir, "D"], [pen, kp, vP, actPen, "P"], [jag, kj, vJ, actJag, "G"], [ist, ki, vI, actIstri, "I"]];
  drvPhone.visible = jagPhone.visible = envelope.visible = false;
  for (const [a, k, vw, act, who] of rows) {
    a.g.visible = !!k && !cam.insert; a.shadow.visible = false; if (!a.g.visible) continue;
    const o = act(a.P, t, k, vw, ctx); await a.draw(o.pose, o);
    place(a, k, camera.position);
    const ctr = new THREE.Vector3(k.anchor[0], k.anchor[1] + 1.0, k.anchor[2]);
    a.mesh.material.color.copy(lightAt(ctr, t)); a.mesh.material.opacity = 1;
    if (who === "P") a.mesh.material.color.setRGB(0.78, 0.84, 0.96); // pale, cold, and clearly there
    if (o.phoneHand) { const ph = who === "D" ? drvPhone : jagPhone; const hp = handWorld(a, o.phoneHand); if (hp) { ph.visible = true; ph.position.copy(hp); ph.quaternion.copy(camera.quaternion); ph.rotateY((o.phoneHand === "R" ? -1 : 1) * 0.35); ph.rotateX(-0.15); } }
    if (o.envHand && ((who === "I" && t >= ENV_W[0] && t < ENV_W[1]) || (who === "D" && t >= ENV_D[0] && t < ENV_D[1]))) { const hp = handWorld(a, o.envHand); if (hp) { envelope.visible = true; envelope.position.copy(hp); envelope.quaternion.copy(camera.quaternion); envelope.rotateZ((o.envHand === "R" ? -1 : 1) * 0.25); envelope.rotateX(-0.2); if (who === "D" && k.mode === "drive") { envelope.rotateZ((o.envHand === "R" ? 1 : -1) * 0.25); envelope.position.y += 0.03; } envelope.userData.tongue.visible = t > W.membuka + 0.4; envelope.userData.tongue.position.y = 0.02 + 0.045 * sm((t - W.membuka - 0.4) / 0.6); } }
  }
  // ---------------- inserts: the news phone, the letter
  insPhone.visible = cam.insert === "news"; letter.visible = cam.insert === "letter";
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); const upv = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  if (cam.insert === "news") { insPhone.position.copy(camera.position).addScaledVector(fwd, 0.3); insPhone.quaternion.copy(camera.quaternion); insPhone.rotateX(-0.12); insPhone.rotateZ(0.04); insPhone.position.addScaledVector(upv, 0.004 * Math.sin(t * 2.3) - 0.004); }
  if (cam.insert === "letter") { letter.position.copy(camera.position).addScaledVector(fwd, 0.3); letter.quaternion.copy(camera.quaternion); letter.rotateX(-0.08); letter.rotateZ(-0.03 + 0.01 * Math.sin(t * 1.3)); letter.position.addScaledVector(upv, 0.003 * Math.sin(t * 2.1) + 0.003 * Math.sin(t * 31) * (t > W.sekarang ? 1 : 0.4)); }
  // ---------------- breath (driver, cold) + the ghost's breath + mist + fog + leaves
  { const hp = headOf("D", t); const toCam = new THREE.Vector3(cp.x - hp[0], 0, cp.z - hp[2]).normalize();
    HW.puffs.forEach((p, i) => { const ph = ((t + i * 0.42) % 1.26) / 1.26; const pon = cold > 0.6 && kd && kd.mode === "drive" && !cam.insert && !cam.mirror; p.visible = !!pon; if (!pon) return; const side = new THREE.Vector3(-toCam.z, 0, toCam.x); p.position.set(hp[0] + toCam.x * 0.06 + side.x * (0.12 + 0.16 * ph), hp[1] - 0.13 + 0.12 * ph, hp[2] + toCam.z * 0.06 + side.z * (0.12 + 0.16 * ph)); p.scale.setScalar(0.06 + 0.16 * ph); p.material.opacity = 0.24 * Math.sin(Math.PI * ph) * clamp((cold - 0.6) * 4); }); }
  gPuffs.forEach((p, i) => { const ph = ((t + i * 0.55) % 1.6) / 1.6; const on2 = t >= GHOST_PUFF[0] && t < GHOST_PUFF[1] && !cam.insert; p.visible = on2; if (!on2) return; p.position.set(-0.5 + 0.02 * Math.sin(i * 2), 1.4 + 0.08 * ph, 0.84 - 0.22 * ph); p.scale.setScalar(0.05 + 0.15 * ph); p.material.opacity = 0.3 * Math.sin(Math.PI * ph) * (0.5 + 0.5 * breath(t)); });
  { const hz = house.position.z; const mz = (z) => z; // mist (car frame; the house has stopped)
    mist.forEach((s, i) => { if (!mk || cam.insert) { s.visible = false; return; } s.visible = true; const h = (i % 9) / 8, ring = i < 9 ? 0 : 1; const sw = t * (0.9 + 0.13 * i) + i * 1.7;
      const spreadW = lerp(0.6, 0.16 + 0.1 * Math.sin(h * Math.PI), mk.form), y = lerp(0.3 + 0.5 * h, 0.15 + 1.6 * h, mk.form);
      s.position.set(mk.pos[0] + Math.cos(sw) * spreadW * (ring ? 1 : 0.6), y + 0.04 * Math.sin(sw * 1.3), mz(mk.pos[2]) + Math.sin(sw) * spreadW * (ring ? 1 : 0.6));
      s.scale.setScalar(lerp(0.7, h > 0.85 ? 0.32 : 0.42, mk.form)); s.material.opacity = mk.a * (ring ? 0.12 : 0.2) * (h > 0.85 ? 1.2 : 1); });
    fog.forEach((s, i) => { const u = clamp((t - WIND[0]) / 4), a = clamp((t - WIND[0]) / 1) * (1 - clamp((t - 79.5) / 2.5)); if (u <= 0 || a <= 0 || cam.insert) { s.visible = false; return; } s.visible = true; const ang = -0.9 + 1.8 * (i / 11), r = 0.5 + 4.2 * u * (0.6 + 0.4 * ((i * 7) % 5) / 4);
      s.position.set(1.4 + Math.cos(ang) * r, 0.18 + 0.05 * (i % 3), 1.0 + Math.sin(ang) * r * 0.8 + 0.25 * Math.sin(t * 0.7 + i)); s.scale.set(1.4 + u, 0.55, 1); s.material.opacity = 0.16 * a; });
    HW.leaves.forEach((l) => { const ud = l.userData; const u = clamp((t - WIND[0] - ud.ph * 0.08) / (WIND[1] - WIND[0])); if (u <= 0) { l.position.set(...ud.p0); l.rotation.set(-Math.PI / 2, 0, 0); return; } const e = 1 - Math.pow(1 - u, 2);
      l.position.set(ud.p0[0] + 3.2 * e * ud.sp, 0.01 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.4)) * ud.sp + 0.08 * Math.sin(t * 9 + ud.ph), ud.p0[2] + 0.5 * Math.sin(t * 2 + ud.ph) * (1 - e)); l.rotation.set(-Math.PI / 2 + t * 6 * ud.sp * (1 - e), t * 4 + ud.ph, 0); }); }
  // ---------------- DoF, whip blur, grade
  const dist3 = cam.insert ? 0.3 : Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); bokeh.uniforms.focus.value = dist3; bokeh.uniforms.aperture.value = Math.min(cam.insert ? 0.004 : 0.0012, 0.0016 / Math.max(cam.insert ? 0.3 : 0.8, dist3)); bokeh.uniforms.maxblur.value = 0.012;
  let blur = 0; if (!window.__cam && !cutBetween(t - 1.5 / FPS, t)) { const pc = camAt(Math.max(0, t - 1 / FPS)); const dl = Math.hypot(cam.look[0] - pc.look[0], cam.look[1] - pc.look[1], cam.look[2] - pc.look[2]) + 0.35 * Math.hypot(cam.pos[0] - pc.pos[0], cam.pos[1] - pc.pos[1], cam.pos[2] - pc.pos[2]); blur = clamp((dl * FPS / Math.max(2.5, dist3 * 2.4) - 3.0) * 2.6, 0, 8); }
  renderer.domElement.style.filter = blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : "none";
  renderer.domElement.style.transform = cam.mirror ? "scaleX(-1)" : "none"; mirEl.style.display = cam.mirror ? "block" : "none";
  const lock = t >= LOCK_T && t < LOCK_T + 0.1 ? 1.25 : 1;
  grade.uniforms.fade.value = fade(t) * lock; grade.uniforms.seed.value = (f % 97) * 1.37; grade.uniforms.sat.value = t >= ARMAN_T ? 0.72 : 0.85;
  HW.dome.position.copy(camera.position);
  composer.render();
  // ---------------- captions
  let gi = -1; for (let i = 0; i < groups.length; i++) if (t >= groups[i].a - 0.03) gi = i; const gc = groups[Math.max(0, gi)]; const age = t - gc.a;
  capEl.textContent = gc.text; { const ml = Math.max(...gc.text.split(/\s+/).map((w) => w.length)); capEl.style.fontSize = Math.min(80, Math.floor(630 / (ml * 0.7))) + "px"; } capEl.style.transform = `translate(-50%,0) scale(${(0.8 + 0.2 * Math.min(1, Math.max(0, age) / 0.12)).toFixed(3)})`; capEl.style.opacity = t > W.end + 0.3 || t < 0.03 ? "0" : "1";
  return { t };
};
// tracks with gait phase (walks happen on the ground; the car-frame world only scrolls while nobody walks)
function pre(fn, wm, gaitOf) { const out = []; let u = 0; for (let f = 0; f <= NF; f++) { const t = f / FPS, k = fn(t); if (!k) { out.push(null); continue; } const a = fn(t - 0.03), b = fn(t + 0.03); const v = a && b ? Math.hypot(b.anchor[0] - a.anchor[0], b.anchor[2] - a.anchor[2]) / 0.06 : 0, vW = v / wm; const g = gaitOf(k.mode); if (g && vW > 0.3) { const sp = vW / g.v0, S = g.S0 * Math.max(0.3, Math.min(1, sp)); u = (u + (vW * g.c) / (2 * S) / FPS) % 1; } out.push({ ...k, gu: u, vW, v }); } return out; }
const DD = pre(sopirK, sopir.headW * K, (m) => (m === "walk" ? GAITS.walk : null)), II = pre(istriK, istri.headW * K, (m) => (m === "walk" ? GAITS.walk : null));
function hd(arr, f) { const a = arr[Math.max(0, f - 1)], b = arr[Math.min(NF, f + 1)]; return a && b ? [b.anchor[0] - a.anchor[0], b.anchor[2] - a.anchor[2]] : [0, 0]; }
// ---- audit: occlusion / readability metrics for the camera path
let OCC = null;
window.auditFrame = async (f) => {
  await window.renderFrame(f);
  if (!OCC) { OCC = []; const skip = new Set([drv.g, pen.g, jag.g, ist.g, insPhone, drvPhone, jagPhone, letter, envelope]); scene.traverse((o) => { if (!o.isMesh || o.isPoints || o.isSprite) return; const m = o.material; if (!m || m.transparent || m.side === THREE.BackSide || m.depthWrite === false || m.visible === false || m.colorWrite === false) return; if (segs.includes(o) || o === tongueM) return; let p = o, bad = false; while (p) { if (skip.has(p)) bad = true; p = p.parent; } if (!bad) OCC.push(o); }); }
  const rc = new THREE.Raycaster(); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); const cp = camera.position.clone();
  const vis = OCC.filter((o) => { let p = o; while (p) { if (p.visible === false) return false; p = p.parent; } return true; });
  const hit = (dir, far) => { rc.set(cp, dir); rc.near = 0.02; rc.far = far; const h = rc.intersectObjects(vis, false); return h[0] || null; };
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
  const acts = [["D", drv], ["P", pen], ["G", jag], ["I", ist]].filter(([, a]) => a.g.visible).map(([n, a]) => { const tp = headOf(n, f / FPS); const tv = new THREE.Vector3(...tp); const d = tv.clone().sub(cp), dist = d.length(); d.normalize(); const ndc = tv.clone().project(camera); const inF = ndc.z < 1 && Math.abs(ndc.x) < 0.95 && ndc.y > -0.4 && ndc.y < 0.95; const h = hit(d, dist - 0.25); return { n, dist, inF, ang: Math.acos(Math.max(-1, Math.min(1, d.dot(fwd)))), blocked: !!h, hit: h ? [h.point.x, h.point.y, h.point.z].map((v) => +v.toFixed(2)) : null, ndcY: +ndc.y.toFixed(2), ndcX: +ndc.x.toFixed(2) }; });
  acts.sort((a, b) => a.ang - b.ang); const prim = acts[0] || null;
  let inside = 0; for (const dd of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (hit(new THREE.Vector3(...dd), 0.08)) inside++;
  return { f, t: +(f / FPS).toFixed(2), cam: [cp.x, cp.y, cp.z].map((x) => +x.toFixed(2)), prim: prim && { n: prim.n, dist: +prim.dist.toFixed(2), inF: prim.inF, blocked: prim.blocked, hit: prim.hit, ndcY: prim.ndcY }, acts: acts.map((a) => ({ n: a.n, inF: a.inF, bl: a.blocked, d: +a.dist.toFixed(2), y: a.ndcY, x: a.ndcX })), inside };
};
window.__ready = true;
