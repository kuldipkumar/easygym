// EasyGym figure engine: draws an original, posable side-view (or front-view) figure as SVG
// from joint angles. Angles are absolute, in degrees.
//   Limbs: 0 = pointing straight down; positive rotates towards the way the figure faces (right).
//   Torso: 0 = upright; positive leans forward (right); -90 = lying on the back with the head to the left.

const L = { torso: 52, neck: 7, head: 10, ua: 28, fa: 26, hand: 8, th: 38, sh: 36, foot: 12 };
const W = { torso: 17, ua: 9, fa: 8, hand: 6, th: 13, sh: 10, foot: 6 };
const COL = {
  near: '#334155', far: '#a5b0c0', hi: '#f97316', hiFar: '#fdba74',
  prop: '#64748b', propLight: '#cbd5e1', pad: '#475569', floor: '#cbd5e1', cable: '#94a3b8',
};

const rad = (d) => (d * Math.PI) / 180;
const limb = (p, a, len) => ({ x: p.x + Math.sin(rad(a)) * len, y: p.y + Math.cos(rad(a)) * len });
const add = (p, v, k = 1) => ({ x: p.x + v.x * k, y: p.y + v.y * k });

// Which drawn segments light up for each muscle group.
const HIGHLIGHT = {
  chest: ['torsoFront'], back: ['torsoBack'], core: ['torsoFront'], shoulders: ['ua'],
  biceps: ['ua'], triceps: ['ua'], forearms: ['fa'], glutes: ['hip', 'th'], quads: ['th'],
  hamstrings: ['th'], calves: ['sh'],
};

/** Compute joint positions for a side-view pose (hip at the origin). */
export function joints(pose) {
  const P = { hip: { x: 0, y: 0 } };
  const t = pose.t ?? 0;
  const tdir = { x: Math.sin(rad(t)), y: -Math.cos(rad(t)) };
  const front = { x: -tdir.y, y: tdir.x };
  P.shoulder = add(P.hip, tdir, L.torso);
  P.head = add(P.shoulder, tdir, L.neck + L.head);
  const side = (sfx, ua, fa, wr, th, sh, ft) => {
    P['elbow' + sfx] = limb(P.shoulder, ua, L.ua);
    P['hand' + sfx] = limb(P['elbow' + sfx], fa, L.fa);
    P['tip' + sfx] = limb(P['hand' + sfx], wr ?? fa, L.hand);
    P['knee' + sfx] = limb(P.hip, th, L.th);
    P['ankle' + sfx] = limb(P['knee' + sfx], sh, L.sh);
    P['toe' + sfx] = limb(P['ankle' + sfx], ft ?? sh + 90, L.foot);
  };
  side('', pose.ua ?? 0, pose.fa ?? 0, pose.wr, pose.th ?? 0, pose.sh ?? 0, pose.ft);
  side('2', pose.ua2 ?? pose.ua ?? 0, pose.fa2 ?? pose.fa ?? 0, pose.wr2 ?? pose.wr,
    pose.th2 ?? pose.th ?? 0, pose.sh2 ?? pose.sh ?? 0, pose.ft2 ?? pose.ft);
  return { P, tdir, front };
}

// ---------- tiny SVG builder ----------
const r1 = (n) => Math.round(n * 10) / 10;
const line = (a, b, w, c, extra = '') =>
  `<line x1="${r1(a.x)}" y1="${r1(a.y)}" x2="${r1(b.x)}" y2="${r1(b.y)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
const circ = (p, r, fill, extra = '') => `<circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="${r}" fill="${fill}"${extra}/>`;
const rect = (x, y, w, h, fill, rx = 2) =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(w, 0))}" height="${r1(Math.max(h, 0))}" rx="${rx}" fill="${fill}"/>`;
const poly = (pts, fill) => `<polygon points="${pts.map((p) => `${r1(p.x)},${r1(p.y)}`).join(' ')}" fill="${fill}"/>`;

