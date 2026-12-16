import { UI } from '../i18n/ui';
import type { Lang } from '../i18n/types';
import { isNative } from '../native/platform';
import { nativeRequestNotifications } from '../native/notify';

export const notificationsSupported = () => isNative() || (typeof window !== 'undefined' && 'Notification' in window);

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (isNative()) return nativeRequestNotifications().catch(() => 'denied' as const);
  if (!notificationsSupported()) return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission;
  return Notification.requestPermission();
}

export function reminderText(lang: Lang, discreet: boolean) {
  return discreet
    ? { title: UI.reminder.discreetTitle[lang], body: UI.reminder.discreetBody[lang] }
    : { title: UI.reminder.fullTitle[lang], body: UI.reminder.fullBody[lang] };
}

export async function showReminder(lang: Lang, discreet: boolean) {
  if (isNative() || !notificationsSupported() || Notification.permission !== 'granted') return false;
  const { title, body } = reminderText(lang, discreet);
  const opts: NotificationOptions = { body, icon: './icons/icon-192.png', badge: './icons/icon-192.png', tag: 'k28-daily' };
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    if (reg) await reg.showNotification(title, opts);
    else new Notification(title, opts);
    return true;
  } catch {
    return false;
  }
}

/** Is a reminder due now? Due once per day after the chosen time, unless already shown or practised. */
export function reminderDue(now: Date, time: string, lastShown: string | undefined, todayKey: string, practisedToday: boolean): boolean {
  const [h, m] = time.split(':').map(Number);
  if (h === undefined || m === undefined || Number.isNaN(h) || Number.isNaN(m)) return false;
  const due = new Date(now);
  due.setHours(h, m, 0, 0);
  return now >= due && lastShown !== todayKey && !practisedToday;
}

/** An .ics file with a daily repeating event — the reliable fallback for scheduled reminders. */
export function buildIcs(time: string, lang: Lang, discreet: boolean, now = new Date()): string {
  const [h = 19, m = 0] = time.split(':').map(Number);
  const start = new Date(now);
  start.setHours(h, m, 0, 0);
  if (start < now) start.setDate(start.getDate() + 1);
  const p = (n: number) => String(n).padStart(2, '0');
  const local = `${start.getFullYear()}${p(start.getMonth() + 1)}${p(start.getDate())}T${p(start.getHours())}${p(start.getMinutes())}00`;
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const { title, body } = reminderText(lang, discreet);
  const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kegel 28//Reminder//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:k28-daily-${stamp}@kegel28.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${local}`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(body)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(title)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
