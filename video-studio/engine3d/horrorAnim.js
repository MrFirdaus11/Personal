// HORROR choreography, keyed to the user's VO word times (horrorvo/words.json, pocketsphinx + Indonesian G2P).
// Actor state: { anchor:[x,y,z] (feet point), up:[x,y,z] (feet->head unit vector; vertical = standing), mode, u, tt, ... }.
// Lying actors keep their head toward -x (headboard side) so front cameras (+z) see them in profile.
import { sm, lerp, clamp } from "./rig/motion.js";
import { BED, DOOR, HALL } from "./horrorWorld.js";
export const FPS = 30, T_END = 67.2, NF = Math.round(T_END * FPS);
const ease = sm;
// key VO times (seconds)
export const W = {
  belas: 1.7, ibunya: 2.34, bangun: 3.45, berbisik: 5.32, apa: 6.91, dengar: 10.28, jangan: 11.0, keluar: 12.72, bawah: 14.73, ranjang: 15.41,
  awalnya: 17.89, bercanda: 22.56, sampai: 24.95, malam2: 25.61, mendengar: 26.63, langkah: 27.5, kamar1: 28.68, anehnya: 29.75, memanggil: 31.79,
  sayang: 33.76, mana: 34.91, anak: 35.86, menutup: 36.83, namun: 39.21, seseorang: 41.58, masuk: 42.12, itu: 43.56, pucat: 45.47, napas: 46.36,
  ia: 48.1, merangkak: 48.26, berbisik2: 49.66, jangan2: 50.68, ibu: 51.95, bukan: 53.57, gemetar: 55.19, lalu: 56.28, menoleh: 57.51, pintu: 58.29,
  disana: 59.14, tersenyum: 61.84, sayang2: 62.9, kenapa: 63.81, bersembunyi: 64.39, orang: 65.28, end: 66.04,
};
export const MIDNIGHT = (t) => (t < 24.6 ? 1.7 : 25.9); // story clock: two different nights
const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const UPV = [0, 1, 0], LIE = [-1, 0, 0];
// rotate the body about the hip: hip moves hipA->hipB, angle 0 (standing) .. 90deg (lying, head toward -x)
function pivot(hipA, hipB, angA, angB, u, hipH) {
  const a = lerp(angA, angB, u), up = [-Math.sin(a), Math.cos(a), 0], hip = L3(hipA, hipB, u);
  return { anchor: [hip[0] - up[0] * hipH, hip[1] - up[1] * hipH, hip[2] - up[2] * hipH], up };
}
const D90 = Math.PI / 2;
// body sizes (metres): hip height above the feet, head centre from the feet
export const BODY = { kid: { hip: 0.38, head: 1.0 }, mom: { hip: 0.485, head: 1.4 } };

// -------------------------------------------------------------- KID
const KID_UNDER = { hip: [-1.43, 0.27, -1.75] }; // head centre x = -2.05 // lying under the bed, hip x
const kidLieBed = { hip: [-1.95, 1.12, -1.8] };
export function kidK(t) {
  const H = BODY.kid.hip;
  if (t < 4.2) { const p = pivot(kidLieBed.hip, kidLieBed.hip, D90, D90, 0, H); return { ...p, mode: "sleepBed", u: 0 }; }
  if (t < 5.0) { const u = ease((t - 4.2) / 0.8); const p = pivot(kidLieBed.hip, [-2.45, 1.0, -1.8], D90, 0, u, H); return { ...p, mode: "sitUp", u }; }
  if (t < 12.7) { const p = pivot([-2.45, 1.0, -1.8], [-2.45, 1.0, -1.8], 0, 0, 0, H); return { ...p, mode: "sitBed", u: 0 }; }
  if (t < 13.4) { // hop off the bed to the floor in front of it
    const u = clamp((t - 12.7) / 0.7), e = ease(u); const a = [-2.45, 0.6, -1.8], b = [-2.3, 0, -1.2]; const p = L3(a, b, e); p[1] += 0.35 * Math.sin(Math.PI * u) - (u > 0.9 ? 0 : 0);
    return { anchor: p, up: UPV, mode: "hop", u };
  }
  if (t < 14.6) { const u = ease((t - 13.4) / 1.2); const p = pivot([-2.3, H, -1.2], [-1.43, 0.27, -1.2], 0, D90, u, H); return { ...p, mode: "lieDown", u }; }
  if (t < 15.9) { const u = ease((t - 14.6) / 1.3); const p = pivot([-1.43, 0.27, -1.2], KID_UNDER.hip, D90, D90, u, H); return { ...p, mode: "rollUnder", u }; }
  const p = pivot(KID_UNDER.hip, KID_UNDER.hip, D90, D90, 0, H); return { ...p, mode: t < 24.6 ? "under1" : "under2", u: 0 };
}

