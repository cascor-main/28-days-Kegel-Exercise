import { getDay, MAINTENANCE_PLAN } from '../data/program';
import { applyAdjustments, easierPlan, relaxationPlan, uniformPlan, type SessionPlan } from '../engine/schedule';
import type { SessionKind } from './db';
import type { BuilderSettings, DayPrefs } from './settings';

export function builderPlan(b: BuilderSettings): SessionPlan {
  return uniformPlan({ position: b.position, contractSec: b.contractSec, relaxSec: b.relaxSec, reps: b.reps, sets: b.sets, restSec: b.restSec });
}

/** The plan actually used for a program day, after the user's own adjustments. */
export function dayPlan(day: number, prefs: DayPrefs | undefined, builder: BuilderSettings): SessionPlan {
  const d = getDay(day);
  if (!d) throw new Error(`Unknown day ${day}`);
  if (prefs?.relaxOnly) return relaxationPlan(d.position === 'standing' ? 'seated' : d.position, 8, 10);
  let plan = d.personalized ? builderPlan(builder) : d.plan;
  if (prefs?.easier) plan = easierPlan(plan);
  return applyAdjustments(plan, prefs);
}

export function planFor(source: SessionKind, day: number | null, prefs: Record<number, DayPrefs>, builder: BuilderSettings, position = builder.position): SessionPlan {
  switch (source) {
    case 'program':
      return dayPlan(day ?? 1, prefs[day ?? 1], builder);
    case 'custom':
      return builderPlan(builder);
    case 'relaxation':
      return relaxationPlan(position === 'standing' ? 'seated' : position, 8, 10);
    case 'maintenance':
      return MAINTENANCE_PLAN;
  }
}
