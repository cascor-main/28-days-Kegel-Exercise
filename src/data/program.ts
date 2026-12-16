import type { L } from '../i18n/types';
import type { Block, Position, SessionPlan } from '../engine/schedule';
import type { LessonId } from './lessons';

export type DayFocus = 'education' | 'training' | 'relaxation' | 'recovery';

export interface ProgramDay {
  day: number;
  week: 1 | 2 | 3 | 4;
  title: L;
  objective: L;
  steps: L[];
  position: Position;
  lessonId: LessonId;
  focus: DayFocus;
  plan: SessionPlan;
  safety: L;
  summary: L;
  /** Day 26 uses the user's own builder settings. */
  personalized?: boolean;
}

export interface ProgramWeek {
  week: 1 | 2 | 3 | 4;
  title: L;
  description: L;
}

export const WEEKS: ProgramWeek[] = [
  {
    week: 1,
    title: { en: 'Foundation', fil: 'Pundasyon' },
    description: {
      en: 'Learn where the muscles are, how to engage them gently and how to let them go.',
      fil: 'Alamin kung nasaan ang mga kalamnan, paano sila dahan-dahang gamitin, at paano sila bitawan.',
    },
  },
  {
    week: 2,
    title: { en: 'Control', fil: 'Kontrol' },
    description: {
      en: 'Practise smooth, controlled squeezes and complete releases in new positions.',
      fil: 'Sanayin ang maayos at kontroladong pagpisil at ang lubos na pagbitaw sa mga bagong posisyon.',
    },
  },
  {
    week: 3,
    title: { en: 'Endurance', fil: 'Tibay' },
    description: {
      en: 'Hold comfortably for a little longer while breathing normally.',
      fil: 'Humawak nang komportable nang mas matagal nang kaunti habang normal na humihinga.',
    },
  },
  {
    week: 4,
    title: { en: 'Consistency', fil: 'Pagpapatuloy' },
    description: {
      en: 'Make practice part of daily life and build a routine you can keep.',
      fil: 'Gawing bahagi ng araw-araw ang pagsasanay at bumuo ng nakasanayang kaya mong ituloy.',
    },
  },
];

/* ---------- Plan helpers (conservative beginner defaults) ---------- */

const slow = (position: Position, contractSec: number, relaxSec: number, reps: number): Block => ({
  kind: 'slow',
  position,
  contractSec,
  relaxSec,
  reps,
});
const quick = (position: Position, reps: number): Block => ({ kind: 'quick', position, contractSec: 1, relaxSec: 3, reps });
const relax = (position: Position, cycles: number, cycleSec = 10): Block => ({
  kind: 'relaxation',
  position,
  contractSec: 0,
  relaxSec: cycleSec,
  reps: cycles,
});
const plan = (blocks: Block[], restSec = 30): SessionPlan => ({ readySec: 5, restSec, blocks });

/* ---------- Shared step text ---------- */

const S = {
  emptyBladder: {
    en: 'Empty your bladder first, then get comfortable.',
    fil: 'Umihi muna para walang laman ang pantog, saka pumuwesto nang komportable.',
  },
  lyingSetup: {
    en: 'Lie on your back with your knees bent and feet flat. Let your shoulders and jaw soften.',
    fil: 'Humiga nang nakatihaya, nakabaluktot ang tuhod at nakalapat ang paa. Hayaang lumuwag ang balikat at panga.',
  },
  seatedSetup: {
    en: 'Sit upright on a firm chair, feet flat, weight evenly on both sitting bones.',
    fil: 'Umupo nang tuwid sa matibay na upuan, nakalapat ang paa, pantay ang bigat sa magkabilang balakang.',
  },
  standingSetup: {
    en: 'Stand with feet hip-width apart, knees soft, and hold a counter or chair if you like.',
    fil: 'Tumayo nang magkahiwalay ang paa na kasinlapad ng balakang, bahagyang nakaluwag ang tuhod. Puwedeng humawak sa mesa o upuan.',
  },
  lift: {
    en: 'Gently squeeze and lift inward and upward, as if holding in wind. Keep breathing normally.',
    fil: 'Dahan-dahang pisilin at iangat papasok at pataas, na parang pinipigilan ang utot. Patuloy na huminga nang normal.',
  },
  release: {
    en: 'Release completely and feel the muscles soften before the next squeeze.',
    fil: 'Bitawan nang lubos at damhin ang paglambot ng kalamnan bago ang susunod na pisil.',
  },
  noTension: {
    en: 'Keep your buttocks, thighs and belly relaxed. Never push down.',
    fil: 'Panatilihing relaks ang puwit, hita at tiyan. Huwag kailanman umiri pababa.',
  },
  breathe: {
    en: 'Breathe in slowly through your nose and let your belly rise. Breathe out gently.',
    fil: 'Huminga nang mabagal sa ilong at hayaang umangat ang tiyan. Dahan-dahang ibuga ang hangin.',
  },
  floorDrop: {
    en: 'As you breathe in, imagine the pelvic floor softening and widening slightly.',
    fil: 'Habang humihinga papasok, isipin na lumalambot at bahagyang lumuluwag ang pelvic floor.',
  },
};

