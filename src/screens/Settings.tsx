import { useRef, useState } from 'react';
import { CalendarPlus, Download, ExternalLink, Info, Trash2, Upload, Volume2, Download as InstallIcon, Check } from 'lucide-react';
import { Shell } from '../app/Shell';
import { navigate } from '../app/router';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { LANGS } from '../i18n/types';
import { POSITION_LABEL } from '../data/phases';
import { DISCLAIMER, LICENSES, PRIVACY } from '../data/safety';
import { Button, Dialog, Notice, PageHeader, Panel, RowLink, Segmented, Toggle } from '../components/ui';
import { SafetyList } from '../components/SafetyList';
import { useSettings, type Experience, type MotionPref, type Theme } from '../store/settings';
import type { Anatomy } from '../animation/art';
import type { Position } from '../engine/schedule';
import { playTone, speak, speechSupported, unlockAudio, vibrate, vibrationSupported, hasVoiceFor } from '../engine/cues';
import { VOICE } from '../data/phases';
import { buildIcs, notificationsSupported, requestNotificationPermission } from '../engine/reminders';
import { buildBackup, deleteEverything, downloadText, parseBackup, restoreBackup, type Backup } from '../store/backup';
import { dateKey } from '../store/db';
import { isStandalone, useInstallPrompt } from '../app/effects';
import pkg from '../../package.json';
import { NotFound } from './NotFound';
import { isNative } from '../native/platform';

