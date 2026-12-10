// TAXI choreography, keyed to taxivo/words.json.
// Present (0-13.4): a voice on the taxi radio warns him; he brakes, turns; the passenger just stares at the window.
// "Semuanya bermula…" (13.4-25.5): the man in the wet white shirt flags the taxi under a streetlight at 23:00, asks for the village.
// The ride (25.5-44.8): silent passenger; mirror; smell of wet earth (mud on the seat); the cold (frost, breath).
// The warung (44.8-): the old keeper runs to the car, the taxi stops; he says the man was buried yesterday (drowned).
// The driver turns: the seat is empty, wet. Relief; the phone rings; a message from an unknown number. The passenger is back.
import { sm, lerp, clamp } from "./rig/motion.js";
import { sopir, penumpang, penjaga } from "./rig/defs5.js";
import { DRIVER_HIP, PASS_HIP, ROAD, WARUNG_X } from "./taxiWorld.js";
export const FPS = 30, T_END = 84.8, NF = Math.round(T_END * FPS);
const ease = sm;
export const W = {
  pak0: 0.0, jangan: 0.75, wajah: 1.23, belakang0: 1.91, dia0: 2.99, meninggal0: 3.33, lalu0: 4.12,
  sopir1: 5.37, menginjak: 6.71, rem: 7.17, ia1: 7.95, menoleh1: 8.09, tetapi: 9.62, penumpangnya: 9.94, menatap: 11.7, jendela: 12.03,
  semuanya: 13.42, seorang: 14.83, pria: 15.22, menghentikannya: 15.58, pinggir: 16.42, pukul: 17.49, sebelas: 17.75, malam: 18.1,
  pria2: 19.23, kemeja: 20.13, putih: 20.49, lusuh: 20.82, meminta: 21.63, diantar: 21.97, desa: 22.88, jauh: 23.91, kota: 24.38,
  sepanjang: 25.54, penumpang2: 26.73, bicara: 27.74, bahkan: 28.84, ditanya: 29.49, alamat: 29.91, ia2: 31.01, menjawab: 31.4,
  antarkan: 32.51, rumah: 33.2, istri: 33.89, menunggu: 34.95,
  namun: 36.33, sopir3: 37.57, mencium: 38.37, bau: 38.9, tanah: 39.06, basah: 39.42, kursi3: 40.1, ia3: 41.51, udara: 42.23, mobil: 42.95, dingin: 43.69,
  saat: 44.83, warung: 45.8, penjaga: 46.74, tiba: 47.27, berlari: 47.71, menghampiri: 48.23, mobilnya: 48.65,
  pak2: 49.73, jangan2: 50.37, siapa: 51.9, belakang2: 52.84,
  sopir4: 53.96, mengerutkan: 54.46, dahi: 54.96, kenapa: 55.84, pak3: 56.21,
  penjaga2: 57.05, gemetar: 57.6, menunjuk: 58.43, kursi4: 58.87,
  saya: 60.09, kenal: 60.31, dia: 61.68, warga: 61.84, kemarin: 63.22, keluarganya: 63.64, menguburkan: 64.62, ditemukan: 65.69, meninggal: 66.08, sungai: 66.62,
  sopir5: 67.87, menoleh5: 68.89, kursi5: 70.26, kosong: 70.94,
  namun6: 72.13, bernapas: 73.1, lega: 73.52, ponselnya: 73.93, berdering: 74.64, sebuah: 75.67, pesan: 76.0, nomor: 76.89, dikenal: 77.31,
  isinya: 78.29, kalimat: 79.42, pak7: 80.52, kenapa7: 81.01, berhenti: 81.31, saya7: 82.25, masih: 82.44, duduk: 82.67, belakang7: 83.0, end: 83.8,
};
export const BLACK = 83.95, FLASHBACK = [W.semuanya, W.sepanjang];
const K = 0.0023;
// body heights (m) above the sprite anchor, from the rig layout
export const bodyOf = (P) => { const hip = (0.06 * P.headW + P.leg) * K + 0.035; return { hip, head: hip + (P.torsoH - (P.overlap ?? 0.15) * P.headH + P.headH / 2) * K }; };
export const BODY = { sopir: bodyOf(sopir), pen: bodyOf(penumpang), jag: bodyOf(penjaga) };
const UPV = [0, 1, 0];
const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// ---------------------------------------------------------------- car speed (m/s) and distance
const STOP1 = 7.55, STOP2 = 16.3, GO2 = 24.15, STOP3 = 49.45;
export function speed(t) {
  if (t < W.menginjak) return 10;
  if (t < STOP1) return 10 * (1 - ease((t - W.menginjak) / (STOP1 - W.menginjak)));
  if (t < W.semuanya) return 0;
  if (t < STOP2) return 7.5 * (1 - ease((t - W.semuanya) / (STOP2 - W.semuanya)));
  if (t < GO2) return 0;
  if (t < 26.5) return 10 * ease((t - GO2) / (26.5 - GO2));
  if (t < 46.4) return 10;
  if (t < STOP3) return 10 * (1 - ease((t - 46.4) / (STOP3 - 46.4)));
  return 0;
}
const DT = 1 / 120, DTAB = [0]; for (let i = 1; i <= Math.ceil((T_END + 1) / DT); i++) DTAB.push(DTAB[i - 1] + speed((i - 0.5) * DT) * DT);
export const dist = (t) => { const x = Math.max(0, t) / DT, i = Math.floor(x), u = x - i; return lerp(DTAB[Math.min(i, DTAB.length - 1)], DTAB[Math.min(i + 1, DTAB.length - 1)], u); };
export const brakeAt = (t) => (t >= W.menginjak && t < W.semuanya) ? 1 : (t >= 15.0 && t < GO2) ? 0.7 : (t >= 46.4) ? 1 : 0;
// unique props (road coordinates): the man at the curb stands beside the front-left door when the taxi stops
export const MAN_S = dist(STOP2) + 0.75, PICK_S = MAN_S;
export const GUARD_S = dist(STOP3) + 0.3, WARUNG_S = GUARD_S + 0.6;
const toWorld = (x, s, t) => [x, 0, dist(t) - s];

