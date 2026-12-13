# EasyGym: Design (fast-tracked HLD and LLD)

## High-level design
```mermaid
flowchart LR
  U[Phone browser / installed PWA] -->|HTTPS| CF[Cloudflare Pages: static files]
  U --> SW[Service worker: offline cache]
  SW --> C[(Cache Storage)]
  subgraph App [Static app, no backend]
    R[Hash router] --> V[Views]
    V --> D[Content data: muscles, exercises, plans]
    V --> F[Figure engine: SVG from pose data]
  end
```

### Tech stack and the reason for each choice
| Layer | Choice | Why |
|---|---|---|
| UI | Plain HTML, CSS and ES modules (no framework, no build step) | Small and fast; nothing to maintain; easy for Capacitor to wrap later |
| Routing | Hash routes (`#/muscle/chest`) | Works on any static host and offline, with no server rewrites |
| Content | JS data modules | Adding an exercise means editing data only; checked by unit tests |
| Illustrations | Our own posable SVG figure, driven by joint angles | 120+ consistent, original pictures from data, with no licensing risk; tiny files |
| Offline | Service worker that pre-caches the app files | The whole app works in a gym basement with no signal |
| Hosting | Cloudflare Pages, from a public GitHub repo | Free; global CDN; deploys automatically on every push |
| Tests | `node --test` | No extra dependencies |
| Native (later) | Capacitor | Reuses the same web code for iOS and Android |

### Future (MVP 2) without a redesign
- Tracking is stored on the device (IndexedDB) first.
- Optional sync to a backend (Supabase or Firebase) when accounts arrive.
- The personalisation engine works over the same exercise data.

## Low-level design

### Data model
- **Muscle**: `id`, `name`, `view` (front/back), `what` (its function), `tips`.
- **Exercise**: `id`, `name`, `muscle`, `secondary[]`, `equipment`, `level`, `type` (reps/time), `cues[]`, `mistakes[]`, `breathing`, `safety`, `advanced?`, `poses {start, end}`, `props`.
- **Pose**: absolute segment angles in degrees, with 0 pointing straight down and positive values rotating towards the direction the figure faces. Segments: `torso`, `head`, upper arm/forearm (near and far), thigh/shin (near and far). Plus `anchor` (floor/hang/seat) and `props`.
- **Plan**: `id`, `name`, `level`, `days[] {name, items[] {exercise, sets, reps}}`.
- **Goal table**: strength 3–5 × 3–6 (rest 2–3 min); muscle building 3–4 × 8–12 (60–90 s); endurance 2–3 × 15–20 (30–60 s).

### Screens
1. **Home**: body map with a front/back toggle, plus quick links to Library, Plans and Basics.
2. **Muscle**: description, then exercise cards (thumbnail, equipment, level).
3. **Exercise**: start and end illustrations, cues, sets/reps table, mistakes, breathing, safety, and an advanced box where relevant.
4. **Library**: search, equipment chips and level chips, then the results list.
5. **Plans**: plan cards, then a plan detail page with its days.
6. **Basics**: warm-up, choosing a weight, progression, recovery and intensity techniques.
7. **Disclaimer**: a modal on first visit (remembered in localStorage) and a footer link.

### Security
- Static site with no input sent to any server.
- Strict Content-Security-Policy through `_headers`.
- All content rendered with `textContent`, never `innerHTML` from user input.
