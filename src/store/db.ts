import Dexie, { type EntityTable } from 'dexie';

export type SessionKind = 'program' | 'custom' | 'relaxation' | 'maintenance';
export type Feeling = 'good' | 'okay' | 'pain';

export interface SessionRecord {
  id?: number;
  startedAt: string;
  endedAt: string;
  /** Local calendar date, YYYY-MM-DD. */
  dateKey: string;
  day: number | null;
  kind: SessionKind;
  plannedSec: number;
  activeSec: number;
  completed: boolean;
  contractions: number;
  feeling?: Feeling;
}

export interface NoteRecord {
  /** Program day 1..28. */
  day: number;
  text: string;
  updatedAt: string;
}

export interface RecoveryRecord {
  dateKey: string;
  createdAt: string;
}

export class K28DB extends Dexie {
  sessions!: EntityTable<SessionRecord, 'id'>;
  notes!: EntityTable<NoteRecord, 'day'>;
  recovery!: EntityTable<RecoveryRecord, 'dateKey'>;
  constructor(name = 'kegel28') {
    super(name);
    this.version(1).stores({
      sessions: '++id, startedAt, dateKey, day, kind, completed',
      notes: 'day',
      recovery: 'dateKey',
    });
  }
}

export const db = new K28DB();

export function dateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
