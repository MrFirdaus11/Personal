// TAXI cast ("Penumpang Kursi Belakang").
// SOPIR: the user asked to keep the boy's face from "Bawah Ranjang" — same head, eyes, spiky hair with the cowlick and
//        the plaster on the cheek (taken straight from defs4.anak), on a grown-up body in a light-blue taxi uniform.
// PENUMPANG: NEW. Tall and thin, long narrow face, wet black hair with a long fringe hiding the eyes, grey-green skin,
//            a dirty white shirt with mud stains, dripping.
// PENJAGA: NEW. Elderly warung keeper, round head, black peci, grey stubble, brown jacket over a striped shirt.
import { INK, f } from "./char.js";
import { anak } from "./defs4.js";
const J = (s1, s2) => s1 + s2.replace(/^M/, " L") + "Z";

// ------------------------------------------------------------------ SOPIR (the boy's face, grown up)
export const sopir = {
  ...anak, name: "Sopir", note: "wajah si anak (Bawah Ranjang), badan dewasa, seragam taksi",
  torsoProfile: [0.66, 0.86, 0.92, 0.9, 0.86, 0.74], torsoH: 268, leg: 188, stance: 0.16, knee: 0.012,
  cloth: "#8fb6d8", shoe: "#2a2228", sole: "#4a3a3a",
  arms: { L: { e: [-0.2, 0.36], h: [-0.1, 0.66], hr: 1.5 }, R: { e: [0.2, 0.36], h: [0.1, 0.66], hr: 1.5 } },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, f, darken, lighten, P }) => {
    let s = "";
    // collar
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.02 * W)},${f(torsoTop - 4)} L${f(s2 * 0.34 * W)},${f(torsoTop - 6)} L${f(s2 * 0.22 * W)},${f(torsoTop + 0.17 * torsoH)} Z" fill="${lighten(P.cloth, 0.35)}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/>`;
    // placket + buttons
    s += `<path d="M0,${f(torsoTop + 0.04 * torsoH)} L0,${f(torsoBottom + 10)}" stroke="${darken(P.cloth, 0.3)}" stroke-width="${f(lwBody * 0.6)}"/>`;
    for (const k of [0.26, 0.46, 0.66, 0.86]) s += `<circle cx="${f(0.035 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.02 * W)}" fill="#f4f1ea" stroke="${INK}" stroke-width="${f(lwBody * 0.3)}"/>`;
    // two chest pockets: badge on his left (screen right), pen + name tag on the other
    for (const s2 of [-1, 1]) s += `<rect x="${f(s2 > 0 ? 0.12 * W : -0.34 * W)}" y="${f(torsoTop + 0.3 * torsoH)}" width="${f(0.22 * W)}" height="${f(0.2 * torsoH)}" rx="4" fill="${darken(P.cloth, 0.07)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    s += `<circle cx="${f(0.23 * W)}" cy="${f(torsoTop + 0.25 * torsoH)}" r="${f(0.055 * W)}" fill="#f0c850" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/><path d="M${f(0.23 * W)},${f(torsoTop + 0.215 * torsoH)} l${f(0.02 * W)},${f(0.03 * W)} l${f(-0.04 * W)},0Z" fill="#b8862a"/>`;
    s += `<rect x="${f(-0.3 * W)}" y="${f(torsoTop + 0.235 * torsoH)}" width="${f(0.16 * W)}" height="${f(0.05 * W)}" rx="2" fill="#f6f2e8" stroke="${INK}" stroke-width="${f(lwBody * 0.3)}"/><path d="M${f(-0.17 * W)},${f(torsoTop + 0.26 * torsoH)} l0,${f(0.09 * torsoH)}" stroke="#20305a" stroke-width="${f(0.018 * W)}" stroke-linecap="round"/>`;
    // shoulder epaulettes (dark blue)
    for (const s2 of [-1, 1]) s += `<rect x="${f(s2 > 0 ? 0.24 * W : -0.44 * W)}" y="${f(torsoTop + 0.02 * torsoH)}" width="${f(0.2 * W)}" height="${f(0.045 * W)}" rx="3" fill="#2c3f6b" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    // belt
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.09 * torsoH)}" width="${f(4 * W)}" height="${f(0.09 * torsoH)}" fill="#2a2430"/><rect x="${f(-0.06 * W)}" y="${f(torsoBottom - 0.085 * torsoH)}" width="${f(0.12 * W)}" height="${f(0.075 * torsoH)}" fill="#c8b070" stroke="${INK}" stroke-width="${f(lwBody * 0.3)}"/>`;
    return s;
  },
};

