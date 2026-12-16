import { Play, RotateCcw, Info, TriangleAlert } from 'lucide-react';
import { Shell } from '../app/Shell';
import { navigate } from '../app/router';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { POSITION_LABEL } from '../data/phases';
import { Button, Notice, Panel, Segmented, Stepper, Toggle, PageHeader } from '../components/ui';
import { PositionIllustration } from '../components/Illustrations';
import { BEGINNER_BUILDER, useSettings, type BuilderSettings } from '../store/settings';
import { builderPlan } from '../store/plans';
import { countContractions, formatClock, LIMITS, planDurationSec, type Position } from '../engine/schedule';

export function BuilderScreen() {
  const t = useT();
  const b = useSettings((s) => s.builder);
  const setS = useSettings((s) => s.set);
  const update = (patch: Partial<BuilderSettings>) => setS({ builder: { ...b, ...patch } });
  const plan = builderPlan(b);
  const sec = planDurationSec(plan);
  const positions: Position[] = ['lying', 'seated', 'standing'];

  return (
    <Shell tab="train" back="/train" title={t(UI.builder.title)}>
      <PageHeader title={t(UI.builder.title)} subtitle={t(UI.builder.saved)} />

      <Panel className="sticky top-[calc(3.5rem+var(--safe-area-inset-top,env(safe-area-inset-top)))] z-20 mb-5 flex items-center justify-between gap-4 p-4 shadow-sm">
        <div>
          <p className="text-sm text-muted">{t(UI.builder.length)}</p>
          <p className="font-display text-3xl font-extrabold tabular" aria-live="polite">
            {formatClock(sec)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted">{t(UI.builder.squeezes)}</p>
          <p className="font-display text-3xl font-extrabold tabular">{countContractions(plan)}</p>
        </div>
      </Panel>

      <Panel className="mb-5 p-5">
        <Segmented label={t(UI.builder.position)} value={b.position} options={positions.map((p) => ({ id: p, label: t(POSITION_LABEL[p]) }))} onChange={(p) => update({ position: p })} />
        <PositionIllustration position={b.position} className="mx-auto mt-3 h-32 w-40" />
      </Panel>

      <Panel className="mb-5 divide-y divide-line px-5">
        <Stepper label={t(UI.builder.contract)} unit="s" value={b.contractSec} min={LIMITS.contractSec.min} max={LIMITS.contractSec.max} onChange={(v) => update({ contractSec: v })} />
        <Stepper label={t(UI.builder.relax)} unit="s" value={b.relaxSec} min={LIMITS.relaxSec.min} max={LIMITS.relaxSec.max} onChange={(v) => update({ relaxSec: v })} />
        <Stepper label={t(UI.builder.reps)} value={b.reps} min={LIMITS.reps.min} max={LIMITS.reps.max} onChange={(v) => update({ reps: v })} />
        <Stepper label={t(UI.builder.sets)} value={b.sets} min={LIMITS.sets.min} max={LIMITS.sets.max} onChange={(v) => update({ sets: v })} />
        {b.sets > 1 && <Stepper label={t(UI.builder.rest)} unit="s" step={5} value={b.restSec} min={LIMITS.restSec.min} max={LIMITS.restSec.max} onChange={(v) => update({ restSec: v })} />}
      </Panel>

      <Panel className="mb-5 divide-y divide-line px-5">
        <Toggle label={t(UI.builder.voice)} checked={b.voice} onChange={(v) => update({ voice: v })} />
        <Toggle label={t(UI.builder.vibration)} checked={b.vibration} onChange={(v) => update({ vibration: v })} />
      </Panel>

      <div className="mb-5 grid gap-3">
        {b.relaxSec < b.contractSec && (
          <Notice tone="warn" icon={<TriangleAlert size={18} aria-hidden />}>
            {t(UI.builder.relaxWarn)}
          </Notice>
        )}
        {sec > LIMITS.softMaxSessionSec && (
          <Notice tone="warn" icon={<TriangleAlert size={18} aria-hidden />}>
            {t(UI.builder.longWarn)}
          </Notice>
        )}
        <Notice icon={<Info size={18} aria-hidden />}>{t(UI.builder.limits)}</Notice>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button size="lg" className="sm:flex-1" icon={<Play size={20} aria-hidden />} onClick={() => navigate('/play?src=custom')}>
          {t(UI.builder.start)}
        </Button>
        <Button size="lg" variant="secondary" icon={<RotateCcw size={18} aria-hidden />} onClick={() => setS({ builder: BEGINNER_BUILDER })}>
          {t(UI.builder.reset)}
        </Button>
      </div>
    </Shell>
  );
}
