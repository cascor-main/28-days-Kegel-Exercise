import { useEffect, useState } from 'react';
import { Figure, PelvicBowl, type Anatomy } from '../animation/art';
import type { Position } from '../engine/schedule';
import { useReducedMotion } from '../lib/useReducedMotion';

/** Static figure in the day's starting position, with the pelvic floor marked. */
export function PositionIllustration({ position, className }: { position: Position; className?: string }) {
  return (
    <svg viewBox="0 0 300 260" className={className} aria-hidden="true">
      <Figure pose={position} pelvisGlow={0.9} />
    </svg>
  );
}

/** Seated figure breathing slowly while the pelvic floor gently lifts and releases. Static with reduced motion. */
export function WelcomeFigure({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const [p, setP] = useState(0.5);
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      setP((1 - Math.cos((2 * Math.PI * (now - t0)) / 1000 / 8)) / 2);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
  return (
    <svg viewBox="0 20 300 250" className={className} aria-hidden="true">
      <Figure pose="seated" breath={p * 2 - 1} pelvisGlow={0.35 + 0.65 * p} />
    </svg>
  );
}

/** Slow, gentle hammock lift. Static with reduced motion. */
export function BreathingHammock({ anatomy, className }: { anatomy: Anatomy; className?: string }) {
  const reduced = useReducedMotion();
  const [e, setE] = useState(0.35);
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = (now - t0) / 1000;
      setE((1 - Math.cos((2 * Math.PI * t) / 7)) / 2);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
  return (
    <svg viewBox="20 30 260 190" className={className} aria-hidden="true">
      <PelvicBowl anatomy={anatomy} engagement={e} glow={e} />
    </svg>
  );
}
