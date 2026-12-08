// HORROR part 2 choreography, keyed to horrorvo2/words.json (pocketsphinx + Indonesian G2P).
// Continues straight from part 1: same room, night 2, boy + pale mother under the bed, the smiling one in the doorway.
import { sm, lerp, clamp } from "./rig/motion.js";
import { BODY } from "./horrorAnim.js";
export { BODY };
export const FPS = 30, T_END = 92.0, NF = Math.round(T_END * FPS);
const ease = sm;
export const W = {
  sayang: 0.07, membeku: 3.97, tangan: 6.15, cengkeram: 6.76, sakit: 9.14, jangan: 10.06, bisik: 11.32, apa: 12.47, percaya: 14.35,
  namun: 15.24, tersenyum: 17.29, lebar: 18.19, nak: 19.13, kemarilah: 19.83, mencarimu: 21.4, menoleh: 22.97, dua1: 24.37, wajah: 24.75,
  dua2: 26.01, suara: 26.41, hampir: 28.0, menangis: 28.29, sosok: 29.16, mengangkat: 29.98, gelang: 31.73, dipakai: 33.0, lihat: 34.18,
  ini: 34.84, ultah: 36.22, ibunya: 37.22, menutup: 39.46, dia: 40.9, kenangan: 41.97, jawab: 43.21, tiba: 43.83, padam: 45.15,
  terdengar: 45.93, langkah: 46.39, kasur: 47.73, berderit: 48.15, duduk: 50.1, lalu: 52.0, berbisik: 53.11, dekat: 55.44,
  kalau: 56.16, kenapa: 58.61, bayangan: 60.1, menunduk: 61.45, dalam: 62.34, jendela: 63.58, melihat: 64.58, lantai: 64.94,
  sosok2: 66.54, memiliki: 68.1, berusaha: 69.55, menarik: 69.97, tetapi: 71.08, cengkeraman: 71.42, kuat: 72.77,
  lalu2: 73.35, luar: 74.1, asli: 76.06, berteriak: 76.7, nak2: 77.83, jangan4: 78.4, rumah: 80.04, menahan: 81.2,
  jika: 82.47, siapa: 84.56, memeluknya: 85.38, ranjang: 86.21, dan: 86.9, berteriak2: 87.95, tangan2: 88.85, menutup2: 89.74, mulutnya: 90.32, end: 90.85,
};
export const MIDNIGHT = () => -41; // the clock keeps running from part 1 (00:00:41)
const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const UPV = [0, 1, 0];
function pivot(hip, ang, hipH) { const up = [-Math.sin(ang), Math.cos(ang), 0]; return { anchor: [hip[0] - up[0] * hipH, hip[1] - up[1] * hipH, hip[2] - up[2] * hipH], up }; }
const D90 = Math.PI / 2;
export const KID_HIP = [-1.43, 0.27, -1.75], PALE_HIP = [-1.68, 0.27, -2.15];
export const DOOR_SPOT = [3.62, 0, -0.98], SIT = [-1.62, 0.52, -1.44];
export const LIGHTS_OUT = W.padam;

export function kidK(t) { return { ...pivot(KID_HIP, D90, BODY.kid.hip), mode: "under", u: 0 }; }
export function paleK(t) { return { ...pivot(PALE_HIP, D90, BODY.mom.hip), mode: "under", u: 0 }; }
// the one from the doorway: stands there smiling; when the light dies she is gone, then walks in and sits on the bed above them
const walk2 = [[45.85, [1.7, 0, -1.08]], [46.8, [0.3, 0, -1.2]], [47.6, [-0.95, 0, -1.32]]];
function along(path, t) { for (let i = 0; i < path.length - 1; i++) { const [t0, a] = path[i], [t1, b] = path[i + 1]; if (t <= t1) return L3(a, b, clamp((t - t0) / (t1 - t0))); } return path[path.length - 1][1]; }
export function momK(t) {
  if (t < LIGHTS_OUT) return { anchor: DOOR_SPOT, up: UPV, mode: "door", u: 0 };
  if (t < walk2[0][0]) return null;
  if (t < 47.6) return { anchor: along(walk2, t), up: UPV, mode: "walk", u: 0 };
  if (t < 48.3) { const u = ease((t - 47.6) / 0.7); const a = L3([-0.95, 0, -1.32], SIT, u); a[1] = SIT[1] * ease(clamp((t - 47.75) / 0.5)); return { anchor: a, up: UPV, mode: "sitDown", u }; }
  return { anchor: SIT, up: UPV, mode: "sit", u: 0 };
}

// -------------------------------------------------------------- world state
export const doorAngle = () => 1.65;
export function hallLevel(t) {
  if (t >= LIGHTS_OUT) return 0;
  const fl = (a, b, lo = 0.15) => (t > a && t < b ? (Math.sin(t * 97) > 0.2 ? lo : 1) : 1);
  return fl(0.9, 1.3) * fl(17.6, 17.9) * fl(44.45, 45.15, 0.05);
}
export const lampOn = () => false;
export const casterAt = () => null;
export const bedSag = (t) => (t < 47.75 ? 0 : 0.035 * ease(clamp((t - 47.75) / 0.45))) + (t > 47.75 && t < 49.0 ? 0.006 * Math.sin(t * 40) * Math.exp(-(t - 47.75) * 2.5) : 0);
// the real mother's torch outside the window (73.35 .. 81.5)
export function torch(t) { if (t < 73.6 || t > 81.6) return null; const u = (t - 73.6) / 8.0; return { k: Math.min(1, (t - 73.6) / 0.5) * Math.min(1, (81.6 - t) / 0.6), sweep: Math.sin(u * Math.PI * 2.2 + 0.4) }; }
export const fade = (t) => { let k = clamp(t / 0.3); if (t > W.end) k = Math.max(0, 1 - (t - W.end) / 0.15); return clamp(k); };
