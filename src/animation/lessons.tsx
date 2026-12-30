/**
 * The eight animated lessons. Each lesson is a timeline: `render(t)` returns
 * the artwork and the text overlay for second `t`. Captions are separate cues.
 *
 * Artwork is language-neutral so it can be rendered once to video; the text
 * layer is drawn live on top in the user's language.
 */
import type { ReactNode } from 'react';
import type { L, Lang } from '../i18n/types';
import type { LessonId } from '../data/lessons';
import { PHASE_LABEL } from '../data/phases';
import type { Position } from '../engine/schedule';
import {
  Arrow,
  ART_COLORS as C,
  Badge,
  Figure,
  Inset,
  PelvicBowl,
  PelvisSagittal,
  POSES,
  SAGITTAL_LABELS,
  Trace,
  ZoneMark,
  type Anatomy,
  type Zone,
} from './art';
import { breathWave, Callout, cycles, inWin, PhaseTag, smooth, TitleArt, TitleCard, Txt, win } from './kit';
import { DEMO_PANEL, ExerciseDemo, type DemoMistake, type DemoMotion } from './ExerciseDemo';
import { engagementFor, LIFT_SEC } from '../engine/schedule';

export interface Cue {
  start: number;
  end: number;
  text: L;
}

export interface RenderCtx {
  anatomy: Anatomy;
  lang: Lang;
}

export interface LessonTimeline {
  id: LessonId;
  duration: number;
  cues: (anatomy: Anatomy) => Cue[];
  render: (t: number, ctx: RenderCtx) => { art: ReactNode; text: ReactNode };
}

/* ---------------------------------------------------------------- shared */

const LABEL: Record<string, L> = {
  pubic: { en: 'Pubic bone', fil: 'Buto ng pubis' },
  tailbone: { en: 'Tailbone (coccyx)', fil: 'Tailbone (coccyx)' },
  sacrum: { en: 'Sacrum', fil: 'Sacrum' },
  bladder: { en: 'Bladder', fil: 'Pantog' },
  bowel: { en: 'Bowel', fil: 'Bituka' },
  uterus: { en: 'Uterus', fil: 'Matris' },
  prostate: { en: 'Prostate', fil: 'Prostate' },
  floor: { en: 'Pelvic floor muscles', fil: 'Kalamnan ng pelvic floor' },
  front: { en: 'Front', fil: 'Harap' },
  back: { en: 'Back', fil: 'Likod' },
};

const ANAT = { x: 162, y: 14, s: 1.05 };
const anatPt = (p: [number, number]): [number, number] => [ANAT.x + p[0] * ANAT.s, ANAT.y + p[1] * ANAT.s];
const FIG = { x: 20, y: 2, s: 1.15 };
const figPt = (p: [number, number]): [number, number] => [FIG.x + p[0] * FIG.s, FIG.y + p[1] * FIG.s];

function sagittalArt(anatomy: Anatomy, e: number, glow: number, opacity: number, arrows: { dir: 'up' | 'down'; o: number } | null) {
  if (opacity <= 0) return null;
  return (
    <g opacity={opacity}>
      <g transform={`translate(${ANAT.x} ${ANAT.y}) scale(${ANAT.s})`}>
        <PelvisSagittal anatomy={anatomy} engagement={e} glow={glow} />
      </g>
      {arrows && arrows.o > 0 && (
        <>
          <Arrow x={anatPt([120, 250])[0]} y={anatPt([120, 250])[1]} dir={arrows.dir} color={arrows.dir === 'up' ? C.teal : C.warn} opacity={arrows.o} scale={0.9} />
          <Arrow x={anatPt([160, 252])[0]} y={anatPt([160, 252])[1]} dir={arrows.dir} color={arrows.dir === 'up' ? C.teal : C.warn} opacity={arrows.o} scale={0.9} />
        </>
      )}
    </g>
  );
}

function sagittalLabels(anatomy: Anatomy, e: number, lang: Lang, groups: Record<'bones' | 'organs' | 'floor', number>) {
  const group = (id: string) =>
    id === 'pubic' || id === 'tailbone' || id === 'sacrum' ? groups.bones : id === 'floor' ? groups.floor : groups.organs;
  const layout: Record<string, [number, number]> = {
    pubic: [-10, 150],
    bladder: [-10, 106],
    prostate: [-10, 196],
    floor: [-10, 236],
    sacrum: [300, 84],
    bowel: [300, 140],
    tailbone: [300, 206],
    uterus: [118, 34],
  };
  return SAGITTAL_LABELS(anatomy, e).map((l) => {
    const pos = layout[l.id]!;
    const from = anatPt(pos);
    const anchor = pos[0] < 0 ? 'end' : pos[0] >= 300 ? 'start' : 'middle';
    return <Callout key={l.id} from={anchor === 'middle' ? [from[0], from[1]] : from} to={anatPt(l.at)} text={LABEL[l.id]![lang]} anchor={anchor} opacity={group(l.id)} />;
  });
}

function figureScene(pose: Position, opts: { breath: number; e: number; anatomy: Anatomy; glow?: number; zones?: { zone: Zone; tone: 'warn' | 'calm' | 'ok'; s: number }[]; bellyTight?: number; inset?: boolean; insetE?: number; opacity?: number }) {
  const o = opts.opacity ?? 1;
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <g transform={`translate(${FIG.x} ${FIG.y}) scale(${FIG.s})`}>
        <Figure pose={pose} breath={opts.breath} pelvisGlow={opts.glow ?? opts.e} bellyTight={opts.bellyTight} />
        {opts.zones?.map((z) => <ZoneMark key={z.zone} pose={pose} zone={z.zone} tone={z.tone} strength={z.s} />)}
      </g>
      {opts.inset !== false && (
        <>
          <line
            x1={figPt(POSES[pose].pelvis)[0]}
            y1={figPt(POSES[pose].pelvis)[1]}
            x2={392}
            y2={160}
            stroke={C.outline}
            strokeWidth={1.5}
            strokeDasharray="4 5"
          />
          <Inset cx={486} cy={150} r={96} anatomy="general" engagement={opts.insetE ?? opts.e} glow={Math.max(0, opts.insetE ?? opts.e)} mirror />
        </>
      )}
    </g>
  );
}

