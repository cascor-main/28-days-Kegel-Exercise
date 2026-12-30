# Clinical review checklist

Kegel 28 has **not** been reviewed by a clinician yet. Before any public release, a qualified pelvic health professional (for example a pelvic health physiotherapist or continence nurse) should work through this list. Record the reviewer, date and outcome for each item.

Reviewer: ______________________  Qualification: ______________________  Date: __________

## 1. Safety content
- [ ] Onboarding step 5 and Settings → Safety and technique (`src/data/safety.ts`): wording, completeness, tone.
- [ ] The caution that strengthening may be unsuitable for overly tight (hypertonic) muscles or pelvic pain, and the list of situations needing professional advice first (pelvic pain, difficulty relaxing, recent surgery, catheter, pregnancy or postnatal recovery, relevant medical conditions).
- [ ] The "stop if pain" text, which is visible on every exercise screen.
- [ ] The completion screen's advice when someone reports pain (`UI.complete.painAdvice` in `src/i18n/ui.ts`).
- [ ] The guidance against using urine-flow stopping as an exercise.

## 2. Program (`src/data/program.ts`)
- [ ] Hold times, repetitions, relaxation times and rest for all 28 days are appropriate for beginners.
- [ ] Relaxation-only and recovery days (days 4, 7, 14 and 21) are placed sensibly.
- [ ] The engine's hard limits (`LIMITS` in `src/engine/schedule.ts`): squeeze 1–10 s, relax 2–20 s, 1–15 repetitions, 1–3 sets, rest 10–120 s, and a "you don't need more" notice above 10 minutes.
- [ ] "Use easier settings" (shorter holds, fewer reps, relax at least as long as the squeeze) is a sensible regression.
- [ ] The no-catch-up rule (no doubling up after a missed day).
- [ ] The maintenance plan and the post-program advice (`UI.finish.plan`).
- [ ] The day-by-day steps, objectives and safety notes.
- [ ] The phrasing "habit-building plan, not a clinically validated treatment".

## 3. Illustrations and lessons (`src/animation/`)
- [ ] All 8 lessons and 12 videos (v01 and v02 have male, female and general versions). Muscle movement must not be exaggerated, and labels must be correct: bladder, bowel/rectum, uterus, vagina, prostate, pubic bone, tailbone, pelvic floor.
- [ ] The relative position of organs in the simplified sagittal and frontal views.
- [ ] Lesson 7 (common mistakes): breath-holding, glute squeezing, thigh squeezing, belly bracing, pushing down, not relaxing fully.
- [ ] The animated exercise demonstration (`src/animation/ExerciseDemo.tsx`), used in lesson 2, in the guided session and as the looping demo on each day. Its inside view deliberately **enlarges** the lift so it is visible on a phone, and says so on screen. Check that the enlargement does not mislead, that "lift up and in" and "let go fully" are shown correctly, and that the three mistake scenes (holding the breath; squeezing buttocks, thighs or belly; pushing down) are accurate.
- [ ] Captions and transcripts for every lesson (`public/captions/*.vtt`).
- [ ] The disclaimer "simplified educational illustration — not an exact anatomical drawing" is appropriate.

## 4. Education library (`src/data/articles.ts`)
- [ ] All 11 articles are accurate, balanced, and make no unsupported claims.
- [ ] Each article cites appropriate references, and the links still work (`docs/MEDICAL_REFERENCES.md`).
- [ ] Update `SOURCES_CHECKED` in `src/data/references.ts` after re-checking the links.

## 5. Filipino translation
- [ ] A native Filipino speaker with health-communication experience reviews every string (`src/i18n/ui.ts`, `src/data/*.ts`, the lesson captions). Medical terms should be clear and respectful (for example *pelvic floor*, *puwerta*, *matris*, *prostate*, *pantog*).
- [ ] Spoken cues (`VOICE` in `src/data/phases.ts`). Devices without a Filipino voice fall back to English and say so.

## 6. Accessibility of safety-critical UI
- [ ] Phases are never shown by colour alone: each also has an icon, a label and a spoken or vibration cue.
- [ ] The Stop button is visible at all times during a session.

## Sign-off
- [ ] All items above reviewed and resolved.
- [ ] The "Pending clinical review" notes in the app (`UI.learn.clinical`, `UI.lesson.illustration`, `DISCLAIMER`) are updated to reflect the review.
