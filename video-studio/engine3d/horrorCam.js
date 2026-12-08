// One continuous Catmull-Rom camera. Tokens K/M/P(offset) = head centre of kid / mother / pale mother (+offset, world axes).
import { kidK, momK, paleK, BODY } from "./horrorAnim.js";
export function headOf(n, t) {
  const k = n === "K" ? kidK(t) : n === "M" ? momK(t) : paleK(t); if (!k) return [0, 1, 0]; const L = n === "K" ? BODY.kid.head : BODY.mom.head;
  return [k.anchor[0] + k.up[0] * L, k.anchor[1] + (k.dy || 0) + k.up[1] * L, k.anchor[2] + k.up[2] * L];
}
const K = (o = [0, 0, 0]) => ({ a: "K", o }), M = (o = [0, 0, 0]) => ({ a: "M", o }), P = (o = [0, 0, 0]) => ({ a: "P", o });
function res(spec, t) { if (Array.isArray(spec)) return spec; const p = headOf(spec.a, t), o = spec.o; return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; }
const UB = [-2.25, 0.38, 0.95], UBL = [-2.25, 0.3, -2.0]; // under-bed two-shot (kid front, pale mother behind)
const KU = [-1.97, 0.3, -1.75]; // under-bed single: head left of centre, torso to the right
// [t, pos, look, fov, roll]
const KEYS = [
  // night 1 — macro on the pendulum clock, ticking to midnight ("dua belas")
  [0.0, [-1.95, 2.12, -1.66], [-1.95, 2.12, -2.83], 40, 0],
  [1.25, [-1.95, 2.13, -1.72], [-1.95, 2.13, -2.83], 38, 0],
  [2.0, [-1.95, 2.14, -1.78], [-1.95, 2.14, -2.83], 36, 0],
  // tilt down the wall to the bed: mother kneels and wakes him (camera on the headboard side, both faces readable)
  [2.7, [-2.3, 1.85, -0.7], [-2.2, 1.35, -1.7], 46, 0],
  [3.6, [-2.85, 1.55, 0.9], [-2.3, 1.22, -1.6], 44, 0],
  [6.9, [-2.95, 1.48, 1.15], [-2.3, 1.26, -1.6], 42, 0],
  [10.3, [-2.95, 1.46, 1.2], [-2.3, 1.25, -1.6], 40, 0.008],
  [11.0, [-2.95, 1.46, 1.2], [-2.3, 1.24, -1.6], 40, 0],
  // "keluar dari bawah ranjang": she rises and points, he hops off and rolls under — crane down to the floor
  [12.4, [-2.3, 1.2, 1.3], [-2.0, 0.8, -1.4], 48, 0],
  [13.4, [-1.9, 0.95, 1.6], [-1.8, 0.5, -1.3], 50, 0],
  [14.7, [-1.6, 0.7, 1.7], [-1.65, 0.38, -1.5], 50, 0],
  [16.0, [-1.75, 0.45, 1.1], [-1.8, 0.3, -1.75], 46, 0],
  [17.9, [-1.85, 0.4, 0.6], KU, 42, 0],
  // she walks to the door: the low camera turns with her, the door closes
  [19.0, [-1.6, 0.5, 1.0], M([0, -0.4, 0]), 50, 0],
  [20.6, [-0.9, 0.55, 0.9], M([0, -0.45, 0]), 48, 0],
  [22.0, [-0.4, 0.6, 0.6], [3.2, 0.9, -1.0], 46, 0],
  [22.9, [-0.4, 0.6, 0.6], [3.2, 0.9, -1.0], 46, 0],
  // back to the boy: "bercanda"
  [23.6, [-1.85, 0.4, 0.62], KU, 42, 0],
  [24.4, [-1.9, 0.4, 0.5], KU, 41, 0],
  // night 2 — rise to the clock again (dip hides the night change)
  [25.05, [-1.95, 1.55, -1.1], [-1.95, 1.95, -2.83], 46, 0],
  [25.9, [-1.95, 2.14, -1.76], [-1.95, 2.14, -2.83], 38, 0],
  [26.35, [-1.95, 2.14, -1.76], [-1.95, 2.14, -2.83], 38, 0],
  // whip to the door: it creaks open, a shadow walks in the light
  [26.85, [-0.6, 1.4, -0.6], [2.4, 0.9, -1.0], 50, 0],
  [27.6, [0.3, 0.75, 0.85], [3.2, 0.65, -1.0], 48, 0],
  [29.2, [0.9, 0.6, 0.6], [3.2, 0.55, -1.0], 46, 0],
  // the voice from outside: creep toward the gap
  [31.8, [1.5, 0.85, 0.15], [3.45, 1.05, -1.0], 40, 0],
  [33.7, [1.85, 0.95, -0.15], [3.5, 1.15, -1.0], 36, 0.01],
  [34.6, [1.85, 0.95, -0.15], [3.5, 1.15, -1.0], 36, 0],
  // swoop back down to the bed: he covers his mouth
  [35.35, [-0.9, 0.5, 0.9], [-1.6, 0.32, -1.7], 48, 0],
  [35.9, [-1.85, 0.4, 0.55], KU, 42, 0],
  [38.7, [-1.9, 0.38, 0.4], KU, 41, 0],
  // floor-level POV from the bed foot toward the door: someone bursts in
  [39.45, [-0.82, 0.3, -1.62], [3.2, 0.6, -1.0], 50, 0],
  [41.4, [-0.82, 0.3, -1.65], [3.2, 0.62, -1.0], 48, 0],
  [42.5, [-0.6, 0.55, -0.3], P([0, -0.35, 0]), 50, 0],
  // "Itu ibunya. Wajahnya pucat, napasnya terengah-engah" — low angle on her, pushing in
  [43.5, [-0.35, 0.95, 1.3], P([0, -0.25, 0]), 44, 0],
  [45.5, [-0.2, 1.05, 0.9], P([0, -0.15, 0]), 40, 0],
  [47.6, [-0.15, 1.05, 0.75], P([0, -0.2, 0]), 40, 0],
  // she drops and crawls under the bed
  [48.6, [-0.45, 0.6, 1.4], P([0.55, -0.05, 0]), 50, 0],
  [50.3, UB, UBL, 42, 0],
  [54.5, [-2.2, 0.36, 0.75], UBL, 40, 0],
  // "gemetar"
  [55.2, [-1.9, 0.38, 0.5], KU, 42, 0],
  [56.3, [-1.9, 0.38, 0.45], KU, 41, 0],
  [57.5, [-1.8, 0.37, 0.2], [-1.6, 0.3, -1.75], 38, 0],
  // he slowly turns to the door: the camera turns with him along the floor
  [58.4, [-1.4, 0.36, -0.7], [3.4, 1.0, -1.0], 44, 0],
  [59.2, [-1.25, 0.37, -0.75], [3.6, 1.2, -1.0], 42, 0],
  // the smiling one in the doorway
  [62.3, [-0.3, 0.45, -0.9], M([0, -0.1, 0]), 36, 0],
  [63.8, [0.45, 0.58, -0.95], M([0, -0.05, 0]), 31, 0],
  [64.95, [0.6, 0.6, -0.95], M([0, -0.05, 0]), 30, 0],
  // whip back under the bed: the pale mother just stares — lights die
  [65.35, UB, UBL, 42, 0],
  [66.1, [-2.25, 0.37, 0.8], UBL, 40, 0],
  [67.2, [-2.25, 0.37, 0.7], UBL, 40, 0],
];
const KK = [KEYS[0], ...KEYS, KEYS[KEYS.length - 1]];
function cr(a, b, c, d, u) { return [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (-a[i] + c[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * u * u * u)); }
const cs = (a, b, c, d, u) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
export function camAt(t) {
  let i = 1; while (i < KK.length - 2 && t >= KK[i + 1][0]) i++; const k0 = KK[i - 1], k1 = KK[i], k2 = KK[i + 1], k3 = KK[Math.min(KK.length - 1, i + 2)];
  const u = Math.max(0, Math.min(1, (t - k1[0]) / (k2[0] - k1[0])));
  const seg = (j) => { const a = res(k0[j], t), b = res(k1[j], t), c = res(k2[j], t), d = res(k3[j], t); const D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); const m = D(b, c) * 1.5 + 0.3;
    return cr(D(a, b) > m ? b : a, b, c, D(c, d) > m ? c : d, u); };
  const pos = seg(1), look = seg(2);
  const fov = cs(k0[3], k1[3], k2[3], k3[3], u), roll = cs(k0[4], k1[4], k2[4], k3[4], u);
  return { pos, look, fov: Math.max(14, fov), roll };
}
