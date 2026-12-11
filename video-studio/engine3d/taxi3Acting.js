// TAXI Part 3 acting. Upright sprites: look +1 = screen right; arm offsets relative to each shoulder (units of head width, y down).
// view.side(p): which screen side world point p is on relative to this actor (+1 right, -1 left).
import { gaitPose, idlePose, GAITS, clamp, sm, lerp } from "./rig/motion.js";
import { W, KPHONE, ENV_W, ENV_D, BELT_CLICK, REAR_OPEN, REAR_SHUT, WIFE_GO, STEP3, OUT_AT, BACK_IN, GO, ARRIVE } from "./taxi3Anim.js";
import { PHONE, PASS_HIP, MIRROR } from "./taxiWorld.js";
const ease = sm;
const arm = (e, h, front = true, hr = 1.5, extra = {}) => ({ e, h, front, hr, ...extra });
const blink = (t, off) => ((t + off) % 3.3) < 0.12;
const between = (t, a, b) => t >= a && t < b;
const shake = (t, amp, f = 38) => amp * Math.sin(t * f) * Math.sin(t * f * 0.37 + 1);
const talk = (t, base, rate = 13) => (Math.sin(t * rate) + 0.4 * Math.sin(t * rate * 2.3) > 0.1 ? "talk" : base);
const PASS_HEAD = [PASS_HIP[0], 1.45, PASS_HIP[2]], CAR = [0.3, 1.1, 0.2], REAR_SEAT = [-0.4, 1.0, 0.9], AHEAD = [1.8, 1.2, -30], HOUSE = [9.5, 1.4, 0.2];
export const HOLD = { up: (s) => arm([0.24 * s, 0.3], [0.08 * s, 0.08]), low: (s) => arm([0.2 * s, 0.38], [0.18 * s, 0.66]), out: (s, u = 1) => arm([lerp(0.2, 0.36, u) * s, lerp(0.36, 0.16, u)], [lerp(0.16, 0.72, u) * s, lerp(0.62, 0.02, u)], true, 1.6) };
const HANDS_FACE = { L: arm([-0.26, 0.2], [-0.06, -0.12]), R: arm([0.26, 0.2], [0.06, -0.1]) }; // both hands over the mouth

