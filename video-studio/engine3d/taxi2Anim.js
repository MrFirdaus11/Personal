// TAXI Part 2 "Penumpang yang Tak Terlihat" — keyed to taxivo2/words.json. Same cast, same night, same spot:
// the taxi stands where Part 1 ended (beside Warung Pak Man), dome light on, engine idling. The world never scrolls.
// 0-16.9   the voice from the empty back seat; he turns: nobody.            16.9-30.2  the message; he calls the number; a phone rings in the back.
// 30.2-49.4 the old phone on the seat: a photo of the passenger, alive. "Jangan ganggu barang saya."
// 49.4-53   he grabs his phone, flings the door open, runs to the warung.   53-87.4  the keeper: the news photo, Arman, the river.
// 87.4-     the horn — twice; a silhouette in the back seat; a new message.
import { sm, lerp, clamp } from "./rig/motion.js";
import { sopir, penumpang, penjaga } from "./rig/defs5.js";
import { DRIVER_HIP, PASS_HIP, WARUNG_X } from "./taxiWorld.js";
import { bodyOf } from "./taxiAnim.js";
export const FPS = 30, T_END = 101.7, NF = Math.round(T_END * FPS);
const ease = sm;
export const W = {
  pak0: 0.0, jangan0: 1.55, rumah0: 5.84, dekat: 6.41,
  sopir1: 7.68, membeku: 8.48, suara: 9.73, kursi1: 11.51, padahal: 12.84, menoleh1: 13.84, tidak: 14.66, sana: 15.74,
  dengan: 16.9, gemetar: 17.45, menatap: 18.97, ponselnya: 19.35, pesan: 20.52, terbuka: 22.42,
  ia3: 23.72, menelepon: 24.27, namun: 25.93, ponsel3: 27.2, belakang3: 27.99, tiba3: 28.5, berdering: 28.93,
  sopir4: 30.22, perlahan: 30.75, menoleh4: 31.22,
  sebuah: 32.26, tua: 32.99, tergeletak: 33.35, layarnya: 35.38, menyala: 35.77, menampilkan: 36.72, foto: 37.26, pria: 38.08, putih: 38.99,
  wajahnya: 39.93, persis: 41.12, penumpang: 41.84, antar: 43.09,
  tiba6: 44.2, suara6: 45.3, belakang6: 45.94, pak6: 47.09, ganggu: 47.94, barang: 48.24, saya6: 48.44,
  sopir7: 49.44, membuka: 50.44, pintu: 50.74, berlari: 51.3, warung: 52.08,
  ia8: 53.03, menceritakan: 53.18, penjaga8: 54.58,
  penjaga9: 55.8, menunjukkan: 56.74, foto9: 57.61, berita: 57.96, ponselnya9: 58.72,
  ini: 60.04, sama: 60.57, namanya: 61.65, arman: 62.13, meninggal: 63.15, mobil: 64.0, jatuh: 65.03, sungai: 65.54,
  katanya: 66.55, malam: 67.55, perjalanan: 68.71, pulang: 69.22, istrinya: 69.98,
  sopir11: 71.19, ketakutan: 72.32, kalau: 73.58, kenapa: 74.42, meminta: 74.97, mengantarnya: 75.5, pulang12: 75.96,
  penjaga13: 77.01, terdiam: 77.68, detik: 78.5, lalu: 79.33, pelan: 80.22, karena: 81.32, meninggal14: 81.9, belum14: 82.98, orang: 84.12, berhasil: 84.62, rumah14: 86.24,
  belum15: 87.38, menjawab: 88.4, terdengar: 89.26, klakson: 89.94, mobilnya: 90.84,
  sekali: 91.78, dua: 92.87, kali: 93.12, lalu16: 93.98, ponselnya16: 94.35, menerima: 95.25, pesan16: 95.6,
  pak17: 96.59, istri: 97.2, menunggu: 97.84, tolong: 98.71, lama: 100.14, end: 100.68,
};
export const BLACK = 101.15;
export const HONKS = [[91.3, 91.7], [92.44, 92.82]]; // horn: just before "Sekali." and "Dua kali."
export const MEMORY = [W.penumpang, W.tiba6]; // a flash of him in the back seat, as he was
export const BODY = { sopir: bodyOf(sopir), pen: bodyOf(penumpang), jag: bodyOf(penjaga) };
const UPV = [0, 1, 0];

