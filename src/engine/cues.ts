/**
 * Exercise feedback: soft synthesized tones (Web Audio), local text-to-speech
 * and vibration. Every feature is detected and degrades silently.
 */
import type { Lang } from '../i18n/types';
import { isNative } from '../native/platform';
import { loadNativeVoices, nativeHasLanguage, nativeSpeak, nativeStopSpeech } from '../native/speech';

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call from a user gesture (e.g. the Start button) so browsers allow sound later. */
export function unlockAudio() {
  audio();
  if (!isNative() && speechSupported()) window.speechSynthesis.getVoices();
}

function tone(freqs: number[], dur = 0.22, gap = 0.16, volume = 0.12) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + 0.02;
  freqs.forEach((f, i) => {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = 'sine';
    osc.frequency.value = f;
    const start = t0 + i * gap;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain).connect(a.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  });
}

export type CueKind = 'ready' | 'lift' | 'hold' | 'relax' | 'rest' | 'complete' | 'tick';

export function playTone(kind: CueKind) {
  switch (kind) {
    case 'lift':
      return tone([440, 554]);
    case 'relax':
      return tone([554, 415]);
    case 'rest':
      return tone([392], 0.35);
    case 'complete':
      return tone([523, 659, 784], 0.4, 0.14);
    case 'tick':
      return tone([660], 0.08, 0, 0.05);
    default:
      return undefined;
  }
}

export const vibrationSupported = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

export function vibrate(kind: CueKind) {
  if (!vibrationSupported()) return;
  const pattern: Record<CueKind, number | number[]> = {
    ready: 0,
    lift: [60, 60, 60],
    hold: 0,
    relax: 200,
    rest: [40, 80, 40],
    complete: [80, 60, 80, 60, 160],
    tick: 20,
  };
  const p = pattern[kind];
  if (p) navigator.vibrate(p);
}

const webSpeech = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
export const speechSupported = () => isNative() || webSpeech();
if (isNative()) loadNativeVoices();

const LANG_PREFIXES: Record<Lang, string[]> = { en: ['en'], fil: ['fil', 'tl'] };

function voiceFor(lang: Lang): SpeechSynthesisVoice | undefined {
  if (!webSpeech()) return undefined;
  const voices = window.speechSynthesis.getVoices();
  const wanted = LANG_PREFIXES[lang];
  return voices.find((v) => wanted.some((w) => v.lang.toLowerCase().startsWith(w)));
}

export function hasVoiceFor(lang: Lang): boolean {
  if (isNative()) return nativeHasLanguage(LANG_PREFIXES[lang]);
  return speechSupported() && !!voiceFor(lang);
}

/** Speak a short cue. Falls back to the English text when no Filipino voice exists. */
export function speak(text: { en: string; fil: string }, lang: Lang, rate = 0.95) {
  if (isNative()) {
    const nativeLang: Lang = lang === 'fil' && !nativeHasLanguage(LANG_PREFIXES.fil) ? 'en' : lang;
    nativeSpeak(text[nativeLang], nativeLang === 'fil' ? 'fil-PH' : 'en-US', rate);
    return;
  }
  if (!speechSupported()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const useLang: Lang = lang === 'fil' && !voiceFor('fil') ? 'en' : lang;
  const u = new SpeechSynthesisUtterance(text[useLang]);
  const v = voiceFor(useLang);
  if (v) u.voice = v;
  u.lang = useLang === 'fil' ? 'fil-PH' : 'en-US';
  u.rate = rate;
  u.pitch = 1;
  synth.speak(u);
}

export function stopSpeech() {
  if (isNative()) nativeStopSpeech();
  else if (webSpeech()) window.speechSynthesis.cancel();
}
