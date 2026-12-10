// TAXI Part 2 acting. Upright sprites: look +1 = screen right; arm offsets relative to each shoulder (units of head width, y down).
// view.side(p): which screen side world point p is on relative to this actor (+1 right, -1 left).
import { gaitPose, idlePose, GAITS, clamp, sm, lerp } from "./rig/motion.js";
import { W, GRAB_T, KPHONE, HONKS, OUT_T } from "./taxi2Anim.js";
import { PHONE, PASS_HIP, DRIVER_HIP } from "./taxiWorld.js";
const ease = sm;
const arm = (e, h, front = true, hr = 1.5, extra = {}) => ({ e, h, front, hr, ...extra });
const blink = (t, off) => ((t + off) % 3.3) < 0.12;
const between = (t, a, b) => t >= a && t < b;
const shake = (t, amp, f = 38) => amp * Math.sin(t * f) * Math.sin(t * f * 0.37 + 1);
const talk = (t, base, rate = 13) => (Math.sin(t * rate) + 0.4 * Math.sin(t * rate * 2.3) > 0.1 ? "talk" : base);
const AHEAD = [0.5, 1.3, -8], PASS_HEAD = [PASS_HIP[0], 1.45, PASS_HIP[2]], OLDP = [-0.38, 0.55, 0.86], CAR = [0.3, 1.1, -0.2];
// a hand-held phone: which hand holds it is chosen per frame so the phone shows on the side facing the other person
export const HOLD = { up: (s) => arm([0.24 * s, 0.3], [0.08 * s, 0.08]), low: (s) => arm([0.2 * s, 0.38], [0.18 * s, 0.66]), out: (s, u = 1) => arm([lerp(0.2, 0.36, u) * s, lerp(0.36, 0.16, u)], [lerp(0.16, 0.72, u) * s, lerp(0.62, 0.02, u)], true, 1.6) };

