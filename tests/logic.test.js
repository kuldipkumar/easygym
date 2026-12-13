import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterExercises, sortExercises, repTable, parseRoute, normalise, byId } from '../public/js/logic.js';
import { EXERCISES } from '../public/data/exercises.js';

const X = byId(EXERCISES);

test('filter by muscle', () => {
  const r = filterExercises(EXERCISES, { muscle: 'chest' });
  assert.ok(r.length >= 4);
  assert.ok(r.every((e) => e.muscle === 'chest'));
});

test('equipment and level filters combine (AND across groups, OR within a group)', () => {
  const r = filterExercises(EXERCISES, { equipment: ['dumbbell', 'cable'], level: ['beginner'] });
  assert.ok(r.length > 0);
  assert.ok(r.every((e) => ['dumbbell', 'cable'].includes(e.equipment) && e.level === 'beginner'));
});

test('search is case-insensitive and matches partial words, muscles and equipment', () => {
  assert.ok(filterExercises(EXERCISES, { q: 'SQUAT' }).some((e) => e.id === 'goblet-squat'));
  assert.ok(filterExercises(EXERCISES, { q: 'bench' }).some((e) => e.id === 'db-bench-press'));
  assert.ok(filterExercises(EXERCISES, { q: 'cable chest' }).every((e) => e.equipment === 'cable'));
  assert.equal(filterExercises(EXERCISES, { q: 'zzzz' }).length, 0);
});

test('sorting puts beginners first, then by name', () => {
  const s = sortExercises(filterExercises(EXERCISES, { muscle: 'back' }));
  const order = { beginner: 0, intermediate: 1, advanced: 2 };
  for (let i = 1; i < s.length; i++) assert.ok(order[s[i - 1].level] <= order[s[i].level]);
});

test('rep table: compound has 3 goals; isolation avoids very low reps; timed shows hold', () => {
  const comp = repTable(X['back-squat']);
  assert.equal(comp.length, 3);
  assert.equal(comp[0].reps, '3–6');
  assert.equal(repTable(X['db-curl'])[0].reps, '6–8');
  assert.equal(repTable(X['standing-calf-raise'])[1].reps, '12–15');
  assert.match(repTable(X['plank'])[0].reps, /s/);
});

test('route parsing', () => {
  assert.deepEqual(parseRoute(''), { name: 'home', id: null });
  assert.deepEqual(parseRoute('#/'), { name: 'home', id: null });
  assert.deepEqual(parseRoute('#/exercise/push-up'), { name: 'exercise', id: 'push-up' });
  assert.deepEqual(parseRoute('#/muscle/chest'), { name: 'muscle', id: 'chest' });
});

test('normalise strips punctuation and accents', () => {
  assert.equal(normalise("Farmer's  WALK!"), 'farmer s walk');
});
