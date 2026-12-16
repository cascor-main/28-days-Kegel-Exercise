import { beforeEach, describe, expect, it } from 'vitest';
import { db, dateKey, type SessionRecord } from '../../src/store/db';
import { buildBackup, parseBackup, restoreBackup, deleteEverything } from '../../src/store/backup';
import { useSettings } from '../../src/store/settings';
import { activeDaysInWindow, completedDays, currentDay, minutesByDay, weekActivity } from '../../src/store/progress';
import { buildIcs, reminderDue, reminderText } from '../../src/engine/reminders';
import { dayPlan } from '../../src/store/plans';
import { BEGINNER_BUILDER } from '../../src/store/settings';
import { countContractions } from '../../src/engine/schedule';

const rec = (p: Partial<SessionRecord>): SessionRecord => ({
  startedAt: '2026-12-10T10:00:00.000Z',
  endedAt: '2026-12-10T10:03:00.000Z',
  dateKey: '2026-12-10',
  day: 1,
  kind: 'program',
  plannedSec: 180,
  activeSec: 180,
  completed: true,
  contractions: 5,
  ...p,
});

describe('progress', () => {
  it('only completed program sessions complete a day', () => {
    const s = [rec({ day: 1 }), rec({ day: 2, completed: false }), rec({ day: 3, kind: 'custom' })];
    expect([...completedDays(s)]).toEqual([1]);
    expect(currentDay(completedDays(s))).toEqual({ day: 2, finished: false });
  });
  it('restart ignores earlier sessions', () => {
    expect(completedDays([rec({ day: 1 })], '2026-12-11T00:00:00.000Z').size).toBe(0);
  });
  it('finished when all 28 are done', () => {
    const all = new Set(Array.from({ length: 28 }, (_, i) => i + 1));
    expect(currentDay(all)).toEqual({ day: 28, finished: true });
  });
  it('week activity is Monday-first and marks practice', () => {
    const wed = new Date(2026, 11, 16, 12); // Wednesday
    const w = weekActivity([rec({ dateKey: '2026-12-15' })], [{ dateKey: '2026-12-14', createdAt: '' }], wed);
    expect(w).toHaveLength(7);
    expect(w[0]!.key).toBe('2026-12-14');
    expect(w[0]!.recovery).toBe(true);
    expect(w[1]!.practised).toBe(true);
    expect(w[2]!.isToday).toBe(true);
    expect(w[3]!.isFuture).toBe(true);
  });
  it('minutes per day and consistency use real data only', () => {
    const today = new Date(2026, 11, 16, 12);
    const s = [rec({ dateKey: '2026-12-16', activeSec: 90 }), rec({ dateKey: '2026-12-16', activeSec: 30 }), rec({ dateKey: '2026-11-01' })];
    const m = minutesByDay(s, today, 7);
    expect(m[6]).toMatchObject({ key: '2026-12-16', minutes: 2 });
    expect(m.slice(0, 6).every((d) => d.minutes === 0)).toBe(true);
    expect(activeDaysInWindow(s, today, 14)).toBe(1);
  });
});

describe('day plans', () => {
  it('relaxation-only and easier choices reduce effort', () => {
    const base = dayPlan(10, undefined, BEGINNER_BUILDER);
    expect(countContractions(dayPlan(10, { relaxOnly: true }, BEGINNER_BUILDER))).toBe(0);
    expect(countContractions(dayPlan(10, { easier: true }, BEGINNER_BUILDER))).toBeLessThan(countContractions(base));
  });
  it('day 26 follows the custom builder', () => {
    expect(countContractions(dayPlan(26, undefined, { ...BEGINNER_BUILDER, reps: 6, sets: 1 }))).toBe(6);
  });
});

describe('reminders', () => {
  it('is due once per day after the set time unless practised', () => {
    const now = new Date(2026, 11, 16, 19, 30);
    expect(reminderDue(now, '19:00', undefined, '2026-12-16', false)).toBe(true);
    expect(reminderDue(now, '19:00', '2026-12-16', '2026-12-16', false)).toBe(false);
    expect(reminderDue(now, '19:00', undefined, '2026-12-16', true)).toBe(false);
    expect(reminderDue(now, '20:00', undefined, '2026-12-16', false)).toBe(false);
  });
  it('discreet text never names the exercise', () => {
    for (const lang of ['en', 'fil'] as const) {
      const { title, body } = reminderText(lang, true);
      expect(`${title} ${body}`.toLowerCase()).not.toMatch(/pelvic|kegel floor|pisil|squeeze/);
    }
  });
  it('builds a valid daily calendar event', () => {
    const ics = buildIcs('07:45', 'en', true, new Date(2026, 11, 16, 9, 0));
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('RRULE:FREQ=DAILY');
    expect(ics).toContain('DTSTART:20261217T074500'); // already past today → tomorrow
    expect(ics).toContain('\r\n');
  });
});

describe('backup', () => {
  beforeEach(async () => {
    await deleteEverything();
  });

  it('rejects files that are not Kegel 28 exports', () => {
    expect(() => parseBackup('nope')).toThrow();
    expect(() => parseBackup(JSON.stringify({ app: 'other', version: 1, sessions: [], notes: [], recovery: [] }))).toThrow();
    expect(() => parseBackup(JSON.stringify({ app: 'kegel-28', version: 99, sessions: [], notes: [], recovery: [] }))).toThrow();
  });

  it('drops malformed records and unknown settings', () => {
    const b = parseBackup(
      JSON.stringify({
        app: 'kegel-28',
        version: 1,
        settings: { theme: 'dark', evil: '<script>', sound: 'yes' },
        sessions: [rec({}), { ...rec({}), dateKey: 'bad' }, { ...rec({}), day: 99 }, null],
        notes: [{ day: 2, text: 'ok', updatedAt: 'x' }, { day: 2, text: 5 }],
        recovery: [{ dateKey: '2026-12-01', createdAt: 'x' }, { dateKey: 7 }],
      }),
    );
    expect(b.sessions).toHaveLength(1);
    expect(b.notes).toHaveLength(1);
    expect(b.recovery).toHaveLength(1);
  });

  it('round-trips through export and import', async () => {
    await db.sessions.add(rec({ day: 1 }));
    await db.notes.put({ day: 1, text: 'felt fine', updatedAt: new Date().toISOString() });
    await db.recovery.put({ dateKey: dateKey(), createdAt: new Date().toISOString() });
    useSettings.getState().set({ theme: 'dark', language: 'fil', onboarded: true });
    const text = JSON.stringify(await buildBackup());

    await deleteEverything();
    expect(await db.sessions.count()).toBe(0);
    expect(useSettings.getState().theme).toBe('system');

    await restoreBackup(parseBackup(text));
    expect(await db.sessions.count()).toBe(1);
    expect((await db.notes.get(1))?.text).toBe('felt fine');
    expect(await db.recovery.count()).toBe(1);
    expect(useSettings.getState().theme).toBe('dark');
    expect(useSettings.getState().language).toBe('fil');
  });
});