/** Build one side-view pose: returns layers, contact points and a translate step. */
function buildSide(pose, muscle) {
  const { P, tdir, front } = joints(pose);
  const hl = new Set(HIGHLIGHT[muscle] || []);
  const props = pose.props || [];
  const solids = []; // {x,y,r} points used to find the floor / bounding box
  const S = (p, r = 0) => solids.push({ x: p.x, y: p.y, r });
  // body extents (with segment thickness)
  for (const [k, p] of Object.entries(P)) {
    const r = k === 'head' ? L.head : k.startsWith('hip') ? W.torso / 2 : k.startsWith('shoulder') ? W.torso / 2 : 4;
    S(p, r);
  }

  // Props are deferred: each returns draw fn(floorY) for back/mid/front layers.
  const back = [], mid = [], fr = [];
  const downNormal = front.y >= 0 ? front : { x: -front.x, y: -front.y };

  for (const pr of props) {
    const at = (name) => P[name] || P.hand;
    switch (pr.type) {
      case 'bench': {
        // pad along torso (and optionally thighs) on the downward side
        const a = add(P.hip, tdir, -(pr.extendBack ?? 12));
        const b = add(P.shoulder, tdir, pr.extendHead ?? 8);
        const o1 = W.torso / 2, o2 = o1 + 8;
        const q = [add(a, downNormal, o1), add(b, downNormal, o1), add(b, downNormal, o2), add(a, downNormal, o2)];
        q.forEach((p) => S(p));
        const lowA = q[3], lowB = q[2];
        if (pr.height) { S({ x: lowA.x, y: lowA.y + pr.height }); }
        back.push((floor) => {
          let s = '';
          for (const p of [lowA, lowB]) {
            const lx = p.x + (p === lowA ? 6 : -6) * Math.sign(lowB.x - lowA.x || 1);
            s += line({ x: lx, y: p.y }, { x: lx, y: floor }, 4, COL.prop);
          }
          return s + poly(q, COL.pad);
        });
        break;
      }
      case 'seat': {
        // horizontal pad under the hip, optional backrest along the torso, post to the floor
        const dir = Math.sign(Math.sin(rad(pose.th ?? 90))) || 1;
        const y0 = P.hip.y + W.torso / 2;
        const x0 = P.hip.x - 10 * dir, x1 = P.hip.x + 24 * dir;
        S({ x: x0, y: y0 + 6 }); S({ x: x1, y: y0 + 6 });
        const post = pr.height ?? null;
        if (post) S({ x: P.hip.x, y: y0 + 6 + post });
        let bk = null;
        if (pr.back) {
          const bn = { x: -front.x, y: -front.y };
          const a = add(P.hip, bn, W.torso / 2), b = add(add(P.shoulder, tdir, 4), bn, W.torso / 2);
          bk = [a, b, add(b, bn, 7), add(a, bn, 7)];
          bk.forEach((p) => S(p));
        }
        back.push((floor) =>
          line({ x: P.hip.x + 4 * dir, y: y0 + 6 }, { x: P.hip.x + 4 * dir, y: floor }, 5, COL.prop) +
          line({ x: P.hip.x - 12 * dir, y: floor }, { x: P.hip.x + 20 * dir, y: floor }, 5, COL.prop) +
          rect(Math.min(x0, x1), y0, Math.abs(x1 - x0), 7, COL.pad) + (bk ? poly(bk, COL.pad) : ''));
        break;
      }
      case 'block': {
        // box under a joint (hand, toe, ankle, shoulder...)
        const p = at(pr.at), w = pr.w ?? 30, h = pr.h ?? null;
        const top = p.y + (pr.at === 'shoulder' ? W.torso / 2 : 4);
        S({ x: p.x - w / 2, y: top }); S({ x: p.x + w / 2, y: top });
        if (h) S({ x: p.x, y: top + h });
        back.push((floor) => rect(p.x - w / 2 + (pr.dx ?? 0), top, w, (h ?? floor - top), COL.propLight, 3) +
          rect(p.x - w / 2 + (pr.dx ?? 0), top, w, 4, COL.prop, 2));
        break;
      }
      case 'cable': {
        const target = at(pr.to || 'tip');
        back.push((floor, ox, oy) => {
          const pul = { x: ox + pr.x, y: floor + pr.y };
          const colX = pul.x + (pr.colDx ?? (pr.x > 0 ? 10 : -10));
          return rect(colX - 5, Math.min(pul.y, floor) - 12, 10, Math.abs(floor - pul.y) + 12, COL.propLight, 2) +
            line(pul, target, 1.6, COL.cable) + circ(pul, 5, COL.prop);
        });
        pr._pulleyX = pr.x; pr._pulleyY = pr.y;
        break;
      }
      case 'barbell': {
        const p = at(pr.at || 'hand');
        S(p, 15);
        mid.push(() => circ(p, 15, COL.prop) + circ(p, 11, '#475569') + circ(p, 3, COL.propLight));
        break;
      }
      case 'dumbbell': {
        const ps = pr.both === false ? [P.hand] : [P.hand2, P.hand];
        ps.forEach((p) => S(p, 8));
        mid.push(() => (pr.both === false ? '' : circ(P.hand2, 7.5, '#8a97a8')));
        fr.push(() => circ(P.hand, 7.5, COL.prop) + circ(P.hand, 3, COL.propLight));
        break;
      }
      case 'kettle': {
        const p = P.hand; S(p, 10);
        fr.push(() => circ({ x: p.x, y: p.y + 7 }, 9, COL.prop) + circ(p, 3, COL.propLight));
        break;
      }
      case 'handle': {
        const p = at(pr.at || 'hand');
        fr.push(() => line({ x: p.x, y: p.y - 7 }, { x: p.x, y: p.y + 7 }, 5, COL.prop));
        break;
      }
      case 'bar': { // pull-up bar or parallel bars at the hands
        const p = P.hand;
        back.push(() => line({ x: p.x - 40, y: p.y - 3 }, { x: p.x + 40, y: p.y - 3 }, 5, COL.prop));
        break;
      }
      case 'dipbars': {
        const p = P.hand; const post = pr.post ?? 110;
        S({ x: p.x, y: p.y + post });
        back.push(() => line({ x: p.x - 24, y: p.y + 3 }, { x: p.x + 24, y: p.y + 3 }, 6, COL.prop) +
          line({ x: p.x + 18, y: p.y + 3 }, { x: p.x + 18, y: p.y + post }, 5, COL.prop));
        break;
      }
      case 'pad': { // roller pad on a joint (ankle/knee), on a given side
        const p = at(pr.at || 'ankle');
        const off = pr.off || { x: 0, y: 0 };
        const c = { x: p.x + off.x, y: p.y + off.y };
        S(c, 7);
        fr.push(() => circ(c, 7, COL.pad) + circ(c, 2.5, COL.propLight));
        break;
      }
      case 'platform': { // footplate perpendicular to the shin (leg press)
        const p = P.toe, n = { x: Math.sin(rad(pose.sh)), y: Math.cos(rad(pose.sh)) };
        const perp = { x: -n.y, y: n.x };
        const a = add(add(p, perp, 26), n, 3), b = add(add(p, perp, -26), n, 3);
        S(a); S(b);
        back.push(() => line(a, b, 6, COL.prop));
        break;
      }
      case 'wheel': {
        const p = P.hand; const c = { x: p.x, y: p.y + 6 };
        S(c, 10);
        fr.push(() => circ(c, 10, COL.prop) + circ(c, 4, COL.propLight));
        break;
      }
      case 'mat': {
        back.push((floor, ox) => rect(ox - 75, floor - 3, 150, 3, '#e2e8f0', 1));
        break;
      }
      default: break;
    }
  }

  const draw = () => {
    const segs = [];
    const c = (k, near) => (hl.has(k) ? (near ? COL.hi : COL.hiFar) : near ? COL.near : COL.far);
    // far limbs
    segs.push(line(P.hip, P.knee2, W.th, c('th', 0)), line(P.knee2, P.ankle2, W.sh, c('sh', 0)),
      line(P.ankle2, P.toe2, W.foot, c('foot', 0)));
    segs.push(line(P.shoulder, P.elbow2, W.ua, c('ua', 0)), line(P.elbow2, P.hand2, W.fa, c('fa', 0)),
      line(P.hand2, P.tip2, W.hand, c('fa', 0)));
    return segs.join('');
  };
  const drawBody = () => {
    const c = (k) => (hl.has(k) ? COL.hi : COL.near);
    let s = '';
    // torso: a thick capsule, with a highlighted half-band for chest/back/core
    s += line(P.hip, P.shoulder, W.torso, COL.near);
    if (hl.has('torsoFront') || hl.has('torsoBack')) {
      const side = hl.has('torsoFront') ? front : { x: -front.x, y: -front.y };
      const a = add(add(P.hip, tdir, muscleSpan(muscle)[0]), side, 4.5);
      const b = add(add(P.hip, tdir, muscleSpan(muscle)[1]), side, 4.5);
      s += line(a, b, 8, COL.hi);
    }
    s += circ(P.hip, W.torso / 2 + (hl.has('hip') ? 1.5 : 0), hl.has('hip') ? COL.hi : COL.near);
    s += line(P.shoulder, add(P.shoulder, tdir, L.neck), 7, COL.near);
    s += circ(P.head, L.head, COL.near);
    // a small nose dot shows which way the face points
    s += circ(add(P.head, front, L.head * 0.75), 2.2, '#e2e8f0');
    return { s, c };
  };
  const drawNear = (c) =>
    line(P.hip, P.knee, W.th, c('th')) + line(P.knee, P.ankle, W.sh, c('sh')) + line(P.ankle, P.toe, W.foot, COL.near);
  const drawNearArm = (c) =>
    line(P.shoulder, P.elbow, W.ua, c('ua')) + line(P.elbow, P.hand, W.fa, c('fa')) + line(P.hand, P.tip, W.hand, c('fa'));

  return {
    P, solids, props,
    render(floor, ox, oy) {
      const body = drawBody();
      return back.map((f) => f(floor, ox, oy)).join('') + draw() + body.s + mid.map((f) => f(floor)).join('') +
        drawNear(body.c) + drawNearArm(body.c) + fr.map((f) => f(floor)).join('');
    },
  };
}

