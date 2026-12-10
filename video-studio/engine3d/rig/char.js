// Parametric 2D "premium stick" character builder -> SVG string.
// Units: everything relative to head width W. y grows DOWN, ground line is y=0 (feet), body goes to negative y.
const INK = "#1d1418";
const f = (n) => (Math.round(n * 10) / 10).toString();

// ---------- colour helpers ----------
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = (r) => "#" + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lighten = (c, t) => mix(c, "#ffffff", t);
const darken = (c, t) => mix(c, "#0a0620", t);

// ---------- geometry helpers ----------
// Catmull-Rom -> cubic bezier path through points
function spline(pts, closed = true, k = 1) {
  const n = pts.length; let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  const P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6 * k, p1[1] + (p2[1] - p0[1]) / 6 * k];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6 * k, p2[1] - (p3[1] - p1[1]) / 6 * k];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + (closed ? "Z" : "");
}
const poly = (pts) => "M" + pts.map((p) => `${f(p[0])},${f(p[1])}`).join(" L") + "Z";

// ---------- main builder ----------
export function buildCharacter(P, uid = "c") {
  const W = P.headW, H = P.headH, a = W / 2, b = H / 2;
  const lwHead = 0.034 * W, lwBody = 0.028 * W, lwLimb = 0.03 * W;
  const skin = P.skin, skinLit = lighten(skin, 0.1), skinShade = mix(darken(skin, 0.12), "#8a5fa8", 0.28);
  const defs = [], back = [], mid = [], front = [];
  const id = (n) => `${uid}_${n}`;

  // vertical layout (ground = 0)
  const shoeLift = 0.06 * W;
  const ankleY = -shoeLift;
  const torsoBottom = ankleY - P.leg;
  const torsoTop = torsoBottom - P.torsoH;
  const headBottom = torsoTop + (P.overlap ?? 0.15) * H;
  const hx = (P.headShift ?? 0) * W, hy = headBottom - b;
  const cx = 0;

  // torso profile: widths (rel W) at f = 0, .2, .5, .8, .94, 1
  const fr = [0, 0.2, 0.5, 0.8, 0.94, 1];
  const wd = P.torsoProfile.map((v) => v * W);
  const widthAt = (y) => { const t = Math.max(0, Math.min(1, (y - torsoTop) / P.torsoH)); for (let i = 0; i < fr.length - 1; i++) if (t <= fr[i + 1]) { const u = (t - fr[i]) / (fr[i + 1] - fr[i]); return wd[i] + (wd[i + 1] - wd[i]) * u; } return wd[wd.length - 1]; };
  const tp = [];
  for (let i = 0; i < fr.length; i++) tp.push([cx - wd[i] / 2, torsoTop + fr[i] * P.torsoH]);
  tp.push([cx, torsoBottom + 0.012 * W]);
  for (let i = fr.length - 1; i >= 0; i--) tp.push([cx + wd[i] / 2, torsoTop + fr[i] * P.torsoH]);
  tp.push([cx, torsoTop - 0.02 * W]);
  const torsoD = spline(tp, true);

  // ---------- gradients ----------
  const gBody = P.cloth;
  defs.push(`<linearGradient id="${id("tg")}" x1="0.1" y1="0" x2="0.95" y2="1"><stop offset="0" stop-color="${lighten(gBody, 0.16)}"/><stop offset="0.5" stop-color="${gBody}"/><stop offset="1" stop-color="${darken(gBody, 0.3)}"/></linearGradient>`);
  defs.push(`<radialGradient id="${id("sg")}" cx="0.34" cy="0.3" r="0.95"><stop offset="0" stop-color="${skinLit}"/><stop offset="0.5" stop-color="${skin}"/><stop offset="0.82" stop-color="${mix(skin, skinShade, 0.55)}"/><stop offset="1" stop-color="${skinShade}"/></radialGradient>`);
  defs.push(`<radialGradient id="${id("gs")}"><stop offset="0" stop-color="#14102a" stop-opacity="0.34"/><stop offset="0.6" stop-color="#14102a" stop-opacity="0.16"/><stop offset="1" stop-color="#14102a" stop-opacity="0"/></radialGradient>`);

  const stance = (P.stance ?? 0.22) * W + 0.3 * W;

  // ---------- pose / transforms ----------
  const pose = P.pose || {};
  const bobY = (pose.bob ?? 0) * W, bobX = (pose.dx ?? 0) * W, lean = pose.lean ?? 0, sqx = pose.sx ?? 1, sqy = pose.sy ?? 1, shear = pose.shear ?? 0;
  const pvx = cx, pvy = torsoBottom;
  const Tstr = `translate(${f(pvx + bobX)},${f(pvy + bobY)}) rotate(${f(lean * 180 / Math.PI)}) skewX(${f(shear * 180 / Math.PI)}) scale(${f(sqx)},${f(sqy)}) translate(${f(-pvx)},${f(-pvy)})`;
  const Tpt = ([x, y]) => { let px = (x - pvx) * sqx, py = (y - pvy) * sqy; px += Math.tan(shear) * py; const c = Math.cos(lean), s2 = Math.sin(lean); return [pvx + bobX + px * c - py * s2, pvy + bobY + px * s2 + py * c]; };
  const packDy = (pose.packDy ?? 0) * W;

  // ---------- extra back layers (hood, backpack) ----------
  let backUp = "";
  if (P.backLayer) backUp = `<g transform="translate(0,${f(packDy)})">${P.backLayer({ W, H, a, b, hx, hy, torsoTop, torsoBottom, widthAt, lwBody, lwLimb, lwHead, id, defs, P, f, INK, lighten, darken, spline })}</g>`;

  // ---------- legs & shoes ----------
  const legs = [];
  const feet = pose.feet;
  for (const [i, s] of [[0, -1], [1, 1]]) {
    const hip0 = [cx + s * 0.2 * wd[4], torsoBottom - 0.02 * W];
    const restAnk = [cx + s * ((P.stance ?? 0.22) * W + 0.2 * wd[4]), ankleY];
    let hip = hip0, ank = restAnk, knee, rot = 0;
    if (feet) {
      hip = Tpt(hip0); ank = [cx + feet[i].x * W, ankleY - feet[i].y * W]; rot = feet[i].rot ?? 0;
      const Lg = Math.hypot(hip0[0] - restAnk[0], hip0[1] - restAnk[1]) * 0.56;
      const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = Math.hypot(dx, dy) || 1e-6;
      if (d >= 2 * Lg * 0.999) knee = [hip[0] + dx / 2, hip[1] + dy / 2];
      else { const h = Math.sqrt(Lg * Lg - (d / 2) * (d / 2)), nx = -dy / d, ny = dx / d, kd = feet[i].kd ?? pose.kneeDir ?? s; const sg = nx * kd >= 0 ? 1 : -1; knee = [hip[0] + dx / 2 + sg * nx * h, hip[1] + dy / 2 + sg * ny * h]; }
    } else knee = [(hip[0] + ank[0]) / 2 + s * (P.knee ?? 0.02) * W, (hip[1] + ank[1]) / 2];
    legs.push(`<path d="${spline([hip, knee, ank], false)}" fill="none" stroke="${INK}" stroke-width="${f(lwLimb * 1.08)}" stroke-linecap="round" stroke-linejoin="round"/>`);
    const fd = feet ? (pose.fd ?? s) : s, srx = 0.15 * W, sry = 0.068 * W, sole = P.sole ?? "#f4f1ea";
    legs.push(`<g transform="translate(${f(ank[0])},${f(ank[1])}) rotate(${f(rot * 180 / Math.PI)})"><ellipse cx="${f(fd * 0.075 * W)}" cy="${f(0.04 * W)}" rx="${f(srx)}" ry="${f(sry)}" fill="${sole}" stroke="${INK}" stroke-width="${f(lwLimb * 0.9)}"/><ellipse cx="${f(fd * 0.075 * W)}" cy="${f(0.01 * W)}" rx="${f(srx)}" ry="${f(sry)}" fill="${P.shoe}" stroke="${INK}" stroke-width="${f(lwLimb * 0.9)}"/><path d="M${f(fd * 0.075 * W - fd * srx * 0.55)},${f(-sry * 0.35)} Q${f(fd * 0.075 * W)},${f(-sry * 0.9)} ${f(fd * 0.075 * W + fd * srx * 0.5)},${f(-sry * 0.25)}" fill="none" stroke="${lighten(P.shoe, 0.4)}" stroke-width="${f(lwLimb * 0.5)}" stroke-linecap="round" opacity="0.7"/></g>`);
  }

  // ---------- arms ----------
  const handPts = {}, elbowPts = {};
  const armSvg = (s, A, key) => {
    const sy = torsoTop + 0.2 * P.torsoH, sxp = cx + s * widthAt(sy) / 2 * 0.92;
    const e = [sxp + A.e[0] * W, sy + A.e[1] * W], h = [sxp + A.h[0] * W, sy + A.h[1] * W]; handPts[key] = Tpt(h); elbowPts[key] = e; elbowPts[key + 'h'] = h;
    // P.armRim (optional): a pale rim under the ink line, so a stick arm still reads against a night background
    const rim = P.armRim ? `<path d="${spline([[sxp, sy], e, h], false)}" fill="none" stroke="${P.armRim}" stroke-opacity="0.75" stroke-width="${f(lwLimb * 1.9)}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${f(h[0])}" cy="${f(h[1])}" r="${f(lwLimb * ((A.hr ?? 1.5) + 0.5))}" fill="${P.armRim}" fill-opacity="0.75"/>` : "";
    return rim + `<path d="${spline([[sxp, sy], e, h], false)}" fill="none" stroke="${INK}" stroke-width="${f(lwLimb * 0.92)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(lwLimb * 0.62)}" fill="${INK}"/>` +
      `<circle cx="${f(h[0])}" cy="${f(h[1])}" r="${f(lwLimb * (A.hr ?? 1.5))}" fill="${INK}"/>` +
      (A.bracelet ? `<ellipse cx="${f(e[0] + (h[0] - e[0]) * 0.8)}" cy="${f(e[1] + (h[1] - e[1]) * 0.8)}" rx="${f(lwLimb * 2.2)}" ry="${f(lwLimb * 1.3)}" fill="none" stroke="#f0c850" stroke-width="${f(lwLimb * 0.8)}"/><circle cx="${f(e[0] + (h[0] - e[0]) * 0.8 + lwLimb * 2.0)}" cy="${f(e[1] + (h[1] - e[1]) * 0.8)}" r="${f(lwLimb * 0.7)}" fill="#ff7a8a" stroke="${INK}" stroke-width="${f(lwLimb * 0.15)}"/>` : "");
  };
  const arms = pose.arms ?? P.arms ?? { L: { e: [-0.12, 0.42], h: [-0.1, 0.8] }, R: { e: [0.12, 0.42], h: [0.1, 0.8] } };
  const armBack = [], armFront = [];
  for (const [side, s] of [["L", -1], ["R", 1]]) { (arms[side].front ? armFront : armBack).push(armSvg(s, arms[side], side)); }

  const upper = [];
  upper.push(armBack.join(""));
  // ---------- torso + clothing ----------
  upper.push(`<path d="${torsoD}" fill="url(#${id("tg")})" stroke="none"/>`);
  defs.push(`<clipPath id="${id("tc")}"><path d="${torsoD}"/></clipPath>`);
  const clothCtx = { W, H, a, b, hx, hy, cx, torsoTop, torsoBottom, torsoH: P.torsoH, widthAt, lwBody, lwLimb, lwHead, id, P, INK, lighten, darken, mix, spline, poly, f, wd };
  upper.push(`<g clip-path="url(#${id("tc")})">${P.clothing ? P.clothing(clothCtx) : ""}`);
  defs.push(`<linearGradient id="${id("og")}" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stop-color="#fff" stop-opacity="0.10"/><stop offset="0.45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0a0620" stop-opacity="0.34"/></linearGradient>`);
  upper.push(`<rect x="${f(-2 * W)}" y="${f(torsoTop - W)}" width="${f(4 * W)}" height="${f(P.torsoH + 2 * W)}" fill="url(#${id("og")})"/>`);
  upper.push(`<path d="${torsoD}" fill="none" stroke="${lighten(gBody, 0.62)}" stroke-width="${f(lwBody * 1.1)}" transform="translate(${f(lwBody * 0.9)},${f(lwBody * 0.9)})" opacity="0.6"/></g>`);
  upper.push(`<path d="${torsoD}" fill="none" stroke="${INK}" stroke-width="${f(lwBody)}" stroke-linejoin="round"/>`);
  if (P.frontCloth) upper.push(P.frontCloth(clothCtx));
  if (P.neckLayer) upper.push(P.neckLayer(clothCtx, headBottom, hx));

  // ---------- head (own group: lag + tilt) ----------
  const tap = P.chinTaper ?? 0, drop = P.chinDrop ?? 0;
  const hpts = [];
  for (let i = 0; i < 32; i++) { const t = (i / 32) * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); const low = Math.max(0, s); hpts.push([hx + a * c * (1 - tap * Math.pow(low, 1.3)), hy + b * s * (1 + drop * low)]); }
  const headD = spline(hpts, true);
  defs.push(`<clipPath id="${id("hc")}"><path d="${headD}"/></clipPath>`);
  const ph = (th, k = 1) => { const s = Math.sin(th), c = Math.cos(th), low = Math.max(0, s); return [hx + k * a * c * (1 - tap * Math.pow(low, 1.3)), hy + k * b * s * (1 + drop * low)]; };
  const rad = (d) => d * Math.PI / 180;
  const hairCtx = { W, H, a, b, hx, hy, ph, rad, id, P, INK, lighten, darken, mix, spline, poly, f, lwHead };
  const hd = [];
  if (P.hairBack) hd.push(P.hairBack(hairCtx));
  hd.push(`<path d="${headD}" fill="url(#${id("sg")})"/>`);
  hd.push(`<path d="${spline([ph(rad(205)), ph(rad(225)), ph(rad(245))], false)}" fill="none" stroke="#ffe3a0" stroke-width="${f(lwHead * 0.35)}" stroke-linecap="round" opacity="0.65" transform="translate(${f(lwHead * 0.8)},${f(lwHead * 0.7)})"/>`);
  hd.push(faceSvg(P, { W, H, a, b, hx, hy, id }));
  if (P.faceExtra) hd.push(P.faceExtra({ W, H, a, b, hx, hy, id, INK }));
  if (P.hairFront) hd.push(P.hairFront(hairCtx));
  hd.push(`<path d="${headD}" fill="none" stroke="${INK}" stroke-width="${f(lwHead)}" stroke-linejoin="round"/>`);
  if (P.hairOver) hd.push(P.hairOver(hairCtx));
  if (P.glasses) hd.push(glassesSvg(P, { W, H, a, b, hx, hy }));
  if (P.sweat) hd.push(sweatSvg({ W, H, a, b, hx, hy }, P.sweat));
  if (P.tear) { const ey = hy - H / 2 + (P.eyes.y ?? 0.53) * H, sp2 = (P.eyes.sp ?? 0.15) * W, fx2 = hx + (P.faceShift ?? 0) * W; for (const s2 of [-1, 1]) { const x = fx2 + s2 * sp2 + s2 * 0.03 * W, y0 = ey + 0.07 * W, L = 0.16 * W * P.tear; hd.push(`<path d="M${f(x)},${f(y0)} Q${f(x + s2 * 0.015 * W)},${f(y0 + L * 0.6)} ${f(x)},${f(y0 + L)}" fill="none" stroke="#8fd0ff" stroke-width="${f(0.022 * W)}" stroke-linecap="round" opacity="0.85"/><ellipse cx="${f(x)}" cy="${f(y0 + L + 0.02 * W)}" rx="${f(0.02 * W)}" ry="${f(0.028 * W)}" fill="#8fd0ff" stroke="${INK}" stroke-width="${f(0.008 * W)}"/>`); } }
  const hT = `translate(${f((pose.hox ?? 0) * W)},${f((pose.hoy ?? 0) * W)}) rotate(${f((pose.tilt ?? 0) * 180 / Math.PI)},${f(hx)},${f(hy + b * 0.85)})`;
  upper.push(`<g transform="${hT}">${hd.join("")}</g>`);
  upper.push(armFront.join(""));
  // ghost hand: someone else's pale hand gripping this character (arm enters from off-sprite)
  for (const gh of (pose.ghost ?? [])) {
    let tx, ty; if (gh.target === "shoulder") { const sy0 = torsoTop + 0.2 * P.torsoH; tx = cx + (gh.side ?? 1) * widthAt(sy0) / 2 * 0.8; ty = sy0 - 0.02 * W; } else if (gh.target === "hair") { tx = hx; ty = hy - H * 0.42; } else if (gh.target === "mouth") { tx = hx + (P.faceShift ?? 0) * W; ty = hy - H / 2 + (P.eyes.mouthY ?? 0.72) * H; } else { const e = elbowPts[gh.target] ?? [0, torsoTop]; tx = e[0]; ty = e[1]; }
    tx += (gh.dx ?? 0) * W; ty += (gh.dy ?? 0) * W; const ax = tx + gh.from[0] * W, ay = ty + gh.from[1] * W, r = (gh.r ?? 0.1) * W, sq = gh.squeeze ?? 0;
    const ang = Math.atan2(ty - ay, tx - ax), nx = -Math.sin(ang), ny = Math.cos(ang), skin = gh.skin ?? "#c9c4bd";
    upper.push(`<path d="M${f(ax)},${f(ay)} Q${f((ax + tx) / 2 + nx * 0.08 * W)},${f((ay + ty) / 2 + ny * 0.08 * W)} ${f(tx)},${f(ty)}" fill="none" stroke="${INK}" stroke-width="${f(lwLimb * 0.95)}" stroke-linecap="round"/>`);
    let fing = ""; for (let i = -1.5; i <= 1.5; i += 1) { const bx = tx + Math.cos(ang) * r * 0.55 + nx * i * r * 0.42, by = ty + Math.sin(ang) * r * 0.55 + ny * i * r * 0.42, L = r * (1.15 - 0.12 * Math.abs(i)) * (1 - 0.25 * sq), cx2 = bx + Math.cos(ang) * L, cy2 = by + Math.sin(ang) * L;
      fing += `<path d="M${f(bx)},${f(by)} Q${f(bx + Math.cos(ang) * L * 0.7 + nx * i * 0.02 * W)},${f(by + Math.sin(ang) * L * 0.7 + ny * i * 0.02 * W)} ${f(cx2 - nx * sq * 0.03 * W)},${f(cy2 - ny * sq * 0.03 * W)}" fill="none" stroke="${INK}" stroke-width="${f(r * 0.42)}" stroke-linecap="round"/><path d="M${f(bx)},${f(by)} Q${f(bx + Math.cos(ang) * L * 0.7 + nx * i * 0.02 * W)},${f(by + Math.sin(ang) * L * 0.7 + ny * i * 0.02 * W)} ${f(cx2 - nx * sq * 0.03 * W)},${f(cy2 - ny * sq * 0.03 * W)}" fill="none" stroke="${skin}" stroke-width="${f(r * 0.26)}" stroke-linecap="round"/>`; }
    upper.push(`<ellipse cx="${f(tx)}" cy="${f(ty)}" rx="${f(r * 0.95)}" ry="${f(r * 0.8)}" transform="rotate(${f(ang * 180 / Math.PI)},${f(tx)},${f(ty)})" fill="${skin}" stroke="${INK}" stroke-width="${f(lwLimb * 0.45)}"/>` + fing);
  }
  if (P.frontProp) upper.push(P.frontProp(clothCtx));
  // a photo held up in both hands (pose.photo = { k: 0..1 size, tilt })
  if (pose.photo) { const hL = elbowPts.Lh, hR = elbowPts.Rh; const mx = (hL[0] + hR[0]) / 2, my = (hL[1] + hR[1]) / 2, pw = 0.62 * W * (pose.photo.k ?? 1), ph2 = pw * 1.28, x0 = mx - pw / 2, y0 = my - ph2 * 0.62;
    const kid = (x, y, s) => `<circle cx="${f(x)}" cy="${f(y - 0.1 * pw * s)}" r="${f(0.075 * pw * s)}" fill="#c8946a" stroke="${INK}" stroke-width="${f(0.008 * pw)}"/><path d="M${f(x - 0.08 * pw * s)},${f(y - 0.14 * pw * s)} Q${f(x)},${f(y - 0.24 * pw * s)} ${f(x + 0.08 * pw * s)},${f(y - 0.14 * pw * s)}Z" fill="#1a1418"/><rect x="${f(x - 0.065 * pw * s)}" y="${f(y - 0.03 * pw * s)}" width="${f(0.13 * pw * s)}" height="${f(0.2 * pw * s)}" rx="${f(0.02 * pw)}" fill="#6f97cc" stroke="${INK}" stroke-width="${f(0.008 * pw)}"/>`;
    upper.push(`<g transform="rotate(${f(pose.photo.tilt ?? 0)},${f(mx)},${f(my)})"><rect x="${f(x0)}" y="${f(y0)}" width="${f(pw)}" height="${f(ph2)}" fill="#efe4c8" stroke="${INK}" stroke-width="${f(lwLimb * 0.5)}"/><rect x="${f(x0 + 0.08 * pw)}" y="${f(y0 + 0.08 * pw)}" width="${f(0.84 * pw)}" height="${f(ph2 - 0.3 * pw)}" fill="#b9a27c"/>` +
      `<circle cx="${f(mx - 0.12 * pw)}" cy="${f(y0 + 0.32 * ph2)}" r="${f(0.1 * pw)}" fill="#c8946a" stroke="${INK}" stroke-width="${f(0.008 * pw)}"/><path d="M${f(mx - 0.24 * pw)},${f(y0 + 0.6 * ph2)} L${f(mx - 0.22 * pw)},${f(y0 + 0.24 * ph2)} Q${f(mx - 0.12 * pw)},${f(y0 + 0.14 * ph2)} ${f(mx - 0.02 * pw)},${f(y0 + 0.24 * ph2)} L${f(mx)},${f(y0 + 0.6 * ph2)}Z" fill="#120d12" opacity="0.85"/><rect x="${f(mx - 0.2 * pw)}" y="${f(y0 + 0.41 * ph2)}" width="${f(0.16 * pw)}" height="${f(0.28 * ph2)}" fill="#7a2e48" stroke="${INK}" stroke-width="${f(0.008 * pw)}"/>` +
      kid(mx + 0.18 * pw, y0 + 0.56 * ph2, 1.0) + `<path d="M${f(x0 + pw)},${f(y0)} l${f(-0.22 * pw)},0 l${f(0.22 * pw)},${f(0.22 * pw)}Z" fill="#111"/></g>`);
    for (const h of [hL, hR]) upper.push(`<circle cx="${f(h[0])}" cy="${f(h[1])}" r="${f(lwLimb * 1.5)}" fill="${INK}"/>`); }

  const shadowSvg = `<ellipse cx="${f(pose.shx ?? 0)}" cy="${f(0.02 * W)}" rx="${f((stance + 0.25 * W) * (pose.shs ?? 1))}" ry="${f(0.085 * W * (pose.shs ?? 1))}" fill="url(#${id("gs")})" opacity="${pose.sho ?? 1}"/>`;
  const rollDeg = (pose.roll ?? 0) * 180 / Math.PI;
  const R = rollDeg ? `rotate(${f(rollDeg)},${f(pvx)},${f(pvy)}) translate(${f((pose.rdx ?? 0) * W)},${f((pose.rdy ?? 0) * W)})` : "";
  const bodyInner = `<g transform="${Tstr}">${backUp}</g>${legs.join("")}<g transform="${Tstr}">${upper.join("")}</g>`;
  const hands = { L: handPts.L, R: handPts.R };
  return { defs: defs.join(""), body: (P.noShadow ? "" : shadowSvg) + (R ? `<g transform="${R}">${bodyInner}</g>` : bodyInner), top: hy - b, W, H, hx, hy, headBottom, torsoTop, hands, ground: 0 };
}

