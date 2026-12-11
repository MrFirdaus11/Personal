// TAXI Part 3 "Giliran Saya" — keyed to taxivo3/words.json. Same cast + Arman's wife (new). Same night.
// 0-13.6    at the warung: the address in the news is minutes away; he walks back and gets in.
// 13.6-29.6 the empty back seat; a seatbelt fastens itself around nobody; "Terima kasih, Pak." He drives, not daring to look.
// 29.6-68   an old house; the wife comes out, eyes swollen; "Bu, saya mengantar Pak Arman." She sees the car: "akhirnya kamu pulang."
// 68-83     the rear door opens by itself; cold wind; a mist walks to her: "Maaf, Bu. Saya terlambat." Silence.
// 83-104    the envelope.  104-     the letter; he looks up: Arman in the mirror; the locks drop.
import { sm, lerp, clamp } from "./rig/motion.js";
import { sopir, penumpang, penjaga, istri } from "./rig/defs5.js";
import { DRIVER_HIP, PASS_HIP } from "./taxiWorld.js";
import { bodyOf, dist as dist1 } from "./taxiAnim.js";
export const FPS = 30, T_END = 126.2, NF = Math.round(T_END * FPS);
const ease = sm;
export const W = {
  sopir0: 0.0, namun0: 3.24, alamat0: 4.22, ia0: 6.2, warung0: 8.86, akhirnya: 10.33, gemetar1: 11.76, kembali: 12.84, masuk: 13.29,
  kursi1: 14.76, kosong: 15.61, namun2: 16.69, terdengar2: 17.78, sabuk: 18.5, dikencangkan: 19.51,
  terima: 21.12, kita: 22.28, sopir3: 24.23, menoleh3: 25.24, ia3: 26.27, alamat3: 27.12, sesampainya: 29.56,
  perempuan4: 31.81, keluar: 32.66, matanya: 33.67, sopir5: 37.58, turun: 38.05, bu: 39.7, arman5: 41.1,
  perempuan6: 42.08, menangis6: 43.12, arman6: 44.43, ia7: 45.44, mobil7: 46.26, menutup: 47.2, ya: 48.81, akhirnya8: 50.03,
  sopir9: 52.03, ibu: 53.54, perempuan10: 55.42, mengangguk: 55.98, kursi10: 57.29, setiap: 58.66, rumah11: 63.46, tapi: 64.42, siapa: 66.61,
  tiba: 68.05, pintu12: 68.65, udara: 70.82, lalu13: 72.96, maaf: 75.21, perempuan14: 77.32, beberapa: 79.74, semuanya15: 81.12, sunyi: 82.15,
  sopir16: 83.24, namun17: 85.74, perempuan17: 87.26, menghampiri: 88.03, memberikan: 89.05, amplop: 89.9, ini18: 90.98, suami: 92.23,
  sopir19: 94.75, bagaimana: 96.19, perempuan20: 97.72, di21: 99.67, dengan22: 104.45, membuka: 106.33, di23: 108.05, terima23: 111.15,
  sekarang: 113.36, sopir24: 116.38, mengangkat: 117.39, di25: 118.79, arman25: 120.05, dan26: 122.22, pintu26: 123.24, terkunci: 123.84, end: 125.15,
};
export const BLACK = 125.95;
export const BODY = { sopir: bodyOf(sopir), pen: bodyOf(penumpang), jag: bodyOf(penjaga), ist: bodyOf(istri) };
const UPV = [0, 1, 0];
const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// ---------------------------------------------------------------- the road: parked at the warung, then a short drive, then the house
export const D0 = dist1(49.45), WARUNG_Z = -0.9, WAR_S = D0 - WARUNG_Z;
export const GO = 24.6, ARRIVE = W.sesampainya, STOPPED = ARRIVE + 1.8;
export const DSTOP = D0 + 3000, HOUSE_S = DSTOP; // the house group sits at z = d - HOUSE_S (0 once stopped)
function vDrive(t) { return t < GO ? 0 : 9 * ease((t - GO) / 1.9); }
function vArr(t) { return t >= STOPPED ? 0 : 6 * (1 - ease((t - ARRIVE) / (STOPPED - ARRIVE))); }
const DT = 1 / 240, TD = [0]; for (let i = 1; i * DT <= ARRIVE - GO + 0.01; i++) TD.push(TD[i - 1] + vDrive(GO + (i - 0.5) * DT) * DT);
const TA = [0]; for (let i = 1; i * DT <= STOPPED - ARRIVE + 0.01; i++) TA.push(TA[i - 1] + vArr(ARRIVE + (i - 0.5) * DT) * DT);
const look = (tab, x) => { const i = Math.min(tab.length - 2, Math.floor(x / DT)), u = x / DT - i; return lerp(tab[i], tab[i + 1], clamp(u, 0, 1)); };
const BRAKE_LEN = TA[TA.length - 1];
export function dist(t) {
  if (t < GO) return D0;
  if (t < ARRIVE) return D0 + look(TD, t - GO);
  if (t < STOPPED) return DSTOP - BRAKE_LEN + look(TA, t - ARRIVE);
  return DSTOP;
}
export const speed = (t) => (t < ARRIVE ? vDrive(t) : vArr(t));
export const brakeAt = (t) => (t >= ARRIVE + 0.2 && t < STOPPED + 0.6 ? 1 : t >= STOPPED + 0.6 && t < W.sopir5 ? 0.35 : 0);
export const atHouse = (t) => t >= ARRIVE;

