import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { POSITION_LABEL } from '../data/phases';
import { countContractions, planDurationSec, roundMinutes, type SessionPlan } from '../engine/schedule';

/** Readable outline of a session plan: its parts, total time and squeezes. */
export function PlanSummary({ plan }: { plan: SessionPlan }) {
  const t = useT();
  const squeezes = countContractions(plan);
  const breaths = plan.blocks.filter((b) => b.kind === 'relaxation').reduce((n, b) => n + b.reps, 0);
  return (
    <div>
      <ol className="grid gap-2">
        {plan.blocks.map((b, i) => (
          <li key={i} className="flex items-start gap-3 rounded-[var(--radius-control)] bg-surface-2 px-3 py-2.5">
            <span
              className={
                'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ' + (b.kind === 'relaxation' ? 'bg-blue' : b.kind === 'quick' ? 'bg-primary/60' : 'bg-primary')
              }
              aria-hidden
            />
            <span className="min-w-0 text-sm">
              <span className="block font-semibold">
                {t(b.kind === 'slow' ? UI.day.blockSlow : b.kind === 'quick' ? UI.day.blockQuick : UI.day.blockRelax)} · {t(POSITION_LABEL[b.position])}
              </span>
              <span className="tabular text-muted">
                {b.kind === 'relaxation'
                  ? t(UI.day.blockRelaxLine, { reps: b.reps, relax: b.relaxSec })
                  : t(UI.day.blockLine, { reps: b.reps, hold: b.contractSec, relax: b.relaxSec })}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-muted tabular">
        {t(UI.day.duration, { n: roundMinutes(planDurationSec(plan)) })}
        {squeezes > 0 && <> · {t(UI.day.contractions, { n: squeezes })}</>}
        {breaths > 0 && <> · {t(UI.day.breathCount, { n: breaths })}</>}
      </p>
    </div>
  );
}
