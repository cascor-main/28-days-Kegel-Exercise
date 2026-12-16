import type { RecoveryRecord, SessionRecord } from './db';
import { dateKey } from './db';

export const TOTAL_DAYS = 28;

/** Program days with at least one completed session (optionally since a restart). */
export function completedDays(sessions: SessionRecord[], since: string | null = null): Set<number> {
  const out = new Set<number>();
  for (const s of sessions) {
    if (s.kind !== 'program' || !s.completed || s.day == null) continue;
    if (since && s.startedAt < since) continue;
    out.add(s.day);
  }
  return out;
}

/** The first day not yet completed. Returns 28 with `finished` when all are done. */
export function currentDay(done: Set<number>): { day: number; finished: boolean } {
  for (let d = 1; d <= TOTAL_DAYS; d++) if (!done.has(d)) return { day: d, finished: false };
  return { day: TOTAL_DAYS, finished: true };
}

export function totalMinutes(sessions: SessionRecord[]): number {
  return Math.round(sessions.reduce((n, s) => n + s.activeSec, 0) / 60);
}

export function shiftDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Minutes practised on each of the last `count` days, oldest first. */
export function minutesByDay(sessions: SessionRecord[], today = new Date(), count = 7): { key: string; date: Date; minutes: number }[] {
  const byKey = new Map<string, number>();
  for (const s of sessions) byKey.set(s.dateKey, (byKey.get(s.dateKey) ?? 0) + s.activeSec);
  return Array.from({ length: count }, (_, i) => {
    const date = shiftDays(today, i - (count - 1));
    const key = dateKey(date);
    return { key, date, minutes: Math.round(((byKey.get(key) ?? 0) / 60) * 10) / 10 };
  });
}

/** Monday-first days of the current week with whether practice happened. */
export function weekActivity(sessions: SessionRecord[], recovery: RecoveryRecord[], today = new Date()) {
  const keys = new Set(sessions.map((s) => s.dateKey));
  const rest = new Set(recovery.map((r) => r.dateKey));
  const dow = (today.getDay() + 6) % 7; // 0 = Monday
  return Array.from({ length: 7 }, (_, i) => {
    const date = shiftDays(today, i - dow);
    const key = dateKey(date);
    return { key, date, practised: keys.has(key), recovery: rest.has(key), isToday: i === dow, isFuture: i > dow };
  });
}

/** Distinct days with any practice in the last `window` days (including today). */
export function activeDaysInWindow(sessions: SessionRecord[], today = new Date(), window = 14): number {
  const start = dateKey(shiftDays(today, -(window - 1)));
  const end = dateKey(today);
  return new Set(sessions.filter((s) => s.dateKey >= start && s.dateKey <= end).map((s) => s.dateKey)).size;
}

export function practisedToday(sessions: SessionRecord[], today = new Date()): boolean {
  const k = dateKey(today);
  return sessions.some((s) => s.dateKey === k);
}

export function lastCompletion(sessions: SessionRecord[], day: number): SessionRecord | undefined {
  return sessions.filter((s) => s.kind === 'program' && s.day === day && s.completed).sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1))[0];
}
