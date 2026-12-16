/**
 * Session schedule engine.
 *
 * A session plan is a list of blocks. Each block becomes a flat list of timed
 * phases. Everything is computed from elapsed milliseconds, so the visible
 * state is a pure function of time: no accumulated rounding, no timer drift.
 */

export type Position = 'lying' | 'seated' | 'standing';
export type BlockKind = 'slow' | 'quick' | 'relaxation';
export type PhaseKind = 'ready' | 'lift' | 'hold' | 'relax' | 'rest' | 'complete';

export interface Block {
  kind: BlockKind;
  position: Position;
  /** Contraction time in seconds (lift + hold). Ignored for relaxation blocks. */
  contractSec: number;
  /** Relaxation time in seconds after each contraction (or one breath cycle for relaxation blocks). */
  relaxSec: number;
  reps: number;
}

export interface SessionPlan {
  blocks: Block[];
  /** Rest between blocks, in seconds. */
  restSec: number;
  /** Preparation time before the first repetition, in seconds. */
  readySec: number;
}

export interface Phase {
  kind: PhaseKind;
  /** Start offset from session start, ms. */
  start: number;
  /** Duration, ms. */
  duration: number;
  blockIndex: number;
  /** 1-based repetition inside the block (0 for ready / rest / complete). */
  rep: number;
  repsInBlock: number;
  /** 1-based repetition counted across all contraction blocks. */
  repOverall: number;
  position: Position;
  blockKind: BlockKind;
}

export const LIMITS = {
  contractSec: { min: 1, max: 10 },
  relaxSec: { min: 2, max: 20 },
  reps: { min: 1, max: 15 },
  sets: { min: 1, max: 3 },
  restSec: { min: 10, max: 120 },
  /** Sessions longer than this trigger a gentle "you don't need more" notice. */
  softMaxSessionSec: 10 * 60,
} as const;

/** Lift ramp used before a hold, in seconds. Short contractions are all lift. */
export const LIFT_SEC = 1.5;

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function sanitizeBlock(b: Block): Block {
  return {
    ...b,
    contractSec: b.kind === 'relaxation' ? 0 : clamp(Math.round(b.contractSec), LIMITS.contractSec.min, LIMITS.contractSec.max),
    relaxSec: clamp(Math.round(b.relaxSec), LIMITS.relaxSec.min, LIMITS.relaxSec.max),
    reps: clamp(Math.round(b.reps), LIMITS.reps.min, LIMITS.reps.max),
  };
}

export function buildPhases(plan: SessionPlan): Phase[] {
  const phases: Phase[] = [];
  let t = 0;
  let repOverall = 0;
  const first = plan.blocks[0];
  if (!first) return [];
  const push = (p: Omit<Phase, 'start'>) => {
    if (p.duration <= 0 && p.kind !== 'complete') return;
    phases.push({ ...p, start: t });
    t += p.duration;
  };

  push({
    kind: 'ready',
    duration: Math.max(0, plan.readySec) * 1000,
    blockIndex: 0,
    rep: 0,
    repsInBlock: first.reps,
    repOverall: 0,
    position: first.position,
    blockKind: first.kind,
  });

  plan.blocks.forEach((raw, blockIndex) => {
    const b = sanitizeBlock(raw);
    if (blockIndex > 0) {
      push({
        kind: 'rest',
        duration: clamp(plan.restSec, LIMITS.restSec.min, LIMITS.restSec.max) * 1000,
        blockIndex,
        rep: 0,
        repsInBlock: b.reps,
        repOverall,
        position: b.position,
        blockKind: b.kind,
      });
    }
    for (let rep = 1; rep <= b.reps; rep++) {
      const base = { blockIndex, rep, repsInBlock: b.reps, position: b.position, blockKind: b.kind };
      if (b.kind === 'relaxation') {
        push({ ...base, kind: 'relax', duration: b.relaxSec * 1000, repOverall });
        continue;
      }
      repOverall++;
      if (b.contractSec <= 2) {
        push({ ...base, kind: 'lift', duration: b.contractSec * 1000, repOverall });
      } else {
        push({ ...base, kind: 'lift', duration: LIFT_SEC * 1000, repOverall });
        push({ ...base, kind: 'hold', duration: (b.contractSec - LIFT_SEC) * 1000, repOverall });
      }
      push({ ...base, kind: 'relax', duration: b.relaxSec * 1000, repOverall });
    }
  });

  const last = plan.blocks[plan.blocks.length - 1]!;
  push({
    kind: 'complete',
    duration: 0,
    blockIndex: plan.blocks.length - 1,
    rep: 0,
    repsInBlock: last.reps,
    repOverall,
    position: last.position,
    blockKind: last.kind,
  });
  return phases;
}