// Portion of the torso (from hip) that lights up for chest/back/core.
function muscleSpan(m) {
  if (m === 'chest') return [32, 46];
  if (m === 'core') return [8, 30];
  return [14, 46];
}

/** Front-view figure, used where a side view hides the movement (e.g. lateral raise). */
function buildFront(pose, muscle) {
  const hl = HIGHLIGHT[muscle] || [];
  const hip = { x: 0, y: 0 }, top = { x: 0, y: -L.torso };
  const shL = { x: -16, y: -L.torso + 3 }, shR = { x: 16, y: -L.torso + 3 };
  const hipL = { x: -8, y: 0 }, hipR = { x: 8, y: 0 };
  const arm = (s, sign) => {
    const e = { x: s.x + sign * Math.sin(rad(pose.ua ?? 0)) * L.ua, y: s.y + Math.cos(rad(pose.ua ?? 0)) * L.ua };
    const h = { x: e.x + sign * Math.sin(rad(pose.fa ?? pose.ua ?? 0)) * L.fa, y: e.y + Math.cos(rad(pose.fa ?? pose.ua ?? 0)) * L.fa };
    return [e, h];
  };
  const leg = (h, sign) => {
    const k = { x: h.x + sign * Math.sin(rad(pose.th ?? 4)) * L.th, y: h.y + Math.cos(rad(pose.th ?? 4)) * L.th };
    const a = { x: k.x + sign * Math.sin(rad(pose.th ?? 4)) * L.sh, y: k.y + Math.cos(rad(pose.th ?? 4)) * L.sh };
    return [k, a, { x: a.x + sign * 7, y: a.y + 3 }];
  };
  const [eL, hL] = arm(shL, -1), [eR, hR] = arm(shR, 1);
  const [kL, aL, tL] = leg(hipL, -1), [kR, aR, tR] = leg(hipR, 1);
  const head = { x: 0, y: -L.torso - L.neck - L.head };
  const solids = [hL, hR, eL, eR, tL, tR, aL, aR, head].map((p) => ({ ...p, r: 5 }));
  solids.push({ ...head, r: L.head });
  const dbl = (pose.props || []).some((p) => p.type === 'dumbbell');
  if (dbl) { solids.push({ ...hL, r: 8 }, { ...hR, r: 8 }); }
  const P = { hip, hand: hR, hand2: hL, toe: tR, toe2: tL, ankle: aR, shoulder: shR };
  const armCol = hl.includes('ua') ? COL.hi : COL.near;
  return {
    P, solids, props: pose.props || [],
    render(floor) {
      let s = '';
      s += line(hipL, kL, W.th, COL.near) + line(kL, aL, W.sh, COL.near) + line(aL, tL, W.foot, COL.near);
      s += line(hipR, kR, W.th, COL.near) + line(kR, aR, W.sh, COL.near) + line(aR, tR, W.foot, COL.near);
      s += `<rect x="-17" y="${-L.torso - 2}" width="34" height="${L.torso + 8}" rx="12" fill="${COL.near}"/>`;
      s += line(top, { x: 0, y: -L.torso - L.neck }, 8, COL.near) + circ(head, L.head, COL.near);
      for (const [sh, e, h] of [[shL, eL, hL], [shR, eR, hR]]) {
        s += circ(sh, 6.5, hl.includes('ua') ? COL.hi : COL.near);
        s += line(sh, e, W.ua, armCol) + line(e, h, W.fa, COL.near);
        if (dbl) s += circ(h, 7.5, COL.prop) + circ(h, 3, COL.propLight);
      }
      return s;
    },
  };
}