// ---------- face ----------
function brow(x, y, len, ang, h, t, col) {
  const p0 = [-len / 2, 0], p1 = [len / 2, 0];
  const d = `M${f(p0[0])},0 Q0,${f(-2 * h - t * 0.9)} ${f(p1[0])},0 Q0,${f(-2 * h + t * 0.5)} ${f(p0[0])},0Z`;
  return `<path d="${d}" fill="${col}" stroke="${col}" stroke-width="${f(t * 0.38)}" stroke-linejoin="round" transform="translate(${f(x)},${f(y)}) rotate(${ang})"/>`;
}
function faceSvg(P, g) {
  const { W, H, hx, hy } = g; const E = P.eyes; const m = P.mood ?? "smile";
  const fx = hx + (P.faceShift ?? 0) * W, top = hy - H / 2;
  const eyeY = top + (E.y ?? 0.53) * H, browY0 = top + (E.browY ?? 0.42) * H, mouthY = top + (E.mouthY ?? 0.72) * H;
  const sp = (E.sp ?? 0.15) * W; const col = E.line ?? INK; const out = [];
  const M = MOODS[m]; const eyeStyle = P.blink ? 'blink' : (M.eyeStyle ?? E.style);
  for (const s of [-1, 1]) {
    const ex = fx + s * sp; const open = (M.open ?? 1);
    if (eyeStyle === "blink") out.push(`<path d="M${f(ex - 0.06 * W)},${f(eyeY + 0.01 * W)} L${f(ex + 0.06 * W)},${f(eyeY + 0.01 * W)}" stroke="${col}" stroke-width="${f(0.034 * W)}" stroke-linecap="round"/>`);
    else if (eyeStyle === "sleep") out.push(`<path d="M${f(ex - 0.07 * W)},${f(eyeY - 0.01 * W)} Q${f(ex)},${f(eyeY + 0.06 * W)} ${f(ex + 0.07 * W)},${f(eyeY - 0.01 * W)}" fill="none" stroke="${col}" stroke-width="${f(0.034 * W)}" stroke-linecap="round"/>`);
    else if (eyeStyle === "closed") out.push(`<path d="M${f(ex - 0.07 * W)},${f(eyeY + 0.025 * W)} Q${f(ex)},${f(eyeY - 0.085 * W)} ${f(ex + 0.07 * W)},${f(eyeY + 0.025 * W)}" fill="none" stroke="${col}" stroke-width="${f(0.036 * W)}" stroke-linecap="round"/>`);
    else if (eyeStyle === "solid") { out.push(`<ellipse cx="${f(ex + (P.look ?? M.look ?? 0) * 0.02 * W)}" cy="${f(eyeY)}" rx="${f(0.036 * W)}" ry="${f(0.066 * W * open)}" fill="${col}"/>`); if (E.lash) for (const q of [-1, 1]) out.push(`<path d="M${f(ex + s * 0.03 * W)},${f(eyeY - 0.05 * W * open)} l${f(s * 0.045 * W)},${f(-0.03 * W)}" stroke="${col}" stroke-width="${f(0.022 * W)}" stroke-linecap="round" fill="none"/>`); }
    else { // ring
      const rx = (M.ring ?? 1) * (E.rx ?? 0.072) * W, ry = rx * 1.08 * open; const lid = M.lid ?? (E.lid ?? 0);
      out.push(`<ellipse cx="${f(ex)}" cy="${f(eyeY)}" rx="${f(rx)}" ry="${f(ry)}" fill="#fff" stroke="${col}" stroke-width="${f(0.022 * W)}"/>`);
      const pr = (M.pupil ?? 1) * (E.pr ?? 0.03) * W; const px = ex + (P.look ?? M.look ?? 0) * rx * 0.45, py = eyeY + (P.lookY ?? M.lookY ?? 0.15) * ry * 0.4;
      out.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(pr)}" fill="${col}"/>`);
      if (lid) out.push(`<path d="M${f(ex - rx - 2)},${f(eyeY - ry - 1)} L${f(ex + rx + 2)},${f(eyeY - ry - 1)} L${f(ex + rx + 2)},${f(eyeY - ry + 2 * ry * lid)} Q${f(ex)},${f(eyeY - ry + 2 * ry * lid + 0.02 * W)} ${f(ex - rx - 2)},${f(eyeY - ry + 2 * ry * lid)}Z" fill="${P.skin}" stroke="${col}" stroke-width="${f(0.018 * W)}" clip-path="url(#${g.id("hc")})"/>`);
    }
    // brows
    const bl = (E.browLen ?? 0.17) * W, bt = (E.browT ?? 0.04) * W; const bp = M.brow;
    const ang = s * -1 * bp.ang * -1; // inner side tilt
    out.push(brow(ex, browY0 + (bp.dy ?? 0) * W + (s > 0 ? (bp.asym ?? 0) * W : 0), bl, (s < 0 ? -bp.ang : bp.ang), (bp.h ?? 0.012) * W, bt, E.browCol ?? INK));
  }
  // mouth
  const mw = (E.mw ?? 0.16) * W; const my0 = mouthY + (M.mdy ?? 0) * W; const my = my0 + (E.mustache && (M.mouth === 'grin' || M.mouth === 'laugh') ? 0.05 * W : 0); const mt = (E.mt ?? 0.034) * W; const mcol = E.mouthCol ?? INK;
  const mx = fx + (P.mouthShift ?? 0) * W;
  const mo = M.mouth;
  if (mo === "smile") out.push(`<path d="M${f(mx - mw * 0.55)},${f(my - 0.02 * W)} Q${f(mx)},${f(my + (M.depth ?? 0.075) * W)} ${f(mx + mw * 0.55)},${f(my - 0.02 * W)}" fill="none" stroke="${mcol}" stroke-width="${f(mt)}" stroke-linecap="round"/>`);
  else if (mo === "smirk") out.push(`<path d="M${f(mx - mw * 0.45)},${f(my + 0.005 * W)} Q${f(mx + mw * 0.1)},${f(my + 0.06 * W)} ${f(mx + mw * 0.6)},${f(my - 0.035 * W)}" fill="none" stroke="${mcol}" stroke-width="${f(mt)}" stroke-linecap="round"/>`);
  else if (mo === "flat") out.push(`<path d="M${f(mx - mw * 0.4)},${f(my)} L${f(mx + mw * 0.4)},${f(my)}" stroke="${mcol}" stroke-width="${f(mt)}" stroke-linecap="round"/>`);
  else if (mo === "worry") out.push(`<path d="M${f(mx - mw * 0.55)},${f(my + 0.03 * W)} Q${f(mx - mw * 0.2)},${f(my - 0.035 * W)} ${f(mx)},${f(my + 0.0 * W)} Q${f(mx + mw * 0.2)},${f(my + 0.04 * W)} ${f(mx + mw * 0.55)},${f(my + 0.045 * W)}" fill="none" stroke="${mcol}" stroke-width="${f(mt)}" stroke-linecap="round"/>`);
  else if (mo === "grin") { // black rounded box with teeth grid
    const gw = mw * 1.0, gh = 0.1 * W; const x0 = mx - gw / 2, y0 = my - gh / 2 + 0.01 * W;
    out.push(`<rect x="${f(x0)}" y="${f(y0)}" width="${f(gw)}" height="${f(gh)}" rx="${f(gh * 0.38)}" fill="#fff" stroke="${INK}" stroke-width="${f(mt * 0.95)}"/>`);
    out.push(`<path d="M${f(mx)},${f(y0)} V${f(y0 + gh)} M${f(x0 + gw * 0.25)},${f(y0)} V${f(y0 + gh)} M${f(x0 + gw * 0.75)},${f(y0)} V${f(y0 + gh)} M${f(x0)},${f(y0 + gh / 2)} H${f(x0 + gw)}" stroke="${INK}" stroke-width="${f(mt * 0.45)}"/>`);
  }
  else if (mo === "laugh") {
    const gw = mw * 1.15, gh = 0.15 * W; const x0 = mx - gw / 2, y0 = my - 0.03 * W;
    const d = `M${f(x0)},${f(y0)} Q${f(mx)},${f(y0 + 0.02 * W)} ${f(x0 + gw)},${f(y0)} Q${f(x0 + gw * 0.92)},${f(y0 + gh)} ${f(mx)},${f(y0 + gh)} Q${f(x0 + gw * 0.08)},${f(y0 + gh)} ${f(x0)},${f(y0)}Z`;
    out.push(`<path d="${d}" fill="#3a1220" stroke="${INK}" stroke-width="${f(mt)}" stroke-linejoin="round"/>`);
    out.push(`<clipPath id="${g.id("mc")}"><path d="${d}"/></clipPath><g clip-path="url(#${g.id("mc")})"><rect x="${f(x0)}" y="${f(y0)}" width="${f(gw)}" height="${f(gh * 0.28)}" fill="#fff"/><ellipse cx="${f(mx)}" cy="${f(y0 + gh * 1.02)}" rx="${f(gw * 0.34)}" ry="${f(gh * 0.38)}" fill="#e8667a"/></g>`);
    out.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(mt)}" stroke-linejoin="round"/>`);
  }
  else if (mo === "shockO") {
    out.push(`<ellipse cx="${f(mx)}" cy="${f(my + 0.04 * W)}" rx="${f(0.05 * W)}" ry="${f(0.075 * W)}" fill="#3a1220" stroke="${INK}" stroke-width="${f(mt)}"/><ellipse cx="${f(mx)}" cy="${f(my + 0.085 * W)}" rx="${f(0.03 * W)}" ry="${f(0.022 * W)}" fill="#e8667a"/>`);
  }
  else if (mo === "smallO") out.push(`<ellipse cx="${f(mx)}" cy="${f(my + 0.02 * W)}" rx="${f(0.026 * W)}" ry="${f(0.034 * W)}" fill="#3a1220" stroke="${INK}" stroke-width="${f(mt * 0.8)}"/>`);
  else if (mo === "creep") { // too-wide thin crescent grin with a tooth line
    const gw = (M.gw ?? 0.56) * W, x0 = mx - gw / 2, y0 = my - 0.05 * W, d = `M${f(x0)},${f(y0 - 0.06 * W)} Q${f(mx)},${f(y0 + 0.26 * W)} ${f(x0 + gw)},${f(y0 - 0.06 * W)} Q${f(mx)},${f(y0 + 0.08 * W)} ${f(x0)},${f(y0 - 0.06 * W)}Z`;
    out.push(`<path d="${d}" fill="#f4efe6" stroke="${INK}" stroke-width="${f(mt * 0.9)}" stroke-linejoin="round"/>`);
    let tl = ""; for (let i = 1; i < 9; i++) { const u = i / 9, x = x0 + gw * u, yt = y0 - 0.03 * W + (0.2 * W) * u * (1 - u) * 1.0, yb = y0 - 0.03 * W + (0.4 * W) * u * (1 - u) * 1.0; const yq = y0 - 0.06 * W, ytop = yq + 0.28 * W * u * (1 - u), ybot = yq + 0.64 * W * u * (1 - u); tl += `M${f(x)},${f(ytop)} L${f(x)},${f(ybot)} `; }
    out.push(`<path d="${tl}" stroke="${INK}" stroke-width="${f(mt * 0.4)}"/>`);
  }
  if (E.mustache) out.push(E.mustache({ mx, my: my0, W, mw, INK, mouth: mo }));
  return out.join("");
}
const MOODS = {
  smile:   { brow: { ang: 0, h: 0.013 }, mouth: "smile" },
  happy:   { brow: { ang: 0, h: 0.02, dy: -0.01 }, eyeStyle: "closed", mouth: "grin" },
  laugh:   { brow: { ang: 0, h: 0.02, dy: -0.025 }, eyeStyle: "closed", mouth: "laugh", mdy: -0.02 },
  shock:   { brow: { ang: 2, h: 0.02, dy: -0.07 }, eyeStyle: "ring", ring: 1.35, open: 1.15, pupil: 0.55, lookY: 0, mouth: "shockO" },
  worry:   { brow: { ang: 15, h: 0.008, dy: -0.02 }, eyeStyle: "ring", open: 0.78, lid: 0.28, look: 1, mouth: "worry" },
  deadpan: { brow: { ang: 2, h: 0.004, dy: 0.0 }, mouth: "flat", open: 0.7 },
  angry:   { brow: { ang: -20, h: 0.004, dy: 0.012 }, eyeStyle: "ring", open: 0.78, lid: 0.3, look: 0, mouth: "grin" },
  shout:   { brow: { ang: -18, h: 0.004, dy: 0.0 }, eyeStyle: "ring", open: 0.85, lid: 0.18, mouth: "laugh", mdy: -0.01 },
  strain:  { brow: { ang: 12, h: 0.006, dy: -0.01 }, eyeStyle: "ring", open: 0.9, lid: 0.12, look: 1, mouth: "laugh", mdy: -0.02 },
  sleep:   { brow: { ang: 4, h: 0.006, dy: 0.01 }, eyeStyle: "sleep", mouth: "flat" },
  scared:  { brow: { ang: 20, h: 0.01, dy: -0.055 }, eyeStyle: "ring", ring: 1.2, open: 1.08, pupil: 0.45, lookY: 0, mouth: "worry" },
  covered: { brow: { ang: 20, h: 0.01, dy: -0.055 }, eyeStyle: "ring", ring: 1.25, open: 1.1, pupil: 0.42, lookY: 0, mouth: "none" },
  whisper: { brow: { ang: 14, h: 0.008, dy: -0.025 }, eyeStyle: "ring", open: 0.82, lid: 0.22, mouth: "smallO" },
  pant:    { brow: { ang: 18, h: 0.008, dy: -0.04 }, eyeStyle: "ring", open: 1.0, pupil: 0.6, lookY: 0, mouth: "shockO" },
  creepy:  { brow: { ang: -6, h: 0.006, dy: 0.0 }, eyeStyle: "ring", ring: 1.2, open: 1.05, pupil: 0.3, lookY: 0, look: 0, mouth: "creep" },
  creepyWide: { brow: { ang: -10, h: 0.006, dy: 0.01 }, eyeStyle: "ring", ring: 1.25, open: 1.12, pupil: 0.26, lookY: 0, look: 0, mouth: "creep", gw: 0.74 },
  hold:    { brow: { ang: 22, h: 0.01, dy: -0.06 }, eyeStyle: "ring", ring: 1.25, open: 1.12, pupil: 0.4, lookY: 0, mouth: "flat" },
  smirk:   { brow: { ang: 0, h: 0.01, dy: -0.005, asym: -0.025 }, mouth: "smirk" },
  frown:   { brow: { ang: -16, h: 0.004, dy: 0.015 }, eyeStyle: "ring", open: 0.86, lid: 0.24, mouth: "worry" },
  sniff:   { brow: { ang: 12, h: 0.01, dy: -0.025, asym: -0.02 }, eyeStyle: "ring", open: 0.7, lid: 0.42, mouth: "flat" },
  cold:    { brow: { ang: 20, h: 0.008, dy: -0.035 }, eyeStyle: "ring", open: 0.92, lid: 0.1, pupil: 0.8, mouth: "grin" },
  relief:  { brow: { ang: 10, h: 0.012, dy: -0.012 }, eyeStyle: "closed", mouth: "smile", depth: 0.05 },
  talk:    { brow: { ang: 4, h: 0.012, dy: -0.01 }, mouth: "smallO" },
};

