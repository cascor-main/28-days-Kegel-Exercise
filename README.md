# Kegel 28

**Build strength. Find balance.**

Kegel 28 is a free, private, offline 28-day guided pelvic floor exercise program for adults, installable as a Progressive Web App.

- **Completely free.** No ads, subscriptions, paywalls, accounts or premium tiers. All 28 days are open from the start.
- **Private.** No backend, analytics or tracking. Settings, sessions and notes stay in the browser on your device (localStorage and IndexedDB). You can export, import or delete them at any time.
- **Offline.** After the first visit, the app, all 8 animated lessons, the 12 lesson videos and the captions work without a connection.
- **Animated demonstration.** The guided session shows a person doing the exercise in time with the timer, next to a magnified inside view of the pelvic floor lifting and letting go, with breathing cues. Each day page has the same demonstration as a looping animation, and lesson 2 is a full animated how-to video, including three common mistakes.
- **English and Filipino**, light and dark themes, reduced motion, and screen-reader labels throughout.

> Kegel 28 is an educational wellness tool. It is not a medical device and does not diagnose or treat any condition. The 28-day plan builds habits and teaches technique; it is **not clinically validated**. The illustrations are simplified and **pending clinical review**. See [docs/CLINICAL_REVIEW_CHECKLIST.md](docs/CLINICAL_REVIEW_CHECKLIST.md).

## Run it

Requires Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

```bash
npm run preview
```

