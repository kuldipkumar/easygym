// The 11 muscle groups shown on the body map.
export const MUSCLES = [
  { id: 'chest', name: 'Chest', view: 'front', latin: 'Pectoralis major & minor',
    what: 'Pushes your arms forward and across your body: pushing a door, getting up off the floor.',
    tip: 'Keep your shoulder blades pulled back and down on every press; it protects the shoulders and puts the work on the chest.' },
  { id: 'back', name: 'Back', view: 'back', latin: 'Lats, rhomboids, trapezius, spinal erectors',
    what: 'Pulls your arms down and back, and keeps your spine upright: rowing, climbing, lifting things off the floor.',
    tip: 'Think "elbows to hips" when you pull. Let the back do the work, not the arms.' },
  { id: 'shoulders', name: 'Shoulders', view: 'front', latin: 'Deltoids (front, side, rear)',
    what: 'Lifts your arms forward, out to the side and backwards, including overhead.',
    tip: 'Train all three parts: presses for the front, lateral raises for the side, face pulls for the rear.' },
  { id: 'biceps', name: 'Biceps', view: 'front', latin: 'Biceps brachii, brachialis',
    what: 'Bends your elbow and turns your palm up: carrying bags, lifting a child.',
    tip: 'Keep your elbows still by your sides. If they swing, the weight is too heavy.' },
  { id: 'triceps', name: 'Triceps', view: 'back', latin: 'Triceps brachii (3 heads)',
    what: 'Straightens your elbow: pushing, pressing overhead. It is two-thirds of your upper-arm size.',
    tip: 'Overhead exercises stretch the long head; pushdowns hit the outer heads. Do both.' },
  { id: 'forearms', name: 'Forearms', view: 'front', latin: 'Wrist flexors & extensors, brachioradialis',
    what: 'Controls your grip and wrists. A strong grip helps every pulling exercise.',
    tip: 'Heavy carries and hangs build grip fast. Avoid straps until your grip becomes the limit.' },
  { id: 'core', name: 'Core', view: 'front', latin: 'Rectus abdominis, obliques, transverse abdominis',
    what: 'Stabilises and bends your trunk; it transfers force between your upper and lower body.',
    tip: 'Brace as if about to be poked in the stomach: tight, but still breathing.' },
  { id: 'glutes', name: 'Glutes', view: 'back', latin: 'Gluteus maximus, medius, minimus',
    what: 'Extends and stabilises your hips: standing up, climbing stairs, sprinting.',
    tip: 'Squeeze at the top of every rep and keep your ribs down so the lower back does not take over.' },
  { id: 'quads', name: 'Quads', view: 'front', latin: 'Quadriceps (4 muscles)',
    what: 'Straightens your knee: standing up from a chair, climbing, jumping.',
    tip: 'Knees may travel past the toes as long as your heels stay down and it is pain-free.' },
  { id: 'hamstrings', name: 'Hamstrings', view: 'back', latin: 'Biceps femoris, semitendinosus, semimembranosus',
    what: 'Bends your knee and extends your hip; important for running and protecting the knees.',
    tip: 'Train both jobs: a hip hinge (Romanian deadlift) and a knee curl (leg curl).' },
  { id: 'calves', name: 'Calves', view: 'back', latin: 'Gastrocnemius, soleus',
    what: 'Points your foot and pushes you off the ground when walking, running and jumping.',
    tip: 'Pause at the bottom stretch and the top squeeze; bouncing wastes most of the rep.' },
];

export const EQUIPMENT = [
  { id: 'machine', name: 'Machine' },
  { id: 'dumbbell', name: 'Dumbbell' },
  { id: 'barbell', name: 'Barbell' },
  { id: 'cable', name: 'Cable' },
  { id: 'bodyweight', name: 'Bodyweight' },
];

export const LEVELS = [
  { id: 'beginner', name: 'Beginner' },
  { id: 'intermediate', name: 'Intermediate' },
  { id: 'advanced', name: 'Advanced' },
];

// Sets, reps and rest by goal (general guidance for healthy adults).
export const GOALS = [
  { id: 'strength', name: 'Strength', sets: '3–5', reps: '3–6', rest: '2–3 min', effort: 'Heavy; 1–3 reps left in reserve' },
  { id: 'muscle', name: 'Muscle building', sets: '3–4', reps: '8–12', rest: '60–90 s', effort: 'Moderate-heavy; 1–2 reps left' },
  { id: 'endurance', name: 'Endurance & toning', sets: '2–3', reps: '15–20', rest: '30–60 s', effort: 'Light-moderate; steady pace' },
];
