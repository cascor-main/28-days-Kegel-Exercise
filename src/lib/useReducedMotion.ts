import { useSyncExternalStore } from 'react';
import { useSettings } from '../store/settings';

const query = '(prefers-reduced-motion: reduce)';
function subscribe(cb: () => void) {
  const m = window.matchMedia?.(query);
  m?.addEventListener('change', cb);
  return () => m?.removeEventListener('change', cb);
}
const systemPref = () => !!window.matchMedia?.(query).matches;

/** True when motion should be reduced, combining the in-app setting with the OS preference. */
export function useReducedMotion(): boolean {
  const pref = useSettings((s) => s.reducedMotion);
  const sys = useSyncExternalStore(subscribe, systemPref, () => false);
  return pref === 'on' || (pref === 'system' && sys);
}
