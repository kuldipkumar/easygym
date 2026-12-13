# EasyGym

A free, mobile-first gym guide. Pick a muscle, see the best exercises for the equipment you have, see the correct posture, and know how many sets and reps to do. It works offline and installs to your home screen (PWA).

**Status:** MVP 1 (static web app). Next: tracking and personalisation (MVP 2), then App Store and Play Store builds through Capacitor (MVP 3).

## What's inside
- **Body map** (front and back) covering 11 muscle groups.
- **64 exercises** across machine, dumbbell, barbell, cable and bodyweight, for beginner, intermediate and advanced levels. Each one has:
  - start and end illustrations
  - form cues and common mistakes
  - breathing and safety notes
  - sets, reps and rest for each goal
- **Library:** equipment and level filters, plus search.
- **Starter plans:** 3-day full body (beginner), 4-day upper/lower (intermediate), 5-day push/pull/legs plus upper/lower (advanced).
- **Gym basics:** warm-up, choosing a weight, progression, volume, recovery, breathing and advanced techniques.
- **Offline support** through a service worker, plus a first-visit disclaimer.

Each exercise plays as a **looping animation** with tempo labels (lift fast, lower slowly). Muscle pages break each group into its individual muscles, and each exercise shows its main focus, pro tips, and the same movement with other equipment. To use real video for an exercise, add a `media` URL (MP4/WebM/GIF) to it in the data and it will replace the drawing.

All illustrations are **original**. They are drawn at runtime by `public/js/figure.js` from joint angles stored in the data, so adding an exercise means adding data, not artwork.

## Project layout
```
public/            ← the website (deploy this folder as-is; no build step)
  index.html, css/, icons/, manifest.webmanifest, sw.js, _headers
  js/app.js        router and views
  js/figure.js     posable SVG figure engine
  js/bodymap.js    front/back body map
  js/logic.js      pure helpers (filter, search, rep tables, routing)
  data/            muscles, exercises, plans, basics (all content lives here)
tests/             node --test unit tests
tools/review.mjs   renders every illustration on one page for visual review
docs/              requirements, backlog, design
```

## Run locally
```bash
cd public && python3 -m http.server 8080   # then open http://localhost:8080
npm test                                   # unit tests (Node 20+)
node tools/review.mjs && open /tmp/review.html   # review all illustrations
```

## Deploy (Cloudflare Pages)
1. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git** and pick `kuldipkumar/easygym`.
2. Set **Build command** to *(none)* and **Build output directory** to `public`.
3. Save and deploy. Every push to `main` redeploys automatically.

When you change any file, bump `VERSION` in `public/sw.js` so installed phones pick up the update.

## Adding an exercise
Add an entry to `public/data/exercises.js` with an id, muscle, equipment, level, cues, mistakes, safety, and two poses. Then run `npm test` and `node tools/review.mjs` to check the illustration.

## Disclaimer
General fitness information, not medical advice.
