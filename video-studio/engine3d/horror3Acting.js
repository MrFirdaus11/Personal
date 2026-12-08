// HORROR part 3 acting.
// Upright sprites: look +1 = screen right, rig "L" arm = screen-left; arm offsets are relative to each shoulder (not mirrored).
// Lying sprites (rolled 90deg, head to screen-left): look +1 = screen up, lookY +1 = screen right (feet side), rig +x = screen up.
// view.side(p): which screen side the world point p is on relative to this actor (+1 right, -1 left).
import { gaitPose, idlePose, restFeet, GAITS, clamp, sm, lerp } from "./rig/motion.js";
import { W, MOM1, MOM0, FIG0, FIG1, KID_NEAR } from "./horror3Anim.js";
const ease = sm;
const arm = (e, h, front = true, hr = 1.4, extra = {}) => ({ e, h, front, hr, ...extra });
const blink = (t, off) => ((t + off) % 3.1) < 0.12;
const between = (t, a, b) => t >= a && t < b;
const shake = (t, amp, f = 38) => amp * Math.sin(t * f) * Math.sin(t * f * 0.37 + 1);
const PALE = "#c9c4bd";
const DOOR_PT = [3.2, 1.2, -1.0];

// ------------------------------------------------------------------ KID
export function actKid(P, t, k, view) {
  const rest = restFeet(P); let pose = idlePose(P, t, 1); let mood = "scared", look = 0, lookY = 0, sweat = 0, tear = 0, bl = blink(t, 0.4); const ghost = [];
  const side = { L: arm([-0.14, 0.3], [-0.06, 0.5]), R: arm([0.14, 0.3], [0.06, 0.5]) };
  switch (k.mode) {
    case "under": {
      pose.arms = { L: arm([-0.1, 0.34], [-0.06, 0.66]), R: arm([0.1, 0.34], [0.06, 0.66]) }; pose.feet = rest.map((f) => ({ x: f.x * 0.5, y: 0, kd: 1 })); tear = 1; lookY = -0.4;
      if (t < W.menggigit - 0.1) { mood = "covered"; bl = false; ghost.push({ target: "mouth", from: [0.6, -0.8], r: 0.15, skin: PALE, squeeze: 0.5, dx: 0, dy: -0.01 }); }
      else if (t < W.menggigit + 0.25) { mood = "angry"; ghost.push({ target: "mouth", from: [0.6, -0.8], r: 0.15, skin: PALE, squeeze: 0.9, dx: 0.0, dy: -0.04 }); pose.dx = shake(t, 0.02); } // bites
      else if (t < W.mulutnya + 0.5) { mood = "angry"; lookY = -1; pose.dx = shake(t, 0.01); }
      else { mood = "pant"; lookY = 1; look = 0.3; }
      break;
    }
    case "crawlOut": { const c = Math.sin(t * 13); mood = "pant"; lookY = 1; tear = 0.8; pose.arms = { L: arm([-0.32, 0.16], [-0.5, 0.26 + 0.1 * c]), R: arm([0.32, 0.16], [0.5, 0.26 - 0.1 * c]) }; pose.feet = rest.map((f, i) => ({ x: f.x * 0.5 + 0.08 * Math.sin(t * 13 + i * 3), y: 0, kd: i ? 1 : -1 })); break; }
    case "rise": { mood = "pant"; tear = 0.8; pose.arms = { L: arm([-0.3, 0.2], [-0.45, 0.42]), R: arm([0.3, 0.2], [0.45, 0.42]) }; look = 0.6; break; }
    case "run": { pose = gaitPose(P, GAITS.run, k.gu ?? 0, k.vW ?? 0, view.fd, view.sideK, 1.0); mood = "pant"; look = view.fd; tear = 0.8; break; }
    case "reach": case "hall": {
      const sM = view.side(k.mode === "reach" || t < W.mundur ? MOM0 : MOM1), sD = view.side(DOOR_PT), sF = view.side(t < W.namun2 ? FIG0 : FIG1);
      if (k.mode === "reach") { pose = gaitPose(P, GAITS.walk, k.gu ?? 0, k.vW ?? 0, view.fd, view.sideK, 0.8); }
      look = sM; tear = 0.6;
      const reachOut = { L: arm([sM * 0.25 - 0.05, 0.12], [sM * 0.6, 0.02]), R: arm([sM * 0.25 + 0.05, 0.12], [sM * 0.6, 0.04]) };
      if (t < W.nak) { mood = "worry"; }
      else if (t < W.namun) { mood = "smile"; tear = 0.4; }
      else if (t < W.mundur) { mood = "smile"; pose.arms = reachOut; tear = 0.4; }
      else if (t < W.jangan) { const u = ease((t - W.mundur) / 0.8); mood = t < W.ketakutan ? "worry" : "shock"; pose.arms = { L: arm(reachOut.L.e.map((v, i) => lerp(v, side.L.e[i], u)), reachOut.L.h.map((v, i) => lerp(v, side.L.h[i], u))), R: arm(reachOut.R.e.map((v, i) => lerp(v, side.R.e[i], u)), reachOut.R.h.map((v, i) => lerp(v, side.R.h[i], u))) }; }
      else if (t < W.terdiam) { mood = "shock"; }
      else if (t < W.ibu) { mood = "hold"; bl = false; }
      else if (t < W.ibunya2) { mood = "worry"; tear = 1; pose.arms = { L: side.L, R: arm([0.02, 0.22], [-0.3, 0.14]) }; pose.tilt = 0.06 * sM; } // hand on his chest: "ini aku"
      else if (t < W.foto2) { mood = "worry"; tear = 1; }
      else if (t < W.meninggal) { mood = "worry"; tear = 1; lookY = 0.5; } // looks at the photo
      else if (t < W.sejak) { mood = "shock"; tear = 1; bl = false; }
      else if (t < W.menggeleng) { mood = "worry"; tear = 1; }
      else if (t < W.tetapi) { mood = "scared"; tear = 1; if (t < W.percaya + 0.4) pose.tilt = 0.13 * Math.sin((t - W.menggeleng) * 10); } // shakes his head
      else if (t < W.suara) { mood = "worry"; tear = 0.8; }
      else if (t < W.menoleh) { mood = "hold"; tear = 0.8; look = lerp(sM, sD, ease((t - W.suara) / 0.5)); bl = false; } // the voice from the room
      else if (t < W.wajahnya) { mood = "scared"; look = sD; sweat = 1; pose.tilt = 0.08 * sD; }
      else if (t < W.namun2) { mood = "shock"; look = sF; sweat = 1.2; bl = false; }
      else if (t < W.menyentuh) { mood = "hold"; look = sF; sweat = 1.2; pose.dx = shake(t, 0.01); bl = false; } // frozen
      else { mood = "shock"; look = sF; sweat = 1.4; pose.sy = 0.97; bl = false; ghost.push({ target: "shoulder", side: sF, from: [sF * 0.7, -0.6], r: 0.14, skin: PALE, squeeze: clamp((t - W.menyentuh) / 0.4) * 0.6 }); }
      break;
    }
    case "bed": {
      pose.arms = side; bl = false; tear = 0; // lying: look +1 = up (toward her), lookY +1 = screen right
      if (between(t, W.mengusap, W.sampai)) ghost.push({ target: "hair", from: [0.75, 0.55], r: 0.15, skin: "#d6a27c", squeeze: 0.1, dx: 0.0, dy: 0.04 * Math.sin(t * 3.2) });
      if (t < W.terbangun) { mood = "sleep"; }
      else if (t < W.terbangun + 1.2) { mood = "shock"; look = 0.3; lookY = 0; pose.sy = 1.02; } // gasps awake
      else if (t < W.tersenyum2) { mood = "worry"; look = 0.8; lookY = 0.5; bl = blink(t, 0.4); }
      else if (t < W.mimpi + 0.4) { mood = "smile"; look = 0.8; lookY = 0.5; bl = blink(t, 0.4); }
      else if (t < W.karena) { mood = "sleep"; }
      else if (t < W.lalu3) { mood = "hold"; look = 0.5; lookY = 0.4; }
      else { mood = "scared"; look = -1; lookY = 0.3; sweat = 1; } // down: under the bed
      break;
    }
  }
  pose.ghost = ghost;
  return { pose, mood, look, lookY, sweat, tear, blink: bl && !["sleep", "covered", "hold"].includes(mood), faceShift: 0 };
}

