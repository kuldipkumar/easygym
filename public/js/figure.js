// EasyGym figure engine: draws an original, posable athlete as SVG from joint angles.
// Angles are absolute, in degrees.
//   Limbs: 0 = pointing straight down; positive rotates towards the way the figure faces (right).
//   Torso: 0 = upright; positive leans forward (right); -90 = lying on the back, head to the left.
// The same pose data drives still pictures and the looping animation (see lerpPose/drawFrame).

const L = { arm0: 47, neck: 52, head: 10.5, ua: 28, fa: 25, hand: 7, th: 38, sh: 36, foot: 13 };
const C = {
  skin: '#c98f68', skinFar: '#9a6a4c', line: '#7c4e35',
  shirt: '#1f2933', shirtFar: '#151b22', shorts: '#2f3e52', shortsFar: '#243041',
  shoe: '#0f1419', sole: '#e6e8eb', hair: '#1b1410',
  hi: '#ef3b2d', hiOp: 0.82,
  prop: '#4b5563', propDark: '#1f2933', propLight: '#d1d5db', pad: '#374151', floor: '#cbd5e1', cable: '#6b7280',
};

const rad = (d) => (d * Math.PI) / 180;
const limb = (p, a, len) => ({ x: p.x + Math.sin(rad(a)) * len, y: p.y + Math.cos(rad(a)) * len });
const add = (p, v, k = 1) => ({ x: p.x + v.x * k, y: p.y + v.y * k });
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const len = (v) => Math.hypot(v.x, v.y) || 1;
const unit = (v) => ({ x: v.x / len(v), y: v.y / len(v) });
const r1 = (n) => Math.round(n * 10) / 10;
// front-facing normal of a limb pointing at angle a (biceps / quads side)
const frontN = (a) => ({ x: Math.cos(rad(a)), y: -Math.sin(rad(a)) });

// Feet sit flat when the shin is roughly upright (standing, squatting); otherwise they follow the shin.
const defaultFoot = (sh) => (Math.abs(sh) <= 45 ? 90 : sh + 90);

/** Compute joint positions for a side-view pose (hip at the origin). */
export function joints(pose) {
  const P = { hip: { x: 0, y: 0 } };
  const t = pose.t ?? 0;
  const tdir = { x: Math.sin(rad(t)), y: -Math.cos(rad(t)) };
  const front = { x: -tdir.y, y: tdir.x };
  P.shoulder = add(P.hip, tdir, L.arm0);
  P.neck = add(P.hip, tdir, L.neck);
  P.head = add(P.hip, tdir, L.neck + 4 + L.head);
  const side = (sfx, ua, fa, wr, th, sh, ft) => {
    P['elbow' + sfx] = limb(P.shoulder, ua, L.ua);
    P['hand' + sfx] = limb(P['elbow' + sfx], fa, L.fa);
    P['tip' + sfx] = limb(P['hand' + sfx], wr ?? fa, L.hand);
    P['knee' + sfx] = limb(P.hip, th, L.th);
    P['ankle' + sfx] = limb(P['knee' + sfx], sh, L.sh);
    P['toe' + sfx] = limb(P['ankle' + sfx], ft ?? defaultFoot(sh), L.foot);
  };
  side('', pose.ua ?? 0, pose.fa ?? 0, pose.wr, pose.th ?? 0, pose.sh ?? 0, pose.ft);
  side('2', pose.ua2 ?? pose.ua ?? 0, pose.fa2 ?? pose.fa ?? 0, pose.wr2 ?? pose.wr,
    pose.th2 ?? pose.th ?? 0, pose.sh2 ?? pose.sh ?? 0, pose.ft2 ?? pose.ft);
  return { P, tdir, front };
}

