import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from '../i18n/types';
import type { Anatomy } from '../animation/art';
import type { PlanAdjustments, Position } from '../engine/schedule';

export type Theme = 'system' | 'light' | 'dark';
export type Experience = 'beginner' | 'some' | 'experienced';
export type MotionPref = 'system' | 'on' | 'off';

export interface BuilderSettings {
  position: Position;
  contractSec: number;
  relaxSec: number;
  reps: number;
  sets: number;
  restSec: number;
  voice: boolean;
  vibration: boolean;
}

export const BEGINNER_BUILDER: BuilderSettings = {
  position: 'lying',
  contractSec: 3,
  relaxSec: 6,
  reps: 8,
  sets: 1,
  restSec: 30,
  voice: true,
  vibration: true,
};

export interface DayPrefs extends PlanAdjustments {
  easier?: boolean;
  relaxOnly?: boolean;
}

export interface SettingsState {
  onboarded: boolean;
  anatomy: Anatomy;
  experience: Experience;
  position: Position;
  theme: Theme;
  language: Lang;
  sound: boolean;
  voice: boolean;
  vibration: boolean;
  reducedMotion: MotionPref;
  reminder: { enabled: boolean; time: string; discreet: boolean; lastShown?: string };
  builder: BuilderSettings;
  dayPrefs: Record<number, DayPrefs>;
  /** Day the user chose to restart the program from (after finishing). Sessions before this ISO date are history only. */
  programStartedAt: string | null;
  set: (patch: Partial<Omit<SettingsState, 'set' | 'setDayPrefs' | 'resetAll'>>) => void;
  setDayPrefs: (day: number, prefs: DayPrefs | null) => void;
  resetAll: () => void;
}

export const DEFAULT_SETTINGS = {
  onboarded: false,
  anatomy: 'general' as Anatomy,
  experience: 'beginner' as Experience,
  position: 'lying' as Position,
  theme: 'system' as Theme,
  language: 'en' as Lang,
  sound: true,
  voice: false,
  vibration: true,
  reducedMotion: 'system' as MotionPref,
  reminder: { enabled: false, time: '19:00', discreet: true },
  builder: BEGINNER_BUILDER,
  dayPrefs: {} as Record<number, DayPrefs>,
  programStartedAt: null as string | null,
};

export const SETTINGS_KEY = 'k28-settings';

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      set: (patch) => set(patch),
      setDayPrefs: (day, prefs) =>
        set((s) => {
          const next = { ...s.dayPrefs };
          if (prefs === null) delete next[day];
          else next[day] = prefs;
          return { dayPrefs: next };
        }),
      resetAll: () => set({ ...DEFAULT_SETTINGS }),
    }),
    { name: SETTINGS_KEY, version: 1 },
  ),
);

/** Settings fields that are exported/imported (no functions). */
export function settingsSnapshot(s: SettingsState) {
  const { set: _a, setDayPrefs: _b, resetAll: _c, ...data } = s;
  void _a;
  void _b;
  void _c;
  return data;
}