// ------------------------------------------------------------------ PENUMPANG (the drowned man)
const wetHair = "#0e1114";
const drip = (x, y, s) => `<path d="M${f(x)},${f(y)} q${f(s * 0.6)},${f(s * 1.3)} 0,${f(s * 1.8)} q${f(-s * 0.6)},${f(-s * 0.5)} 0,${f(-s * 1.8)}Z" fill="#9fc3cf" stroke="${INK}" stroke-width="${f(s * 0.18)}" opacity="0.9"/>`;
export const penumpang = {
  name: "Penumpang", note: "tinggi kurus, wajah panjang, rambut basah menutup mata, kemeja putih lusuh berlumpur",
  headW: 198, headH: 266, chinTaper: 0.22, chinDrop: 0.05, overlap: 0.12, faceShift: 0.0,
  torsoProfile: [0.5, 0.66, 0.66, 0.64, 0.66, 0.6], torsoH: 300, leg: 214, stance: 0.1, knee: 0.006,
  skin: "#b4bcb2", cloth: "#d9d6c8", shoe: "#2a2a2a", sole: "#3e3a36",
  eyes: { style: "ring", rx: 0.06, pr: 0.022, lid: 0.3, sp: 0.15, y: 0.56, browY: 0.44, browLen: 0.15, browT: 0.026, browCol: "#2a2a30", mw: 0.12, mt: 0.026, mouthY: 0.8, mouthCol: "#4a3a48" },
  arms: { L: { e: [-0.1, 0.4], h: [-0.06, 0.8], hr: 1.3 }, R: { e: [0.1, 0.4], h: [0.06, 0.8], hr: 1.3 } },
  hairBack: ({ a, b, hx, hy, spline, lwHead }) => {
    const pts = []; const n = 20; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; pts.push([hx + a * 1.1 * Math.cos(t), hy - b * 0.1 + b * 1.02 * Math.sin(t) * (Math.sin(t) > 0 ? 0.72 : 1.0)]); }
    return `<path d="${spline(pts, true)}" fill="${wetHair}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`;
  },
  // flat wet hair stuck to the skull, a long fringe of pointed wet strands hanging over the eyes (gaps let the eyes glint through)
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead }) => {
    const outer = spline([ph(rad(186), 1.05), ph(rad(220), 1.08), ph(rad(260), 1.08), ph(rad(300), 1.08), ph(rad(340), 1.07), ph(rad(358), 1.05)], false);
    const tips = [];
    const n = 9; for (let i = 0; i <= n; i++) { const u = i / n, x = hx - a * 1.02 + 2.04 * a * u; const long = 0.18 + 0.2 * Math.sin(u * Math.PI) + (i % 2 ? 0.06 : -0.04); tips.push([x, hy + b * long]); if (i < n) tips.push([x + a * 0.11, hy - b * (0.1 + 0.08 * (i % 3))]); }
    const inner = "M" + tips.slice().reverse().map((p) => f(p[0]) + "," + f(p[1])).join(" L");
    let s = `<path d="${J(outer, inner)}" fill="${wetHair}" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(hx - a * 0.5)},${f(hy - b * 0.82)} Q${f(hx - a * 0.1)},${f(hy - b * 0.94)} ${f(hx + a * 0.35)},${f(hy - b * 0.84)} M${f(hx - a * 0.2)},${f(hy - b * 0.6)} Q${f(hx - a * 0.3)},${f(hy - b * 0.2)} ${f(hx - a * 0.25)},${f(hy + b * 0.12)}" fill="none" stroke="#5e7a86" stroke-width="${f(lwHead * 0.45)}" stroke-linecap="round" opacity="0.75"/>`;
    s += drip(hx - a * 0.6, hy + b * 0.32, a * 0.07) + drip(hx + a * 0.36, hy + b * 0.42, a * 0.06);
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => // sunken cheeks + blue lips edge + a mud smear on the jaw
    `<path d="M${f(hx - 0.3 * W)},${f(hy + 0.18 * H)} q${f(0.05 * W)},${f(0.12 * W)} ${f(0.1 * W)},${f(0.18 * W)} M${f(hx + 0.3 * W)},${f(hy + 0.18 * H)} q${f(-0.05 * W)},${f(0.12 * W)} ${f(-0.1 * W)},${f(0.18 * W)}" fill="none" stroke="#7f8a86" stroke-width="${f(0.018 * W)}" stroke-linecap="round" opacity="0.8"/>` +
    `<ellipse cx="${f(hx + 0.22 * W)}" cy="${f(hy + 0.36 * H)}" rx="${f(0.08 * W)}" ry="${f(0.035 * W)}" fill="#5a4630" opacity="0.6"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, f, darken, lighten, P }) => {
    let s = "";
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.02 * W)},${f(torsoTop - 4)} L${f(s2 * 0.28 * W)},${f(torsoTop - 6)} L${f(s2 * 0.18 * W)},${f(torsoTop + 0.13 * torsoH)} Z" fill="${lighten(P.cloth, 0.2)}" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(-0.05 * W)},${f(torsoTop)} L0,${f(torsoTop + 0.1 * torsoH)} L${f(0.05 * W)},${f(torsoTop)}Z" fill="${P.skin}"/>`; // top button open
    s += `<path d="M0,${f(torsoTop + 0.1 * torsoH)} L0,${f(torsoBottom + 10)}" stroke="${darken(P.cloth, 0.25)}" stroke-width="${f(lwBody * 0.5)}"/>`;
    for (const k of [0.3, 0.5, 0.7]) s += `<circle cx="${f(0.03 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.017 * W)}" fill="#efece2" stroke="${INK}" stroke-width="${f(lwBody * 0.25)}"/>`;
    // mud stains + wet dark patches + creases
    for (const [x, y, rx, ry, c, o] of [[-0.18, 0.62, 0.16, 0.1, "#6b5438", 0.7], [0.15, 0.82, 0.2, 0.09, "#6b5438", 0.75], [0.22, 0.35, 0.07, 0.05, "#7a6244", 0.6], [-0.05, 0.92, 0.4, 0.08, "#5a4630", 0.8], [-0.2, 0.25, 0.12, 0.16, "#a9a89c", 0.55], [0.12, 0.55, 0.1, 0.18, "#aeaca0", 0.5]])
      s += `<ellipse cx="${f(x * W)}" cy="${f(torsoTop + y * torsoH)}" rx="${f(rx * W)}" ry="${f(ry * torsoH)}" fill="${c}" opacity="${o}"/>`;
    s += `<path d="M${f(-0.25 * W)},${f(torsoTop + 0.45 * torsoH)} q${f(0.08 * W)},${f(0.04 * W)} ${f(0.14 * W)},0 M${f(0.08 * W)},${f(torsoTop + 0.66 * torsoH)} q${f(0.08 * W)},${f(0.04 * W)} ${f(0.16 * W)},0" fill="none" stroke="#9a978a" stroke-width="${f(lwBody * 0.4)}" stroke-linecap="round"/>`;
    s += drip(-0.22 * W, torsoBottom - 0.04 * torsoH, 0.03 * W) + drip(0.2 * W, torsoBottom - 0.02 * torsoH, 0.026 * W);
    return s;
  },
};