// -------------------------------------------------------------- MOTHER (night 1, then the smiling one at the door)
const KNEEL = [-1.92, 0, -1.3];
const momPath1 = [[16.5, [-1.05, 0, -0.55]], [19.2, [1.4, 0, -0.45]], [20.9, [2.75, 0, -0.85]], [21.6, [3.35, 0, -1.0]], [22.45, [4.35, 0, -2.0]]];
function along(path, t) { for (let i = 0; i < path.length - 1; i++) { const [t0, a] = path[i], [t1, b] = path[i + 1]; if (t <= t1) { const u = clamp((t - t0) / (t1 - t0)); return L3(a, b, u); } } return path[path.length - 1][1]; }
export function momK(t) {
  if (t < 2.25 || (t >= 22.45 && t < 57.0)) return null;
  if (t < 12.2) return { anchor: KNEEL, up: UPV, mode: "kneel", u: 0, dy: -0.45 };
  if (t < 12.8) { const u = ease((t - 12.2) / 0.6); return { anchor: KNEEL, up: UPV, mode: "rise", u, dy: -0.45 * (1 - u) }; }
  if (t < 13.5) { const u = ease((t - 12.8) / 0.7); return { anchor: L3(KNEEL, [-1.05, 0, -0.55], u), up: UPV, mode: "stepBack", u }; }
  if (t < 16.5) return { anchor: [-1.05, 0, -0.55], up: UPV, mode: "point", u: (t - 13.5) / 3 };
  if (t < 22.45) return { anchor: along(momPath1, t), up: UPV, mode: "walk", u: 0 };
  // the one at the door (night 2): stands just outside the threshold, backlit
  return { anchor: [3.62, 0, -0.98], up: UPV, mode: "door", u: 0 };
}

// -------------------------------------------------------------- PALE MOTHER (bursts in, crawls under the bed)
export function paleK(t) {
  if (t < 41.5) return null; const H = BODY.mom.hip;
  if (t < 42.9) { const u = (t - 41.5) / 1.4; const e = 1 - (1 - u) ** 1.6; return { anchor: L3([4.3, 0, -1.0], [0.55, 0, -1.15], e), up: UPV, mode: "rush", u }; }
  if (t < 48.0) return { anchor: [0.55, 0, -1.15], up: UPV, mode: "pant", u: (t - 42.9) / 5.1 };
  if (t < 48.6) { const u = ease((t - 48.0) / 0.6); const p = pivot([0.55, H, -1.15], [-0.35, 0.27, -1.3], 0, D90, u, H); return { ...p, mode: "drop", u }; }
  if (t < 50.25) { const u = ease((t - 48.6) / 1.65); const p = pivot([-0.35, 0.27, -1.3], [-1.68, 0.27, -2.35], D90, D90, u, H); return { ...p, mode: "crawl", u }; }
  const p = pivot([-1.68, 0.27, -2.35], [-1.68, 0.27, -2.35], D90, D90, 0, H); return { ...p, mode: "underP", u: 0 };
}

// -------------------------------------------------------------- world state
export function doorAngle(t) { // radians, positive = open into the room
  const d = (a, b, t0, t1, e = ease) => lerp(a, b, e(clamp((t - t0) / (t1 - t0))));
  if (t < 22.4) return 0.9;
  if (t < 26.6) return d(0.9, 0.0, 22.4, 23.2);
  if (t < 41.5) return d(0.0, 0.55, 26.6, 28.9, (u) => u * u * (3 - 2 * u) * 0.85 + 0.15 * Math.sin(u * 9) * (1 - u) * u);
  return d(0.55, 1.65, 41.5, 41.78, (u) => { const k = clamp(u); return 1 - (1 - k) ** 3; }) - (t > 41.78 ? 0.06 * Math.exp(-(t - 41.78) / 0.25) * Math.sin((t - 41.78) * 30) : 0);
}
export function hallLevel(t) { // 0..1 bulb intensity
  if (t < 24.2) return 0.55; if (t < 26.45) return 0.0; if (t >= 66.15) return 0;
  let k = 1; const fl = (a, b) => (t > a && t < b ? (Math.sin(t * 97) > 0.2 ? 0.15 : 1) : 1);
  k *= fl(31.75, 32.45) * fl(33.7, 34.05) * fl(62.85, 63.15) * fl(65.6, 66.15);
  return k;
}
export const lampOn = (t) => t < 23.3;
export function casterAt(t) { // shadow of someone in the hallway (never seen directly)
  if (t < 27.2 || t > 40.6) return null;
  if (t < 29.2) { const u = ease((t - 27.2) / 2.0); return [lerp(4.75, 4.15, u), 0.75, lerp(1.7, -0.55, u)]; }
  if (t < 39.4) return [4.15 + 0.03 * Math.sin(t * 1.3), 0.75, -0.55];
  const u = ease((t - 39.4) / 1.2); return [lerp(4.15, 4.9, u), 0.75, lerp(-0.55, -3.6, u)];
}
export const fade = (t) => { // global brightness: night-change dip + final blackout
  let k = 1; if (t > 24.25 && t < 25.05) k = Math.min(k, Math.abs(t - 24.65) / 0.4); if (t > 66.15) k = Math.max(0, 1 - (t - 66.15) / 0.35); return clamp(k);
};
