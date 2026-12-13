// The individual muscles inside each group, so people know what they are training.
export const PARTS = {
  chest: [
    { id: 'upper-chest', name: 'Upper chest', sci: 'Clavicular head of pectoralis major', what: 'Fibres from the collarbone. They lift the arms forward and up, giving the upper chest its fullness.' },
    { id: 'mid-chest', name: 'Middle chest', sci: 'Sternal head of pectoralis major', what: 'The largest part of the chest. It brings the arms across the body in pressing and fly movements.' },
    { id: 'lower-chest', name: 'Lower chest', sci: 'Costal (lower) fibres of pectoralis major', what: 'Lower fibres that pull the arms down and across, as in dips and high-to-low cable flyes.' },
  ],
  back: [
    { id: 'lats', name: 'Lats', sci: 'Latissimus dorsi', what: 'The big wing-shaped muscles. They pull the arms down and back and create back width.' },
    { id: 'mid-back', name: 'Middle back', sci: 'Rhomboids & middle trapezius', what: 'Squeeze the shoulder blades together. They build back thickness and good posture.' },
    { id: 'upper-traps', name: 'Upper traps', sci: 'Upper trapezius', what: 'Lift and support the shoulder blades and neck; they work hard when you carry heavy loads.' },
    { id: 'lower-back', name: 'Lower back', sci: 'Erector spinae', what: 'Run along the spine and keep it straight when you bend and lift.' },
  ],
  shoulders: [
    { id: 'front-delt', name: 'Front delts', sci: 'Anterior deltoid', what: 'Raise the arm forward. Every press works them a lot.' },
    { id: 'side-delt', name: 'Side delts', sci: 'Lateral deltoid', what: 'Raise the arm out to the side. They make the shoulders look wider.' },
    { id: 'rear-delt', name: 'Rear delts', sci: 'Posterior deltoid', what: 'Pull the arm back. Often undertrained; important for shoulder health and posture.' },
    { id: 'rotator-cuff', name: 'Rotator cuff', sci: 'Supraspinatus, infraspinatus, teres minor, subscapularis', what: 'Four small muscles that hold the shoulder joint steady during every arm movement.' },
  ],
  biceps: [
    { id: 'biceps-long', name: 'Biceps long head', sci: 'Biceps brachii, long head', what: 'The outer part. It is stretched most when the arm is behind the body (incline curls).' },
    { id: 'biceps-short', name: 'Biceps short head', sci: 'Biceps brachii, short head', what: 'The inner part. It is worked most with the arm in front of the body (preacher curls).' },
    { id: 'brachialis', name: 'Brachialis', sci: 'Brachialis', what: 'Lies under the biceps and is the strongest elbow bender. Building it pushes the biceps up and out.' },
  ],
  triceps: [
    { id: 'triceps-long', name: 'Long head', sci: 'Triceps brachii, long head', what: 'The biggest head, on the inside back of the arm. Trained best with the arm overhead.' },
    { id: 'triceps-lateral', name: 'Lateral head', sci: 'Triceps brachii, lateral head', what: 'The outer horseshoe shape. Hit hard by pushdowns and dips.' },
    { id: 'triceps-medial', name: 'Medial head', sci: 'Triceps brachii, medial head', what: 'Deep, near the elbow. It works in every triceps exercise, especially at lockout.' },
  ],
  forearms: [
    { id: 'wrist-flexors', name: 'Wrist flexors', sci: 'Flexor carpi group', what: 'Inside of the forearm. They close the hand and bend the wrist; key for grip.' },
    { id: 'wrist-extensors', name: 'Wrist extensors', sci: 'Extensor carpi group', what: 'Top of the forearm. They lift the back of the hand and balance the flexors (helps prevent tennis elbow).' },
    { id: 'brachioradialis', name: 'Brachioradialis', sci: 'Brachioradialis', what: 'The thick muscle near the elbow on the thumb side. Hammer and reverse curls target it.' },
  ],
  core: [
    { id: 'rectus-abdominis', name: 'Six-pack (rectus abdominis)', sci: 'Rectus abdominis', what: 'Bends the spine forward. "Upper" and "lower" abs are one muscle; crunches stress the top, leg raises the bottom.' },
    { id: 'obliques', name: 'Obliques', sci: 'Internal & external obliques', what: 'On the sides of the waist. They twist and bend you sideways and resist twisting.' },
    { id: 'transverse-abdominis', name: 'Deep core', sci: 'Transverse abdominis', what: 'A deep belt of muscle that braces the spine. Trained by planks, dead bugs and good bracing.' },
  ],
  glutes: [
    { id: 'glute-max', name: 'Gluteus maximus', sci: 'Gluteus maximus', what: 'The largest muscle in the body. It drives the hips forward when you stand, climb and sprint.' },
    { id: 'glute-med', name: 'Gluteus medius & minimus', sci: 'Gluteus medius / minimus', what: 'On the side of the hip. They keep the pelvis level and the knees from caving in on one-leg work.' },
  ],
  quads: [
    { id: 'rectus-femoris', name: 'Rectus femoris', sci: 'Rectus femoris', what: 'The middle quad that also crosses the hip. Leg extensions isolate it best.' },
    { id: 'vastus-lateralis', name: 'Outer quad', sci: 'Vastus lateralis', what: 'The largest quad muscle, on the outside of the thigh; it gives thigh width.' },
    { id: 'vastus-medialis', name: 'Inner quad (teardrop)', sci: 'Vastus medialis', what: 'The teardrop shape above the inner knee. It helps steady the kneecap; deep squats train it well.' },
  ],
  hamstrings: [
    { id: 'biceps-femoris', name: 'Biceps femoris', sci: 'Biceps femoris (long & short head)', what: 'The outer hamstring. It is the most often strained one, so Nordic curls are popular to protect it.' },
    { id: 'semis', name: 'Inner hamstrings', sci: 'Semitendinosus & semimembranosus', what: 'The inner hamstrings. They bend the knee and extend the hip; leg curls and RDLs both train them.' },
  ],
  calves: [
    { id: 'gastrocnemius', name: 'Gastrocnemius', sci: 'Gastrocnemius', what: 'The visible upper calf. It works most with the knee straight (standing raises).' },
    { id: 'soleus', name: 'Soleus', sci: 'Soleus', what: 'The flat muscle under the gastrocnemius. It works most with the knee bent (seated raises) and matters for running.' },
    { id: 'tibialis', name: 'Shin muscle', sci: 'Tibialis anterior', what: 'Front of the lower leg. It lifts the toes and helps with knee and ankle health.' },
  ],
};
