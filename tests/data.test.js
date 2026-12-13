// Content integrity: catches typos in ids, missing fields and broken plan links.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MUSCLES, EQUIPMENT, LEVELS } from '../public/data/muscles.js';
import { EXERCISES } from '../public/data/exercises.js';
import { PLANS } from '../public/data/plans.js';
import { BASICS, DISCLAIMER } from '../public/data/basics.js';
import { PARTS } from '../public/data/parts.js';
import { PATTERNS, LOWER_FIRST, TEMPO } from '../public/data/extras.js';

const muscleIds = new Set(MUSCLES.map((m) => m.id));
const equipIds = new Set(EQUIPMENT.map((e) => e.id));
const levelIds = new Set(LEVELS.map((l) => l.id));
const exIds = new Set(EXERCISES.map((e) => e.id));

test('there are 11 muscle groups with the required fields', () => {
  assert.equal(MUSCLES.length, 11);
  for (const m of MUSCLES) for (const k of ['id', 'name', 'view', 'what', 'tip']) assert.ok(m[k], `${m.id}.${k}`);
});

test('exercise ids are unique and URL-safe', () => {
  assert.equal(exIds.size, EXERCISES.length);
  for (const id of exIds) assert.match(id, /^[a-z0-9-]+$/);
});

test('every exercise is complete and uses valid references', () => {
  for (const e of EXERCISES) {
    assert.ok(muscleIds.has(e.muscle), `${e.id}: muscle ${e.muscle}`);
    assert.ok(equipIds.has(e.equipment), `${e.id}: equipment ${e.equipment}`);
    assert.ok(levelIds.has(e.level), `${e.id}: level ${e.level}`);
    assert.ok(['compound', 'isolation'].includes(e.kind), `${e.id}: kind`);
    for (const s of e.secondary) assert.ok(muscleIds.has(s), `${e.id}: secondary ${s}`);
    assert.ok(e.summary && e.safety, `${e.id}: summary/safety`);
    assert.ok(e.cues.length >= 3, `${e.id}: at least 3 cues`);
    assert.ok(e.mistakes.length >= 1, `${e.id}: at least 1 mistake`);
    assert.ok(e.poses.length >= 1 && e.poses.length <= 2, `${e.id}: 1–2 poses`);
    if (e.type === 'time') assert.ok(e.hold, `${e.id}: timed exercise needs a hold time`);
    else assert.equal(e.poses.length, 2, `${e.id}: rep exercises need start and end poses`);
  }
});

test('each muscle group has at least 4 exercises, and all three levels exist overall', () => {
  for (const m of MUSCLES) {
    const n = EXERCISES.filter((e) => e.muscle === m.id).length;
    assert.ok(n >= 4, `${m.id} has ${n}`);
  }
  for (const l of levelIds) assert.ok(EXERCISES.some((e) => e.level === l), l);
});

test('plans reference real exercises and cover all levels', () => {
  for (const p of PLANS) {
    assert.equal(p.schedule.length, p.days, `${p.id}: days`);
    for (const d of p.schedule) for (const [id, dose] of d.items) {
      assert.ok(exIds.has(id), `${p.id}/${d.name}: unknown exercise ${id}`);
      assert.ok(dose, `${p.id}/${d.name}/${id}: dose`);
    }
  }
  assert.deepEqual(new Set(PLANS.map((p) => p.level)), levelIds);
});

test('basics and disclaimer are present', () => {
  assert.ok(BASICS.length >= 5);
  assert.ok(BASICS.some((b) => b.advanced));
  assert.match(DISCLAIMER, /not medical advice/);
});

test('every muscle group has its individual muscles described', () => {
  for (const m of MUSCLES) {
    assert.ok(PARTS[m.id]?.length >= 2, `${m.id} parts`);
    for (const p of PARTS[m.id]) for (const k of ['id', 'name', 'sci', 'what']) assert.ok(p[k], `${m.id}/${p.id}.${k}`);
  }
});

test('every exercise has a focus area, pro tips and a movement pattern', () => {
  const partIds = new Set(Object.values(PARTS).flat().map((p) => p.id));
  for (const e of EXERCISES) {
    assert.ok(e.targets?.length >= 1, `${e.id}: targets`);
    for (const t of e.targets) assert.ok(partIds.has(t), `${e.id}: unknown part ${t}`);
    assert.ok(e.tips?.length >= 2, `${e.id}: tips`);
    assert.ok(PATTERNS[e.pattern], `${e.id}: pattern ${e.pattern}`);
  }
  for (const id of [...LOWER_FIRST, ...Object.keys(TEMPO)]) assert.ok(exIds.has(id), `unknown id ${id}`);
});

test('every individual muscle has at least one exercise that trains it', () => {
  for (const p of Object.values(PARTS).flat()) {
    assert.ok(EXERCISES.some((e) => e.targets.includes(p.id)), `${p.id} has no exercise`);
  }
});