// ---------- shape helpers ----------
const ptsStr = (pts) => pts.map((p) => `${r1(p.x)},${r1(p.y)}`).join(' ');
const poly = (pts, fill, extra = '') => `<polygon points="${ptsStr(pts)}" fill="${fill}"${extra}/>`;
const circ = (p, r, fill, extra = '') => `<circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="${r1(r)}" fill="${fill}"${extra}/>`;
const line = (a, b, w, c, extra = '') =>
  `<line x1="${r1(a.x)}" y1="${r1(a.y)}" x2="${r1(b.x)}" y2="${r1(b.y)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
const rect = (x, y, w, h, fill, rx = 2) =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(w, 0))}" height="${r1(Math.max(h, 0))}" rx="${rx}" fill="${fill}"/>`;
const OUT = ` stroke="${C.line}" stroke-width="0.6" stroke-linejoin="round"`;

/** Smooth closed path through points (Catmull-Rom → cubic Bézier). */
function smooth(pts, fill, extra = '') {
  const n = pts.length;
  let d = `M${r1(pts[0].x)},${r1(pts[0].y)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${r1(c1.x)},${r1(c1.y)} ${r1(c2.x)},${r1(c2.y)} ${r1(p2.x)},${r1(p2.y)}`;
  }
  return `<path d="${d}Z" fill="${fill}"${extra}/>`;
}

/** Tapered capsule from A (radius ra) to B (radius rb). */
function taperPts(A, B, ra, rb) {
  const d = unit(sub(B, A)), n = { x: -d.y, y: d.x };
  const pts = [];
  const arc = (c, r, from) => {
    for (let k = 0; k <= 8; k++) {
      const a = from + (Math.PI * k) / 8;
      pts.push({ x: c.x + (n.x * Math.cos(a) + d.x * Math.sin(a)) * r, y: c.y + (n.y * Math.cos(a) + d.y * Math.sin(a)) * r });
    }
  };
  arc(B, rb, 0); // +n → tip → -n around B
  arc(A, ra, Math.PI); // -n → back → +n around A
  return pts;
}
const taper = (A, B, ra, rb, fill, extra = '') => poly(taperPts(A, B, ra, rb), fill, extra);

/** Muscle belly: a smooth bump on one side of segment A→B between fractions t0..t1. */
function bellyPts(A, B, t0, t1, n, base, depth) {
  const pts = [];
  for (let k = 0; k <= 10; k++) {
    const s = k / 10, t = t0 + (t1 - t0) * s;
    const c = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
    pts.push(add(c, n, base + depth * Math.sin(Math.PI * s)));
  }
  for (let k = 10; k >= 0; k--) {
    const t = t0 + (t1 - t0) * (k / 10);
    pts.push({ x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t });
  }
  return pts;
}

// ---------- torso profile (u along spine from hip, front/back depth) ----------
const PROFILE = [
  [-9, 6, -8.5], [-4, 9, -12.5], [3, 9.5, -13], [10, 8.4, -10], [17, 7.8, -8], [24, 8.6, -8.6],
  [31, 10.4, -10.2], [38, 12.6, -11.6], [45, 12.8, -12], [50, 10.5, -11], [54, 6, -7.5],
];
function profileAt(u) {
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [ua, fa, ba] = PROFILE[i], [ub, fb, bb] = PROFILE[i + 1];
    if (u >= ua && u <= ub) { const k = (u - ua) / (ub - ua); return [u, fa + (fb - fa) * k, ba + (bb - ba) * k]; }
  }
  return u < PROFILE[0][0] ? PROFILE[0] : PROFILE[PROFILE.length - 1];
}
function torsoPts(P, tdir, front, u0 = -9, u1 = 54, inset = 0) {
  const rows = [profileAt(u0), ...PROFILE.filter(([u]) => u > u0 && u < u1), profileAt(u1)];
  const at = (u, v) => add(add(P.hip, tdir, u), front, v);
  return [...rows.map(([u, f]) => at(u, f + inset)), ...rows.reverse().map(([u, , b]) => at(u, b - inset))];
}
function torsoEllipse(P, tdir, front, u, v, ru, rv) {
  const pts = [];
  for (let k = 0; k < 16; k++) {
    const a = (2 * Math.PI * k) / 16;
    pts.push(add(add(P.hip, tdir, u + Math.cos(a) * ru), front, v + Math.sin(a) * rv));
  }
  return pts;
}

