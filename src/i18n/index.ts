import { useSettings } from '../store/settings';
import type { L, Lang } from './types';

export function fmt(s: string, vars?: Record<string, string | number>): string {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}

export function useLang(): Lang {
  return useSettings((s) => s.language);
}

/** Returns a translator bound to the current language. */
export function useT() {
  const lang = useLang();
  return Object.assign((l: L, vars?: Record<string, string | number>) => fmt(l[lang] ?? l.en, vars), { lang });
}

export function formatDate(d: Date | string, lang: Lang, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) {
  const date = typeof d === 'string' ? new Date(d.length === 10 ? d + 'T12:00:00' : d) : d;
  try {
    return new Intl.DateTimeFormat(lang === 'fil' ? 'fil-PH' : 'en', opts).format(date);
  } catch {
    return new Intl.DateTimeFormat('en', opts).format(date);
  }
}
