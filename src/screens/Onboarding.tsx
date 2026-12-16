import { useState, type ReactNode } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { navigate } from '../app/router';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { LANGS } from '../i18n/types';
import { POSITION_LABEL } from '../data/phases';
import { Button, IconButton, Segmented, Toggle, cx } from '../components/ui';
import { BrandMark } from '../components/Brand';
import { WelcomeFigure } from '../components/Illustrations';
import { SafetyList } from '../components/SafetyList';
import { useSettings, type Experience } from '../store/settings';
import type { Anatomy } from '../animation/art';
import type { Position } from '../engine/schedule';
import { requestNotificationPermission } from '../engine/reminders';
import { speechSupported, vibrationSupported } from '../engine/cues';

const STEPS = 5;
/** Survives a trip to the privacy or disclaimer page and back. */
const memo = { step: 1, quick: false };

function Choice({ selected, onSelect, title, desc }: { selected: boolean; onSelect: () => void; title: string; desc: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cx(
        'flex w-full items-center gap-3 rounded-[var(--radius-control)] border-2 px-4 py-3.5 text-left transition-colors',
        selected ? 'border-primary bg-primary-soft' : 'border-line bg-surface hover:bg-surface-2',
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{title}</span>
        <span className="block text-sm text-muted">{desc}</span>
      </span>
      <span className={cx('flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2', selected ? 'border-primary bg-primary text-primary-ink' : 'border-line')} aria-hidden>
        {selected && <Check size={14} />}
      </span>
    </button>
  );
}

function Frame({ step, onBack, children, footer }: { step: number; onBack?: () => void; children: ReactNode; footer: ReactNode }) {
  const t = useT();
  return (
    <div className="safe-top mx-auto flex min-h-dvh max-w-lg flex-col px-5 pb-6">
      <div className="flex h-14 items-center gap-2">
        {onBack ? (
          <IconButton label={t(UI.common.back)} onClick={onBack} className="-ml-2">
            <ArrowLeft size={22} />
          </IconButton>
        ) : (
          <BrandMark size={30} />
        )}
        {step > 1 && (
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-muted tabular">{t(UI.onboarding.step, { n: step, m: STEPS })}</span>
            <div className="flex gap-1" aria-hidden>
              {Array.from({ length: STEPS }, (_, i) => (
                <span key={i} className={cx('h-1.5 w-5 rounded-full', i < step ? 'bg-primary' : 'bg-surface-2')} />
              ))}
            </div>
          </div>
        )}
      </div>
      <AnimatePresence mode="wait">
        <motion.main
          key={step}
          id="main"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.2 }}
          className="flex-1"
        >
          {children}
        </motion.main>
      </AnimatePresence>
      <div className="safe-bottom mt-6 grid gap-2">{footer}</div>
    </div>
  );
}

