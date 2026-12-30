import { ChevronLeft, ChevronRight, Play, RotateCcw, ShieldAlert, Settings2 } from 'lucide-react';
import { Shell } from '../app/Shell';
import { navigate } from '../app/router';
import { formatDate, useT } from '../i18n';
import { UI } from '../i18n/ui';
import { getDay, WEEKS } from '../data/program';
import { getLesson } from '../data/lessons';
import { POSITION_LABEL } from '../data/phases';
import { Button, Notice, Panel, SectionTitle, Stepper, Toggle } from '../components/ui';
import { PositionIllustration } from '../components/Illustrations';
import { DemoLoop } from '../components/DemoLoop';
import { PlanSummary } from '../components/PlanSummary';
import { NoteEditor } from '../components/NoteEditor';
import { LessonPlayer } from '../animation/LessonPlayer';
import { useSettings } from '../store/settings';
import { useSessions } from '../store/hooks';
import { lastCompletion } from '../store/progress';
import { builderPlan, dayPlan } from '../store/plans';
import { adjustableDefaults, easierPlan, LIMITS } from '../engine/schedule';
import { NotFound } from './NotFound';

export function DayScreen({ n }: { n: number }) {
  const t = useT();
  const day = getDay(n);
  const prefs = useSettings((s) => s.dayPrefs[n]);
  const setDayPrefs = useSettings((s) => s.setDayPrefs);
  const builder = useSettings((s) => s.builder);
  const sessions = useSessions();
  if (!day) return <NotFound />;

  const plan = dayPlan(n, prefs, builder);
  let base = day.personalized ? builderPlan(builder) : day.plan;
  if (prefs?.easier) base = easierPlan(base);
  const defs = adjustableDefaults(base);
  const relaxOnly = !!prefs?.relaxOnly;
  // Breathing-only sessions have no squeeze to demonstrate.
  const breathingOnly = relaxOnly || plan.blocks.every((b) => b.kind === 'relaxation');
  const done = lastCompletion(sessions, n);
  const lesson = getLesson(day.lessonId);
  const week = WEEKS.find((w) => w.week === day.week)!;
  const update = (patch: Partial<NonNullable<typeof prefs>>) => setDayPrefs(n, { ...prefs, ...patch });
  const contract = prefs?.contractSec ?? defs.contractSec;
  const relax = prefs?.relaxSec ?? defs.relaxSec;

  return (
    <Shell tab="program" back="/program" title={t(UI.common.dayN, { n })}>
      <header className="mb-5">
        <p className="mb-1 text-sm font-semibold text-primary">
          {t(UI.common.weekN, { n: day.week })} · {t(week.title)} · {t(UI.program.focus[day.focus])}
        </p>
        <h1 className="text-[1.75rem] leading-tight font-extrabold">{t(day.title)}</h1>
        {done && <p className="mt-2 text-sm font-semibold text-success">{t(UI.day.completedOn, { date: formatDate(done.startedAt, t.lang, { month: 'long', day: 'numeric' }) })}</p>}
      </header>

      <Panel className="mb-5 p-5" aria-labelledby="obj">
        <SectionTitle id="obj">{t(UI.day.objective)}</SectionTitle>
        <p className="leading-relaxed">{t(day.objective)}</p>
      </Panel>

      <section className="mb-5" aria-labelledby="demo">
        <SectionTitle id="demo">
          {t(UI.day.lesson)}: {t(lesson.title)}
        </SectionTitle>
        <LessonPlayer key={day.day} id={day.lessonId} />
      </section>

      <Panel className="mb-5 p-5" aria-labelledby="steps">
        <SectionTitle id="steps">{t(UI.day.steps)}</SectionTitle>
        {!breathingOnly && <DemoLoop position={plan.blocks[0]?.position ?? day.position} className="mb-4" />}
        <ol className="grid gap-3">
          {day.steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary tabular">{i + 1}</span>
              <span className="pt-0.5 leading-relaxed">{t(s)}</span>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex items-center gap-4 rounded-[var(--radius-control)] bg-surface-2 px-3 py-2">
          {breathingOnly && <PositionIllustration position={plan.blocks[0]?.position ?? day.position} className="h-20 w-24 shrink-0" />}
          <div>
            <p className="text-sm text-muted">{t(UI.day.position)}</p>
            <p className="font-semibold">{t(POSITION_LABEL[plan.blocks[0]?.position ?? day.position])}</p>
          </div>
        </div>
      </Panel>

      <Panel className="mb-5 p-5" aria-labelledby="sess">
        <SectionTitle id="sess">{t(UI.day.session)}</SectionTitle>
        <PlanSummary plan={plan} />
      </Panel>

      <Panel className="mb-5 p-5" aria-labelledby="adj">
        <SectionTitle id="adj">{t(UI.day.adjust)}</SectionTitle>
        <p className="mb-2 text-sm text-muted">{t(UI.day.adjustHint)}</p>
        <div className="divide-y divide-line">
          <Toggle label={t(UI.day.easier)} checked={!!prefs?.easier} disabled={relaxOnly} onChange={(v) => setDayPrefs(n, { ...prefs, easier: v, contractSec: undefined, relaxSec: undefined, reps: undefined })} />
          {!defs.relaxOnly && <Toggle label={t(UI.day.relaxOnly)} checked={relaxOnly} onChange={(v) => update({ relaxOnly: v })} />}
          {day.personalized && !relaxOnly ? (
            <div className="py-3">
              <p className="mb-2 text-sm">{t(UI.day.personalized)}</p>
              <Button variant="secondary" size="sm" icon={<Settings2 size={16} aria-hidden />} onClick={() => navigate('/builder')}>
                {t(UI.day.editBuilder)}
              </Button>
            </div>
          ) : (
            !relaxOnly && (
              <>
                {contract !== undefined && (
                  <Stepper label={t(UI.day.hold)} unit="s" value={contract} min={2} max={LIMITS.contractSec.max} onChange={(v) => update({ contractSec: v })} />
                )}
                <Stepper
                  label={t(defs.relaxOnly ? UI.day.breathCycle : UI.day.relax)}
                  unit="s"
                  value={relax}
                  min={defs.relaxOnly ? 6 : LIMITS.relaxSec.min}
                  max={LIMITS.relaxSec.max}
                  onChange={(v) => update({ relaxSec: v })}
                />
                <Stepper
                  label={t(defs.relaxOnly ? UI.day.cycles : UI.day.reps)}
                  value={prefs?.reps ?? defs.reps}
                  min={LIMITS.reps.min}
                  max={LIMITS.reps.max}
                  onChange={(v) => update({ reps: v })}
                />
                {plan.blocks.length > 1 && (
                  <Stepper label={t(UI.day.rest)} unit="s" step={5} value={prefs?.restSec ?? defs.restSec} min={LIMITS.restSec.min} max={LIMITS.restSec.max} onChange={(v) => update({ restSec: v })} />
                )}
                {contract !== undefined && relax < contract && <p className="py-2 text-sm text-warn">{t(UI.day.relaxWarn)}</p>}
              </>
            )
          )}
        </div>
        {prefs && (
          <Button variant="ghost" size="sm" className="mt-2 -ml-2" icon={<RotateCcw size={16} aria-hidden />} onClick={() => setDayPrefs(n, null)}>
            {t(UI.day.restore)}
          </Button>
        )}
      </Panel>

      <div className="mb-5">
        <Notice tone="warn" icon={<ShieldAlert size={18} aria-hidden />}>
          <strong className="block">{t(UI.day.safety)}</strong>
          {t(day.safety)}
        </Notice>
      </div>

      <Panel className="mb-5 p-5">
        <NoteEditor day={n} label={t(UI.progress.dayNote, { n })} />
      </Panel>

      <div className="sticky bottom-[calc(5.5rem+var(--safe-area-inset-bottom,env(safe-area-inset-bottom)))] z-20 mb-6 lg:bottom-4">
        <Button size="lg" block className="shadow-lg" icon={<Play size={20} aria-hidden />} onClick={() => navigate(`/play?src=program&day=${n}`)}>
          {t(done ? UI.day.repeat : UI.day.start, { n })}
        </Button>
      </div>

      <nav className="flex justify-between gap-2" aria-label={t(UI.nav.program)}>
        {n > 1 ? (
          <a href={`#/day/${n - 1}`} className="inline-flex h-11 items-center gap-1 rounded-full px-3 font-semibold text-primary hover:bg-primary-soft">
            <ChevronLeft size={18} aria-hidden /> {t(UI.day.prevDay)}
          </a>
        ) : (
          <span />
        )}
        {n < 28 && (
          <a href={`#/day/${n + 1}`} className="inline-flex h-11 items-center gap-1 rounded-full px-3 font-semibold text-primary hover:bg-primary-soft">
            {t(UI.day.nextDay)} <ChevronRight size={18} aria-hidden />
          </a>
        )}
      </nav>
    </Shell>
  );
}
