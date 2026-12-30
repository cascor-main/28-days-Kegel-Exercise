/**
 * Animated "how to do it" scene: a person doing the exercise next to a magnified,
 * schematic inside view of the pelvic floor. Everything is a pure function of its
 * props, so the same scene drives the live guided session, the looping demo on
 * each day and the rendered lesson video.
 *
 * Stage space: 640 x 360. Simplified, non-sexual teaching illustration.
 */
import { engagementFor, type PhaseKind, type Position } from '../engine/schedule';
import { ART_COLORS as C, Badge, Figure, POSES, ZoneMark, type Anatomy } from './art';

type Pt = [number, number];

export type DemoMotion = 'up' | 'down' | 'none';
export type DemoMistake = 'breath' | 'tense' | 'push';

export interface ExerciseDemoProps {
  pose: Position;
  anatomy: Anatomy;
  /** Pelvic floor lift: 0 at rest, 1 fully lifted, negative = pushing down. */
  lift: number;
  /** Breathing: -1 fully out .. 1 fully in. */
  breath: number;
  /** Direction cue for the moving arrows. */
  motion: DemoMotion;
  /** Seconds, only used for looping motion (arrows, pulses). */
  t: number;
  /** Fade the inside view in and out (0..1). */
  panel?: number;
  /** Fade the person in and out (0..1). */
  figure?: number;
  /** Highlight a breath cue near the face (0..1). */
  breathCue?: number;
  /** Show a common mistake overlay. */
  mistake?: DemoMistake | null;
  mistakeStrength?: number;
  /** Mark the mistake as corrected (green tick) instead of wrong (red cross). */
  corrected?: boolean;
  layout?: DemoLayout;
}

/** "wide" (640 x 360): person left, inside view right. "tall" (400 x 440, phones): person on top, inside view below. */
export type DemoLayout = 'wide' | 'tall';
export const DEMO_VIEWBOX: Record<DemoLayout, string> = { wide: '0 0 640 360', tall: '0 0 400 440' };

/** Where the figure sits on the stage, per layout and pose. */
const FRAMES: Record<DemoLayout, Record<Position, { x: number; y: number; s: number }>> = {
  wide: {
    lying: { x: 0, y: 6, s: 1.08 },
    seated: { x: 20, y: 40, s: 1.12 },
    standing: { x: 30, y: 46, s: 1.1 },
  },
  tall: {
    lying: { x: 30, y: -105, s: 1.1 },
    seated: { x: 73, y: -20, s: 0.82 },
    standing: { x: 92, y: -5, s: 0.72 },
  },
};

/** The magnified inside view, per layout. */
export const DEMO_PANELS: Record<DemoLayout, { cx: number; cy: number; r: number }> = {
  wide: { cx: 470, cy: 172, r: 132 },
  tall: { cx: 200, cy: 314, r: 118 },
};
export const DEMO_PANEL = DEMO_PANELS.wide;

const toStage = (pose: Position, p: Pt, layout: DemoLayout = 'wide'): Pt => {
  const f = FRAMES[layout][pose];
  return [f.x + p[0] * f.s, f.y + p[1] * f.s];
};

export function demoPelvis(pose: Position, layout: DemoLayout = 'wide'): Pt {
  return toStage(pose, POSES[pose].pelvis, layout);
}

/* ---------- inside view geometry (local to the panel, front of body on the left) ---------- */

const SLING_A: Pt = [-66, 60];
const SLING_B: Pt = [52, 64];

function slingControl(lift: number): Pt {
  const l = Math.max(-0.5, Math.min(1, lift));
  return [-4 - Math.max(0, l) * 12, 118 - l * 78];
}

function slingPath(lift: number): string {
  const c = slingControl(lift);
  return `M${SLING_A[0]},${SLING_A[1]} Q${c[0]},${c[1]} ${SLING_B[0]},${SLING_B[1]}`;
}

/** Lowest point of the sling (its middle), used to place the moving arrows. */
export function slingMid(lift: number): Pt {
  const c = slingControl(lift);
  return [(SLING_A[0] + 2 * c[0] + SLING_B[0]) / 4, (SLING_A[1] + 2 * c[1] + SLING_B[1]) / 4];
}