```bash
npm run test
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server at http://localhost:5173 |
| `npm run build` | Type-checks, then builds the static site into `dist/` with the service worker |
| `npm run preview` | Serves `dist/` locally (http://localhost:4173), so you can test the PWA and offline mode |
| `npm run test` | Unit tests (Vitest): timer engine, program, translations, lessons, backup, reminders |
| `npm run test:e2e` | End-to-end tests (Playwright, mobile and desktop). Run `npm run build` first. |
| `npm run typecheck` | TypeScript only |
| `npm run icons` | Re-renders the app icons from the brand mark |
| `npm run videos` | Re-renders all lesson videos (MP4 and WebM) and captions. Needs FFmpeg with libx264 and libvpx-vp9 |
| `npm run captions` | Regenerates only the WebVTT captions |
| `npm run screenshots` | Captures screens at 360, 390, 430, 768 and 1440 px into `docs/screenshots/` (needs `npm run preview` running) |

## What is inside

| Area | Where |
|---|---|
| Timer engine: phases, drift-free clock, safety limits, plan adjustments | `src/engine/schedule.ts` |
| Tones, vibration and speech cues | `src/engine/cues.ts` |
| Reminders (notifications and the `.ics` calendar fallback) | `src/engine/reminders.ts` |
| The 28 days, 4 weeks and the maintenance plan | `src/data/program.ts` |
| 11 articles, daily tips | `src/data/articles.ts` |
| References (with the date they were checked) | `src/data/references.ts` |
| Safety, disclaimer, privacy text | `src/data/safety.ts` |
| All interface text (EN + FIL; a missing translation is a type error) | `src/i18n/ui.ts` |
| Illustrations (anatomy, clothed figures) | `src/animation/art.tsx` |
| 8 lesson timelines | `src/animation/lessons.tsx` |
| Lesson player (video with an interactive fallback) | `src/animation/LessonPlayer.tsx` |
| Guided exercise player | `src/screens/Player.tsx` |
| Local storage: settings (Zustand), sessions/notes/recovery days (Dexie) | `src/store/` |

### How the lesson videos work

Each lesson is a deterministic SVG timeline (`render(t) → frame`). The same timeline is used two ways:

1. `scripts/render-videos.mjs` drives a headless browser frame by frame and pipes the frames into FFmpeg. It produces `public/media/*.mp4` (H.264) and `*.webm` (VP9) at 960×540, 24 fps. Lessons 1 and 2 have a male, a female and a general version.
2. In the app, the lesson player plays the video. Labels and captions are drawn live on top of it in the reader's language, so one video serves both English and Filipino. If the video cannot play, or the reader chooses "Interactive", the same timeline is drawn live instead.

Controls: play and pause, ±5 s, replay, seek, speed from 0.5× to 1.5×, captions, read aloud, transcript (click a line to jump to it), fullscreen, and keyboard shortcuts (Space or K, and the arrow keys). With reduced motion on, nothing plays automatically.

## Install on a phone

The app's own **Settings → Install the app** page shows these steps and offers a one-tap install where the browser supports it.

- **Android (Chrome):** open the site, tap the **⋮** menu, then **Install app** or **Add to Home screen**.
- **iPhone and iPad (Safari):** open the site, tap **Share**, then **Add to Home Screen**, then **Add**.
- **Desktop (Chrome or Edge):** click the install icon in the address bar.

## Free static hosting

`npm run build` produces a static `dist/` folder. It uses relative paths (`base: './'`) and hash routing, so it works at a domain root or in a sub-folder, with no server rewrites. Nothing has been deployed: publishing is up to you.

### Cloudflare Pages
1. Push the repository to GitHub or GitLab.
2. In the Cloudflare dashboard, go to **Workers & Pages**, then **Create**, then **Pages**, then **Connect to Git**, and pick the repository.
3. Set the build command to `npm run build` and the output directory to `dist`. Under environment variables, set `NODE_VERSION` to `22`.
4. Deploy. HTTPS is automatic, and service workers need it.

### GitHub Pages
The repository includes `.github/workflows/pages.yml`. On every push to `main` it installs dependencies, runs the unit tests, builds, and publishes `dist/` to GitHub Pages. It can also be started by hand from the **Actions** tab.

One-time setup in the repository:
1. Open **Settings**, then **Pages**, and set **Source** to **GitHub Actions**.
2. For a private repository, Pages needs a paid GitHub plan (Pro, Team or Enterprise). The published site is public even when the repository is private.

The site is served from `https://<owner>.github.io/<repository>/`. The relative `base: './'` and hash routing mean no extra path configuration is needed.

### Android app (APK)
The `android/` folder is a Capacitor 9 project that bundles the built web app, so the Android app works fully offline.

- **Download:** every push to `main` runs `.github/workflows/android.yml`, which builds the APK and attaches it to a new GitHub Release. Open the repository's **Releases** page on your phone, download the latest `kegel28-*.apk`, and allow installs from your browser when Android asks.
- **Pull requests:** the same workflow builds the APK and keeps it as a downloadable workflow artifact, without publishing a release.

Differences from the browser version:
- **Daily reminder:** a real scheduled notification that arrives at the chosen time even when the app is closed (Android asks for notification permission when you turn it on).
- **Voice guidance:** uses the phone's text-to-speech engine.
- **Export and calendar file:** open the Android share sheet (save to Files, Drive, email, and so on) instead of downloading.

Signing: releases are signed with a permanent key, so a newer APK installs over the old one and keeps your progress. The key lives only in four repository secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) and in the owner's private backup, never in the repository. Without those secrets the workflow builds a debug-signed APK as a workflow artifact and publishes no release. Keep the backup safe: if the key is lost, installed copies cannot be updated in place again.

Building locally needs Node 24, JDK 21 and the Android SDK:

```bash
npm run android:sync
```

```bash
cd android && ./gradlew assembleDebug
```

To regenerate the launcher icons and splash screens from the one-line mark, run `npm run android:assets`.

## Reminders: what browsers can and cannot do

(The Android app schedules real daily notifications; see above.) A web app cannot schedule a notification while it is fully closed unless it has a push server, and Kegel 28 deliberately has none. So:
- With **Daily reminder** on (notification permission is requested only when you turn it on), a reminder appears at your chosen time while the app is open or still running in the background. It is skipped if you have already practised that day.
- For reliable reminders, **Download calendar reminder** saves an `.ics` file with a repeating daily event, which you can add to your phone's calendar.
- With **Discreet** on (the default), the notification says "Time for your daily routine" without naming the exercise.

## Documentation
- [Medical references](docs/MEDICAL_REFERENCES.md)
- [Clinical review checklist](docs/CLINICAL_REVIEW_CHECKLIST.md)
- [Asset licences](docs/ASSET_LICENSES.md)
- Screenshots: `docs/screenshots/`

## Licence
MIT for the code and all original artwork, animations and videos. The bundled fonts use the SIL Open Font License. See [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md).
