# Charter

**The training and match book for youth soccer coaches.**

Charter is an offline-first Progressive Web App (PWA) built for coaches who want a fast, no-fuss way to plan sessions, take attendance, log matches, and track every player's development — with zero internet required on the sideline.

---

## What it does

### Squad
- Add and manage your full roster with jersey numbers, positions, date of birth, and parent contacts
- Flag players with medical notes so they're always visible at a glance
- View last-5-session attendance dots per player on the roster

### Sessions
- Plan sessions with a date, theme, duration, and location
- Build a drill plan from a curated drill library (passing, shooting, pressing, SSGs, and more) or create your own custom drills
- Run sessions with an interactive drill checklist
- Take a full register (present / late / absent) per player
- Log post-session notes and mark sessions complete

### Matches
- Log every match with opponent, date, venue (home/away), and competition type
- Record the score with a tap-based stepper
- Track appearances (starter / sub), goals, and assists per player
- View season summary: W-D-L record, goals for, and goals against

### Player Profiles
- Full editable profile: name, kit number, position, DOB, parent/guardian contacts
- Attendance tab: per-session history and attendance percentage
- Matches tab: career appearances, goals, and assists

### Offline & Data
- Works completely offline — no account, no server, no internet needed
- All data stored locally via `localStorage`
- Export a full JSON backup and restore it on any device
- Export an attendance report as a `.txt` file
- Splash screen with animated ball-into-goal intro
- PWA install prompt for Android Chrome ("Add to Home Screen")

---

## Tech stack

| Layer | Technology |
|---|---|
| Language | **TypeScript** (strict, no `any`) |
| UI | **React 19**, **React Router 7** (HashRouter for static hosting) |
| Build | **Vite 8** |
| Data | **localStorage**, validated and normalised with **Zod** |
| Styling | **CSS custom properties** (design tokens in `src/index.css`) |
| Fonts | **Space Grotesk**, **IBM Plex Sans**, **IBM Plex Mono** |
| Offline | Service worker (`public/sw.js`), registered in production builds |
| Tests | **Vitest** (core logic and storage) |
| Hosting | **Netlify** (static `dist/`) |

---

## Architecture

Dependencies point one way: `features` and `ui` use `app`, `storage` and `core`; `core` uses nothing but Zod.

```
src/
  core/        Pure TypeScript: no React, no DOM, no storage. Tested.
    schema.ts      Zod schemas = the saved-data contract (types come from here)
    dates.ts       Local calendar days (never UTC)
    attendance.ts  Rates, recent dots, register target
    matches.ts     Results, season record, goals/assists, player totals
    drills.ts      Drill library helpers; drillLibrary.ts holds the 70 drills
    backup.ts      Backup file format, restore parsing, attendance report
    players.ts, collections.ts, sampleData.ts
  storage/     The repository: one in-memory snapshot of all data, written
               to localStorage on change; storage is injected (tests use a Map)
  app/         App shell, routes, useData() hook, service worker registration
  features/    One folder per area: squad, sessions, matches, settings, onboarding
  ui/          Shared pieces: Icon, Sheet/FullScreen, BottomNav, Splash
public/
  sw.js, manifest.json
```

**Rules:** logic goes in `core` with a test beside it; screens read data with `useData()` and write through `repo`; saved field names never change (add optional fields only); deletes are soft (`deleted_at`).

`core` has no browser dependencies so it can move into a shared `packages/core` when a mobile app arrives.

---

## Getting started (development)

Needs Node 20 or newer.

```bash
npm install
npm run dev            # http://localhost:5173
npm run dev -- --host  # also reachable from a phone on the same Wi-Fi
```

Build and preview production:

```bash
npm run build
npm run preview
```

Checks (run all before calling anything done):

```bash
npm run check   # lint, typecheck, test, build
```

`dist/` is build output (git-ignored) and deploys to any static host (Netlify, Vercel, GitHub Pages).

Data lives in the browser's `localStorage`, so clearing site data resets the app. Use **Setup → Export backup** first.

---

## Live app

Hosted at: **[glittering-capybara-2bffda.netlify.app](https://glittering-capybara-2bffda.netlify.app)**

---

## License

MIT
