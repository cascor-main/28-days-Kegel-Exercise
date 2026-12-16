export type Lang = 'en' | 'fil';

/** A localized string. Both languages are required so translations can never silently go missing. */
export interface L {
  en: string;
  fil: string;
}

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'fil', label: 'Filipino' },
];

export function pick(l: L, lang: Lang): string {
  return l[lang] || l.en;
}
