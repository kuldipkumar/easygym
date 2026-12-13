// Pure helpers (no DOM) so they can be unit-tested with node --test.
import { GOALS } from '../data/muscles.js';

const LEVEL_ORDER = { beginner: 0, intermediate: 1, advanced: 2 };

export function normalise(s) {
  return String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Filter exercises by muscle, equipment (array), level (array) and a free-text query. */
export function filterExercises(list, { muscle = null, equipment = [], level = [], q = '' } = {}) {
  const words = normalise(q).split(' ').filter(Boolean);
  return list.filter((e) => {
    if (muscle && e.muscle !== muscle) return false;
    if (equipment.length && !equipment.includes(e.equipment)) return false;
    if (level.length && !level.includes(e.level)) return false;
    if (words.length) {
      const hay = normalise([e.name, e.muscle, e.equipment, e.level, ...(e.secondary || [])].join(' '));
      return words.every((w) => hay.includes(w));
    }
    return true;
  });
}

/** Sort by level (beginner first), then name. */
export function sortExercises(list) {
  return [...list].sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] || a.name.localeCompare(b.name));
}

/**
 * Sets/reps/rest rows for an exercise, adjusted for its type:
 * timed holds, isolation moves (no very low reps), and calves (higher reps).
 */
export function repTable(ex) {
  if (ex.type === 'time') {
    return [
      { goal: 'Beginner', sets: '2–3', reps: ex.hold || '20–40 s', rest: '60 s' },
      { goal: 'Building up', sets: '3', reps: 'Add 5–10 s each week', rest: '60 s' },
    ];
  }
  return GOALS.map((g) => {
    let { sets, reps, rest } = g;
    if (ex.kind === 'isolation' && g.id === 'strength') { reps = '6–8'; sets = '3'; rest = '90 s'; }
    if (ex.muscle === 'calves' || ex.muscle === 'forearms') {
      if (g.id === 'strength') reps = '8–10';
      if (g.id === 'muscle') reps = '12–15';
      if (g.id === 'endurance') reps = '20–25';
    }
    return { goal: g.name, sets, reps, rest, effort: g.effort };
  });
}

export function byId(list) {
  return Object.fromEntries(list.map((x) => [x.id, x]));
}

/** Parse a hash route like "#/exercise/push-up" into { name, id }. */
export function parseRoute(hash) {
  const parts = String(hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
  const name = parts[0] || 'home';
  return { name, id: parts[1] ? decodeURIComponent(parts[1]) : null };
}
