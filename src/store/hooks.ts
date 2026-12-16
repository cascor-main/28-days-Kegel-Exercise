import { db, type NoteRecord, type RecoveryRecord, type SessionRecord } from './db';
import { useLive } from './useLive';

const NONE: never[] = [];
export const useSessions = (): SessionRecord[] => useLive(() => db.sessions.orderBy('startedAt').toArray(), [], NONE);
export const useNotes = (): NoteRecord[] => useLive(() => db.notes.toArray(), [], NONE);
export const useRecovery = (): RecoveryRecord[] => useLive(() => db.recovery.toArray(), [], NONE);