const SAFE = {
  general: {
    en: 'Stop if you feel pain or discomfort. Gentle effort is enough.',
    fil: 'Huminto kung may sakit o hindi komportable. Sapat na ang banayad na pagsisikap.',
  },
  urine: {
    en: 'Use the "stopping urine" idea only to imagine the feeling. Do not practise while urinating.',
    fil: 'Gamitin lang ang ideya ng "pagpigil ng ihi" para maisip ang pakiramdam. Huwag magsanay habang umiihi.',
  },
  breath: {
    en: 'If you notice yourself holding your breath, shorten the hold.',
    fil: 'Kung napapansin mong pinipigil mo ang hininga, paikliin ang paghawak.',
  },
  relaxFirst: {
    en: 'If relaxing feels difficult, or you have pelvic pain, stay with relaxation sessions and talk to a pelvic health professional.',
    fil: 'Kung nahihirapan kang mag-relaks, o may sakit sa balakang, manatili sa relaxation sessions at kumonsulta sa pelvic health professional.',
  },
  standing: {
    en: 'Standing is harder. It is fine to sit down and finish there.',
    fil: 'Mas mahirap kapag nakatayo. Ayos lang na umupo at doon tapusin.',
  },
  noMore: {
    en: 'More is not better. Keep holds comfortable and do not add extra sets.',
    fil: 'Hindi mas mabuti ang mas marami. Panatilihing komportable ang paghawak at huwag magdagdag ng sets.',
  },
};