// ------------------------------------------------------------------ SOPIR
export function actSopir(P, t, k, view, ctx) {
  let pose = idlePose(P, t, 1); let mood = "scared", look = 0, lookY = 0, sweat = 1.1, bl = blink(t, 0.4), tear = 0;
  let phoneHand = null, envHand = null;
  const sW = ctx.wife ? view.side(ctx.wife) : 1, sC = view.side(CAR);
  if (k.mode === "drive") {
    const wheel = { L: arm([-0.22, 0.3], [0.02, 0.5]), R: arm([0.22, 0.3], [-0.02, 0.52]) };
    pose.arms = wheel; const sP = view.side(PASS_HEAD), sPh = view.side(PHONE), sH = view.side(HOUSE);
    if (t < OUT_AT) {
      if (t < W.namun2) { mood = t < W.kursi1 ? "scared" : "worry"; look = t < W.kursi1 ? 0 : sP * 0.5; pose.sy = 1 + 0.02 * Math.sin(t * 7); sweat = 1.3; } // breathless; a glance back
      else if (t < W.terima) { mood = t < W.sabuk ? "hold" : "shock"; look = 0; bl = false; pose.dx += shake(t, 0.007); sweat = 1.4; } // frozen: the belt sound behind him
      else if (t < W.sopir3) { mood = t < W.kita ? "shock" : "scared"; look = 0; bl = false; pose.dx += shake(t, 0.01); sweat = 1.6; }
      else if (t < W.ia3) { mood = "scared"; const fl = between(t, 24.9, 25.4) ? 0.35 * sP : 0; look = fl; bl = false; sweat = 1.6; } // eyes flick back, he does not turn
      else if (t < ARRIVE) { mood = "worry"; look = between(t, 26.3, 27.7) ? sPh * 0.6 : 0; lookY = between(t, 26.3, 27.7) ? 0.45 : 0; sweat = 1.3; }
      else { mood = t < W.perempuan4 ? "worry" : "worry"; look = sH * lerp(0.3, 1, ease((t - ARRIVE - 1) / 0.8)); sweat = 1.2; if (t > W.matanya) look = ctx.wife ? view.side(ctx.wife) : sH; }
    } else { // back in, the envelope; he looks up into the mirror
      const s = sC >= 0 ? 1 : -1;
      if (t < W.di23) { mood = t < W.membuka ? "worry" : "scared"; lookY = 0.6; bl = false; envHand = "R";
        pose.arms = { L: arm([-0.24, 0.28], [-0.06, 0.2]), R: arm([0.24, 0.28], [0.06, 0.22]) }; pose.arms.L.h[0] += shake(t, 0.012, 33); pose.arms.R.h[1] += shake(t, 0.012, 29);
        if (t > W.membuka) pose.arms.L.h = [-0.16, 0.08 + 0.04 * ease((t - W.membuka) / 0.6)]; }
      else if (t < W.di25) { const u = ease((t - W.mengangkat) / 0.7); mood = t < W.mengangkat ? "worry" : "scared"; lookY = lerp(0.6, -0.35, u); look = lerp(0, view.side(MIRROR) * 0.4, u); bl = false; envHand = "R";
        pose.arms = { L: arm([-0.24, 0.3], [-0.06, 0.32]), R: arm([0.24, 0.3], [0.06, 0.34]) }; }
      else { mood = t < W.dan26 ? "shock" : "scared"; lookY = -0.35; look = view.side(MIRROR) * 0.4; bl = false; sweat = 1.9; pose.dx += shake(t, 0.012); envHand = "R"; pose.arms = { L: arm([-0.24, 0.3], [-0.06, 0.4]), R: arm([0.24, 0.3], [0.06, 0.42]) }; }
    }
  } else if (k.mode === "walk") {
    pose = gaitPose(P, GAITS.walk, k.gu ?? 0, k.vW ?? 0, view.fd, view.sideK, 1.0); look = view.fd; mood = t < 20 ? "scared" : "worry"; sweat = 1.2;
    if (t < 20) phoneHand = "R";
  } else { // standing
    const sG = ctx.guard ? view.side(ctx.guard) : 1;
    if (t < 13.5) { // at the warung (and one beat by the open door)
      look = sG; const s = sG >= 0 ? 1 : -1; phoneHand = s > 0 ? "R" : "L"; pose.arms[phoneHand] = HOLD.low(s);
      if (t < W.namun0) { mood = "scared"; look = view.side(AHEAD); sweat = 1.4; bl = false; } // the dark road
      else if (t < W.ia0) { mood = "worry"; lookY = 0.3; }
      else if (t < W.warung0) { mood = "shock"; look = sG; bl = false; sweat = 1.3; } // it dawns on him
      else if (t < W.akhirnya) { mood = "worry"; look = view.side(AHEAD); }
      else { mood = "scared"; look = sC; }
    } else if (t < STEP3[0]) { // at the house
      look = sW; const s = sW >= 0 ? 1 : -1, o = s > 0 ? "R" : "L";
      if (t < W.bu) { mood = "worry"; }
      else if (t < W.perempuan6) { mood = talk(t, "worry", 12); if (t > W.arman5 - 0.6) { const sc = view.side(CAR), u = ease((t - W.arman5 + 0.6) / 0.4); pose.arms[sc > 0 ? "R" : "L"] = arm([0.3 * sc, lerp(0.36, 0.24, u)], [lerp(0.3, 0.62, u) * sc, lerp(0.72, 0.12, u)]); } } // a hand toward the taxi
      else if (t < W.sopir9) { mood = between(t, W.ia7, W.ya) ? "worry" : "worry"; if (between(t, W.ia7 + 0.2, W.sopir9)) look = lerp(sW, sC, 0.5); }
      else if (t < W.ibu) { mood = "frown"; look = Math.sin((t - W.sopir9) * 3) > 0 ? sW : sC; }
      else if (t < W.perempuan10) { mood = talk(t, "frown", 13); }
      else if (t < W.tiba) { mood = t < W.setiap ? "worry" : t < W.tapi ? "worry" : "scared"; bl = t < W.tapi && bl; sweat = t > W.tapi ? 1.3 : 1.1; }
      else if (t < W.udara) { mood = "shock"; const u = ease((t - REAR_OPEN[0]) / 0.4); look = lerp(sW, sC, u); bl = false; sweat = 1.5; pose.lean = -0.05 * sC * u; }
      else if (t < W.maaf) { mood = t < W.lalu13 ? "cold" : "scared"; look = ctx.mist ? view.side(ctx.mist) : sC; bl = false; sweat = 1.5; pose.dx += shake(t, 0.008); }
      else if (t < W.sopir16) { mood = t < W.beberapa ? "scared" : "worry"; look = ctx.mist && t < W.beberapa ? view.side(ctx.mist) : sW; bl = false; sweat = 1.4; if (between(t, REAR_SHUT[0], REAR_SHUT[0] + 0.5)) { mood = "shock"; look = sC; } }
      else { mood = t < W.sopir16 + 0.6 ? "worry" : "relief"; look = sW; sweat = 0.9; pose.sy = 1 - 0.015 * Math.sin(ease((t - W.sopir16 - 0.6) / 1.2) * Math.PI); }
    } else { // turned to go; she comes; the envelope
      look = sW; const s = sW >= 0 ? 1 : -1, near = s > 0 ? "R" : "L";
      if (t < W.memberikan) { mood = t < W.perempuan17 ? "relief" : "worry"; look = t < W.perempuan17 ? sC : sW; }
      else if (t < ENV_D[0]) { mood = "worry"; const u = ease((t - W.memberikan - 0.6) / 0.6); pose.arms[near] = arm([0.3 * s, 0.3], [lerp(0.2, 0.62, u) * s, lerp(0.6, 0.3, u)]); lookY = 0.3; }
      else { envHand = near; pose.arms[near] = HOLD.low(s); pose.arms[near].h[1] -= 0.06;
        if (t < W.sopir19) { mood = "worry"; lookY = t < W.ini18 + 0.4 ? 0.4 : 0; }
        else if (t < W.perempuan20) { mood = between(t, W.bagaimana, 97.2) ? talk(t, "shock", 13) : "shock"; bl = false; sweat = 1.4; }
        else { mood = t < W.di21 + 2 ? "worry" : "scared"; sweat = 1.3; if (t > 101) lookY = 0.3; }
      }
    }
  }
  pose.ghost = [];
  return { pose, mood, look, lookY, sweat, tear, blink: bl && !["hold"].includes(mood), faceShift: 0, phoneHand, envHand };
}