function figureCallouts(pose: Position, items: { at: [number, number]; text: L; o: number; dx?: number; dy?: number }[], lang: Lang) {
  return items.map((it, i) => {
    const to = figPt(it.at);
    const from: [number, number] = [to[0] + (it.dx ?? -40), to[1] + (it.dy ?? -40)];
    return <Callout key={i + pose} from={from} to={to} text={it.text[lang]} anchor={(it.dx ?? -40) < 0 ? 'end' : 'start'} opacity={it.o} size={13} />;
  });
}

function insetCaption(lang: Lang, o: number) {
  return (
    <Txt x={486} y={268} anchor="middle" size={12} weight={600} color={C.muted} opacity={o}>
      {LABEL.floor[lang]}
    </Txt>
  );
}

function phaseTag(t: number, c: ReturnType<typeof cycles>, lang: Lang, x = 24, y = 60) {
  if (c.phase === 'idle') return null;
  return <PhaseTag x={x} y={y} kind={c.phase} label={PHASE_LABEL[c.phase][lang]} opacity={1} key={'p' + t.toFixed(0)} />;
}

function title(id: string, lang: Lang, t: number, ttl: L, sub: L) {
  return <TitleCard t={t} a={0} b={3.6} index={(lang === 'en' ? 'LESSON ' : 'ARALIN ') + id} title={ttl[lang]} subtitle={sub[lang]} />;
}

const TRACE_WINDOW = 12;
function traceSamples(t: number, fn: (t: number) => number, from: number): number[] {
  const out: number[] = [];
  const n = 72;
  for (let i = 0; i < n; i++) {
    const tt = t - TRACE_WINDOW + (i / (n - 1)) * TRACE_WINDOW;
    out.push(tt < from ? 0 : fn(tt));
  }
  return out;
}

/* ---------------------------------------------------------------- v01 */

const v01: LessonTimeline = {
  id: 'v01',
  duration: 46,
  cues: (anatomy) => [
    { start: 0, end: 4, text: { en: 'Understanding the pelvic floor.', fil: 'Pag-unawa sa pelvic floor.' } },
    { start: 4, end: 9, text: { en: 'The pelvic floor is a group of muscles at the base of your pelvis.', fil: 'Ang pelvic floor ay grupo ng mga kalamnan sa ibabang bahagi ng iyong balakang.' } },
    { start: 9, end: 14, text: { en: 'Like a supportive hammock, it holds up the organs above it.', fil: 'Parang duyan na sumusuporta, inaalalayan nito ang mga organ sa itaas nito.' } },
    { start: 14, end: 20, text: { en: 'From the side, the muscles stretch from the pubic bone at the front to the tailbone at the back.', fil: 'Mula sa gilid, umaabot ang mga kalamnan mula sa buto ng pubis sa harap hanggang sa tailbone sa likod.' } },
    {
      start: 20,
      end: 26,
      text:
        anatomy === 'female'
          ? { en: 'They help support the bladder, uterus and bowel.', fil: 'Tumutulong itong suportahan ang pantog, matris at bituka.' }
          : anatomy === 'male'
            ? { en: 'They help support the bladder and bowel. The prostate sits just below the bladder.', fil: 'Tumutulong itong suportahan ang pantog at bituka. Nasa ilalim lang ng pantog ang prostate.' }
            : { en: 'They help support the bladder and bowel.', fil: 'Tumutulong itong suportahan ang pantog at bituka.' },
    },
    {
      start: 26,
      end: 31,
      text:
        anatomy === 'female'
          ? { en: 'The urethra, vagina and back passage pass through these muscles.', fil: 'Dumadaan sa mga kalamnang ito ang urethra, puwerta at puwitan.' }
          : { en: 'The urethra and back passage pass through these muscles.', fil: 'Dumadaan sa mga kalamnang ito ang urethra at puwitan.' },
    },
    { start: 31, end: 35.5, text: { en: 'When they contract, they lift gently inward and upward.', fil: 'Kapag nagkokontrata ang mga ito, umaangat sila nang banayad papasok at pataas.' } },
    { start: 35.5, end: 41, text: { en: 'When they relax, they return to rest. Both matter.', fil: 'Kapag nagre-relaks, bumabalik sila sa pahinga. Parehong mahalaga.' } },
    { start: 41, end: 46, text: { en: 'This is a simplified illustration, not an exact anatomical drawing.', fil: 'Ito ay pinasimpleng larawan, hindi eksaktong guhit ng anatomiya.' } },
  ],
  render: (t, { anatomy, lang }) => {
    const c = cycles(t, 31, 1, 4.5, 5.5);
    const bowlO = win(t, 4.2, 13.6, 0.5);
    const sagO = win(t, 14.4, 47, 0.5);
    const labelGroups = { bones: win(t, 15, 47), organs: win(t, 20.5, 47), floor: win(t, 26, 47) };
    const glow = Math.max(win(t, 26, 30.5, 0.5) * 0.8, c.e);
    const arrowsO = c.phase === 'lift' || c.phase === 'hold' ? 1 : 0;
    const bowlLift = smooth((t - 10.5) / 1.5) * (1 - smooth((t - 12.5) / 1)) * 0.7;
    return {
      art: (
        <>
          <TitleArt t={t} a={0} b={3.6} />
          {bowlO > 0 && (
            <g opacity={bowlO} transform="translate(170 40) scale(1.0)">
              <PelvicBowl anatomy={anatomy} engagement={bowlLift} organs={smooth((t - 8.6) / 1)} glow={win(t, 5, 8, 0.5) * 0.7} />
            </g>
          )}
          {sagittalArt(anatomy, c.e, glow * sagO, sagO, { dir: 'up', o: arrowsO * sagO })}
        </>
      ),
      text: (
        <>
          {title('01', lang, t, { en: 'Understanding the Pelvic Floor', fil: 'Pag-unawa sa Pelvic Floor' }, { en: 'A simplified look at the muscles and what they support', fil: 'Pinasimpleng pagtingin sa mga kalamnan at sa sinusuportahan nila' })}
          {bowlO > 0 && (
            <g opacity={bowlO}>
              <Callout from={[170, 300]} to={[320, 232]} text={LABEL.floor[lang]} anchor="end" opacity={win(t, 5, 13.6)} />
            </g>
          )}
          {sagO > 0 && (
            <>
              {sagittalLabels(anatomy, c.e, lang, labelGroups)}
              <Txt x={ANAT.x + 30} y={34} size={12} weight={700} color={C.muted} opacity={win(t, 15, 47)}>
                {'← ' + LABEL.front[lang]}
              </Txt>
              <Txt x={440} y={34} size={12} weight={700} color={C.muted} anchor="start" opacity={win(t, 15, 47)}>
                {LABEL.back[lang] + ' →'}
              </Txt>
              {phaseTag(t, c, lang)}
            </>
          )}
        </>
      ),
    };
  },
};