// ------------------------------------------------------------------ SOPIR
export function actSopir(P, t, k, view, ctx) {
  let pose = idlePose(P, t, 1); let mood = "hold", look = 0, lookY = 0, sweat = 1.1, bl = false, tear = 0;
  let phoneHand = null; // "R" / "L": which hand holds the phone this frame
  if (k.mode === "drive") {
    const wheel = { L: arm([-0.22, 0.3], [0.02, 0.5]), R: arm([0.22, 0.3], [-0.02, 0.52]) };
    pose.arms = wheel;
    const sP = view.side(PASS_HEAD), sPh = view.side(PHONE), sO = view.side(OLDP);
    const turnBack = (u, eyes = sP) => { look = lerp(look, eyes, u); pose.tilt = 0.1 * sP * u; pose.lean = 0.05 * sP * u; };
    if (t < W.padahal) { mood = t < W.sopir1 ? "shock" : "hold"; pose.dx += shake(t, 0.006); sweat = 1.2; } // frozen
    else if (t < W.dengan) { mood = t < W.tidak + 0.3 ? "hold" : "scared"; turnBack(ease((t - W.padahal) / 0.6)); }
    else if (t < W.namun) { // trembling hand to the phone, taps call
      mood = t < W.pesan ? "worry" : "scared"; look = sPh * 0.8; lookY = 0.55; bl = blink(t, 0.4);
      const u = ease((t - W.gemetar) / 0.8); const s = sPh; const reach = arm([lerp(0.22, 0.3, u) * s, lerp(0.3, 0.2, u)], [lerp(-0.02, 0.6, u) * s, lerp(0.52, 0.22, u)], true, 1.5);
      reach.h[1] += shake(t, 0.03, 31); reach.h[0] += shake(t, 0.025, 27);
      if (s > 0) pose.arms = { L: wheel.L, R: reach }; else pose.arms = { R: wheel.R, L: reach };
    }
    else if (t < W.sopir4) { // listening on speaker; then the ringing behind him
      mood = t < W.tiba3 ? "worry" : "shock"; look = t < W.tiba3 + 0.15 ? sPh * 0.6 : sP; lookY = t < W.tiba3 ? 0.4 : 0; bl = t < W.tiba3 && blink(t, 0.4); sweat = t < W.tiba3 ? 0.9 : 1.3;
      if (t > W.tiba3) pose.dx += shake(t, 0.008);
    }
    else if (t < W.tiba6 - 0.6) { // slowly turns; stares at the phone on the seat
      mood = t < W.sebuah ? "scared" : t < W.wajahnya ? "worry" : "shock"; const u = ease((t - W.perlahan) / 1.6); turnBack(u, lerp(0, sO, u)); lookY = u * 0.55; sweat = 1.3;
      if (t > W.wajahnya) { lookY = 0.4; pose.dx += shake(t, 0.01); }
    }
    else if (t < W.sopir7) { mood = t < W.pak6 + 0.1 ? "hold" : "shock"; look = 0; lookY = 0; sweat = 1.5; pose.dx += shake(t, 0.008); } // faces front again: the voice
    else { // snatches the phone, shoves the door
      mood = "shout"; sweat = 1.4; const s = view.side(PHONE); const u = ease((t - W.sopir7) / 0.4);
      if (t < GRAB_T) { const reach = arm([0.3 * s, 0.2], [lerp(0.1, 0.62, u) * s, lerp(0.4, 0.24, u)]); pose.arms = s > 0 ? { L: wheel.L, R: reach } : { R: wheel.R, L: reach }; }
      else { pose.arms = { L: arm([-0.3, 0.2], [-0.5, 0.05]), R: arm([0.3, 0.2], [0.5, 0.05]) }; phoneHand = s > 0 ? "R" : "L"; pose.arms[phoneHand] = HOLD.up(s > 0 ? 1 : -1); pose.lean = 0.1 * view.side([1.4, 1.0, -0.6]); }
      look = view.side([1.4, 1.2, -0.6]);
    }
  } else if (k.mode === "run") {
    pose = gaitPose(P, GAITS.run, k.gu ?? 0, k.vW ?? 0, view.fd, view.sideK, 1.0); mood = "scared"; look = view.fd; sweat = 1.4;
    phoneHand = "R";
  } else { // standing at the warung
    const sG = view.side(ctx.guard || [6.2, 1.3, -0.45]), sC = view.side(CAR); look = sG; bl = blink(t, 0.6); sweat = 1.1; mood = "scared";
    const s = sG >= 0 ? 1 : -1; phoneHand = s > 0 ? "R" : "L"; const other = phoneHand === "R" ? "L" : "R";
    pose.arms[phoneHand] = HOLD.low(s);
    if (t < OUT_T + 2.6) { mood = "scared"; pose.sy = 1 + 0.03 * Math.sin(t * 9); } // out of breath
    if (between(t, W.ia8, W.penjaga9)) { mood = talk(t, "scared", 14); const g = Math.sin(t * 5); pose.arms[other] = arm([-0.3 * s, 0.2], [(-0.55 - 0.1 * g) * s, -0.05 + 0.1 * g]); } // tells it all, waving back at the car
    else if (between(t, W.penjaga9, W.sopir11)) { mood = t < W.ini ? "worry" : t < W.meninggal ? "worry" : "scared"; lookY = t < W.ini + 0.4 ? 0.35 : 0; if (t > W.jatuh) sweat = 1.3; }
    else if (between(t, W.sopir11, W.kalau)) { mood = "scared"; sweat = 1.5; bl = false; pose.dx += shake(t, 0.012, 42); }
    else if (between(t, W.kalau, W.penjaga13)) { mood = talk(t, "scared", 13); sweat = 1.4; pose.arms[other] = arm([-0.3 * s, 0.24], [-0.5 * s, 0.1]); }
    else if (between(t, W.penjaga13, W.belum15)) { mood = t < W.karena ? "worry" : "scared"; bl = t < W.karena && bl; sweat = 1.3; if (t > W.rumah14) { mood = "hold"; } }
    else if (between(t, W.belum15, W.klakson)) { mood = between(t, W.menjawab - 0.6, W.menjawab + 0.3) ? "talk" : "hold"; sweat = 1.4; }
    else if (t < W.lalu16) { mood = "shock"; bl = false; const u = ease((t - W.klakson) / 0.4); look = lerp(sG, sC, u); pose.lean = -0.06 * sC * u; sweat = 1.5; }
    else { // the phone buzzes: he lifts it, reads
      const u = ease((t - W.lalu16) / 0.5); pose.arms[phoneHand] = u > 0.5 ? HOLD.up(s) : HOLD.low(s); lookY = 0.75 * u; look = lerp(sC, 0.25 * s, u); mood = t < W.pesan16 ? "shock" : "scared"; bl = false; sweat = 1.6;
      if (t > W.lalu16 && t < W.lalu16 + 0.6) pose.arms[phoneHand].h[0] += shake(t, 0.03, 60);
    }
  }
  pose.ghost = [];
  return { pose, mood, look, lookY, sweat, tear, blink: bl && !["hold"].includes(mood), faceShift: 0, phoneHand };
}

