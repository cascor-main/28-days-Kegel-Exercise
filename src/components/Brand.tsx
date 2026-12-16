/** The Kegel 28 mark: one continuous curve — a supportive sling that lifts into a gentle loop. */
export const BRAND_PATH = 'M24,34 C24,66 58,70 66,48 C71,34 58,27 51,36 C44,46 56,62 76,56';

export function BrandMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect width="100" height="100" rx="26" fill="var(--k-primary)" />
      <path d={BRAND_PATH} fill="none" stroke="var(--k-primary-ink)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Large animated line used on the welcome screen. Draws itself once (skipped with reduced motion). */
export function BrandLine({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d={BRAND_PATH} pathLength={1} className="k-draw" fill="none" stroke="var(--k-primary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