// ---------------------------------------------------------------- places (car-fixed = world: nothing moves now)
// The warung sits where Part 1 stopped: centre (WARUNG_X, z -0.9). Counter top x 6.25..6.95, z -2.25..0.45; bench x 5.3..5.7, z -1.9..0.1;
// front post (6.05, z 0.45); slab top y 0.12 from x 5.9. The keeper has come out in front of his counter (back to it, beside the bench); the driver faces him from the road side.
export const WARUNG_Z = -0.9;
export const DRV_OUT = [1.62, 0, -0.42], DRV_STAND = [5.72, 0, 0.82], JAG_STAND = [6.2, 0.12, -0.45];
export const DOOR_OPEN = [50.0, 50.62]; // the door swings open (seen from the inside shot)

const seated = (hip, B, extra = {}) => ({ anchor: [hip[0], hip[1] - B.hip, hip[2]], up: UPV, seated: hip[1] - 0.02, ...extra });
export const OUT_T = W.pintu; // he is outside from the exterior cut on
export const RUN_END = 52.75;
export function sopirK(t) {
  if (t < OUT_T) return { ...seated(DRIVER_HIP, BODY.sopir), mode: "drive" };
  if (t < OUT_T + 0.3) return { anchor: DRV_OUT, up: UPV, mode: "stand" }; // one beat beside the open door
  if (t < RUN_END) { const u = ease((t - OUT_T - 0.3) / (RUN_END - OUT_T - 0.3)); return { anchor: [lerp(DRV_OUT[0], DRV_STAND[0], u), 0, lerp(DRV_OUT[2], DRV_STAND[2], u)], up: UPV, mode: "run" }; }
  return { anchor: DRV_STAND, up: UPV, mode: "stand" };
}
// the passenger: unseen. Only the memory flash, and a silhouette in the back seat at the second honk / the end.
export const SIL = [HONKS[1][0] - 0.05, W.lalu16 + 0.02], SIL2 = [99.25, T_END];
export function penK(t) {
  if (t >= MEMORY[0] && t < MEMORY[1] - 0.05) return { ...seated(PASS_HIP, BODY.pen), mode: "memory" };
  if ((t >= SIL[0] && t < SIL[1]) || t >= SIL2[0]) return { ...seated(PASS_HIP, BODY.pen), mode: "silhouette" };
  return null;
}
export function jagK(t) { return t < OUT_T ? null : { anchor: JAG_STAND, up: UPV, mode: "stand" }; }

// ---------------------------------------------------------------- props / world state
export const fade = (t) => { let k = clamp(t / 0.4); if (t > BLACK) k = 0; else if (t > BLACK - 0.5) k = Math.min(k, (BLACK - t) / 0.5); return clamp(k); };
// the driver's phone: on the dash mount until he grabs it (49.9), then in his right hand
export const GRAB_T = 49.9;
// his screen: the old chat (0-23.7) -> calling (23.7-44.2) -> call ended / chat -> new message (93.98+)
export function drvScreen(t) {
  if (t < W.ia3) return { st: "chat" };
  if (t < W.menelepon) return { st: "chat", tap: clamp((t - (W.menelepon - 0.35)) / 0.35) };
  if (t < W.tiba6) return { st: "call", u: t - W.menelepon };
  if (t < W.tiba6 + 2.5) return { st: "ended" };
  if (t < W.lalu16 + 0.15) return { st: "dim" };
  if (t < W.pak17 + 0.35) return { st: "chat2", typing: true };
  return { st: "chat2", typing: false, u: t - W.pak17 - 0.35 };
}
// the old phone on the back seat: rings from "tiba-tiba" (28.5) until the voice (44.2), then dies; it slides on "jangan ganggu"
export const RING = [W.tiba3, W.tiba6];
export const oldPhoneOn = (t) => t >= RING[0] && t < RING[1];
export const oldSlide = (t) => ease((t - (W.ganggu - 0.2)) / 1.3);
// the keeper's phone: out of his pocket on "menunjukkan", away after the story
export const KPHONE = [W.menunjukkan - 0.3, W.sopir11];
export function newsScroll(t) { return ease((t - (W.meninggal - 0.2)) / 0.9); }
export const honkAt = (t) => HONKS.some(([a, b]) => t >= a && t < b) ? 1 : 0;
