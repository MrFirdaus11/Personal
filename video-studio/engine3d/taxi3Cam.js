// TAXI Part 3 camera: Catmull-Rom between keys with hard cuts (key[5] === 1). The car never moves (the world scrolls), so every
// spec is a car-frame point, or D/P/G/I(o) = a head + offset. INSERTS: POV close-ups of something held in front of the lens.
// MIRROR: the rear-view mirror shot (flipped, framed by #mirror).
import { sopirK, penK, jagK, istriK, BODY, W, DOOR_IN, W_STOP } from "./taxi3Anim.js";
import { PHONE, MIRROR } from "./taxiWorld.js";
export function headOf(n, t) {
  const k = n === "D" ? sopirK(t) : n === "P" ? penK(t) : n === "G" ? jagK(t) : istriK(t);
  if (!k) return n === "P" ? [-0.5, 1.48, 0.92] : n === "G" ? [6.2, 1.3, -0.45] : n === "I" ? [DOOR_IN[0], DOOR_IN[1] + BODY.ist.head, DOOR_IN[2]] : [0, 1, 0];
  const L = n === "D" ? BODY.sopir.head : n === "P" ? BODY.pen.head : n === "G" ? BODY.jag.head : BODY.ist.head;
  return [k.anchor[0], k.anchor[1] + L, k.anchor[2]];
}
const R = (a) => (o = [0, 0, 0]) => ({ a, o });
const D = R("D"), P = R("P"), G = R("G"), I = R("I");
function res(spec, t) { if (Array.isArray(spec)) return spec; const p = headOf(spec.a, t), o = spec.o; return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; }
const C = 1;
const PHN = [PHONE[0] + 0.315 * 0.3, PHONE[1] + 0.19 * 0.3, PHONE[2] + 0.93 * 0.3]; // in front of the dash phone's screen
const DCU = [-0.92, 1.42, -0.62]; // the driver from the empty front passenger seat
const NEWS_POV = [[5.74, 1.38, 0.74], [6.15, 1.12, 0.0]];
export const KNOB_R = [1.015, 0.985, 1.05];
export const INSERTS = [[W.namun0, W.ia0, "news"], [W.di23, W.sopir24, "letter"]];
export const MIRROR_SHOT = [W.di25, W.dan26];
const KEYS = [
  // "Sopir itu sebenarnya ingin pergi sejauh mungkin." — at the warung, he stares at the dark road
  [0.0, [5.0, 1.46, -1.25], D([0, -0.1, 0]), 44, 0],
  [3.21, [5.05, 1.45, -1.12], D([0, -0.1, 0]), 39, 0],
  // "Namun ketika melihat alamat rumah Arman di berita," — POV: the keeper's phone, the address
  [3.24, NEWS_POV[0], NEWS_POV[1], 40, 0, C],
  [6.17, NEWS_POV[0], [6.15, 1.11, 0.0], 40, 0],
  // "ia teringat bahwa lokasinya hanya beberapa menit"
  [6.2, [4.6, 1.44, -0.9], D([0, -0.1, 0]), 44, 0, C],
  [8.6, [4.75, 1.43, -0.75], D([0, -0.1, 0]), 38, 0],
  // "dari warung tersebut." — the keeper points up the road
  [8.63, [2.2, 1.45, 0.3], [6.0, 1.15, 0.2], 58, 0, C],
  [10.3, [2.4, 1.44, 0.3], [6.0, 1.15, 0.2], 56, 0],
  // "Akhirnya, dengan tubuh gemetar, ia kembali" — back across the road to the open taxi
  [10.33, [3.9, 1.6, 3.7], D([0, -0.45, 0]), 50, 0, C],
  [13.26, [3.6, 1.55, 3.3], D([0, -0.45, 0]), 46, 0],
  // "masuk ke mobil." — inside: the door shuts behind him
  [13.29, DCU, D([0, -0.08, 0]), 54, 0, C],
  [14.73, [-0.88, 1.42, -0.6], D([0, -0.07, 0]), 50, 0],
  // "Kursi belakang masih kosong."
  [14.76, [-0.02, 1.6, -0.44], [-0.42, 0.78, 1.0], 52, 0, C],
  [16.66, [-0.06, 1.58, -0.3], [-0.42, 0.78, 1.0], 47, 0],
  // "Namun kali ini, terdengar suara sabuk pengaman sedang dikencangkan."
  [16.69, [0.62, 1.18, 0.92], [-0.55, 1.0, 0.98], 60, 0, C],
  [21.09, [0.55, 1.17, 0.9], [-0.55, 1.0, 0.98], 56, 0],
  // "Terima kasih, Pak." — the belt rises and falls on nobody; breath in the cold
  [21.12, [0.32, 1.24, 0.8], [-0.55, 1.16, 0.86], 50, 0, C],
  [22.25, [0.26, 1.24, 0.8], [-0.55, 1.16, 0.86], 45, 0],
  // "Kita lanjutkan perjalanan."
  [22.28, DCU, D([0, -0.08, 0]), 50, 0, C],
  [24.2, [-0.84, 1.41, -0.56], D([0, -0.06, 0]), 42, 0],
  // "Sopir itu tidak berani menoleh." — through the windshield; the car moves off
  [24.23, [0.78, 1.46, -4.0], [0.3, 1.24, -0.1], 34, 0, C],
  [26.24, [0.7, 1.45, -3.7], [0.3, 1.24, -0.1], 30, 0],
  // "Ia hanya mengikuti alamat yang diberikan" — the map on the dash phone
  [26.27, PHN, PHONE, 42, 0, C],
  [27.86, [PHN[0] - 0.02, PHN[1] - 0.01, PHN[2] - 0.06], PHONE, 40, 0],
  // "penjaga warung." — the taxi alone on the night road
  [27.9, [3.4, 1.05, -8.0], [0.3, 0.95, -0.6], 40, 0, C],
  [29.53, [3.2, 1.1, -7.4], [0.3, 0.95, -0.6], 38, 0],
  // "Sesampainya di sebuah rumah tua," — the taxi pulls up; the house beside it
  [29.56, [-2.6, 1.75, -6.6], [5.6, 1.4, 0.4], 54, 0, C],
  [31.72, [-2.4, 1.72, -6.3], [5.8, 1.4, 0.4], 51, 0],
  // "seorang perempuan langsung keluar."
  [31.75, [4.9, 1.5, 0.05], I([0, -0.3, 0]), 46, 0, C],
  [33.64, [4.8, 1.49, 0.0], I([0, -0.3, 0]), 44, 0],
  // "Matanya sembap, seperti seseorang yang sudah lama menangis."
  [33.67, [3.3, 1.45, -1.0], I([0, -0.3, 0]), 50, 0, C],
  [37.55, [3.45, 1.44, -0.85], I([0, -0.3, 0]), 42, 0],
  // "Sopir itu turun dan berkata,"
  [37.58, [4.7, 1.55, 2.7], D([0, -0.35, 0]), 52, 0, C],
  [39.67, [4.5, 1.52, 2.4], D([0, -0.3, 0]), 48, 0],
  // "Bu, saya mengantar Pak Arman."
  [39.7, [4.4, 1.45, -1.3], D([0, -0.12, 0]), 48, 0, C],
  [42.05, [4.32, 1.44, -1.2], D([0, -0.12, 0]), 44, 0],
  // "Perempuan itu langsung menangis." / "Arman?"
  [42.08, [3.0, 1.45, -1.1], I([0, -0.3, 0]), 46, 0, C],
  [45.41, [3.1, 1.44, -0.98], I([0, -0.3, 0]), 41, 0],
  // "Ia melihat ke arah mobil, lalu menutup mulutnya." — from the car: she looks right at it
  [45.44, [2.2, 1.35, 1.4], I([0, -0.3, 0]), 46, 0, C],
  [48.78, [2.35, 1.35, 1.25], I([0, -0.3, 0]), 41, 0],
  // "Ya Allah… akhirnya kamu pulang juga."
  [48.81, [2.4, 1.36, 1.15], I([0, -0.28, 0]), 42, 0, C],
  [52.0, [2.7, 1.35, 0.95], I([0, -0.28, 0]), 36, 0],
  // "Sopir itu bingung." / "Ibu bisa melihat suami Ibu?"
  [52.03, [4.4, 1.45, -1.3], D([0, -0.12, 0]), 46, 0, C],
  [55.39, [4.3, 1.44, -1.18], D([0, -0.12, 0]), 40, 0],
  // "Perempuan itu mengangguk sambil menatap"
  [55.42, [3.0, 1.45, -1.1], I([0, -0.3, 0]), 44, 0, C],
  [57.26, [3.06, 1.44, -1.02], I([0, -0.3, 0]), 41, 0],
  // "kursi belakang." — through the rear window: the belt still fastened around nobody
  [57.29, [1.95, 1.42, 1.05], [-0.5, 0.98, 0.95], 50, 0, C],
  [58.63, [1.9, 1.41, 1.02], [-0.5, 0.98, 0.95], 46, 0],
  // "Setiap malam, sejak dia meninggal, saya selalu mendengar suara mobil berhenti di depan rumah." — from her porch
  [58.66, [8.9, 2.0, -3.2], [3.6, 1.0, -0.1], 50, 0, C],
  [63.43, [8.6, 1.95, -3.0], [3.6, 1.0, -0.1], 46, 0],
  // "Tapi ketika saya keluar, tidak pernah ada siapa-siapa."
  [63.46, [3.0, 1.45, -1.1], I([0, -0.3, 0]), 46, 0, C],
  [68.02, [3.2, 1.44, -0.9], I([0, -0.3, 0]), 38, 0],
  // "Tiba-tiba pintu belakang terbuka sendiri."
  [68.05, [3.8, 1.3, 3.6], [1.2, 1.0, 0.9], 46, 0, C],
  [70.79, [3.7, 1.28, 3.4], [1.3, 1.0, 0.9], 43, 0],
  // "Udara dingin menyapu halaman." — low, leaves running across the yard
  [70.82, [5.9, 0.9, -3.2], [2.8, 0.85, 0.6], 54, 0, C],
  [72.93, [5.85, 0.95, -3.0], [2.8, 0.85, 0.6], 51, 0],
  // "Lalu terdengar suara seorang pria." — a mist steps out of the car, toward her
  [72.96, [5.8, 1.5, -1.6], [3.3, 1.1, 0.45], 54, 0, C],
  [75.18, [5.75, 1.48, -1.5], [3.4, 1.1, 0.45], 51, 0],
  // "Maaf, Bu. Saya terlambat."
  [75.21, [6.0, 1.45, -0.6], [4.3, 1.15, 0.35], 50, 0, C],
  [77.29, [5.9, 1.44, -0.55], [4.3, 1.15, 0.35], 46, 0],
  // "Perempuan itu menangis semakin keras."
  [77.32, [5.7, 1.45, -0.9], I([0, -0.24, 0]), 47, 0, C],
  [79.71, [5.6, 1.44, -0.78], I([0, -0.24, 0]), 43, 0],
  // "Beberapa detik kemudian, semuanya mendadak sunyi." — the door slams; the mist is gone
  [79.74, [3.7, 1.3, 3.5], [1.2, 1.0, 0.95], 46, 0, C],
  [81.09, [3.65, 1.29, 3.4], [1.25, 1.0, 0.95], 44, 0],
  // "semuanya mendadak sunyi." — the two of them by the shut taxi
  [81.12, [6.0, 1.7, -2.6], [3.8, 1.0, 0.1], 54, 0, C],
  [83.21, [5.9, 1.68, -2.45], [3.8, 1.0, 0.1], 51, 0],
  // "Sopir itu mengira semuanya telah berakhir."
  [83.24, [4.4, 1.45, -1.3], D([0, -0.12, 0]), 46, 0, C],
  [85.71, [4.3, 1.44, -1.2], D([0, -0.12, 0]), 42, 0],
  // "Namun saat hendak pulang, perempuan tersebut menghampirinya dan memberikan sebuah amplop."
  [85.74, [3.2, 1.45, -3.4], [3.2, 1.0, -0.3], 50, 0, C],
  [90.95, [3.15, 1.42, -2.9], [3.2, 1.0, -0.3], 44, 0],
  // "Ini untuk Bapak. Suami saya menitipkannya sebelum meninggal."
  [90.98, [2.6, 1.45, -1.55], I([0, -0.3, 0]), 46, 0, C],
  [94.72, [2.7, 1.44, -1.42], I([0, -0.3, 0]), 41, 0],
  // "Sopir itu terkejut." / "Bagaimana mungkin, Bu?"
  [94.75, [3.9, 1.45, -1.5], D([0, -0.12, 0]), 46, 0, C],
  [97.69, [3.8, 1.44, -1.38], D([0, -0.12, 0]), 41, 0],
  // "Perempuan itu menjawab pelan. Di dalamnya ada pesan untuk siapa pun yang berhasil mengantarkan dia pulang."
  [97.72, [2.6, 1.45, -1.55], I([0, -0.3, 0]), 46, 0, C],
  [104.42, [2.8, 1.43, -1.35], I([0, -0.27, 0]), 42, 0],
  // "Dengan tangan gemetar, sopir itu membuka amplop tersebut." — back in the taxi
  [104.45, DCU, D([0, -0.14, 0]), 54, 0, C],
  [108.02, [-0.86, 1.4, -0.58], D([0, -0.16, 0]), 47, 0],
  // "Di dalamnya hanya ada selembar kertas bertuliskan: ..." — POV: the letter
  [108.05, [0.5, 1.3, -0.62], [0.5, 1.12, -1.2], 40, 0, C],
  [116.35, [0.5, 1.3, -0.62], [0.5, 1.12, -1.2], 40, 0],
  // "Sopir itu perlahan mengangkat kepala."
  [116.38, [-0.86, 1.4, -0.6], D([0, -0.08, 0]), 46, 0, C],
  [118.76, [-0.78, 1.39, -0.52], D([0, -0.06, 0]), 38, 0],
  // "Di kaca spion, Arman sudah duduk di kursi belakang." — in the mirror (flipped)
  [118.79, [MIRROR[0] + 0.12, MIRROR[1], MIRROR[2] + 0.11], P([0, -0.06, 0]), 56, 0, C], // a touch right: over the gap between the front headrests
  [122.19, [MIRROR[0] + 0.12, MIRROR[1] - 0.01, MIRROR[2] + 0.11], P([0, -0.04, 0]), 46, 0],
  // "Dan kali ini,"
  [122.22, DCU, D([0, -0.06, 0]), 46, 0, C],
  [123.21, [-0.84, 1.41, -0.56], D([0, -0.06, 0]), 40, 0],
  // "pintu mobil terkunci dari dalam." — the lock knob drops
  [123.24, [0.38, 1.3, 0.72], KNOB_R, 40, 0, C],
  [124.37, [0.45, 1.27, 0.78], KNOB_R, 36, 0],
  // the end: through the windshield, the two of them
  [124.4, [1.7, 1.5, -4.1], [0.0, 1.32, 0.3], 34, 0, C],
  [126.2, [1.55, 1.48, -3.8], [0.0, 1.32, 0.3], 31, 0],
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
  const ins = INSERTS.find(([a, b]) => t >= a && t < b);
  return { pos, look, fov: Math.max(14, fov), roll, insert: ins ? ins[2] : null, mirror: t >= MIRROR_SHOT[0] && t < MIRROR_SHOT[1] };
}
export function cutBetween(t0, t1) { return KEYS.some((k) => k[5] === C && k[0] > t0 && k[0] <= t1); }