/* ---------------------------------------------------------------- v02 */

/** One repetition starting at `start`: lift, hold, let go, rest (seconds). */
function v02Rep(t: number, start: number, holdSec = 3.5, relaxSec = 4, restSec = 3) {
  const steps: { kind: 'lift' | 'hold' | 'relax' | 'rest'; sec: number }[] = [
    { kind: 'lift', sec: LIFT_SEC },
    { kind: 'hold', sec: holdSec },
    { kind: 'relax', sec: relaxSec },
    { kind: 'rest', sec: restSec },
  ];
  let s = start;
  for (const step of steps) {
    if (t >= s && t < s + step.sec) {
      const el = t - s;
      const lift = engagementFor(step.kind, el * 1000, step.sec * 1000);
      const motion: DemoMotion = step.kind === 'lift' ? 'up' : step.kind === 'relax' && el < 1.6 ? 'down' : 'none';
      return { kind: step.kind, lift, motion, remaining: step.sec - el, active: true };
    }
    s += step.sec;
  }
  return { kind: 'rest' as const, lift: 0, motion: 'none' as DemoMotion, remaining: 0, active: false };
}

const V02_REPS = [16, 29, 57.2];
const V02_MISTAKES: { start: number; mistake: DemoMistake; wrong: L; right: L }[] = [
  { start: 41, mistake: 'breath', wrong: { en: 'Holding your breath', fil: 'Pinipigilan ang hininga' }, right: { en: 'Keep breathing normally', fil: 'Patuloy na huminga nang normal' } },
  { start: 46.5, mistake: 'tense', wrong: { en: 'Squeezing buttocks, thighs or belly', fil: 'Pinipisil ang puwit, hita o tiyan' }, right: { en: 'Only the pelvic floor works', fil: 'Ang pelvic floor lang ang gumagalaw' } },
  { start: 52, mistake: 'push', wrong: { en: 'Pushing down or straining', fil: 'Umiire pababa o pumupwersa' }, right: { en: 'Lift up and in instead', fil: 'Sa halip, iangat papasok at pataas' } },
];

function v02State(t: number) {
  for (const start of V02_REPS) {
    const r = v02Rep(t, start);
    if (r.active) return { ...r, mistake: null as DemoMistake | null, mistakeO: 0, corrected: false, label: null as L | null };
  }
  for (const m of V02_MISTAKES) {
    if (t >= m.start && t < m.start + 5.5) {
      const el = t - m.start;
      const corrected = el >= 2.8;
      const mistakeO = smooth(el / 0.4) * (1 - smooth((el - 5.1) / 0.4));
      let lift = smooth(el / 0.8);
      let motion: DemoMotion = 'none';
      if (m.mistake === 'push') {
        lift = corrected ? smooth((el - 2.8) / 1) : -0.45 * smooth(el / 0.8);
        motion = corrected ? (el < 4 ? 'up' : 'none') : 'down';
      } else if (el < 0.8) motion = 'up';
      return { kind: 'hold' as const, lift: lift * (1 - smooth((el - 4.8) / 0.6)), motion, remaining: 0, active: true, mistake: m.mistake, mistakeO, corrected, label: corrected ? m.right : m.wrong };
    }
  }
  return { kind: 'rest' as const, lift: 0, motion: 'none' as DemoMotion, remaining: 0, active: false, mistake: null, mistakeO: 0, corrected: false, label: null };
}

