// HORROR part 2 acting. Lying sprites are rolled 90deg (head to screen-left), so for them:
//   eyes to screen-right (feet / doorway) = lookY +1, to screen-left (behind the head) = lookY -1, up (slats) = look +1, floor = look -1.
import { gaitPose, idlePose, restFeet, GAITS, clamp, sm, lerp } from "./rig/motion.js";
import { W } from "./horror2Anim.js";
const ease = sm;
const arm = (e, h, front = true, hr = 1.4, extra = {}) => ({ e, h, front, hr, ...extra });
const blink = (t, off) => ((t + off) % 3.1) < 0.12;
const between = (t, a, b) => t >= a && t < b;
const shake = (t, amp, f = 38) => amp * Math.sin(t * f) * Math.sin(t * f * 0.37 + 1);
const PALE = "#c9c4bd";
// pale mother's hand on the boy (drawn on his sprite; her arm comes from behind his head = rig up/right)
const gripArm = (sq) => ({ target: "R", from: [0.5, -0.75], r: 0.14, skin: PALE, squeeze: sq, dx: 0.02, dy: 0.0 });
const coverMouth = (sq = 0.2) => ({ target: "mouth", from: [0.6, -0.8], r: 0.15, skin: PALE, squeeze: sq, dx: 0.0, dy: -0.01 });

// ------------------------------------------------------------------ KID (under the bed the whole time)
export function actKid(P, t, k, view) {
  const rest = restFeet(P); const pose = idlePose(P, t, 1);
  pose.arms = { L: arm([-0.1, 0.34], [-0.06, 0.66]), R: arm([0.1, 0.34], [0.06, 0.66]) }; pose.feet = rest.map((f) => ({ x: f.x * 0.5, y: 0, kd: 1 }));
  let mood = "scared", look = 0, lookY = 1, sweat = 0.8, tear = 0, bl = blink(t, 0.4); const ghost = [];
  const grip = between(t, W.tangan - 0.1, W.menutup - 0.15) || between(t, W.padam, W.tangan2 - 0.1);
  const sq = between(t, W.cengkeram, W.sakit + 0.6) || t > W.cengkeraman ? 1 : 0.25;
  if (t < W.membeku - 0.1) { mood = "scared"; lookY = 1; }
  else if (t < W.tangan - 0.1) { mood = "hold"; lookY = 1; bl = false; } // freezes
  else if (t < W.jangan) { mood = "scared"; lookY = lerp(1, 0.2, ease((t - W.tangan) / 0.5)); look = 0.5; pose.dx = shake(t, 0.008); sweat = 1.2; } // it hurts
  else if (t < W.namun) { mood = "scared"; lookY = -1; } // listens to her whisper
  else if (t < W.menoleh - 0.1) { mood = "scared"; lookY = 1; }
  else if (t < W.dua1) { mood = "scared"; lookY = Math.sin((t - W.menoleh) * 7) > 0 ? 1 : -1; pose.tilt = 0.06 * lookY; } // looks from one to the other
  else if (t < W.hampir) { mood = "scared"; lookY = between(t, W.dua1, W.wajah + 0.35) || between(t, W.dua2, W.suara + 0.35) ? -1 : 1; }
  else if (t < W.menutup - 0.15) { mood = "worry"; lookY = 1; tear = ease(clamp((t - W.hampir) / 1.2)); bl = false; } // about to cry
  else if (t < W.tiba) { mood = "covered"; lookY = -0.6; tear = 1; bl = false; }
  else if (t < W.terdengar) { mood = "scared"; lookY = Math.sin(t * 2) ; tear = 1; }
  else if (t < W.kasur) { mood = "scared"; lookY = 1; tear = 0.8; pose.dx = shake(t, 0.006); }
  else if (t < W.kalau) { mood = "scared"; look = 1; lookY = 0; tear = 0.8; pose.dx = shake(t, 0.008); } // the bed creaks above him
  else if (t < W.menunduk - 0.05) { mood = "scared"; look = 1; lookY = 0; tear = 0.6; }
  else if (t < W.berusaha - 0.1) { mood = "scared"; look = -1; lookY = 0.2; tear = 0.6; } // looks down at the floor
  else if (t < W.lalu2) { mood = "scared"; look = -0.4; lookY = -0.6; tear = 0.8; pose.dx = shake(t, 0.03, 24); sweat = 1.4; } // tries to pull his hand away
  else if (t < W.menahan - 0.1) { mood = t > W.nak2 ? "shock" : "scared"; look = 0.5; lookY = -0.3; tear = 0.8; }
  else if (t < W.jika) { mood = "hold"; look = 0; lookY = 0; tear = 0.8; bl = false; pose.sy = 1.02; } // holds his breath
  else if (t < W.dan) { mood = "scared"; lookY = -1; tear = 1; bl = false; }
  else if (t < W.tangan2 - 0.1) { mood = "shock"; look = 0; lookY = 0; tear = 1; } // about to scream
  else { mood = "covered"; look = 0; lookY = -0.4; tear = 1; bl = false; }
  if (grip) ghost.push(gripArm(sq));
  if (between(t, W.menutup - 0.15, W.tiba) || t >= W.tangan2 - 0.1) ghost.push(coverMouth(t > W.tangan2 ? 0.5 : 0.2));
  pose.ghost = ghost;
  return { pose, mood, look, lookY, sweat, tear, blink: bl && !["covered", "hold"].includes(mood), faceShift: 0 };
}

