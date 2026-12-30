import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Hand, Pause, Play, Square, Vibrate, VibrateOff, Volume2, VolumeX, Mic, MicOff, Coffee, Timer } from 'lucide-react';
import { buildPhases, clockElapsed, clockPause, clockStart, countContractions, engagementFor, formatClock, newClock, stateAt, totalDurationMs, type ClockState, type Phase, type PhaseKind, type SessionPlan } from '../engine/schedule';
import { PHASE_HINT, PHASE_LABEL, POSITION_LABEL, VOICE } from '../data/phases';
import { getDay } from '../data/program';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { useSettings } from '../store/settings';
import { db, dateKey, type SessionKind } from '../store/db';
import { clearActive, loadActive, saveActive } from '../store/active';
import { planFor } from '../store/plans';
import { navigate } from '../app/router';
import { playTone, speak, stopSpeech, unlockAudio, vibrate, vibrationSupported, speechSupported } from '../engine/cues';
import { Button, cx, Dialog, IconButton } from '../components/ui';
import { DEMO_VIEWBOX, ExerciseDemo, naturalBreath } from '../animation/ExerciseDemo';
import { useReducedMotion } from '../lib/useReducedMotion';

interface Setup {
  source: SessionKind;
  day: number | null;
  plan: SessionPlan;
  resumeMs: number;
  startedAt: string;
}