function glassesSvg(P, g) {
  const { W, H, hx, hy } = g; const E = P.eyes; const top = hy - H / 2; const eyeY = top + (E.y ?? 0.53) * H; const fx = hx + (P.faceShift ?? 0) * W; const sp = (E.sp ?? 0.15) * W;
  const r = 0.115 * W; const col = P.glasses.color ?? INK;
  return `<g fill="rgba(200,230,255,0.28)" stroke="${col}" stroke-width="${f(0.022 * W)}"><circle cx="${f(fx - sp)}" cy="${f(eyeY)}" r="${f(r)}"/><circle cx="${f(fx + sp)}" cy="${f(eyeY)}" r="${f(r)}"/><path d="M${f(fx - sp + r)},${f(eyeY - 0.01 * W)} Q${f(fx)},${f(eyeY - 0.04 * W)} ${f(fx + sp - r)},${f(eyeY - 0.01 * W)}" fill="none"/></g>`;
}
function sweatSvg(g, k) {
  const { W, H, hx, hy } = g; const x = hx + 0.34 * W, y = hy - 0.33 * H; const s = 0.075 * W * k;
  return `<path d="M${f(x)},${f(y - s * 1.6)} Q${f(x + s)},${f(y)} ${f(x)},${f(y + s * 0.7)} Q${f(x - s)},${f(y)} ${f(x)},${f(y - s * 1.6)}Z" fill="#a8e1ff" stroke="#2f7fb8" stroke-width="${f(0.014 * W)}"/><path d="M${f(x - s * 0.35)},${f(y - s * 0.1)} q${f(0.0)},${f(s * 0.5)} ${f(s * 0.3)},${f(s * 0.55)}" stroke="#fff" stroke-width="${f(0.012 * W)}" fill="none" stroke-linecap="round" opacity="0.9"/>`;
}
export { MOODS, INK, lighten, darken, mix, spline, poly, f, brow };
