// TAXI acting. Upright sprites: look +1 = screen right; rig "L" arm = screen-left; arm offsets relative to each shoulder.
// view.side(p): which screen side world point p is on relative to this actor (+1 right, -1 left).
import { gaitPose, idlePose, restFeet, GAITS, clamp, sm, lerp } from "./rig/motion.js";
import { W, ONBOARD_END, BACK_AGAIN } from "./taxiAnim.js";
import { PHONE, MIRROR, PASS_HIP, DRIVER_HIP } from "./taxiWorld.js";
const ease = sm;
const arm = (e, h, front = true, hr = 1.5, extra = {}) => ({ e, h, front, hr, ...extra });
const blink = (t, off) => ((t + off) % 3.3) < 0.12;
const between = (t, a, b) => t >= a && t < b;
const shake = (t, amp, f = 38) => amp * Math.sin(t * f) * Math.sin(t * f * 0.37 + 1);
const talk = (t, base, rate = 13) => (Math.sin(t * rate) + 0.4 * Math.sin(t * rate * 2.3) > 0.1 ? "talk" : base);
const AHEAD = [0.5, 1.3, -8], PASS_HEAD = [PASS_HIP[0], 1.45, PASS_HIP[2]], DRV_HEAD = [DRIVER_HIP[0], 1.33, DRIVER_HIP[2]], LWIN = [-1.6, 1.35, 0.9], RWIN = [1.6, 1.3, -0.3];