function Group({ title, children, id }: { title: string; children: React.ReactNode; id: string }) {
  return (
    <section aria-labelledby={id} className="mb-6">
      <h2 id={id} className="mb-2 px-1 text-sm font-bold tracking-wide text-muted uppercase">
        {title}
      </h2>
      <Panel as="div" className="divide-y divide-line px-5">
        {children}
      </Panel>
    </section>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="py-3.5">{children}</div>;
}

export function SettingsScreen() {
  const t = useT();
  const s = useSettings();
  const set = s.set;
  const [notif, setNotif] = useState<'denied' | 'unsupported' | null>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [delOpen, setDelOpen] = useState(false);
  const [delText, setDelText] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const enableReminder = async (on: boolean) => {
    if (!on) {
      set({ reminder: { ...s.reminder, enabled: false } });
      setNotif(null);
      return;
    }
    // Permission is only requested here, when the person turns reminders on.
    const res = await requestNotificationPermission();
    if (res === 'granted') {
      set({ reminder: { ...s.reminder, enabled: true } });
      setNotif(null);
    } else {
      setNotif(res === 'unsupported' ? 'unsupported' : 'denied');
    }
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      const b = parseBackup(await f.text());
      setPending(b);
    } catch {
      setImportMsg({ ok: false, text: t(UI.settings.importFail) });
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <Shell tab={null} back="/" title={t(UI.nav.settings)} hideSettings>
      <PageHeader title={t(UI.nav.settings)} subtitle={t(UI.settings.free)} />

      <Group title={t(UI.settings.appearance)} id="g-app">
        <Row>
          <Segmented<Theme>
            label={t(UI.settings.theme)}
            value={s.theme}
            onChange={(v) => set({ theme: v })}
            options={[
              { id: 'light', label: t(UI.settings.light) },
              { id: 'dark', label: t(UI.settings.dark) },
              { id: 'system', label: t(UI.settings.system) },
            ]}
          />
        </Row>
        <Row>
          <Segmented label={t(UI.settings.language)} value={s.language} onChange={(v) => set({ language: v })} options={LANGS.map((l) => ({ id: l.id, label: l.label }))} />
        </Row>
        <Row>
          <Segmented<MotionPref>
            label={t(UI.settings.motion)}
            value={s.reducedMotion}
            onChange={(v) => set({ reducedMotion: v })}
            options={[
              { id: 'system', label: t(UI.settings.system) },
              { id: 'on', label: t(UI.common.on) },
              { id: 'off', label: t(UI.common.off) },
            ]}
          />
          <p className="mt-1.5 text-sm text-muted">{t(UI.settings.motionHint)}</p>
        </Row>
      </Group>

      <Group title={t(UI.settings.guidance)} id="g-guide">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <Toggle label={t(UI.settings.sound)} checked={s.sound} onChange={(v) => set({ sound: v })} />
          </div>
          <Button
            size="sm"
            variant="ghost"
            icon={<Volume2 size={16} aria-hidden />}
            onClick={() => {
              unlockAudio();
              playTone('lift');
            }}
          >
            {t(UI.settings.test)}
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <Toggle
              label={t(UI.settings.voice)}
              hint={speechSupported() ? t(UI.settings.voiceHint) : t(UI.common.notAvailable)}
              disabled={!speechSupported()}
              checked={s.voice && speechSupported()}
              onChange={(v) => set({ voice: v })}
            />
          </div>
          {speechSupported() && (
            <Button size="sm" variant="ghost" onClick={() => speak(VOICE.lift, s.language)}>
              {t(UI.settings.test)}
            </Button>
          )}
        </div>
        {speechSupported() && s.language === 'fil' && !hasVoiceFor('fil') && (
          <p className="pb-3 text-sm text-muted">{t(UI.settings.noFilVoice)}</p>
        )}
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <Toggle
              label={t(UI.settings.vibration)}
              hint={vibrationSupported() ? undefined : t(UI.common.notAvailable)}
              disabled={!vibrationSupported()}
              checked={s.vibration && vibrationSupported()}
              onChange={(v) => set({ vibration: v })}
            />
          </div>
          {vibrationSupported() && (
            <Button size="sm" variant="ghost" onClick={() => vibrate('lift')}>
              {t(UI.settings.test)}
            </Button>
          )}
        </div>
      </Group>

      <Group title={t(UI.settings.reminders)} id="g-rem">
        <Toggle label={t(UI.settings.reminderOn)} checked={s.reminder.enabled} onChange={enableReminder} />
        {notif && (
          <div className="py-3">
            <Notice tone="warn">{t(notif === 'denied' ? UI.settings.notifDenied : UI.settings.notifUnsupported)}</Notice>
          </div>
        )}
        <Row>
          <label className="flex items-center justify-between gap-3">
            <span className="font-medium">{t(UI.settings.reminderTime)}</span>
            <input
              type="time"
              value={s.reminder.time}
              onChange={(e) => e.target.value && set({ reminder: { ...s.reminder, time: e.target.value, lastShown: undefined } })}
              className="h-11 rounded-[var(--radius-control)] border border-line bg-bg px-3 tabular"
            />
          </label>
        </Row>
        <Toggle label={t(UI.settings.discreet)} hint={t(UI.settings.discreetHint)} checked={s.reminder.discreet} onChange={(v) => set({ reminder: { ...s.reminder, discreet: v } })} />
        <Row>
          <p className="mb-3 text-sm text-muted">{t(isNative() ? UI.settings.reminderHowApp : UI.settings.reminderHow)}</p>
          <Button
            variant="secondary"
            size="sm"
            icon={<CalendarPlus size={16} aria-hidden />}
            onClick={() => downloadText('kegel28-reminder.ics', buildIcs(s.reminder.time, s.language, s.reminder.discreet), 'text/calendar')}
          >
            {t(UI.settings.calendar)}
          </Button>
          {!notificationsSupported() && <p className="mt-2 text-sm text-muted">{t(UI.settings.notifUnsupported)}</p>}
        </Row>
      </Group>

      <Group title={t(UI.settings.personal)} id="g-pers">
        <Row>
          <Segmented<Anatomy>
            label={t(UI.settings.anatomy)}
            value={s.anatomy}
            onChange={(v) => set({ anatomy: v })}
            options={[
              { id: 'male', label: t(UI.onboarding.male) },
              { id: 'female', label: t(UI.onboarding.female) },
              { id: 'general', label: t(UI.onboarding.general) },
            ]}
          />
        </Row>
        <Row>
          <Segmented<Experience>
            label={t(UI.settings.experience)}
            value={s.experience}
            onChange={(v) => set({ experience: v })}
            options={[
              { id: 'beginner', label: t(UI.onboarding.beginner) },
              { id: 'some', label: t(UI.onboarding.some) },
              { id: 'experienced', label: t(UI.onboarding.experienced) },
            ]}
          />
        </Row>
        <Row>
          <Segmented<Position>
            label={t(UI.settings.position)}
            value={s.position}
            onChange={(v) => set({ position: v })}
            options={(['lying', 'seated', 'standing'] as Position[]).map((p) => ({ id: p, label: t(POSITION_LABEL[p]) }))}
          />
        </Row>
      </Group>

      <Group title={t(UI.settings.data)} id="g-data">
        <Row>
          <p className="mb-3 text-sm text-muted">{t(UI.settings.dataHint)}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={<Download size={16} aria-hidden />}
              onClick={async () => downloadText(`kegel28-backup-${dateKey()}.json`, JSON.stringify(await buildBackup(), null, 2))}
            >
              {t(UI.settings.export)}
            </Button>
            <Button variant="secondary" size="sm" icon={<Upload size={16} aria-hidden />} onClick={() => fileRef.current?.click()}>
              {t(UI.settings.import)}
            </Button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} data-testid="import-file" />
          </div>
          {importMsg && (
            <p role="status" className={'mt-2 text-sm ' + (importMsg.ok ? 'text-success' : 'text-warn')}>
              {importMsg.text}
            </p>
          )}
        </Row>
        <Row>
          <Button variant="danger" size="sm" icon={<Trash2 size={16} aria-hidden />} onClick={() => setDelOpen(true)}>
            {t(UI.settings.deleteAll)}
          </Button>
        </Row>
      </Group>

      <Group title={t(UI.settings.about)} id="g-about">
        <div className="-mx-5 divide-y divide-line">
          <RowLink href="#/settings/safety" title={t(UI.settings.safetyGuide)} />
          <RowLink href="#/settings/privacy" title={t(UI.settings.privacy)} />
          <RowLink href="#/settings/disclaimer" title={t(UI.settings.disclaimer)} />
          <RowLink href="#/settings/install" title={t(UI.settings.install)} />
          <RowLink href="#/settings/licenses" title={t(UI.settings.licenses)} />
        </div>
      </Group>
      <p className="text-center text-sm text-muted">
        Kegel 28 · {t(UI.settings.version, { v: pkg.version })}
      </p>

      <Dialog
        open={!!pending}
        onClose={() => setPending(null)}
        title={t(UI.settings.import)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setPending(null)}>
              {t(UI.common.cancel)}
            </Button>
            <Button
              onClick={async () => {
                if (!pending) return;
                try {
                  await restoreBackup(pending);
                  setImportMsg({ ok: true, text: t(UI.settings.importOk) });
                } catch {
                  setImportMsg({ ok: false, text: t(UI.settings.importFail) });
                }
                setPending(null);
              }}
            >
              {t(UI.common.continue)}
            </Button>
          </>
        }
      >
        {t(UI.settings.importConfirm)}
      </Dialog>

      <Dialog
        open={delOpen}
        onClose={() => {
          setDelOpen(false);
          setDelText('');
        }}
        title={t(UI.settings.deleteAll)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setDelOpen(false)}>
              {t(UI.common.cancel)}
            </Button>
            <Button
              variant="danger"
              disabled={delText.trim().toUpperCase() !== 'DELETE'}
              onClick={async () => {
                await deleteEverything();
                setDelOpen(false);
                navigate('/', { replace: true });
              }}
            >
              {t(UI.common.delete)}
            </Button>
          </>
        }
      >
        <p className="mb-3">{t(UI.settings.deleteConfirm)}</p>
        <label className="block text-sm font-semibold">
          {t(UI.settings.deleteType)}
          <input
            value={delText}
            onChange={(e) => setDelText(e.target.value)}
            autoComplete="off"
            className="mt-1.5 block h-11 w-full rounded-[var(--radius-control)] border border-line bg-bg px-3"
          />
        </label>
      </Dialog>
    </Shell>
  );
}

