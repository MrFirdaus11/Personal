// HORROR part 3 choreography, keyed to horrorvo3/words.json (pocketsphinx + Indonesian G2P).
// Continues from part 2: lights out, the boy under the bed with the pale one's hand over his mouth.
// He bites, crawls out, runs into the hallway to his crying mother; she backs away, shows an old photo;
// the thing from under the bed stands behind the door wearing his face, touches his shoulder -> white ->
// he wakes in bed (lamp on), mother strokes his hair, whispers; something is still under the bed.
import { sm, lerp, clamp } from "./rig/motion.js";
import { BODY } from "./horrorAnim.js";
export { BODY };
export const FPS = 30, T_END = 96.6, NF = Math.round(T_END * FPS);
const ease = sm;
export const W = {
  akhirnya: 0.64, menggigit: 1.71, mulutnya: 3.03, merangkak: 4.21, keluar: 4.68, berlari: 6.18, pintu: 7.01, luar: 8.06, ibunya: 8.94, menangis: 10.07,
  nak: 11.1, cepat: 11.77, namun: 13.18, memeluk: 14.5, perempuan: 15.57, mundur: 16.66, ketakutan: 17.07, jangan: 18.31, kamu: 19.29, bukan: 19.52,
  anak2: 20.77, terdiam: 21.21, ibu: 22.31, ini: 23.2, aku: 23.41, ibunya2: 24.37, menangis2: 24.73, keras: 25.69, lalu: 26.51, menunjukkan: 27.18, foto: 28.11,
  foto2: 29.27, sampingnya: 31.4, itu: 32.51, kamuS: 34.06, meninggal: 34.3, sejak: 36.35, sesuatu: 37.57, datang: 38.53, wajahmu: 39.71,
  anak3: 40.75, menggeleng: 41.19, ia: 42.21, percaya: 42.59, tetapi: 43.63, tiba: 44.36, suara: 45.46, kamar: 46.36, bu: 47.25, kenapa: 47.95, membiarkan: 48.54, fotoitu: 49.7,
  anak4: 50.7, menoleh: 51.11, sosok: 52.07, ranjang: 53.9, kini: 54.5, belakang: 55.33, wajahnya: 56.69, berubah: 57.22, wajah: 58.06, sendiri: 58.82,
  ibunya3: 59.75, berteriak: 60.56, JANGAN: 61.51, menyentuhmu: 62.34, namun2: 63.46, terlambat: 64.45, sosok2: 65.51, tersenyum: 66.02, lalu2: 67.03, menyentuh: 67.41, bahunya: 68.02,
  sekejap: 69.0, terbangun: 70.23, ibunya4: 71.94, duduk: 72.31, mengusap: 73.58, rambutnya: 74.14, sudah: 75.53, ayo: 77.05, anak5: 78.33, tersenyum2: 78.74, lega: 79.25,
  mengira: 80.22, mimpi: 81.61, sampai: 82.55, berbisik: 83.5, besok: 84.78, sembunyikan: 86.02, karena: 87.59, menemukan: 88.69, rumah: 89.18,
  lalu3: 90.16, bawah: 90.82, terdengar: 91.58, kecil: 92.38, ibu5: 93.31, aku2: 94.21, masih: 94.44, sini: 94.86, end: 95.56,
};
export const WAKE = 69.0, FLASH = 68.0, BLACK = 95.7;
export const MIDNIGHT = (t) => (t < WAKE ? -133 : -2400); // the clock keeps running from part 2; after waking it is later in the night
const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const UPV = [0, 1, 0], D90 = Math.PI / 2;
function pivot(hipA, hipB, angA, angB, u, hipH) { const a = lerp(angA, angB, u), up = [-Math.sin(a), Math.cos(a), 0], hip = L3(hipA, hipB, u); return { anchor: [hip[0] - up[0] * hipH, hip[1] - up[1] * hipH, hip[2] - up[2] * hipH], up }; }
function along(path, t) { for (let i = 0; i < path.length - 1; i++) { const [t0, a] = path[i], [t1, b] = path[i + 1]; if (t <= t1) return L3(a, b, clamp((t - t0) / (t1 - t0))); } return path[path.length - 1][1]; }
export const KID_HIP = [-1.43, 0.27, -1.75], PALE_HIP = [-1.68, 0.27, -2.15];
export const KID_HALL = [3.78, 0, -0.95], KID_NEAR = [4.12, 0, -0.62];
export const MOM0 = [4.75, 0, -0.42], MOM1 = [4.66, 0, 0.5];
export const FIG0 = [2.12, 0, -1.07], FIG1 = [3.45, 0, -0.98];
export const BED_HIP = [-1.95, 1.27, -1.8], SIT = [-1.8, 0.5, -1.64];
export const kidHead3 = () => null;