export const PROGRAM: ProgramDay[] = [
  /* ---------------- WEEK 1 ---------------- */
  {
    day: 1,
    week: 1,
    title: { en: 'Understanding Your Pelvic Floor', fil: 'Pag-unawa sa Iyong Pelvic Floor' },
    objective: {
      en: 'Understand what the pelvic floor does and try a few very gentle squeezes.',
      fil: 'Unawain ang ginagawa ng pelvic floor at subukan ang ilang napakabanayad na pagpisil.',
    },
    steps: [
      S.emptyBladder,
      S.lyingSetup,
      { en: 'Watch the lesson, then spend a minute just breathing and noticing your pelvis.', fil: 'Panoorin ang aralin, saka maglaan ng isang minuto sa paghinga at pagpansin sa iyong balakang.' },
      S.lift,
      S.release,
    ],
    position: 'lying',
    lessonId: 'v01',
    focus: 'education',
    plan: plan([relax('lying', 4), slow('lying', 3, 6, 5)]),
    safety: SAFE.general,
    summary: {
      en: 'You learned what the pelvic floor is and tried your first gentle squeezes.',
      fil: 'Natutunan mo kung ano ang pelvic floor at sinubukan ang una mong banayad na pagpisil.',
    },
  },
  {
    day: 2,
    week: 1,
    title: { en: 'Finding the Correct Muscles', fil: 'Paghahanap ng Tamang Kalamnan' },
    objective: {
      en: 'Locate the pelvic floor muscles without using surrounding muscles.',
      fil: 'Hanapin ang mga kalamnan ng pelvic floor nang hindi ginagamit ang mga katabing kalamnan.',
    },
    steps: [
      S.emptyBladder,
      S.lyingSetup,
      { en: 'Imagine stopping yourself from passing wind. Notice a gentle lift and tightening inside.', fil: 'Isipin na pinipigilan mo ang pag-utot. Pansinin ang banayad na pag-angat at paghigpit sa loob.' },
      { en: 'Rest a hand on your belly. It should stay soft while you squeeze.', fil: 'Ipatong ang kamay sa tiyan. Dapat manatili itong malambot habang pumipisil.' },
      S.release,
    ],
    position: 'lying',
    lessonId: 'v02',
    focus: 'training',
    plan: plan([slow('lying', 3, 6, 5)]),
    safety: SAFE.urine,
    summary: {
      en: 'You practised finding the right muscles while keeping everything else relaxed.',
      fil: 'Sinanay mo ang paghahanap ng tamang kalamnan habang relaks ang lahat ng iba pa.',
    },
  },
  {
    day: 3,
    week: 1,
    title: { en: 'Gentle Contraction', fil: 'Banayad na Pagpisil' },
    objective: {
      en: 'Make each squeeze gentle and steady rather than hard.',
      fil: 'Gawing banayad at tuloy-tuloy ang bawat pisil, hindi malakas.',
    },
    steps: [S.emptyBladder, S.lyingSetup, S.lift, { en: 'Aim for about half effort. Quality matters more than strength.', fil: 'Mga kalahating lakas lang. Mas mahalaga ang kalidad kaysa lakas.' }, S.release],
    position: 'lying',
    lessonId: 'v02',
    focus: 'training',
    plan: plan([slow('lying', 3, 6, 8)]),
    safety: SAFE.general,
    summary: {
      en: 'You practised gentle, steady squeezes with full rest in between.',
      fil: 'Sinanay mo ang banayad at tuloy-tuloy na pagpisil na may buong pahinga sa pagitan.',
    },
  },
  {
    day: 4,
    week: 1,
    title: { en: 'Complete Relaxation', fil: 'Lubos na Pagre-relaks' },
    objective: {
      en: 'Learn what fully relaxed pelvic floor muscles feel like. No squeezing today.',
      fil: 'Alamin ang pakiramdam ng lubos na relaks na pelvic floor. Walang pagpisil ngayon.',
    },
    steps: [S.lyingSetup, S.breathe, S.floorDrop, { en: 'Let your jaw, shoulders, belly and buttocks feel heavy.', fil: 'Hayaang bumigat ang panga, balikat, tiyan at puwit.' }],
    position: 'lying',
    lessonId: 'v06',
    focus: 'relaxation',
    plan: plan([relax('lying', 8)]),
    safety: SAFE.relaxFirst,
    summary: {
      en: 'You spent time letting go. Relaxing well is as important as squeezing well.',
      fil: 'Naglaan ka ng oras sa pagbitaw. Kasinghalaga ng mahusay na pagpisil ang mahusay na pagre-relaks.',
    },
  },
  {
    day: 5,
    week: 1,
    title: { en: 'Breathing Coordination', fil: 'Koordinasyon ng Paghinga' },
    objective: {
      en: 'Keep breathing easily while you squeeze and while you let go.',
      fil: 'Patuloy na huminga nang maluwag habang pumipisil at habang bumibitaw.',
    },
    steps: [S.lyingSetup, S.breathe, { en: 'Try squeezing as you breathe out, then keep breathing during the hold.', fil: 'Subukang pumisil habang bumubuga ng hangin, saka patuloy na huminga habang humahawak.' }, S.release],
    position: 'lying',
    lessonId: 'v06',
    focus: 'training',
    plan: plan([relax('lying', 3), slow('lying', 3, 6, 6)]),
    safety: SAFE.breath,
    summary: {
      en: 'You linked your squeezes to easy, normal breathing.',
      fil: 'Naiugnay mo ang pagpisil sa maluwag at normal na paghinga.',
    },
  },
  {
    day: 6,
    week: 1,
    title: { en: 'Lying Down Practice', fil: 'Pagsasanay nang Nakahiga' },
    objective: {
      en: 'Practise a full set lying down, the easiest position to start in.',
      fil: 'Sanayin ang isang buong set nang nakahiga, ang pinakamadaling posisyon sa simula.',
    },
    steps: [S.emptyBladder, S.lyingSetup, S.lift, S.noTension, S.release],
    position: 'lying',
    lessonId: 'v03',
    focus: 'training',
    plan: plan([slow('lying', 4, 8, 8)]),
    safety: SAFE.general,
    summary: {
      en: 'You completed a full lying-down set with steady breathing.',
      fil: 'Natapos mo ang isang buong set nang nakahiga na may tuloy-tuloy na paghinga.',
    },
  },
  {
    day: 7,
    week: 1,
    title: { en: 'Recovery and Technique Review', fil: 'Pagpapahinga at Pagsusuri ng Teknik' },
    objective: {
      en: 'Rest the muscles and review common mistakes before week two.',
      fil: 'Ipahinga ang kalamnan at suriin ang karaniwang pagkakamali bago ang ikalawang linggo.',
    },
    steps: [
      { en: 'Watch the Common Mistakes lesson.', fil: 'Panoorin ang aralin tungkol sa Karaniwang Pagkakamali.' },
      S.lyingSetup,
      S.breathe,
      S.floorDrop,
    ],
    position: 'lying',
    lessonId: 'v07',
    focus: 'recovery',
    plan: plan([relax('lying', 6)]),
    safety: SAFE.relaxFirst,
    summary: {
      en: 'Week one done. You rested and reviewed your technique.',
      fil: 'Tapos ang unang linggo. Nagpahinga ka at sinuri ang iyong teknik.',
    },
  },

  /* ---------------- WEEK 2 ---------------- */
  {
    day: 8,
    week: 2,
    title: { en: 'Controlled Contractions', fil: 'Kontroladong Pagpisil' },
    objective: {
      en: 'Lift smoothly, hold steadily and release at an even pace.',
      fil: 'Umangat nang maayos, humawak nang matatag, at bumitaw nang pantay ang bilis.',
    },
    steps: [S.emptyBladder, S.lyingSetup, { en: 'Take the full lift time. Avoid a sudden clench.', fil: 'Gamitin ang buong oras ng pag-angat. Iwasan ang biglang paghigpit.' }, S.noTension, S.release],
    position: 'lying',
    lessonId: 'v02',
    focus: 'training',
    plan: plan([slow('lying', 4, 8, 8)]),
    safety: SAFE.general,
    summary: {
      en: 'You practised smooth, controlled squeezes.',
      fil: 'Sinanay mo ang maayos at kontroladong pagpisil.',
    },
  },
  {
    day: 9,
    week: 2,
    title: { en: 'Gentle Holds', fil: 'Banayad na Paghawak' },
    objective: {
      en: 'Hold a gentle squeeze a little longer without strain.',
      fil: 'Humawak sa banayad na pisil nang mas matagal nang kaunti nang hindi pinipilit.',
    },
    steps: [S.lyingSetup, S.lift, { en: 'If the squeeze fades during the hold, let go and rest. That is fine.', fil: 'Kung humihina ang pisil habang humahawak, bitawan at magpahinga. Ayos lang iyon.' }, S.release],
    position: 'lying',
    lessonId: 'v03',
    focus: 'training',
    plan: plan([slow('lying', 5, 10, 6)]),
    safety: SAFE.breath,
    summary: {
      en: 'You practised slightly longer holds with full rest.',
      fil: 'Sinanay mo ang bahagyang mas mahabang paghawak na may buong pahinga.',
    },
  },
  {
    day: 10,
    week: 2,
    title: { en: 'Seated Practice', fil: 'Pagsasanay nang Nakaupo' },
    objective: {
      en: 'Find the same gentle lift while sitting upright.',
      fil: 'Hanapin ang parehong banayad na pag-angat habang nakaupo nang tuwid.',
    },
    steps: [S.emptyBladder, S.seatedSetup, { en: 'Feel the lift move up away from the chair.', fil: 'Damhin ang pag-angat palayo sa upuan.' }, S.noTension, S.release],
    position: 'seated',
    lessonId: 'v04',
    focus: 'training',
    plan: plan([slow('seated', 4, 8, 8)]),
    safety: SAFE.general,
    summary: {
      en: 'You moved your practice into a seated position.',
      fil: 'Nailipat mo ang pagsasanay sa posisyong nakaupo.',
    },
  },
  {
    day: 11,
    week: 2,
    title: { en: 'Smooth Release', fil: 'Maayos na Pagbitaw' },
    objective: {
      en: 'Focus on letting go slowly and completely after each squeeze.',
      fil: 'Ituon ang pansin sa mabagal at lubos na pagbitaw pagkatapos ng bawat pisil.',
    },
    steps: [S.seatedSetup, S.lift, { en: 'Release as slowly as you lifted, like lowering a lift floor by floor.', fil: 'Bumitaw nang kasingbagal ng pag-angat, parang elevator na bumababa nang palapag-palapag.' }, S.floorDrop],
    position: 'seated',
    lessonId: 'v06',
    focus: 'training',
    plan: plan([slow('seated', 4, 10, 6)]),
    safety: SAFE.relaxFirst,
    summary: {
      en: 'You practised a slow, complete release.',
      fil: 'Sinanay mo ang mabagal at lubos na pagbitaw.',
    },
  },
  {
    day: 12,
    week: 2,
    title: { en: 'Short Contractions', fil: 'Maiikling Pagpisil' },
    objective: {
      en: 'Practise quick, light squeezes followed by full relaxation.',
      fil: 'Sanayin ang mabilis at magaang pisil na sinusundan ng lubos na pagre-relaks.',
    },
    steps: [
      S.seatedSetup,
      { en: 'Warm up with a few slow squeezes.', fil: 'Mag-warm up sa ilang mabagal na pisil.' },
      { en: 'Then squeeze and lift quickly for one second and let go fully.', fil: 'Pagkatapos, pumisil at umangat nang mabilis nang isang segundo at bumitaw nang lubos.' },
      S.noTension,
    ],
    position: 'seated',
    lessonId: 'v02',
    focus: 'training',
    plan: plan([slow('seated', 3, 6, 4), quick('seated', 8)], 20),
    safety: SAFE.general,
    summary: {
      en: 'You added quick squeezes, always followed by a full release.',
      fil: 'Nagdagdag ka ng mabilis na pisil, laging sinusundan ng lubos na pagbitaw.',
    },
  },
  {
    day: 13,
    week: 2,
    title: { en: 'Combined Practice', fil: 'Pinagsamang Pagsasanay' },
    objective: {
      en: 'Combine slow holds and quick squeezes in one short session.',
      fil: 'Pagsamahin ang mabagal na paghawak at mabilis na pisil sa isang maikling session.',
    },
    steps: [S.emptyBladder, S.seatedSetup, S.lift, { en: 'After a short rest, switch to quick squeezes.', fil: 'Pagkatapos ng maikling pahinga, lumipat sa mabilis na pisil.' }, S.release],
    position: 'seated',
    lessonId: 'v08',
    focus: 'training',
    plan: plan([slow('seated', 4, 8, 6), quick('seated', 6)]),
    safety: SAFE.general,
    summary: {
      en: 'You combined slow and quick squeezes in one session.',
      fil: 'Pinagsama mo ang mabagal at mabilis na pisil sa isang session.',
    },
  },
  {
    day: 14,
    week: 2,
    title: { en: 'Recovery and Review', fil: 'Pagpapahinga at Pagsusuri' },
    objective: {
      en: 'Rest, breathe and check in with how the past week felt.',
      fil: 'Magpahinga, huminga, at alamin ang naging pakiramdam ng nakaraang linggo.',
    },
    steps: [S.lyingSetup, S.breathe, S.floorDrop, { en: 'Afterwards, add a private note about what felt easy or hard.', fil: 'Pagkatapos, magdagdag ng pribadong tala tungkol sa naging madali o mahirap.' }],
    position: 'lying',
    lessonId: 'v07',
    focus: 'recovery',
    plan: plan([relax('lying', 6)]),
    safety: SAFE.relaxFirst,
    summary: {
      en: 'Week two done. Rest is part of training.',
      fil: 'Tapos ang ikalawang linggo. Bahagi ng pagsasanay ang pahinga.',
    },
  },

  /* ---------------- WEEK 3 ---------------- */
  {
    day: 15,
    week: 3,
    title: { en: 'Comfortable Sustained Holds', fil: 'Komportableng Matagal na Paghawak' },
    objective: {
      en: 'Hold steadily for a comfortable length of time, then rest fully.',
      fil: 'Humawak nang matatag sa komportableng haba ng oras, saka magpahinga nang lubos.',
    },
    steps: [S.emptyBladder, S.lyingSetup, S.lift, { en: 'Shorten the hold in Adjust if it feels like a strain.', fil: 'Paikliin ang paghawak sa Adjust kung parang pinipilit.' }, S.release],
    position: 'lying',
    lessonId: 'v03',
    focus: 'training',
    plan: plan([slow('lying', 5, 10, 8)]),
    safety: SAFE.noMore,
    summary: {
      en: 'You practised steady holds at a comfortable length.',
      fil: 'Sinanay mo ang matatag na paghawak sa komportableng haba.',
    },
  },
  {
    day: 16,
    week: 3,
    title: { en: 'Breathing During Holds', fil: 'Paghinga Habang Humahawak' },
    objective: {
      en: 'Keep a relaxed breathing rhythm throughout each hold.',
      fil: 'Panatilihin ang relaks na ritmo ng paghinga sa bawat paghawak.',
    },
    steps: [S.seatedSetup, S.breathe, { en: 'During the hold, take at least one easy breath in and out.', fil: 'Habang humahawak, huminga papasok at palabas nang maluwag kahit isang beses.' }, S.release],
    position: 'seated',
    lessonId: 'v06',
    focus: 'training',
    plan: plan([slow('seated', 5, 10, 6)]),
    safety: SAFE.breath,
    summary: {
      en: 'You kept breathing easily through every hold.',
      fil: 'Patuloy kang huminga nang maluwag sa bawat paghawak.',
    },
  },
  {
    day: 17,
    week: 3,
    title: { en: 'Standing Practice', fil: 'Pagsasanay nang Nakatayo' },
    objective: {
      en: 'Find the gentle lift while standing, the position of everyday life.',
      fil: 'Hanapin ang banayad na pag-angat habang nakatayo, ang posisyon ng pang-araw-araw na buhay.',
    },
    steps: [S.emptyBladder, S.standingSetup, S.lift, { en: 'Keep your knees soft and your buttocks loose.', fil: 'Panatilihing maluwag ang tuhod at relaks ang puwit.' }, S.release],
    position: 'standing',
    lessonId: 'v05',
    focus: 'training',
    plan: plan([slow('standing', 4, 8, 6)]),
    safety: SAFE.standing,
    summary: {
      en: 'You practised in the standing position.',
      fil: 'Nagsanay ka sa posisyong nakatayo.',
    },
  },
  {
    day: 18,
    week: 3,
    title: { en: 'Controlled Repetitions', fil: 'Kontroladong Pag-uulit' },
    objective: {
      en: 'Repeat the same quality squeeze across two short sets.',
      fil: 'Ulitin ang parehong kalidad ng pisil sa dalawang maikling set.',
    },
    steps: [S.seatedSetup, S.lift, { en: 'Every repetition should look the same: smooth lift, steady hold, full release.', fil: 'Dapat magkapareho ang bawat ulit: maayos na angat, matatag na hawak, lubos na bitaw.' }, S.release],
    position: 'seated',
    lessonId: 'v04',
    focus: 'training',
    plan: plan([slow('seated', 5, 10, 6), slow('seated', 5, 10, 6)], 45),
    safety: SAFE.noMore,
    summary: {
      en: 'You kept the quality of each squeeze consistent across two sets.',
      fil: 'Napanatili mong pare-pareho ang kalidad ng bawat pisil sa dalawang set.',
    },
  },
  {
    day: 19,
    week: 3,
    title: { en: 'Muscle Isolation', fil: 'Paghihiwalay ng Kalamnan' },
    objective: {
      en: 'Squeeze only the pelvic floor while the muscles around it stay quiet.',
      fil: 'Pisilin lamang ang pelvic floor habang tahimik ang mga kalamnan sa paligid nito.',
    },
    steps: [
      S.seatedSetup,
      { en: 'Check your buttocks, inner thighs and belly between each squeeze.', fil: 'Suriin ang puwit, panloob na hita at tiyan sa pagitan ng bawat pisil.' },
      S.lift,
      S.noTension,
      S.release,
    ],
    position: 'seated',
    lessonId: 'v07',
    focus: 'training',
    plan: plan([slow('seated', 4, 8, 8)]),
    safety: SAFE.general,
    summary: {
      en: 'You worked on using the pelvic floor on its own.',
      fil: 'Pinagsikapan mong gamitin ang pelvic floor nang mag-isa.',
    },
  },
  {
    day: 20,
    week: 3,
    title: { en: 'Mixed Technique Practice', fil: 'Halo-halong Teknik' },
    objective: {
      en: 'Move between slow holds and quick squeezes with control.',
      fil: 'Lumipat sa pagitan ng mabagal na hawak at mabilis na pisil nang may kontrol.',
    },
    steps: [S.emptyBladder, S.seatedSetup, S.lift, { en: 'After the rest, do light quick squeezes with full release.', fil: 'Pagkatapos ng pahinga, gumawa ng magaang mabilis na pisil na may lubos na bitaw.' }],
    position: 'seated',
    lessonId: 'v08',
    focus: 'training',
    plan: plan([slow('seated', 5, 10, 6), quick('seated', 8)]),
    safety: SAFE.general,
    summary: {
      en: 'You combined techniques with control.',
      fil: 'Pinagsama mo ang mga teknik nang may kontrol.',
    },
  },
  {
    day: 21,
    week: 3,
    title: { en: 'Recovery and Review', fil: 'Pagpapahinga at Pagsusuri' },
    objective: {
      en: 'Rest and reset before the final week.',
      fil: 'Magpahinga at mag-reset bago ang huling linggo.',
    },
    steps: [S.lyingSetup, S.breathe, S.floorDrop],
    position: 'lying',
    lessonId: 'v06',
    focus: 'recovery',
    plan: plan([relax('lying', 6)]),
    safety: SAFE.relaxFirst,
    summary: {
      en: 'Week three done. You gave the muscles time to recover.',
      fil: 'Tapos ang ikatlong linggo. Binigyan mo ng oras ang kalamnan na makabawi.',
    },
  },

  /* ---------------- WEEK 4 ---------------- */
  {
    day: 22,
    week: 4,
    title: { en: 'Daily Movement Awareness', fil: 'Kamalayan sa Araw-araw na Kilos' },
    objective: {
      en: 'Notice moments in your day, like lifting or coughing, when a gentle lift may help.',
      fil: 'Pansinin ang mga sandali sa araw, gaya ng pagbubuhat o pag-ubo, kung kailan maaaring makatulong ang banayad na pag-angat.',
    },
    steps: [
      S.standingSetup,
      S.lift,
      {
        en: 'Practise a light squeeze just before an imagined cough, then relax.',
        fil: 'Sanayin ang magaang pisil bago ang isang kunwaring ubo, saka mag-relaks.',
      },
      S.release,
    ],
    position: 'standing',
    lessonId: 'v05',
    focus: 'training',
    plan: plan([slow('standing', 4, 8, 5), quick('standing', 5)]),
    safety: SAFE.standing,
    summary: {
      en: 'You connected your practice to everyday movement.',
      fil: 'Naiugnay mo ang pagsasanay sa pang-araw-araw na kilos.',
    },
  },
  {
    day: 23,
    week: 4,
    title: { en: 'Comfortable Endurance', fil: 'Komportableng Tibay' },
    objective: {
      en: 'Try a slightly longer hold only if it stays comfortable.',
      fil: 'Subukan ang bahagyang mas mahabang hawak kung komportable lamang.',
    },
    steps: [S.lyingSetup, S.lift, { en: 'If six seconds is too long, use Adjust to go back to four or five.', fil: 'Kung masyadong mahaba ang anim na segundo, gamitin ang Adjust para bumalik sa apat o lima.' }, S.release],
    position: 'lying',
    lessonId: 'v03',
    focus: 'training',
    plan: plan([slow('lying', 6, 12, 6)]),
    safety: SAFE.noMore,
    summary: {
      en: 'You explored a comfortable longer hold.',
      fil: 'Sinubukan mo ang komportableng mas mahabang paghawak.',
    },
  },
  {
    day: 24,
    week: 4,
    title: { en: 'Contraction and Release Control', fil: 'Kontrol sa Pagpisil at Pagbitaw' },
    objective: {
      en: 'Give equal attention to the squeeze and the release.',
      fil: 'Bigyan ng pantay na pansin ang pagpisil at ang pagbitaw.',
    },
    steps: [S.seatedSetup, S.lift, { en: 'Let the release take as long as the lift.', fil: 'Hayaang kasinghaba ng pag-angat ang pagbitaw.' }, S.floorDrop],
    position: 'seated',
    lessonId: 'v06',
    focus: 'training',
    plan: plan([slow('seated', 5, 10, 8)]),
    safety: SAFE.relaxFirst,
    summary: {
      en: 'You controlled both the squeeze and the release.',
      fil: 'Nakontrol mo ang pagpisil at ang pagbitaw.',
    },
  },
  {
    day: 25,
    week: 4,
    title: { en: 'Position Transitions', fil: 'Paglipat ng Posisyon' },
    objective: {
      en: 'Practise lying, seated and standing in one session.',
      fil: 'Magsanay nang nakahiga, nakaupo at nakatayo sa isang session.',
    },
    steps: [
      S.lyingSetup,
      { en: 'Use each rest to change position slowly.', fil: 'Gamitin ang bawat pahinga para dahan-dahang magpalit ng posisyon.' },
      S.lift,
      S.release,
    ],
    position: 'lying',
    lessonId: 'v08',
    focus: 'training',
    plan: plan([slow('lying', 5, 10, 4), slow('seated', 5, 10, 4), slow('standing', 4, 8, 4)], 30),
    safety: SAFE.standing,
    summary: {
      en: 'You practised in all three positions.',
      fil: 'Nagsanay ka sa lahat ng tatlong posisyon.',
    },
  },
  {
    day: 26,
    week: 4,
    title: { en: 'Personalized Practice', fil: 'Sariling Pagsasanay' },
    objective: {
      en: 'Use your own settings from the workout builder.',
      fil: 'Gamitin ang sarili mong setting mula sa workout builder.',
    },
    steps: [
      { en: 'Review your settings in the workout builder before starting.', fil: 'Suriin ang iyong setting sa workout builder bago magsimula.' },
      S.emptyBladder,
      S.lift,
      S.release,
    ],
    position: 'seated',
    lessonId: 'v08',
    focus: 'training',
    personalized: true,
    plan: plan([slow('seated', 5, 10, 8)]),
    safety: SAFE.noMore,
    summary: {
      en: 'You completed a session built around your own settings.',
      fil: 'Natapos mo ang session na batay sa sarili mong setting.',
    },
  },
  {
    day: 27,
    week: 4,
    title: { en: 'Full Guided Routine', fil: 'Buong Gabay na Routine' },
    objective: {
      en: 'Bring everything together: relax, slow holds and quick squeezes.',
      fil: 'Pagsamahin ang lahat: pagre-relaks, mabagal na hawak at mabilis na pisil.',
    },
    steps: [S.emptyBladder, S.breathe, S.lift, S.noTension, S.release],
    position: 'seated',
    lessonId: 'v08',
    focus: 'training',
    plan: plan([relax('lying', 2), slow('seated', 5, 10, 8), quick('seated', 6)]),
    safety: SAFE.general,
    summary: {
      en: 'You completed the full guided routine.',
      fil: 'Natapos mo ang buong gabay na routine.',
    },
  },
  {
    day: 28,
    week: 4,
    title: { en: 'Final Review and Maintenance Plan', fil: 'Huling Pagsusuri at Planong Pagpapanatili' },
    objective: {
      en: 'Review what you have learned and choose a routine to keep going.',
      fil: 'Balikan ang iyong natutunan at pumili ng routine na itutuloy.',
    },
    steps: [S.seatedSetup, S.lift, S.release, { en: 'Afterwards, look at the maintenance plan.', fil: 'Pagkatapos, tingnan ang planong pagpapanatili.' }],
    position: 'seated',
    lessonId: 'v01',
    focus: 'training',
    plan: plan([slow('seated', 5, 10, 8), relax('seated', 3)]),
    safety: SAFE.general,
    summary: {
      en: 'You finished all 28 days. Keep a simple routine going.',
      fil: 'Natapos mo ang lahat ng 28 araw. Ituloy ang isang simpleng routine.',
    },
  },
];

export function getDay(day: number): ProgramDay | undefined {
  return PROGRAM.find((d) => d.day === day);
}

/** A light routine for after the program. Optional and never required. */
export const MAINTENANCE_PLAN: SessionPlan = plan([slow('seated', 5, 10, 8), quick('seated', 5), relax('seated', 2)]);