function Chevron({ x, y, dir, color, opacity }: { x: number; y: number; dir: 'up' | 'down'; color: string; opacity: number }) {
  const s = dir === 'up' ? -1 : 1;
  return <path d={`M${x - 13},${y - 6 * s} L${x},${y + 6 * s} L${x + 13},${y - 6 * s}`} transform={`translate(0 ${-12 * s})`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />;
}

/** Three chevrons travelling in the direction of movement. */
function MovingChevrons({ at, dir, t, color, strength }: { at: Pt; dir: 'up' | 'down'; t: number; color: string; strength: number }) {
  if (strength <= 0.01) return null;
  const span = 64;
  const speed = 34;
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const k = (((t * speed) / span + i / 3) % 1 + 1) % 1; // 0..1 along the path
        const y = dir === 'up' ? at[1] + 58 - k * span : at[1] - 58 + k * span;
        const fade = Math.sin(k * Math.PI);
        return <Chevron key={i} x={at[0]} y={y} dir={dir} color={color} opacity={strength * fade} />;
      })}
    </g>
  );
}

function InsideView({ anatomy, lift, motion, t, push }: { anatomy: Anatomy; lift: number; motion: DemoMotion; t: number; push: boolean }) {
  const up = Math.max(0, lift);
  const organLift = -lift * 24;
  const mid = slingMid(lift);
  const rest = slingPath(0);
  const contracting = Math.max(0, Math.min(1, lift));
  return (
    <g>
      {/* body wall and spine, for orientation */}
      <path d="M-104,-130 C-128,-50 -116,20 -82,58" fill="none" stroke={C.outline} strokeWidth={2} strokeDasharray="5 6" />
      <path d="M92,-128 C122,-60 112,4 76,40" fill="none" stroke={C.bone} strokeWidth={20} strokeLinecap="round" />
      <path d="M92,-128 C122,-60 112,4 76,40" fill="none" stroke={C.boneLine} strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
      {[
        [72, 48],
        [64, 58],
        [55, 64],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={7 - i * 1.2} fill={C.bone} stroke={C.boneLine} strokeWidth={1.5} />
      ))}
      <ellipse cx={-80} cy={42} rx={13} ry={26} transform="rotate(-32 -80 42)" fill={C.bone} stroke={C.boneLine} strokeWidth={1.5} />

      {/* organs resting on the pelvic floor */}
      <path d={`M52,-140 C40,-80 30,-30 24,${34 + organLift * 0.8} C20,${62 + organLift * 0.5} 22,100 28,140`} fill="none" stroke={C.organ} strokeWidth={13} strokeLinecap="round" opacity={0.55} />
      {anatomy === 'female' && <ellipse cx={0} cy={-2 + organLift} rx={18} ry={27} transform={`rotate(-28 0 ${-2 + organLift})`} fill={C.organ} stroke={C.organLine} strokeWidth={1.5} />}
      <path
        d={`M-38,${-14 + organLift} C-8,${-14 + organLift} -2,${24 + organLift} -16,${44 + organLift} C-26,${56 + organLift} -54,${56 + organLift} -62,${38 + organLift} C-70,${14 + organLift} -62,${-14 + organLift} -38,${-14 + organLift} Z`}
        fill={C.organ}
        stroke={C.organLine}
        strokeWidth={1.5}
      />
      {anatomy === 'male' && <circle cx={-38} cy={52 + organLift * 0.9} r={8} fill={C.organ} stroke={C.organLine} strokeWidth={1.5} />}
      <path d={`M-40,${54 + organLift} Q-44,${86 + organLift * 0.4} -50,150`} fill="none" stroke={C.organLine} strokeWidth={3} strokeLinecap="round" />

      {/* resting position for comparison */}
      {Math.abs(lift) > 0.06 && <path d={rest} fill="none" stroke={C.outline} strokeWidth={2.5} strokeDasharray="6 7" />}

      {/* the pelvic floor: a sling of muscle that lifts and shortens when it works */}
      <path d={slingPath(lift)} fill="none" stroke={push ? C.warn : C.muscle} strokeWidth={20 + contracting * 6} strokeLinecap="round" />
      <path d={slingPath(lift)} fill="none" stroke={C.teal} strokeWidth={20 + contracting * 6} strokeLinecap="round" opacity={push ? 0 : contracting * 0.85} />
      <path d={slingPath(lift)} fill="none" stroke={C.muscleFiber} strokeWidth={2} strokeDasharray="4 9" strokeDashoffset={-up * 26} strokeLinecap="round" opacity={0.8} />

      {/* direction of movement */}
      {motion === 'up' && <MovingChevrons at={[mid[0], mid[1] + 18]} dir="up" t={t} color={C.teal} strength={1} />}
      {motion === 'down' && <MovingChevrons at={[mid[0], mid[1] + 74]} dir="down" t={t} color={push ? C.warn : C.blue} strength={1} />}
    </g>
  );
}

