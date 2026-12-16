import type { SessionPlan } from '../engine/schedule';
import type { SessionKind } from './db';

/** A paused session kept so the user can deliberately continue later. */
export interface ActiveSession {
  source: SessionKind;
  day: number | null;
  plan: SessionPlan;
  elapsedMs: number;
  startedAt: string;
  savedAt: string;
}

const KEY = 'k28-active-session';
const MAX_AGE_MS = 12 * 60 * 60 * 1000;

export function saveActive(a: ActiveSession) {
  try {
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* storage may be unavailable (private mode) */
  }
}

export function loadActive(now = Date.now()): ActiveSession | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const a = JSON.parse(raw) as ActiveSession;
    if (!a.plan?.blocks?.length || now - Date.parse(a.savedAt) > MAX_AGE_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return a;
  } catch {
    return null;
  }
}

export function clearActive() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
