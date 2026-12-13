// Starter plans. Each item references an exercise id.
export const PLANS = [
  {
    id: 'full-body-3', name: '3-day full body', level: 'beginner', days: 3,
    goal: 'Learn the main movements and build a base of strength.',
    howTo: 'Train on 3 non-consecutive days, e.g. Mon/Wed/Fri. Rest 60–90 s between sets. Each week, try to add 1 rep or a little weight.',
    schedule: [
      { name: 'Day 1', items: [
        ['goblet-squat', '3 × 10'], ['db-bench-press', '3 × 10'], ['lat-pulldown', '3 × 10'],
        ['db-shoulder-press', '2 × 10'], ['lying-leg-curl', '2 × 12'], ['plank', '3 × 30 s'],
      ] },
      { name: 'Day 2', items: [
        ['leg-press', '3 × 10'], ['machine-chest-press', '3 × 10'], ['seated-cable-row', '3 × 10'],
        ['glute-bridge', '3 × 12'], ['db-curl', '2 × 12'], ['cable-pushdown', '2 × 12'],
      ] },
      { name: 'Day 3', items: [
        ['step-up', '3 × 10 each leg'], ['push-up', '3 × as many as you can (stop 1–2 short)'], ['db-bent-row', '3 × 10'],
        ['lateral-raise', '2 × 12'], ['seated-calf-raise', '2 × 15'], ['dead-bug', '3 × 8 each side'],
      ] },
    ],
  },
  {
    id: 'upper-lower-4', name: '4-day upper / lower', level: 'intermediate', days: 4,
    goal: 'Build muscle and strength with more volume per muscle.',
    howTo: 'Upper A, Lower A, rest, Upper B, Lower B, rest, rest. Heavy compound lifts first (rest 2–3 min), accessories after (60–90 s).',
    schedule: [
      { name: 'Upper A', items: [
        ['barbell-bench-press', '4 × 6–8'], ['barbell-row', '4 × 6–8'], ['db-shoulder-press', '3 × 8–10'],
        ['lat-pulldown', '3 × 10–12'], ['db-curl', '3 × 10–12'], ['cable-pushdown', '3 × 10–12'],
      ] },
      { name: 'Lower A', items: [
        ['back-squat', '4 × 6–8'], ['romanian-deadlift', '3 × 8–10'], ['leg-press', '3 × 10–12'],
        ['seated-leg-curl', '3 × 10–12'], ['standing-calf-raise', '4 × 12–15'], ['plank', '3 × 45 s'],
      ] },
      { name: 'Upper B', items: [
        ['incline-db-press', '4 × 8–10'], ['seated-cable-row', '4 × 8–10'], ['overhead-press', '3 × 6–8'],
        ['face-pull', '3 × 12–15'], ['hammer-curl', '3 × 10–12'], ['overhead-db-extension', '3 × 10–12'],
      ] },
      { name: 'Lower B', items: [
        ['hip-thrust', '4 × 8–10'], ['walking-lunge', '3 × 10 each leg'], ['leg-extension', '3 × 12–15'],
        ['lying-leg-curl', '3 × 10–12'], ['seated-calf-raise', '4 × 15'], ['hanging-knee-raise', '3 × 10–15'],
      ] },
    ],
  },
  {
    id: 'ppl-5', name: '5-day push / pull / legs + upper / lower', level: 'advanced', days: 5,
    goal: 'High-volume training for experienced lifters, with strength and size work.',
    howTo: 'Push, Pull, Legs, rest, Upper, Lower, rest. Use RPE 7–9 on main lifts; leave 0–2 reps in reserve on accessories.',
    schedule: [
      { name: 'Push', items: [
        ['barbell-bench-press', '4 × 4–6'], ['incline-db-press', '3 × 8–10'], ['overhead-press', '3 × 6–8'],
        ['lateral-raise', '4 × 12–15'], ['parallel-dip', '3 × 8–10'], ['skull-crusher', '3 × 10–12'],
      ] },
      { name: 'Pull', items: [
        ['deadlift', '3 × 3–5'], ['pull-up', '4 × 6–8'], ['barbell-row', '3 × 6–8'],
        ['face-pull', '3 × 15'], ['incline-db-curl', '3 × 10–12'], ['reverse-curl', '2 × 12'],
      ] },
      { name: 'Legs', items: [
        ['back-squat', '4 × 4–6'], ['romanian-deadlift', '3 × 6–8'], ['bulgarian-split-squat', '3 × 8 each leg'],
        ['seated-leg-curl', '3 × 10–12'], ['single-leg-calf-raise', '3 × 12 each leg'], ['ab-wheel', '3 × 8–10'],
      ] },
      { name: 'Upper', items: [
        ['db-bench-press', '3 × 8–12'], ['seated-cable-row', '3 × 10–12'], ['db-shoulder-press', '3 × 10'],
        ['lat-pulldown', '3 × 10–12'], ['cable-fly', '3 × 12–15'], ['cable-curl', '3 × 12'], ['cable-pushdown', '3 × 12'],
      ] },
      { name: 'Lower', items: [
        ['front-squat', '3 × 6–8'], ['hip-thrust', '3 × 8–10'], ['nordic-curl', '3 × 4–6'],
        ['leg-extension', '3 × 12–15'], ['leg-press-calf', '4 × 12–15'], ['hanging-knee-raise', '3 × 12'],
      ] },
    ],
  },
];
