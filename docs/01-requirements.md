# EasyGym: Requirements (MVP 1)

**Status:** Approved by the product owner (Kuldip), 13 Dec 2026.

## Overview
EasyGym is a free, mobile-first web guide. Anyone in a gym can pick a muscle group, see which exercises train it with the equipment around them, see the correct posture, and know how many sets and reps to do for their goal. MVP 1 is a static website that works offline and installs to the home screen (a PWA). Personalisation, tracking and the app stores come in later versions.

## Personas
| Persona | Needs |
|---|---|
| Beginner (new gym member) | Safe basics, correct form, simple plans |
| Intermediate (6–24 months) | Variety, which exercise suits which goal, structured splits |
| Advanced | Harder variations, intensity techniques (tempo, supersets, drop sets, effort level) |

## Platform
- A mobile-first PWA: works offline and can be installed.
- Built so it can be wrapped as iOS/Android apps with Capacitor later, without a rewrite.

## Functional requirements
1. Body map (front and back): tap a muscle to open it. The 11 groups are chest, back, shoulders, biceps, triceps, forearms, core, glutes, quads, hamstrings, calves.
2. Muscle page: what the muscle does, plus its exercises.
3. Exercise library: about 5–6 exercises per group, each tagged by equipment (machine, dumbbell, barbell, cable, bodyweight) and level (beginner, intermediate, advanced).
4. Exercise page with:
   - two posture illustrations (start and end position)
   - form cues
   - common mistakes
   - breathing and safety notes
5. Sets, reps and rest for each goal: strength, muscle building, endurance. Advanced exercises add tempo and intensity techniques.
6. Filters by equipment and level, plus search by name.
7. Starter plans:
   - 3-day full body (beginner)
   - 4-day upper/lower (intermediate)
   - 5-day push/pull/legs (advanced)
8. Basics page: warm-up, choosing a weight, how to progress, rest and recovery.
9. Works offline after the first visit and can be installed to the home screen.
10. Safety disclaimer on first launch and in the footer.

## Non-functional requirements
- Loads in under 2 s on 4G. Lighthouse score of 90+ for performance, accessibility and best practices.
- Meets WCAG 2.1 AA contrast. Usable at 360 px wide. Large tap targets. Every illustration has alt text.
- No backend, no login, and no personal data.
- Content is kept as data, so adding an exercise needs no code change.
- Free hosting on Cloudflare Pages, from a public GitHub repo.

## Out of scope for MVP 1
- Accounts
- Workout tracking
- Personalised plans
- Video
- Nutrition
- Payments
- Languages other than English
- App store submission

## Assumptions and risks
- Illustrations are original and drawn from a data-driven posable figure. They use a clean instructional style, not photo-realism.
- Content follows established training guidelines. A trainer should review it before a public launch.