export function totalDurationMs(phases: Phase[]): number {
  const last = phases[phases.length - 1];
  return last ? last.start + last.duration : 0;
}

export function planDurationSec(plan: SessionPlan): number {
  return Math.round(totalDurationMs(buildPhases(plan)) / 1000);
}

export function countContractions(plan: SessionPlan): number {
  return plan.blocks.filter((b) => b.kind !== 'relaxation').reduce((n, b) => n + sanitizeBlock(b).reps, 0);
}

export interface SessionState {
  index: number;
  phase: Phase;
  phaseElapsed: number;
  phaseRemaining: number;
  totalElapsed: number;
  totalRemaining: number;
  progress: number;
  done: boolean;
}

/** Locate the phase active at `elapsedMs` (binary search, O(log n)). */
export function stateAt(phases: Phase[], elapsedMs: number): SessionState {
  const total = totalDurationMs(phases);
  const e = clamp(elapsedMs, 0, total);
  let lo = 0;
  let hi = phases.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (phases[mid]!.start <= e) lo = mid;
    else hi = mid - 1;
  }
  // A zero-length final "complete" phase only becomes active at the very end.
  let index = lo;
  while (index > 0 && phases[index]!.duration === 0 && e < total) index--;
  const phase = phases[index]!;
  const phaseElapsed = e - phase.start;
  return {
    index,
    phase,
    phaseElapsed,
    phaseRemaining: Math.max(0, phase.duration - phaseElapsed),
    totalElapsed: e,
    totalRemaining: total - e,
    progress: total === 0 ? 1 : e / total,
    done: e >= total,
  };
}

const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

/**
 * Visual engagement level 0..1 for a phase. Used by the breathing ring,
 * the anatomy inset and the lesson animations so everything stays in sync.
 */
export function engagementFor(kind: PhaseKind, phaseElapsedMs: number, durationMs: number): number {
  switch (kind) {
    case 'lift':
      return easeInOut(clamp(phaseElapsedMs / Math.max(1, durationMs), 0, 1));
    case 'hold':
      return 1;
    case 'relax': {
      const releaseMs = Math.min(1500, durationMs);
      return 1 - easeInOut(clamp(phaseElapsedMs / Math.max(1, releaseMs), 0, 1));
    }
    default:
      return 0;
  }
}

/** Pausable clock based on monotonic timestamps. Pure data so it is easy to persist and test. */
export interface ClockState {
  running: boolean;
  accumulatedMs: number;
  startedAt: number | null;
}

export const newClock = (): ClockState => ({ running: false, accumulatedMs: 0, startedAt: null });

export function clockStart(c: ClockState, now: number): ClockState {
  return c.running ? c : { running: true, accumulatedMs: c.accumulatedMs, startedAt: now };
}

export function clockPause(c: ClockState, now: number): ClockState {
  if (!c.running || c.startedAt === null) return c;
  return { running: false, accumulatedMs: c.accumulatedMs + (now - c.startedAt), startedAt: null };
}

export function clockElapsed(c: ClockState, now: number): number {
  return c.running && c.startedAt !== null ? c.accumulatedMs + (now - c.startedAt) : c.accumulatedMs;
}

