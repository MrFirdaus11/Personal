// HORROR cast ("Bawah Ranjang") — NEW characters, not derived from any earlier cast.
// ANAK: small 8-year-old, wide round head, messy black hair with a cowlick, striped blue pajamas, barefoot, plaster on the cheek.
// IBU: tall, long narrow oval head, long straight black hair (centre part) falling behind the shoulders,
//      maroon floral daster under an open knitted beige cardigan, sandals, small mole.
// IBU_PUCAT: the same mother, drained grey-pale (the narration says "wajahnya pucat").
import { INK, f } from "./char.js";
const J = (s1, s2) => s1 + s2.replace(/^M/, " L") + "Z";

const kidHair = "#1a1418";
export const anak = {
  name: "Anak", note: "8 th, piyama, rambut berdiri", headW: 236, headH: 222, chinTaper: 0.06, chinDrop: 0.0, overlap: 0.16, faceShift: 0.0,
  torsoProfile: [0.56, 0.7, 0.76, 0.75, 0.72, 0.62], torsoH: 196, leg: 152, stance: 0.13, knee: 0.01,
  skin: "#c98f63", cloth: "#6f97cc", shoe: "#c98f63", sole: "#e2b48c",
  eyes: { style: "ring", rx: 0.085, pr: 0.036, lid: 0.0, sp: 0.185, y: 0.57, browY: 0.42, browLen: 0.15, browT: 0.034, browCol: "#1a1418", mw: 0.13, mt: 0.032, mouthY: 0.76, mouthCol: "#5a1f2a" },
  arms: { L: { e: [-0.16, 0.3], h: [-0.08, 0.52], hr: 1.4 }, R: { e: [0.16, 0.3], h: [0.08, 0.52], hr: 1.4 } },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead }) => {
    // messy cap of hair with spikes + cowlick
    const pts = [[hx + a * 1.03, hy - b * 0.02]];
    for (let i = 0; i <= 12; i++) { const d = 352 - i * 15.5; pts.push(ph(rad(d), 1.08 + (i % 2 ? 0.13 : 0.02))); }
    pts.push([hx - a * 1.03, hy - b * 0.02]);
    const fringe = [[hx - a * 0.98, hy - b * 0.1], [hx - a * 0.7, hy - b * 0.36], [hx - a * 0.5, hy - b * 0.26], [hx - a * 0.25, hy - b * 0.44], [hx, hy - b * 0.33], [hx + a * 0.3, hy - b * 0.47], [hx + a * 0.55, hy - b * 0.3], [hx + a * 0.8, hy - b * 0.38], [hx + a * 0.99, hy - b * 0.08]];
    const outer = "M" + pts.map((p) => f(p[0]) + "," + f(p[1])).join(" L");
    const cow = `<path d="M${f(hx + a * 0.1)},${f(hy - b * 1.12)} q${f(a * 0.05)},${f(-b * 0.32)} ${f(a * 0.3)},${f(-b * 0.28)} q${f(-a * 0.12)},${f(b * 0.08)} ${f(-a * 0.14)},${f(b * 0.3)}" fill="${kidHair}" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}" stroke-linejoin="round"/>`;
    return cow + `<path d="${outer} L${fringe.slice().reverse().map((p) => f(p[0]) + "," + f(p[1])).join(" L")}Z" fill="${kidHair}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>` +
      `<path d="M${f(hx - a * 0.45)},${f(hy - b * 0.82)} Q${f(hx - a * 0.1)},${f(hy - b * 0.98)} ${f(hx + a * 0.3)},${f(hy - b * 0.9)}" fill="none" stroke="#4a3d55" stroke-width="${f(lwHead * 0.55)}" stroke-linecap="round" opacity="0.8"/>`;
  },
  faceExtra: ({ W, H, hx, hy }) => {
    const cx = hx - 0.3 * W, cy = hy + 0.3 * H;
    return `<ellipse cx="${f(hx - 0.3 * W)}" cy="${f(hy + 0.2 * H)}" rx="${f(0.07 * W)}" ry="${f(0.04 * W)}" fill="#e2706a" opacity="0.35"/><ellipse cx="${f(hx + 0.3 * W)}" cy="${f(hy + 0.2 * H)}" rx="${f(0.07 * W)}" ry="${f(0.04 * W)}" fill="#e2706a" opacity="0.35"/>` +
      `<g transform="rotate(-24,${f(cx)},${f(cy)})"><rect x="${f(cx - 0.075 * W)}" y="${f(cy - 0.026 * W)}" width="${f(0.15 * W)}" height="${f(0.052 * W)}" rx="${f(0.02 * W)}" fill="#f1cf9e" stroke="${INK}" stroke-width="${f(0.01 * W)}"/><rect x="${f(cx - 0.025 * W)}" y="${f(cy - 0.02 * W)}" width="${f(0.05 * W)}" height="${f(0.04 * W)}" fill="#e3b97f"/></g>`;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, f, darken, lighten, P }) => {
    let s = "";
    for (let i = -6; i <= 6; i++) s += `<rect x="${f(i * 0.16 * W - 0.035 * W)}" y="${f(torsoTop - 10)}" width="${f(0.07 * W)}" height="${f(torsoH + 30)}" fill="#e9f0fa" opacity="0.75"/>`;
    // collar (pyjama notch collar) + placket + buttons + pocket
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.02 * W)},${f(torsoTop - 4)} L${f(s2 * 0.3 * W)},${f(torsoTop - 4)} L${f(s2 * 0.2 * W)},${f(torsoTop + 0.2 * torsoH)} Z" fill="${lighten(P.cloth, 0.45)}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/>`;
    s += `<path d="M0,${f(torsoTop + 0.06 * torsoH)} L0,${f(torsoBottom + 10)}" stroke="${darken(P.cloth, 0.35)}" stroke-width="${f(lwBody * 0.6)}"/>`;
    for (const k of [0.3, 0.52, 0.74]) s += `<circle cx="${f(0.04 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.026 * W)}" fill="#f6f2e8" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    s += `<rect x="${f(-0.27 * W)}" y="${f(torsoTop + 0.36 * torsoH)}" width="${f(0.16 * W)}" height="${f(0.16 * torsoH)}" rx="4" fill="${darken(P.cloth, 0.08)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.1 * torsoH)}" width="${f(4 * W)}" height="${f(0.2 * torsoH)}" fill="${darken(P.cloth, 0.18)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    return s;
  },
};

const momHair = "#120d12";
const mother = (skin, name, note, pale = false) => ({
  name, note, headW: 212, headH: 268, chinTaper: 0.2, chinDrop: 0.05, overlap: 0.11, faceShift: 0.0,
  torsoProfile: [0.48, 0.62, 0.64, 0.7, 0.86, 0.94], torsoH: 292, leg: 198, stance: 0.11, knee: 0.008,
  skin, cloth: "#7a2e48", shoe: "#3a2a22", sole: "#6a5040",
  eyes: { style: "solid", lash: true, rx: 0.062, pr: 0.026, lid: 0.16, sp: 0.155, y: 0.56, browY: 0.44, browLen: 0.16, browT: 0.03, browCol: "#1a1014", mw: 0.13, mt: 0.03, mouthY: 0.76, mouthCol: "#7a2d3a" },
  arms: { L: { e: [-0.12, 0.38], h: [-0.06, 0.76], hr: 1.35, front: true }, R: { e: [0.12, 0.38], h: [0.06, 0.76], hr: 1.35, front: true } },
  // long hair falling behind the shoulders (drawn behind the body)
  backLayer: ({ W, a, b, hx, hy, torsoTop, torsoBottom, spline, lwHead }) => {
    const y0 = hy - b * 0.4, y1 = torsoTop + 0.55 * (torsoBottom - torsoTop);
    const pts = [[hx - a * 1.12, y0], [hx - a * 1.22, hy + b * 0.6], [hx - a * 1.2, y1 - 40], [hx - a * 0.95, y1], [hx - a * 0.3, y1 + 14], [hx + a * 0.3, y1 + 14], [hx + a * 0.95, y1], [hx + a * 1.2, y1 - 40], [hx + a * 1.22, hy + b * 0.6], [hx + a * 1.12, y0]];
    return `<path d="${spline(pts, true)}" fill="${momHair}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>` +
      `<path d="M${f(hx - a * 0.9)},${f(hy + b * 0.9)} Q${f(hx - a * 1.0)},${f(y1 - 60)} ${f(hx - a * 0.7)},${f(y1 - 10)} M${f(hx + a * 0.9)},${f(hy + b * 0.9)} Q${f(hx + a * 1.0)},${f(y1 - 60)} ${f(hx + a * 0.7)},${f(y1 - 10)}" fill="none" stroke="#3b2a40" stroke-width="${f(lwHead * 0.45)}" stroke-linecap="round" opacity="0.8"/>`;
  },
  hairBack: ({ a, b, hx, hy, spline, lwHead }) => {
    const pts = []; const n = 20; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; const r = 1.13; pts.push([hx + a * r * Math.cos(t), hy - b * 0.02 + b * 1.08 * Math.sin(t) * (Math.sin(t) > 0 ? 1.08 : 1.0)]); }
    return `<path d="${spline(pts, true)}" fill="${momHair}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`;
  },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead }) => {
    // centre part: two curtains of hair framing the long face
    const L = spline([[hx - a * 0.02, hy - b * 1.06], [hx - a * 0.5, hy - b * 0.86], [hx - a * 0.88, hy - b * 0.4], [hx - a * 1.0, hy + b * 0.2], [hx - a * 0.98, hy + b * 0.7]], false);
    const Li = spline([[hx - a * 0.98, hy + b * 0.7], [hx - a * 0.78, hy + b * 0.1], [hx - a * 0.62, hy - b * 0.42], [hx - a * 0.3, hy - b * 0.74], [hx - a * 0.02, hy - b * 0.86]], false);
    const R = spline([[hx + a * 0.02, hy - b * 1.06], [hx + a * 0.5, hy - b * 0.86], [hx + a * 0.88, hy - b * 0.4], [hx + a * 1.0, hy + b * 0.2], [hx + a * 0.98, hy + b * 0.7]], false);
    const Ri = spline([[hx + a * 0.98, hy + b * 0.7], [hx + a * 0.78, hy + b * 0.1], [hx + a * 0.62, hy - b * 0.42], [hx + a * 0.3, hy - b * 0.74], [hx + a * 0.02, hy - b * 0.86]], false);
    const st = `fill="${momHair}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"`;
    return `<path d="${J(L, Li)}" ${st}/><path d="${J(R, Ri)}" ${st}/>` +
      `<path d="M${f(hx - a * 0.15)},${f(hy - b * 0.98)} Q${f(hx - a * 0.55)},${f(hy - b * 0.8)} ${f(hx - a * 0.78)},${f(hy - b * 0.3)}" fill="none" stroke="#4a3550" stroke-width="${f(lwHead * 0.45)}" stroke-linecap="round" opacity="0.8"/>`;
  },
  faceExtra: ({ W, H, hx, hy }) => (pale ? `<path d="M${f(hx - 0.24 * W)},${f(hy + 0.17 * H)} q${f(0.09 * W)},${f(0.05 * W)} ${f(0.17 * W)},0 M${f(hx + 0.07 * W)},${f(hy + 0.17 * H)} q${f(0.09 * W)},${f(0.05 * W)} ${f(0.17 * W)},0" fill="none" stroke="#6d6a86" stroke-width="${f(0.018 * W)}" stroke-linecap="round" opacity="0.8"/>` : "") + `<circle cx="${f(hx + 0.2 * W)}" cy="${f(hy + 0.24 * H)}" r="${f(0.016 * W)}" fill="#3a2020"/><circle cx="${f(hx - 0.47 * W)}" cy="${f(hy + 0.12 * H)}" r="${f(0.022 * W)}" fill="#e8c860" stroke="${INK}" stroke-width="${f(0.008 * W)}"/><circle cx="${f(hx + 0.47 * W)}" cy="${f(hy + 0.12 * H)}" r="${f(0.022 * W)}" fill="#e8c860" stroke="${INK}" stroke-width="${f(0.008 * W)}"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, f, darken, lighten, P }) => {
    let s = "";
    // small floral print on the daster
    for (let r = 0; r < 9; r++) for (let c = -3; c <= 3; c++) { const x = (c + (r % 2) * 0.5) * 0.17 * W, y = torsoTop + 0.08 * torsoH + r * 0.12 * torsoH; s += `<g transform="translate(${f(x)},${f(y)})">${[0, 72, 144, 216, 288].map((d) => `<circle cx="${f(Math.cos(d * Math.PI / 180) * 0.022 * W)}" cy="${f(Math.sin(d * Math.PI / 180) * 0.022 * W)}" r="${f(0.016 * W)}" fill="#e9b7c4" opacity="0.8"/>`).join("")}<circle r="${f(0.012 * W)}" fill="#f2d27a"/></g>`; }
    // V neck
    s += `<path d="M${f(-0.12 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.12 * torsoH)} L${f(0.12 * W)},${f(torsoTop - 6)}Z" fill="${P.skin}" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}"/>`;
    // open knitted cardigan: two front panels with rib edge
    for (const s2 of [-1, 1]) {
      s += `<path d="M${f(s2 * 0.1 * W)},${f(torsoTop - 8)} L${f(s2 * 0.6 * W)},${f(torsoTop - 8)} L${f(s2 * 0.7 * W)},${f(torsoBottom - 0.06 * torsoH)} L${f(s2 * 0.24 * W)},${f(torsoBottom - 0.06 * torsoH)} L${f(s2 * 0.15 * W)},${f(torsoTop + 0.2 * torsoH)}Z" fill="#cdb79a" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/>`;
      s += `<path d="M${f(s2 * 0.15 * W)},${f(torsoTop + 0.2 * torsoH)} L${f(s2 * 0.24 * W)},${f(torsoBottom - 0.06 * torsoH)}" stroke="#a68f72" stroke-width="${f(0.03 * W)}"/>`;
      for (let k = 0; k < 6; k++) s += `<path d="M${f(s2 * (0.3 + k * 0.06) * W)},${f(torsoTop + 0.1 * torsoH)} v${f(0.62 * torsoH)}" stroke="#b49c7e" stroke-width="${f(lwBody * 0.25)}" opacity="0.6"/>`;
      s += `<rect x="${f(s2 > 0 ? 0.32 * W : -0.5 * W)}" y="${f(torsoTop + 0.58 * torsoH)}" width="${f(0.18 * W)}" height="${f(0.14 * torsoH)}" rx="4" fill="#bfa888" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    }
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.06 * torsoH)}" width="${f(4 * W)}" height="${f(0.12 * torsoH)}" fill="${darken(P.cloth, 0.25)}" opacity="0.9"/>`;
    return s;
  },
});
export const ibu = mother("#d6a27c", "Ibu", "tinggi, rambut panjang, daster");
export const ibuPucat = mother("#c9c4bd", "Ibu (pucat)", "wajah pucat", true);
export const CHARS = [anak, ibu, ibuPucat];

