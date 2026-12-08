// Part 3 camera: Catmull-Rom between keys with hard cuts (key[5] === 1: jump there; the shot before holds).
import { kidK, momK, paleK, sosokK, ghostK, BODY, WAKE } from "./horror3Anim.js";
export const PHOTO_PT = [4.58, 1.14, 0.2];
export function headOf(n, t) {
  const k = n === "K" ? kidK(t) : n === "M" ? momK(t) : n === "P" ? paleK(t) : n === "S" ? (sosokK(t) || paleK(t)) : ghostK(t); if (!k) return [0, 1, 0];
  const L = n === "K" || n === "G" ? BODY.kid.head : BODY.mom.head;
  return [k.anchor[0] + k.up[0] * L, k.anchor[1] + (k.dy || 0) + k.up[1] * L, k.anchor[2] + k.up[2] * L];
}
const R = (a) => (o = [0, 0, 0]) => ({ a, o });
const K = R("K"), M = R("M"), S = R("S");
function res(spec, t) { if (Array.isArray(spec)) return spec; const p = headOf(spec.a, t), o = spec.o; return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; }
const C = 1;
const KU = [-2.05, 0.3, -1.75], KUP = [-1.9, 0.4, 0.5], PU = [-2.55, 0.3, -2.15], PUP = [-2.62, 0.38, 0.3];
const KCU = [4.41, 1.15, 0.9]; // the boy's close-up from his mother's side of the hallway
const MOTS = [4.29, 1.47, -1.09]; // over his shoulder onto her (above his head)
const BEDK = [-2.55, 1.42, -0.5]; // the boy in bed, from the headboard side (she sits to the right)
const BED2 = [-2.1, 1.75, 0.55];
const KEYS = [
  // "Anak itu akhirnya berhasil menggigit tangan yang menutup mulutnya."
  [0.0, KUP, KU, 44, 0],
  [1.6, [-1.9, 0.4, 0.3], KU, 42, 0],
  [1.62, [-1.98, 0.37, -0.05], KU, 42, 0, C],
  [2.95, [-1.98, 0.36, -0.2], KU, 40, 0],
  [2.98, PUP, PU, 42, 0, C],
  [4.08, [-2.6, 0.37, 0.15], PU, 40, 0],
  // "Ia merangkak keluar dari bawah ranjang"
  [4.12, [-0.15, 0.5, 0.9], [-1.45, 0.3, -1.2], 50, 0, C],
  [5.9, [-0.3, 0.6, 0.7], [-1.25, 0.6, -1.0], 50, 0],
  // "dan berlari menuju pintu."
  [5.95, [-1.6, 1.15, 0.6], K([0.3, -0.25, 0]), 50, 0, C],
  [7.0, [-0.2, 1.15, 0.45], K([0.4, -0.2, 0]), 48, 0],
  [7.93, [1.2, 1.2, -0.15], [3.6, 0.95, -0.85], 46, 0],
  // "Di luar kamar, ibunya berdiri sambil menangis."
  [7.97, [2.6, 1.8, -1.32], M([0, -0.25, 0]), 36, 0, C],
  [11.0, [2.9, 1.78, -1.28], M([0, -0.22, 0]), 34, 0],
  // "Nak! Cepat ke sini!"
  [11.05, [3.55, 1.5, -1.15], M([0, -0.15, 0]), 40, 0, C],
  [13.1, [3.6, 1.5, -1.12], M([0, -0.15, 0]), 38, 0],
  // "Namun sebelum ia sempat memeluk ibunya, perempuan itu justru mundur ketakutan."
  [13.15, [4.15, 1.3, 2.05], [4.4, 0.95, -0.3], 50, 0, C],
  [18.25, [4.15, 1.28, 1.95], [4.4, 0.95, -0.25], 49, 0],
  // "Jangan mendekat! Kamu bukan anakku!" — over his shoulder
  [18.28, MOTS, M([0, -0.15, 0]), 36, 0, C],
  [20.7, [4.31, 1.47, -1.0], M([0, -0.12, 0]), 34, 0],
  // "Anak itu terdiam. Ibu… ini aku."
  [20.75, KCU, K([0, -0.1, 0]), 40, 0, C],
  [24.32, [4.4, 1.14, 0.75], K([0, -0.1, 0]), 37, 0],
  // "Ibunya menangis semakin keras."
  [24.35, [4.3, 1.5, -0.85], M([0, -0.08, 0]), 32, 0, C],
  [26.45, [4.33, 1.5, -0.75], M([0, -0.08, 0]), 30, 0],
  // "Lalu ia menunjukkan sebuah foto lama."
  [26.48, [4.45, 1.55, -0.95], M([0, -0.4, 0]), 42, 0, C],
  [29.2, [4.47, 1.52, -0.78], M([0, -0.45, 0]), 38, 0],
  // "Foto seorang anak kecil yang berdiri di sampingnya." — the photo, close
  [29.25, [4.45, 1.2, -0.22], PHOTO_PT, 36, 0, C],
  [32.45, [4.49, 1.18, -0.12], PHOTO_PT, 33, 0],
  // "Itu kamu, sayang. Kamu"
  [32.48, [4.3, 1.5, -0.85], M([0, -0.2, 0]), 36, 0, C],
  [34.26, [4.32, 1.5, -0.78], M([0, -0.18, 0]), 34, 0],
  // "meninggal tiga tahun lalu."
  [34.28, KCU, K([0, -0.1, 0]), 38, 0, C],
  [36.3, [4.4, 1.14, 0.72], K([0, -0.08, 0]), 33, 0],
  // "Sejak malam itu, sesuatu selalu datang ke rumah ini dengan wajahmu."
  [36.33, [4.15, 1.3, 2.05], [4.4, 1.0, -0.1], 46, 0, C],
  [40.7, [4.2, 1.28, 1.8], [4.4, 1.0, -0.15], 42, 0],
  // "Anak itu menggeleng. Ia tidak percaya."
  [40.73, KCU, K([0, -0.1, 0]), 40, 0, C],
  [43.58, [4.4, 1.14, 0.78], K([0, -0.1, 0]), 38, 0],
  // "Tetapi tiba-tiba terdengar suara dari dalam kamar."
  [43.6, [3.55, 1.4, 1.95], [3.95, 1.0, -0.8], 46, 0, C],
  [47.18, [3.6, 1.38, 1.7], [3.85, 1.0, -0.85], 44, 0],
  // "Bu… kenapa Ibu membiarkan dia melihat foto itu?" — into the dark room
  [47.22, [4.4, 1.45, -1.0], [2.2, 1.25, -1.15], 44, 0, C],
  [50.65, [3.85, 1.4, -0.95], [2.2, 1.25, -1.1], 40, 0],
  // "Anak itu menoleh."
  [50.68, [3.15, 1.3, -0.95], K([0, -0.12, 0]), 54, 0, C],
  [52.03, [3.2, 1.3, -0.93], K([0, -0.12, 0]), 52, 0],
  // "Sosok yang tadi bersembunyi di bawah ranjang kini berdiri di belakang pintu."
  [52.05, [4.55, 1.5, -0.05], S([0, -0.4, 0]), 40, 0, C],
  [56.64, [4.4, 1.48, -0.15], S([0, -0.25, 0]), 34, 0],
  // "Wajahnya berubah menjadi wajah anak itu sendiri."
  [56.66, [3.05, 1.45, -0.6], S([0, -0.1, 0]), 46, 0, C],
  [59.7, [2.95, 1.44, -0.65], S([0, -0.08, 0]), 40, 0],
  // "Ibunya langsung berteriak,"
  [59.72, [4.3, 1.5, -0.85], M([0, -0.1, 0]), 36, 0, C],
  [61.46, [4.32, 1.5, -0.78], M([0, -0.1, 0]), 34, 0],
  // "JANGAN BIARKAN DIA MENYENTUHMU!"
  [61.48, [3.55, 1.4, 1.95], [3.9, 1.05, -0.8], 46, 0, C],
  [63.42, [3.6, 1.4, 1.8], [3.85, 1.05, -0.85], 44, 0],
  // "Namun semuanya terlambat." — it steps out
  [63.44, [5.25, 1.9, -0.15], [3.0, 1.2, -0.95], 44, 0, C],
  [65.46, [5.2, 1.9, -0.2], [3.3, 1.25, -0.98], 42, 0],
  // "Sosok itu tersenyum,"
  [65.48, [4.25, 1.5, -0.12], S([0, -0.1, 0]), 48, 0, C],
  [66.98, [4.18, 1.5, -0.2], S([0, -0.1, 0]), 44, 0],
  // "lalu menyentuh bahunya."
  [67.0, [3.75, 1.4, 1.45], [3.8, 1.1, -0.8], 40, 0, C],
  [68.98, [3.77, 1.38, 1.2], [3.8, 1.1, -0.8], 37, 0],
  // "Sekejap, anak itu terbangun di tempat tidur."
  [69.0, BEDK, K([0.1, 0, 0]), 42, 0, C],
  [71.9, [-2.53, 1.4, -0.62], K([0.1, 0, 0]), 40, 0],
  // "Ibunya duduk di sampingnya, mengusap rambutnya dengan lembut."
  [71.92, BED2, [-2.15, 1.35, -1.6], 46, 0, C],
  [75.48, [-2.12, 1.72, 0.35], [-2.15, 1.35, -1.6], 44, 0],
  // "Sudah malam, sayang. Ayo, tidur."
  [75.5, [-1.6, 1.8, -0.1], M([0, -0.15, 0]), 38, 0, C],
  [78.28, [-1.62, 1.8, -0.2], M([0, -0.15, 0]), 36, 0],
  // "Anak itu tersenyum lega. Ia mengira semuanya hanya mimpi."
  [78.3, BEDK, K([0.1, 0, 0]), 40, 0, C],
  [82.5, [-2.53, 1.4, -0.65], K([0.1, 0, 0]), 37, 0],
  // "Sampai ibunya berbisik pelan…"
  [82.53, BED2, [-2.15, 1.35, -1.6], 46, 0, C],
  [84.74, [-2.12, 1.68, 0.2], [-2.15, 1.38, -1.6], 42, 0],
  // "Besok malam, kita sembunyikan diri lagi."
  [84.76, [-1.65, 1.8, -0.15], M([0, -0.18, 0]), 38, 0, C],
  [87.55, [-1.67, 1.8, -0.28], M([0, -0.18, 0]), 35, 0],
  // "Karena dia sudah menemukan rumah kita."
  [87.57, BEDK, K([0.1, 0, 0]), 38, 0, C],
  [90.1, [-2.53, 1.4, -0.7], K([0.1, 0, 0]), 34, 0],
  // "Lalu dari bawah ranjang terdengar suara kecil…" — down to the floor, under the bed
  [90.12, [-1.6, 1.45, 0.25], [-2.3, 1.15, -1.65], 44, 0, C],
  [91.8, [-1.8, 0.8, 0.25], [-2.0, 0.45, -1.6], 46, 0],
  [93.25, [-2.05, 0.32, 0.3], [-2.1, 0.26, -1.75], 46, 0],
  // "Ibu… aku masih di sini."
  [93.3, [-1.95, 0.36, 0.0], [-2.05, 0.27, -1.75], 44, 0, C],
  [96.6, [-1.97, 0.34, -0.4], [-2.05, 0.27, -1.75], 38, 0],
];
const KK = [KEYS[0], ...KEYS, KEYS[KEYS.length - 1]];
function cr(a, b, c, d, u) { return [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (-a[i] + c[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * u * u * u)); }
const cs = (a, b, c, d, u) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
export function camAt(t) {
  let i = 1; while (i < KK.length - 2 && t >= KK[i + 1][0]) i++; let k0 = KK[i - 1], k1 = KK[i], k2 = KK[i + 1], k3 = KK[Math.min(KK.length - 1, i + 2)];
  if (k2[5] === C && i < KK.length - 2) k2 = k1;
  if (k1[5] === C) k0 = k1; if (k3[5] === C) k3 = k2;
  const u = k2 === k1 ? 0 : Math.max(0, Math.min(1, (t - k1[0]) / (k2[0] - k1[0])));
  const pos = cr(res(k0[1], t), res(k1[1], t), res(k2[1], t), res(k3[1], t), u), look = cr(res(k0[2], t), res(k1[2], t), res(k2[2], t), res(k3[2], t), u);
  const fov = cs(k0[3], k1[3], k2[3], k3[3], u), roll = cs(k0[4], k1[4], k2[4], k3[4], u);
  return { pos, look, fov: Math.max(14, fov), roll };
}
export function cutBetween(t0, t1) { return KEYS.some((k) => k[5] === C && k[0] > t0 && k[0] <= t1); }