function useSetup(query: URLSearchParams): Setup | null {
  const s = useSettings();
  return useMemo(() => {
    if (query.get('resume')) {
      const a = loadActive();
      if (!a) return null;
      return { source: a.source, day: a.day, plan: a.plan, resumeMs: a.elapsedMs, startedAt: a.startedAt };
    }
    const source = (query.get('src') as SessionKind) || 'program';
    const day = query.get('day') ? Number(query.get('day')) : null;
    if (source === 'program' && (!day || !getDay(day))) return null;
    return { source, day, plan: planFor(source, day, s.dayPrefs, s.builder, s.position), resumeMs: 0, startedAt: new Date().toISOString() };
    // Settings are read once when the session is created.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.toString()]);
}

const PHASE_ICON: Record<PhaseKind, typeof ArrowUp> = { ready: Hand, lift: ArrowUp, hold: Timer, relax: ArrowDown, rest: Coffee, complete: Check };
const phaseColor = (k: PhaseKind) => (k === 'lift' || k === 'hold' ? 'var(--k-primary)' : k === 'relax' ? 'var(--k-blue)' : k === 'complete' ? 'var(--k-success)' : 'var(--k-neutral)');

/** Countdown for the whole squeeze (lift + hold), otherwise the phase itself. */
function displayRemaining(phases: Phase[], index: number, phaseRemaining: number): number {
  const p = phases[index]!;
  const next = phases[index + 1];
  if (p.kind === 'lift' && next?.kind === 'hold' && next.rep === p.rep && next.blockIndex === p.blockIndex) return phaseRemaining + next.duration;
  return phaseRemaining;
}

export function PlayerScreen({ query }: { query: URLSearchParams }) {
  const setup = useSetup(query);
  const t = useT();
  if (!setup) {
    return (
      <div className="mx-auto max-w-md p-6">
        <p className="mb-4">{t(UI.progress.empty)}</p>
        <Button onClick={() => navigate('/', { replace: true })}>{t(UI.complete.home)}</Button>
      </div>
    );
  }
  return <Session setup={setup} />;
}

function Session({ setup }: { setup: Setup }) {
  const t = useT();
  const settings = useSettings();
  const reduced = useReducedMotion();
  const isCustom = setup.source === 'custom';
  const [sound, setSound] = useState(settings.sound);
  const [voice, setVoice] = useState(isCustom ? settings.builder.voice : settings.voice);
  const [vib, setVib] = useState(isCustom ? settings.builder.vibration : settings.vibration);

  const phases = useMemo(() => buildPhases(setup.plan), [setup.plan]);
  const total = totalDurationMs(phases);
  const totalReps = countContractions(setup.plan);
  const blocks = setup.plan.blocks.length;

  const [clock, setClock] = useState<ClockState>(() => ({ ...newClock(), accumulatedMs: setup.resumeMs }));
  const [now, setNow] = useState(() => performance.now());
  const [hiddenPause, setHiddenPause] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const finished = useRef(false);
  const lastIndex = useRef(-1);
  const clockRef = useRef(clock);
  clockRef.current = clock;

  const elapsed = clockElapsed(clock, now);
  const st = stateAt(phases, elapsed);
  const kind = st.phase.kind;

  const persist = useCallback(
    (ms: number) => {
      if (finished.current) return;
      saveActive({ source: setup.source, day: setup.day, plan: setup.plan, elapsedMs: ms, startedAt: setup.startedAt, savedAt: new Date().toISOString() });
    },
    [setup],
  );

  // Animation/timer loop. Elapsed time is always derived from timestamps, so frames can be dropped without drift.
  useEffect(() => {
    if (!clock.running) return;
    let raf = 0;
    const tick = () => {
      setNow(performance.now());
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Fallback tick in case rAF is throttled while still visible.
    const iv = window.setInterval(() => setNow(performance.now()), 250);
    const save = window.setInterval(() => persist(clockElapsed(clockRef.current, performance.now())), 5000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(iv);
      clearInterval(save);
    };
  }, [clock.running, persist]);

  const pause = useCallback(
    (fromHidden = false) => {
      const n = performance.now();
      setClock((c) => {
        const p = clockPause(c, n);
        persist(p.accumulatedMs);
        return p;
      });
      setNow(n);
      stopSpeech();
      if (fromHidden) setHiddenPause(true);
    },
    [persist],
  );

  const resume = () => {
    unlockAudio();
    setHiddenPause(false);
    lastIndex.current = -1; // re-announce the current phase
    const n = performance.now();
    setNow(n);
    setClock((c) => clockStart(c, n));
  };

  // Pause safely whenever the app is hidden or interrupted. No cues ever play in the background.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden' && clockRef.current.running) pause(true);
    };
    const onPageHide = () => {
      if (clockRef.current.running) pause(true);
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [pause]);

  // Save progress if the user navigates away mid-session.
  useEffect(
    () => () => {
      stopSpeech();
      if (!finished.current) {
        const ms = clockElapsed(clockRef.current, performance.now());
        if (ms > 0) persist(ms);
      }
    },
    [persist],
  );

  const finish = useCallback(
    async (completed: boolean, elapsedMs: number) => {
      if (finished.current) return;
      finished.current = true;
      clearActive();
      stopSpeech();
      const done = stateAt(phases, elapsedMs);
      const contractions = completed ? totalReps : Math.max(0, done.phase.repOverall - (done.phase.kind === 'lift' || done.phase.kind === 'hold' ? 1 : 0));
      const now = new Date();
      if (elapsedMs < 15000 && !completed) {
        navigate('/', { replace: true });
        return;
      }
      const id = await db.sessions.add({
        startedAt: setup.startedAt,
        endedAt: now.toISOString(),
        dateKey: dateKey(now),
        day: setup.day,
        kind: setup.source,
        plannedSec: Math.round(total / 1000),
        activeSec: Math.round(elapsedMs / 1000),
        completed,
        contractions,
      });
      navigate(`/done/${id}`, { replace: true });
    },
    [phases, setup, total, totalReps],
  );

  // Phase-change cues (only while running and visible).
  useEffect(() => {
    if (!clock.running) return;
    if (st.done) {
      if (sound) playTone('complete');
      if (vib) vibrate('complete');
      if (voice) speak(VOICE.complete, t.lang);
      void finish(true, total);
      return;
    }
    if (st.index === lastIndex.current) return;
    lastIndex.current = st.index;
    const p = st.phase;
    const relaxBlock = p.blockKind === 'relaxation';
    const cue: keyof typeof VOICE | null =
      p.kind === 'ready' ? 'ready' : p.kind === 'lift' ? 'lift' : p.kind === 'hold' ? (p.duration >= 2500 ? 'hold' : null) : p.kind === 'relax' ? (relaxBlock ? (p.rep === 1 ? 'relaxBreath' : null) : 'relax') : p.kind === 'rest' ? 'rest' : null;
    if (sound && !(relaxBlock && p.rep > 1)) {
      if (p.kind === 'lift' || p.kind === 'relax' || p.kind === 'rest') playTone(relaxBlock ? 'rest' : p.kind);
    }
    if (vib && !relaxBlock && (p.kind === 'lift' || p.kind === 'relax' || p.kind === 'rest')) vibrate(p.kind);
    if (voice && cue) speak(VOICE[cue], t.lang);
  }, [clock.running, st.index, st.done, st.phase, sound, vib, voice, t.lang, finish, total]);

  // Start automatically once (the user just pressed Start), except when resuming a saved session.
  useEffect(() => {
    if (setup.resumeMs === 0) resume();
    else setHiddenPause(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestStop = () => {
    if (clock.running) pause();
    setConfirmStop(true);
  };

  /* ---------- visuals ---------- */
  const relaxBlock = st.phase.blockKind === 'relaxation';
  // Relaxation blocks never show a contraction.
  const e = relaxBlock ? 0 : engagementFor(kind, st.phaseElapsed, st.phase.duration);
  const breathPhase = relaxBlock && kind === 'relax' ? st.phaseElapsed / Math.max(1, st.phase.duration) : 0;
  const breathIn = breathPhase < 0.4;
  const breathAmt = relaxBlock && kind === 'relax' ? (breathIn ? Math.sin((breathPhase / 0.4) * (Math.PI / 2)) : Math.cos(((breathPhase - 0.4) / 0.6) * (Math.PI / 2))) : 0;
  const level = relaxBlock ? breathAmt : e;
  const color = relaxBlock && kind === 'relax' ? 'var(--k-blue)' : phaseColor(kind);
  const remaining = displayRemaining(phases, st.index, st.phaseRemaining) / 1000;
  const Icon = PHASE_ICON[kind];
  const title = setup.source === 'program' && setup.day ? `${t(UI.common.dayN, { n: setup.day })} · ${t(getDay(setup.day)!.title)}` : t(setup.source === 'custom' ? UI.player.custom : setup.source === 'relaxation' ? UI.player.relaxation : UI.player.maintenance);
  const hint = relaxBlock && kind === 'relax' ? t(breathIn ? UI.player.breatheIn : UI.player.breatheOut) : t(PHASE_HINT[kind]);
  const nextBlock = kind === 'rest' ? setup.plan.blocks[st.phase.blockIndex] : undefined;
  const prevBlock = kind === 'rest' ? setup.plan.blocks[st.phase.blockIndex - 1] : undefined;
  const positionChange = nextBlock && prevBlock && nextBlock.position !== prevBlock.position;

  const R = 120;
  const discR = reduced ? R * 0.72 : R * (0.5 + 0.38 * Math.max(0, level));
  const arcC = 2 * Math.PI * (R + 14);
  const phaseFrac = st.phase.duration ? st.phaseElapsed / st.phase.duration : 1;

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="safe-top flex items-center gap-2 px-3 pt-2 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-muted">{title}</p>
        </div>
        <IconButton label={`${t(UI.player.sound)}: ${sound ? t(UI.common.on) : t(UI.common.off)}`} aria-pressed={sound} onClick={() => setSound((v) => !v)}>
          {sound ? <Volume2 size={20} /> : <VolumeX size={20} className="text-muted" />}
        </IconButton>
        {speechSupported() && (
          <IconButton label={`${t(UI.player.voice)}: ${voice ? t(UI.common.on) : t(UI.common.off)}`} aria-pressed={voice} onClick={() => setVoice((v) => !v)}>
            {voice ? <Mic size={20} /> : <MicOff size={20} className="text-muted" />}
          </IconButton>
        )}
        {vibrationSupported() && (
          <IconButton label={`${t(UI.player.vibration)}: ${vib ? t(UI.common.on) : t(UI.common.off)}`} aria-pressed={vib} onClick={() => setVib((v) => !v)}>
            {vib ? <Vibrate size={20} /> : <VibrateOff size={20} className="text-muted" />}
          </IconButton>
        )}
      </header>

      {/* overall progress */}
      <div className="px-4 pt-2 sm:px-6">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label={t(UI.player.overall)} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(st.progress * 100)}>
          <div className="h-full rounded-full bg-primary" style={{ width: `${st.progress * 100}%` }} />
        </div>
        <div className="mt-1.5 flex justify-between text-sm text-muted">
          <span className="tabular">{t(UI.player.left, { t: formatClock(st.totalRemaining / 1000) })}</span>
          {blocks > 1 && <span>{t(UI.player.part, { n: st.phase.blockIndex + 1, m: blocks })}</span>}
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-4 px-4 py-4 lg:flex-row lg:gap-12">
        <div className="grid w-full max-w-md grid-cols-[auto_1fr] items-center gap-x-4 lg:flex lg:max-w-none lg:w-auto lg:flex-col lg:items-center">
          <div className="col-start-2 row-start-1 flex items-center gap-2 self-end lg:mb-3" style={{ color }}>
            <Icon size={26} strokeWidth={2.5} aria-hidden />
            <h1 className="font-display text-[clamp(1.2rem,5.4vw,2.1rem)] leading-tight font-extrabold tracking-wide" aria-live="assertive">
              {t(PHASE_LABEL[kind])}
            </h1>
          </div>

          <svg viewBox="-150 -150 300 300" className="col-start-1 row-span-3 row-start-1 w-[min(34vw,140px)] lg:w-[300px]" role="timer" aria-label={t(UI.player.timerLabel, { phase: t(PHASE_LABEL[kind]), s: Math.ceil(remaining) })}>
            <circle r={R + 14} fill="none" stroke="var(--k-surface-2)" strokeWidth={8} />
            <circle
              r={R + 14}
              fill="none"
              stroke={color}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={arcC}
              strokeDashoffset={arcC * phaseFrac}
              transform="rotate(-90)"
            />
            <circle r={R * 0.5} fill="none" stroke="var(--k-line)" strokeWidth={1.5} strokeDasharray="3 6" />
            <circle r={discR} fill={color} opacity={reduced ? 0.15 + 0.4 * Math.max(0, level) : 0.2} />
            <circle r={discR} fill="none" stroke={color} strokeWidth={kind === 'relax' ? 3 : 5} strokeDasharray={kind === 'relax' ? '10 7' : kind === 'ready' || kind === 'rest' ? '2 8' : undefined} strokeLinecap="round" />
            <text y={22} textAnchor="middle" className="tabular" fontFamily="var(--font-display)" fontWeight={800} fontSize={64} fill="var(--k-text)">
              {kind === 'complete' ? '✓' : Math.max(0, Math.ceil(remaining - 0.001))}
            </text>
          </svg>

          <p className="col-start-2 mt-1 max-w-xs text-[1.05rem] text-ink lg:mt-3 lg:text-center">{hint}</p>
          <p className="col-start-2 mt-1 self-start text-sm font-semibold text-muted lg:self-center lg:text-center">
            {relaxBlock
              ? st.phase.rep > 0 && t(UI.player.breath, { n: st.phase.rep, m: st.phase.repsInBlock })
              : st.phase.rep > 0
                ? t(UI.player.rep, { n: st.phase.repOverall, m: totalReps })
                : positionChange
                  ? t(UI.player.nextPosition, { position: t(POSITION_LABEL[nextBlock!.position]) })
                  : ' '}
          </p>
        </div>

        {/* Live, animated demonstration synced to the timer: the person, and the pelvic floor lifting and letting go. */}
        {(['tall', 'wide'] as const).map((layout) => (
          <svg
            key={layout}
            viewBox={DEMO_VIEWBOX[layout]}
            className={cx('k-stage w-full rounded-[var(--radius-card)] bg-[var(--a-paper)]', layout === 'tall' ? 'max-w-[420px] lg:hidden' : 'hidden max-w-[560px] lg:block')}
            aria-hidden="true"
          >
            <ExerciseDemo
              layout={layout}
              pose={st.phase.position}
              anatomy={settings.anatomy}
              lift={relaxBlock ? -0.15 * breathAmt : e}
              breath={relaxBlock && kind === 'relax' ? breathAmt * 2 - 1 : naturalBreath(elapsed / 1000)}
              motion={!relaxBlock && kind === 'lift' ? 'up' : !relaxBlock && kind === 'relax' && st.phaseElapsed < 1600 ? 'down' : 'none'}
              t={reduced ? 0 : elapsed / 1000}
            />
          </svg>
        ))}
      </main>

      {hiddenPause && !clock.running && (
        <p role="status" className="mx-auto mb-2 max-w-md rounded-lg bg-blue-soft px-4 py-2 text-center text-sm">
          {t(UI.player.pausedHidden)}
        </p>
      )}
      {!hiddenPause && !clock.running && !finished.current && (
        <p role="status" className="sr-only">
          {t(UI.player.paused)}
        </p>
      )}

      <footer className="safe-bottom border-t border-line bg-surface px-4 py-3">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <Button variant="secondary" size="lg" onClick={requestStop} icon={<Square size={18} fill="currentColor" />} className="flex-1 border-warn/40 px-3 leading-tight text-warn">
            {t(UI.player.stopShort)}
          </Button>
          <Button size="lg" onClick={() => (clock.running ? pause() : resume())} icon={clock.running ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />} className="flex-1">
            {clock.running ? t(UI.player.pause) : t(UI.player.resume)}
          </Button>
        </div>
        <p className="mt-2 text-center text-xs text-muted">{t(UI.player.stopIfPain)}</p>
      </footer>

      <Dialog
        open={confirmStop}
        onClose={() => setConfirmStop(false)}
        title={t(UI.player.stopTitle)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmStop(false)}>
              {t(UI.player.keepGoing)}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmStop(false);
                void finish(false, clockElapsed(clock, performance.now()));
              }}
            >
              {t(UI.player.endSession)}
            </Button>
          </>
        }
      >
        <p>{t(UI.player.stopBody)}</p>
      </Dialog>
    </div>
  );
}
