import { TIMELINES, type RenderCtx } from './lessons';
import type { LessonId } from '../data/lessons';
import { STAGE_H, STAGE_W } from './kit';

/**
 * Draws one moment of a lesson. `layer` selects artwork, text or both:
 * videos are rendered with art only and the live text layer sits on top.
 */
export function LessonFrame({ id, t, ctx, layer = 'all', className }: { id: LessonId; t: number; ctx: RenderCtx; layer?: 'all' | 'art' | 'text'; className?: string }) {
  const tl = TIMELINES[id];
  const { art, text } = tl.render(Math.min(t, tl.duration - 0.001), ctx);
  return (
    <svg
      viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
      className={className}
      role="presentation"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      {layer !== 'text' && <rect width={STAGE_W} height={STAGE_H} fill="var(--a-paper)" />}
      {layer !== 'text' && art}
      {layer !== 'art' && text}
    </svg>
  );
}
