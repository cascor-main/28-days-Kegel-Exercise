# Asset licences

## Original to Kegel 28

All of the following were created for this project in code. No stock art, AI image generators or third-party illustrations were used. They are released under the project licence (MIT):

| Asset | Source |
|---|---|
| App icon and mark (one continuous curve) | `src/components/Brand.tsx`, rasterised by `scripts/render-icons.mjs` into `public/icons/` |
| Anatomy illustrations (sagittal pelvis, pelvic bowl, figures, insets) | `src/animation/art.tsx` (hand-written SVG) |
| 8 lesson animations | `src/animation/lessons.tsx` (timeline-driven SVG) |
| 12 lesson videos (MP4 and WebM) | Rendered from those timelines by `scripts/render-videos.mjs` with FFmpeg into `public/media/` |
| Captions (24 WebVTT files) | Generated from the same timelines into `public/captions/` |
| Audio cues | Synthesised at run time with the Web Audio API (`src/engine/cues.ts`). No audio files are shipped. |
| Voice guidance | The device's built-in speech synthesis. No recordings are shipped. |

The figures are deliberately simplified, fully clothed and non-sexual. The anatomy drawings are **simplified educational illustrations, not exact anatomical drawings**, and are pending clinical review.

## Third-party

| Package | Licence |
|---|---|
| Manrope typeface (`@fontsource-variable/manrope`) | SIL Open Font License 1.1 |
| Inter typeface (`@fontsource-variable/inter`) | SIL Open Font License 1.1 |
| React, React DOM | MIT |
| Lucide icons (`lucide-react`) | ISC |
| Motion for React (`motion`) | MIT |
| Dexie.js | Apache-2.0 |
| Zustand | MIT |
| Workbox (via `vite-plugin-pwa`) | MIT |
| Vite, Tailwind CSS, Vitest, Playwright (build and test only) | MIT / Apache-2.0 |

Fonts are bundled with the app; nothing is loaded from a font CDN.
