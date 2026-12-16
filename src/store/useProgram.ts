import { useMemo } from 'react';
import { useRecovery, useSessions } from './hooks';
import { completedDays, currentDay } from './progress';
import { useSettings } from './settings';

export function useProgram() {
  const sessions = useSessions();
  const recovery = useRecovery();
  const since = useSettings((s) => s.programStartedAt);
  return useMemo(() => {
    const done = completedDays(sessions, since);
    const cur = currentDay(done);
    return { sessions, recovery, done, current: cur.day, finished: cur.finished };
  }, [sessions, recovery, since]);
}
