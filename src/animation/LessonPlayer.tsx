import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Captions, FileText, Maximize, Minimize, Pause, Play, RotateCcw, Rewind, FastForward, Volume2 } from 'lucide-react';
import type { LessonId } from '../data/lessons';
import { cueAt, TIMELINES, videoStem } from './lessons';
import { LessonFrame } from './Stage';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { useSettings } from '../store/settings';
import { useReducedMotion } from '../lib/useReducedMotion';
import { cx, IconButton, Segmented } from '../components/ui';
import { enterFullscreen, exitFullscreen, fullscreenElement } from '../lib/fullscreen';
import { speak, speechSupported, stopSpeech } from '../engine/cues';
import { formatClock } from '../engine/schedule';
import videos from '../data/videos.json';

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];
const MANIFEST = videos as Record<string, { duration: number }>;

function canPlayVideo(): boolean {
  if (typeof document === 'undefined') return false;
  const v = document.createElement('video');
  return !!(v.canPlayType?.('video/mp4; codecs="avc1.42E01E"') || v.canPlayType?.('video/webm; codecs="vp9"'));
}

/**
 * Plays an animated lesson. Uses the pre-rendered video when it exists and
 * the browser can play it; otherwise (or on request) draws the same timeline live.
 * Text (labels, captions) is always drawn live, in the user's language.
 */
