import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DEMO_CYCLE_SEC, DEMO_STEPS, demoCycleAt, ExerciseDemo, naturalBreath, slingMid, type DemoLayout, type DemoMistake } from '../../src/animation/ExerciseDemo';
import type { Position } from '../../src/engine/schedule';

describe('animated exercise demonstration', () => {
  it('loops through lift, hold, let go and rest', () => {
    const kinds = DEMO_STEPS.map((s) => s.kind);
    expect(kinds).toEqual(['lift', 'hold', 'relax', 'rest']);
    expect(demoCycleAt(0.1).kind).toBe('lift');
    expect(demoCycleAt(2).kind).toBe('hold');
    expect(demoCycleAt(5).kind).toBe('relax');
    expect(demoCycleAt(9).kind).toBe('rest');
    expect(demoCycleAt(DEMO_CYCLE_SEC + 0.1).kind).toBe('lift');
  });

  it('lifts fully while holding and returns to rest after letting go', () => {
    expect(demoCycleAt(2.5).lift).toBe(1);
    expect(demoCycleAt(0).lift).toBeLessThan(0.05);
    expect(demoCycleAt(8.5).lift).toBe(0);
    expect(demoCycleAt(0.5).motion).toBe('up');
    expect(demoCycleAt(4.5).motion).toBe('down');
    expect(demoCycleAt(9).motion).toBe('none');
  });

  it('moves the muscle visibly: lifted is well above rest, pushing down is below', () => {
    const rest = slingMid(0)[1];
    expect(rest - slingMid(1)[1]).toBeGreaterThan(30);
    expect(slingMid(-0.45)[1]).toBeGreaterThan(rest);
  });

  it('keeps breathing going the whole time', () => {
    const samples = Array.from({ length: 20 }, (_, i) => naturalBreath(i * 0.5));
    expect(Math.max(...samples)).toBeGreaterThan(0.9);
    expect(Math.min(...samples)).toBeLessThan(-0.9);
  });

  it('renders every pose, layout and mistake without invalid numbers', () => {
    const poses: Position[] = ['lying', 'seated', 'standing'];
    const layouts: DemoLayout[] = ['wide', 'tall'];
    const mistakes: (DemoMistake | null)[] = [null, 'breath', 'tense', 'push'];
    for (const pose of poses)
      for (const layout of layouts)
        for (const mistake of mistakes) {
          const html = renderToStaticMarkup(
            <svg>
              <ExerciseDemo layout={layout} pose={pose} anatomy="female" lift={0.7} breath={0.3} motion="up" t={3.3} mistake={mistake} mistakeStrength={1} />
            </svg>,
          );
          expect(html).not.toMatch(/NaN|undefined|Infinity/);
        }
  });

  it('changes from frame to frame while it plays', () => {
    const frame = (t: number) => {
      const c = demoCycleAt(t);
      return renderToStaticMarkup(
        <svg>
          <ExerciseDemo pose="lying" anatomy="general" lift={c.lift} breath={naturalBreath(t)} motion={c.motion} t={t} />
        </svg>,
      );
    };
    expect(frame(0.4)).not.toBe(frame(0.9));
    expect(frame(2.2)).not.toBe(frame(3.2));
    expect(frame(8.6)).not.toBe(frame(9.4));
  });
});
