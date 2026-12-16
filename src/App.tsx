import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { useRoute } from './app/router';
import { useSettings } from './store/settings';
import { useDocumentSettings, useReminderScheduler } from './app/effects';
import { UpdatePrompt } from './app/UpdatePrompt';
import { useReducedMotion } from './lib/useReducedMotion';
import { HomeScreen } from './screens/Home';
import { ProgramScreen } from './screens/Program';
import { DayScreen } from './screens/Day';
import { TrainScreen } from './screens/Train';
import { BuilderScreen } from './screens/Builder';
import { PlayerScreen } from './screens/Player';
import { DoneScreen } from './screens/Done';
import { FinishScreen } from './screens/Finish';
import { ProgressScreen } from './screens/Progress';
import { LearnScreen, ArticleScreen, LessonScreen, ReferencesScreen } from './screens/Learn';
import { SettingsScreen, InfoScreen } from './screens/Settings';
import { OnboardingScreen } from './screens/Onboarding';
import { NotFound } from './screens/NotFound';
import { isNative } from './native/platform';


function Routes() {
  const { parts, query } = useRoute();
  const onboarded = useSettings((s) => s.onboarded);
  const [a, b] = parts;

  // Info pages stay reachable before onboarding (privacy, disclaimer, safety).
  if (!onboarded && !(a === 'settings' && b)) return <OnboardingScreen />;

  switch (a) {
    case undefined:
      return <HomeScreen />;
    case 'onboarding':
      return <OnboardingScreen />;
    case 'program':
      return <ProgramScreen />;
    case 'day':
      return <DayScreen n={Number(b)} />;
    case 'train':
      return <TrainScreen />;
    case 'builder':
      return <BuilderScreen />;
    case 'play':
      return <PlayerScreen query={query} />;
    case 'done':
      return <DoneScreen id={Number(b)} />;
    case 'finish':
      return <FinishScreen />;
    case 'progress':
      return <ProgressScreen />;
    case 'learn':
      if (b === 'references') return <ReferencesScreen />;
      return b ? <ArticleScreen id={b} /> : <LearnScreen />;
    case 'lesson':
      return <LessonScreen id={b ?? ''} />;
    case 'settings':
      return b ? <InfoScreen page={b} /> : <SettingsScreen />;
    default:
      return <NotFound />;
  }
}

export function App() {
  useDocumentSettings();
  useReminderScheduler();
  const reduced = useReducedMotion();
  const { path } = useRoute();
  useEffect(() => {
    // New page: start at the top and move focus to the main heading for screen readers.
    window.scrollTo(0, 0);
    const h = document.querySelector<HTMLElement>('main h1, [data-autofocus]');
    if (h) {
      if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
    }
  }, [path]);
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <Routes />
      {!isNative() && <UpdatePrompt />}
    </MotionConfig>
  );
}