// Which areas light up for each muscle group.
const HL = {
  chest: { torso: [[40, 7.6, 7.5, 4.4]] },
  back: { torso: [[36, -6.8, 11, 4.2], [48, -8, 4, 3]] },
  core: { torso: [[19, 5.6, 9, 2.8]] },
  glutes: { torso: [[1.5, -8.4, 7.5, 4.8]] },
  shoulders: { delt: true }, biceps: { biceps: true }, triceps: { triceps: true }, forearms: { forearm: true },
  quads: { quads: true }, hamstrings: { hams: true }, calves: { calf: true }, tibialis: { shin: true },
};

/** Build one side-view pose: returns solids (for floor/bbox) and a render function. */
function buildSide(pose, muscle) {
  const { P, tdir, front } = joints(pose);
  const hl = HL[muscle] || {};
  const props = pose.props || [];
  const solids = [];
  const S = (p, r = 0) => solids.push({ x: p.x, y: p.y, r });
  for (const [k, p] of Object.entries(P)) {
    const r = k === 'head' ? L.head : k === 'hip' ? 12 : k === 'neck' ? 9 : k.startsWith('toe') ? 3.5 : k.startsWith('knee') ? 6 : k.startsWith('ankle') ? 4.5 : 4;
    S(p, r);
  }
  torsoPts(P, tdir, front).forEach((p) => S(p));

  const back = [], mid = [], fr = [];
  const downNormal = front.y >= 0 ? front : { x: -front.x, y: -front.y };
  for (const pr of props) {
    const at = (name) => P[name] || P.hand;
    switch (pr.type) {
      case 'bench': {
        const a = add(P.hip, tdir, -(pr.extendBack ?? 12));
        const b = add(P.hip, tdir, L.neck + (pr.extendHead ?? 8));
        const sideOff = (u) => { const [, f, bk] = profileAt(Math.max(-9, Math.min(54, u))); return downNormal === front ? f : -bk; };
        const o1a = sideOff(-6), o1b = sideOff(50);
        const o1 = Math.max(o1a, o1b, 9);
        const q = [add(a, downNormal, o1), add(b, downNormal, o1), add(b, downNormal, o1 + 8), add(a, downNormal, o1 + 8)];
        q.forEach((p) => S(p));
        const lowA = q[3], lowB = q[2];
        if (pr.height) S({ x: lowA.x, y: lowA.y + pr.height });
        back.push((floor) => {
          let s = '';
          for (const p of [lowA, lowB]) {
            const lx = p.x + (p === lowA ? 7 : -7) * Math.sign(lowB.x - lowA.x || 1);
            s += line({ x: lx, y: p.y }, { x: lx, y: floor }, 4, C.prop);
          }
          return s + poly(q, C.pad);
        });
        break;
      }
      case 'seat': {
        const dir = Math.sign(Math.sin(rad(pose.th ?? 90))) || 1;
        const y0 = P.hip.y + 11;
        const x0 = P.hip.x - 12 * dir, x1 = P.hip.x + 24 * dir;
        S({ x: x0, y: y0 + 7 }); S({ x: x1, y: y0 + 7 });
        if (pr.height) S({ x: P.hip.x, y: y0 + 7 + pr.height });
        let bk = null;
        if (pr.back) {
          const bn = { x: -front.x, y: -front.y };
          const a = add(add(P.hip, bn, 12), tdir, 4), b = add(add(P.hip, tdir, 50), bn, 12);
          bk = [a, b, add(b, bn, 7), add(a, bn, 7)];
          bk.forEach((p) => S(p));
        }
        back.push((floor) =>
          line({ x: P.hip.x + 4 * dir, y: y0 + 7 }, { x: P.hip.x + 4 * dir, y: floor }, 5, C.prop) +
          line({ x: P.hip.x - 12 * dir, y: floor }, { x: P.hip.x + 20 * dir, y: floor }, 5, C.prop) +
          rect(Math.min(x0, x1), y0, Math.abs(x1 - x0), 7, C.pad) + (bk ? poly(bk, C.pad) : ''));
        break;
      }
      case 'block': {
        const p = at(pr.at), w = pr.w ?? 30, h = pr.h ?? null;
        const top = p.y + (pr.at === 'shoulder' ? 11 : 4);
        S({ x: p.x - w / 2, y: top }); S({ x: p.x + w / 2, y: top });
        if (h) S({ x: p.x, y: top + h });
        back.push((floor) => rect(p.x - w / 2 + (pr.dx ?? 0), top, w, (h ?? floor - top), C.propLight, 3) +
          rect(p.x - w / 2 + (pr.dx ?? 0), top, w, 4, C.prop, 2));
        break;
      }
      case 'cable': {
        const target = at(pr.to || 'tip');
        back.push((floor, ox) => {
          const pul = { x: ox + pr.x, y: floor + pr.y };
          const colX = pul.x + (pr.colDx ?? (pr.x > 0 ? 10 : -10));
          return rect(colX - 5, Math.min(pul.y, floor) - 12, 10, Math.abs(floor - pul.y) + 12, C.propLight, 2) +
            line(pul, target, 1.6, C.cable) + circ(pul, 5, C.prop);
        });
        break;
      }
      case 'barbell': {
        const p = at(pr.at || 'hand');
        S(p, 15);
        mid.push(() => circ(p, 15, C.propDark) + circ(p, 12, '#374151') + circ(p, 3.5, C.propLight));
        break;
      }
      case 'dumbbell': {
        const ps = pr.both === false ? [P.hand] : [P.hand2, P.hand];
        ps.forEach((p) => S(p, 8));
        mid.push(() => (pr.both === false ? '' : circ(P.hand2, 7.5, '#2b3440') + circ(P.hand2, 2.5, '#6b7280')));
        fr.push(() => circ(P.hand, 7.5, C.propDark) + circ(P.hand, 5.5, '#374151') + circ(P.hand, 2.5, C.propLight));
        break;
      }
      case 'kettle': {
        const p = P.hand; S(p, 10);
        fr.push(() => circ({ x: p.x, y: p.y + 7 }, 9, C.propDark) + circ(p, 3, C.propLight));
        break;
      }
      case 'handle': {
        const p = at(pr.at || 'hand');
        fr.push(() => line({ x: p.x, y: p.y - 7 }, { x: p.x, y: p.y + 7 }, 5, C.propDark));
        break;
      }
      case 'bar': {
        const p = P.hand;
        back.push(() => line({ x: p.x - 40, y: p.y - 3 }, { x: p.x + 40, y: p.y - 3 }, 5, C.prop));
        break;
      }
      case 'dipbars': {
        const p = P.hand; const post = pr.post ?? 110;
        S({ x: p.x, y: p.y + post });
        back.push(() => line({ x: p.x - 24, y: p.y + 3 }, { x: p.x + 24, y: p.y + 3 }, 6, C.prop) +
          line({ x: p.x + 18, y: p.y + 3 }, { x: p.x + 18, y: p.y + post }, 5, C.prop));
        break;
      }
      case 'pad': {
        const p = at(pr.at || 'ankle');
        const off = pr.off || { x: 0, y: 0 };
        const c = { x: p.x + off.x, y: p.y + off.y };
        S(c, 7);
        fr.push(() => circ(c, 7, C.pad) + circ(c, 2.5, C.propLight));
        break;
      }
      case 'platform': {
        const p = P.toe, n = { x: Math.sin(rad(pose.sh)), y: Math.cos(rad(pose.sh)) };
        const perp = { x: -n.y, y: n.x };
        const a = add(add(p, perp, 26), n, 3), b = add(add(p, perp, -26), n, 3);
        S(a); S(b);
        back.push(() => line(a, b, 6, C.prop));
        break;
      }
      case 'wheel': {
        const p = P.hand; const c = { x: p.x, y: p.y + 6 };
        S(c, 10);
        fr.push(() => circ(c, 10, C.propDark) + circ(c, 4, C.propLight));
        break;
      }
      case 'mat': {
        back.push((floor, ox) => rect(ox - 75, floor - 3, 150, 3, '#cbd5e1', 1));
        break;
      }
      default: break;
    }
  }

  // ----- body drawing -----
  const hiFill = ` fill-opacity="${C.hiOp}"`;
  function leg(sfx, near) {
    const hip = P.hip, knee = P['knee' + sfx], ankle = P['ankle' + sfx], toe = P['toe' + sfx];
    const th = (pose['th' + sfx] ?? pose.th ?? 0), sh = (pose['sh' + sfx] ?? pose.sh ?? 0);
    const skin = near ? C.skin : C.skinFar, shorts = near ? C.shorts : C.shortsFar;
    const nT = frontN(th), nS = frontN(sh);
    let s = '';
    s += taper(hip, knee, 8.4, 5.4, skin, near ? OUT : '');
    if (near) {
      const q = bellyPts(hip, knee, 0.18, 0.92, nT, 4.6, 2.8);
      const h = bellyPts(hip, knee, 0.1, 0.85, { x: -nT.x, y: -nT.y }, 5, 2.2);
      s += poly(q, skin) + poly(h, skin);
      if (hl.quads) s += poly(q, C.hi, hiFill);
      if (hl.hams) s += poly(h, C.hi, hiFill);
    }
    s += taper(knee, ankle, 5.2, 3.1, skin, near ? OUT : '');
    const calf = bellyPts(knee, ankle, 0.08, 0.6, { x: -nS.x, y: -nS.y }, 3.6, 3.2);
    s += poly(calf, skin);
    if (near && hl.calf) s += poly(calf, C.hi, hiFill);
    if (near && hl.shin) s += poly(bellyPts(knee, ankle, 0.1, 0.75, nS, 2.6, 1.6), C.hi, hiFill);
    s += circ(knee, 5.3, skin);
    // shorts over the upper thigh
    const kneeMid = { x: hip.x + (knee.x - hip.x) * 0.5, y: hip.y + (knee.y - hip.y) * 0.5 };
    s += taper(hip, kneeMid, 10, 8.2, shorts);
    // shoe: heel behind the ankle to the toe
    const fd = unit(sub(toe, ankle));
    const heel = add(ankle, fd, -4);
    s += taper(heel, toe, 4.2, 3.2, C.shoe);
    const fn = { x: -fd.y, y: fd.x };
    const soleSide = fn.y >= 0 ? fn : { x: -fn.x, y: -fn.y };
    s += line(add(heel, soleSide, 3.6), add(toe, soleSide, 2.6), 1.6, C.sole);
    return s;
  }
  function arm(sfx, near) {
    const sh = P.shoulder, el = P['elbow' + sfx], ha = P['hand' + sfx], tip = P['tip' + sfx];
    const ua = pose['ua' + sfx] ?? pose.ua ?? 0, fa = pose['fa' + sfx] ?? pose.fa ?? 0;
    const skin = near ? C.skin : C.skinFar;
    const nU = frontN(ua), nF = frontN(fa);
    let s = '';
    if (near) {
      // deltoid cap
      const delt = add(add(sh, tdir, 1.5), front, 1);
      s += circ(delt, 7.6, skin, OUT);
      if (hl.delt) s += circ(delt, 7.6, C.hi, hiFill);
    }
    s += taper(sh, el, 5.6, 4.1, skin, near ? OUT : '');
    if (near) {
      const bi = bellyPts(sh, el, 0.28, 0.88, nU, 3.6, 2.4);
      const tri = bellyPts(sh, el, 0.12, 0.72, { x: -nU.x, y: -nU.y }, 3.8, 2.6);
      s += poly(bi, skin) + poly(tri, skin);
      if (hl.biceps) s += poly(bi, C.hi, hiFill);
      if (hl.triceps) s += poly(tri, C.hi, hiFill);
    }
    s += taper(el, ha, 4.4, 2.9, skin, near ? OUT : '');
    const fo = bellyPts(el, ha, 0.04, 0.55, nF, 3.4, 1.7);
    s += poly(fo, skin);
    if (near && hl.forearm) s += poly(fo, C.hi, hiFill);
    s += circ(el, 4.2, skin);
    s += taper(ha, tip, 3.4, 2.4, skin);
    return s;
  }
  function body() {
    let s = '';
    const tp = torsoPts(P, tdir, front);
    s += smooth(tp, C.skin, OUT);
    s += smooth(torsoPts(P, tdir, front, -9, 9, 0.6), C.shorts);
    s += smooth(torsoPts(P, tdir, front, 16, 52, 0.4), C.shirt);
    for (const [u, v, ru, rv] of hl.torso || []) s += smooth(torsoEllipse(P, tdir, front, u, v, ru, rv), C.hi, hiFill);
    // neck and head
    s += taper(P.neck, add(P.head, tdir, -6), 4.8, 4.2, C.skin);
    s += circ(P.head, L.head, C.skin, OUT);
    // hair on the top/back of the head
    const hair = [];
    for (let k = 0; k <= 12; k++) {
      const a = Math.PI * 0.05 + (Math.PI * 1.05 * k) / 12; // from top-front round to back
      const dirv = { x: tdir.x * Math.cos(a - Math.PI * 0.05) - front.x * Math.sin(a - Math.PI * 0.05), y: tdir.y * Math.cos(a - Math.PI * 0.05) - front.y * Math.sin(a - Math.PI * 0.05) };
      hair.push(add(P.head, dirv, L.head + 0.8));
    }
    hair.push(add(P.head, front, -2));
    s += poly(hair, C.hair);
    // nose and ear give the face a direction
    s += poly([add(add(P.head, front, L.head - 0.5), tdir, 1.5), add(add(P.head, front, L.head + 2.6), tdir, -1.5), add(add(P.head, front, L.head - 0.5), tdir, -3)], C.skin);
    s += circ(add(add(P.head, front, -1.5), tdir, -0.5), 2.2, C.skinFar);
    return s;
  }

  return {
    P, solids, props,
    render(floor, ox) {
      return back.map((f) => f(floor, ox)).join('') + leg('2', false) + arm('2', false) + body() +
        mid.map((f) => f(floor)).join('') + leg('', true) + arm('', true) + fr.map((f) => f(floor)).join('');
    },
  };
}

