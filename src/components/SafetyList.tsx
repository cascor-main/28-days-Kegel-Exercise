import { ShieldAlert } from 'lucide-react';
import { useT } from '../i18n';
import { SAFETY } from '../data/safety';
import { cx } from './ui';

/** The safety and technique essentials (onboarding step 5 and Settings). */
export function SafetyList() {
  const t = useT();
  return (
    <div className="grid gap-3">
      {SAFETY.map((b) => {
        const caution = b.id === 'caution' || b.id === 'stop';
        return (
          <section key={b.id} className={cx('rounded-[var(--radius-control)] px-4 py-3', caution ? 'bg-warn-soft' : 'bg-surface-2')} aria-labelledby={`safety-${b.id}`}>
            <h3 id={`safety-${b.id}`} className="mb-1 flex items-center gap-2 font-bold">
              {caution && <ShieldAlert size={18} className="text-warn" aria-hidden />}
              {t(b.title)}
            </h3>
            {b.body.map((p, i) => (
              <p key={i} className="mt-1 text-[0.95rem] leading-relaxed">
                {t(p)}
              </p>
            ))}
          </section>
        );
      })}
    </div>
  );
}