const v02: LessonTimeline = {
  id: 'v02',
  duration: 70,
  cues: () => [
    { start: 0, end: 4, text: { en: 'How to do a Kegel, step by step.', fil: 'Paano gawin ang Kegel, hakbang-hakbang.' } },
    { start: 4, end: 10, text: { en: 'Lie on your back with your knees bent. Breathe normally.', fil: 'Humiga nang nakatihaya, nakabaluktot ang tuhod. Huminga nang normal.' } },
    { start: 10, end: 16, text: { en: 'The circle shows the inside view: the pelvic floor is a sling of muscle under your organs.', fil: 'Ipinapakita ng bilog ang loob: ang pelvic floor ay parang duyan ng kalamnan sa ilalim ng mga organ.' } },
    { start: 16, end: 17.5, text: { en: 'Squeeze and lift, up and in, as if holding in wind.', fil: 'Pisilin at iangat, papasok at pataas, na parang pinipigilan ang utot.' } },
    { start: 17.5, end: 21, text: { en: 'Hold gently. Keep breathing.', fil: 'Hawakan nang banayad. Patuloy na huminga.' } },
    { start: 21, end: 25, text: { en: 'Let go completely. The muscle drops back to rest.', fil: 'Bitawan nang lubos. Bumabalik sa pahinga ang kalamnan.' } },
    { start: 25, end: 29, text: { en: 'Rest before the next one.', fil: 'Magpahinga bago ang susunod.' } },
    { start: 29, end: 33, text: { en: 'Again: lift, and hold softly.', fil: 'Muli: iangat, at hawakan nang malambot.' } },
    { start: 33, end: 38, text: { en: 'Release fully. Relaxing matters as much as squeezing.', fil: 'Bitawan nang buo. Kasinghalaga ng pagpisil ang pagrelaks.' } },
    { start: 38, end: 41, text: { en: 'Now three common mistakes.', fil: 'Ngayon, tatlong karaniwang pagkakamali.' } },
    { start: 41, end: 46.5, text: { en: 'Don’t hold your breath. Breathe normally while you squeeze.', fil: 'Huwag pigilan ang hininga. Huminga nang normal habang pumipisil.' } },
    { start: 46.5, end: 52, text: { en: 'Keep your buttocks, thighs and belly relaxed.', fil: 'Panatilihing relaks ang puwit, hita at tiyan.' } },
    { start: 52, end: 57.2, text: { en: 'Never push down or strain. The movement is up and in.', fil: 'Huwag umiri pababa o pumwersa. Pataas at papasok ang galaw.' } },
    { start: 57.2, end: 70, text: { en: 'Lift, hold, let go, rest. Stop if anything hurts.', fil: 'Iangat, hawakan, bitawan, magpahinga. Huminto kung may masakit.' } },
  ],
  render: (t, { anatomy, lang }) => {
    const st = v02State(t);
    const figureO = win(t, 4.2, 71, 0.6);
    const panelO = win(t, 10.2, 71, 0.6);
    const breath = st.mistake === 'breath' && !st.corrected ? 0.6 : breathWave(t, 5);
    const P = DEMO_PANEL;
    const tagKind = st.active && !st.mistake ? st.kind : t >= 4 && t < 16 ? 'ready' : 'idle';
    const tagLabel: Record<string, L> = {
      ready: { en: 'GET READY', fil: 'MAGHANDA' },
      lift: { en: 'SQUEEZE & LIFT', fil: 'PISILIN AT IANGAT' },
      hold: { en: 'HOLD', fil: 'HAWAKAN' },
      relax: { en: 'LET GO', fil: 'BITAWAN' },
      rest: { en: 'REST', fil: 'MAGPAHINGA' },
    };
    const countdown = st.active && !st.mistake && (st.kind === 'hold' || st.kind === 'relax' || st.kind === 'rest') ? Math.ceil(st.remaining - 0.001) : null;
    const legendO = panelO * (Math.abs(st.lift) > 0.06 ? 1 : 0);
    return {
      art: (
        <>
          <TitleArt t={t} a={0} b={3.6} />
          {figureO > 0 && (
            <ExerciseDemo
              pose="lying"
              anatomy={anatomy}
              lift={st.lift}
              breath={breath}
              motion={st.motion}
              t={t}
              panel={panelO}
              figure={figureO}
              breathCue={win(t, 4.5, 71) * (t < 16 || st.mistake === 'breath' ? 1 : 0.7)}
              mistake={st.mistake}
              mistakeStrength={st.mistakeO}
              corrected={st.corrected}
            />
          )}
        </>
      ),
      text: (
        <>
          {title('02', lang, t, { en: 'How to Do a Kegel', fil: 'Paano Gawin ang Kegel' }, { en: 'An animated, step-by-step demonstration', fil: 'Animated na demonstrasyon, hakbang-hakbang' })}
          {tagKind !== 'idle' && <PhaseTag x={24} y={46} kind={tagKind as 'ready'} label={tagLabel[tagKind]![lang]} />}
          {countdown !== null && countdown > 0 && (
            <Txt x={24} y={96} size={40} weight={800} display opacity={0.9}>
              {String(countdown)}
            </Txt>
          )}
          {st.label && (
            <Txt x={24} y={52} size={17} weight={800} display color={st.corrected ? C.teal : C.warn} opacity={st.mistakeO}>
              {(st.corrected ? '✓ ' : '✗ ') + st.label[lang]}
            </Txt>
          )}
          {inWin(t, 38, 41) && (
            <Txt x={24} y={52} size={18} weight={800} display color={C.ink} opacity={win(t, 38, 41, 0.3)}>
              {lang === 'en' ? 'Common mistakes' : 'Karaniwang pagkakamali'}
            </Txt>
          )}
          {panelO > 0 && (
            <>
              <Txt x={P.cx} y={P.cy - P.r - 10} anchor="middle" size={13} weight={700} color={C.muted} opacity={panelO}>
                {lang === 'en' ? 'Inside view' : 'Tanaw sa loob'}
              </Txt>
              <Txt x={P.cx} y={P.cy + P.r + 20} anchor="middle" size={13} weight={700} color={C.ink} opacity={panelO}>
                {lang === 'en' ? 'Pelvic floor muscles' : 'Mga kalamnan ng pelvic floor'}
              </Txt>
              <Txt x={P.cx} y={P.cy + P.r + 38} anchor="middle" size={12} weight={600} color={C.muted} opacity={legendO}>
                {lang === 'en' ? 'Dashed line: resting position · movement enlarged' : 'Putol-putol na linya: pahinga · pinalaki ang galaw'}
              </Txt>
            </>
          )}
        </>
      ),
    };
  },
};

/* ---------------------------------------------------------------- v03–v05 (positions) */

