import { LocalNotifications } from '@capacitor/local-notifications';

const REMINDER_ID = 2828;

export async function nativeRequestNotifications(): Promise<'granted' | 'denied'> {
  const current = await LocalNotifications.checkPermissions();
  if (current.display === 'granted') return 'granted';
  const next = await LocalNotifications.requestPermissions();
  return next.display === 'granted' ? 'granted' : 'denied';
}

/** Schedules one repeating daily notification that fires even when the app is closed. */
export async function nativeSyncReminder(enabled: boolean, time: string, title: string, body: string) {
  await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] }).catch(() => undefined);
  if (!enabled) return;
  const perm = await LocalNotifications.checkPermissions();
  if (perm.display !== 'granted') return;
  const [hour, minute] = time.split(':').map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return;
  await LocalNotifications.schedule({
    notifications: [{ id: REMINDER_ID, title, body, schedule: { on: { hour, minute }, allowWhileIdle: true } }],
  });
}
