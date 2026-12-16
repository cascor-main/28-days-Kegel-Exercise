import { db, type NoteRecord, type RecoveryRecord, type SessionRecord } from './db';
import { DEFAULT_SETTINGS, settingsSnapshot, useSettings } from './settings';
import { clearActive } from './active';
import { isNative } from '../native/platform';
import { nativeShareTextFile } from '../native/files';

export const BACKUP_APP = 'kegel-28';
export const BACKUP_VERSION = 1;

export interface Backup {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  settings: Record<string, unknown>;
  sessions: SessionRecord[];
  notes: NoteRecord[];
  recovery: RecoveryRecord[];
}

export async function buildBackup(): Promise<Backup> {
  const [sessions, notes, recovery] = await Promise.all([db.sessions.toArray(), db.notes.toArray(), db.recovery.toArray()]);
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    settings: settingsSnapshot(useSettings.getState()) as unknown as Record<string, unknown>,
    sessions,
    notes,
    recovery,
  };
}

const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Validates an untrusted backup file. Throws with a short reason when invalid. */
export function parseBackup(text: string): Backup {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('not-json');
  }
  const b = raw as Partial<Backup>;
  if (!b || b.app !== BACKUP_APP || !isNum(b.version) || b.version > BACKUP_VERSION) throw new Error('not-kegel28');
  if (!Array.isArray(b.sessions) || !Array.isArray(b.notes) || !Array.isArray(b.recovery)) throw new Error('shape');
  const kinds = new Set(['program', 'custom', 'relaxation', 'maintenance']);
  const sessions = b.sessions.filter(
    (s): s is SessionRecord =>
      !!s && isStr(s.startedAt) && isStr(s.endedAt) && isStr(s.dateKey) && /^\d{4}-\d{2}-\d{2}$/.test(s.dateKey) && kinds.has(s.kind) &&
      isNum(s.activeSec) && s.activeSec >= 0 && s.activeSec < 6 * 3600 && isNum(s.plannedSec) && typeof s.completed === 'boolean' &&
      isNum(s.contractions) && (s.day === null || (isNum(s.day) && s.day >= 1 && s.day <= 28)),
  );
  const notes = b.notes.filter((n): n is NoteRecord => !!n && isNum(n.day) && n.day >= 1 && n.day <= 28 && isStr(n.text) && n.text.length <= 5000 && isStr(n.updatedAt));
  const recovery = b.recovery.filter((r): r is RecoveryRecord => !!r && isStr(r.dateKey) && /^\d{4}-\d{2}-\d{2}$/.test(r.dateKey) && isStr(r.createdAt));
  const settings = typeof b.settings === 'object' && b.settings ? b.settings : {};
  return { app: BACKUP_APP, version: b.version, exportedAt: isStr(b.exportedAt) ? b.exportedAt : '', settings, sessions, notes, recovery };
}

/** Keep only known setting keys with the right primitive types. */
export function sanitizeSettings(input: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, def] of Object.entries(DEFAULT_SETTINGS)) {
    const v = input[k];
    if (v === undefined) continue;
    if (def === null ? v === null || isStr(v) : typeof v === typeof def && Array.isArray(v) === Array.isArray(def)) out[k] = v;
  }
  return out;
}

export async function restoreBackup(b: Backup) {
  await db.transaction('rw', db.sessions, db.notes, db.recovery, async () => {
    await Promise.all([db.sessions.clear(), db.notes.clear(), db.recovery.clear()]);
    await db.sessions.bulkAdd(b.sessions.map(({ id: _id, ...s }) => (void _id, s)));
    await db.notes.bulkPut(b.notes);
    await db.recovery.bulkPut(b.recovery);
  });
  useSettings.getState().set({ ...DEFAULT_SETTINGS, ...sanitizeSettings(b.settings), onboarded: true });
}

export async function deleteEverything() {
  await db.transaction('rw', db.sessions, db.notes, db.recovery, async () => {
    await Promise.all([db.sessions.clear(), db.notes.clear(), db.recovery.clear()]);
  });
  clearActive();
  useSettings.getState().resetAll();
}

export async function downloadText(filename: string, text: string, type = 'application/json') {
  if (isNative()) {
    await nativeShareTextFile(filename, text);
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