export function clockSeek(c: ClockState, ms: number, now: number): ClockState {
  return c.running ? { running: true, accumulatedMs: ms, startedAt: now } : { ...c, accumulatedMs: ms };
}

/** Build a uniform plan from builder-style settings. */
export function uniformPlan(opts: {
  position: Position;
  contractSec: number;
  relaxSec: number;
  reps: number;
  sets: number;
  restSec: number;
  kind?: BlockKind;
}): SessionPlan {
  const sets = clamp(Math.round(opts.sets), LIMITS.sets.min, LIMITS.sets.max);
  return {
    readySec: 5,
    restSec: opts.restSec,
    blocks: Array.from({ length: sets }, () => ({
      kind: opts.kind ?? 'slow',
      position: opts.position,
      contractSec: opts.contractSec,
      relaxSec: opts.relaxSec,
      reps: opts.reps,
    })),
  };
}

export interface PlanAdjustments {
  contractSec?: number;
  relaxSec?: number;
  reps?: number;
  restSec?: number;
}

/**
 * Apply a user's per-day adjustments to a program plan.
 * When the plan has squeezes, adjustments target the squeeze blocks (quick blocks keep their short squeeze);
 * for a relaxation-only plan they target the breathing blocks.
 */
export function applyAdjustments(plan: SessionPlan, adj: PlanAdjustments | undefined): SessionPlan {
  if (!adj) return plan;
  const hasSqueeze = plan.blocks.some((b) => b.kind !== 'relaxation');
  return {
    ...plan,
    restSec: adj.restSec ?? plan.restSec,
    blocks: plan.blocks.map((b) => {
      const target = hasSqueeze ? b.kind !== 'relaxation' : true;
      if (!target) return b;
      return sanitizeBlock({
        ...b,
        contractSec: b.kind === 'slow' && adj.contractSec !== undefined ? adj.contractSec : b.contractSec,
        relaxSec: b.kind !== 'quick' && adj.relaxSec !== undefined ? adj.relaxSec : b.relaxSec,
        reps: adj.reps ?? b.reps,
      });
    }),
  };
}

/** The values a day's adjustment controls start from. */
export function adjustableDefaults(plan: SessionPlan): { contractSec?: number; relaxSec: number; reps: number; restSec: number; relaxOnly: boolean } {
  const slow = plan.blocks.find((b) => b.kind === 'slow');
  const any = slow ?? plan.blocks.find((b) => b.kind !== 'relaxation') ?? plan.blocks[0]!;
  const relaxOnly = !plan.blocks.some((b) => b.kind !== 'relaxation');
  return { contractSec: slow?.contractSec, relaxSec: any.relaxSec, reps: any.reps, restSec: plan.restSec, relaxOnly };
}

/** A gentler version of any plan: shorter holds, fewer reps, longer relaxation. */
export function easierPlan(plan: SessionPlan): SessionPlan {
  return {
    ...plan,
    restSec: Math.min(LIMITS.restSec.max, plan.restSec + 15),
    blocks: plan.blocks.map((b) =>
      sanitizeBlock({
        ...b,
        contractSec: b.kind === 'slow' ? Math.max(2, b.contractSec - 2) : b.contractSec,
        relaxSec: b.kind === 'relaxation' ? b.relaxSec : Math.max(b.relaxSec, (b.kind === 'slow' ? Math.max(2, b.contractSec - 2) : b.contractSec) * 2),
        reps: Math.max(3, Math.ceil(b.reps * 0.6)),
      }),
    ),
  };
}

/** A relaxation-only plan (breathing + release, no contractions). */
export function relaxationPlan(position: Position = 'lying', cycles = 8, cycleSec = 10): SessionPlan {
  return {
    readySec: 5,
    restSec: 15,
    blocks: [{ kind: 'relaxation', position, contractSec: 0, relaxSec: cycleSec, reps: cycles }],
  };
}

export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.ceil(totalSec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function roundMinutes(sec: number): number {
  return Math.max(1, Math.round(sec / 60));
}