/** Front-view athlete, used where a side view hides the movement (lateral raises). */
function buildFront(pose, muscle) {
  const hl = HL[muscle] || {};
  const top = -L.neck;
  const shL = { x: -17, y: top + 6 }, shR = { x: 17, y: top + 6 };
  const hipL = { x: -8.5, y: 2 }, hipR = { x: 8.5, y: 2 };
  const arm = (s, sign) => {
    const a = (sign < 0 ? pose.ua2 : null) ?? pose.ua ?? 0, f = (sign < 0 ? pose.fa2 : null) ?? pose.fa ?? a;
    const e = { x: s.x + sign * Math.sin(rad(a)) * L.ua, y: s.y + Math.cos(rad(a)) * L.ua };
    const h = { x: e.x + sign * Math.sin(rad(f)) * L.fa, y: e.y + Math.cos(rad(f)) * L.fa };
    return [e, h];
  };
  const leg = (h, sign) => {
    const a = pose.th ?? 4;
    const k = { x: h.x + sign * Math.sin(rad(a)) * L.th, y: h.y + Math.cos(rad(a)) * L.th };
    const an = { x: k.x + sign * Math.sin(rad(a)) * L.sh, y: k.y + Math.cos(rad(a)) * L.sh };
    return [k, an];
  };
  const [eL, hL] = arm(shL, -1), [eR, hR] = arm(shR, 1);
  const [kL, aL] = leg(hipL, -1), [kR, aR] = leg(hipR, 1);
  const head = { x: 0, y: top - 4 - L.head };
  const solids = [hL, hR, eL, eR, kL, kR, head].map((p) => ({ ...p, r: 6 }));
  solids.push({ ...aL, r: 6 }, { ...aR, r: 6 }, { ...head, r: L.head });
  const dbl = (pose.props || []).some((p) => p.type === 'dumbbell');
  const cable = (pose.props || []).find((p) => p.type === 'cable');
  if (dbl) solids.push({ ...hL, r: 8 }, { ...hR, r: 8 });
  const P = { hip: { x: 0, y: 0 }, hand: hR, hand2: hL, shoulder: shR };
  const torso = [{ x: -19, y: top + 4 }, { x: 19, y: top + 4 }, { x: 15, y: top + 26 }, { x: 12, y: -4 }, { x: 13, y: 8 }, { x: -13, y: 8 }, { x: -12, y: -4 }, { x: -15, y: top + 26 }];
  return {
    P, solids, props: pose.props || [],
    render(floor, ox) {
      let s = '';
      if (cable) {
        const pul = { x: ox + cable.x, y: floor + cable.y };
        s += rect(pul.x - 5, pul.y - 12, 10, floor - pul.y + 12, C.propLight, 2) + circ(pul, 5, C.prop) + line(pul, hL, 1.6, C.cable);
      }
      for (const [hp, k, a, sign] of [[hipL, kL, aL, -1], [hipR, kR, aR, 1]]) {
        s += taper(hp, k, 8, 5.4, C.skin, OUT) + taper(k, a, 5.2, 3.2, C.skin, OUT) + circ(k, 5.2, C.skin);
        s += taper({ x: a.x - sign * 1, y: a.y - 2 }, { x: a.x + sign * 6, y: a.y + 3 }, 4, 3.4, C.shoe);
        s += taper(hp, { x: hp.x + (k.x - hp.x) * 0.5, y: hp.y + (k.y - hp.y) * 0.5 }, 9.5, 8, C.shorts);
      }
      s += smooth(torso, C.skin, OUT);
      s += smooth([{ x: -14, y: top + 10 }, { x: -6, y: top + 6 }, { x: 6, y: top + 6 }, { x: 14, y: top + 10 }, { x: 12, y: -2 }, { x: 0, y: 0 }, { x: -12, y: -2 }], C.shirt);
      s += rect(-14, -3, 28, 12, C.shorts, 4);
      s += taper({ x: 0, y: top + 4 }, { x: 0, y: top - 4 }, 5, 4.4, C.skin);
      s += circ(head, L.head, C.skin, OUT);
      s += smooth([{ x: -10.5, y: head.y - 1 }, { x: -8, y: head.y - 9 }, { x: 0, y: head.y - 11.5 }, { x: 8, y: head.y - 9 }, { x: 10.5, y: head.y - 1 }, { x: 0, y: head.y - 6 }], C.hair);
      for (const [sh, e, h] of [[shL, eL, hL], [shR, eR, hR]]) {
        s += taper(sh, e, 5.6, 4.2, C.skin, OUT) + taper(e, h, 4.4, 3, C.skin, OUT) + circ(e, 4.2, C.skin);
        s += circ(sh, 7.8, C.skin, OUT);
        if (hl.delt) s += circ(sh, 7.8, C.hi, ` fill-opacity="${C.hiOp}"`);
        if (dbl) s += circ(h, 7.5, C.propDark) + circ(h, 2.6, C.propLight);
        else s += circ(h, 3.4, C.skin);
      }
      return s;
    },
  };
}

