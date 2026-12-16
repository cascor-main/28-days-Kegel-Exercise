import { useEffect, useState, useSyncExternalStore } from 'react';
import { useSettings } from '../store/settings';
import { useReducedMotion } from '../lib/useReducedMotion';
import { dateKey } from '../store/db';
import { useSessions } from '../store/hooks';
import { practisedToday } from '../store/progress';
import { reminderDue, reminderText, showReminder } from '../engine/reminders';
import { isNative } from '../native/platform';
import { nativeSyncReminder } from '../native/notify';

const darkQuery = '(prefers-color-scheme: dark)';
const subDark = (cb: () => void) => {
  const m = window.matchMedia?.(darkQuery);
  m?.addEventListener('change', cb);
  return () => m?.removeEventListener('change', cb);
};

/** Keeps <html> classes and lang in step with settings. */
export function useDocumentSettings() {
  const theme = useSettings((s) => s.theme);
  const lang = useSettings((s) => s.language);
  const sysDark = useSyncExternalStore(subDark, () => !!window.matchMedia?.(darkQuery).matches, () => false);
  const reduced = useReducedMotion();
  const dark = theme === 'dark' || (theme === 'system' && sysDark);
  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle('dark', dark);
    el.style.colorScheme = dark ? 'dark' : 'light';
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#0D191E' : '#087F78'));
  }, [dark]);
  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduced);
  }, [reduced]);
  useEffect(() => {
    document.documentElement.lang = lang === 'fil' ? 'fil' : 'en';
  }, [lang]);
}

/**
 * Daily reminder while the app is open or alive in the background.
 * Browsers cannot schedule notifications for a closed PWA without a push server,
 * so the .ics calendar file is offered as the reliable fallback.
 */
export function useReminderScheduler() {
  const reminder = useSettings((s) => s.reminder);
  const lang = useSettings((s) => s.language);
  const sessions = useSessions();
  useEffect(() => {
    if (!isNative()) return;
    const { title, body } = reminderText(lang, reminder.discreet);
    void nativeSyncReminder(reminder.enabled, reminder.time, title, body).catch(() => undefined);
  }, [reminder.enabled, reminder.time, reminder.discreet, lang]);
  useEffect(() => {
    if (!reminder.enabled || isNative()) return;
    const check = async () => {
      const now = new Date();
      const today = dateKey(now);
      if (reminderDue(now, reminder.time, reminder.lastShown, today, practisedToday(sessions, now))) {
        const ok = await showReminder(lang, reminder.discreet);
        if (ok) useSettings.getState().set({ reminder: { ...useSettings.getState().reminder, lastShown: today } });
      }
    };
    void check();
    const id = window.setInterval(check, 60_000);
    return () => window.clearInterval(id);
  }, [reminder, lang, sessions]);
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    listeners.forEach((l) => l());
  });
}

export function isStandalone(): boolean {
  if (isNative()) return true;
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** The browser's install prompt, when it offers one (Chrome, Edge, Android). */
export function useInstallPrompt() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return {
    available: !!deferred,
    install: async () => {
      if (!deferred) return false;
      await deferred.prompt();
      const choice = await deferred.userChoice;
      deferred = null;
      listeners.forEach((l) => l());
      return choice.outcome === 'accepted';
    },
  };
}
