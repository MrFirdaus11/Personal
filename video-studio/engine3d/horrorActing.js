// HORROR acting: pose + mood per mode, reactions on the VO words. Screen-space convention for billboards:
// in the rig, "L" arm is screen-left, "R" arm is screen-right; front cameras look -z so screen-left = world -x (headboard side).
import { gaitPose, idlePose, restFeet, GAITS, clamp, sm, lerp } from "./rig/motion.js";
import { W } from "./horrorAnim.js";
const ease = sm;
const arm = (e, h, front = true, hr = 1.4) => ({ e, h, front, hr });
const blink = (t, off) => ((t + off) % 3.1) < 0.12;
const between = (t, a, b) => t >= a && t < b;
const shake = (t, amp, f = 38) => amp * Math.sin(t * f) * Math.sin(t * f * 0.37 + 1);

// ------------------------------------------------------------------ KID
export function actKid(P, t, k, view) {
  const { fd, sideK } = view; const rest = restFeet(P); let pose = idlePose(P, t, 1), mood = "scared", look = 0, sweat = 0, bl = blink(t, 0.4);
  const handsMouth = { L: arm([-0.1, 0.14], [0.25, -0.27], true, 1.9), R: arm([0.1, 0.14], [-0.25, -0.29], true, 1.9) }; // hand offsets are from each shoulder: cross to the mouth
  const side = { L: arm([-0.14, 0.3], [-0.06, 0.5]), R: arm([0.14, 0.3], [0.06, 0.5]) };
  switch (k.mode) {
    case "sleepBed": { mood = "sleep"; pose.arms = side; bl = false; if (t > 3.6) { mood = t < 4.0 ? "sleep" : "worry"; } pose.sy = 1 + 0.01 * Math.sin(t * 1.7); break; }
    case "sitUp": { mood = "worry"; pose.arms = { L: arm([-0.3, -0.02], [-0.1, -0.2]), R: side.R }; look = -0.4; break; } // rubs an eye
    case "sitBed": {
      pose.arms = side; look = -0.7; mood = "worry";
      if (t < 6.0) { mood = t < 5.4 ? "worry" : "smile"; pose.arms = { L: arm([-0.3, -0.02], [-0.1, -0.22]), R: side.R }; look = -0.2; }
      else if (t < 11.0) { mood = "worry"; pose.tilt = -0.12 * ease((t - 6.2) / 0.6); }
      else { mood = "scared"; pose.tilt = -0.08; pose.sy = 1 - 0.02 * ease((t - 11.0) / 0.4); }
      break;
    }
    case "hop": { const u = k.u; mood = "worry"; pose.arms = { L: arm([-0.4, -0.1], [-0.55, -0.3]), R: arm([0.4, -0.1], [0.55, -0.3]) }; pose.feet = rest.map((f, i) => ({ x: f.x, y: u < 0.85 ? 0.12 : 0, kd: i ? 1 : -1 })); if (u > 0.85) { pose.sy = 0.86; pose.sx = 1.07; } look = 0; break; }
    case "lieDown": { mood = "worry"; pose.arms = { L: arm([-0.3, 0.2], [-0.45, 0.42]), R: arm([0.3, 0.2], [0.45, 0.42]) }; pose.feet = rest.map((f, i) => ({ x: f.x * 0.6, y: 0, kd: i ? 1 : -1 })); look = 0.3; break; }
    case "rollUnder": { mood = "worry"; pose.arms = { L: arm([-0.32, 0.16], [-0.5, 0.26 + 0.1 * Math.sin(t * 12)]), R: arm([0.32, 0.16], [0.5, 0.26 - 0.1 * Math.sin(t * 12)]) }; pose.feet = rest.map((f, i) => ({ x: f.x * 0.5 + 0.08 * Math.sin(t * 12 + i * 3), y: 0, kd: i ? 1 : -1 })); look = 0.5; break; }
    case "under1": {
      pose.arms = { L: arm([-0.3, 0.2], [-0.35, 0.36]), R: arm([0.3, 0.2], [0.35, 0.36]) }; pose.feet = rest.map((f, i) => ({ x: f.x * 0.5, y: 0, kd: i ? 1 : -1 }));
      if (t < 17.8) { mood = "worry"; look = 0.6; }
      else if (t < 19.8) { mood = "smirk"; look = 0.4; pose.tilt = 0.06; }
      else if (t < 22.4) { mood = "deadpan"; look = 0.9 * Math.sin((t - 19.8) * 1.4); } // rolls his eyes
      else if (t < 23.4) { mood = "laugh"; pose.sy = 1 + 0.03 * Math.sin(t * 22); } // silent chuckle at "bercanda"
      else { mood = t < 24.0 ? "smirk" : "sleep"; }
      break;
    }
    case "under2": {
      pose.arms = { L: arm([-0.3, 0.2], [-0.35, 0.36]), R: arm([0.3, 0.2], [0.35, 0.36]) }; pose.feet = rest.map((f, i) => ({ x: f.x * 0.5, y: 0, kd: i ? 1 : -1 }));
      if (t < 26.5) { mood = "sleep"; bl = false; }
      else if (t < 29.7) { mood = "worry"; look = 1; } // footsteps: eyes toward the door (feet side, screen right)
      else if (t < 35.8) { mood = "scared"; look = 0.9; pose.dx = shake(t, 0.006); }
      else if (t < 50.6) { mood = "covered"; pose.arms = handsMouth; look = between(t, 41.5, 47.9) ? 1 : 0.6; pose.dx = shake(t, 0.008); }
      else if (t < 54.7) { mood = "covered"; pose.arms = handsMouth; look = -0.9; } // listens to the pale mother (behind him)
      else if (t < 56.2) { mood = "scared"; look = -0.3; pose.dx = shake(t, 0.03); pose.tilt = shake(t + 1, 0.05); sweat = 1; } // "gemetar"
      else if (t < 58.8) { const u = ease((t - 56.3) / 2.3); mood = "scared"; look = lerp(-0.3, 1, u); pose.tilt = 0.18 * u; pose.dx = shake(t, 0.01); sweat = 1; } // slowly turns to the door
      else { mood = "scared"; look = 1; pose.tilt = 0.18; pose.dx = shake(t, 0.012); sweat = 1.2; if (t > 64.9) look = lerp(1, -0.9, ease((t - 64.9) / 0.6)); }
      break;
    }
  }
  return { pose, mood, look, sweat, blink: bl && !["sleep", "covered"].includes(mood), faceShift: 0 };
}