// ------------------------------------------------------------------ PENJAGA WARUNG (old man)
export const penjaga = {
  name: "Penjaga", note: "tua, kepala bulat, peci hitam, jenggot tipis abu-abu, jaket cokelat",
  headW: 244, headH: 226, chinTaper: -0.02, chinDrop: 0.02, overlap: 0.15, faceShift: 0.0,
  torsoProfile: [0.62, 0.8, 0.86, 0.88, 0.86, 0.72], torsoH: 236, leg: 168, stance: 0.18, knee: 0.02,
  skin: "#a86e48", cloth: "#7a5636", shoe: "#3a2a1e", sole: "#5a4632",
  eyes: { style: "solid", rx: 0.05, pr: 0.024, sp: 0.17, y: 0.55, browY: 0.42, browLen: 0.18, browT: 0.05, browCol: "#d8d4cc", mw: 0.15, mt: 0.034, mouthY: 0.75, mouthCol: "#5a2a24" },
  arms: { L: { e: [-0.2, 0.36], h: [-0.1, 0.66], hr: 1.55 }, R: { e: [0.2, 0.36], h: [0.1, 0.66], hr: 1.55 } },
  hairBack: ({ a, b, hx, hy, ph, rad, spline, lwHead }) => // grey hair at the sides, under the peci
    `<path d="${spline([ph(rad(150), 1.06), ph(rad(175), 1.08), ph(rad(195), 1.06)], false)}" fill="none" stroke="#c8c4bc" stroke-width="${f(lwHead * 2.4)}" stroke-linecap="round"/><path d="${spline([ph(rad(-15), 1.06), ph(rad(5), 1.08), ph(rad(30), 1.06)], false)}" fill="none" stroke="#c8c4bc" stroke-width="${f(lwHead * 2.4)}" stroke-linecap="round"/>`,
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead }) => { // black velvet peci: a flat-topped oval cap sitting on the crown
    const y1 = hy - b * 0.58, y0 = hy - b * 1.16, w1 = a * 0.98, w0 = a * 0.9;
    const d = `M${f(hx - w1)},${f(y1)} L${f(hx - w0)},${f(y0 + b * 0.06)} Q${f(hx)},${f(y0 - b * 0.05)} ${f(hx + w0)},${f(y0 + b * 0.06)} L${f(hx + w1)},${f(y1)} Q${f(hx)},${f(y1 + b * 0.1)} ${f(hx - w1)},${f(y1)}Z`;
    return `<path d="${d}" fill="#16141c" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/><path d="M${f(hx - w0 * 0.8)},${f(y0 + b * 0.16)} Q${f(hx)},${f(y0 + b * 0.08)} ${f(hx + w0 * 0.5)},${f(y0 + b * 0.14)}" fill="none" stroke="#4a4458" stroke-width="${f(lwHead * 0.5)}" stroke-linecap="round" opacity="0.8"/>`;
  },
  faceExtra: ({ W, H, hx, hy }) => { // wrinkles + grey stubble
    let s = `<path d="M${f(hx - 0.2 * W)},${f(hy - 0.3 * H)} q${f(0.2 * W)},${f(-0.04 * W)} ${f(0.4 * W)},0 M${f(hx - 0.16 * W)},${f(hy - 0.24 * H)} q${f(0.16 * W)},${f(-0.03 * W)} ${f(0.32 * W)},0" fill="none" stroke="#7a4a30" stroke-width="${f(0.014 * W)}" stroke-linecap="round" opacity="0.7"/>`;
    s += `<path d="M${f(hx - 0.36 * W)},${f(hy + 0.1 * H)} q${f(0.03 * W)},${f(0.1 * W)} ${f(0.1 * W)},${f(0.14 * W)} M${f(hx + 0.36 * W)},${f(hy + 0.1 * H)} q${f(-0.03 * W)},${f(0.1 * W)} ${f(-0.1 * W)},${f(0.14 * W)}" fill="none" stroke="#7a4a30" stroke-width="${f(0.014 * W)}" stroke-linecap="round" opacity="0.7"/>`;
    for (let i = 0; i < 26; i++) { const u = (i * 0.618) % 1, v = (i * 0.37) % 1; const x = hx + (u - 0.5) * 0.5 * W, y = hy + (0.34 + 0.12 * v) * H - Math.abs(u - 0.5) * 0.1 * H; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.009 * W)}" fill="#d8d4cc" opacity="0.85"/>`; }
    return s;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, f, darken, lighten, P }) => {
    let s = "";
    // striped shirt under the open jacket
    s += `<rect x="${f(-0.2 * W)}" y="${f(torsoTop - 6)}" width="${f(0.4 * W)}" height="${f(torsoH + 12)}" fill="#c9c0a8"/>`;
    for (let i = -2; i <= 2; i++) s += `<rect x="${f(i * 0.08 * W - 0.012 * W)}" y="${f(torsoTop - 6)}" width="${f(0.024 * W)}" height="${f(torsoH + 12)}" fill="#8a6a4a" opacity="0.7"/>`;
    for (const s2 of [-1, 1]) {
      s += `<path d="M${f(s2 * 0.12 * W)},${f(torsoTop - 8)} L${f(s2 * 0.7 * W)},${f(torsoTop - 8)} L${f(s2 * 0.7 * W)},${f(torsoBottom + 6)} L${f(s2 * 0.18 * W)},${f(torsoBottom + 6)} L${f(s2 * 0.16 * W)},${f(torsoTop + 0.3 * torsoH)}Z" fill="${P.cloth}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/>`;
      s += `<path d="M${f(s2 * 0.12 * W)},${f(torsoTop - 8)} L${f(s2 * 0.3 * W)},${f(torsoTop - 8)} L${f(s2 * 0.17 * W)},${f(torsoTop + 0.3 * torsoH)}Z" fill="${darken(P.cloth, 0.2)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}" stroke-linejoin="round"/>`;
      s += `<rect x="${f(s2 > 0 ? 0.26 * W : -0.5 * W)}" y="${f(torsoTop + 0.6 * torsoH)}" width="${f(0.24 * W)}" height="${f(0.18 * torsoH)}" rx="5" fill="${darken(P.cloth, 0.1)}" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    }
    return s;
  },
};

// ------------------------------------------------------------------ ARMAN (alive): the passenger's face in life, for the photos (Part 2)
// same long face and eyes as PENUMPANG, but warm skin, dry neat side-parted hair (eyes visible), a clean white shirt.
export const arman = {
  ...penumpang, name: "Arman", note: "penumpang semasa hidup: kulit sehat, rambut kering rapi, kemeja putih bersih",
  skin: "#d8a47a", cloth: "#f7f6f0",
  eyes: { ...penumpang.eyes, lid: 0.0, browCol: "#1a1416", mouthCol: "#8a3a3a" },
  hairBack: ({ a, b, hx, hy, spline, lwHead }) => { const pts = []; const n = 20; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; pts.push([hx + a * 1.06 * Math.cos(t), hy - b * 0.18 + b * 0.92 * Math.sin(t) * (Math.sin(t) > 0 ? 0.5 : 1.0)]); }
    return `<path d="${spline(pts, true)}" fill="#1c1714" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`; },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead }) => { // a neat side part, swept to his left, forehead clear
    const outer = spline([ph(rad(188), 1.05), ph(rad(220), 1.09), ph(rad(260), 1.1), ph(rad(300), 1.09), ph(rad(335), 1.06), ph(rad(355), 1.03)], false);
    const inner = spline([[hx + a * 1.0, hy - b * 0.12], [hx + a * 0.55, hy - b * 0.5], [hx - a * 0.05, hy - b * 0.6], [hx - a * 0.32, hy - b * 0.72], [hx - a * 0.6, hy - b * 0.5], [hx - a * 0.98, hy - b * 0.2]], false);
    return `<path d="${J(outer, inner)}" fill="#1c1714" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}" stroke-linejoin="round"/>` +
      `<path d="M${f(hx - a * 0.32)},${f(hy - b * 0.74)} Q${f(hx - a * 0.36)},${f(hy - b * 0.92)} ${f(hx - a * 0.3)},${f(hy - b * 1.05)} M${f(hx - a * 0.1)},${f(hy - b * 0.88)} Q${f(hx + a * 0.3)},${f(hy - b * 0.96)} ${f(hx + a * 0.6)},${f(hy - b * 0.78)}" fill="none" stroke="#5a4a40" stroke-width="${f(lwHead * 0.45)}" stroke-linecap="round" opacity="0.8"/>`; },
  faceExtra: ({ W, H, hx, hy }) => `<ellipse cx="${f(hx - 0.26 * W)}" cy="${f(hy + 0.2 * H)}" rx="${f(0.06 * W)}" ry="${f(0.03 * W)}" fill="#e2706a" opacity="0.3"/><ellipse cx="${f(hx + 0.26 * W)}" cy="${f(hy + 0.2 * H)}" rx="${f(0.06 * W)}" ry="${f(0.03 * W)}" fill="#e2706a" opacity="0.3"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, f, darken, lighten, P }) => {
    let s = "";
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.02 * W)},${f(torsoTop - 4)} L${f(s2 * 0.28 * W)},${f(torsoTop - 6)} L${f(s2 * 0.18 * W)},${f(torsoTop + 0.13 * torsoH)} Z" fill="#ffffff" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}" stroke-linejoin="round"/>`;
    s += `<path d="M0,${f(torsoTop + 0.04 * torsoH)} L0,${f(torsoBottom + 10)}" stroke="${darken(P.cloth, 0.18)}" stroke-width="${f(lwBody * 0.5)}"/>`;
    for (const k of [0.18, 0.38, 0.58, 0.78]) s += `<circle cx="${f(0.03 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.017 * W)}" fill="#e8e6dc" stroke="${INK}" stroke-width="${f(lwBody * 0.25)}"/>`;
    s += `<rect x="${f(-0.3 * W)}" y="${f(torsoTop + 0.3 * torsoH)}" width="${f(0.18 * W)}" height="${f(0.16 * torsoH)}" rx="3" fill="${darken(P.cloth, 0.04)}" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    return s;
  },
};

// ------------------------------------------------------------------ ISTRI ARMAN (Part 3) — NEW: slight, oval face, plum kerudung
// framing the face and draping over the shoulders, a sage daster with small flowers, eyes swollen and red from crying.
const kerudung = "#6a4f78", kerudungDk = "#4a3456";
export const istri = {
  name: "Istri", note: "istri Arman: kerudung ungu tua, daster hijau sage bermotif bunga, mata sembap",
  headW: 212, headH: 240, chinTaper: 0.16, chinDrop: 0.03, overlap: 0.12, faceShift: 0.0,
  torsoProfile: [0.5, 0.64, 0.7, 0.76, 0.86, 0.94], torsoH: 262, leg: 168, stance: 0.1, knee: 0.008,
  skin: "#c9966e", cloth: "#7f9270", shoe: "#5a3a30", sole: "#8a6a58",
  eyes: { style: "ring", rx: 0.062, pr: 0.025, lid: 0.32, sp: 0.16, y: 0.55, browY: 0.43, browLen: 0.13, browT: 0.028, browCol: "#2a1c1c", mw: 0.11, mt: 0.028, mouthY: 0.77, mouthCol: "#7a3030" },
  arms: { L: { e: [-0.3, 0.36], h: [-0.34, 0.74], hr: 1.3 }, R: { e: [0.3, 0.36], h: [0.34, 0.74], hr: 1.3 } },
  hairBack: ({ a, b, hx, hy, spline, lwHead }) => { // the kerudung's back, falling to the shoulders
    const pts = []; for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2, s = Math.sin(t); pts.push([hx + a * 1.16 * Math.cos(t) * (s > 0 ? 1.08 : 1), hy - b * 0.02 + b * 1.12 * s * (s > 0 ? 1.12 : 1)]); }
    return `<path d="${spline(pts, true)}" fill="${kerudungDk}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`; },
  hairFront: ({ a, b, hx, hy, spline, lwHead }) => { // the front: a band over the forehead, framing the face down to the chin
    const outer = [], inner = []; for (let i = 0; i < 28; i++) { const t = (i / 28) * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); outer.push([hx + a * 1.13 * c, hy + b * 1.1 * s * (s > 0 ? 1.06 : 1)]); inner.push([hx + a * 0.8 * c, hy + b * 0.1 + b * (s > 0 ? 0.86 : 0.66) * s]); }
    return `<path d="${spline(outer, true)} ${spline(inner, true)}" fill="${kerudung}" fill-rule="evenodd" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}" stroke-linejoin="round"/>` +
      `<path d="M${f(hx - a * 0.7)},${f(hy - b * 0.68)} Q${f(hx)},${f(hy - b * 0.8)} ${f(hx + a * 0.7)},${f(hy - b * 0.68)}" fill="none" stroke="#8c72a0" stroke-width="${f(lwHead * 0.5)}" stroke-linecap="round" opacity="0.8"/>`; },
  neckLayer: ({ W, torsoTop, torsoH, lwBody, f }, headBottom, hx) => // the kerudung drape over the chest
    `<path d="M${f(hx - 0.62 * W)},${f(torsoTop - 0.12 * W)} Q${f(hx - 0.66 * W)},${f(torsoTop + 0.3 * torsoH)} ${f(hx - 0.1 * W)},${f(torsoTop + 0.42 * torsoH)} L${f(hx + 0.1 * W)},${f(torsoTop + 0.42 * torsoH)} Q${f(hx + 0.66 * W)},${f(torsoTop + 0.3 * torsoH)} ${f(hx + 0.62 * W)},${f(torsoTop - 0.12 * W)}Z" fill="${kerudung}" stroke="${INK}" stroke-width="${f(lwBody * 0.7)}" stroke-linejoin="round"/>` +
    `<path d="M${f(hx - 0.3 * W)},${f(torsoTop + 0.1 * torsoH)} Q${f(hx)},${f(torsoTop + 0.3 * torsoH)} ${f(hx + 0.3 * W)},${f(torsoTop + 0.1 * torsoH)}" fill="none" stroke="${kerudungDk}" stroke-width="${f(lwBody * 0.5)}" stroke-linecap="round"/>`,
  faceExtra: ({ W, H, hx, hy }) => { // swollen, red-rimmed eyes; a pink nose tip
    const ey = hy - H / 2 + 0.55 * H; let s = "";
    for (const s2 of [-1, 1]) { const x = hx + s2 * 0.16 * W; s += `<ellipse cx="${f(x)}" cy="${f(ey + 0.06 * W)}" rx="${f(0.085 * W)}" ry="${f(0.038 * W)}" fill="#d0606a" opacity="0.45"/><path d="M${f(x - 0.075 * W)},${f(ey + 0.075 * W)} Q${f(x)},${f(ey + 0.115 * W)} ${f(x + 0.075 * W)},${f(ey + 0.075 * W)}" fill="none" stroke="#8a3a40" stroke-width="${f(0.012 * W)}" stroke-linecap="round" opacity="0.8"/><ellipse cx="${f(x)}" cy="${f(ey - 0.045 * W)}" rx="${f(0.075 * W)}" ry="${f(0.03 * W)}" fill="#d0606a" opacity="0.3"/>`; }
    return s + `<ellipse cx="${f(hx)}" cy="${f(hy + 0.12 * H)}" rx="${f(0.035 * W)}" ry="${f(0.025 * W)}" fill="#d0606a" opacity="0.4"/>`; },
  frontCloth: ({ W, torsoBottom, torsoH, lwBody, f, P, lighten, darken, wd }) => { // the daster's long skirt, down to the shins
    const y0 = torsoBottom - 0.06 * torsoH, y1 = torsoBottom + 0.74 * P.leg, w0 = wd[5] * 0.5, w1 = wd[5] * 0.62;
    let s = `<path d="M${f(-w0)},${f(y0)} L${f(-w1)},${f(y1)} Q${f(0)},${f(y1 + 0.05 * W)} ${f(w1)},${f(y1)} L${f(w0)},${f(y0)}Z" fill="${P.cloth}"/><path d="M${f(-w0)},${f(y0)} L${f(-w1)},${f(y1)} Q${f(0)},${f(y1 + 0.05 * W)} ${f(w1)},${f(y1)} L${f(w0)},${f(y0)}" fill="none" stroke="${INK}" stroke-width="${f(lwBody * 0.85)}" stroke-linejoin="round"/>`;
    for (let i = 0; i < 9; i++) { const u = ((i * 0.618) % 1) - 0.5, v = (i * 0.37) % 1; const y = y0 + (0.12 + 0.8 * v) * (y1 - y0), x = u * 1.6 * (w0 + (w1 - w0) * v);
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.028 * W)}" fill="${lighten(P.cloth, 0.45)}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(0.01 * W)}" fill="#e8c860"/>`; }
    return s + `<path d="M${f(-w0 * 0.3)},${f(y0 + 0.1 * (y1 - y0))} L${f(-w1 * 0.35)},${f(y1 - 0.02 * W)}" stroke="${darken(P.cloth, 0.2)}" stroke-width="${f(lwBody * 0.45)}" fill="none"/>`; },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, f, darken, lighten, P }) => { // daster: small flowers, a tie at the waist
    let s = ""; for (let i = 0; i < 30; i++) { const u = (i * 0.618) % 1, v = (i * 0.414) % 1; const x = (u - 0.5) * 1.8 * W, y = torsoTop + (0.15 + 0.85 * v) * torsoH;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.028 * W)}" fill="${lighten(P.cloth, 0.45)}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(0.01 * W)}" fill="#e8c860"/>`; }
    s += `<path d="M${f(-2 * W)},${f(torsoTop + 0.55 * torsoH)} L${f(2 * W)},${f(torsoTop + 0.55 * torsoH)}" stroke="${darken(P.cloth, 0.25)}" stroke-width="${f(lwBody * 0.8)}"/>`;
    return s; },
};
export const CHARS = [sopir, penumpang, penjaga, istri];