const runPath = [[5.95, [-1.25, 0, -1.02]], [7.45, [2.75, 0, -1.0]], [7.9, [3.5, 0, -0.97]], [8.3, KID_HALL]];
export function kidK(t) {
  const H = BODY.kid.hip;
  if (t >= WAKE) return { ...pivot(BED_HIP, BED_HIP, D90, D90, 0, H), mode: "bed", u: 0 };
  if (t < 4.15) return { ...pivot(KID_HIP, KID_HIP, D90, D90, 0, H), mode: "under", u: 0 };
  if (t < 5.35) { const u = ease((t - 4.15) / 1.2); return { ...pivot(KID_HIP, [-1.43, 0.27, -1.02], D90, D90, u, H), mode: "crawlOut", u }; }
  if (t < 5.95) { const u = ease((t - 5.35) / 0.6); return { ...pivot([-1.43, 0.27, -1.02], [-1.25, H, -1.02], D90, 0, u, H), mode: "rise", u }; }
  if (t < 8.3) return { anchor: along(runPath, t), up: UPV, mode: "run", u: 0 };
  if (t < 13.35) return { anchor: KID_HALL, up: UPV, mode: "hall", u: 0 };
  if (t < 14.75) { const u = ease((t - 13.35) / 1.4); return { anchor: L3(KID_HALL, KID_NEAR, u), up: UPV, mode: "reach", u }; }
  return { anchor: KID_NEAR, up: UPV, mode: "hall", u: 0 };
}
export function momK(t) {
  if (t >= 91.9) return null; // (her legs would show under the bed rail once we are down on the floor)
  if (t >= WAKE) return { anchor: SIT, up: UPV, mode: "sitBed", u: 0 };
  if (t < W.mundur) return { anchor: MOM0, up: UPV, mode: "hall", u: 0 };
  if (t < W.mundur + 1.1) { const u = ease((t - W.mundur) / 1.1); return { anchor: L3(MOM0, MOM1, u), up: UPV, mode: "back", u }; }
  return { anchor: MOM1, up: UPV, mode: "hall", u: 0 };
}
// the pale one: under the bed (bitten), then gone; stands behind the door from the voice on
export function paleK(t) {
  if (t < 8.0) return { ...pivot(PALE_HIP, PALE_HIP, D90, D90, 0, BODY.mom.hip), mode: "under", u: 0 };
  if (t < W.bu - 0.4 || t >= W.berubah + 1.2) return null;
  return { anchor: FIG0, up: UPV, mode: "door", u: 0 };
}
// the thing wearing his face (same spot; takes over from the pale one during the change)
const figPath = [[W.namun2, FIG0], [W.namun2 + 0.8, [2.15, 0, -0.72]], [W.sosok2 - 0.1, FIG1]];
export function sosokK(t) {
  if (t < W.wajahnya || t >= WAKE) return null;
  if (t < W.namun2) return { anchor: FIG0, up: UPV, mode: "door", u: 0 };
  if (t < W.sosok2 - 0.1) return { anchor: along(figPath, t), up: UPV, mode: "walk", u: 0 };
  return { anchor: FIG1, up: UPV, mode: "touch", u: 0 };
}
export const morphK = (t) => clamp((t - W.wajahnya - 0.1) / 1.6); // 0 = pale mother's face, 1 = his face
export function ghostK(t) { if (t < W.lalu3) return null; return { ...pivot(KID_HIP, KID_HIP, D90, D90, 0, BODY.kid.hip), mode: "underG", u: 0 }; }

// -------------------------------------------------------------- world state
export function doorAngle(t) {
  if (t >= WAKE) return 0;
  if (t < W.bu - 0.1) return 1.65;
  return lerp(1.65, 1.2, ease((t - W.bu + 0.1) / 2.6)); // swings half shut by itself while the voice speaks
}
export function hallLevel(t) {
  if (t >= FLASH) return 0;
  const fl = (a, b, lo = 0.12) => (t > a && t < b ? (Math.sin(t * 97) > 0.2 ? lo : 1) : 1);
  return 0.8 * fl(W.bu - 0.1, W.bu + 0.35) * fl(W.wajahnya, W.wajah, 0.25) * fl(W.JANGAN, W.JANGAN + 0.4) * fl(W.bahunya - 0.5, W.bahunya);
}
export const lampOn = (t) => t >= WAKE;
export const bedSag = () => 0;
export const flash = (t) => (t < FLASH ? 0 : t < FLASH + 0.35 ? ease((t - FLASH) / 0.35) : t < WAKE + 0.1 ? 1 : Math.max(0, 1 - (t - WAKE - 0.1) / 0.6));
export const fade = (t) => { let k = clamp(t / 0.3); if (t > BLACK) k = 0; return clamp(k); };
