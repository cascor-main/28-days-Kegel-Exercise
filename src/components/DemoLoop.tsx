import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { DEMO_VIEWBOX, demoCycleAt, ExerciseDemo, naturalBreath, type DemoLayout } from '../animation/ExerciseDemo';
import { PHASE_HINT, PHASE_LABEL } from '../data/phases';
import type { Position } from '../engine/schedule';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { useReducedMotion } from '../lib/useReducedMotion';
import { useSettings } from '../store/settings';
import { cx, IconButton } from './ui';

/** A frame in the middle of the hold, shown while paused before the first play. */
const STILL_T = 2.6;

/**
 * Looping animated demonstration of one repetition (lift, hold, let go, rest),
 * using the same timing curves as the guided session. Pauses off screen and when
 * the page is hidden; starts paused when reduced motion is on.
 */
export function DemoLoop({ position, className }: { position: Position; className?: string }) {
  const t = useT();
  const anatomy = useSettings((s) => s.anatomy);
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(!reduced);
  const [time, setTime] = useState(STILL_T);
  const [visible, setVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const timeRef = useRef(STILL_T);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (document.visibilityState === 'visible') {
        timeRef.current += dt;
        setTime(timeRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, visible]);

  const c = demoCycleAt(time);
  const seconds = Math.max(1, Math.ceil(c.remaining - 0.001));
  const color = c.kind === 'lift' || c.kind === 'hold' ? 'text-primary' : c.kind === 'relax' ? 'text-blue' : 'text-muted';

  return (
    <figure ref={ref} className={cx('rounded-[var(--radius-control)] border border-line', className)}>
      <div role="img" aria-label={t(UI.demo.alt)} className="k-stage overflow-hidden rounded-t-[var(--radius-control)] bg-[var(--a-paper)]">
        {(['tall', 'wide'] as DemoLayout[]).map((layout) => (
          <svg key={layout} viewBox={DEMO_VIEWBOX[layout]} className={cx('w-full', layout === 'tall' ? 'mx-auto max-w-[360px] sm:hidden' : 'hidden sm:block')} aria-hidden="true">
            <ExerciseDemo layout={layout} pose={position} anatomy={anatomy} lift={c.lift} breath={naturalBreath(time)} motion={c.motion} t={time} />
          </svg>
        ))}
      </div>
      <figcaption className="flex items-center gap-3 px-3 py-2.5">
        <div className="min-w-0 flex-1" aria-live="off">
          <p className={cx('font-display text-sm font-extrabold tracking-wide', color)}>
            {t(PHASE_LABEL[c.kind])} <span className="tabular font-semibold text-muted">· {seconds}s</span>
          </p>
          <p className="text-sm text-ink">{t(PHASE_HINT[c.kind])}</p>
        </div>
        <IconButton label={t(playing ? UI.demo.pause : UI.demo.play)} onClick={() => setPlaying((p) => !p)}>
          {playing ? <Pause size={20} /> : <Play size={20} />}
        </IconButton>
      </figcaption>
      <p className="px-3 pb-2.5 text-xs text-muted">{t(UI.demo.note)}</p>
    </figure>
  );
}