/** Small breath strokes in front of the face: moving out on an out-breath, in on an in-breath. */
function BreathCue({ pose, breath, strength, t, layout }: { pose: Position; breath: number; strength: number; t: number; layout: DemoLayout }) {
  if (strength <= 0.01) return null;
  const sk = POSES[pose];
  const head = toStage(pose, sk.head, layout);
  const f = sk.front;
  const out = breath < 0 || (breath === 0 && Math.sin(t) < 0);
  // Direction the face points: up when lying, forward otherwise.
  const dir: Pt = pose === 'lying' ? [0, -1] : [f[0], f[1]];
  const base: Pt = [head[0] + dir[0] * 30 + (pose === 'lying' ? 4 : 0), head[1] + dir[1] * 30 + (pose === 'lying' ? 0 : 6)];
  return (
    <g opacity={strength}>
      {[0, 1, 2].map((i) => {
        const k = (((t * 0.9 + i / 3) % 1) + 1) % 1;
        const d = out ? 6 + k * 26 : 32 - k * 26;
        const x = base[0] + dir[0] * d;
        const y = base[1] + dir[1] * d;
        const nx = -dir[1];
        const ny = dir[0];
        return (
          <path
            key={i}
            d={`M${x - nx * 9},${y - ny * 9} Q${x + dir[0] * 5},${y + dir[1] * 5} ${x + nx * 9},${y + ny * 9}`}
            fill="none"
            stroke={C.blue}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={Math.sin(k * Math.PI)}
          />
        );
      })}
    </g>
  );
}

/** Arrow along the body axis at the pelvis: towards the head for "lift up and in". */
function BodyArrow({ pose, dir, t, color, strength, layout }: { pose: Position; dir: 'up' | 'down'; t: number; color: string; strength: number; layout: DemoLayout }) {
  if (strength <= 0.01) return null;
  const sk = POSES[pose];
  const p = demoPelvis(pose, layout);
  const axis: Pt = [sk.shoulder[0] - sk.hip[0], sk.shoulder[1] - sk.hip[1]];
  const len = Math.hypot(axis[0], axis[1]);
  const u: Pt = [axis[0] / len, axis[1] / len];
  const s = dir === 'up' ? 1 : -1;
  const bob = Math.sin(t * Math.PI * 2 * 0.8) * 4 * s;
  const angle = (Math.atan2(u[1] * s, u[0] * s) * 180) / Math.PI;
  const front = sk.front;
  const at: Pt = [p[0] + front[0] * 34 + u[0] * (14 + bob), p[1] + front[1] * 34 + u[1] * (14 + bob)];
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle})`} opacity={strength}>
      <path d="M-14,0 L14,0" stroke={color} strokeWidth={5} strokeLinecap="round" />
      <path d="M4,-10 L15,0 L4,10" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export function ExerciseDemo({ pose, anatomy, lift, breath, motion, t, panel = 1, figure = 1, breathCue = 1, mistake = null, mistakeStrength = 0, corrected = false, layout = 'wide' }: ExerciseDemoProps) {
  const frame = FRAMES[layout][pose];
  const pelvis = demoPelvis(pose, layout);
  const { cx, cy, r } = DEMO_PANELS[layout];
  const k = r / DEMO_PANELS.wide.r;
  const working = Math.max(0, Math.min(1, lift));
  const pulse = (((t * 1.1) % 1) + 1) % 1;
  const push = mistake === 'push' && mistakeStrength > 0.5 && !corrected;
  const tense = mistake === 'tense' ? mistakeStrength * (corrected ? 0 : 1) : 0;
  const holdingBreath = mistake === 'breath' && !corrected ? mistakeStrength : 0;
  const clipId = `demo-panel-clip-${layout}`;
  // Tangent points from the pelvis to the panel circle, for the zoom wedge.
  const dx = cx - pelvis[0];
  const dy = cy - pelvis[1];
  const dist = Math.hypot(dx, dy);
  const base = Math.atan2(dy, dx);
  const spread = Math.asin(Math.min(0.99, r / dist));
  const tangent = (sign: number): Pt => {
    const a = base + Math.PI + sign * (Math.PI / 2 - spread);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const t1 = tangent(-1);
  const t2 = tangent(1);

  return (
    <g>
      {/* person */}
      <g opacity={figure}>
        <g transform={`translate(${frame.x} ${frame.y}) scale(${frame.s})`}>
          <Figure pose={pose} breath={holdingBreath > 0 ? 0.6 : breath} pelvisGlow={push ? 0 : working} bellyTight={tense} />
          <ZoneMark pose={pose} zone="glutes" tone="warn" strength={tense} />
          <ZoneMark pose={pose} zone="thighs" tone="warn" strength={tense} />
          <ZoneMark pose={pose} zone="belly" tone="warn" strength={tense} />
        </g>
        {working > 0.05 && !push && (
          <g>
            <circle cx={pelvis[0]} cy={pelvis[1]} r={10 + pulse * 30} fill="none" stroke={C.teal} strokeWidth={3} opacity={(1 - pulse) * working} />
            <circle cx={pelvis[0]} cy={pelvis[1]} r={10 + ((pulse + 0.5) % 1) * 30} fill="none" stroke={C.teal} strokeWidth={3} opacity={(1 - ((pulse + 0.5) % 1)) * working} />
          </g>
        )}
        <BodyArrow layout={layout} pose={pose} dir="up" t={t} color={C.teal} strength={motion === 'up' && !push ? 1 : 0} />
        <BodyArrow layout={layout} pose={pose} dir="down" t={t} color={push ? C.warn : C.blue} strength={motion === 'down' ? 0.6 : 0} />
        <BreathCue layout={layout} pose={pose} breath={breath} strength={holdingBreath > 0 ? 0 : breathCue} t={t} />
      </g>

      {/* zoom wedge from the body to the inside view */}
      {panel > 0.01 && (
        <g opacity={panel * figure}>
          <path d={`M${pelvis[0]},${pelvis[1]} L${t1[0]},${t1[1]} M${pelvis[0]},${pelvis[1]} L${t2[0]},${t2[1]}`} stroke={C.outline} strokeWidth={1.5} strokeDasharray="4 6" />
          <circle cx={pelvis[0]} cy={pelvis[1]} r={5} fill={C.teal} />
        </g>
      )}

      {/* inside view */}
      {panel > 0.01 && (
        <g opacity={panel}>
          <defs>
            <clipPath id={clipId}>
              <circle cx={cx} cy={cy} r={r} />
            </clipPath>
          </defs>
          <circle cx={cx} cy={cy} r={r} fill={C.paper} />
          <g clipPath={`url(#${clipId})`}>
            <g transform={`translate(${cx + 6 * k} ${cy - 40 * k}) scale(${k})`}>
              <InsideView anatomy={anatomy} lift={lift} motion={motion} t={t} push={push} />
            </g>
          </g>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.outline} strokeWidth={2.5} />
        </g>
      )}

      {/* mistake badges */}
      {mistake && mistakeStrength > 0.05 && (
        <g>
          {mistake === 'breath' && (() => {
            const head = toStage(pose, POSES[pose].head, layout);
            return <Badge x={head[0] + 34} y={head[1] - 34} kind={corrected ? 'right' : 'wrong'} opacity={mistakeStrength} />;
          })()}
          {mistake === 'tense' && <Badge x={pelvis[0] - 10} y={pelvis[1] - 70} kind={corrected ? 'right' : 'wrong'} opacity={mistakeStrength} />}
          {mistake === 'push' && <Badge x={cx + r * 0.62} y={cy - r * 0.62} kind={corrected ? 'right' : 'wrong'} opacity={mistakeStrength} />}
        </g>
      )}
    </g>
  );
}