function positionLesson(
  id: 'v03' | 'v04' | 'v05',
  pose: Position,
  meta: { title: L; sub: L; setup: L; settle: L; end: L },
  callouts: { at: [number, number]; text: L; dx?: number; dy?: number }[],
): LessonTimeline {
  const cyc = (t: number) => cycles(t, 14, 2, 4, 6, pose);
  return {
    id,
    duration: 38,
    cues: () => [
      { start: 0, end: 4, text: meta.title },
      { start: 4, end: 10, text: meta.setup },
      { start: 10, end: 14, text: meta.settle },
      { start: 14, end: 18, text: { en: 'Gently squeeze and lift. Keep breathing.', fil: 'Dahan-dahang pisilin at iangat. Patuloy na huminga.' } },
      { start: 18, end: 24, text: { en: 'Release completely and rest.', fil: 'Bitawan nang lubos at magpahinga.' } },
      { start: 24, end: 28, text: { en: 'Lift again, softly.', fil: 'Iangat muli, nang banayad.' } },
      { start: 28, end: 34, text: { en: 'Let go fully.', fil: 'Bitawan nang buo.' } },
      { start: 34, end: 38, text: meta.end },
    ],
    render: (t, { lang }) => {
      const c = cyc(t);
      const o = win(t, 4.2, 39, 0.5);
      const breath = breathWave(t, 5.5) * 0.6;
      const calloutO = win(t, 4.5, 13.5);
      return {
        art: (
          <>
            <TitleArt t={t} a={0} b={3.6} />
            {figureScene(pose, { breath, e: c.e, anatomy: 'general', opacity: o })}
          </>
        ),
        text: (
          <>
            {title(id.slice(1), lang, t, meta.title, meta.sub)}
            {o > 0 && (
              <>
                {figureCallouts(pose, callouts.map((cl) => ({ ...cl, o: calloutO })), lang)}
                {insetCaption(lang, o)}
                {phaseTag(t, c, lang, 24, 300)}
              </>
            )}
          </>
        ),
      };
    },
  };
}

const v03 = positionLesson(
  'v03',
  'lying',
  {
    title: { en: 'Lying Down Kegel', fil: 'Kegel nang Nakahiga' },
    sub: { en: 'Knees bent, neutral spine, relaxed body', fil: 'Nakabaluktot ang tuhod, natural ang gulugod, relaks ang katawan' },
    setup: { en: 'Lie on your back with your knees bent and feet flat on the floor.', fil: 'Humiga nang nakatihaya, nakabaluktot ang tuhod at nakalapat ang paa sa sahig.' },
    settle: { en: 'Keep a comfortable, neutral spine. Let your shoulders, belly and buttocks relax.', fil: 'Panatilihing komportable at natural ang gulugod. Hayaang mag-relaks ang balikat, tiyan at puwit.' },
    end: { en: 'Lying down is the easiest position to begin in.', fil: 'Ang pagkakahiga ang pinakamadaling posisyon sa simula.' },
  },
  [
    { at: [212, 150], text: { en: 'Knees bent', fil: 'Nakabaluktot ang tuhod' }, dx: -30, dy: -60 },
    { at: [126, 186], text: { en: 'Neutral spine', fil: 'Natural na gulugod' }, dx: -30, dy: -70 },
    { at: [262, 212], text: { en: 'Feet flat', fil: 'Nakalapat ang paa' }, dx: 20, dy: 40 },
  ],
);

const v04 = positionLesson(
  'v04',
  'seated',
  {
    title: { en: 'Seated Kegel', fil: 'Kegel nang Nakaupo' },
    sub: { en: 'Upright, relaxed shoulders, feet flat', fil: 'Tuwid, relaks ang balikat, nakalapat ang paa' },
    setup: { en: 'Sit tall on a firm chair, feet flat and shoulders relaxed.', fil: 'Umupo nang tuwid sa matibay na upuan, nakalapat ang paa at relaks ang balikat.' },
    settle: { en: 'Feel your sitting bones on the chair. Breathe normally.', fil: 'Damhin ang iyong mga buto ng upuan sa silya. Huminga nang normal.' },
    end: { en: 'You can practise seated at a desk or table.', fil: 'Puwede kang magsanay nang nakaupo sa mesa o lamesa.' },
  },
  [
    { at: [130, 84], text: { en: 'Relaxed shoulders', fil: 'Relaks na balikat' }, dx: -36, dy: -40 },
    { at: [118, 120], text: { en: 'Neutral posture', fil: 'Natural na tindig' }, dx: -50, dy: 10 },
    { at: [204, 230], text: { en: 'Feet flat', fil: 'Nakalapat ang paa' }, dx: 40, dy: 10 },
  ],
);

const v05 = positionLesson(
  'v05',
  'standing',
  {
    title: { en: 'Standing Kegel', fil: 'Kegel nang Nakatayo' },
    sub: { en: 'Soft knees, relaxed legs and belly', fil: 'Maluwag ang tuhod, relaks ang binti at tiyan' },
    setup: { en: 'Stand with feet hip-width apart and knees slightly soft.', fil: 'Tumayo nang magkahiwalay ang paa na kasinlapad ng balakang, bahagyang maluwag ang tuhod.' },
    settle: { en: 'Keep your legs, belly and buttocks loose. Breathe normally.', fil: 'Panatilihing maluwag ang binti, tiyan at puwit. Huminga nang normal.' },
    end: { en: 'Standing is harder. Practise here once lying and sitting feel easy.', fil: 'Mas mahirap ang nakatayo. Magsanay dito kapag madali na ang nakahiga at nakaupo.' },
  },
  [
    { at: [154, 198], text: { en: 'Soft knees', fil: 'Maluwag na tuhod' }, dx: -50, dy: 0 },
    { at: [166, 120], text: { en: 'Relaxed belly', fil: 'Relaks na tiyan' }, dx: -66, dy: -30 },
    { at: [150, 72], text: { en: 'Easy shoulders', fil: 'Maluwag na balikat' }, dx: -50, dy: -30 },
  ],
);

/* ---------------------------------------------------------------- v06 */

