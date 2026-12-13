import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPoses, joints, lerpPose, frameBox, drawFrame } from '../public/js/figure.js';
import { EXERCISES } from '../public/data/exercises.js';

test('joint geometry: standing pose puts the shoulder above the hip and feet below', () => {
  const { P } = joints({ t: 0, ua: 0, fa: 0, th: 0, sh: 0 });
  assert.ok(P.shoulder.y < P.hip.y);
  assert.ok(P.ankle.y > P.knee.y && P.knee.y > P.hip.y);
  assert.ok(Math.abs(P.shoulder.x) < 1e-9);
});

test('positive limb angles rotate towards the front (right)', () => {
  const { P } = joints({ ua: 90, fa: 90 });
  assert.ok(P.hand.x > P.shoulder.x + 50);
});

test('every exercise renders valid, finite SVG with a shared viewBox', () => {
  for (const e of EXERCISES) {
    const svgs = renderPoses(e.poses, e.muscle, { title: e.name });
    assert.equal(svgs.length, e.poses.length, e.id);
    const vbs = svgs.map((s) => s.match(/viewBox="([^"]+)"/)[1]);
    assert.ok(vbs.every((v) => v === vbs[0]), `${e.id}: poses share a viewBox`);
    for (const s of svgs) {
      assert.ok(s.startsWith('<svg') && s.endsWith('</svg>'), e.id);
      assert.ok(!/NaN|Infinity|undefined/.test(s), `${e.id}: no NaN/undefined in SVG`);
      assert.match(s, /aria-label="/, `${e.id}: has alt text`);
    }
  }
});

test('animation: interpolated frames are valid and halfway angles are halfway', () => {
  const m = lerpPose({ ua: 0, th: 10 }, { ua: 90, th: 30 }, 0.5);
  assert.equal(m.ua, 45); assert.equal(m.th, 20);
  for (const e of EXERCISES) {
    if (e.poses.length < 2) continue;
    const box = frameBox(e.poses, e.muscle);
    for (const t of [0, 0.33, 0.66, 1]) {
      const s = drawFrame(lerpPose(e.poses[0], e.poses[1], t), e.muscle, box);
      assert.ok(!/NaN|Infinity|undefined/.test(s), `${e.id} @ ${t}`);
    }
  }
});