/* ---------- one repetition, as a loop ---------- */

export interface DemoCycle {
  kind: Extract<PhaseKind, 'lift' | 'hold' | 'relax' | 'rest'>;
  lift: number;
  motion: DemoMotion;
  /** Seconds left in the current step. */
  remaining: number;
  /** Seconds into the whole cycle. */
  at: number;
}

export const DEMO_STEPS: { kind: DemoCycle['kind']; sec: number }[] = [
  { kind: 'lift', sec: 1.5 },
  { kind: 'hold', sec: 2.5 },
  { kind: 'relax', sec: 4 },
  { kind: 'rest', sec: 2 },
];
export const DEMO_CYCLE_SEC = DEMO_STEPS.reduce((s, p) => s + p.sec, 0);

/** State of a looping single repetition at time `t` (seconds), using the same curves as the real session. */
export function demoCycleAt(t: number): DemoCycle {
  const at = ((t % DEMO_CYCLE_SEC) + DEMO_CYCLE_SEC) % DEMO_CYCLE_SEC;
  let start = 0;
  for (const step of DEMO_STEPS) {
    if (at < start + step.sec) {
      const elapsed = at - start;
      const lift = engagementFor(step.kind, elapsed * 1000, step.sec * 1000);
      const motion: DemoMotion = step.kind === 'lift' ? 'up' : step.kind === 'relax' && elapsed < 1.6 ? 'down' : 'none';
      return { kind: step.kind, lift, motion, remaining: step.sec - elapsed, at };
    }
    start += step.sec;
  }
  return { kind: 'rest', lift: 0, motion: 'none', remaining: 0, at };
}

/** Natural breathing that never stops: about 12 breaths a minute. */
export const naturalBreath = (t: number) => Math.sin((2 * Math.PI * t) / 5);