const v06: LessonTimeline = {
  id: 'v06',
  duration: 46,
  cues: () => [
    { start: 0, end: 4, text: { en: 'Breathing and relaxation.', fil: 'Paghinga at pagre-relaks.' } },
    { start: 4, end: 8, text: { en: 'Breathe in gently through your nose. The belly rises and the pelvic floor softens slightly.', fil: 'Huminga nang banayad sa ilong. Umaangat ang tiyan at bahagyang lumalambot ang pelvic floor.' } },
    { start: 8, end: 12, text: { en: 'Breathe out slowly. Everything settles.', fil: 'Dahan-dahang ibuga ang hangin. Bumabalik sa ayos ang lahat.' } },
    { start: 12, end: 16, text: { en: 'There is no need to force the breath. Keep it easy.', fil: 'Hindi kailangang pilitin ang paghinga. Panatilihing maluwag.' } },
    { start: 16, end: 21, text: { en: 'Squeeze and lift while you keep breathing. No breath holding.', fil: 'Pisilin at iangat habang patuloy na humihinga. Huwag pigilan ang hininga.' } },
    { start: 21, end: 30, text: { en: 'Release on an easy breath. Let the muscles drop back to rest.', fil: 'Bumitaw sa isang maluwag na hininga. Hayaang bumalik sa pahinga ang kalamnan.' } },
    { start: 30, end: 36, text: { en: 'Check your jaw and shoulders. Let them soften.', fil: 'Suriin ang panga at balikat. Hayaang lumambot.' } },
    { start: 36, end: 42, text: { en: 'Now your belly and buttocks. Let them feel heavy.', fil: 'Ngayon ang tiyan at puwit. Hayaang bumigat.' } },
    { start: 42, end: 46, text: { en: 'A relaxed pelvic floor is the starting point for every exercise.', fil: 'Ang relaks na pelvic floor ang simula ng bawat ehersisyo.' } },
  ],
  render: (t, { lang }) => {
    const c = cycles(t, 16, 1, 5, 9);
    const o = win(t, 4.2, 47, 0.5);
    const breath = breathWave(t - 4, 8);
    const inhale = (breath + 1) / 2;
    // Breathing in lowers the floor very slightly; a contraction lifts it.
    const e = c.e > 0.01 ? c.e : -0.22 * inhale * (t > 4 ? 1 : 0);
    const zones: { zone: Zone; tone: 'calm'; s: number }[] = [
      { zone: 'jaw', tone: 'calm', s: win(t, 30, 33, 0.6) },
      { zone: 'shoulders', tone: 'calm', s: win(t, 33, 36, 0.6) },
      { zone: 'belly', tone: 'calm', s: win(t, 36, 39, 0.6) },
      { zone: 'glutes', tone: 'calm', s: win(t, 39, 42, 0.6) },
    ];
    const ringR = 22 + inhale * 16;
    return {
      art: (
        <>
          <TitleArt t={t} a={0} b={3.6} />
          {figureScene('lying', { breath, e, glow: Math.max(0, c.e), anatomy: 'general', opacity: o, zones })}
          {o > 0 && (
            <g opacity={o}>
              <circle cx={70} cy={80} r={40} fill="none" stroke={C.outline} strokeWidth={1.5} />
              <circle cx={70} cy={80} r={ringR} fill={C.blue} opacity={0.28} />
              <circle cx={70} cy={80} r={ringR} fill="none" stroke={C.blue} strokeWidth={3} />
            </g>
          )}
        </>
      ),
      text: (
        <>
          {title('06', lang, t, { en: 'Breathing and Relaxation', fil: 'Paghinga at Pagre-relaks' }, { en: 'Breathe normally and release fully', fil: 'Huminga nang normal at bumitaw nang lubos' })}
          {o > 0 && (
            <>
              <Txt x={124} y={76} size={15} weight={700} color={C.blue} opacity={o}>
                {Math.sin((2 * Math.PI * (t - 4)) / 8) >= 0 ? (lang === 'en' ? 'Breathe in' : 'Huminga papasok') : lang === 'en' ? 'Breathe out' : 'Ibuga ang hangin'}
              </Txt>
              <Txt x={124} y={96} size={12} weight={500} color={C.muted} opacity={o}>
                {lang === 'en' ? 'Easy, unforced breathing' : 'Maluwag, hindi pinipilit'}
              </Txt>
              {insetCaption(lang, o)}
              {phaseTag(t, c, lang, 24, 300)}
            </>
          )}
        </>
      ),
    };
  },
};

/* ---------------------------------------------------------------- v07 */

interface Mistake {
  zone: Zone | null;
  wrong: L;
  right: L;
}
const MISTAKES: Mistake[] = [
  { zone: 'breath', wrong: { en: 'Mistake: holding your breath.', fil: 'Mali: pagpigil ng hininga.' }, right: { en: 'Instead, keep breathing normally during the squeeze.', fil: 'Sa halip, patuloy na huminga nang normal habang pumipisil.' } },
  { zone: 'glutes', wrong: { en: 'Mistake: squeezing the buttocks.', fil: 'Mali: pagpisil ng puwit.' }, right: { en: 'Instead, keep the buttocks loose. The lift happens inside.', fil: 'Sa halip, panatilihing maluwag ang puwit. Sa loob nangyayari ang pag-angat.' } },
  { zone: 'thighs', wrong: { en: 'Mistake: tightening the thighs.', fil: 'Mali: paghigpit ng hita.' }, right: { en: 'Instead, let your legs stay relaxed.', fil: 'Sa halip, hayaang relaks ang mga binti.' } },
  { zone: 'belly', wrong: { en: 'Mistake: pulling the belly in hard.', fil: 'Mali: malakas na paghila ng tiyan papasok.' }, right: { en: 'Instead, keep the belly soft. A slight natural tightening is fine.', fil: 'Sa halip, panatilihing malambot ang tiyan. Ayos lang ang bahagyang natural na paghigpit.' } },
  { zone: null, wrong: { en: 'Mistake: bearing down or pushing.', fil: 'Mali: pag-iri o pagtulak pababa.' }, right: { en: 'Instead, lift up and in. Never push down.', fil: 'Sa halip, umangat pataas at papasok. Huwag kailanman umiri pababa.' } },
  { zone: null, wrong: { en: 'Mistake: not relaxing between squeezes.', fil: 'Mali: hindi pagre-relaks sa pagitan ng pisil.' }, right: { en: 'Instead, let go completely before the next one.', fil: 'Sa halip, bitawan nang lubos bago ang susunod.' } },
];
const SEG = 10;
const v07Start = 4;

