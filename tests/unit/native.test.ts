import { beforeEach, describe, expect, it, vi } from 'vitest';

const ln = vi.hoisted(() => ({
  checkPermissions: vi.fn(async () => ({ display: 'granted' })),
  requestPermissions: vi.fn(async () => ({ display: 'granted' })),
  cancel: vi.fn(async () => undefined),
  schedule: vi.fn(async () => ({ notifications: [] })),
}));
const fs = vi.hoisted(() => ({ writeFile: vi.fn(async () => ({ uri: 'file:///cache/backup.json' })) }));
const share = vi.hoisted(() => ({ share: vi.fn(async () => ({})) }));

vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true } }));
vi.mock('@capacitor/local-notifications', () => ({ LocalNotifications: ln }));
vi.mock('@capacitor/filesystem', () => ({ Filesystem: fs, Directory: { Cache: 'CACHE' }, Encoding: { UTF8: 'utf8' } }));
vi.mock('@capacitor/share', () => ({ Share: share }));
vi.mock('@capacitor-community/text-to-speech', () => ({
  TextToSpeech: { getSupportedLanguages: vi.fn(async () => ({ languages: ['en-US'] })), speak: vi.fn(async () => undefined), stop: vi.fn(async () => undefined) },
}));

import { nativeSyncReminder } from '../../src/native/notify';
import { downloadText } from '../../src/store/backup';
import { notificationsSupported, requestNotificationPermission } from '../../src/engine/reminders';
import { speechSupported } from '../../src/engine/cues';

beforeEach(() => vi.clearAllMocks());

describe('Android app adapters', () => {
  it('schedules one daily reminder at the chosen time', async () => {
    await nativeSyncReminder(true, '07:45', 'Title', 'Body');
    expect(ln.cancel).toHaveBeenCalledWith({ notifications: [{ id: 2828 }] });
    expect(ln.schedule).toHaveBeenCalledWith({
      notifications: [{ id: 2828, title: 'Title', body: 'Body', schedule: { on: { hour: 7, minute: 45 }, allowWhileIdle: true } }],
    });
  });

  it('only cancels when reminders are turned off', async () => {
    await nativeSyncReminder(false, '07:45', 'Title', 'Body');
    expect(ln.cancel).toHaveBeenCalled();
    expect(ln.schedule).not.toHaveBeenCalled();
  });

  it('does not schedule without notification permission', async () => {
    ln.checkPermissions.mockResolvedValueOnce({ display: 'denied' });
    await nativeSyncReminder(true, '07:45', 'Title', 'Body');
    expect(ln.schedule).not.toHaveBeenCalled();
  });

  it('asks for notification permission through the plugin', async () => {
    ln.checkPermissions.mockResolvedValueOnce({ display: 'prompt' });
    ln.requestPermissions.mockResolvedValueOnce({ display: 'denied' });
    expect(notificationsSupported()).toBe(true);
    expect(await requestNotificationPermission()).toBe('denied');
  });

  it('exports files through the share sheet instead of a download link', async () => {
    await downloadText('backup.json', '{"a":1}');
    expect(fs.writeFile).toHaveBeenCalledWith({ path: 'backup.json', data: '{"a":1}', directory: 'CACHE', encoding: 'utf8' });
    expect(share.share).toHaveBeenCalledWith({ title: 'backup.json', files: ['file:///cache/backup.json'], dialogTitle: 'backup.json' });
  });

  it('treats voice guidance as available in the app', () => {
    expect(speechSupported()).toBe(true);
  });
});
