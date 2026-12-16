# Kegel 28

Free, private, offline-first PWA: a guided 28-day pelvic floor program for adult men and women. No backend, accounts, ads or analytics; all data stays on the device.

## Stack
- React 19 + TypeScript + Vite 8, Tailwind 4 (`@theme` tokens in `src/styles/index.css`), motion, lucide-react
- Dexie (IndexedDB, `src/store/db.ts`) and Zustand persist (`k28-settings`) for local data
- vite-plugin-pwa (precaches app shell, MP4 lessons and VTT captions)
- Vitest (`tests/unit`) and Playwright (`tests/e2e`, mobile + desktop projects)

## Layout
- `src/engine`: pure session engine (phases, `stateAt`, drift-free clock), cues, reminders
- `src/data`: 28-day program, lessons, articles, references, safety copy
- `src/animation`: deterministic SVG lesson timelines; `scripts/render-videos.mjs` renders them to `public/media` with FFmpeg
- `src/screens`: one file per route; hash router in `src/app/router.ts`
- `src/i18n`: every string is `{ en, fil }`

## Commands
`npm run dev` · `npm run build` · `npm run preview` · `npm run test` · `npm run test:e2e` · `npm run videos` · `npm run screenshots`
Deploy: `.github/workflows/pages.yml` publishes `dist/` to GitHub Pages on every push to `main`.
Android: Capacitor 9 project in `android/` (CLI needs Node 24); `.github/workflows/android.yml` builds the APK and releases it on `main`. Native adapters live in `src/native/` behind `isNative()`.

## Rules
- Conservative, non-clinical wording; never claim clinical validation.
- Keep EN and FIL strings in parity (a unit test checks this).
- Do not publish or deploy without the owner's permission.
