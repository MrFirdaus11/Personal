import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildTaxi, updateWorld, PHONE, PASS_HIP } from "./taxiWorld.js";
import { dist as dist1, PICK_S } from "./taxiAnim.js";
import { FPS, NF, W, sopirK, penK, jagK, BODY, fade, drvScreen, oldPhoneOn, oldSlide, RING, KPHONE, newsScroll, honkAt, GRAB_T, DOOR_OPEN, MEMORY, WARUNG_Z, OUT_T, HONKS } from "./taxi2Anim.js";
import { camAt, headOf, cutBetween, OLD, OLD_YAW } from "./taxi2Cam.js";
import { actSopir, actPen, actJag } from "./taxi2Acting.js";
import { buildCharacter } from "./rig/char.js";
import { sopir, penumpang, penjaga, arman } from "./rig/defs5.js";
import { GAITS, clamp, lerp, idlePose, sm } from "./rig/motion.js";

const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const WD = 720, HT = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(WD, HT); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, WD / HT, 0.02, 220);
const HW = buildTaxi(scene, { splitDoor: true }); scene.background = new THREE.Color("#04050d");
const D0 = dist1(49.45), WAR_S = D0 - WARUNG_Z;
HW.warung.traverse((o) => { if (o.isMesh && o.geometry.type === "SphereGeometry" && Math.abs(o.position.x + 1.6) < 0.01 && Math.abs(o.position.z - 0.95) < 0.01) o.position.z = -1.15; }); // the kettle: out of the two-shot // where Part 1 stopped: the warung at z = WARUNG_Z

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
const drv = await makeActor({ ...sopir, armRim: RIM }, 1024), pen = await makeActor(penumpang, 1024), jag = await makeActor({ ...penjaga, armRim: RIM }, 1024);

