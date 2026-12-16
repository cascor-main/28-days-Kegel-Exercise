import { useState } from 'react';
import { Check, Clock, Moon, Play, RotateCcw, Leaf } from 'lucide-react';
import { Shell } from '../app/Shell';
import { navigate } from '../app/router';
import { formatDate, useT } from '../i18n';
import { UI } from '../i18n/ui';
import { getDay, PROGRAM } from '../data/program';
import { tipForDate } from '../data/articles';
import { POSITION_LABEL } from '../data/phases';
import { Button, Panel, ProgressRing, SectionTitle, cx } from '../components/ui';
import { PositionIllustration } from '../components/Illustrations';
import { useProgram } from '../store/useProgram';
import { useSettings } from '../store/settings';
import { dayPlan } from '../store/plans';
import { planDurationSec, formatClock, roundMinutes } from '../engine/schedule';
import { practisedToday, weekActivity, TOTAL_DAYS } from '../store/progress';
import { clearActive, loadActive } from '../store/active';
import { db, dateKey } from '../store/db';

function greeting(h: number) {
  return h < 12 ? UI.greet.morning : h < 18 ? UI.greet.afternoon : UI.greet.evening;
}

export function HomeScreen() {
  const t = useT();
  const now = new Date();
  const { sessions, recovery, done, current, finished } = useProgram();
  const prefs = useSettings((s) => s.dayPrefs);
  const builder = useSettings((s) => s.builder);
  const [active, setActive] = useState(() => loadActive());
  const day = getDay(current)!;
  const plan = dayPlan(current, prefs[current], builder);
  const minutes = roundMinutes(planDurationSec(plan));
  const week = weekActivity(sessions, recovery, now);
  const today = practisedToday(sessions, now);
  const restToday = recovery.some((r) => r.dateKey === dateKey(now));
  const upcoming = PROGRAM.filter((d) => d.day > current).slice(0, 3);
  const activeTotal = active ? planDurationSec(active.plan) : 0;

  return (
    <Shell tab="home">
      <h1 className="mb-1 text-[1.75rem] leading-tight font-extrabold">{t(greeting(now.getHours()))}</h1>
      <p className="mb-6 text-muted">{formatDate(now, t.lang, { weekday: 'long', month: 'long', day: 'numeric' })}</p>

      {active && (
        <Panel className="mb-5 border-primary/40 p-4">
          <p className="font-semibold">{t(UI.home.continueSession)}</p>
          <p className="mb-3 text-sm text-muted tabular">
            {t(UI.home.continueHint, { elapsed: formatClock(active.elapsedMs / 1000), total: formatClock(activeTotal) })}
          </p>
          <div className="flex gap-2">
            <Button icon={<Play size={18} aria-hidden />} onClick={() => navigate('/play?resume=1')}>
              {t(UI.home.continueSession)}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                clearActive();
                setActive(null);
              }}
            >
              {t(UI.home.discard)}
            </Button>
          </div>
        </Panel>
      )}

      {finished ? (
        <Panel className="mb-5 p-5">
          <div className="flex items-center gap-4">
            <ProgressRing value={1} size={92} stroke={9} label={t(UI.home.programDone)} color="var(--k-success)">
              <Check size={30} className="text-success" aria-hidden />
            </ProgressRing>
            <div>
              <h2 className="text-lg font-bold">{t(UI.home.programDone)}</h2>
              <p className="mt-1 text-sm text-muted">{t(UI.home.programDoneHint)}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button icon={<Play size={18} aria-hidden />} onClick={() => navigate('/play?src=maintenance')}>
              {t(UI.home.maintenance)}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/finish')}>
              {t(UI.finish.planTitle)}
            </Button>
          </div>
        </Panel>
      ) : (
        <Panel className="mb-5 overflow-hidden" aria-labelledby="today-title">
          <div className="flex items-center gap-4 p-5 pb-3">
            <ProgressRing value={done.size / TOTAL_DAYS} size={92} stroke={9} label={`${t(UI.home.progressLabel)}: ${t(UI.home.daysDone, { n: done.size })}`}>
              <span className="font-display text-2xl leading-none font-extrabold tabular">{current}</span>
              <span className="text-[0.7rem] font-semibold text-muted">/ 28</span>
            </ProgressRing>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-primary">{t(UI.home.dayOf, { n: current })}</p>
              <h2 id="today-title" className="mt-0.5 text-lg leading-snug font-bold">
                {t(day.title)}
              </h2>
              <p className="mt-1 text-sm text-muted">{t(UI.home.daysDone, { n: done.size })}</p>
            </div>
          </div>
          <div className="mx-5 flex items-center gap-4 rounded-[var(--radius-control)] bg-surface-2 px-3 py-2">
            <PositionIllustration position={day.position} className="h-24 w-28 shrink-0" />
            <dl className="grid gap-1 text-sm">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-muted" aria-hidden />
                <dt className="sr-only">{t(UI.day.session)}</dt>
                <dd className="tabular">{t(UI.day.duration, { n: minutes })}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Leaf size={16} className="text-muted" aria-hidden />
                <dt className="sr-only">{t(UI.day.position)}</dt>
                <dd>{t(POSITION_LABEL[day.position])}</dd>
              </div>
            </dl>
          </div>
          {today && <p className="mx-5 mt-3 text-sm text-success">{t(UI.home.doneToday)}</p>}
          <div className="grid gap-2 p-5 sm:flex">
            <Button size="lg" className="sm:flex-1" icon={<Play size={20} aria-hidden />} onClick={() => navigate(`/play?src=program&day=${current}`)}>
              {t(UI.home.startSession)}
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate(`/day/${current}`)}>
              {t(UI.home.viewDay)}
            </Button>
          </div>
        </Panel>
      )}

      <Panel className="mb-5 p-5" aria-labelledby="week-title">
        <SectionTitle id="week-title">{t(UI.home.thisWeek)}</SectionTitle>
        <ol className="grid grid-cols-7 gap-1.5" aria-label={t(UI.home.weekLegend, { n: week.filter((d) => d.practised).length })}>
          {week.map((d) => (
            <li key={d.key} className="flex flex-col items-center gap-1.5">
              <span className={cx('text-xs font-semibold', d.isToday ? 'text-ink' : 'text-muted')}>{formatDate(d.date, t.lang, { weekday: 'narrow' })}</span>
              <span
                className={cx(
                  'flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs',
                  d.practised ? 'border-primary bg-primary text-primary-ink' : d.recovery ? 'border-blue bg-blue-soft text-blue' : 'border-line',
                  d.isToday && !d.practised && 'border-primary',
                  d.isFuture && 'opacity-50',
                )}
                aria-label={`${formatDate(d.date, t.lang, { weekday: 'long' })}: ${d.practised ? t(UI.program.completed) : d.recovery ? t(UI.progress.recovery) : '—'}`}
              >
                {d.practised ? <Check size={16} aria-hidden /> : d.recovery ? <Moon size={14} aria-hidden /> : null}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-muted">{t(UI.home.weekLegend, { n: week.filter((d) => d.practised).length })}</p>
        {!today && !restToday && !finished && (
          <Button
            size="sm"
            variant="ghost"
            className="mt-2 -ml-2"
            icon={<Moon size={16} aria-hidden />}
            onClick={() => db.recovery.put({ dateKey: dateKey(now), createdAt: new Date().toISOString() })}
          >
            {t(UI.home.recovery)}
          </Button>
        )}
        {restToday && !today && <p className="mt-2 text-sm text-blue">{t(UI.home.recoveryLogged)}</p>}
      </Panel>

      <Panel className="mb-5 p-5" aria-labelledby="tip-title">
        <SectionTitle id="tip-title">{t(UI.home.tip)}</SectionTitle>
        <p className="leading-relaxed">{t(tipForDate(now))}</p>
      </Panel>

      {!finished && upcoming.length > 0 && (
        <section aria-labelledby="next-title" className="mb-5">
          <SectionTitle id="next-title" action={<a className="text-sm font-semibold text-primary" href="#/program">{t(UI.nav.program)}</a>}>
            {t(UI.home.upNext)}
          </SectionTitle>
          <Panel as="div" className="divide-y divide-line overflow-hidden">
            {upcoming.map((d) => (
              <a key={d.day} href={`#/day/${d.day}`} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 font-display font-bold tabular">{d.day}</span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{t(d.title)}</span>
                  <span className="block text-sm text-muted">{t(UI.program.focus[d.focus])}</span>
                </span>
              </a>
            ))}
          </Panel>
        </section>
      )}

      {finished && (
        <Button variant="ghost" icon={<RotateCcw size={16} aria-hidden />} onClick={() => navigate('/finish')}>
          {t(UI.finish.restart)}
        </Button>
      )}
    </Shell>
  );
}
