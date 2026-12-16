import { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Shell } from '../app/Shell';
import { navigate } from '../app/router';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { MAINTENANCE_PLAN } from '../data/program';
import { Button, Dialog, Panel, SectionTitle } from '../components/ui';
import { PlanSummary } from '../components/PlanSummary';
import { BrandLine } from '../components/Brand';
import { useSettings } from '../store/settings';
import { useProgram } from '../store/useProgram';
import { totalMinutes } from '../store/progress';

export function FinishScreen() {
  const t = useT();
  const setS = useSettings((s) => s.set);
  const { sessions, done } = useProgram();
  const [confirm, setConfirm] = useState(false);
  return (
    <Shell tab="home" back="/">
      <div className="mb-6 flex flex-col items-center text-center">
        <BrandLine className="mb-4 h-24 w-24 text-primary" />
        <h1 className="text-[1.75rem] leading-tight font-extrabold">{t(UI.finish.title)}</h1>
        <p className="mt-3 max-w-md leading-relaxed text-muted">{t(UI.finish.body)}</p>
      </div>

      <dl className="mb-6 grid grid-cols-3 gap-3 text-center">
        <Panel as="div" className="p-3">
          <dt className="text-xs text-muted">{t(UI.progress.days)}</dt>
          <dd className="font-display text-2xl font-extrabold tabular">{done.size}</dd>
        </Panel>
        <Panel as="div" className="p-3">
          <dt className="text-xs text-muted">{t(UI.progress.sessions)}</dt>
          <dd className="font-display text-2xl font-extrabold tabular">{sessions.length}</dd>
        </Panel>
        <Panel as="div" className="p-3">
          <dt className="text-xs text-muted">{t(UI.progress.minutes)}</dt>
          <dd className="font-display text-2xl font-extrabold tabular">{totalMinutes(sessions)}</dd>
        </Panel>
      </dl>

      <Panel className="mb-5 p-5" aria-labelledby="mplan">
        <SectionTitle id="mplan">{t(UI.finish.planTitle)}</SectionTitle>
        <ul className="mb-4 grid list-disc gap-2 pl-5 leading-relaxed">
          {UI.finish.plan.map((p, i) => (
            <li key={i}>{t(p)}</li>
          ))}
        </ul>
        <PlanSummary plan={MAINTENANCE_PLAN} />
        <Button size="lg" block className="mt-4" icon={<Play size={20} aria-hidden />} onClick={() => navigate('/play?src=maintenance')}>
          {t(UI.finish.startMaintenance)}
        </Button>
      </Panel>

      <Panel className="p-5">
        <p className="mb-3 text-sm text-muted">{t(UI.finish.restartHint)}</p>
        <Button variant="secondary" icon={<RotateCcw size={18} aria-hidden />} onClick={() => setConfirm(true)}>
          {t(UI.finish.restart)}
        </Button>
      </Panel>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={t(UI.finish.restart)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              {t(UI.common.cancel)}
            </Button>
            <Button
              onClick={() => {
                setS({ programStartedAt: new Date().toISOString(), dayPrefs: {} });
                setConfirm(false);
                navigate('/');
              }}
            >
              {t(UI.common.continue)}
            </Button>
          </>
        }
      >
        {t(UI.finish.restartHint)}
      </Dialog>
    </Shell>
  );
}