// ------------------------------------------------------------------ PENUMPANG (memory flash / silhouette)
export function actPen(P, t, k, view, ctx) {
  let pose = idlePose(P, t, 1); let mood = "deadpan", look = 0, lookY = 0, bl = false;
  pose.arms = { L: arm([-0.12, 0.42], [-0.02, 0.74]), R: arm([0.12, 0.42], [0.02, 0.76]) }; pose.sy = 0.985; pose.dx = 0; pose.lean = 0;
  if (k.mode === "memory") { look = t < W.antar ? view.side([-1.6, 1.35, 0.9]) : 0; pose.tilt = t < W.antar ? 0.06 * look : 0; mood = t > W.antar + 0.3 ? "creepy" : "deadpan"; }
  return { pose, mood, look, lookY, sweat: 0, tear: 0, blink: bl, faceShift: 0, phoneHand: null };
}

// ------------------------------------------------------------------ PENJAGA WARUNG
export function actJag(P, t, k, view, ctx) {
  let pose = idlePose(P, t, 1); let mood = "worry", look = 0, lookY = 0, sweat = 0, bl = blink(t, 1.9);
  const sD = view.side(ctx.driver || [5.72, 1.3, 0.82]), sC = view.side(CAR); look = sD; const s = sD >= 0 ? 1 : -1;
  pose.arms = { L: arm([-0.16, 0.4], [-0.14, 0.74]), R: arm([0.16, 0.4], [0.14, 0.74]) }; // hands loose at his sides
  let phoneHand = null;
  if (t < W.penjaga9) { mood = t < W.menceritakan + 1 ? "shock" : "worry"; bl = t > W.menceritakan + 1 && bl; }
  else if (t < KPHONE[1]) { // the phone: out of the pocket, held out to the driver, then kept up while he talks
    phoneHand = s > 0 ? "R" : "L"; const u = ease((t - KPHONE[0]) / 0.7);
    pose.arms[phoneHand] = t < W.ini ? HOLD.out(s, u) : HOLD.out(s, 0.6);
    mood = t < W.ini ? "worry" : talk(t, between(t, W.meninggal, W.katanya) ? "scared" : "worry", 11);
    if (between(t, W.sungai + 0.4, W.katanya) || between(t, W.istrinya + 0.6, W.sopir11)) mood = "worry";
    lookY = t < W.ini ? 0.3 : 0; sweat = 0.4;
  }
  else if (t < W.penjaga13) { mood = "worry"; lookY = 0.2; }
  else if (t < W.karena) { mood = "deadpan"; lookY = t < W.lalu ? 0.55 : 0.2; bl = false; } // silent, eyes down
  else if (t < W.belum15) { mood = between(t, W.karena, W.rumah14 + 0.5) ? talk(t, "deadpan", 7) : "deadpan"; bl = false; pose.hoy = -0.02; }
  else if (t < W.klakson) { mood = "deadpan"; }
  else { mood = "shock"; bl = false; const u = ease((t - W.klakson - 0.15) / 0.4); look = lerp(sD, sC, u); sweat = 0.8; }
  return { pose, mood, look, lookY, sweat, tear: 0, blink: bl, faceShift: 0, phoneHand };
}