function build(pose, muscle) {
  return pose.view === 'front' ? buildFront(pose, muscle) : buildSide(pose, muscle);
}

/** Normalise a pose: floor at y=0 with the hip at x=0, or the hands at (0,0) when hanging. */
function place(pose, muscle) {
  const b = build(pose, muscle);
  let ox = 0, oy = 0, floor = null;
  if (pose.anchor === 'hang') {
    ox = b.P.hand.x; oy = b.P.hand.y;
  } else {
    const maxY = Math.max(...b.solids.map((p) => p.y + (p.r || 0)));
    ox = b.P.hip.x; oy = maxY; floor = 0;
  }
  const xs = b.solids.map((p) => [p.x - (p.r || 0) - ox, p.x + (p.r || 0) - ox]).flat();
  const ys = b.solids.map((p) => [p.y - (p.r || 0) - oy, p.y + (p.r || 0) - oy]).flat();
  // cable pulleys extend the box
  for (const pr of b.props) {
    if (pr.type === 'cable') { xs.push(pr.x - 10, pr.x + 10); ys.push(pr.y - 14, 0); }
    if (pr.type === 'bar') { xs.push(b.P.hand.x - ox - 40, b.P.hand.x - ox + 40); }
  }
  return {
    floor, ox, oy,
    bbox: { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) },
    svg: () => `<g transform="translate(${r1(-ox)} ${r1(-oy)})">${b.render(floor === null ? oy + 150 : oy, ox, oy)}</g>`,
  };
}

