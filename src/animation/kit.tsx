import type { ReactNode } from 'react';
import { buildPhases, engagementFor, stateAt, type PhaseKind, type Position } from '../engine/schedule';
import { ART_COLORS as C } from './art';
import type { L, Lang } from '../i18n/types';

export const STAGE_W = 640;
export const STAGE_H = 360;

/** 0..1 visibility of a time window with soft fade in/out. */
export function win(t: number, a: number, b: number, fade = 0.5): number {
  if (t < a - fade || t > b + fade) return 0;
  if (t < a) return (t - (a - fade)) / fade;
  if (t > b) return 1 - (t - b) / fade;
  return 1;
}

/** Hard window (no fade) — for discrete states like phase labels. */
export const inWin = (t: number, a: number, b: number) => t >= a && t < b;

export const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

/** Gentle breathing wave: -1 fully out .. 1 fully in. Starts at mid-exhale-to-inhale. */
export function breathWave(t: number, period = 8): number {
  return -Math.cos((2 * Math.PI * t) / period);
}

export interface CycleState {
  e: number;
  phase: PhaseKind | 'idle';
  rep: number;
  reps: number;
  remaining: number;
  /** 0..1 progress through the current phase. */
  progress: number;
}

/** Contraction cycles driven by the same engine used in the real exercise player. */
export function cycles(t: number, t0: number, reps: number, contractSec: number, relaxSec: number, position: Position = 'lying'): CycleState {
  const phases = buildPhases({ readySec: 0, restSec: 10, blocks: [{ kind: 'slow', position, contractSec, relaxSec, reps }] });
  const total = phases[phases.length - 1]!.start;
  const ms = (t - t0) * 1000;
  if (ms < 0 || ms >= total) return { e: 0, phase: 'idle', rep: 0, reps, remaining: 0, progress: 0 };
  const s = stateAt(phases, ms);
  return {
    e: engagementFor(s.phase.kind, s.phaseElapsed, s.phase.duration),
    phase: s.phase.kind,
    rep: s.phase.rep,
    reps,
    remaining: s.phaseRemaining / 1000,
    progress: s.phase.duration > 0 ? s.phaseElapsed / s.phase.duration : 1,
  };
}

/* ---------- Text-layer primitives (rendered in a separate SVG layer so videos stay language-neutral) ---------- */

export function Txt({
  x,
  y,
  children,
  size = 15,
  weight = 600,
  anchor = 'start',
  color = C.ink,
  opacity = 1,
  display = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  weight?: number;
  anchor?: 'start' | 'middle' | 'end';
  color?: string;
  opacity?: number;
  display?: boolean;
}) {
  if (opacity <= 0) return null;
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      textAnchor={anchor}
      fill={color}
      opacity={opacity}
      fontFamily={display ? "'Manrope Variable', sans-serif" : "'Inter Variable', sans-serif"}
      style={{ paintOrder: 'stroke', stroke: 'var(--a-paper)', strokeWidth: 4, strokeLinejoin: 'round' }}
    >
      {children}
    </text>
  );
}

/** Label with a leader line to a point in the art. */
export function Callout({ from, to, text, anchor, opacity, size = 14 }: { from: [number, number]; to: [number, number]; text: string; anchor: 'start' | 'end' | 'middle'; opacity: number; size?: number }) {
  if (opacity <= 0) return null;
  const pad = anchor === 'end' ? -6 : anchor === 'start' ? 6 : 0;
  return (
    <g opacity={opacity}>
      <line x1={to[0]} y1={to[1]} x2={from[0]} y2={from[1]} stroke={C.ink} strokeWidth={1.3} opacity={0.7} />
      <circle cx={to[0]} cy={to[1]} r={3} fill={C.ink} />
      <Txt x={from[0] + pad} y={from[1] + 5} anchor={anchor} size={size}>
        {text}
      </Txt>
    </g>
  );
}

export function TitleCard({ t, a, b, title, subtitle, index }: { t: number; a: number; b: number; title: string; subtitle: string; index: string }) {
  const o = win(t, a, b, 0.4);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <Txt x={64} y={142} size={14} weight={700} color={C.teal}>
        {index}
      </Txt>
      <Txt x={64} y={182} size={32} weight={800} display>
        {title}
      </Txt>
      <Txt x={64} y={212} size={15} weight={500} color={C.muted}>
        {subtitle}
      </Txt>
    </g>
  );
}

/** Decorative art for title cards: the brand's single continuous line. */
export function TitleArt({ t, a, b }: { t: number; a: number; b: number }) {
  const o = win(t, a, b, 0.4);
  if (o <= 0) return null;
  const draw = smooth((t - a) / 1.6);
  const len = 900;
  return (
    <g opacity={o}>
      <rect x={64} y={110} width={4} height={0} fill="none" />
      <path
        d="M470,48 C470,128 560,128 560,72 C560,40 520,40 520,72 C520,106 586,112 600,84"
        fill="none"
        stroke={C.teal}
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - draw)}
      />
    </g>
  );
}

export function PhaseTag({ x, y, label, kind, opacity = 1 }: { x: number; y: number; label: string; kind: PhaseKind | 'idle'; opacity?: number }) {
  if (kind === 'idle' || opacity <= 0) return null;
  const color = kind === 'lift' || kind === 'hold' ? C.teal : kind === 'relax' ? C.blue : kind === 'complete' ? 'var(--a-green)' : C.muted;
  return (
    <g opacity={opacity}>
      <rect x={x} y={y - 18} width={10} height={26} rx={3} fill={color} />
      <Txt x={x + 18} y={y + 2} size={18} weight={800} color={color} display>
        {label}
      </Txt>
    </g>
  );
}

export const pickL = (l: L, lang: Lang) => l[lang];
