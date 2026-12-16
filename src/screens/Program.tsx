import { Check, Info } from 'lucide-react';
import { Shell } from '../app/Shell';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { PROGRAM, WEEKS } from '../data/program';
import { Notice, PageHeader, Panel, cx } from '../components/ui';
import { useProgram } from '../store/useProgram';
import { TOTAL_DAYS } from '../store/progress';

export function ProgramScreen() {
  const t = useT();
  const { done, current, finished } = useProgram();
  return (
    <Shell tab="program">
      <PageHeader title={t(UI.nav.program)} subtitle={t(UI.program.intro)} eyebrow={t(UI.home.daysDone, { n: done.size })} />
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL_DAYS} aria-valuenow={done.size} aria-label={t(UI.home.progressLabel)}>
        <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${(done.size / TOTAL_DAYS) * 100}%` }} />
      </div>
      {WEEKS.map((w) => (
        <section key={w.week} aria-labelledby={`w${w.week}`} className="mb-6">
          <h2 id={`w${w.week}`} className="text-lg font-bold">
            {t(UI.common.weekN, { n: w.week })} · {t(w.title)}
          </h2>
          <p className="mb-3 text-sm text-muted">{t(w.description)}</p>
          <Panel as="div" className="overflow-hidden">
            <ol className="divide-y divide-line">
              {PROGRAM.filter((d) => d.week === w.week).map((d) => {
                const isDone = done.has(d.day);
                const isCurrent = !finished && d.day === current;
                return (
                  <li key={d.day}>
                    <a
                      href={`#/day/${d.day}`}
                      className={cx('flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2', isCurrent && 'bg-primary-soft/60')}
                      aria-current={isCurrent ? 'step' : undefined}
                    >
                      <span
                        className={cx(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display font-bold tabular',
                          isDone ? 'bg-primary text-primary-ink' : isCurrent ? 'border-2 border-primary text-primary' : 'bg-surface-2 text-ink',
                        )}
                      >
                        {isDone ? <Check size={18} aria-label={t(UI.program.completed)} /> : d.day}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-muted">
                          {t(UI.common.dayN, { n: d.day })}
                          {isCurrent && <span className="ml-2 text-primary">· {t(UI.program.current)}</span>}
                        </span>
                        <span className="block font-semibold leading-snug">{t(d.title)}</span>
                      </span>
                      <span className={cx('hidden shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold sm:inline', d.focus === 'relaxation' || d.focus === 'recovery' ? 'bg-blue-soft text-blue' : 'bg-surface-2 text-muted')}>
                        {t(UI.program.focus[d.focus])}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </Panel>
        </section>
      ))}
      <div className="grid gap-3">
        <Notice icon={<Info size={18} aria-hidden />}>{t(UI.program.noCatchUp)}</Notice>
        <Notice icon={<Info size={18} aria-hidden />}>{t(UI.program.notClinical)}</Notice>
      </div>
    </Shell>
  );
}