// ------------------------------------------------------------------ SOPIR (the boy's face)
export function actSopir(P, t, k, view, ctx) {
  let pose = idlePose(P, t, 1); let mood = "smile", look = view.side(AHEAD) * 0.4, lookY = 0, sweat = 0, bl = blink(t, 0.7), tear = 0;
  const wheel = { L: arm([-0.22, 0.3], [0.02, 0.5]), R: arm([0.22, 0.3], [-0.02, 0.52]) };
  pose.arms = wheel; pose.dx += 0.006 * Math.sin(t * 5.3) * (ctx.v > 1 ? 1 : 0); // the road under him
  const sP = view.side(PASS_HEAD), sG = view.side(ctx.guard || RWIN), sPh = view.side(PHONE), sM = view.side(MIRROR);
  const turnBack = (u) => { look = lerp(look, sP, u); pose.tilt = 0.1 * sP * u; pose.lean = 0.05 * sP * u; };
  if (t < W.semuanya) { // present: the radio warning
    if (t < W.jangan) { mood = "smile"; }
    else if (t < W.dia0) { mood = "worry"; look = view.side([0, 0.8, -1.2]) * 0.6; lookY = 0.4; } // eyes to the radio
    else if (t < W.sopir1) { mood = "shock"; sweat = 1; bl = false; pose.sy = 0.98; }
    else if (t < W.ia1) { mood = "shock"; sweat = 1; bl = false; pose.lean = -0.04; pose.dx += shake(t, 0.01); if (t > W.menginjak) pose.lean = 0.06; } // the stop throws him forward
    else if (t < W.tetapi) { mood = "hold"; sweat = 1.1; bl = false; turnBack(ease((t - W.ia1) / 0.5)); pose.arms = { L: wheel.L, R: arm([0.26, 0.2], [0.42, 0.1]) }; }
    else { mood = "scared"; sweat = 1.1; turnBack(1); pose.arms = { L: wheel.L, R: arm([0.26, 0.2], [0.42, 0.1]) }; }
  } else if (t < W.sepanjang) { // flashback: an ordinary night, he picks up a fare
    mood = "smile"; sweat = 0;
    const sMan = ctx.man ? view.side(ctx.man) : -1;
    if (t > W.menghentikannya - 0.3) { look = sMan; }
    if (between(t, W.pria2, W.meminta)) { mood = "smile"; pose.tilt = 0.06 * sMan; }
    else if (between(t, W.meminta, W.kota + 0.6)) { mood = t > W.desa + 0.3 && t < W.jauh + 0.5 ? "worry" : "smile"; pose.tilt = 0.06 * sMan; } // a long way
    if (t > W.kota + 0.6) look = view.side(AHEAD) * 0.4;
  } else if (t < W.saat) { // the ride
    if (t < W.bahkan) { mood = t < W.penumpang2 ? "smile" : "deadpan"; if (between(t, W.penumpang2, W.bicara + 0.6)) { look = sM; lookY = -0.6; } }
    else if (t < W.antarkan) { mood = between(t, W.ditanya - 0.1, W.ia2 - 0.1) ? talk(t, "smile") : "smile"; look = sM; lookY = -0.6; } // asks the address, eyes on the mirror
    else if (t < W.namun) { mood = "worry"; look = sM; lookY = -0.6; }
    else if (t < W.mencium) { mood = "deadpan"; }
    else if (t < W.ia3) { mood = t < W.basah + 0.3 ? "sniff" : "frown"; pose.tilt = 0.08 * Math.sin((t - W.mencium) * 3); if (t > W.basah) { look = sP; } } // sniffs: wet earth
    else { mood = "cold"; bl = false; pose.dx += shake(t, 0.012, 46); pose.arms = { L: arm([-0.16, 0.26], [0.22, 0.22]), R: arm([0.16, 0.26], [-0.22, 0.24]) }; if (t > W.mobil) pose.arms = wheel; } // shivers, rubs his arms
  } else { // the warung
    if (t < W.penjaga) { mood = "deadpan"; }
    else if (t < W.pak2) { mood = "worry"; look = sG; }
    else if (t < W.sopir4) { mood = "shock"; look = sG; bl = false; pose.lean = -0.05 * sG; }
    else if (t < W.kenapa) { mood = "frown"; look = sG; }
    else if (t < W.penjaga2) { mood = talk(t, "frown"); look = sG; }
    else if (t < W.saya) { mood = "worry"; const u = ease((t - W.menunjuk) / 0.6); look = lerp(sG, sP, u); }
    else if (t < W.sopir5) { mood = t < W.kemarin ? "worry" : "scared"; sweat = t > W.menguburkan ? 1 : 0; look = sG; bl = t < W.menguburkan && bl; }
    else if (t < W.kursi5) { mood = t < W.menoleh5 + 0.3 ? "hold" : "shock"; sweat = 1.1; bl = false; turnBack(ease((t - W.sopir5) / 0.6)); }
    else if (t < W.namun6) { mood = "shock"; sweat = 1; turnBack(1); }
    else if (t < W.ponselnya) { mood = t < W.bernapas ? "worry" : "relief"; sweat = 0.6; pose.sy = 1 + 0.03 * Math.sin(clamp((t - W.bernapas) / 0.9) * Math.PI); } // breathes out
    else if (t < W.sebuah) { mood = "shock"; look = sPh; lookY = 0.5; bl = false; }
    else if (t < W.pak7) { mood = t < W.isinya ? "worry" : "scared"; look = sPh; lookY = 0.8; sweat = t > W.kalimat ? 1 : 0.4; } // reads
    else if (t < W.saya7) { mood = "hold"; look = sPh; lookY = 0.8; sweat = 1.2; bl = false; pose.dx += shake(t, 0.006); }
    else { mood = "hold"; look = 0; lookY = 0; sweat = 1.4; bl = false; pose.dx += shake(t, 0.008); } // frozen: he feels it behind him
  }
  pose.ghost = [];
  return { pose, mood, look, lookY, sweat, tear, blink: bl && !["hold", "relief"].includes(mood), faceShift: 0 };
}

// ------------------------------------------------------------------ PENUMPANG
export function actPen(P, t, k, view, ctx) {
  let pose = idlePose(P, t, 1); let mood = "deadpan", look = view.side(LWIN), lookY = 0.3, bl = false;
  pose.arms = { L: arm([-0.12, 0.42], [-0.02, 0.74]), R: arm([0.12, 0.42], [0.02, 0.76]) }; pose.sy = 0.985; pose.dx = 0; pose.lean = 0; // hands on his knees, utterly still
  switch (k.mode) {
    case "ride": {
      pose.tilt = 0.06 * look;
      if (between(t, W.antarkan - 0.1, W.namun)) { mood = talk(t, "deadpan", 9); look = 0; lookY = 0.0; pose.tilt = 0; if (t > W.istri) { pose.hoy = -0.03; mood = between(t, W.istri, W.menunggu + 0.5) ? talk(t, "deadpan", 9) : "deadpan"; } }
      if (t >= BACK_AGAIN) { look = 0; lookY = 0; pose.tilt = -0.05; mood = t > W.saya7 + 0.2 ? "creepy" : "deadpan"; }
      if (between(t, W.semuanya - 2, W.semuanya)) look = view.side(LWIN);
      break;
    }
    case "curb": {
      look = view.side(ctx.carFront || [0, 1, -3]);
      if (between(t, W.pria - 0.2, W.pinggir + 0.6)) { const u = ease((t - W.pria + 0.2) / 0.5) * (1 - ease((t - W.pinggir) / 0.6)); const s = view.side([0, 1.2, 0]); pose.arms = s > 0 ? { L: pose.arms.L, R: arm([lerp(0.12, 0.3, u), lerp(0.42, -0.15, u)], [lerp(0.02, 0.38, u), lerp(0.76, -0.5, u)]) } : { R: pose.arms.R, L: arm([lerp(-0.12, -0.3, u), lerp(0.42, -0.15, u)], [lerp(-0.02, -0.38, u), lerp(0.76, -0.5, u)]) }; } // flags the taxi down
      break;
    }
    case "window": {
      const sC = view.side(DRV_HEAD); look = sC; lookY = 0.2; pose.lean = 0.16 * sC; pose.tilt = 0.1 * sC;
      if (between(t, W.meminta - 0.05, W.kota + 0.5)) mood = talk(t, "deadpan", 10);
      break;
    }
  }
  return { pose, mood, look, lookY, sweat: 0, tear: 0, blink: bl, faceShift: 0 };
}

