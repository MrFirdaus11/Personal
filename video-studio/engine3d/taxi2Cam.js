// TAXI Part 2 camera: Catmull-Rom between keys with hard cuts (key[5] === 1). The world never moves now, so every spec is a
// world point, or D/P/G(o) = a head + offset. INSERTS: POV close-ups of a hand-held phone (the holder is the camera: hidden).
import { sopirK, penK, jagK, BODY, W } from "./taxi2Anim.js";
import { PHONE, MIRROR } from "./taxiWorld.js";
export function headOf(n, t) {
  const k = n === "D" ? sopirK(t) : n === "P" ? penK(t) : jagK(t); if (!k) return n === "P" ? [-0.5, 1.42, 0.92] : n === "G" ? [6.2, 1.42, -0.45] : [0, 1, 0];
  const L = n === "D" ? BODY.sopir.head : n === "P" ? BODY.pen.head : BODY.jag.head;
  return [k.anchor[0], k.anchor[1] + L, k.anchor[2]];
}
const R = (a) => (o = [0, 0, 0]) => ({ a, o });
const D = R("D"), P = R("P"), G = R("G");
function res(spec, t) { if (Array.isArray(spec)) return spec; const p = headOf(spec.a, t), o = spec.o; return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; }
const C = 1;
export const OLD = [-0.38, 0.537, 0.86], OLD_YAW = 0.2; // the old phone, lying face up on the back seat (top toward the seat back)
const oTop = [Math.sin(OLD_YAW), 0, Math.cos(OLD_YAW)];
const PHN = [PHONE[0] + 0.315 * 0.3, PHONE[1] + 0.19 * 0.3, PHONE[2] + 0.93 * 0.3]; // in front of the dash phone's screen
const DCU = [-0.92, 1.42, -0.62]; // the driver from the empty front passenger seat
const REAR = [-0.7, 1.62, 1.08]; // from the back seat, between the headrests, onto the driver
const SEAT = [-0.42, 0.78, 1.0];
export const INSERTS = [[W.foto9, W.ini, "news"], [W.meninggal, W.katanya, "news"], [W.pak17, 99.25, "msg"]];
const KEYS = [
  // "Pak, jangan tinggalkan saya." — the empty back seat
  [0.0, [-0.02, 1.6, -0.44], SEAT, 54, 0],
  [5.8, [-0.07, 1.57, -0.26], SEAT, 47, 0],
  // "Rumah saya sudah dekat." / "Sopir taksi itu membeku."
  [5.84, DCU, D([0, -0.08, 0]), 54, 0, C],
  [9.7, [-0.82, 1.42, -0.56], D([0, -0.06, 0]), 46, 0],
  // "Suara tersebut terdengar jelas dari kursi belakang," — through the windshield: him, and the empty seat behind
  [9.73, [0.78, 1.46, -4.0], [0.2, 1.22, 0.1], 34, 0, C],
  [12.8, [0.66, 1.44, -3.6], [0.18, 1.22, 0.15], 30, 0],
  // "padahal saat ia menoleh,"
  [12.84, REAR, D([0, -0.12, 0]), 58, 0, C],
  [14.62, [-0.54, 1.63, 1.0], D([-0.05, -0.1, 0]), 54, 0],
  // "tidak ada siapa pun di sana." — his eyes on the seat
  [14.66, [0.12, 1.5, -0.16], [-0.45, 0.72, 1.0], 52, 0, C],
  [16.86, [0.08, 1.47, -0.06], [-0.45, 0.7, 1.0], 47, 0],
  // "Dengan tangan gemetar, ia kembali menatap"
  [16.9, DCU, D([0, -0.1, 0]), 56, 0, C],
  [19.32, [-0.86, 1.4, -0.62], D([0, -0.1, 0]), 52, 0],
  // "ponselnya."
  [19.35, [-0.3, 1.32, -0.68], PHONE, 46, 0, C],
  [20.49, [-0.24, 1.29, -0.76], PHONE, 43, 0],
  // "Pesan dari nomor tak dikenal itu masih terbuka." / "Ia mencoba menelepon nomor tersebut."
  [20.52, PHN, PHONE, 42, 0, C],
  [25.9, [PHN[0] - 0.02, PHN[1] - 0.01, PHN[2] - 0.08], PHONE, 40, 0],
  // "Namun anehnya, ponsel di kursi belakang tiba-tiba"
  [25.93, DCU, D([0, -0.08, 0]), 50, 0, C],
  [28.9, [-0.8, 1.41, -0.56], D([0, -0.06, 0]), 44, 0],
  // "berdering." — light from the back seat
  [28.93, [-0.06, 1.48, -0.12], [-0.4, 0.56, 0.88], 50, 0, C],
  [30.19, [-0.08, 1.45, -0.04], [-0.4, 0.56, 0.88], 46, 0],
  // "Sopir itu perlahan menoleh."
  [30.22, REAR, D([0, -0.12, 0]), 56, 0, C],
  [32.23, [-0.54, 1.63, 0.98], D([-0.05, -0.1, 0]), 50, 0],
  // "Sebuah ponsel tua tergeletak di jok belakang."
  [32.26, [-0.06, 1.12, 0.34], OLD, 50, 0, C],
  [35.35, [-0.13, 1.0, 0.44], OLD, 44, 0],
  // "Layarnya menyala, menampilkan foto seorang pria berkemeja putih." — top-down on the screen
  [35.38, [OLD[0] - oTop[0] * 0.07, OLD[1] + 0.27, OLD[2] - oTop[2] * 0.07], OLD, 46, 0, C],
  [39.9, [OLD[0] - oTop[0] * 0.05, OLD[1] + 0.2, OLD[2] - oTop[2] * 0.05], OLD, 44, 0],
  // "Wajahnya sama persis dengan"
  [39.93, REAR, D([0, -0.1, 0]), 50, 0, C],
  [41.8, [-0.56, 1.63, 1.04], D([-0.05, -0.08, 0]), 44, 0],
  // "penumpang yang tadi ia antar." — memory flash: him, in that seat
  [41.84, [0.02, 1.55, -0.62], P([0, -0.12, 0]), 54, 0, C],
  [44.17, [-0.02, 1.53, -0.42], P([0, -0.08, 0]), 46, 0],
  // "Tiba-tiba terdengar suara dari belakang."
  [44.2, DCU, D([0, -0.08, 0]), 52, 0, C],
  [47.06, [-0.78, 1.41, -0.54], D([0, -0.06, 0]), 42, 0],
  // "Pak, jangan ganggu barang saya." — the phone moves by itself
  [47.09, [-0.08, 1.14, 0.36], OLD, 46, 0, C],
  [49.41, [-0.12, 1.08, 0.42], OLD, 42, 0],
  // "Sopir itu langsung membuka pintu" — he snatches his phone, the door flies open behind him
  [49.44, [-0.96, 1.4, -0.82], D([0.2, -0.16, -0.1]), 60, 0, C],
  [50.71, [-0.94, 1.4, -0.8], D([0.24, -0.16, -0.12]), 58, 0],
  // "dan berlari menuju warung." — outside, following him
  [50.74, [2.4, 1.45, 4.3], D([0, -0.3, 0]), 52, 0, C],
  [53.0, [3.7, 1.45, 3.6], D([0.3, -0.3, 0]), 50, 0],
  // "Ia menceritakan semuanya kepada penjaga warung." — from the road: the two of them, the warung behind
  [53.03, [2.6, 1.42, 0.2], [6.0, 1.12, 0.18], 54, 0, C],
  [55.77, [2.85, 1.4, 0.2], [6.0, 1.12, 0.18], 52, 0],
  // "Penjaga itu kemudian menunjukkan sebuah"
  [55.8, [2.95, 1.38, 0.18], [6.0, 1.08, 0.16], 55, 0, C],
  [57.58, [3.1, 1.37, 0.18], [6.0, 1.08, 0.16], 53, 0],
  // "foto berita lama di ponselnya." — POV: the keeper's phone
  [57.61, [5.74, 1.38, 0.74], [6.15, 1.12, 0.0], 40, 0, C],
  [60.01, [5.74, 1.38, 0.74], [6.15, 1.11, 0.0], 40, 0],
  // "Ini orang yang sama, Pak. Namanya Arman."
  [60.04, [4.8, 1.48, 0.3], G([0, -0.2, 0]), 50, 0, C],
  [63.12, [4.92, 1.47, 0.22], G([0, -0.2, 0]), 46, 0],
  // "Dia meninggal setelah mobil yang ditumpanginya jatuh ke sungai." — the news scrolls to the river
  [63.15, [5.74, 1.38, 0.74], [6.15, 1.12, 0.0], 40, 0, C],
  [66.52, [5.74, 1.38, 0.74], [6.15, 1.11, 0.0], 40, 0],
  // "Katanya, malam itu dia sedang dalam perjalanan pulang menemui istrinya."
  [66.55, [4.9, 1.5, -0.25], G([0, -0.2, 0]), 48, 0, C],
  [71.16, [5.0, 1.49, -0.28], G([0, -0.2, 0]), 44, 0],
  // "Sopir itu semakin ketakutan."
  [71.19, [5.0, 1.46, -1.25], D([0, -0.1, 0]), 42, 0, C],
  [73.55, [5.05, 1.45, -1.12], D([0, -0.1, 0]), 38, 0],
  // "Kalau begitu, kenapa dia meminta saya mengantarnya pulang?"
  [73.58, [4.6, 1.44, -0.9], D([0, -0.1, 0]), 42, 0, C],
  [76.98, [4.7, 1.43, -0.78], D([0, -0.1, 0]), 38, 0],
  // "Penjaga warung terdiam beberapa detik."
  [77.01, [4.8, 1.48, 0.3], G([0, -0.2, 0]), 46, 0, C],
  [79.3, [4.86, 1.47, 0.26], G([0, -0.2, 0]), 44, 0],
  // "Lalu ia berkata pelan, 'Karena sejak meninggal," — a slow push
  [79.33, [4.7, 1.47, 0.2], G([0, -0.2, 0]), 46, 0, C],
  [82.95, [4.95, 1.45, 0.1], G([0, -0.2, 0]), 42, 0],
  // "belum ada satu pun orang yang berhasil mengantarkan dia sampai rumah.'"
  [82.98, [3.0, 1.15, 2.6], [6.0, 1.15, 0.15], 44, 0, C],
  [87.35, [3.2, 1.15, 2.4], [6.0, 1.15, 0.15], 41, 0],
  // "Belum sempat sopir itu menjawab, terdengar suara klakson dari arah mobilnya."
  [87.38, [5.1, 1.46, -1.3], D([0, -0.1, 0]), 42, 0, C],
  [90.81, [5.12, 1.45, -1.2], D([0, -0.1, 0]), 38, 0],
  // "Sekali." — the taxi from the front: headlights flash
  [90.84, [4.1, 1.55, -6.6], [0.3, 0.85, -1.3], 36, 0, C],
  [92.84, [3.85, 1.53, -6.2], [0.3, 0.85, -1.3], 34, 0],
  // "Dua kali." — closer: someone in the back seat
  [92.87, [2.4, 1.35, 1.62], P([0, -0.12, 0]), 28, 0, C],
  [93.95, [2.25, 1.35, 1.52], P([0, -0.1, 0]), 24, 0],
  // "Lalu ponselnya kembali menerima pesan."
  [93.98, [4.7, 1.44, -1.0], D([0, -0.1, 0]), 40, 0, C],
  [96.56, [4.8, 1.43, -0.92], D([0, -0.1, 0]), 36, 0],
  // "Pak, istri saya sudah menunggu. Tolong ..." — POV: his phone
  [96.59, [5.72, 1.32, 0.86], [6.25, 0.98, 0.5], 40, 0, C],
  [99.22, [5.72, 1.32, 0.86], [6.25, 0.97, 0.5], 40, 0],
  // "... jangan buat dia menunggu lebih lama." — through the windshield: the driver's seat empty, someone in the back
  [99.25, [2.3, 1.5, -4.3], [-0.4, 1.3, 0.9], 30, 0, C],
  [101.7, [2.0, 1.48, -3.9], [-0.4, 1.32, 0.9], 26, 0],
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
  return { pos, look, fov: Math.max(14, fov), roll, insert: ins ? ins[2] : null };
}
export function cutBetween(t0, t1) { return KEYS.some((k) => k[5] === C && k[0] > t0 && k[0] <= t1); }
