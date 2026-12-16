import type { L } from '../i18n/types';
import type { PhaseKind, Position } from '../engine/schedule';

export const PHASE_LABEL: Record<PhaseKind, L> = {
  ready: { en: 'GET READY', fil: 'MAGHANDA' },
  lift: { en: 'GENTLY LIFT', fil: 'DAHAN-DAHANG IANGAT' },
  hold: { en: 'HOLD', fil: 'HAWAKAN' },
  relax: { en: 'FULLY RELAX', fil: 'LUBOS NA MAG-RELAKS' },
  rest: { en: 'REST', fil: 'PAHINGA' },
  complete: { en: 'COMPLETE', fil: 'TAPOS NA' },
};

/** Spoken cues. Short, calm, and never urging more effort. */
export const VOICE: Record<'ready' | 'lift' | 'hold' | 'relax' | 'rest' | 'complete' | 'relaxBreath' | 'paused', L> = {
  ready: { en: 'Get comfortable.', fil: 'Pumuwesto nang komportable.' },
  lift: { en: 'Gently squeeze and lift.', fil: 'Dahan-dahang pisilin at iangat.' },
  hold: { en: 'Keep breathing normally.', fil: 'Patuloy na huminga nang normal.' },
  relax: { en: 'Release completely.', fil: 'Bitawan nang lubos.' },
  rest: { en: 'Relax and rest.', fil: 'Mag-relaks at magpahinga.' },
  complete: { en: 'Session complete.', fil: 'Tapos na ang session.' },
  relaxBreath: { en: 'Breathe gently and let everything soften.', fil: 'Huminga nang banayad at hayaang lumambot ang lahat.' },
  paused: { en: 'Paused.', fil: 'Naka-pause.' },
};

export const PHASE_HINT: Record<PhaseKind, L> = {
  ready: { en: 'Get comfortable and breathe normally.', fil: 'Pumuwesto nang komportable at huminga nang normal.' },
  lift: { en: 'Squeeze and lift inward and upward.', fil: 'Pisilin at iangat papasok at pataas.' },
  hold: { en: 'Hold softly. Keep breathing.', fil: 'Hawakan nang banayad. Patuloy na huminga.' },
  relax: { en: 'Let go completely.', fil: 'Bitawan nang lubos.' },
  rest: { en: 'Rest. Change position if needed.', fil: 'Magpahinga. Magpalit ng posisyon kung kailangan.' },
  complete: { en: 'Well done.', fil: 'Mahusay.' },
};

export const POSITION_LABEL: Record<Position, L> = {
  lying: { en: 'Lying down', fil: 'Nakahiga' },
  seated: { en: 'Seated', fil: 'Nakaupo' },
  standing: { en: 'Standing', fil: 'Nakatayo' },
};
