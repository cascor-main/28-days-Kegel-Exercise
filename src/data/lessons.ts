import type { L } from '../i18n/types';

export type LessonId = 'v01' | 'v02' | 'v03' | 'v04' | 'v05' | 'v06' | 'v07' | 'v08';

export interface LessonMeta {
  id: LessonId;
  number: number;
  title: L;
  summary: L;
  /** Lessons whose artwork differs by the chosen anatomy guide. */
  anatomySpecific: boolean;
}

export const LESSONS: LessonMeta[] = [
  {
    id: 'v01',
    number: 1,
    title: { en: 'Understanding the Pelvic Floor', fil: 'Pag-unawa sa Pelvic Floor' },
    summary: { en: 'Where the muscles are and what they support.', fil: 'Kung nasaan ang mga kalamnan at ano ang sinusuportahan nila.' },
    anatomySpecific: true,
  },
  {
    id: 'v02',
    number: 2,
    title: { en: 'How to Perform a Kegel', fil: 'Paano Gawin ang Kegel' },
    summary: { en: 'A gentle lift inward and upward, then a full release.', fil: 'Banayad na pag-angat papasok at pataas, saka lubos na pagbitaw.' },
    anatomySpecific: true,
  },
  {
    id: 'v03',
    number: 3,
    title: { en: 'Lying Down Kegel', fil: 'Kegel nang Nakahiga' },
    summary: { en: 'The easiest position to begin in.', fil: 'Ang pinakamadaling posisyon sa simula.' },
    anatomySpecific: false,
  },
  {
    id: 'v04',
    number: 4,
    title: { en: 'Seated Kegel', fil: 'Kegel nang Nakaupo' },
    summary: { en: 'Upright, relaxed shoulders, feet flat.', fil: 'Tuwid, relaks ang balikat, nakalapat ang paa.' },
    anatomySpecific: false,
  },
  {
    id: 'v05',
    number: 5,
    title: { en: 'Standing Kegel', fil: 'Kegel nang Nakatayo' },
    summary: { en: 'Soft knees, relaxed legs and belly.', fil: 'Maluwag ang tuhod, relaks ang binti at tiyan.' },
    anatomySpecific: false,
  },
  {
    id: 'v06',
    number: 6,
    title: { en: 'Breathing and Relaxation', fil: 'Paghinga at Pagre-relaks' },
    summary: { en: 'Breathe normally and let the muscles fully release.', fil: 'Huminga nang normal at hayaang lubos na bumitaw ang kalamnan.' },
    anatomySpecific: false,
  },
  {
    id: 'v07',
    number: 7,
    title: { en: 'Common Mistakes', fil: 'Karaniwang Pagkakamali' },
    summary: { en: 'Six habits to avoid, each with the correction.', fil: 'Anim na gawing dapat iwasan, kasama ang tamang paraan.' },
    anatomySpecific: false,
  },
  {
    id: 'v08',
    number: 8,
    title: { en: 'Guided Practice', fil: 'Gabay na Pagsasanay' },
    summary: { en: 'Follow along with three slow repetitions.', fil: 'Sumabay sa tatlong mabagal na pag-uulit.' },
    anatomySpecific: false,
  },
];

export function getLesson(id: LessonId): LessonMeta {
  return LESSONS.find((l) => l.id === id)!;
}