// ------------------------------------------------------------------ MOTHER (wakes him; later the smiling one at the door)
export function actMom(P, t, k, view) {
  const { fd, sideK } = view; const rest = restFeet(P); let pose = idlePose(P, t, 1), mood = "worry", look = 0, sweat = 0;
  switch (k.mode) {
    case "kneel": {
      look = -0.8; pose.lean = -0.1;
      if (t < 5.1) { const sh = Math.sin(t * 16) * (t < 4.4 ? 1 : 0); mood = "smile"; pose.arms = { L: arm([-0.34, 0.06], [-0.74 + 0.04 * sh, 0.02]), R: arm([0.12, 0.38], [0.06, 0.76]) }; }
      else if (t < 6.4) { mood = "whisper"; pose.arms = { L: arm([-0.12, 0.38], [-0.06, 0.76]), R: arm([0.14, 0.12], [-0.3, -0.45], true, 1.5) }; } // finger to lips
      else if (t < 11.0) { mood = "whisper"; pose.lean = -0.2; pose.tilt = -0.1; pose.arms = { L: arm([-0.3, 0.1], [-0.55, 0.12]), R: arm([0.12, 0.38], [0.06, 0.76]) }; }
      else { mood = "worry"; pose.lean = -0.16; pose.tilt = -0.06; pose.arms = { L: arm([-0.32, 0.2], [-0.62, 0.48]), R: arm([0.12, 0.38], [0.06, 0.76]) }; } // points down: under the bed
      break;
    }
    case "rise": { mood = "worry"; look = -0.5; break; }
    case "stepBack": { pose = gaitPose(P, GAITS.walk, k.gu ?? 0, k.vW ?? 0, fd, sideK, 0.8); mood = "worry"; look = -0.8; break; }
    case "point": { mood = t < 15.9 ? "worry" : "smile"; look = -0.9; pose.arms = { L: arm([-0.34, 0.24], [-0.6, 0.62]), R: arm([0.12, 0.38], [0.06, 0.76]) }; if (t > 15.9) pose.arms.L = arm([-0.12, 0.38], [-0.06, 0.76]); break; }
    case "walk": { pose = gaitPose(P, GAITS.walk, k.gu ?? 0, k.vW ?? 0, fd, sideK, 0.8); mood = "deadpan"; look = between(t, 18.0, 19.0) ? -fd : fd * 0.4; break; }
    case "door": { // the smiling one in the doorway
      mood = "creepy"; look = -0.6; pose.arms = { L: arm([-0.1, 0.4], [-0.05, 0.8], false), R: arm([0.1, 0.4], [0.05, 0.8], false) };
      if (t > W.sayang2) { const u = ease((t - W.sayang2) / 1.2); pose.tilt = -0.32 * u; pose.lean = -0.08 * u; }
      if (t > W.kenapa) { const u = ease((t - W.kenapa) / 1.0); pose.sy = 1 - 0.05 * u; pose.lean = -0.08 - 0.1 * u; }
      return { pose, mood, look, sweat, blink: false, faceShift: 0 };
    }
  }
  return { pose, mood, look, sweat, blink: blink(t, 1.3), faceShift: fd * 0.03 * sideK };
}

