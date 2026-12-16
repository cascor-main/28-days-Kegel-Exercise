/**
 * Original educational artwork for Kegel 28.
 *
 * All drawings are simplified, schematic and non-sexual. They are deterministic:
 * every visual is a pure function of its props (engagement, breath, pose...),
 * which lets the same components drive live playback and offline video rendering.
 *
 * Colours come from CSS custom properties so the art follows the theme.
 * The lesson stage pins a light "paper" palette (see .k-stage in stage.css).
 */
import type { ReactNode } from 'react';
import type { Position } from '../engine/schedule';

export type Anatomy = 'male' | 'female' | 'general';

const C = {
  muscle: 'var(--a-muscle)',
  muscleFiber: 'var(--a-muscle-fiber)',
  bone: 'var(--a-bone)',
  boneLine: 'var(--a-bone-line)',
  organ: 'var(--a-organ)',
  organLine: 'var(--a-organ-line)',
  outline: 'var(--a-outline)',
  skin: 'var(--a-skin)',
  hair: 'var(--a-hair)',
  top: 'var(--a-top)',
  bottom: 'var(--a-bottom)',
  shoe: 'var(--a-shoe)',
  furniture: 'var(--a-furniture)',
  teal: 'var(--a-teal)',
  blue: 'var(--a-blue)',
  warn: 'var(--a-warn)',
  ink: 'var(--a-ink)',
  muted: 'var(--a-muted)',
  paper: 'var(--a-paper)',
};
export const ART_COLORS = C;