/** Engagement for the "not relaxing" demo: wrong = never returns to rest. */
function plateau(tt: number, wrong: boolean): number {
  const p = ((tt % 3) + 3) % 3;
  const up = smooth(p / 0.8);
  const down = smooth((p - 1.6) / 0.8);
  return wrong ? 0.55 + 0.45 * up * (1 - down * 0.9) * 1 : up * (1 - down);
}

const v07: LessonTimeline = {
  id: 'v07',
  duration: 68,
  cues: () => [
    { start: 0, end: 4, text: { en: 'Common mistakes, and how to correct them.', fil: 'Mga karaniwang pagkakamali, at paano ito itama.' } },
    ...MISTAKES.flatMap((m, i) => [
      { start: v07Start + i * SEG, end: v07Start + i * SEG + 5, text: m.wrong },
      { start: v07Start + i * SEG + 5, end: v07Start + (i + 1) * SEG, text: m.right },
    ]),
    { start: 64, end: 68, text: { en: 'Quality matters more than quantity.', fil: 'Mas mahalaga ang kalidad kaysa dami.' } },
  ],
  render: (t, { lang }) => {
    const idx = Math.floor((t - v07Start) / SEG);
    const active = idx >= 0 && idx < MISTAKES.length;
    const local = t - v07Start - idx * SEG;
    const wrong = active && local < 5;
    const m = active ? MISTAKES[idx]! : null;
    const o = win(t, 4.2, 69, 0.5);
    const badgeO = active ? (wrong ? win(local, 0.3, 4.8, 0.3) : win(local, 5.3, 9.8, 0.3)) : 0;
    const breathing = !(idx === 0 && wrong);
    const breath = breathing ? breathWave(t, 4) * 0.7 : 0.75;
    const gentle = cycles(((t - v07Start) % 5) + 100, 100, 1, 3, 2, 'seated').e;
    let e = active ? gentle : 0;
    let insetE = e;
    if (idx === 4) insetE = wrong ? -0.9 * smooth(local / 1.2) : gentle;
    if (idx === 5) e = insetE = plateau(local, wrong);
    const zones = m?.zone ? [{ zone: m.zone, tone: wrong ? ('warn' as const) : ('ok' as const), s: wrong ? 0.6 + 0.4 * Math.abs(Math.sin(t * 3)) : 0.7 }] : [];
    const bellyTight = idx === 3 && wrong ? 1 : 0;
    const showTrace = idx === 5;
    return {
      art: (
        <>
          <TitleArt t={t} a={0} b={3.6} />
          {figureScene('seated', { breath, e: idx === 4 && wrong ? 0 : e, anatomy: 'general', opacity: o, zones, bellyTight, insetE, inset: !showTrace, glow: wrong && idx !== 5 ? 0 : Math.max(0, e) })}
          {o > 0 && idx === 4 && (
            <g opacity={o}>
              <Arrow x={466} y={226} dir={wrong ? 'down' : 'up'} color={wrong ? C.warn : C.teal} />
              <Arrow x={506} y={226} dir={wrong ? 'down' : 'up'} color={wrong ? C.warn : C.teal} />
            </g>
          )}
          {o > 0 && showTrace && (
            <g>
              <rect x={392} y={84} width={210} height={124} rx={10} fill={C.paper} stroke={C.outline} strokeWidth={1.2} />
              <Trace x={410} y={120} w={174} h={70} samples={traceSamples(t, (tt) => plateau(tt - v07Start - idx * SEG, wrong), v07Start + idx * SEG + (wrong ? 0 : 5))} color={wrong ? C.warn : C.teal} />
            </g>
          )}
          {idx === 0 && o > 0 && (
            <g opacity={o}>
              <circle cx={290} cy={64} r={24} fill="none" stroke={C.outline} strokeWidth={1.5} />
              <circle cx={290} cy={64} r={10 + (breath + 1) * 6} fill={wrong ? C.warn : C.blue} opacity={0.3} />
            </g>
          )}
          {m && <Badge x={40} y={46} kind={wrong ? 'wrong' : 'right'} opacity={badgeO} />}
        </>
      ),
      text: (
        <>
          {title('07', lang, t, { en: 'Common Mistakes', fil: 'Karaniwang Pagkakamali' }, { en: 'Six habits to avoid and what to do instead', fil: 'Anim na gawing dapat iwasan at ang dapat gawin' })}
          {m && (
            <>
              <Txt x={64} y={52} anchor="start" size={16} weight={800} color={wrong ? C.warn : C.teal} opacity={badgeO} display>
                {wrong ? (lang === 'en' ? 'Avoid' : 'Iwasan') : lang === 'en' ? 'Better' : 'Mas mabuti'}
              </Txt>
              <Txt x={64} y={72} anchor="start" size={12} weight={600} color={C.muted} opacity={badgeO}>
                {`${idx + 1} / ${MISTAKES.length}`}
              </Txt>
            </>
          )}
          {idx === 0 && o > 0 && (
            <Txt x={290} y={108} anchor="middle" size={13} weight={700} color={wrong ? C.warn : C.blue} opacity={o}>
              {wrong ? (lang === 'en' ? 'Breath held' : 'Pigil ang hininga') : lang === 'en' ? 'Breathing' : 'Humihinga'}
            </Txt>
          )}
          {showTrace && o > 0 && (
            <Txt x={410} y={106} size={12} weight={600} color={C.muted}>
              {lang === 'en' ? 'Effort over time' : 'Lakas sa paglipas ng oras'}
            </Txt>
          )}
          {o > 0 && !showTrace && insetCaption(lang, o)}
        </>
      ),
    };
  },
};