// ------------------------------------------------------------------ PALE MOTHER
export function actPale(P, t, k, view) {
  const { fd, sideK } = view; const rest = restFeet(P); let pose = idlePose(P, t, 1), mood = "pant", look = 0, sweat = 1.2;
  switch (k.mode) {
    case "rush": { pose = gaitPose(P, GAITS.run, k.gu ?? 0, k.vW ?? 0, fd, sideK, 1.0); mood = "pant"; break; }
    case "pant": {
      const br = Math.sin(t * 11); pose.sy = 1 + 0.03 * br; pose.sx = 1 / Math.sqrt(pose.sy); pose.lean = 0.06 * fd; mood = "pant";
      pose.arms = { L: arm([-0.3, 0.3], [-0.2, 0.58]), R: arm([0.3, 0.3], [0.22, 0.6]) };
      if (between(t, 46.1, 47.4)) look = 1; else look = 0.2 * Math.sin(t * 2.5);
      break;
    }
    case "drop": { mood = "pant"; pose.arms = { L: arm([-0.32, 0.2], [-0.55, 0.42]), R: arm([0.32, 0.2], [0.55, 0.42]) }; break; }
    case "crawl": { const c = Math.sin(t * 13); mood = "pant"; pose.arms = { L: arm([-0.34, 0.14], [-0.6, 0.2 + 0.12 * c]), R: arm([0.34, 0.14], [0.6, 0.2 - 0.12 * c]) }; pose.feet = rest.map((f, i) => ({ x: f.x * 0.6 + 0.1 * Math.sin(t * 13 + i * 3), y: 0, kd: i ? 1 : -1 })); break; }
    case "underP": {
      pose.arms = { L: arm([-0.3, 0.2], [-0.35, 0.36]), R: arm([0.3, 0.2], [0.35, 0.36]) }; pose.feet = rest.map((f, i) => ({ x: f.x * 0.5, y: 0, kd: i ? 1 : -1 }));
      if (t < W.jangan2) { mood = "pant"; look = 1; }
      else if (t < 54.5) { mood = "whisper"; look = 1; sweat = 1; } // whispering to the boy (he is toward the camera / feet side)
      else if (t < 64.9) { mood = "scared"; look = 1; sweat = 1; }
      else { mood = "deadpan"; look = lerp(1, 0, ease((t - 64.9) / 0.8)); sweat = 0; } // unresolved: she just stares
      pose.sy = 1 + 0.012 * Math.sin(t * 6);
      break;
    }
  }
  return { pose, mood, look, sweat, blink: blink(t, 2.1) && t < 64.9, faceShift: 0 };
}
