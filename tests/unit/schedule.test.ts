import { describe, expect, it } from 'vitest';
import {
  adjustableDefaults,
  applyAdjustments,
  buildPhases,
  clockElapsed,
  clockPause,
  clockStart,
  countContractions,
  easierPlan,
  engagementFor,
  LIMITS,
  newClock,
  planDurationSec,
  relaxationPlan,
  sanitizeBlock,
  stateAt,
  totalDurationMs,
  uniformPlan,
  type SessionPlan,
} from '../../src/engine/schedule';

const simple: SessionPlan = { readySec: 5, restSec: 20, blocks: [{ kind: 'slow', position: 'lying', contractSec: 3, relaxSec: 6, reps: 2 }] };

describe('buildPhases', () => {
  it('builds ready → lift/hold/relax per rep → complete with exact timing', () => {
    const p = buildPhases(simple);
    expect(p.map((x) => x.kind)).toEqual(['ready', 'lift', 'hold', 'relax', 'lift', 'hold', 'relax', 'complete']);
    expect(totalDurationMs(p)).toBe(5000 + 2 * (3000 + 6000));
    // phases are contiguous
    for (let i = 1; i < p.length; i++) expect(p[i]!.start).toBe(p[i - 1]!.start + p[i - 1]!.duration);
  });

  it('short squeezes are a single lift phase', () => {
    const p = buildPhases({ readySec: 3, restSec: 10, blocks: [{ kind: 'quick', position: 'seated', contractSec: 1, relaxSec: 2, reps: 3 }] });
    expect(p.filter((x) => x.kind === 'hold')).toHaveLength(0);
    expect(p.filter((x) => x.kind === 'lift')).toHaveLength(3);
  });

  it('inserts rest between blocks and counts reps across blocks', () => {
    const p = buildPhases(uniformPlan({ position: 'seated', contractSec: 3, relaxSec: 6, reps: 4, sets: 2, restSec: 30 }));
    expect(p.filter((x) => x.kind === 'rest')).toHaveLength(1);
    expect(p[p.length - 1]!.repOverall).toBe(8);
  });

  it('relaxation blocks contain no contractions', () => {
    const plan = relaxationPlan('lying', 8, 10);
    expect(countContractions(plan)).toBe(0);
    expect(buildPhases(plan).some((x) => x.kind === 'lift' || x.kind === 'hold')).toBe(false);
    expect(planDurationSec(plan)).toBe(5 + 80);
  });
});

describe('stateAt', () => {
  const p = buildPhases(simple);
  it('finds the phase at boundaries', () => {
    expect(stateAt(p, 0).phase.kind).toBe('ready');
    expect(stateAt(p, 4999).phase.kind).toBe('ready');
    expect(stateAt(p, 5000).phase.kind).toBe('lift');
    expect(stateAt(p, 6500).phase.kind).toBe('hold');
    expect(stateAt(p, 8000).phase.kind).toBe('relax');
  });
  it('is done only at the very end', () => {
    const total = totalDurationMs(p);
    expect(stateAt(p, total - 1).done).toBe(false);
    expect(stateAt(p, total).done).toBe(true);
    expect(stateAt(p, total).phase.kind).toBe('complete');
    expect(stateAt(p, total + 99999).progress).toBe(1);
  });
});

describe('clock (no drift)', () => {
  it('elapsed time comes from timestamps, not tick counts', () => {
    let c = clockStart(newClock(), 1000);
    // Irregular, late ticks do not accumulate error.
    let now = 1000;
    for (const dt of [16, 250, 3, 1200, 17, 999]) now += dt;
    expect(clockElapsed(c, now)).toBe(now - 1000);
    c = clockPause(c, now);
    const paused = clockElapsed(c, now);
    expect(clockElapsed(c, now + 60_000)).toBe(paused); // time does not pass while paused
    c = clockStart(c, now + 60_000);
    expect(clockElapsed(c, now + 61_000)).toBe(paused + 1000);
  });
  it('a simulated 10-minute session stays exact', () => {
    let c = clockStart(newClock(), 0);
    let now = 0;
    for (let i = 0; i < 36_000; i++) now += 16.6667; // ~60 fps for 10 min
    c = clockPause(c, now);
    expect(Math.abs(clockElapsed(c, now) - now)).toBeLessThan(1e-6);
  });
});

describe('safety limits', () => {
  it('clamps blocks to conservative limits', () => {
    const b = sanitizeBlock({ kind: 'slow', position: 'lying', contractSec: 60, relaxSec: 0, reps: 100 });
    expect(b.contractSec).toBe(LIMITS.contractSec.max);
    expect(b.relaxSec).toBe(LIMITS.relaxSec.min);
    expect(b.reps).toBe(LIMITS.reps.max);
  });
  it('builder sets are capped at 3', () => {
    expect(uniformPlan({ position: 'lying', contractSec: 3, relaxSec: 6, reps: 8, sets: 9, restSec: 30 }).blocks).toHaveLength(3);
  });
  it('easier plan never asks for more', () => {
    const base: SessionPlan = { readySec: 5, restSec: 30, blocks: [{ kind: 'slow', position: 'seated', contractSec: 8, relaxSec: 8, reps: 10 }, { kind: 'quick', position: 'seated', contractSec: 1, relaxSec: 2, reps: 8 }] };
    const e = easierPlan(base);
    e.blocks.forEach((b, i) => {
      expect(b.contractSec).toBeLessThanOrEqual(base.blocks[i]!.contractSec);
      expect(b.reps).toBeLessThanOrEqual(base.blocks[i]!.reps);
      expect(b.relaxSec).toBeGreaterThanOrEqual(b.contractSec);
    });
    expect(countContractions(e)).toBeLessThan(countContractions(base));
  });
});

describe('applyAdjustments', () => {
  const mixed: SessionPlan = { readySec: 5, restSec: 20, blocks: [{ kind: 'relaxation', position: 'lying', contractSec: 0, relaxSec: 10, reps: 4 }, { kind: 'slow', position: 'lying', contractSec: 3, relaxSec: 6, reps: 5 }, { kind: 'quick', position: 'lying', contractSec: 1, relaxSec: 2, reps: 5 }] };
  it('targets squeeze blocks and keeps quick squeezes short', () => {
    const a = applyAdjustments(mixed, { contractSec: 5, relaxSec: 10, reps: 7 });
    expect(a.blocks[0]).toEqual(mixed.blocks[0]); // breathing untouched
    expect(a.blocks[1]).toMatchObject({ contractSec: 5, relaxSec: 10, reps: 7 });
    expect(a.blocks[2]).toMatchObject({ contractSec: 1, relaxSec: 2, reps: 7 });
  });
  it('targets breathing on relaxation-only plans', () => {
    const r = applyAdjustments(relaxationPlan('lying', 8, 10), { reps: 5, relaxSec: 12 });
    expect(r.blocks[0]).toMatchObject({ reps: 5, relaxSec: 12 });
    expect(adjustableDefaults(relaxationPlan()).relaxOnly).toBe(true);
  });
});

describe('engagementFor', () => {
  it('rises during lift, holds at 1, releases during relax', () => {
    expect(engagementFor('lift', 0, 1500)).toBe(0);
    expect(engagementFor('lift', 1500, 1500)).toBe(1);
    expect(engagementFor('hold', 500, 1500)).toBe(1);
    expect(engagementFor('relax', 0, 6000)).toBe(1);
    expect(engagementFor('relax', 1500, 6000)).toBe(0);
    expect(engagementFor('rest', 100, 1000)).toBe(0);
  });
});