export function LessonPlayer({ id, autoPlay = false }: { id: LessonId; autoPlay?: boolean }) {
  const t = useT();
  const anatomy = useSettings((s) => s.anatomy);
  const reduced = useReducedMotion();
  const tl = TIMELINES[id];
  const cues = useMemo(() => tl.cues(anatomy), [tl, anatomy]);
  const stem = videoStem(id, anatomy);
  const hasVideo = !!MANIFEST[stem] && canPlayVideo();

  const [mode, setMode] = useState<'video' | 'live'>(hasVideo ? 'video' : 'live');
  const [videoFailed, setVideoFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [captions, setCaptions] = useState(true);
  const [transcript, setTranscript] = useState(false);
  const [narrate, setNarrate] = useState(false);
  const [fs, setFs] = useState<'off' | 'native' | 'css'>('off');

  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timeRef = useRef(0);
  const lastCue = useRef<number>(-1);

  const useVideo = mode === 'video' && hasVideo && !videoFailed;

  // Reset when the lesson or anatomy changes.
  useEffect(() => {
    setTime(0);
    timeRef.current = 0;
    setPlaying(false);
    lastCue.current = -1;
  }, [id, stem]);

  // Autoplay (never with reduced motion).
  useEffect(() => {
    if (autoPlay && !reduced) setPlaying(true);
  }, [autoPlay, reduced, id]);

  // Clock: live mode advances by wall time; video mode mirrors the element.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const v = videoRef.current;
    if (useVideo && v) {
      v.playbackRate = rate;
      if (Math.abs(v.currentTime - timeRef.current) > 0.25) v.currentTime = timeRef.current;
      v.play().catch(() => {
        setVideoFailed(true);
      });
    }
    const loop = (now: number) => {
      let next: number;
      if (useVideo && v) next = v.currentTime;
      else next = timeRef.current + ((now - last) / 1000) * rate;
      last = now;
      if (next >= tl.duration) {
        next = tl.duration;
        timeRef.current = next;
        setTime(next);
        setPlaying(false);
        return;
      }
      timeRef.current = next;
      setTime(next);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      if (useVideo && v && !v.paused) v.pause();
    };
  }, [playing, useVideo, rate, tl.duration]);

  // Narration: read each caption aloud when it starts.
  const cue = cueAt(cues, time);
  useEffect(() => {
    if (!narrate || !playing || !cue) return;
    const idx = cues.indexOf(cue);
    if (idx !== lastCue.current) {
      lastCue.current = idx;
      speak(cue.text, t.lang, Math.min(1.2, 0.95 * rate));
    }
  }, [cue, cues, narrate, playing, rate, t.lang]);
  useEffect(() => {
    if (!playing || !narrate) stopSpeech();
  }, [playing, narrate]);
  useEffect(() => () => stopSpeech(), []);

  const seek = useCallback(
    (s: number) => {
      const v = Math.max(0, Math.min(tl.duration, s));
      timeRef.current = v;
      setTime(v);
      lastCue.current = -1;
      if (videoRef.current) videoRef.current.currentTime = v;
    },
    [tl.duration],
  );

  const toggle = useCallback(() => {
    if (!playing && timeRef.current >= tl.duration - 0.05) seek(0);
    setPlaying((p) => !p);
  }, [playing, seek, tl.duration]);

  // Fullscreen tracking.
  useEffect(() => {
    const on = () => {
      const isFs = fullscreenElement() === wrapRef.current;
      setFs((f) => (isFs ? 'native' : f === 'native' ? 'off' : f));
    };
    document.addEventListener('fullscreenchange', on);
    document.addEventListener('webkitfullscreenchange', on);
    return () => {
      document.removeEventListener('fullscreenchange', on);
      document.removeEventListener('webkitfullscreenchange', on);
    };
  }, []);
  const toggleFs = async () => {
    if (fs === 'native') return exitFullscreen();
    if (fs === 'css') return setFs('off');
    const ok = wrapRef.current ? await enterFullscreen(wrapRef.current) : false;
    if (!ok) setFs('css');
  };

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input,select,button')) {
      if (e.key !== 'Escape') return;
    }
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      toggle();
    } else if (e.key === 'ArrowLeft') seek(timeRef.current - 5);
    else if (e.key === 'ArrowRight') seek(timeRef.current + 5);
    else if (e.key === 'Escape' && fs === 'css') setFs('off');
  };

  const ctx = { anatomy, lang: t.lang };
  const base = './media/' + stem;

  return (
    <div
      ref={wrapRef}
      onKeyDown={onKey}
      role="region"
      aria-label={t(UI.lesson.player)}
      className={cx('k-player bg-surface', fs === 'off' && 'rounded-[var(--radius-card)] border border-line p-2.5 sm:p-3', fs === 'css' && 'fixed inset-0 z-[60] flex flex-col overflow-auto p-3', fs === 'native' && 'flex flex-col justify-center p-4')}
    >
      <div className="k-stage relative aspect-video w-full overflow-hidden rounded-[var(--radius-control)] border border-line bg-[var(--a-paper)]">
        {useVideo ? (
          <>
            <video
              ref={videoRef}
              key={stem}
              className="absolute inset-0 h-full w-full"
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              onError={() => setVideoFailed(true)}
              onEnded={() => setPlaying(false)}
            >
              <source src={base + '.mp4'} type="video/mp4" />
              <source src={base + '.webm'} type="video/webm" />
              <track kind="captions" srcLang="en" label="English" src={`./captions/${stem}.en.vtt`} />
              <track kind="captions" srcLang="fil" label="Filipino" src={`./captions/${stem}.fil.vtt`} />
            </video>
            <LessonFrame id={id} t={time} ctx={ctx} layer="text" className="absolute inset-0 h-full w-full" />
          </>
        ) : (
          <LessonFrame id={id} t={time} ctx={ctx} layer="all" className="absolute inset-0 h-full w-full" />
        )}

        {captions && cue && (playing || time > 0) && (
          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center px-3">
            <p className="max-w-[88%] rounded-lg bg-[#102a38]/88 px-3 py-1.5 text-center text-[clamp(0.78rem,2.6vw,1.05rem)] leading-snug font-medium text-white" aria-hidden="true">
              {cue.text[t.lang]}
            </p>
          </div>
        )}

        {!playing && time === 0 && (
          <button
            type="button"
            onClick={toggle}
            className="absolute inset-0 flex items-end justify-end bg-transparent p-3 sm:p-4"
            aria-label={t(UI.lesson.play)}
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-ink shadow-lg">
              <Play size={28} fill="currentColor" aria-hidden />
            </span>
          </button>
        )}
      </div>

      {/* Live region for screen readers: current caption */}
      <p className="sr-only" aria-live="polite">
        {playing && cue ? cue.text[t.lang] : ''}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-1">
        <IconButton label={playing ? t(UI.lesson.pause) : t(UI.lesson.play)} onClick={toggle} className="bg-primary text-primary-ink hover:bg-primary">
          {playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
        </IconButton>
        <IconButton label={t(UI.lesson.back5)} onClick={() => seek(time - 5)}>
          <Rewind size={19} />
        </IconButton>
        <IconButton label={t(UI.lesson.fwd5)} onClick={() => seek(time + 5)}>
          <FastForward size={19} />
        </IconButton>
        <IconButton
          label={t(UI.lesson.replay)}
          onClick={() => {
            seek(0);
            setPlaying(true);
          }}
        >
          <RotateCcw size={19} />
        </IconButton>
        <span className="tabular ml-1 text-sm text-muted">
          {formatClock(time)} / {formatClock(tl.duration)}
        </span>
        <div className="ml-auto flex items-center gap-0.5">
          <label className="sr-only" htmlFor={`speed-${id}`}>
            {t(UI.lesson.speed)}
          </label>
          <select
            id={`speed-${id}`}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            title={t(UI.lesson.speed)}
            className="tabular h-9 rounded-lg border border-line bg-surface px-2 text-sm font-semibold"
          >
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>
          <IconButton label={t(UI.lesson.captions)} aria-pressed={captions} onClick={() => setCaptions((c) => !c)} className={captions ? 'text-primary' : 'text-muted'}>
            <Captions size={20} />
          </IconButton>
          {speechSupported() && (
            <IconButton label={t(UI.lesson.narration)} aria-pressed={narrate} onClick={() => setNarrate((n) => !n)} className={narrate ? 'text-primary' : 'text-muted'}>
              <Volume2 size={20} />
            </IconButton>
          )}
          <IconButton label={t(UI.lesson.transcript)} aria-pressed={transcript} onClick={() => setTranscript((x) => !x)} className={transcript ? 'text-primary' : 'text-muted'}>
            <FileText size={20} />
          </IconButton>
          <IconButton label={fs !== 'off' ? t(UI.lesson.exitFullscreen) : t(UI.lesson.fullscreen)} onClick={toggleFs}>
            {fs !== 'off' ? <Minimize size={20} /> : <Maximize size={20} />}
          </IconButton>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={tl.duration}
        step={0.1}
        value={time}
        onChange={(e) => seek(Number(e.target.value))}
        aria-label={t(UI.lesson.seek)}
        aria-valuetext={`${formatClock(time)} / ${formatClock(tl.duration)}`}
        className="mt-1 h-2 w-full cursor-pointer accent-[var(--k-primary)]"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        {hasVideo && (
          <div className="w-56">
            <Segmented
              label={t(UI.lesson.modeHelp)}
              hideLabel
              value={useVideo ? 'video' : 'live'}
              onChange={(m) => {
                setVideoFailed(false);
                setMode(m);
              }}
              options={[
                { id: 'video', label: t(UI.lesson.modeVideo) },
                { id: 'live', label: t(UI.lesson.modeLive) },
              ]}
            />
          </div>
        )}
        <p className="text-xs leading-snug text-muted sm:max-w-sm">{t(UI.lesson.illustration)}</p>
      </div>
      {videoFailed && <p className="mt-2 text-sm text-muted">{t(UI.lesson.videoFallback)}</p>}
      {reduced && time === 0 && <p className="mt-2 text-sm text-muted">{t(UI.lesson.reducedMotion)}</p>}

      {transcript && (
        <section aria-label={t(UI.lesson.transcript)} className="mt-4 rounded-[var(--radius-control)] border border-line">
          <h3 className="border-b border-line px-4 py-2.5 text-sm font-bold">{t(UI.lesson.transcript)}</h3>
          <ol className="max-h-72 overflow-auto py-1">
            {cues.map((c, i) => {
              const active = cue === c;
              return (
                <li key={i}>
                  <button type="button" onClick={() => seek(c.start + 0.01)} className={cx('flex w-full gap-3 px-4 py-2 text-left text-sm hover:bg-surface-2', active && 'bg-primary-soft')}>
                    <span className="tabular shrink-0 text-muted">{formatClock(c.start)}</span>
                    <span>{c.text[t.lang]}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}
