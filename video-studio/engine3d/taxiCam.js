// TAXI camera: Catmull-Rom between keys with hard cuts (key[5] === 1: jump there; the shot before holds).
// Specs: plain [x,y,z] = car-fixed (the car never moves); D/P/G(o) = a head + offset; Rd(x,y,s) = a point fixed on the ROAD
// (road coordinate s, so it slides past the car as it drives: z = dist(t) - s).
import { sopirK, penK, jagK, BODY, dist, MAN_S, WARUNG_S, GUARD_S, W } from "./taxiAnim.js";
import { PHONE, METER, RADIO, MIRROR } from "./taxiWorld.js";
export function headOf(n, t) {
  const k = n === "D" ? sopirK(t) : n === "P" ? penK(t) : jagK(t); if (!k) return n === "P" ? [-0.5, 1.42, 0.92] : [0, 1, 0];
  const L = n === "D" ? BODY.sopir.head : n === "P" ? BODY.pen.head : BODY.jag.head;
  return [k.anchor[0], k.anchor[1] + L, k.anchor[2]];
}
const R = (a) => (o = [0, 0, 0]) => ({ a, o });
const D = R("D"), P = R("P"), G = R("G");
const Rd = (x, y, s) => ({ road: [x, y, s] });
function res(spec, t) {
  if (Array.isArray(spec)) return spec;
  if (spec.road) return [spec.road[0], spec.road[1], dist(t) - spec.road[2]];
  const p = headOf(spec.a, t), o = spec.o; return [p[0] + o[0], p[1] + o[1], p[2] + o[2]];
}
const C = 1;
const PHN = [PHONE[0] + 0.315 * 0.3, PHONE[1] + 0.19 * 0.3, PHONE[2] + 0.93 * 0.3]; // in front of the phone screen
const DCU = [-0.92, 1.42, -0.62]; // the driver from the empty front passenger seat
const REAR = [-0.36, 1.66, 1.12]; // from the back seat, between the headrests, onto the driver
export const MIRROR_SHOT = [W.antarkan, W.namun];
const KEYS = [
  // radio: "Pak, jangan lihat wajah penumpang di belakang."
  [0.0, [0.12, 1.05, -0.6], RADIO, 40, 0],
  [2.95, [0.06, 0.98, -0.74], RADIO, 36, 0],
  // "Dia sudah meninggal tiga hari lalu."
  [2.98, [-0.68, 1.4, -0.68], D([0, -0.06, 0]), 50, 0, C],
  [5.33, [-0.6, 1.4, -0.64], D([0, -0.05, 0]), 46, 0],
  // "Sopir taksi itu langsung menginjak rem." — outside: the camera keeps rolling as the taxi stops
  [5.37, [-3.0, 1.05, 7.0], [0, 0.85, -0.6], 38, 0, C],
  [6.71, [-3.1, 1.0, 6.2], [0, 0.85, -0.6], 38, 0],
  [7.6, [-3.4, 0.95, 3.0], [0, 0.85, -0.9], 42, 0],
  [7.92, [-3.45, 0.95, 2.6], [0, 0.85, -0.9], 42, 0],
  // "Ia menoleh ke kursi belakang,"
  [7.95, REAR, D([0, -0.12, 0]), 58, 0, C],
  [9.58, [-0.34, 1.65, 1.0], D([0, -0.1, 0]), 53, 0],
  // "tetapi penumpangnya masih duduk diam sambil menatap jendela."
  [9.62, [0.02, 1.55, -0.62], P([0, -0.12, 0]), 54, 0, C],
  [13.36, [-0.02, 1.53, -0.4], P([0, -0.08, 0]), 46, 0],
  // FLASHBACK "Semuanya bermula ketika seorang pria menghentikannya di pinggir jalan"
  [13.42, Rd(-4.3, 1.55, MAN_S + 4.6), Rd(-1.4, 1.15, MAN_S - 2.0), 40, 0, C],
  [17.45, Rd(-4.1, 1.5, MAN_S + 4.0), Rd(-1.2, 1.12, MAN_S - 0.6), 38, 0],
  // "sekitar pukul sebelas malam." — the meter clock
  [17.49, [-0.06, 1.15, -0.78], METER, 46, 0, C],
  [19.2, [-0.08, 1.12, -0.88], METER, 42, 0],
  // "Pria itu mengenakan kemeja putih lusuh"
  [19.23, [0.3, 1.42, -0.42], P([0, -0.18, 0]), 50, 0, C],
  [21.6, [0.18, 1.42, -0.44], P([0, -0.12, 0]), 44, 0],
  // "dan meminta diantar ke sebuah desa yang cukup jauh dari kota."
  [21.63, DCU, D([0, -0.1, 0]), 54, 0, C],
  [24.12, [-0.85, 1.42, -0.6], D([0, -0.08, 0]), 50, 0],
  [24.15, Rd(-3.4, 1.0, GUARD_S * 0 + MAN_S - 7.5), [0, 0.8, -0.8], 40, 0, C], // pulls away from the curb
  [25.5, Rd(-3.4, 1.0, MAN_S - 7.5), [0, 0.8, -1.5], 36, 0],
  // "Sepanjang perjalanan, penumpang itu tidak banyak bicara." — through the windshield
  [25.54, [0.35, 1.5, -4.5], [0.0, 1.22, 0.3], 40, 0, C],
  [28.8, [0.25, 1.48, -4.2], [0.0, 1.22, 0.3], 38, 0],
  // "Bahkan ketika ditanya alamat lengkapnya, ia hanya menjawab,"
  [28.84, DCU, D([0, -0.1, 0]), 54, 0, C],
  [32.48, [-0.82, 1.42, -0.62], D([0, -0.08, 0]), 49, 0],
  // "Antarkan saya ke rumah. Istri saya pasti sudah menunggu." — in the rear-view mirror (flipped)
  [32.51, [MIRROR[0], MIRROR[1], MIRROR[2] + 0.11], P([0, -0.06, 0]), 56, 0, C],
  [36.3, [MIRROR[0], MIRROR[1] - 0.01, MIRROR[2] + 0.11], P([0, -0.04, 0]), 50, 0],
  // "Namun semakin lama, sopir itu mulai mencium bau"
  [36.33, [-0.88, 1.4, -0.6], D([0, -0.08, 0]), 50, 0, C],
  [39.03, [-0.76, 1.4, -0.56], D([0, -0.06, 0]), 45, 0],
  // "tanah basah dari kursi belakang." — the seat, close
  [39.06, [0.25, 0.98, 0.38], [-0.05, 0.56, 0.95], 54, 0, C],
  [41.48, [0.22, 0.92, 0.46], [-0.05, 0.55, 0.95], 48, 0],
  // "Ia juga merasa udara di dalam mobil semakin dingin."
  [41.51, [-0.95, 1.5, -0.86], D([0, -0.18, 0]), 58, 0, C],
  [44.8, [-0.9, 1.48, -0.78], D([0, -0.15, 0]), 53, 0],
  // "Saat melewati sebuah warung, seorang penjaga"
  [44.83, Rd(3.0, 1.7, WARUNG_S + 10), Rd(3.6, 1.0, WARUNG_S - 2), 50, 0, C],
  [47.68, Rd(3.0, 1.65, WARUNG_S + 9.4), Rd(3.4, 1.0, WARUNG_S - 2), 48, 0],
  // "tiba-tiba berlari menghampiri mobilnya."
  [47.71, Rd(3.6, 1.65, GUARD_S + 7.5), Rd(5.2, 1.0, GUARD_S + 1.5), 50, 0, C],
  [49.7, Rd(3.4, 1.6, GUARD_S + 6.8), Rd(2.0, 1.05, GUARD_S - 0.6), 50, 0],
  // "Pak! Jangan lanjutkan perjalanan! Siapa orang yang duduk di belakang?"
  [49.73, [-0.95, 1.38, -1.02], [1.2, 1.22, -0.2], 56, 0, C],
  [53.93, [-0.92, 1.38, -0.98], [1.2, 1.22, -0.2], 52, 0],
  // "Sopir itu mengerutkan dahi. Kenapa, Pak?"
  [53.96, [-0.72, 1.4, -0.84], D([0, -0.06, 0]), 50, 0, C],
  [57.02, [-0.66, 1.4, -0.78], D([0, -0.05, 0]), 46, 0],
  // "Penjaga itu gemetar sambil menunjuk kursi belakang."
  [57.05, [3.7, 1.45, 0.45], [1.0, 1.2, -0.12], 56, 0, C],
  [60.05, [3.55, 1.45, 0.4], [1.0, 1.2, -0.08], 52, 0],
  // "Saya kenal orang itu. Dia warga desa sebelah."
  [60.09, [3.45, 1.32, -1.55], G([0, -0.1, 0]), 42, 0, C],
  [63.18, [3.3, 1.3, -1.45], G([0, -0.08, 0]), 38, 0],
  // "Kemarin keluarganya baru saja menguburkan dia" — he is still sitting there, behind the glass
  [63.22, [2.7, 1.45, 1.55], P([0, -0.1, 0]), 34, 0, C],
  [66.04, [2.45, 1.45, 1.4], P([0, -0.06, 0]), 28, 0],
  // "setelah ditemukan meninggal di sungai."
  [66.08, [3.15, 1.3, -1.3], G([0, -0.06, 0]), 38, 0, C],
  [67.84, [3.05, 1.3, -1.25], G([0, -0.05, 0]), 35, 0],
  // "Sopir itu langsung menoleh ke belakang."
  [67.87, REAR, D([0, -0.12, 0]), 58, 0, C],
  [70.22, [-0.34, 1.65, 1.0], D([0, -0.1, 0]), 53, 0],
  // "Kursi penumpang kosong."
  [70.26, [-0.05, 1.62, -0.45], [-0.45, 0.8, 1.05], 54, 0, C],
  [72.1, [-0.07, 1.6, -0.32], [-0.45, 0.78, 1.05], 50, 0],
  // "Namun sebelum ia sempat bernapas lega,"
  [72.13, DCU, D([0, -0.1, 0]), 54, 0, C],
  [73.9, [-0.86, 1.42, -0.6], D([0, -0.08, 0]), 51, 0],
  // "ponselnya berdering."
  [73.93, [-0.3, 1.32, -0.68], PHONE, 46, 0, C],
  [75.64, [-0.22, 1.28, -0.78], PHONE, 42, 0],
  // "Sebuah pesan masuk dari nomor tak dikenal. Isinya hanya satu kalimat." — the screen
  [75.67, PHN, PHONE, 42, 0, C],
  [80.48, [PHN[0] - 0.02, PHN[1] - 0.01, PHN[2] - 0.07], PHONE, 40, 0],
  // "Pak, kenapa berhenti? Saya masih duduk di belakang."
  [80.52, [1.7, 1.5, -4.1], [0.15, 1.36, 0.0], 32, 0, C],
  [84.8, [1.5, 1.48, -3.6], [0.1, 1.37, 0.05], 27, 0],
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
  return { pos, look, fov: Math.max(14, fov), roll, mirror: t >= MIRROR_SHOT[0] && t < MIRROR_SHOT[1] };
}
export function cutBetween(t0, t1) { return KEYS.some((k) => k[5] === C && k[0] > t0 && k[0] <= t1); }