// ---------------------------------------------------------------- places
// warung (as in Part 2, while d = D0): driver stood at DRV_STAND, keeper in front of his counter.
export const DRV_STAND = [5.72, 0, 0.82], JAG_STAND = [6.2, 0.12, -0.45], DRV_OUT = [1.62, 0, -0.42];
// the house (right side, +x; z relative to the stopped car): bamboo fence x 6.3 with a gate gap z -0.8..1.0; porch floor y 0.35 x 7.9..9.5;
// a step x 7.5..7.9 (top 0.18); front wall x 9.5 with the door at z -0.3..0.7.
export const DOOR_IN = [9.75, 0.35, 0.2], PORCH_EDGE = [8.0, 0.35, 0.2], STEP = [7.7, 0.18, 0.18], YARD = [7.25, 0, 0.15], GATE = [6.3, 0, 0.1];
export const W_STOP = [4.55, 0, 0.05], D_TALK = [3.35, 0, -0.2], D_TURN = [2.75, 0, -0.45], W_NEAR = [3.65, 0, -0.18], W_GATE = [6.0, 0, 0.3];
// doors
export const DRVDOOR = (t) => { // driver front door: open at the start (Part 2), shut when he gets in, open when he gets out, shut again
  if (t < W.masuk + 0.08) return 1.05;
  if (t < W.masuk + 0.48) return 1.05 * (1 - ease((t - W.masuk - 0.08) / 0.4));
  if (t < 37.7) return 0;
  if (t < 38.9) return 1.05 * ease((t - 37.7) / 0.4);
  return 1.05 * (1 - ease((t - 38.9) / 0.35)); // he swings it shut behind him as he walks to her
};
export const REAR_OPEN = [68.6, 69.5], REAR_SHUT = [80.0, 80.32];
export const RDOOR = (t) => t < REAR_OPEN[0] ? 0 : t < REAR_SHUT[0] ? 0.95 * Math.pow(clamp((t - REAR_OPEN[0]) / (REAR_OPEN[1] - REAR_OPEN[0])), 0.7) * (1 + 0.04 * Math.sin((t - REAR_OPEN[1]) * 5) * clamp(t - REAR_OPEN[1]) * Math.exp(-Math.max(0, t - REAR_OPEN[1]) * 0.8)) : 0.95 * (1 - Math.pow(clamp((t - REAR_SHUT[0]) / (REAR_SHUT[1] - REAR_SHUT[0])), 2));
export const LOCK_T = W.terkunci;

