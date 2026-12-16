import { useState } from 'react';
import { Check, Info, Moon, NotebookPen } from 'lucide-react';
import { Shell } from '../app/Shell';
import { formatDate, useT } from '../i18n';
import { UI } from '../i18n/ui';
import { getDay, PROGRAM } from '../data/program';
import { Dialog, Notice, PageHeader, Panel, SectionTitle, cx } from '../components/ui';
import { NoteEditor } from '../components/NoteEditor';
import { useProgram } from '../store/useProgram';
import { useNotes } from '../store/hooks';
import { activeDaysInWindow, minutesByDay, totalMinutes, TOTAL_DAYS } from '../store/progress';
import { formatClock } from '../engine/schedule';

function WeeklyChart({ data }: { data: { key: string; date: Date; minutes: number }[] }) {
  const t = useT();
  const max = Math.max(5, ...data.map((d) => d.minutes));
  return (
    <figure>
      <div className="flex h-36 items-end gap-2" role="list" aria-label={t(UI.progress.weeklyAxis)}>
        {data.map((d) => {
          const h = (d.minutes / max) * 100;
          const label = `${formatDate(d.date, t.lang, { weekday: 'long' })}: ${d.minutes} ${t(UI.common.min)}`;
          return (
            <div key={d.key} role="listitem" aria-label={label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-xs font-semibold text-muted tabular" aria-hidden>
                {d.minutes > 0 ? d.minutes : ''}
              </span>
              <div className={cx('w-full max-w-10 rounded-t-md', d.minutes > 0 ? 'bg-primary' : 'bg-surface-2')} style={{ height: d.minutes > 0 ? `${Math.max(6, h)}%` : '4px' }} />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-2" aria-hidden>
        {data.map((d) => (
          <span key={d.key} className="flex-1 text-center text-xs text-muted">
            {formatDate(d.date, t.lang, { weekday: 'short' })}
          </span>
        ))}
      </div>
      <figcaption className="mt-2 text-xs text-muted">{t(UI.progress.weeklyAxis)}</figcaption>
    </figure>
  );
}

export function ProgressScreen() {
  const t = useT();
  const { sessions, recovery, done, current, finished } = useProgram();
  const notes = useNotes();
  const [open, setOpen] = useState<number | null>(null);
  const now = new Date();
  const pct = Math.round((done.size / TOTAL_DAYS) * 100);
  const consistency = activeDaysInWindow(sessions, now, 14);
  const openDay = open ? getDay(open) : undefined;
  const daySessions = open ? sessions.filter((s) => s.kind === 'program' && s.day === open).slice().reverse() : [];

  return (
    <Shell tab="progress">
      <PageHeader title={t(UI.nav.progress)} />

      {sessions.length === 0 && (
        <div className="mb-5">
          <Notice icon={<Info size={18} aria-hidden />}>{t(UI.progress.empty)}</Notice>
        </div>
      )}

      <dl className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [UI.progress.days, `${done.size}/28`],
          [UI.progress.sessions, String(sessions.length)],
          [UI.progress.minutes, String(totalMinutes(sessions))],
          [UI.progress.completion, `${pct}%`],
        ].map(([label, value], i) => (
          <Panel key={i} as="div" className="p-4">
            <dt className="text-sm text-muted">{t(label as typeof UI.progress.days)}</dt>
            <dd className="font-display text-2xl font-extrabold tabular">{value as string}</dd>
          </Panel>
        ))}
      </dl>

      <Panel className="mb-5 p-5" aria-labelledby="cal">
        <SectionTitle id="cal">{t(UI.progress.calendar)}</SectionTitle>
        <ol className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {PROGRAM.map((d) => {
            const isDone = done.has(d.day);
            const isCurrent = !finished && d.day === current;
            const hasNote = notes.some((n) => n.day === d.day);
            return (
              <li key={d.day}>
                <button
                  type="button"
                  onClick={() => setOpen(d.day)}
                  aria-label={`${t(UI.common.dayN, { n: d.day })}: ${t(d.title)}${isDone ? ` — ${t(UI.program.completed)}` : isCurrent ? ` — ${t(UI.program.current)}` : ''}`}
                  className={cx(
                    'relative flex aspect-square w-full flex-col items-center justify-center rounded-xl font-display text-sm font-bold tabular transition-colors sm:text-base',
                    isDone ? 'bg-primary text-primary-ink' : isCurrent ? 'border-2 border-primary text-primary' : 'bg-surface-2 hover:brightness-95',
                  )}
                >
                  {d.day}
                  {isDone && <Check size={12} className="absolute right-1 bottom-1" aria-hidden />}
                  {hasNote && <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-blue" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-primary" aria-hidden /> {t(UI.program.completed)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border-2 border-primary" aria-hidden /> {t(UI.program.current)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-blue" aria-hidden /> {t(UI.progress.notes)}
          </span>
        </p>
      </Panel>

      <Panel className="mb-5 p-5" aria-labelledby="wk">
        <SectionTitle id="wk">{t(UI.progress.weekly)}</SectionTitle>
        <WeeklyChart data={minutesByDay(sessions, now, 7)} />
      </Panel>

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <Panel className="p-5">
          <h2 className="text-sm text-muted">{t(UI.progress.consistency)}</h2>
          <p className="font-display text-3xl font-extrabold tabular">
            {consistency}
            <span className="text-lg text-muted">/14</span>
          </p>
          <div className="mt-2 flex gap-1" aria-hidden>
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className={cx('h-2 flex-1 rounded-full', i < consistency ? 'bg-primary' : 'bg-surface-2')} />
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">{t(UI.progress.consistencyNote)}</p>
        </Panel>
        <Panel className="p-5">
          <h2 className="text-sm text-muted">{t(UI.progress.recovery)}</h2>
          <p className="flex items-center gap-2 font-display text-3xl font-extrabold tabular">
            <Moon size={22} className="text-blue" aria-hidden />
            {recovery.length}
          </p>
        </Panel>
      </div>

      <Panel className="mb-5 p-5" aria-labelledby="nt">
        <SectionTitle id="nt">{t(UI.progress.notes)}</SectionTitle>
        {notes.length === 0 ? (
          <p className="text-sm text-muted">{t(UI.progress.noNotes)}</p>
        ) : (
          <ul className="divide-y divide-line">
            {notes
              .slice()
              .sort((a, b) => a.day - b.day)
              .map((n) => (
                <li key={n.day} className="py-3">
                  <button type="button" className="w-full text-left" onClick={() => setOpen(n.day)}>
                    <span className="flex items-center gap-2 text-sm font-semibold text-primary">
                      <NotebookPen size={14} aria-hidden /> {t(UI.common.dayN, { n: n.day })} · {formatDate(n.updatedAt, t.lang)}
                    </span>
                    <span className="mt-1 line-clamp-3 block whitespace-pre-wrap">{n.text}</span>
                  </button>
                </li>
              ))}
          </ul>
        )}
      </Panel>

      <Notice icon={<Info size={18} aria-hidden />}>{t(UI.progress.noScore)}</Notice>

      <Dialog open={!!openDay} onClose={() => setOpen(null)} title={openDay ? `${t(UI.common.dayN, { n: openDay.day })} · ${t(openDay.title)}` : ''}>
        {openDay && (
          <div className="grid gap-4">
            <div>
              <h3 className="mb-1.5 font-semibold">{t(UI.progress.sessionsOnDay)}</h3>
              {daySessions.length === 0 ? (
                <p className="text-sm text-muted">{t(UI.progress.none)}</p>
              ) : (
                <ul className="grid gap-1 text-sm">
                  {daySessions.map((s) => (
                    <li key={s.id} className="flex justify-between gap-2 tabular">
                      <span>{formatDate(s.startedAt, t.lang, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
                      <span className="text-muted">
                        {formatClock(s.activeSec)}
                        {!s.completed && ` · ${t(UI.progress.partialTag)}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <NoteEditor day={openDay.day} label={t(UI.progress.dayNote, { n: openDay.day })} />
            <a href={`#/day/${openDay.day}`} onClick={() => setOpen(null)} className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] bg-primary px-5 font-semibold text-primary-ink">
              {t(UI.progress.openDay, { n: openDay.day })}
            </a>
          </div>
        )}
      </Dialog>
    </Shell>
  );
}