// ------------------------------------------------------------------ ISTRI
export function actIstri(P, t, k, view, ctx) {
  let pose = idlePose(P, t, 1); let mood = "sniff", look = 0, lookY = 0, bl = blink(t, 1.3), tear = 0.35;
  pose.arms = { L: arm([-0.3, 0.36], [-0.3, 0.72]), R: arm([0.3, 0.36], [0.3, 0.72]) };
  const sD = ctx.driver ? view.side(ctx.driver) : -1, sC = view.side(CAR), sR = view.side(REAR_SEAT); let envHand = null;
  if (k.mode === "walk") {
    pose = gaitPose(P, GAITS.walk, k.gu ?? 0, k.vW ?? 0, view.fd, view.sideK, 1.0); look = view.fd; mood = t < 50 ? "worry" : "sniff"; tear = 0.3;
    if (t > WIFE_GO[0]) { envHand = "R"; }
  } else if (t < WIFE_GO[0]) {
    look = sC;
    if (t < W.sopir5) { mood = "sniff"; look = sC; tear = 0.4; }
    else if (t < W.perempuan6) { mood = "worry"; look = t < W.turun + 0.4 ? sC : sD; tear = 0.4; }
    else if (t < W.arman6) { mood = "sniff"; look = sD; tear = lerp(0.4, 1.1, ease((t - W.perempuan6) / 1.2)); bl = false; pose.sy = 1 + 0.02 * Math.sin(t * 9); lookY = 0.25; }
    else if (t < W.ia7) { mood = "talk"; look = sD; tear = 1.1; bl = false; }
    else if (t < W.ya) { const u = ease((t - W.ia7) / 0.5); look = lerp(sD, sR, u); tear = 1.1; bl = false; mood = t < W.menutup ? "shock" : "covered";
      if (t > W.menutup) { const v = ease((t - W.menutup) / 0.35); pose.arms = { L: arm([-0.3, lerp(0.36, 0.2, v)], [lerp(-0.3, -0.06, v), lerp(0.72, -0.12, v)]), R: arm([0.3, lerp(0.36, 0.2, v)], [lerp(0.3, 0.06, v), lerp(0.72, -0.1, v)]) }; } }
    else if (t < W.sopir9) { look = sR; tear = 1.4; bl = false; pose.sy = 1 + 0.025 * Math.sin(t * 8); mood = t < W.akhirnya8 ? "covered" : talk(t, "sniff", 9); if (t < W.akhirnya8) pose.arms = { ...HANDS_FACE }; else pose.arms.R = arm([0.3 * sR, 0.3], [0.5 * sR, 0.3]); }
    else if (t < W.perempuan10) { mood = "sniff"; look = sD; tear = 1.0; }
    else if (t < W.setiap) { mood = "sniff"; tear = 1.0; const u = ease((t - W.kursi10 + 0.6) / 0.6); look = lerp(sD, sR, u); pose.hoy = between(t, W.mengangguk, W.mengangguk + 0.6) ? 0.03 * Math.abs(Math.sin((t - W.mengangguk) * 10)) : 0; lookY = between(t, W.mengangguk, W.mengangguk + 0.6) ? 0.3 * Math.abs(Math.sin((t - W.mengangguk) * 10)) : 0; }
    else if (t < W.tiba) { mood = between(t, W.setiap, W.siapa + 0.7) ? talk(t, "sniff", 9) : "sniff"; look = sD; tear = 0.9; if (between(t, W.rumah11 - 0.2, W.tapi)) look = view.side([9.6, 1.4, 0.2]); }
    else if (t < W.udara) { mood = "shock"; look = sC; tear = 0.9; bl = false; }
    else if (t < W.maaf) { mood = t < W.lalu13 ? "cold" : "shock"; look = ctx.mist ? view.side(ctx.mist) : sC; tear = 0.9; bl = false; }
    else if (t < W.perempuan14) { mood = "sniff"; look = ctx.mist ? view.side(ctx.mist) : sC; tear = 1.4; bl = false; lookY = 0.1; }
    else if (t < W.beberapa) { mood = "covered"; look = ctx.mist ? view.side(ctx.mist) : sC; tear = 1.8; bl = false; pose.arms = { ...HANDS_FACE }; pose.sy = 1 + 0.03 * Math.sin(t * 11); pose.dx += shake(t, 0.008, 24); }
    else if (t < W.sopir16) { mood = "sniff"; look = sC; tear = 1.3; lookY = 0.2; }
    else { mood = "sniff"; look = sD; tear = 0.9; }
  } else { // the envelope
    look = sD; const s = sD >= 0 ? 1 : -1, near = s > 0 ? "R" : "L";
    if (t < ENV_W[1]) { envHand = near; const u = ease((t - W.memberikan) / 0.7); pose.arms[near] = t < W.memberikan ? HOLD.low(s) : HOLD.out(s, u * 0.85); mood = "sniff"; tear = 0.8; }
    else if (t < W.sopir19) { mood = talk(t, "sniff", 9); tear = 0.9; if (between(t, 93.9, W.sopir19)) mood = "sniff"; }
    else if (t < W.perempuan20) { mood = "sniff"; tear = 0.9; }
    else if (t < BACK_IN) { mood = between(t, W.di21, 103.6) ? talk(t, "sniff", 8) : "sniff"; tear = 0.8; lookY = between(t, W.perempuan20, W.di21) ? 0.3 : 0; }
    else { mood = "sniff"; look = sC; tear = 0.6; }
  }
  return { pose, mood, look, lookY, sweat: 0, tear, blink: bl, faceShift: 0, phoneHand: null, envHand };
}