// ---------------------------------------------------------------- actors
const seated = (hip, B, extra = {}) => ({ anchor: [hip[0], hip[1] - B.hip, hip[2]], up: UPV, seated: hip[1] - 0.02, ...extra });
export const ONBOARD_END = 69.6, BACK_AGAIN = 81.9;
export function sopirK(t) { return { ...seated(DRIVER_HIP, BODY.sopir), mode: "drive" }; }
export function penK(t) {
  if (t >= W.semuanya && t < GO2) { // flashback: at the curb (road coordinates, so he slides past while the taxi rolls up)
    if (t < W.pria2 - 0.05) return { anchor: toWorld(ROAD.x0 - 0.75, MAN_S, t), up: UPV, mode: "curb" };
    return { anchor: toWorld(-1.62, MAN_S - 0.25, t), up: UPV, mode: "window" }; // bent to the front-left window
  }
  if (t >= ONBOARD_END && t < BACK_AGAIN) return null;
  return { ...seated(PASS_HIP, BODY.pen), mode: "ride", op: t >= BACK_AGAIN ? clamp((t - BACK_AGAIN) / 0.9) : 1 };
}
// the old keeper: sits on his bench, runs out to the driver's window
const G_BENCH = [WARUNG_X - 2.55, 0], G_WIN = [1.62, 0];
export function jagK(t) {
  if (t < W.saat) return null;
  const s0 = WARUNG_S + 0.2;
  if (t < W.berlari) return { anchor: toWorld(G_BENCH[0], s0, t), up: UPV, mode: t < W.tiba ? "sit" : "stand" };
  if (t < 49.5) { const u = ease((t - W.berlari) / (49.5 - W.berlari)); const x = lerp(G_BENCH[0], G_WIN[0], u), s = lerp(s0, GUARD_S, u); return { anchor: toWorld(x, s, t), up: UPV, mode: "run" }; }
  return { anchor: toWorld(G_WIN[0], GUARD_S, t), up: UPV, mode: "window" };
}

// ---------------------------------------------------------------- world state
export const coldAt = (t) => t < W.ia3 ? (t < W.semuanya ? 0.45 : 0) : t < W.ia3 + 2.4 ? ease((t - W.ia3) / 2.4) : t < ONBOARD_END ? 0.75 : t < BACK_AGAIN ? 0.75 - 0.5 * ease((t - ONBOARD_END) / 2) : 0.25 + 0.75 * ease((t - BACK_AGAIN) / 1.2);
export const mudAt = (t) => t < W.semuanya ? 0.85 : t < GO2 ? 0 : t < W.tanah ? 0.2 + 0.3 * clamp((t - GO2) / 14) : t < W.tanah + 1.2 ? 0.5 + 0.45 * ease((t - W.tanah) / 1.2) : 0.95;
export const fade = (t) => { let k = clamp(t / 0.25); if (t > W.semuanya - 0.18 && t < W.semuanya + 0.25) k = Math.min(k, Math.abs(t - W.semuanya - 0.035) / 0.2); if (t > BLACK) k = 0; return clamp(k); };
// meter clock (hh:mm) shown on the dash
export const clockAt = (t) => t < W.semuanya ? "00:12" : t < GO2 ? (t < 20 ? "22:59" : "23:00") : t < W.saat ? "23:" + String(Math.min(59, 20 + Math.floor((t - 25) * 1.6))).padStart(2, "0") : "00:12";
export const fareAt = (t) => t >= W.semuanya && t < GO2 ? 0 : t < W.semuanya ? 186 : Math.round(12 + (t - 25) * 3.1) + (t > W.saat ? 30 : 0);
export const phoneState = (t) => t < W.ponselnya ? "off" : t < W.sebuah ? "ring" : "msg";