function InstallInfo() {
  const t = useT();
  const { available, install } = useInstallPrompt();
  const standalone = isStandalone();
  const sections = [
    [UI.install.android, UI.install.androidSteps],
    [UI.install.ios, UI.install.iosSteps],
    [UI.install.desktop, UI.install.desktopSteps],
  ] as const;
  return (
    <>
      <p className="mb-4 leading-relaxed">{t(UI.install.body)}</p>
      {standalone ? (
        <Notice tone="success" icon={<Check size={18} aria-hidden />}>
          {t(UI.install.installed)}
        </Notice>
      ) : (
        available && (
          <Button size="lg" icon={<InstallIcon size={20} aria-hidden />} onClick={() => void install()}>
            {t(UI.install.installNow)}
          </Button>
        )
      )}
      {sections.map(([title, steps]) => (
        <section key={title.en} className="mt-6">
          <h2 className="mb-2 text-lg font-bold">{t(title)}</h2>
          <ol className="grid list-decimal gap-1.5 pl-5 leading-relaxed">
            {steps.map((s, i) => (
              <li key={i}>{t(s)}</li>
            ))}
          </ol>
        </section>
      ))}
      <div className="mt-6">
        <Notice icon={<Info size={18} aria-hidden />}>{t(UI.install.offline)}</Notice>
      </div>
    </>
  );
}

export function InfoScreen({ page }: { page: string }) {
  const t = useT();
  const onboarded = useSettings((s) => s.onboarded);
  const pages: Record<string, { title: string; body: React.ReactNode }> = {
    safety: { title: t(UI.settings.safetyGuide), body: <SafetyList /> },
    privacy: {
      title: t(UI.settings.privacy),
      body: PRIVACY.map((p, i) => (
        <p key={i} className="mb-3 leading-relaxed">
          {t(p)}
        </p>
      )),
    },
    disclaimer: {
      title: t(UI.settings.disclaimer),
      body: DISCLAIMER.map((p, i) => (
        <p key={i} className="mb-3 leading-relaxed">
          {t(p)}
        </p>
      )),
    },
    install: { title: t(UI.install.title), body: <InstallInfo /> },
    licenses: {
      title: t(UI.settings.licenses),
      body: (
        <ul className="divide-y divide-line">
          {LICENSES.map((l) => (
            <li key={l.name} className="py-3">
              <p className="font-semibold">{l.name}</p>
              <p className="text-sm text-muted">{l.license}</p>
              {l.url && (
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-primary underline-offset-2 hover:underline">
                  {l.url.replace(/^https:\/\//, '')} <ExternalLink size={12} aria-hidden />
                </a>
              )}
            </li>
          ))}
        </ul>
      ),
    },
  };
  const p = pages[page];
  if (!p) return <NotFound />;
  return (
    <Shell tab={null} back={onboarded ? '/settings' : '/'} title={p.title} hideSettings>
      <PageHeader title={p.title} />
      {p.body}
    </Shell>
  );
}