// PART 3: the thing that wears his face.
// ANAK_PUCAT: the boy, drained grey (the one still under the bed at the very end); dark rings under the eyes.
const ghostRings = ({ W, H, hx, hy }) => `<path d="M${f(hx - 0.27 * W)},${f(hy + 0.12 * H)} q${f(0.09 * W)},${f(0.05 * W)} ${f(0.17 * W)},0 M${f(hx + 0.1 * W)},${f(hy + 0.12 * H)} q${f(0.09 * W)},${f(0.05 * W)} ${f(0.17 * W)},0" fill="none" stroke="#5d5a78" stroke-width="${f(0.022 * W)}" stroke-linecap="round" opacity="0.85"/>`;
export const anakPucat = { ...anak, name: "Anak (pucat)", skin: "#c3c0bb", cloth: "#7f8ea6", faceExtra: (c) => anak.faceExtra(c) + ghostRings(c) };
// SOSOK: the pale mother's long body (daster, long hair behind) wearing the boy's head and face (his plaster included).
export const sosok = { ...ibuPucat, name: "Sosok", headW: anak.headW * 0.96, headH: anak.headH * 0.96, chinTaper: anak.chinTaper, chinDrop: anak.chinDrop, overlap: 0.14,
  eyes: anak.eyes, hairBack: undefined, hairFront: anak.hairFront, faceExtra: (c) => anak.faceExtra(c) + ghostRings(c) };