const build = (pose, muscle) => (pose.view === 'front' ? buildFront(pose, muscle) : buildSide(pose, muscle));

/** Interpolate between two poses (t = 0..1), including pad offsets. */
export function lerpPose(a, b, t) {
  if (!b) return a;
  const out = { ...a };
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (typeof a[k] === 'number' || typeof b[k] === 'number') {
      const va = a[k] ?? defaultFor(k, a), vb = b[k] ?? defaultFor(k, b);
      out[k] = va + (vb - va) * t;
    }
  }
  if (a.props && b.props) {
    out.props = a.props.map((pa, i) => {
      const pb = b.props[i];
      if (!pb || !pa.off || !pb.off) return pa;
      return { ...pa, off: { x: pa.off.x + (pb.off.x - pa.off.x) * t, y: pa.off.y + (pb.off.y - pa.off.y) * t } };
    });
  }
  return out;
}
function defaultFor(k, p) {
  if (k.endsWith('2')) { const base = k.slice(0, -1); if (typeof p[base] === 'number') return p[base]; }
  if (k === 'ft' || k === 'ft2') return defaultFoot(p[k === 'ft' ? 'sh' : 'sh2'] ?? p.sh ?? 0);
  if (k === 'wr' || k === 'wr2') return p[k === 'wr' ? 'fa' : 'fa2'] ?? p.fa ?? 0;
  return 0;
}