// ---------------- Arman alive: a portrait (head + shoulders) for the photos
const armanImg = await (async () => {
  const pose = idlePose(arman, 0, 1); pose.sy = 1; pose.sx = 1; pose.dx = 0; pose.lean = 0; pose.arms = { L: { e: [-0.14, 0.4], h: [-0.12, 0.8] }, R: { e: [0.14, 0.4], h: [0.12, 0.8] } };
  const r = buildCharacter({ ...arman, mood: "smile", noShadow: true, pose, look: 0, lookY: 0 }, "ar"); const Wd = arman.headW, vw = 1.9 * Wd, vh = vw * 1.25, y0 = r.top - 0.16 * Wd;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="${-vw / 2} ${y0} ${vw} ${vh}"><defs>${r.defs}</defs>${r.body}</svg>`;
  const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await im.decode(); return im;
})();
function photo(g, x, y, w, h, warm = 0) { // Arman in a soft studio photo
  const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, warm ? "#d8c0a0" : "#9fb8d0"); gr.addColorStop(1, warm ? "#8a6a50" : "#4e6a86"); g.fillStyle = gr; g.fillRect(x, y, w, h);
  const s = Math.max(w / 600, h / 750); const dw = 600 * s, dh = 750 * s; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(armanImg, x + (w - dw) / 2, y + (h - dh) * 0.25, dw, dh); g.restore();
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function canvasTex(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, t }; }

// ---------------- props: the old phone on the back seat, hand-held phones, the POV insert phone
const OLDC = canvasTex(300, 560);
const oldYaw = new THREE.Group(); oldYaw.position.set(...OLD); oldYaw.rotation.y = OLD_YAW; HW.car.add(oldYaw);
const oldPh = new THREE.Group(); oldPh.rotation.set(-Math.PI / 2, 0, Math.PI); oldYaw.add(oldPh); oldPh.position.y = 0.008;
oldPh.add(new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.145, 0.014), new THREE.MeshStandardMaterial({ color: "#1c1c22", roughness: 0.45, metalness: 0.3 })));
{ const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.127), new THREE.MeshBasicMaterial({ map: OLDC.t, fog: false })); sc.position.z = 0.0072; oldPh.add(sc); }
const oldLight = new THREE.PointLight("#cfe0ff", 0, 1.6, 1.4); oldLight.position.set(OLD[0], OLD[1] + 0.16, OLD[2]); HW.car.add(oldLight);

function makePhone(tex, w = 0.1, h = 0.19) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), new THREE.MeshStandardMaterial({ color: "#111114", roughness: 0.4 }))); const sc = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.88, h * 0.905), new THREE.MeshBasicMaterial({ map: tex, fog: false })); sc.position.z = 0.0065; g.add(sc); g.userData.screen = sc; scene.add(g); return g; }
const NEWSC = canvasTex(360, 720);
const drvPhone = makePhone(HW.phoneTex, 0.075, 0.143), jagPhone = makePhone(NEWSC.t, 0.085, 0.165);
const insPhone = makePhone(NEWSC.t); const inkM = new THREE.MeshBasicMaterial({ color: "#100c14" }); const insHands = [];
for (const [x, y] of [[-0.056, -0.045], [0.056, -0.03], [0.056, -0.06]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.017, 16, 12), inkM); s.position.set(x, y, -0.004); insPhone.add(s); insHands.push(s); }

// ---------------- captions (2-word chunks, break on punctuation, quotes stripped)
const words = await (await fetch("/taxivo2/words.json")).json();
const groups = (() => { const g = []; let cur = []; const clean = (w) => w.replace(/["“”]/g, "").replace(/[.,!?;:]+$/, ""); const flush = () => { if (cur.length) { g.push({ text: cur.map((i) => clean(words[i].word)).join(" "), a: words[cur[0]].start, b: words[cur[cur.length - 1]].end }); cur = []; } }; words.forEach((w, i) => { cur.push(i); if (cur.length === 2 || /[.,!?;:]["”]?$/.test(w.word)) flush(); }); flush(); return g; })();
const capEl = document.getElementById("cap");

// ---------------- post
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(WD, HT); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 3, aperture: 0.0002, maxblur: 0.012 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 0.85 }, vig: { value: 0.62 }, fade: { value: 1 }, seed: { value: 0 }, tint: { value: new THREE.Vector3(0.95, 1.0, 1.08) }, sepia: { value: 0 } },
  vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig,fade,seed,sepia;uniform vec3 tint;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat)*tint;col=mix(col,vec3(l*1.08,l*0.95,l*0.78),sepia);col=(col-.5)*1.1+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*2.0;col+=(h(vUv*vec2(720.,1280.))-.5)*(0.045+0.03*sepia);col=col*fade;gl_FragColor=vec4(col,1.);}" });
composer.addPass(grade);

// ---------------- screens
const NUM = "+62 812-0•••-0317", MSG = ["Pak, kenapa berhenti?", "Saya masih duduk", "di belakang."], MSG2 = ["Pak, istri saya sudah", "menunggu. Tolong jangan", "buat dia menunggu", "lebih lama."];
function chatHead(g, Wc) { g.fillStyle = "#121a2c"; g.fillRect(0, 0, Wc, 110); g.fillStyle = "#3a4664"; g.beginPath(); g.arc(52, 62, 26, 0, 7); g.fill(); g.fillStyle = "#c8d0e0"; g.font = "700 26px Arial"; g.textAlign = "center"; g.fillText("?", 52, 72);
  g.textAlign = "left"; g.fillStyle = "#f0f2f8"; g.font = "700 21px Arial"; g.fillText(NUM, 92, 56); g.fillStyle = "#8a94aa"; g.font = "400 17px Arial"; g.fillText("Nomor tak dikenal", 92, 82);
  g.strokeStyle = "#e8ecf4"; g.lineWidth = 3; g.beginPath(); g.arc(Wc - 40, 60, 14, 0.2, 2.6); g.stroke(); g.fillStyle = "#e8ecf4"; g.beginPath(); g.arc(Wc - 50, 72, 5, 0, 7); g.arc(Wc - 28, 50, 5, 0, 7); g.fill(); } // call icon
function bubble(g, lines, y, time, a = 1) { g.globalAlpha = a; const h = 34 * lines.length + 46; g.fillStyle = "#2a3550"; rr(g, 20, y, 316, h, 24); g.fill(); g.fillStyle = "#f2f4fa"; g.font = "600 24px Arial"; g.textAlign = "left"; lines.forEach((l, i) => g.fillText(l, 38, y + 40 + i * 34)); g.fillStyle = "#8a94aa"; g.font = "400 15px Arial"; g.textAlign = "right"; g.fillText(time, 322, y + h - 12); g.globalAlpha = 1; return h; }
function drawDrv(t) { const g = HW.phoneC.getContext("2d"), Wc = 360, Hc = 720; const s = drvScreen(t);
  const bg = g.createLinearGradient(0, 0, 0, Hc); bg.addColorStop(0, "#1a2440"); bg.addColorStop(1, "#0a0e1a"); g.fillStyle = bg; g.fillRect(0, 0, Wc, Hc);
  if (s.st === "dim") { g.fillStyle = "#050608"; g.fillRect(0, 0, Wc, Hc); HW.phoneTex.needsUpdate = true; return 0.15; }
  if (s.st === "chat" || s.st === "chat2") {
    chatHead(g, Wc); g.textAlign = "center"; g.fillStyle = "#6a7488"; g.font = "400 16px Arial"; g.fillText("Hari ini", Wc / 2, 150);
    let y = 172; y += bubble(g, MSG, y, "00:12") + 18;
    if (s.st === "chat2") { g.textAlign = "center"; g.fillStyle = "#6a7488"; g.font = "400 15px Arial"; g.fillText("Panggilan tak terjawab · 00:14", Wc / 2, y + 10); y += 34;
      if (s.typing) { const k = Math.floor(t * 4) % 3; g.fillStyle = "#2a3550"; rr(g, 20, y, 96, 52, 22); g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = i === k ? "#e8ecf4" : "#7a849a"; g.beginPath(); g.arc(46 + i * 22, y + 26, 7, 0, 7); g.fill(); } }
      else bubble(g, MSG2, y, "00:27", clamp(s.u / 0.25)); }
    if (s.tap > 0) { g.strokeStyle = `rgba(255,255,255,${1 - s.tap})`; g.lineWidth = 4; g.beginPath(); g.arc(Wc - 40, 60, 10 + 26 * s.tap, 0, 7); g.stroke(); g.fillStyle = `rgba(255,255,255,${0.35 * (1 - s.tap)})`; g.beginPath(); g.arc(Wc - 40, 60, 22, 0, 7); g.fill(); }
    g.fillStyle = "#1a2238"; rr(g, 16, Hc - 74, Wc - 32, 54, 27); g.fill(); g.fillStyle = "#6a7488"; g.font = "400 19px Arial"; g.textAlign = "left"; g.fillText("Ketik pesan…", 40, Hc - 40);
  } else { // calling / ended
    g.textAlign = "center"; g.fillStyle = "#3a4664"; g.beginPath(); g.arc(Wc / 2, 200, 62, 0, 7); g.fill(); g.fillStyle = "#c8d0e0"; g.font = "700 60px Arial"; g.fillText("?", Wc / 2, 222);
    g.fillStyle = "#f0f2f8"; g.font = "700 26px Arial"; g.fillText(NUM, Wc / 2, 318);
    const ring = t >= RING[0]; const dots = ".".repeat(1 + (Math.floor(t * 2.5) % 3));
    g.fillStyle = "#9aa4ba"; g.font = "400 24px Arial"; g.fillText(s.st === "ended" ? "Panggilan berakhir" : (ring ? "Berdering" : "Memanggil") + dots, Wc / 2, 360);
    for (const [x, c, ic] of [[Wc / 2 - 100, "#2a3550", "🔈"], [Wc / 2, "#2a3550", "⌨"], [Wc / 2 + 100, "#2a3550", "🎤"]]) { g.fillStyle = c; g.beginPath(); g.arc(x, 500, 32, 0, 7); g.fill(); g.fillStyle = "#d8dce8"; g.font = "28px Arial"; g.fillText(ic, x, 510); }
    g.fillStyle = s.st === "ended" ? "#5a5f6a" : "#e0403a"; g.beginPath(); g.arc(Wc / 2, 620, 40, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "700 30px Arial"; g.fillText("✆", Wc / 2, 632);
  }
  HW.phoneTex.needsUpdate = true; return 1; }
function cracks(g, Wc, Hc) { g.strokeStyle = "rgba(235,240,250,.55)"; g.lineWidth = 1.6; const C = [[210, 120], [60, 420]]; for (const [cx, cy] of C) for (let i = 0; i < 7; i++) { let x = cx, y = cy; const a = i * 0.9 + 0.3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += Math.cos(a + Math.sin(k * 3 + i) * 0.5) * 34; y += Math.sin(a + Math.sin(k * 3 + i) * 0.5) * 34; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = "rgba(170,200,220,.5)"; for (const [x, y, r] of [[70, 90, 9], [240, 300, 7], [120, 500, 11], [250, 470, 6]]) { g.beginPath(); g.ellipse(x, y, r, r * 1.3, 0, 0, 7); g.fill(); }
  g.fillStyle = "rgba(96,70,40,.75)"; g.beginPath(); g.ellipse(Wc - 30, Hc - 40, 60, 34, -0.4, 0, 7); g.fill(); }
function drawOld(t) { const g = OLDC.c.getContext("2d"), Wc = 300, Hc = 560;
  if (!oldPhoneOn(t)) { g.fillStyle = "#040507"; g.fillRect(0, 0, Wc, Hc); const gr = g.createLinearGradient(0, 0, Wc, Hc); gr.addColorStop(0, "rgba(255,255,255,.08)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc); cracks(g, Wc, Hc); OLDC.t.needsUpdate = true; return 0; }
  photo(g, 0, 0, Wc, Hc);
  const sh = g.createLinearGradient(0, 0, 0, 190); sh.addColorStop(0, "rgba(0,0,0,.75)"); sh.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = sh; g.fillRect(0, 0, Wc, 190);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "300 54px Arial"; g.fillText("00:14", Wc / 2, 74); g.font = "600 19px Arial"; g.fillText("Panggilan masuk…", Wc / 2, 108); g.font = "400 17px Arial"; g.fillStyle = "#dde4f0"; g.fillText("0813-4471-2290", Wc / 2, 134);
  const pul = 0.5 + 0.5 * Math.sin(t * 7); const sb = g.createLinearGradient(0, Hc - 140, 0, Hc); sb.addColorStop(0, "rgba(0,0,0,0)"); sb.addColorStop(1, "rgba(0,0,0,.7)"); g.fillStyle = sb; g.fillRect(0, Hc - 140, Wc, 140);
  for (const [x, c] of [[80, "#e0403a"], [220, "#2ab060"]]) { g.fillStyle = c; g.beginPath(); g.arc(x, Hc - 62, 28 + (c === "#2ab060" ? 4 * pul : 0), 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "700 26px Arial"; g.fillText("✆", x, Hc - 53); }
  cracks(g, Wc, Hc); OLDC.t.needsUpdate = true; return 1; }
function drawNews(t) { const g = NEWSC.c.getContext("2d"), Wc = 360, Hc = 720; const sc = newsScroll(t) * 300;
  g.fillStyle = "#f4f2ee"; g.fillRect(0, 0, Wc, Hc); g.save(); g.translate(0, -sc);
  g.fillStyle = "#b2221c"; g.fillRect(0, 0, Wc, 64); g.fillStyle = "#fff"; g.font = "800 24px Arial"; g.textAlign = "left"; g.fillText("BERITA DAERAH", 18, 41); g.font = "400 15px Arial"; g.textAlign = "right"; g.fillText("Arsip", Wc - 16, 40);
  g.fillStyle = "#1a1a1a"; g.textAlign = "left"; g.font = "800 25px Arial"; ["Mobil Terjun ke Sungai,", "Seorang Pria", "Ditemukan Tewas"].forEach((l, i) => g.fillText(l, 18, 100 + i * 31));
  g.fillStyle = "#777"; g.font = "400 14px Arial"; g.fillText("Desa Sukamaju · berita lama", 18, 188);
  photo(g, 18, 202, Wc - 36, 250, 1); g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(18, 420, Wc - 36, 32); g.fillStyle = "#fff"; g.font = "600 15px Arial"; g.fillText("Korban: ARMAN (34)", 28, 442);
  g.fillStyle = "#333"; g.font = "400 17px Arial"; ["Seorang pria bernama Arman", "ditemukan meninggal setelah", "mobil yang ditumpanginya", "jatuh ke sungai pada malam hari."].forEach((l, i) => g.fillText(l, 18, 486 + i * 24));
  // the river photo, further down
  { const x = 18, y = 590, w = Wc - 36, h = 230; const wg = g.createLinearGradient(0, y, 0, y + h); wg.addColorStop(0, "#28343a"); wg.addColorStop(0.35, "#3a4a44"); wg.addColorStop(1, "#1a2420"); g.fillStyle = wg; g.fillRect(x, y, w, h);
    g.fillStyle = "#2c3a26"; g.beginPath(); g.moveTo(x, y + 70); g.quadraticCurveTo(x + w * 0.5, y + 40, x + w, y + 80); g.lineTo(x + w, y); g.lineTo(x, y); g.fill(); // far bank
    g.fillStyle = "#4a5e58"; g.fillRect(x, y + 95, w, h - 95); // water
    g.save(); g.translate(x + w * 0.52, y + 132); g.rotate(-0.32); g.fillStyle = "#7a1e1e"; rr(g, -70, -26, 140, 46, 12); g.fill(); g.fillStyle = "#5a1414"; rr(g, -44, -50, 84, 30, 10); g.fill(); g.fillStyle = "#9ab0bc"; g.fillRect(-36, -44, 30, 20); g.fillRect(2, -44, 30, 20); g.fillStyle = "#e8d070"; g.fillRect(56, -14, 12, 10); g.restore(); // the car, nose down
    g.fillStyle = "#4a5e58"; g.fillRect(x, y + 140, w, h - 140); g.strokeStyle = "rgba(200,220,220,.45)"; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x + w * 0.52, y + 142, 40 + i * 18, 6 + i * 3, 0, 0, 7); g.stroke(); }
    g.fillStyle = "#e8c840"; g.fillRect(x, y + 80, w, 5); g.fillStyle = "#1a1a1a"; for (let i = 0; i < 8; i++) g.fillRect(x + i * 42, y + 80, 18, 5); } // police line
  g.fillStyle = "#333"; g.font = "400 17px Arial"; ["Korban diduga sedang dalam", "perjalanan pulang menemui", "istrinya."].forEach((l, i) => g.fillText(l, 18, 850 + i * 24));
  g.restore(); NEWSC.t.needsUpdate = true; }

function view(cam, hx, hz, prev, stat, at) { const fx = cam.look[0] - cam.pos[0], fz = cam.look[2] - cam.pos[2], L = Math.hypot(fx, fz) || 1; const rx = -fz / L, rz = fx / L; const side = (p) => { if (!at) return 1; const d = (p[0] - at[0]) * rx + (p[2] - at[2]) * rz; return Math.abs(d) < 0.03 ? 1 : Math.sign(d); }; const h = Math.hypot(hx, hz); if (stat || h < 1e-3) return { fd: prev, sideK: 0.35, side }; const d = (hx * rx + hz * rz) / h; return { fd: Math.abs(d) < 0.06 ? prev : Math.sign(d), sideK: clamp(Math.abs(d), 0.22, 1), side }; }
function place(a, k, cp) {
  const anc = new THREE.Vector3(...k.anchor); const yaw = Math.atan2(cp.x - anc.x, cp.z - anc.z); a.g.position.copy(anc); a.g.rotation.y = yaw; a.mesh.rotation.z = 0; a.mesh.position.set(0, a.py, 0);
  a.shadow.visible = !k.seated && a.g.visible; a.shadow.position.set(anc.x, anc.y + 0.012, anc.z); a.shadow.scale.set(0.3, 0.14, 1); a.shadow.material.opacity = 0.42;
  a.clip.constant = k.seated ? -k.seated : 1e3;
}
// world position of a sprite's hand (rig svg coords -> the billboard plane, pulled 4 cm toward the camera)
function handWorld(a, side) { const h = a.hands && a.hands[side]; if (!h) return null; a.g.updateMatrixWorld(true); return a.g.localToWorld(new THREE.Vector3(h[0] * K, 0.035 - h[1] * K, 0.04)); }
const inCar = (p) => Math.abs(p.x) < 1.12 && p.z > -1.75 && p.z < 1.8 && p.y < 1.85;
function lightAt(p, t, who) {
  const mem = t >= MEMORY[0] && t < MEMORY[1];
  let c;
  if (inCar(p)) { c = new THREE.Color(0.52, 0.58, 0.76); c.lerp(new THREE.Color(0.45, 0.75, 0.9), p.z < 0 ? 0.2 : 0.05); c.lerp(new THREE.Color(0.9, 0.78, 0.6), 0.22); // dash glow + the dome lamp
    if (who === "D" && oldPhoneOn(t) && t > W.perlahan) c.add(new THREE.Color(0.08, 0.1, 0.16));
    if (mem) c.lerp(new THREE.Color(0.95, 0.72, 0.5), 0.35);
    return c.multiplyScalar(0.94); }
  c = new THREE.Color(0.45, 0.5, 0.7);
  const k2 = clamp(1 - Math.hypot(p.x - 7.3, p.z - WARUNG_Z) / 7); c.lerp(new THREE.Color(1.0, 0.82, 0.62), 0.9 * k2);
  return c;
}
const doorAng = (t) => 1.05 * sm((t - DOOR_OPEN[0]) / (DOOR_OPEN[1] - DOOR_OPEN[0]));
let fdD = 1;
window.renderFrame = async (f) => {
  const t = f / FPS, cam = window.__cam ? window.__cam : camAt(t); const cp = new THREE.Vector3(...cam.pos);
  // ---------------- world state (parked: d fixed)
  const cold = t < W.dengan ? 0.8 : t < W.tiba6 ? 0.6 : t < OUT_T ? 0.9 : 0.55;
  updateWorld(HW, { d: D0, v: 0, brake: 0, pickS: PICK_S, warS: WAR_S, cold, mud: 0.95, t });
  HW.pickLamp.visible = HW.pickSign.visible = false; HW.warung.visible = true;
  for (const r of HW.rep) { const p = r.obj.position; if (p.x > 4 && p.x < 13 && Math.abs(p.z - WARUNG_Z) < 6) r.obj.visible = false; }
  HW.door.rotation.y = doorAng(t);
  const hk = honkAt(t), sil = !!(penK(t) && penK(t).mode === "silhouette");
  for (const b of HW.beams) b.intensity = 55 + 160 * hk; for (const g of HW.heads) g.scale.setScalar(0.75 * (1 + 0.9 * hk));
  HW.domeLight.intensity = 2.6 * (t >= OUT_T && sil ? 1.25 : 1) * (hk ? 0.6 : 1); HW.domeLamp.material.emissiveIntensity = 1.4; HW.cabin.intensity = 1.0;
  const ringing = oldPhoneOn(t); drawOld(t); oldLight.intensity = ringing ? 1.5 + 0.6 * Math.sin(t * 7) : 0;
  { const sl = oldSlide(t); oldYaw.position.set(OLD[0] + Math.sin(OLD_YAW + 0.3 * sl) * 0.12 * sl + (ringing ? 0.0025 * Math.sin(t * 95) * (Math.sin(t * 6) > -0.3 ? 1 : 0) : 0), OLD[1], OLD[2] + Math.cos(OLD_YAW) * 0.12 * sl); oldYaw.rotation.y = OLD_YAW + 0.55 * sl; }
  const on = drawDrv(t); if (t >= KPHONE[0] && t < KPHONE[1]) drawNews(t);
  HW.phone.visible = t < GRAB_T; HW.phoneLight.intensity = t < GRAB_T && on > 0.5 ? 0.9 : 0;
  // camera
  camera.position.copy(cp); camera.lookAt(...cam.look); camera.rotation.z += cam.roll; camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  // ---------------- actors
  const kd = DD[f], kp = penK(t), kj = jagK(t);
  const vD = view(cam, ...hd(DDr, f), fdD, !kd || kd.mode !== "run", kd && kd.anchor); fdD = vD.fd;
  const vP = view(cam, 0, 0, 1, true, kp && kp.anchor), vJ = view(cam, 0, 0, 1, true, kj && kj.anchor);
  const ctx = { guard: kj ? headOf("G", t) : null, driver: headOf("D", t) };
  const rows = [[drv, kd, vD, actSopir, "D"], [pen, kp, vP, actPen, "P"], [jag, kj, vJ, actJag, "G"]];
  drvPhone.visible = jagPhone.visible = false;
  for (const [a, k, vw, act, who] of rows) {
    a.g.visible = !!k && !cam.insert; a.shadow.visible = false; if (!a.g.visible) continue;
    const o = act(a.P, t, k, vw, ctx); await a.draw(o.pose, o);
    place(a, k, camera.position);
    const ctr = new THREE.Vector3(k.anchor[0], k.anchor[1] + 1.0, k.anchor[2]);
    const c = lightAt(ctr, t, who); a.mesh.material.color.copy(c); a.mesh.material.opacity = 1;
    if (who === "P" && k.mode === "silhouette") a.mesh.material.color.setRGB(0.05, 0.05, 0.07);
    if (who === "P" && k.mode === "memory") a.mesh.material.color.multiplyScalar(0.8 + 0.2 * Math.sin(t * 37));
    if (o.phoneHand) { const ph = who === "D" ? drvPhone : jagPhone; const hp = handWorld(a, o.phoneHand); if (hp) { ph.visible = true; ph.position.copy(hp); ph.quaternion.copy(camera.quaternion); ph.rotateY((o.phoneHand === "R" ? -1 : 1) * 0.35); ph.rotateX(-0.15); } }
  }
  // POV insert: the phone held in front of the lens
  insPhone.visible = !!cam.insert;
  if (cam.insert) { const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); insPhone.position.copy(camera.position).addScaledVector(fwd, 0.3); insPhone.quaternion.copy(camera.quaternion); insPhone.rotateX(-0.12); insPhone.rotateZ(cam.insert === "news" ? 0.04 : -0.03);
    insPhone.userData.screen.material.map = cam.insert === "news" ? NEWSC.t : HW.phoneTex; insPhone.userData.screen.material.needsUpdate = true;
    insPhone.position.addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), 0.004 * Math.sin(t * 2.3)); // a hand is never still
    insHands[2].visible = cam.insert === "msg"; insHands[0].visible = true; }
  // ---------------- breath (cold, in the car)
  { const hp = headOf("D", t); const toCam = new THREE.Vector3(cp.x - hp[0], 0, cp.z - hp[2]).normalize();
    HW.puffs.forEach((p, i) => { const ph = ((t + i * 0.42) % 1.26) / 1.26; const pon = cold > 0.7 && kd && kd.mode === "drive" && !cam.insert; p.visible = !!pon; if (!pon) return; const side = new THREE.Vector3(-toCam.z, 0, toCam.x); p.position.set(hp[0] + toCam.x * 0.06 + side.x * (0.12 + 0.16 * ph), hp[1] - 0.13 + 0.12 * ph, hp[2] + toCam.z * 0.06 + side.z * (0.12 + 0.16 * ph)); p.scale.setScalar(0.06 + 0.16 * ph); p.material.opacity = 0.24 * Math.sin(Math.PI * ph) * clamp((cold - 0.7) * 4); }); }
  HW.drips.forEach((dr) => { dr.visible = false; });
  // ---------------- DoF, whip blur, grade
  const dist3 = cam.insert ? 0.3 : Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); bokeh.uniforms.focus.value = dist3; bokeh.uniforms.aperture.value = Math.min(cam.insert ? 0.004 : 0.0012, 0.0016 / Math.max(cam.insert ? 0.3 : 0.8, dist3)); bokeh.uniforms.maxblur.value = 0.012;
  let blur = 0; if (!window.__cam && !cutBetween(t - 1.5 / FPS, t)) { const pc = camAt(Math.max(0, t - 1 / FPS)); const dl = Math.hypot(cam.look[0] - pc.look[0], cam.look[1] - pc.look[1], cam.look[2] - pc.look[2]) + 0.35 * Math.hypot(cam.pos[0] - pc.pos[0], cam.pos[1] - pc.pos[1], cam.pos[2] - pc.pos[2]); blur = clamp((dl * FPS / Math.max(2.5, dist3 * 2.4) - 3.0) * 2.6, 0, 8); }
  renderer.domElement.style.filter = blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : "none";
  const mem = t >= MEMORY[0] && t < MEMORY[1];
  grade.uniforms.fade.value = fade(t) * (mem ? 0.85 + 0.15 * Math.abs(Math.sin(t * 23)) : 1) * (mem && t < MEMORY[0] + 0.12 ? 1.8 : 1); grade.uniforms.seed.value = (f % 97) * 1.37; grade.uniforms.sepia.value = mem ? 0.6 : 0; grade.uniforms.sat.value = mem ? 0.7 : 0.85;
  HW.dome.position.copy(camera.position);
  composer.render();
  // ---------------- captions
  let gi = -1; for (let i = 0; i < groups.length; i++) if (t >= groups[i].a - 0.03) gi = i; const gc = groups[Math.max(0, gi)]; const age = t - gc.a;
  capEl.textContent = gc.text; { const ml = Math.max(...gc.text.split(/\s+/).map((w) => w.length)); capEl.style.fontSize = Math.min(80, Math.floor(630 / (ml * 0.7))) + "px"; } capEl.style.transform = `translate(-50%,0) scale(${(0.8 + 0.2 * Math.min(1, Math.max(0, age) / 0.12)).toFixed(3)})`; capEl.style.opacity = t > W.end + 0.1 || t < 0.03 ? "0" : "1";
  return { t };
};
// driver track with gait phase (he runs on the ground: no car motion to remove)
function pre(fn, wm, gaitOf) { const out = []; let u = 0; for (let f = 0; f <= NF; f++) { const t = f / FPS, k = fn(t); if (!k) { out.push(null); continue; } const a = fn(t - 0.03), b = fn(t + 0.03); const v = a && b ? Math.hypot(b.anchor[0] - a.anchor[0], b.anchor[2] - a.anchor[2]) / 0.06 : 0, vW = v / wm; const g = gaitOf(k.mode); if (g && vW > 0.3) { const sp = vW / g.v0, S = g.S0 * Math.max(0.3, Math.min(1, sp)); u = (u + (vW * g.c) / (2 * S) / FPS) % 1; } out.push({ ...k, gu: u, vW, v }); } return out; }
const DD = pre(sopirK, sopir.headW * K, (m) => (m === "run" ? GAITS.run : null)), DDr = DD;
function hd(arr, f) { const a = arr[Math.max(0, f - 1)], b = arr[Math.min(NF, f + 1)]; return a && b ? [b.anchor[0] - a.anchor[0], b.anchor[2] - a.anchor[2]] : [0, 0]; }
// ---- audit: occlusion / readability metrics for the camera path
let OCC = null;
window.auditFrame = async (f) => {
  await window.renderFrame(f);
  if (!OCC) { OCC = []; const skip = new Set([drv.g, pen.g, jag.g, insPhone, drvPhone, jagPhone]); scene.traverse((o) => { if (!o.isMesh || o.isPoints || o.isSprite) return; const m = o.material; if (!m || m.transparent || m.side === THREE.BackSide || m.depthWrite === false || m.visible === false || m.colorWrite === false) return; let p = o, bad = false; while (p) { if (skip.has(p)) bad = true; p = p.parent; } if (!bad) OCC.push(o); }); }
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