/**
 * Render an exercise's poses as SVG strings that share one viewBox, so the movement
 * between start and end reads clearly. Returns an array of SVG strings.
 */
export function renderPoses(poses, muscle, { title = '' } = {}) {
  const placed = poses.map((p) => place(p, muscle));
  const bb = placed.reduce((a, p) => ({
    x0: Math.min(a.x0, p.bbox.x0), x1: Math.max(a.x1, p.bbox.x1),
    y0: Math.min(a.y0, p.bbox.y0), y1: Math.max(a.y1, p.bbox.y1),
  }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const pad = 14;
  let x0 = bb.x0 - pad, x1 = bb.x1 + pad, y0 = bb.y0 - pad, y1 = bb.y1 + pad;
  // keep a pleasant, consistent aspect ratio (about 1:1 to 4:3)
  let w = x1 - x0, h = y1 - y0;
  if (w < h) { const d = (h - w) / 2; x0 -= d; x1 += d; w = h; }
  if (w > h * 1.4) { const d = (w / 1.4 - h); y0 -= d; h = w / 1.4; }
  const vb = `${r1(x0)} ${r1(y0)} ${r1(w)} ${r1(h)}`;
  return placed.map((p, i) => {
    const floorLine = p.floor === null ? '' :
      `<rect x="${r1(x0)}" y="0" width="${r1(w)}" height="${r1(y1)}" fill="#f1f5f9"/>` +
      `<line x1="${r1(x0)}" y1="0" x2="${r1(x0 + w)}" y2="0" stroke="${COL.floor}" stroke-width="2"/>`;
    // the cable/floor props need the true floor in translated space; we render inside a group
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title} – ${i === 0 ? 'start' : 'end'} position">` +
      floorLine + p.svg() + '</svg>';
  });
}
