// Part 2 camera: Catmull-Rom between keys, plus hard cuts (key[5] === 1: the camera jumps there; the shot before holds).
import { kidK, momK, paleK, BODY } from "./horror2Anim.js";
export function headOf(n, t) {
  const k = n === "K" ? kidK(t) : n === "M" ? momK(t) : paleK(t); if (!k) return [0, 1, 0]; const L = n === "K" ? BODY.kid.head : BODY.mom.head;
  return [k.anchor[0] + k.up[0] * L, k.anchor[1] + (k.dy || 0) + k.up[1] * L, k.anchor[2] + k.up[2] * L];
}
const M = (o = [0, 0, 0]) => ({ a: "M", o });
function res(spec, t) { if (Array.isArray(spec)) return spec; const p = headOf(spec.a, t), o = spec.o; return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; }
const C = 1; // cut marker
// framing presets (kid head (-2.05,0.27,-1.75); pale head (-2.6,0.27,-2.15); doorway head (3.62,1.4,-0.98))
const KU = [-1.97, 0.3, -1.75], KUP = [-1.9, 0.4, 0.5];
const PU = [-2.55, 0.3, -2.15], PUP = [-2.62, 0.38, 0.3];
const UB = [-2.25, 0.38, 0.95], UBL = [-2.25, 0.3, -2.0];
const DOORL = [3.5, 1.05, -1.0], POVD = [-1.25, 0.37, -0.75];
const KEYS = [
  // "Sayang, kenapa kamu bersembunyi bersama orang itu?" — the smiling one, as part 1 ended
  [0.0, [0.4, 0.57, -0.95], M([0, -0.05, 0]), 31, 0],
  [3.3, [0.62, 0.6, -0.95], M([0, -0.05, 0]), 29, 0],
  // "Anak itu membeku"
  [3.45, KUP, KU, 42, 0, C],
  [5.0, [-1.9, 0.4, 0.42], KU, 40, 0],
  // "Di bawah ranjang, tangan ibunya mencengkeram lengannya..." — two-shot, push to the grip
  [5.04, UB, UBL, 42, 0, C],
  [6.6, [-2.0, 0.4, 0.45], [-1.85, 0.32, -1.85], 40, 0],
  [9.9, [-1.75, 0.4, -0.05], [-1.72, 0.36, -1.75], 34, 0],
  // "Jangan lihat dia," bisik ibunya — the pale mother whispers
  [10.0, PUP, PU, 40, 0, C],
  [15.1, [-2.62, 0.37, 0.05], PU, 36, 0],
  // "Namun sosok di ambang pintu justru tersenyum semakin lebar."
  [15.2, [-0.2, 0.5, -0.92], M([0, -0.1, 0]), 36, 0, C],
  [18.9, [0.6, 0.6, -0.95], M([0, -0.05, 0]), 28, 0],
  // "Nak, kemarilah. Ibu sudah mencarimu." — from the floor, his point of view
  [19.05, POVD, DOORL, 40, 0, C],
  [22.35, [-1.1, 0.37, -0.78], [3.5, 1.1, -1.0], 37, 0],
  // "Anak itu menoleh bergantian."
  [22.45, KUP, KU, 42, 0, C],
  [24.3, [-1.9, 0.4, 0.45], KU, 41, 0],
  // "Dua wajah yang sama. Dua suara yang sama." — the two faces, cut by cut
  [24.35, [-2.62, 0.36, 0.0], PU, 33, 0, C],
  [25.05, [-2.62, 0.36, -0.05], PU, 32, 0],
  [25.08, [0.75, 0.62, -0.96], M([0, -0.05, 0]), 27, 0, C],
  [25.95, [0.8, 0.62, -0.96], M([0, -0.05, 0]), 26, 0],
  [25.98, [-2.62, 0.36, -0.05], PU, 32, 0, C],
  [26.85, [-2.62, 0.36, -0.1], PU, 31, 0],
  [26.88, [0.8, 0.62, -0.96], M([0, -0.05, 0]), 26, 0, C],
  [27.75, [0.85, 0.63, -0.96], M([0, -0.05, 0]), 25, 0],
  // "Ia hampir menangis"
  [27.8, KUP, KU, 41, 0, C],
  [29.1, [-1.9, 0.4, 0.35], KU, 38, 0],
  // "...sosok di pintu mengangkat tangan dan menunjukkan gelang kecil..."
  [29.15, [-0.6, 0.48, -0.9], [3.55, 1.2, -0.95], 36, 0, C],
  [31.2, [0.3, 0.75, -0.9], [3.6, 1.35, -0.85], 34, 0],
  [33.9, [1.6, 1.15, -0.9], [3.6, 1.42, -0.88], 31, 0],
  // "Lihat? Ini gelang pemberianmu waktu ulang tahun."
  [34.15, [0.6, 0.95, -0.82], M([0, -0.1, 0.1]), 34, 0, C],
  [37.1, [1.0, 1.02, -0.8], M([0, -0.1, 0.1]), 31, 0],
  // "Ibunya ... langsung menutup mulut anak itu."
  [37.2, UB, UBL, 42, 0, C],
  [40.8, [-2.15, 0.39, 0.6], [-2.2, 0.3, -1.95], 40, 0],
  // "Dia bisa mengambil semua kenangan kita. Jangan jawab!"
  [40.88, [-2.62, 0.37, 0.15], PU, 36, 0, C],
  [43.75, [-2.62, 0.36, -0.15], PU, 32, 0],
  // "Tiba-tiba lampu kamar padam." — the doorway, from the floor; the light dies
  [43.8, POVD, DOORL, 40, 0, C],
  [45.85, [-1.2, 0.37, -0.76], [3.5, 1.0, -1.0], 40, 0],
  // "Terdengar langkah kaki mendekat." — under the bed, looking out: feet come across the floor
  [45.9, [-0.82, 0.24, -2.0], [2.5, 0.35, -1.1], 52, 0, C],
  [47.68, [-0.82, 0.24, -2.0], [2.2, 0.3, -1.2], 52, 0],
  // "Kasur berderit, seolah seseorang sedang duduk tepat di atas mereka." — her legs hang over the bed edge
  [47.72, [-1.55, 0.22, 0.75], [-1.78, 0.55, -1.6], 50, 0, C],
  [51.9, [-1.6, 0.22, 0.5], [-1.8, 0.55, -1.6], 48, 0],
  // "Lalu sebuah suara berbisik dari atas ranjang, sangat dekat." — from the floor, up at the slats
  [51.95, [-1.05, 0.17, 0.05], [-1.75, 0.55, -1.55], 46, 0, C],
  [56.0, [-1.15, 0.17, -0.2], [-1.75, 0.57, -1.55], 42, 0],
  // "Kalau yang di bawah itu benar-benar Ibu, kenapa sejak tadi dia tidak punya bayangan?" — slow push to her
  [56.1, UB, UBL, 42, 0, C],
  [60.9, [-2.55, 0.36, 0.1], PU, 35, 0],
  // "Anak itu menunduk."
  [60.95, KUP, KU, 41, 0, C],
  [62.3, [-1.9, 0.42, 0.4], KU, 40, 0],
  // "Dalam cahaya tipis dari jendela, ia melihat lantai di samping mereka." — the moon shaft, down to the floor
  [62.32, [0.6, 1.2, 0.6], [1.5, 1.55, -3.0], 40, 0, C],
  [63.6, [0.55, 1.18, 0.5], [1.4, 1.4, -3.0], 40, 0],
  [65.0, [-1.6, 1.05, 0.2], [-1.85, 0.0, -1.3], 46, 0],
  [66.45, [-1.7, 1.0, 0.1], [-1.85, 0.0, -1.3], 44, 0],
  // "Sosok yang memeluknya tidak memiliki bayangan." — both of them, and only one shadow
  [66.5, [-2.0, 0.62, 0.65], [-2.0, 0.1, -1.55], 48, 0, C],
  [69.3, [-2.0, 0.6, 0.45], [-2.0, 0.1, -1.55], 46, 0],
  // "Ia berusaha menarik tangannya, tetapi cengkeraman itu semakin kuat."
  [69.35, [-1.75, 0.4, 0.0], [-1.72, 0.36, -1.75], 36, 0, C],
  [73.25, [-1.75, 0.4, -0.25], [-1.72, 0.36, -1.75], 32, 0],
  // "Lalu dari luar kamar terdengar suara ibunya yang asli..." — a torch outside the window
  [73.3, [0.4, 1.0, 1.0], [1.5, 1.55, -3.0], 42, 0, C],
  [80.6, [1.15, 1.3, -0.7], [1.5, 1.6, -3.0], 36, 0],
  // "Anak itu menahan napas."
  [80.65, KUP, KU, 41, 0, C],
  [82.4, [-1.9, 0.4, 0.3], KU, 38, 0],
  // "Jika ibunya ada di luar rumah… siapa yang sedang memeluknya di bawah ranjang?" — push to her; she turns to us and grins
  [82.45, UB, UBL, 42, 0, C],
  [86.8, [-2.58, 0.36, -0.15], PU, 31, 0],
  // "Dan sebelum ia sempat berteriak, tangan dingin itu menutup mulutnya."
  [86.85, [-1.9, 0.4, 0.25], KU, 38, 0, C],
  [92.0, [-1.92, 0.39, 0.0], KU, 34, 0],
];
const KK = [KEYS[0], ...KEYS, KEYS[KEYS.length - 1]];
function cr(a, b, c, d, u) { return [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (-a[i] + c[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * u * u * u)); }
const cs = (a, b, c, d, u) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
export function camAt(t) {
  let i = 1; while (i < KK.length - 2 && t >= KK[i + 1][0]) i++; let k0 = KK[i - 1], k1 = KK[i], k2 = KK[i + 1], k3 = KK[Math.min(KK.length - 1, i + 2)];
  if (k2[5] === C && i < KK.length - 2) k2 = k1; // the shot holds until the cut
  if (k1[5] === C) k0 = k1; if (k3[5] === C) k3 = k2;
  const u = k2 === k1 ? 0 : Math.max(0, Math.min(1, (t - k1[0]) / (k2[0] - k1[0])));
  const pos = cr(res(k0[1], t), res(k1[1], t), res(k2[1], t), res(k3[1], t), u), look = cr(res(k0[2], t), res(k1[2], t), res(k2[2], t), res(k3[2], t), u);
  const fov = cs(k0[3], k1[3], k2[3], k3[3], u), roll = cs(k0[4], k1[4], k2[4], k3[4], u);
  return { pos, look, fov: Math.max(14, fov), roll };
}
export function cutBetween(t0, t1) { return KEYS.some((k) => k[5] === C && k[0] > t0 && k[0] <= t1); }
