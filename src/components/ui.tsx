import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ChevronRight, Minus, Plus, X } from 'lucide-react';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft';

export function Button({
  variant = 'primary',
  size = 'md',
  block,
  className,
  children,
  icon,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg'; block?: boolean; icon?: ReactNode }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,transform,opacity] duration-150 active:scale-[0.98] disabled:opacity-50 select-none',
        size === 'sm' && 'h-9 px-3.5 text-sm rounded-[0.7rem]',
        size === 'md' && 'h-12 px-5 text-[0.95rem] rounded-[var(--radius-control)]',
        size === 'lg' && 'h-14 px-6 text-base rounded-[var(--radius-control)]',
        variant === 'primary' && 'bg-primary text-primary-ink hover:brightness-105',
        variant === 'secondary' && 'bg-surface text-ink border border-line hover:bg-surface-2',
        variant === 'soft' && 'bg-primary-soft text-primary hover:brightness-[0.98]',
        variant === 'ghost' && 'text-primary hover:bg-primary-soft',
        variant === 'danger' && 'bg-warn text-white hover:brightness-105',
        block && 'w-full',
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconButton({ label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cx('inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface-2 transition-colors', className)}
    >
      {children}
    </button>
  );
}

export function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="block font-medium">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          'relative h-8 w-14 shrink-0 rounded-full transition-colors duration-200',
          checked ? 'bg-primary' : 'bg-line',
          disabled && 'opacity-50',
        )}
      >
        <span className={cx('absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200', checked && 'translate-x-6')} />
        <span className="sr-only">{checked ? 'on' : 'off'}</span>
      </button>
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label, hideLabel }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string; hideLabel?: boolean }) {
  const id = useId();
  return (
    <div>
      {!hideLabel && (
        <div id={id} className="mb-1.5 font-medium">
          {label}
        </div>
      )}
    <div role="radiogroup" aria-label={hideLabel ? label : undefined} aria-labelledby={hideLabel ? undefined : id} className="grid gap-1 rounded-[var(--radius-control)] bg-surface-2 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cx(
            'h-10 rounded-[0.65rem] px-2 text-sm font-semibold transition-colors',
            value === o.id ? 'bg-surface text-ink shadow-sm ring-1 ring-line dark:bg-primary-soft dark:text-primary dark:ring-primary/40' : 'text-muted hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
    </div>
  );
}

export function Stepper({ label, value, min, max, step = 1, unit, onChange, hint }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void; hint?: string }) {
  const t = useT();
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <div className="font-medium">{label}</div>
        {hint && <div className="text-sm text-muted">{hint}</div>}
      </div>
      <div className="flex shrink-0 items-center gap-1" role="group" aria-label={label}>
        <IconButton label={t(UI.common.decrease, { label })} onClick={() => onChange(Math.max(min, value - step))} disabled={value <= min} className="bg-surface-2 disabled:opacity-40">
          <Minus size={18} />
        </IconButton>
        <output className="tabular w-16 text-center text-lg font-semibold" aria-live="polite">
          {value}
          {unit && <span className="ml-0.5 text-sm font-medium text-muted">{unit}</span>}
        </output>
        <IconButton label={t(UI.common.increase, { label })} onClick={() => onChange(Math.min(max, value + step))} disabled={value >= max} className="bg-surface-2 disabled:opacity-40">
          <Plus size={18} />
        </IconButton>
      </div>
    </div>
  );
}

export function ProgressRing({ value, size = 120, stroke = 10, children, label, color = 'var(--k-primary)' }: { value: number; size?: number; stroke?: number; children?: ReactNode; label: string; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--k-surface-2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: 'stroke-dashoffset 600ms ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export function SectionTitle({ children, action, id }: { children: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 id={id} className="text-[1.05rem] font-bold">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function Panel({ children, className, as: As = 'section', ...rest }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'article'; 'aria-labelledby'?: string }) {
  return (
    <As {...rest} className={cx('rounded-[var(--radius-card)] border border-line bg-surface', className)}>
      {children}
    </As>
  );
}

export function RowLink({ href, title, subtitle, leading, trailing, onClick }: { href?: string; title: ReactNode; subtitle?: ReactNode; leading?: ReactNode; trailing?: ReactNode; onClick?: () => void }) {
  const inner = (
    <>
      {leading && <span className="shrink-0">{leading}</span>}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {subtitle && <span className="mt-0.5 block text-sm text-muted">{subtitle}</span>}
      </span>
      {trailing ?? <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />}
    </>
  );
  const cls = 'flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-surface-2 transition-colors';
  return href ? (
    <a href={href} className={cls}>
      {inner}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export function Notice({ tone = 'info', children, icon }: { tone?: 'info' | 'warn' | 'success'; children: ReactNode; icon?: ReactNode }) {
  return (
    <div
      role={tone === 'warn' ? 'note' : undefined}
      className={cx(
        'flex gap-3 rounded-[var(--radius-control)] px-4 py-3 text-sm leading-relaxed',
        tone === 'info' && 'bg-blue-soft text-ink',
        tone === 'warn' && 'bg-warn-soft text-ink',
        tone === 'success' && 'bg-success-soft text-ink',
      )}
    >
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function Dialog({ open, onClose, title, children, actions }: { open: boolean; onClose: () => void; title: string; children: ReactNode; actions?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = useT();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal?.();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(92vw,28rem)] rounded-[var(--radius-card)] border border-line bg-surface p-0 text-ink backdrop:bg-black/40"
    >
      {open && (
        <div className="p-5">
          <div className="mb-3 flex items-start justify-between gap-3">
            <h2 id="dialog-title" className="text-lg font-bold">
              {title}
            </h2>
            <IconButton label={t(UI.common.close)} onClick={onClose} className="-mt-2 -mr-2">
              <X size={20} />
            </IconButton>
          </div>
          <div className="text-[0.95rem] leading-relaxed text-ink">{children}</div>
          {actions && <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{actions}</div>}
        </div>
      )}
    </dialog>
  );
}

export function PageHeader({ title, subtitle, eyebrow }: { title: string; subtitle?: string; eyebrow?: string }) {
  return (
    <header className="mb-6">
      {eyebrow && <p className="mb-1 text-sm font-semibold text-primary">{eyebrow}</p>}
      <h1 className="text-[1.75rem] leading-tight font-extrabold">{title}</h1>
      {subtitle && <p className="mt-2 max-w-prose text-muted">{subtitle}</p>}
    </header>
  );
}
