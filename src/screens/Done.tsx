import { useEffect, useState } from 'react';
import { Check, Heart, House, ArrowRight, Info, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { Shell } from '../app/Shell';
import { navigate } from '../app/router';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { getDay } from '../data/program';
import { Button, Notice, Panel, cx } from '../components/ui';
import { NoteEditor } from '../components/NoteEditor';
import { db, type Feeling, type SessionRecord } from '../store/db';
import { formatClock } from '../engine/schedule';
import { useProgram } from '../store/useProgram';

const FEELINGS: Feeling[] = ['good', 'okay', 'pain'];

export function DoneScreen({ id }: { id: number }) {
  const t = useT();
  const [rec, setRec] = useState<SessionRecord | null | undefined>(undefined);
  const { finished } = useProgram();
  useEffect(() => {
    void db.sessions.get(id).then((r) => setRec(r ?? null));
  }, [id]);

  if (rec === undefined) return <Shell tab={null}>{null}</Shell>;
  if (rec === null) {
    navigate('/', { replace: true });
    return null;
  }

  const day = rec.day ? getDay(rec.day) : undefined;
  const isRelax = rec.contractions === 0;
  const setFeeling = async (f: Feeling) => {
    await db.sessions.update(id, { feeling: f });
    setRec({ ...rec, feeling: f });
  };
  const nextDay = rec.kind === 'program' && rec.day && rec.day < 28 ? rec.day + 1 : null;

  return (
    <Shell tab={null}>
      <div className="mb-6 flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className={cx('mb-4 flex h-20 w-20 items-center justify-center rounded-full', rec.completed ? 'bg-success text-white' : 'bg-blue-soft text-blue')}
        >
          {rec.completed ? <Check size={40} aria-hidden /> : <Heart size={34} aria-hidden />}
        </motion.div>
        <h1 className="text-[1.75rem] leading-tight font-extrabold">{t(rec.completed ? UI.complete.title : UI.complete.partial)}</h1>
        {day && <p className="mt-1 font-semibold text-muted">{t(UI.common.dayN, { n: day.day })} · {t(day.title)}</p>}
        {!rec.completed && <p className="mt-3 max-w-md text-muted">{t(UI.complete.partialBody)}</p>}
        {rec.completed && day && <p className="mt-3 max-w-md leading-relaxed">{t(day.summary)}</p>}
      </div>

      <dl className="mb-6 grid grid-cols-2 gap-3">
        <Panel as="div" className="p-4 text-center">
          <dt className="text-sm text-muted">{t(UI.complete.active)}</dt>
          <dd className="font-display text-2xl font-extrabold tabular">{formatClock(rec.activeSec)}</dd>
        </Panel>
        <Panel as="div" className="p-4 text-center">
          <dt className="text-sm text-muted">{t(isRelax ? UI.day.session : UI.complete.squeezes)}</dt>
          <dd className={cx('font-display font-extrabold tabular', isRelax ? 'pt-1 text-lg' : 'text-2xl')}>{isRelax ? t(UI.progress.sessionKind[rec.kind]) : rec.contractions}</dd>
        </Panel>
      </dl>

      <Panel className="mb-5 p-5" aria-labelledby="feel">
        <h2 id="feel" className="mb-3 font-bold">
          {t(UI.complete.feeling)}
        </h2>
        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-labelledby="feel">
          {FEELINGS.map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={rec.feeling === f}
              onClick={() => setFeeling(f)}
              className={cx(
                'min-h-12 rounded-[var(--radius-control)] border px-3 py-2 text-sm font-semibold transition-colors',
                rec.feeling === f ? (f === 'pain' ? 'border-warn bg-warn-soft' : 'border-primary bg-primary-soft text-primary') : 'border-line hover:bg-surface-2',
              )}
            >
              {t(UI.complete[f])}
            </button>
          ))}
        </div>
        {rec.feeling === 'okay' && (
          <div className="mt-3">
            <Notice icon={<Info size={18} aria-hidden />}>{t(UI.complete.okayAdvice)}</Notice>
          </div>
        )}
        {rec.feeling === 'pain' && (
          <div className="mt-3">
            <Notice tone="warn" icon={<ShieldAlert size={18} aria-hidden />}>
              {t(UI.complete.painAdvice)}
            </Notice>
          </div>
        )}
      </Panel>

      {rec.day && (
        <Panel className="mb-6 p-5">
          <NoteEditor day={rec.day} />
        </Panel>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        {rec.kind === 'program' && rec.day === 28 && rec.completed && finished ? (
          <Button size="lg" className="sm:flex-1" icon={<ArrowRight size={20} aria-hidden />} onClick={() => navigate('/finish')}>
            {t(UI.complete.finishProgram)}
          </Button>
        ) : (
          nextDay &&
          rec.completed && (
            <Button size="lg" className="sm:flex-1" icon={<ArrowRight size={20} aria-hidden />} onClick={() => navigate(`/day/${nextDay}`)}>
              {t(UI.complete.next, { n: nextDay })}
            </Button>
          )
        )}
        <Button size="lg" variant="secondary" className="sm:flex-1" icon={<House size={18} aria-hidden />} onClick={() => navigate('/')}>
          {t(UI.complete.home)}
        </Button>
      </div>
    </Shell>
  );
}
