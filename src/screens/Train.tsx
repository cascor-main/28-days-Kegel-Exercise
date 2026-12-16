import { Film, Leaf, Play, SlidersHorizontal, Repeat } from 'lucide-react';
import type { ReactNode } from 'react';
import { Shell } from '../app/Shell';
import { navigate } from '../app/router';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { getDay, MAINTENANCE_PLAN } from '../data/program';
import { PageHeader, Panel } from '../components/ui';
import { useProgram } from '../store/useProgram';
import { useSettings } from '../store/settings';
import { builderPlan, dayPlan } from '../store/plans';
import { planDurationSec, relaxationPlan, roundMinutes } from '../engine/schedule';

function Option({ icon, title, desc, meta, onClick, primary }: { icon: ReactNode; title: string; desc: string; meta?: string; onClick: () => void; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'flex w-full items-center gap-4 rounded-[var(--radius-card)] border p-4 text-left transition-colors ' +
        (primary ? 'border-primary bg-primary text-primary-ink hover:brightness-105' : 'border-line bg-surface hover:bg-surface-2')
      }
    >
      <span className={'flex h-12 w-12 shrink-0 items-center justify-center rounded-full ' + (primary ? 'bg-white/15' : 'bg-primary-soft text-primary')}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{title}</span>
        <span className={'mt-0.5 block text-sm ' + (primary ? 'opacity-90' : 'text-muted')}>{desc}</span>
      </span>
      {meta && <span className={'shrink-0 text-sm font-semibold tabular ' + (primary ? '' : 'text-muted')}>{meta}</span>}
    </button>
  );
}

export function TrainScreen() {
  const t = useT();
  const { current, finished } = useProgram();
  const prefs = useSettings((s) => s.dayPrefs);
  const builder = useSettings((s) => s.builder);
  const position = useSettings((s) => s.position);
  const day = getDay(current)!;
  const mins = (sec: number) => t(UI.day.duration, { n: roundMinutes(sec) });
  return (
    <Shell tab="train">
      <PageHeader title={t(UI.nav.train)} subtitle={t(UI.train.intro)} />
      <div className="grid gap-3">
        {!finished && (
          <Option
            primary
            icon={<Play size={22} aria-hidden />}
            title={`${t(UI.train.today)} · ${t(UI.common.dayN, { n: current })}`}
            desc={t(day.title)}
            meta={mins(planDurationSec(dayPlan(current, prefs[current], builder)))}
            onClick={() => navigate(`/play?src=program&day=${current}`)}
          />
        )}
        <Option
          primary={finished}
          icon={<Repeat size={22} aria-hidden />}
          title={t(UI.train.maintenance)}
          desc={t(UI.train.maintenanceDesc)}
          meta={mins(planDurationSec(MAINTENANCE_PLAN))}
          onClick={() => navigate('/play?src=maintenance')}
        />
        <Option
          icon={<Leaf size={22} aria-hidden />}
          title={t(UI.train.relaxation)}
          desc={t(UI.train.relaxationDesc)}
          meta={mins(planDurationSec(relaxationPlan(position === 'standing' ? 'seated' : position)))}
          onClick={() => navigate('/play?src=relaxation')}
        />
        <Option
          icon={<SlidersHorizontal size={22} aria-hidden />}
          title={t(UI.train.builder)}
          desc={t(UI.train.builderDesc)}
          meta={mins(planDurationSec(builderPlan(builder)))}
          onClick={() => navigate('/builder')}
        />
        <Option icon={<Film size={22} aria-hidden />} title={t(UI.train.lessons)} desc={t(UI.train.lessonsDesc)} onClick={() => navigate('/learn')} />
      </div>
      <Panel className="mt-6 p-4">
        <p className="text-sm text-muted">{t(UI.player.stopIfPain)}</p>
      </Panel>
    </Shell>
  );
}