// ------------------------------------------------------------------ PENJAGA WARUNG
export function actJag(P, t, k, view, ctx) {
  let pose = idlePose(P, t, 1); let mood = "deadpan", look = 0, lookY = 0, sweat = 0, bl = blink(t, 1.9);
  const sC = view.side(ctx.carPt || [0, 1, 0]), sD = view.side(DRV_HEAD), sP = view.side(PASS_HEAD);
  switch (k.mode) {
    case "sit": case "stand": { look = sC; mood = t < W.penjaga ? "deadpan" : "shock"; if (t > W.penjaga) { bl = false; pose.arms = { L: arm([-0.2, 0.3], [-0.3, 0.55]), R: arm([0.2, 0.3], [0.3, 0.55]) }; } break; }
    case "run": { pose = gaitPose(P, GAITS.run, k.gu ?? 0, k.vW ?? 0, view.fd, view.sideK, 1.0); mood = "shout"; look = view.fd; const wave = Math.sin(t * 9); if (view.fd > 0) pose.arms.R = arm([0.3, -0.1], [0.5 + 0.1 * wave, -0.5]); else pose.arms.L = arm([-0.3, -0.1], [-0.5 - 0.1 * wave, -0.5]); sweat = 0.6; break; }
    case "window": {
      look = sD; pose.lean = 0.1 * sD;
      const wave = { L: arm([-0.32, 0.0], [-0.5, -0.3 + 0.12 * Math.sin(t * 11)]), R: arm([0.32, 0.0], [0.5, -0.3 + 0.12 * Math.sin(t * 11 + 1)]) };
      if (t < W.sopir4) { mood = t < W.siapa ? "shout" : talk(t, "shout", 12); pose.arms = wave; sweat = 1; bl = false; if (t > W.siapa) { pose.arms = { L: wave.L, R: arm([0.2, 0.3], [0.3, 0.55]) }; mood = "shout"; } }
      else if (t < W.penjaga2) { mood = "scared"; sweat = 0.8; }
      else if (t < W.saya) { mood = "scared"; sweat = 1; bl = false; pose.dx += shake(t, 0.012, 44); look = sP; const u = ease((t - W.menunjuk) / 0.4); const s = sP; pose.arms = s > 0 ? { L: pose.arms.L, R: arm([lerp(0.12, 0.34, u), lerp(0.42, -0.04, u)], [lerp(0.1, 0.78, u), lerp(0.8, -0.3, u)], true, 1.7) } : { R: pose.arms.R, L: arm([lerp(-0.12, -0.34, u), lerp(0.42, -0.04, u)], [lerp(-0.1, -0.78, u), lerp(0.8, -0.3, u)], true, 1.7) }; } // trembles, points at the back seat
      else if (t < W.sopir5) { mood = talk(t, t < W.kemarin ? "worry" : "scared", 12); sweat = 1; pose.dx += shake(t, 0.006, 44); if (between(t, W.kenal, W.dia)) look = sP; }
      else { mood = "scared"; look = sP; sweat = 1; }
      break;
    }
  }
  return { pose, mood, look, lookY, sweat, tear: 0, blink: bl, faceShift: 0 };
}
