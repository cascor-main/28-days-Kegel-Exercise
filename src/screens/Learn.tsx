import { BookOpen, ExternalLink, Film, Info, Play, Leaf } from 'lucide-react';
import { Shell } from '../app/Shell';
import { navigate } from '../app/router';
import { formatDate, useT } from '../i18n';
import { UI } from '../i18n/ui';
import { LESSONS, type LessonId } from '../data/lessons';
import { ARTICLES, getArticle } from '../data/articles';
import { getRef, REFERENCES, SOURCES_CHECKED, type Reference } from '../data/references';
import { Button, Notice, PageHeader, Panel, RowLink, SectionTitle } from '../components/ui';
import { LessonPlayer } from '../animation/LessonPlayer';
import { useProgram } from '../store/useProgram';
import { NotFound } from './NotFound';

function RefItem({ r }: { r: Reference }) {
  return (
    <li className="py-3">
      <a href={r.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-2 font-semibold text-primary underline-offset-2 hover:underline">
        <span>{r.title}</span>
        <ExternalLink size={14} className="mt-1 shrink-0" aria-hidden />
      </a>
      <p className="text-sm text-muted">{r.publisher}</p>
    </li>
  );
}

export function LearnScreen() {
  const t = useT();
  return (
    <Shell tab="learn">
      <PageHeader title={t(UI.nav.learn)} subtitle={t(UI.learn.intro)} />
      <section aria-labelledby="ls" className="mb-6">
        <SectionTitle id="ls">{t(UI.learn.lessons)}</SectionTitle>
        <Panel as="div" className="divide-y divide-line overflow-hidden">
          {LESSONS.map((l) => (
            <RowLink
              key={l.id}
              href={`#/lesson/${l.id}`}
              leading={
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Film size={18} aria-hidden />
                </span>
              }
              title={`${l.number}. ${t(l.title)}`}
              subtitle={t(l.summary)}
            />
          ))}
        </Panel>
      </section>
      <section aria-labelledby="ar" className="mb-6">
        <SectionTitle id="ar">{t(UI.learn.articles)}</SectionTitle>
        <Panel as="div" className="divide-y divide-line overflow-hidden">
          {ARTICLES.map((a) => (
            <RowLink
              key={a.id}
              href={`#/learn/${a.id}`}
              leading={
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 text-ink">
                  <BookOpen size={18} aria-hidden />
                </span>
              }
              title={t(a.title)}
              subtitle={`${t(a.summary)} · ${t(UI.learn.readMin, { n: a.minutes })}`}
            />
          ))}
        </Panel>
      </section>
      <Panel as="div" className="mb-5 overflow-hidden">
        <RowLink href="#/learn/references" title={t(UI.learn.allReferences)} subtitle={t(UI.learn.reviewed, { date: formatDate(SOURCES_CHECKED, t.lang, { year: 'numeric', month: 'long', day: 'numeric' }) })} />
      </Panel>
      <Notice icon={<Info size={18} aria-hidden />}>{t(UI.learn.clinical)}</Notice>
    </Shell>
  );
}

export function ArticleScreen({ id }: { id: string }) {
  const t = useT();
  const a = getArticle(id);
  if (!a) return <NotFound />;
  const refs = a.refs.map(getRef).filter((r): r is Reference => !!r);
  return (
    <Shell tab="learn" back="/learn" title={t(UI.learn.articles)}>
      <article className="prose-k">
        <header className="mb-6">
          <p className="mb-1 text-sm font-semibold text-primary">{t(UI.learn.readMin, { n: a.minutes })}</p>
          <h1 className="text-[1.75rem] leading-tight font-extrabold">{t(a.title)}</h1>
          <p className="mt-2 text-lg text-muted">{t(a.summary)}</p>
        </header>
        {a.sections.map((s, i) => (
          <section key={i} className="mb-6">
            {s.heading && <h2 className="mb-2 text-lg font-bold">{t(s.heading)}</h2>}
            {s.paragraphs?.map((p, j) => (
              <p key={j} className="mb-3 leading-relaxed">
                {t(p)}
              </p>
            ))}
            {s.bullets && (
              <ul className="mb-3 grid list-disc gap-1.5 pl-5 leading-relaxed">
                {s.bullets.map((b, j) => (
                  <li key={j}>{t(b)}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
      <Panel className="mt-8 p-5" aria-labelledby="src">
        <SectionTitle id="src">{t(UI.learn.sources)}</SectionTitle>
        <ul className="divide-y divide-line">
          {refs.map((r) => (
            <RefItem key={r.id} r={r} />
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">{t(UI.learn.reviewed, { date: formatDate(SOURCES_CHECKED, t.lang, { year: 'numeric', month: 'long', day: 'numeric' }) })}</p>
      </Panel>
      <div className="mt-5">
        <Notice icon={<Info size={18} aria-hidden />}>{t(UI.learn.clinical)}</Notice>
      </div>
    </Shell>
  );
}

export function ReferencesScreen() {
  const t = useT();
  return (
    <Shell tab="learn" back="/learn" title={t(UI.learn.references)}>
      <PageHeader title={t(UI.learn.references)} subtitle={t(UI.learn.reviewed, { date: formatDate(SOURCES_CHECKED, t.lang, { year: 'numeric', month: 'long', day: 'numeric' }) })} />
      <Panel className="px-5">
        <ul className="divide-y divide-line">
          {REFERENCES.map((r) => (
            <RefItem key={r.id} r={r} />
          ))}
        </ul>
      </Panel>
    </Shell>
  );
}

export function LessonScreen({ id }: { id: string }) {
  const t = useT();
  const { current, finished } = useProgram();
  const lesson = LESSONS.find((l) => l.id === id);
  if (!lesson) return <NotFound />;
  const idx = LESSONS.indexOf(lesson);
  const next = LESSONS[idx + 1];
  const relax = lesson.id === 'v06';
  const follow = relax ? '/play?src=relaxation' : finished ? '/play?src=maintenance' : `/play?src=program&day=${current}`;
  return (
    <Shell tab="learn" back="/learn" title={t(UI.lesson.lessonN, { n: lesson.number })}>
      <header className="mb-4">
        <p className="mb-1 text-sm font-semibold text-primary">{t(UI.lesson.lessonN, { n: lesson.number })}</p>
        <h1 className="text-[1.75rem] leading-tight font-extrabold">{t(lesson.title)}</h1>
        <p className="mt-2 text-muted">{t(lesson.summary)}</p>
      </header>
      <LessonPlayer key={lesson.id} id={lesson.id as LessonId} />
      {lesson.id !== 'v01' && lesson.id !== 'v07' && (
        <Button size="lg" block className="mt-5" icon={relax ? <Leaf size={20} aria-hidden /> : <Play size={20} aria-hidden />} onClick={() => navigate(follow)}>
          {t(UI.lesson.followAlong)}
        </Button>
      )}
      {next && (
        <Panel as="div" className="mt-5 overflow-hidden">
          <RowLink href={`#/lesson/${next.id}`} title={`${next.number}. ${t(next.title)}`} subtitle={t(UI.home.upNext)} />
        </Panel>
      )}
    </Shell>
  );
}