export function OnboardingScreen() {
  const t = useT();
  const s = useSettings();
  const set = s.set;
  const [step, setStepState] = useState(memo.step);
  const [quick, setQuickState] = useState(memo.quick);
  const setStep = (n: number) => {
    memo.step = n;
    setStepState(n);
  };
  const setQuick = (q: boolean) => {
    memo.quick = q;
    setQuickState(q);
  };
  const [notif, setNotif] = useState<string | null>(null);

  const finish = () => {
    memo.step = 1;
    set({ onboarded: true });
    navigate('/day/1', { replace: true });
  };

  if (step === 1) {
    return (
      <Frame
        step={1}
        footer={
          <>
            <Button size="lg" block onClick={() => setStep(2)}>
              {t(UI.onboarding.getStarted)}
            </Button>
            <Button
              size="lg"
              block
              variant="ghost"
              onClick={() => {
                setQuick(true);
                setStep(5);
              }}
            >
              {t(UI.onboarding.continueWithout)}
            </Button>
            <p className="text-center text-xs text-muted">{t(UI.onboarding.continueWithoutHint)}</p>
          </>
        }
      >
        <div className="k-stage mx-auto my-4 w-full max-w-[17rem] rounded-[var(--radius-card)] bg-[var(--a-paper)] p-3">
          <WelcomeFigure className="w-full" />
        </div>
        <h1 className="text-[1.9rem] leading-tight font-extrabold">{t(UI.onboarding.welcomeTitle)}</h1>
        <p className="mt-3 leading-relaxed text-muted">{t(UI.onboarding.welcomeBody)}</p>
        <div className="mt-5">
          <Segmented label={t(UI.settings.language)} value={s.language} onChange={(v) => set({ language: v })} options={LANGS.map((l) => ({ id: l.id, label: l.label }))} />
        </div>
      </Frame>
    );
  }

  if (step === 2) {
    const opts: { id: Anatomy; title: typeof UI.onboarding.male; desc: typeof UI.onboarding.maleDesc }[] = [
      { id: 'male', title: UI.onboarding.male, desc: UI.onboarding.maleDesc },
      { id: 'female', title: UI.onboarding.female, desc: UI.onboarding.femaleDesc },
      { id: 'general', title: UI.onboarding.general, desc: UI.onboarding.generalDesc },
    ];
    return (
      <Frame step={2} onBack={() => setStep(1)} footer={<Button size="lg" block onClick={() => setStep(3)}>{t(UI.common.continue)}</Button>}>
        <h1 className="text-2xl font-extrabold">{t(UI.onboarding.guideTitle)}</h1>
        <p className="mt-2 mb-5 text-muted">{t(UI.onboarding.guideBody)}</p>
        <div className="grid gap-2" role="radiogroup" aria-label={t(UI.onboarding.guideTitle)}>
          {opts.map((o) => (
            <Choice key={o.id} selected={s.anatomy === o.id} onSelect={() => set({ anatomy: o.id })} title={t(o.title)} desc={t(o.desc)} />
          ))}
        </div>
      </Frame>
    );
  }

  if (step === 3) {
    const opts: { id: Experience; title: typeof UI.onboarding.beginner; desc: typeof UI.onboarding.beginnerDesc }[] = [
      { id: 'beginner', title: UI.onboarding.beginner, desc: UI.onboarding.beginnerDesc },
      { id: 'some', title: UI.onboarding.some, desc: UI.onboarding.someDesc },
      { id: 'experienced', title: UI.onboarding.experienced, desc: UI.onboarding.experiencedDesc },
    ];
    return (
      <Frame step={3} onBack={() => setStep(2)} footer={<Button size="lg" block onClick={() => setStep(4)}>{t(UI.common.continue)}</Button>}>
        <h1 className="text-2xl font-extrabold">{t(UI.onboarding.levelTitle)}</h1>
        <p className="mt-2 mb-5 text-muted">{t(UI.onboarding.levelBody)}</p>
        <div className="grid gap-2" role="radiogroup" aria-label={t(UI.onboarding.levelTitle)}>
          {opts.map((o) => (
            <Choice key={o.id} selected={s.experience === o.id} onSelect={() => set({ experience: o.id })} title={t(o.title)} desc={t(o.desc)} />
          ))}
        </div>
      </Frame>
    );
  }

  if (step === 4) {
    return (
      <Frame step={4} onBack={() => setStep(3)} footer={<Button size="lg" block onClick={() => setStep(5)}>{t(UI.common.continue)}</Button>}>
        <h1 className="text-2xl font-extrabold">{t(UI.onboarding.prefsTitle)}</h1>
        <p className="mt-2 mb-5 text-muted">{t(UI.onboarding.prefsBody)}</p>
        <Segmented<Position>
          label={t(UI.settings.position)}
          value={s.position}
          onChange={(v) => set({ position: v, builder: { ...s.builder, position: v } })}
          options={(['lying', 'seated', 'standing'] as Position[]).map((p) => ({ id: p, label: t(POSITION_LABEL[p]) }))}
        />
        <div className="mt-4 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface px-4">
          <Toggle label={t(UI.settings.sound)} checked={s.sound} onChange={(v) => set({ sound: v })} />
          <Toggle label={t(UI.settings.voice)} hint={t(UI.settings.voiceHint)} disabled={!speechSupported()} checked={s.voice} onChange={(v) => set({ voice: v })} />
          <Toggle label={t(UI.settings.vibration)} disabled={!vibrationSupported()} hint={vibrationSupported() ? undefined : t(UI.common.notAvailable)} checked={s.vibration && vibrationSupported()} onChange={(v) => set({ vibration: v })} />
          <Toggle
            label={t(UI.onboarding.reminderOptional)}
            checked={s.reminder.enabled}
            onChange={async (v) => {
              if (!v) return set({ reminder: { ...s.reminder, enabled: false } });
              const res = await requestNotificationPermission();
              if (res === 'granted') {
                set({ reminder: { ...s.reminder, enabled: true } });
                setNotif(null);
              } else setNotif(t(res === 'unsupported' ? UI.settings.notifUnsupported : UI.settings.notifDenied));
            }}
          />
          {s.reminder.enabled && (
            <label className="flex items-center justify-between gap-3 py-3">
              <span className="font-medium">{t(UI.settings.reminderTime)}</span>
              <input
                type="time"
                value={s.reminder.time}
                onChange={(e) => e.target.value && set({ reminder: { ...s.reminder, time: e.target.value } })}
                className="h-11 rounded-[var(--radius-control)] border border-line bg-bg px-3 tabular"
              />
            </label>
          )}
        </div>
        {notif && <p className="mt-2 text-sm text-warn">{notif}</p>}
      </Frame>
    );
  }

  return (
    <Frame
      step={5}
      onBack={() => setStep(quick ? 1 : 4)}
      footer={
        <Button size="lg" block onClick={finish}>
          {t(UI.onboarding.understand)}
        </Button>
      }
    >
      <h1 className="mb-4 text-2xl font-extrabold">{t(UI.onboarding.safetyTitle)}</h1>
      <SafetyList />
      <p className="mt-4 text-sm text-muted">
        <a href="#/settings/disclaimer" className="text-primary underline underline-offset-2">
          {t(UI.settings.disclaimer)}
        </a>{' '}
        ·{' '}
        <a href="#/settings/privacy" className="text-primary underline underline-offset-2">
          {t(UI.settings.privacy)}
        </a>
      </p>
    </Frame>
  );
}