// ------------------------------------------------------------------ MOTHER (the real one)
export function actMom(P, t, k, view) {
  let pose = idlePose(P, t, 1); let mood = "worry", look = 0, lookY = 0, tear = 1, bl = blink(t, 1.3);
  const sK = view.side(KID_NEAR), sD = view.side(DOOR_PT);
  const hug = { L: arm([-0.12, 0.38], [-0.02, 0.62]), R: arm([0.12, 0.38], [0.02, 0.62]) };
  const handMouth = { L: arm([-0.08, 0.2], [0.24, -0.38], true, 1.7), R: hug.R };
  const photo = { L: arm([-0.05, 0.28], [0.2, 0.16]), R: arm([0.05, 0.28], [-0.2, 0.16]) };
  look = sK;
  switch (k.mode) {
    case "back": { pose = gaitPose(P, GAITS.walk, k.gu ?? 0, k.vW ?? 0, -view.fd, view.sideK, 0.8); mood = "scared"; pose.arms = { L: arm([-0.2, 0.1], [-0.05, -0.2]), R: arm([0.2, 0.1], [0.05, -0.2]) }; break; }
    case "hall": {
      const sob = 1 + 0.02 * Math.sin(t * 9);
      if (t < W.nak) { mood = "worry"; pose.arms = hug; pose.sy = sob; }
      else if (t < W.perempuan) { mood = t < W.namun ? "pant" : "worry"; pose.arms = { L: arm([-0.32, 0.12], [-0.62, 0.0]), R: arm([0.32, 0.12], [0.62, 0.0]) }; } // "cepat ke sini!" arms open
      else if (t < W.jangan) { mood = "scared"; pose.arms = { L: arm([-0.2, 0.1], [-0.05, -0.2]), R: arm([0.2, 0.1], [0.05, -0.2]) }; pose.lean = -0.06 * sK; }
      else if (t < W.anak2) { mood = "shout"; pose.arms = { L: hug.L, R: arm([sK * 0.3, 0.06], [sK * 0.66, -0.1], true, 1.8) }; } // "jangan mendekat!"
      else if (t < W.ibunya2) { mood = "scared"; pose.arms = hug; }
      else if (t < W.lalu) { mood = "pant"; pose.arms = handMouth; pose.sy = 1 + 0.035 * Math.sin(t * 10); bl = false; } // cries harder
      else if (t < W.anak3) { const u = ease((t - W.lalu - 0.3) / 0.8); mood = "worry"; pose.arms = { L: arm(hug.L.e.map((v, i) => lerp(v, photo.L.e[i], u)), hug.L.h.map((v, i) => lerp(v, photo.L.h[i], u))), R: arm(hug.R.e.map((v, i) => lerp(v, photo.R.e[i], u)), hug.R.h.map((v, i) => lerp(v, photo.R.h[i], u))) }; if (u > 0.05) pose.photo = { k: 0.6 + 0.4 * u, tilt: -6 * sK }; pose.sy = sob; lookY = 0.2; }
      else if (t < W.tetapi) { mood = "worry"; pose.arms = hug; pose.sy = sob; }
      else if (t < W.suara) { mood = "worry"; pose.arms = hug; }
      else if (t < W.ibunya3) { mood = "scared"; look = sD; pose.arms = between(t, W.sosok, W.ibunya3) ? handMouth : hug; bl = false; tear = 0.8; }
      else if (t < W.bahunya) { mood = "shout"; look = sK; pose.arms = { L: hug.L, R: arm([sK * 0.32, 0.04], [sK * 0.7, -0.08], true, 1.8) }; pose.lean = 0.08 * sK; } // "JANGAN BIARKAN DIA MENYENTUHMU!"
      else { mood = "shock"; }
      break;
    }
    case "sitBed": { // beside him on the bed edge, stroking his hair (he is to her screen-left)
      tear = 0; pose.feet = restFeet(P).map((f, i) => ({ x: f.x * 0.7, y: 0.02 + 0.015 * Math.sin(t * 1.3 + i * 2), kd: i ? 1 : -1 }));
      const st = Math.sin(t * 3.2); const stroke = { L: arm([-0.36, 0.06], [-0.78 + 0.05 * st, -0.04 + 0.03 * st]), R: arm([0.22, 0.4], [0.12, 0.7]) };
      pose.arms = stroke; look = -1; lookY = 0.6; mood = "smile"; pose.lean = -0.08;
      if (t < W.mengusap) { mood = "worry"; pose.arms = { L: arm([-0.3, 0.3], [-0.45, 0.55]), R: stroke.R }; }
      else if (t < W.sampai) { mood = "smile"; }
      else if (t < W.karena) { mood = "whisper"; pose.lean = -0.2; pose.tilt = -0.14; bl = false; } // leans down to his ear
      else if (t < W.lalu3) { mood = "whisper"; pose.lean = -0.2; pose.tilt = -0.14; look = 0.6; bl = false; } // glances at the door
      else { mood = "deadpan"; pose.lean = -0.1; look = -0.6; }
      break;
    }
  }
  return { pose, mood, look, lookY, sweat: 0, tear, blink: bl && mood !== "whisper", faceShift: 0 };
}