type Pt = [number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Point on a quadratic Bézier. */
export function quadAt(p0: Pt, c: Pt, p1: Pt, t: number): Pt {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
}

/** Smooth closed path through points (Catmull-Rom converted to cubic Béziers). */
export function smoothClosed(pts: Pt[]): string {
  const n = pts.length;
  let d = `M${pts[0]![0].toFixed(1)},${pts[0]![1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]!;
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % n]!;
    const p3 = pts[(i + 2) % n]!;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}

/* =====================================================================
 * Sagittal (side) view of the pelvis — front of the body on the LEFT.
 * Internal coordinate space: 300 x 260.
 * ===================================================================== */

export interface SlingGeometry {
  a: Pt;
  c: Pt;
  b: Pt;
}

/** The pelvic floor sling. `e` 0..1 lifts it inward and upward; negative values show a slight lowering (breathing in / bearing down). */
export function slingGeometry(e: number): SlingGeometry {
  const lift = Math.max(-1, Math.min(1, e));
  return {
    a: [84, 196],
    c: [lerp(138, 133, Math.max(0, lift)), 236 - lift * 12],
    b: [lerp(198, 194, Math.max(0, lift)), 204 - Math.max(0, lift) * 3],
  };
}

export const SAGITTAL_LABELS = (anatomy: Anatomy, e: number) => {
  const s = slingGeometry(e);
  const mid = quadAt(s.a, s.c, s.b, 0.55);
  const organLift = -Math.max(0, e) * 5;
  const labels: { id: string; at: Pt; text: Pt; anchor: 'start' | 'end' }[] = [
    { id: 'pubic', at: [66, 172], text: [-6, 150], anchor: 'end' },
    { id: 'tailbone', at: [200, 196], text: [300, 236], anchor: 'start' },
    { id: 'sacrum', at: [240, 100], text: [300, 92], anchor: 'start' },
    { id: 'bladder', at: [104, 140 + organLift], text: [-6, 112], anchor: 'end' },
    { id: 'bowel', at: [205, 135 + organLift], text: [300, 150], anchor: 'start' },
    { id: 'floor', at: mid, text: [150, 282], anchor: 'start' },
  ];
  if (anatomy === 'female') labels.push({ id: 'uterus', at: [146, 104 + organLift], text: [130, 40], anchor: 'start' });
  if (anatomy === 'male') labels.push({ id: 'prostate', at: [110, 182 + organLift], text: [-6, 214], anchor: 'end' });
  return labels;
};

export function PelvisSagittal({
  anatomy,
  engagement,
  glow = 0,
  showSilhouette = true,
}: {
  anatomy: Anatomy;
  engagement: number;
  /** 0..1 teal highlight on the muscles. */
  glow?: number;
  showSilhouette?: boolean;
}) {
  const s = slingGeometry(engagement);
  const sling = `M${s.a[0]},${s.a[1]} Q${s.c[0].toFixed(1)},${s.c[1].toFixed(1)} ${s.b[0].toFixed(1)},${s.b[1].toFixed(1)}`;
  const organDy = -Math.max(0, engagement) * 5 + Math.max(0, -engagement) * 4;
  const urethraCross = quadAt(s.a, s.c, s.b, 0.2);
  const vagCross = quadAt(s.a, s.c, s.b, 0.4);
  const anusCross = quadAt(s.a, s.c, s.b, 0.75);
  return (
    <g>
      {showSilhouette && (
        <path
          d="M46,6 C30,60 28,110 40,150 C50,182 70,214 112,252 M266,6 C252,48 250,92 270,130 C292,170 282,214 222,252"
          fill="none"
          stroke={C.outline}
          strokeWidth={2}
          strokeDasharray="5 6"
          strokeLinecap="round"
        />
      )}
      {/* Ilium (behind), faint */}
      <path d={smoothClosed([[110, 40], [190, 18], [252, 54], [236, 120], [170, 138], [118, 104]])} fill={C.bone} opacity={0.45} />
      {/* L5 vertebra */}
      <rect x={222} y={0} width={34} height={22} rx={6} fill={C.bone} stroke={C.boneLine} strokeWidth={1.5} />
      {/* Sacrum + coccyx */}
      <path d="M240,28 Q266,110 222,172" fill="none" stroke={C.boneLine} strokeWidth={29} strokeLinecap="round" />
      <path d="M240,28 Q266,110 222,172" fill="none" stroke={C.bone} strokeWidth={25} strokeLinecap="round" />
      {[
        [212, 184, 7.5],
        [204, 194, 6],
        [197.5, 201, 4.8],
      ].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill={C.bone} stroke={C.boneLine} strokeWidth={1.5} />
      ))}
      {/* Pubic bone */}
      <rect x={58} y={154} width={22} height={46} rx={11} transform="rotate(-32 69 177)" fill={C.bone} stroke={C.boneLine} strokeWidth={1.5} />

      <g transform={`translate(0 ${organDy.toFixed(2)})`}>
        {/* Bowel (rectum) */}
        <path d="M206,52 Q222,140 182,192 L172,214" fill="none" stroke={C.organLine} strokeWidth={21} strokeLinecap="round" />
        <path d="M206,52 Q222,140 182,192 L172,214" fill="none" stroke={C.organ} strokeWidth={17} strokeLinecap="round" />
        {anatomy === 'female' && (
          <>
            <path
              d={smoothClosed([[128, 84], [152, 72], [172, 86], [170, 116], [160, 140], [148, 142], [136, 120]])}
              fill={C.organ}
              stroke={C.organLine}
              strokeWidth={1.8}
            />
            <path d={`M152,140 Q140,176 ${vagCross[0].toFixed(1)},${(vagCross[1] - organDy).toFixed(1)}`} fill="none" stroke={C.organLine} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
          </>
        )}
        {/* Bladder */}
        <path
          d="M88,138 C86,112 130,106 140,128 C148,146 134,166 112,170 C96,169 89,154 88,138Z"
          fill={C.organ}
          stroke={C.organLine}
          strokeWidth={1.8}
        />
        {anatomy === 'male' && <ellipse cx={110} cy={182} rx={13} ry={10.5} fill={C.organ} stroke={C.organLine} strokeWidth={1.8} />}
      </g>

      {/* Passages through the floor */}
      <path
        d={`M108,${(170 + organDy).toFixed(1)} L${urethraCross[0].toFixed(1)},${urethraCross[1].toFixed(1)} L102,252`}
        fill="none"
        stroke={C.organLine}
        strokeWidth={3}
        strokeLinecap="round"
      />
      {anatomy === 'female' && (
        <path d={`M${vagCross[0].toFixed(1)},${vagCross[1].toFixed(1)} L124,252`} fill="none" stroke={C.organLine} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
      )}
      <path
        d={`M172,${(214 + organDy).toFixed(1)} L${anusCross[0].toFixed(1)},${anusCross[1].toFixed(1)} L164,252`}
        fill="none"
        stroke={C.organLine}
        strokeWidth={4}
        strokeLinecap="round"
      />

      {/* Pelvic floor muscles */}
      <path d={sling} fill="none" stroke={C.muscle} strokeWidth={12} strokeLinecap="round" />
      <path d={sling} fill="none" stroke={C.muscleFiber} strokeWidth={8} strokeLinecap="round" strokeDasharray="1.5 4.5" />
      {glow > 0 && <path d={sling} fill="none" stroke={C.teal} strokeWidth={16} strokeLinecap="round" opacity={0.7 * glow} />}
    </g>
  );
}

/* =====================================================================
 * Frontal "hammock in a bowl" diagram. Internal space 300 x 220.
 * ===================================================================== */

export function PelvicBowl({ engagement, organs = 1, glow = 0, anatomy }: { engagement: number; organs?: number; glow?: number; anatomy: Anatomy }) {
  const lift = engagement * 10;
  const hammock = `M86,166 Q150,${(214 - lift).toFixed(1)} 214,166`;
  return (
    <g>
      <path d="M96,164 C52,150 22,108 34,52 C70,40 104,66 120,98" fill={C.bone} stroke={C.boneLine} strokeWidth={2} />
      <path d="M204,164 C248,150 278,108 266,52 C230,40 196,66 180,98" fill={C.bone} stroke={C.boneLine} strokeWidth={2} />
      <path d="M120,98 Q150,84 180,98 L176,120 Q150,110 124,120Z" fill={C.bone} stroke={C.boneLine} strokeWidth={2} />
      <path d="M96,164 Q150,186 204,164" fill="none" stroke={C.boneLine} strokeWidth={2} strokeDasharray="3 4" />
      <g opacity={organs} transform={`translate(0 ${(-lift * 0.6).toFixed(1)})`}>
        <ellipse cx={176} cy={150} rx={22} ry={18} fill={C.organ} stroke={C.organLine} strokeWidth={1.8} />
        {anatomy === 'female' && <ellipse cx={150} cy={128} rx={17} ry={22} fill={C.organ} stroke={C.organLine} strokeWidth={1.8} />}
        <ellipse cx={130} cy={160} rx={24} ry={17} fill={C.organ} stroke={C.organLine} strokeWidth={1.8} />
        {anatomy === 'male' && <ellipse cx={130} cy={181} rx={10} ry={6} fill={C.organ} stroke={C.organLine} strokeWidth={1.6} />}
      </g>
      <path d={hammock} fill="none" stroke={C.muscle} strokeWidth={12} strokeLinecap="round" />
      <path d={hammock} fill="none" stroke={C.muscleFiber} strokeWidth={8} strokeLinecap="round" strokeDasharray="1.5 4.5" />
      {glow > 0 && <path d={hammock} fill="none" stroke={C.teal} strokeWidth={16} strokeLinecap="round" opacity={0.7 * glow} />}
    </g>
  );
}

/* =====================================================================
 * Clothed adult figure (side view). Internal space 300 x 260.
 * Gender-neutral, simplified, fully clothed.
 * ===================================================================== */

interface Skeleton {
  head: Pt;
  shoulder: Pt;
  hip: Pt;
  elbow: Pt;
  hand: Pt;
  knee: Pt;
  ankle: Pt;
  toe: Pt;
  /** Unit vector pointing to the front of the body. */
  front: Pt;
  /** Where the pelvic floor sits, for glows and zones. */
  pelvis: Pt;
}

export const POSES: Record<Position, Skeleton> = {
  standing: {
    head: [150, 34],
    shoulder: [150, 72],
    hip: [150, 148],
    elbow: [152, 110],
    hand: [158, 144],
    knee: [154, 198],
    ankle: [150, 244],
    toe: [172, 248],
    front: [1, 0],
    pelvis: [148, 162],
  },
  seated: {
    head: [130, 46],
    shoulder: [130, 84],
    hip: [130, 160],
    elbow: [142, 120],
    hand: [176, 148],
    knee: [192, 160],
    ankle: [194, 226],
    toe: [214, 230],
    front: [1, 0],
    pelvis: [134, 172],
  },
  lying: {
    head: [48, 180],
    shoulder: [86, 196],
    hip: [166, 198],
    elbow: [118, 210],
    hand: [150, 212],
    knee: [212, 150],
    ankle: [246, 208],
    toe: [268, 212],
    front: [0, -1],
    pelvis: [178, 204],
  },
};

function torso(sk: Skeleton, breath: number, bellyTight: number): string {
  const [sx, sy] = sk.shoulder;
  const [hx, hy] = sk.hip;
  const f = sk.front;
  const back: Pt = [-f[0], -f[1]];
  const at = (t: number, side: Pt, w: number): Pt => {
    const p = lerpPt([sx, sy], [hx, hy], t);
    return [p[0] + side[0] * w, p[1] + side[1] * w];
  };
  const belly = 15 + breath * 3.5 - bellyTight * 4;
  return smoothClosed([
    at(-0.04, back, 14),
    at(-0.06, f, 15),
    at(0.3, f, 21 + breath * 1.5),
    at(0.66, f, belly + 3),
    at(1.02, f, 18),
    at(1.1, back, 8),
    at(0.98, back, 23),
    at(0.62, back, 17),
    at(0.28, back, 19),
  ]);
}

export type Zone = 'glutes' | 'thighs' | 'belly' | 'breath' | 'jaw' | 'shoulders';

export function zoneCenter(pose: Position, zone: Zone): Pt {
  const sk = POSES[pose];
  const f = sk.front;
  const lp = (a: Pt, b: Pt, t: number) => lerpPt(a, b, t);
  switch (zone) {
    case 'glutes':
      return [sk.hip[0] - f[0] * 20, sk.hip[1] - f[1] * 20 + (pose === 'lying' ? 4 : -2)];
    case 'thighs':
      return lp(sk.hip, sk.knee, 0.5);
    case 'belly': {
      const p = lp(sk.shoulder, sk.hip, 0.66);
      return [p[0] + f[0] * 14, p[1] + f[1] * 14];
    }
    case 'breath': {
      const p = lp(sk.shoulder, sk.hip, 0.3);
      return [p[0] + f[0] * 10, p[1] + f[1] * 10];
    }
    case 'jaw':
      return [sk.head[0] + f[0] * 10 + (pose === 'lying' ? 6 : 0), sk.head[1] + 12 * (pose === 'lying' ? 0.2 : 1)];
    case 'shoulders':
      return sk.shoulder;
  }
}

export function Figure({
  pose,
  breath = 0,
  pelvisGlow = 0,
  bellyTight = 0,
  furniture = true,
}: {
  pose: Position;
  /** -1 (exhaled) .. 1 (inhaled). */
  breath?: number;
  pelvisGlow?: number;
  bellyTight?: number;
  furniture?: boolean;
}) {
  const sk = POSES[pose];
  const limb = (pts: Pt[], color: string, w: number) => (
    <path d={'M' + pts.map((p) => `${p[0]},${p[1]}`).join(' L')} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  );
  const shoulderLift = -breath * 0.8;
  return (
    <g>
      {furniture && pose === 'lying' && <rect x={18} y={216} width={272} height={8} rx={4} fill={C.furniture} />}
      {furniture && pose === 'seated' && (
        <g fill="none" stroke={C.furniture} strokeLinecap="round" strokeWidth={6}>
          <path d="M104,178 L190,178" />
          <path d="M110,178 L110,246 M184,178 L184,246" />
          <path d="M100,178 L96,104" />
        </g>
      )}
      {furniture && pose === 'standing' && <rect x={60} y={250} width={180} height={4} rx={2} fill={C.furniture} />}

      {/* far leg (slightly offset, darker) for depth */}
      {limb([sk.hip, [sk.knee[0] - 4, sk.knee[1] + 2], [sk.ankle[0] - 6, sk.ankle[1]]], C.bottom, 20)}
      {/* near leg */}
      {limb([sk.hip, sk.knee], C.bottom, 30)}
      {limb([sk.knee, sk.ankle], C.bottom, 22)}
      {limb([sk.ankle, sk.toe], C.shoe, 11)}

      <path d={torso(sk, breath, bellyTight)} fill={C.top} />

      {/* neck + head */}
      {limb([sk.shoulder, lerpPt(sk.shoulder, sk.head, 0.45)], C.skin, 13)}
      <circle cx={sk.head[0]} cy={sk.head[1] + shoulderLift} r={19} fill={C.skin} />
      <path
        d={
          pose === 'lying'
            ? `M${sk.head[0] - 17},${sk.head[1] + 8} A19,19 0 0 1 ${sk.head[0] + 6},${sk.head[1] - 18} L${sk.head[0] - 4},${sk.head[1] - 4} Z`
            : `M${sk.head[0] - 19},${sk.head[1] + 4} A19,19 0 0 1 ${sk.head[0] + 14},${sk.head[1] - 13} L${sk.head[0] - 2},${sk.head[1] - 6} Z`
        }
        fill={C.hair}
      />

      {/* arm */}
      {limb([[sk.shoulder[0], sk.shoulder[1] + shoulderLift], sk.elbow], C.top, 15)}
      {limb([sk.elbow, sk.hand], C.skin, 10)}
      <circle cx={sk.hand[0]} cy={sk.hand[1]} r={6} fill={C.skin} />

      {pelvisGlow > 0 && (
        <g opacity={pelvisGlow}>
          <ellipse cx={sk.pelvis[0]} cy={sk.pelvis[1]} rx={16} ry={9} fill={C.teal} opacity={0.35} />
          <ellipse cx={sk.pelvis[0]} cy={sk.pelvis[1]} rx={8} ry={4.5} fill={C.teal} opacity={0.9} />
        </g>
      )}
    </g>
  );
}

/** A soft highlight for a body zone, used for relaxation scans and common-mistake demos. */
export function ZoneMark({ pose, zone, tone, strength }: { pose: Position; zone: Zone; tone: 'warn' | 'calm' | 'ok'; strength: number }) {
  if (strength <= 0) return null;
  const [x, y] = zoneCenter(pose, zone);
  const color = tone === 'warn' ? C.warn : tone === 'calm' ? C.blue : C.teal;
  const r = zone === 'thighs' ? 26 : zone === 'jaw' ? 13 : 20;
  return (
    <g opacity={strength}>
      <circle cx={x} cy={y} r={r} fill={color} opacity={0.22} />
      <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={2.5} strokeDasharray={tone === 'warn' ? '4 4' : undefined} />
    </g>
  );
}

/* =====================================================================
 * Small reusable glyphs
 * ===================================================================== */

export function Arrow({ x, y, dir, color, scale = 1, opacity = 1 }: { x: number; y: number; dir: 'up' | 'down'; color: string; scale?: number; opacity?: number }) {
  const s = dir === 'up' ? 1 : -1;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <path d={`M0,${14 * s} L0,${-14 * s}`} stroke={color} strokeWidth={4} strokeLinecap="round" />
      <path d={`M-9,${-5 * s} L0,${-15 * s} L9,${-5 * s}`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export function Badge({ x, y, kind, opacity = 1 }: { x: number; y: number; kind: 'wrong' | 'right'; opacity?: number }) {
  const color = kind === 'wrong' ? C.warn : C.teal;
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle r={15} fill={color} />
      {kind === 'wrong' ? (
        <path d="M-5.5,-5.5 L5.5,5.5 M5.5,-5.5 L-5.5,5.5" stroke="white" strokeWidth={3.2} strokeLinecap="round" />
      ) : (
        <path d="M-6,0.5 L-1.8,5 L6.5,-4.5" fill="none" stroke="white" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </g>
  );
}

/** Circular inset frame that shows a scaled sagittal pelvis. */
export function Inset({ cx, cy, r, anatomy, engagement, glow, mirror, children }: { cx: number; cy: number; r: number; anatomy: Anatomy; engagement: number; glow: number; mirror?: boolean; children?: ReactNode }) {
  const id = `inset-${Math.round(cx)}-${Math.round(cy)}`;
  const scale = (r * 2) / 210;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={C.paper} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${cx} ${cy}) scale(${mirror ? -scale : scale} ${scale}) translate(-150 -168)`}>
          <PelvisSagittal anatomy={anatomy} engagement={engagement} glow={glow} showSilhouette={false} />
        </g>
        {children}
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.outline} strokeWidth={2} />
    </g>
  );
}

/** Engagement-over-time trace: shows lift, hold, release and rest as a line. */
export function Trace({ x, y, w, h, samples, color }: { x: number; y: number; w: number; h: number; samples: number[]; color: string }) {
  const n = samples.length;
  const pts = samples.map((v, i) => `${(x + (i / Math.max(1, n - 1)) * w).toFixed(1)},${(y + h - Math.max(0, Math.min(1, v)) * h).toFixed(1)}`);
  return (
    <g>
      <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={C.outline} strokeWidth={1.5} />
      <line x1={x} y1={y} x2={x + w} y2={y} stroke={C.outline} strokeWidth={1} strokeDasharray="3 4" opacity={0.6} />
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      {n > 0 && <circle cx={x + w} cy={y + h - Math.max(0, Math.min(1, samples[n - 1]!)) * h} r={4.5} fill={color} />}
    </g>
  );
}