// ------------------------------------------------------------------ THE ONE FROM THE DOORWAY (then the sitter on the bed)
export function actMom(P, t, k, view) {
  const { fd, sideK } = view; let pose = idlePose(P, t, 1), mood = "creepy", look = -0.6, lookY = 0, bl = false;
  const behind = { L: arm([-0.1, 0.4], [-0.05, 0.8], false), R: arm([0.1, 0.4], [0.05, 0.8], false) };
  switch (k.mode) {
    case "door": {
      pose.arms = behind; pose.tilt = -0.32; pose.lean = -0.08;
      if (t > W.tersenyum) mood = "creepyWide";
      if (between(t, W.nak - 0.2, W.mencarimu + 0.9)) { const b = Math.sin((t - W.nak) * 7); pose.arms = { L: behind.L, R: arm([0.22, 0.12], [0.1 - 0.08 * b, -0.12 + 0.05 * b]) }; pose.tilt = -0.2; } // beckons: "kemarilah"
      if (between(t, W.mengangkat - 0.1, W.ibunya)) { const u = ease((t - W.mengangkat + 0.1) / 0.6); pose.arms = { L: behind.L, R: arm([lerp(0.1, 0.36, u), lerp(0.4, 0.1, u)], [lerp(0.05, 0.42, u), lerp(0.8, -0.38, u)], true, 1.7, { bracelet: true }) }; pose.tilt = -0.18; look = 0.3; } // shows the bracelet
      if (t > W.ibunya) { pose.arms = behind; pose.tilt = -0.32; }
      if (t > W.tiba) look = -0.2;
      break;
    }
    case "walk": { pose = gaitPose(P, GAITS.walk, k.gu ?? 0, k.vW ?? 0, fd, sideK, 0.8); mood = "deadpan"; look = fd * 0.4; bl = blink(t, 1.3); break; }
    case "sitDown": case "sit": { pose.arms = { L: arm([-0.28, 0.4], [-0.18, 0.72]), R: arm([0.28, 0.4], [0.18, 0.72]) }; mood = "creepy"; look = 0; lookY = 0.8; pose.lean = 0.12; // looks down at the bed edge
      const rest = restFeet(P); pose.feet = rest.map((f, i) => ({ x: f.x * 0.7, y: 0.02 + 0.015 * Math.sin(t * 1.3 + i * 2), kd: i ? 1 : -1 })); break; }
  }
  return { pose, mood, look, lookY, sweat: 0, blink: bl, faceShift: 0 };
}

// ------------------------------------------------------------------ PALE MOTHER (holding him under the bed)
export function actPale(P, t, k, view) {
  const rest = restFeet(P); const pose = idlePose(P, t, 1);
  pose.arms = { L: arm([-0.3, 0.2], [-0.35, 0.36]), R: arm([0.3, 0.2], [0.35, 0.36]) }; pose.feet = rest.map((f) => ({ x: f.x * 0.5, y: 0, kd: 1 }));
  let mood = "scared", look = 0, lookY = 1, sweat = 1, bl = blink(t, 2.1);
  if (t < W.jangan) { mood = "pant"; lookY = 1; }
  else if (t < W.namun) { mood = "whisper"; lookY = 1; } // "jangan lihat dia"
  else if (t < W.ibunya) { mood = "scared"; lookY = 1; look = 0.4; }
  else if (t < W.dia) { mood = "pant"; lookY = 1; }
  else if (t < W.tiba) { mood = "whisper"; lookY = 1; pose.tilt = 0.05; } // "jangan jawab!"
  else if (t < W.kalau) { mood = "scared"; look = 1; lookY = 0.3; }
  else if (t < W.jika) { mood = "deadpan"; look = 0; lookY = 1; sweat = 0; bl = false; } // no more acting: she just stares at him
  else if (t < W.memeluknya) { const u = ease((t - W.jika) / 2.0); mood = "deadpan"; look = 0; lookY = lerp(1, 0, u); sweat = 0; bl = false; } // turns her eyes to us
  else { mood = "creepyWide"; look = 0; lookY = 0; sweat = 0; bl = false; }
  pose.sy = 1 + 0.012 * Math.sin(t * 6);
  return { pose, mood, look, lookY, sweat, blink: bl, faceShift: 0 };
}
