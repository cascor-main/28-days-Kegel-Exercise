import type { ReactNode } from 'react';
import { BookOpen, CalendarDays, ChartNoAxesColumn, House, Play, Settings, ArrowLeft } from 'lucide-react';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { cx, IconButton } from '../components/ui';
import { BrandMark } from '../components/Brand';
import { goBack } from './router';

export type Tab = 'home' | 'program' | 'train' | 'progress' | 'learn' | null;

const TABS = [
  { id: 'home', href: '#/', icon: House, label: UI.nav.home },
  { id: 'program', href: '#/program', icon: CalendarDays, label: UI.nav.program },
  { id: 'train', href: '#/train', icon: Play, label: UI.nav.train },
  { id: 'progress', href: '#/progress', icon: ChartNoAxesColumn, label: UI.nav.progress },
  { id: 'learn', href: '#/learn', icon: BookOpen, label: UI.nav.learn },
] as const;

export function Shell({ tab, title, back, children, hideSettings }: { tab: Tab; title?: string; back?: string; children: ReactNode; hideSettings?: boolean }) {
  const t = useT();
  return (
    <div className="min-h-dvh lg:flex">
      <a href="#main" className="sr-only-focusable fixed top-2 left-2 z-50 rounded-lg bg-primary px-3 py-2 text-primary-ink">
        {t(UI.common.skipToContent)}
      </a>

      {/* Desktop side rail */}
      <nav aria-label={t(UI.nav.main)} className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-line lg:bg-surface lg:px-4 lg:py-6">
        <a href="#/" className="mb-8 flex items-center gap-3 px-2">
          <BrandMark size={36} />
          <span className="font-display text-lg font-extrabold">Kegel 28</span>
        </a>
        <ul className="flex flex-col gap-1">
          {TABS.map((it) => {
            const active = tab === it.id;
            const Icon = it.icon;
            return (
              <li key={it.id}>
                <a
                  href={it.href}
                  aria-current={active ? 'page' : undefined}
                  className={cx('flex h-11 items-center gap-3 rounded-xl px-3 font-semibold transition-colors', active ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-surface-2 hover:text-ink')}
                >
                  <Icon size={20} aria-hidden />
                  {t(it.label)}
                </a>
              </li>
            );
          })}
        </ul>
        <a href="#/settings" className="mt-auto flex h-11 items-center gap-3 rounded-xl px-3 font-semibold text-muted hover:bg-surface-2 hover:text-ink">
          <Settings size={20} aria-hidden />
          {t(UI.nav.settings)}
        </a>
      </nav>

      <div className="min-w-0 flex-1">
        <header className="safe-top sticky top-0 z-30 border-b border-line/70 bg-bg">
          <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 px-3 sm:px-5">
            {back ? (
              <IconButton label={t(UI.common.back)} onClick={() => goBack(back)} className="-ml-1">
                <ArrowLeft size={22} />
              </IconButton>
            ) : (
              <a href="#/" className="flex items-center gap-2.5 lg:hidden" aria-label="Kegel 28">
                <BrandMark size={30} />
                <span className="font-display text-[1.05rem] font-extrabold">Kegel 28</span>
              </a>
            )}
            {title && <span className="truncate font-display text-[1.05rem] font-bold">{title}</span>}
            <div className="ml-auto">
              {!hideSettings && (
                <a href="#/settings" aria-label={t(UI.nav.settings)} title={t(UI.nav.settings)} className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-2 lg:hidden">
                  <Settings size={22} aria-hidden />
                </a>
              )}
            </div>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-3xl px-4 pt-5 pb-32 outline-none sm:px-6 lg:pb-16">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav aria-label={t(UI.nav.main)} className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface lg:hidden">
        <ul className="mx-auto grid h-[4.25rem] max-w-xl grid-cols-5 items-center">
          {TABS.map((it) => {
            const active = tab === it.id;
            const Icon = it.icon;
            if (it.id === 'train') {
              return (
                <li key={it.id} className="flex justify-center">
                  <a href={it.href} aria-current={active ? 'page' : undefined} className="flex flex-col items-center gap-0.5">
                    <span className={cx('-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-ink shadow-[0_6px_16px_-6px_rgba(8,127,120,0.7)] ring-4 ring-surface transition-transform active:scale-95')}>
                      <Icon size={24} fill="currentColor" aria-hidden />
                    </span>
                    <span className={cx('text-[0.7rem] font-semibold', active ? 'text-primary' : 'text-muted')}>{t(it.label)}</span>
                  </a>
                </li>
              );
            }
            return (
              <li key={it.id} className="flex justify-center">
                <a href={it.href} aria-current={active ? 'page' : undefined} className={cx('flex min-w-14 flex-col items-center gap-1 py-1', active ? 'text-primary' : 'text-muted hover:text-ink')}>
                  <Icon size={22} strokeWidth={active ? 2.4 : 2} aria-hidden />
                  <span className={cx('text-[0.7rem]', active ? 'font-bold' : 'font-medium')}>{t(it.label)}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