// ------------------------------------------------------------------ PENJAGA WARUNG
export function actJag(P, t, k, view, ctx) {
  let pose = idlePose(P, t, 1); let mood = "worry", look = 0, lookY = 0, sweat = 0, bl = blink(t, 1.9);
  const sD = view.side(ctx.driver || [5.72, 1.3, 0.82]); look = sD; const s = sD >= 0 ? 1 : -1;
  pose.arms = { L: arm([-0.16, 0.4], [-0.14, 0.74]), R: arm([0.16, 0.4], [0.14, 0.74]) };
  let phoneHand = null;
  if (t < KPHONE[1]) { phoneHand = s > 0 ? "R" : "L"; const o = phoneHand === "R" ? "L" : "R"; pose.arms[phoneHand] = HOLD.out(s, t < W.ia0 ? 1 : 0.55);
    mood = t < W.ia0 ? "worry" : "talk"; mood = between(t, W.ia0, W.akhirnya) ? talk(t, "worry", 10) : "worry";
    if (between(t, W.warung0 - 0.4, W.akhirnya + 0.3)) { const sA = view.side(AHEAD); pose.arms[o] = arm([0.3 * sA, 0.2], [0.72 * sA, 0.0], true, 1.6); look = between(t, W.warung0 - 0.4, W.warung0 + 0.5) ? sA : sD; } }
  else if (t < GO) { mood = "worry"; }
  else { mood = "worry"; look = view.side(CAR); }
  return { pose, mood, look, lookY, sweat, tear: 0, blink: bl, faceShift: 0, phoneHand };
}

// ------------------------------------------------------------------ ARMAN (in the back seat, the end)
export function actPen(P, t, k, view, ctx) {
  let pose = idlePose(P, t, 1); pose.arms = { L: arm([-0.12, 0.42], [-0.02, 0.74]), R: arm([0.12, 0.42], [0.02, 0.76]) }; pose.sy = 0.985; pose.dx = 0; pose.lean = 0;
  const mood = t < W.arman25 ? "deadpan" : "creepy";
  return { pose, mood, look: view.side(MIRROR) * 0.5, lookY: 0, sweat: 0, tear: 0, blink: false, faceShift: 0, phoneHand: null };
}