/* ---------------------------------------------------------------- v08 */

const v08Cyc = (t: number) => cycles(t, 9, 3, 4, 8, 'seated');
const v08: LessonTimeline = {
  id: 'v08',
  duration: 50,
  cues: () => {
    const reps = [9, 21, 33];
    return [
      { start: 0, end: 4, text: { en: 'Guided practice. Follow along.', fil: 'Gabay na pagsasanay. Sumabay.' } },
      { start: 4, end: 9, text: { en: 'Get comfortable. Empty your bladder first.', fil: 'Pumuwesto nang komportable. Umihi muna.' } },
      ...reps.flatMap((s) => [
        { start: s, end: s + 1.5, text: { en: 'Gently squeeze and lift.', fil: 'Dahan-dahang pisilin at iangat.' } },
        { start: s + 1.5, end: s + 4, text: { en: 'Hold. Keep breathing normally.', fil: 'Hawakan. Patuloy na huminga nang normal.' } },
        { start: s + 4, end: s + 6, text: { en: 'Release completely.', fil: 'Bitawan nang lubos.' } },
        { start: s + 6, end: s + 12, text: { en: 'Relax and rest.', fil: 'Mag-relaks at magpahinga.' } },
      ]),
      { start: 45, end: 50, text: { en: 'Session complete. Start a full guided session from the Train tab.', fil: 'Tapos na ang session. Magsimula ng buong gabay na session sa Train tab.' } },
    ];
  },
  render: (t, { lang }) => {
    const c = v08Cyc(t);
    const o = win(t, 4.2, 51, 0.5);
    const ready = t >= 4 && t < 9;
    const done = t >= 45;
    const kind = ready ? 'ready' : done ? 'complete' : c.phase === 'idle' ? 'ready' : c.phase;
    const color = kind === 'lift' || kind === 'hold' ? C.teal : kind === 'relax' ? C.blue : kind === 'complete' ? 'var(--a-green)' : C.muted;
    const r = 58 + c.e * 34;
    const cx = 230;
    const cy = 170;
    const remaining = ready ? 9 - t : c.remaining;
    const relaxRemaining = c.phase === 'relax' ? c.remaining : 0;
    // For readability, the number shown is the time left in the current breath of the cycle.
    const shown = kind === 'lift' || kind === 'hold' ? Math.ceil(c.phase === 'lift' ? c.remaining + 2.5 : c.remaining) : kind === 'relax' ? Math.ceil(relaxRemaining) : Math.ceil(remaining);
    return {
      art: (
        <>
          <TitleArt t={t} a={0} b={3.6} />
          {o > 0 && (
            <g opacity={o}>
              <circle cx={cx} cy={cy} r={96} fill="none" stroke={C.outline} strokeWidth={2} />
              {!done && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={96}
                  fill="none"
                  stroke={color}
                  strokeWidth={4}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={`${Math.max(0.001, ready ? (t - 4) / 5 : c.progress)} 1`}
                  transform={`rotate(-90 ${cx} ${cy})`}
                />
              )}
              <circle cx={cx} cy={cy} r={58} fill="none" stroke={C.outline} strokeWidth={1.5} strokeDasharray="4 6" />
              <circle cx={cx} cy={cy} r={done ? 70 : r} fill={color} opacity={0.18} />
              <circle cx={cx} cy={cy} r={done ? 70 : r} fill="none" stroke={color} strokeWidth={4} />
              {done && <path d={`M${cx - 22},${cy + 2} L${cx - 6},${cy + 18} L${cx + 26},${cy - 16}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
              <Inset cx={500} cy={150} r={84} anatomy="general" engagement={c.e} glow={c.e} mirror />
            </g>
          )}
        </>
      ),
      text: (
        <>
          {title('08', lang, t, { en: 'Guided Practice', fil: 'Gabay na Pagsasanay' }, { en: 'Three slow repetitions to follow along with', fil: 'Tatlong mabagal na pag-uulit na sasabayan' })}
          {o > 0 && (
            <>
              {!done && (
                <Txt x={cx} y={cy + 14} anchor="middle" size={40} weight={800} display opacity={o}>
                  {String(Math.max(0, shown))}
                </Txt>
              )}
              <Txt x={cx} y={cy - 112} anchor="middle" size={18} weight={800} display color={color} opacity={o}>
                {PHASE_LABEL[kind][lang]}
              </Txt>
              {!ready && !done && c.rep > 0 && (
                <Txt x={cx} y={cy + 124} anchor="middle" size={14} weight={600} color={C.muted} opacity={o}>
                  {lang === 'en' ? `Repetition ${c.rep} of ${c.reps}` : `Ulit ${c.rep} sa ${c.reps}`}
                </Txt>
              )}
              {insetCaption(lang, o)}
            </>
          )}
        </>
      ),
    };
  },
};

export const TIMELINES: Record<LessonId, LessonTimeline> = { v01, v02, v03, v04, v05, v06, v07, v08 };

/** Video file stem for a lesson + anatomy. Anatomy-neutral lessons share one file. */
export function videoStem(id: LessonId, anatomy: Anatomy): string {
  return id === 'v01' || id === 'v02' ? `${id}-${anatomy}` : id;
}

export function cueAt(cues: Cue[], t: number): Cue | undefined {
  return cues.find((c) => t >= c.start && t < c.end);
}

/** WebVTT text for captions (used by the native fullscreen player and exported files). */
export function toVtt(cues: Cue[], lang: Lang): string {
  const ts = (s: number) => {
    const ms = Math.round(s * 1000);
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const sec = Math.floor((ms % 60000) / 1000);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`;
  };
  return 'WEBVTT\n\n' + cues.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text[lang]}\n`).join('\n');
}