// ---------------------------------------------------------------- actors
const seated = (hip, B, extra = {}) => ({ anchor: [hip[0], hip[1] - B.hip, hip[2]], up: UPV, seated: hip[1] - 0.02, ...extra });
function path(pts, t0, t1, t) { // piecewise-linear walk along pts, constant speed
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
  const s = ease(clamp((t - t0) / (t1 - t0))) * 0.15 + clamp((t - t0) / (t1 - t0)) * 0.85; const x = s * L[L.length - 1];
  for (let i = 1; i < pts.length; i++) if (x <= L[i] || i === pts.length - 1) return L3(pts[i - 1], pts[i], clamp((x - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])));
}
export const SEATED_AT = W.masuk, OUT_AT = 38.1, BACK_IN = W.dengan22;
export const WALK1 = [10.6, 12.9], WALK2 = [38.4, 39.6], STEP3 = [86.0, 86.9];
export function sopirK(t) {
  const dz = dist(t) - D0;
  if (t < WALK1[0]) return { anchor: [DRV_STAND[0], 0, DRV_STAND[2] + dz], up: UPV, mode: "stand" };
  if (t < WALK1[1]) return { anchor: path([DRV_STAND, [3.2, 0, 0.3], DRV_OUT], WALK1[0], WALK1[1], t), up: UPV, mode: "walk" };
  if (t < SEATED_AT) return { anchor: DRV_OUT, up: UPV, mode: "stand" };
  if (t < OUT_AT) return { ...seated(DRIVER_HIP, BODY.sopir), mode: "drive" };
  if (t < WALK2[0]) return { anchor: DRV_OUT, up: UPV, mode: "stand" };
  if (t < WALK2[1]) return { anchor: path([DRV_OUT, D_TALK], WALK2[0], WALK2[1], t), up: UPV, mode: "walk" };
  if (t < STEP3[0]) return { anchor: D_TALK, up: UPV, mode: "stand" };
  if (t < STEP3[1]) return { anchor: path([D_TALK, D_TURN], STEP3[0], STEP3[1], t), up: UPV, mode: "walk" };
  if (t < BACK_IN) return { anchor: D_TURN, up: UPV, mode: "stand" };
  return { ...seated(DRIVER_HIP, BODY.sopir), mode: "drive" };
}
export const WIFE_OUT = [31.75, 34.9], WIFE_GO = [86.4, 88.0];
const WPATH = [DOOR_IN, PORCH_EDGE, STEP, YARD, GATE, W_STOP];
export function istriK(t) {
  if (t < WIFE_OUT[0]) return null;
  if (t < WIFE_OUT[1]) return { anchor: path(WPATH, WIFE_OUT[0], WIFE_OUT[1], t), up: UPV, mode: "walk" };
  if (t < WIFE_GO[0]) return { anchor: W_STOP, up: UPV, mode: "stand" };
  if (t < WIFE_GO[1]) return { anchor: path([W_STOP, W_NEAR], WIFE_GO[0], WIFE_GO[1], t), up: UPV, mode: "walk" };
  if (t < BACK_IN) return { anchor: W_NEAR, up: UPV, mode: "stand" };
  return { anchor: W_GATE, up: UPV, mode: "stand" };
}
export function jagK(t) { return t < ARRIVE ? { anchor: [JAG_STAND[0], JAG_STAND[1], JAG_STAND[2] + dist(t) - D0], up: UPV, mode: "stand" } : null; }
export const ARMAN_T = W.di25;
export function penK(t) { return t >= ARMAN_T ? { ...seated(PASS_HIP, BODY.pen), mode: "back" } : null; }

// ---------------------------------------------------------------- props / effects
export const fade = (t) => { let k = clamp(t / 0.4); if (t > BLACK) k = 0; else if (t > BLACK - 0.6) k = Math.min(k, (BLACK - t) / 0.6); return clamp(k); };
// the seatbelt (rear left): pulled across nobody, clicks at BELT_CLICK; a chest that breathes from "Terima kasih"
export const BELT = [17.7, 19.92], BELT_CLICK = 19.92;
export const beltU = (t) => clamp((t - BELT[0]) / (BELT[1] - BELT[0]));
export const breath = (t) => (t >= W.terima ? 0.5 + 0.5 * Math.sin((t - W.terima) * 2.6) : 0);
export const GHOST_PUFF = [W.terima - 0.2, 24.3]; // breath in the cold where a mouth would be
// the keeper's phone: held out with the news (the address) at the start
export const KPHONE = [0, W.akhirnya + 0.6];
// the envelope: wife's hand -> driver's hand -> opened in the car
export const ENV_W = [87.0, 90.62], ENV_D = [90.62, 125.2];
// the mist (Arman, leaving the car): out of the rear door, across to his wife, gone
export const MIST = [W.udara - 0.2, 81.3];
export function mistK(t) {
  if (t < MIST[0] || t > MIST[1]) return null;
  const A = [1.55, 0, 1.0], B = [4.05, 0, 0.62];
  const u = ease((t - 72.4) / 2.6); const p = L3(A, B, u);
  const a = clamp((t - MIST[0]) / 1.4) * (1 - clamp((t - W.beberapa) / (MIST[1] - W.beberapa)));
  return { pos: p, a, form: clamp((t - 72.2) / 1.5) }; // form: 0 = loose fog, 1 = a man-shaped column
}
export const WIND = [W.udara - 0.1, 74.2];
export const knobDrop = (t) => ease((t - LOCK_T) / 0.12);