/** Place a pose: floor at y=0 with the hip at x=0, or the hands at (0,0) when hanging. */
function place(pose, muscle) {
  const b = build(pose, muscle);
  let ox = 0, oy = 0, floor = null;
  if (pose.anchor === 'hang') { ox = b.P.hand.x; oy = b.P.hand.y; } else {
    oy = Math.max(...b.solids.map((p) => p.y + (p.r || 0))); ox = b.P.hip.x; floor = 0;
  }
  const xs = [], ys = [];
  for (const p of b.solids) { xs.push(p.x - (p.r || 0) - ox, p.x + (p.r || 0) - ox); ys.push(p.y - (p.r || 0) - oy, p.y + (p.r || 0) - oy); }
  for (const pr of b.props) {
    if (pr.type === 'cable') { xs.push(pr.x - 10, pr.x + 10); ys.push(pr.y - 14, 0); }
    if (pr.type === 'bar') xs.push(b.P.hand.x - ox - 40, b.P.hand.x - ox + 40);
  }
  return {
    floor, bbox: { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) },
    inner: () => `<g transform="translate(${r1(-ox)} ${r1(-oy)})">${b.render(floor === null ? oy + 150 : oy, ox)}</g>`,
  };
}

/** One shared viewBox for an exercise, covering the whole movement. */
export function frameBox(poses, muscle) {
  const samples = poses.length > 1 ? [0, 0.25, 0.5, 0.75, 1].map((t) => lerpPose(poses[0], poses[1], t)) : poses;
  const bb = samples.map((p) => place(p, muscle).bbox).reduce((a, b) => ({
    x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), y0: Math.min(a.y0, b.y0), y1: Math.max(a.y1, b.y1),
  }));
  const pad = 14;
  let x0 = bb.x0 - pad, y0 = bb.y0 - pad, w = bb.x1 - bb.x0 + pad * 2, h = bb.y1 - bb.y0 + pad * 2;
  if (w < h) { x0 -= (h - w) / 2; w = h; }
  if (w > h * 1.4) { y0 -= w / 1.4 - h; h = w / 1.4; }
  return { x0, y0, w, h, ground: poses[0].anchor !== 'hang' };
}

/** Inner SVG for one pose inside a given frame (used by the animation). */
export function drawFrame(pose, muscle, box) {
  const p = place(pose, muscle);
  const ground = box.ground ? `<rect x="${r1(box.x0)}" y="0" width="${r1(box.w)}" height="${r1(box.y0 + box.h)}" fill="#eef1f5"/>` +
    `<line x1="${r1(box.x0)}" y1="0" x2="${r1(box.x0 + box.w)}" y2="0" stroke="${C.floor}" stroke-width="2"/>` : '';
  return ground + p.inner();
}

export const viewBox = (b) => `${r1(b.x0)} ${r1(b.y0)} ${r1(b.w)} ${r1(b.h)}`;

/** Still SVGs (start/end) sharing one viewBox. */
export function renderPoses(poses, muscle, { title = '' } = {}) {
  const box = frameBox(poses, muscle);
  return poses.map((pose, i) =>
    `<svg viewBox="${viewBox(box)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}: ${poses.length > 1 ? (i === 0 ? 'start' : 'end') : 'hold'} position">` +
    drawFrame(pose, muscle, box) + '</svg>');
}