// ------------------------------------------------------------------ PALE ONE (under the bed; then behind the door)
export function actPale(P, t, k, view) {
  let pose = idlePose(P, t, 1); let mood = "deadpan", look = 0, lookY = 1, bl = false;
  if (k.mode === "under") {
    pose.arms = { L: arm([-0.3, 0.2], [-0.35, 0.36]), R: arm([0.3, 0.2], [0.35, 0.36]) }; pose.feet = restFeet(P).map((f) => ({ x: f.x * 0.5, y: 0, kd: 1 }));
    if (t < W.menggigit) { mood = "deadpan"; }
    else if (t < W.merangkak) { mood = "angry"; pose.dx = shake(t, 0.015); lookY = 1; } // bitten
    else { mood = "creepy"; lookY = 1; look = 0.3; }
  } else return actFig(P, t, k, view);
  return { pose, mood, look, lookY, sweat: 0, blink: bl, faceShift: 0 };
}
// the thing at the door (pale mother's body; with his face once it changes)
export function actFig(P, t, k, view) {
  let pose = idlePose(P, t, 1); let mood = "deadpan", look = view.side(KID_NEAR), bl = false;
  const behind = { L: arm([-0.1, 0.4], [-0.05, 0.8], false), R: arm([0.1, 0.4], [0.05, 0.8], false) }; pose.arms = behind;
  const sK = view.side(KID_NEAR);
  switch (k.mode) {
    case "door": { pose.lean = 0.12 * sK; pose.tilt = 0.22 * sK; if (t > W.wajah) mood = "creepy"; break; } // peeks out from behind the door
    case "walk": { pose = gaitPose(P, GAITS.walk, k.gu ?? 0, k.vW ?? 0, view.fd, view.sideK, 0.8); pose.arms.L = behind.L; mood = "creepy"; break; }
    case "touch": {
      mood = t > W.tersenyum ? "creepyWide" : "creepy"; pose.tilt = -0.12 * sK;
      if (t > W.lalu2) { const u = ease((t - W.lalu2) / 0.45); pose.arms = { L: behind.L, R: arm([lerp(0.1, sK * 0.34, u), lerp(0.4, 0.12, u)], [lerp(0.05, sK * 0.74, u), lerp(0.8, 0.06, u)], true, 1.5) }; if (sK < 0) pose.arms = { R: behind.R, L: arm([lerp(-0.1, -0.34, u), lerp(0.4, 0.12, u)], [lerp(-0.05, -0.74, u), lerp(0.8, 0.06, u)], true, 1.5) }; }
      break;
    }
  }
  return { pose, mood, look, lookY: 0, sweat: 0, blink: bl, faceShift: 0 };
}
// the pale boy still under the bed at the very end (lying)
export function actGhost(P, t, k, view) {
  const pose = idlePose(P, t, 1); pose.arms = { L: arm([-0.1, 0.34], [-0.06, 0.66]), R: arm([0.1, 0.34], [0.06, 0.66]) }; pose.feet = restFeet(P).map((f) => ({ x: f.x * 0.5, y: 0, kd: 1 }));
  let mood = "deadpan", look = 0, lookY = 1;
  if (t > W.ibu5) { const u = ease((t - W.ibu5) / 0.7); lookY = lerp(1, 0, u); } // turns his eyes to us
  if (t > W.masih) mood = "creepyWide";
  return { pose, mood, look, lookY, sweat: 0, blink: false, faceShift: 0 };
}
