/**
 * Development-only harness used by scripts/render-videos.mjs to capture
 * lesson frames deterministically. Not part of the production bundle.
 */
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import './styles/index.css';
import { LessonFrame } from './animation/Stage';
import type { LessonId } from './data/lessons';
import type { Anatomy } from './animation/art';
import type { Lang } from './i18n/types';
import { TIMELINES, toVtt, videoStem } from './animation/lessons';

const params = new URLSearchParams(location.search);
const root = createRoot(document.getElementById('root')!);
document.getElementById('root')!.className = 'k-stage';

interface FrameReq { id: LessonId; t: number; anatomy: Anatomy; lang: Lang; layer: 'all' | 'art' | 'text' }
function draw(f: FrameReq) {
  flushSync(() => {
    root.render(<LessonFrame id={f.id} t={f.t} ctx={{ anatomy: f.anatomy, lang: f.lang }} layer={f.layer} className="block h-[360px] w-[640px]" />);
  });
}
interface Job { stem: string; id: LessonId; anatomy: Anatomy; duration: number; vtt: Record<Lang, string> }
declare global {
  interface Window { __frame: (f: FrameReq) => void; __jobs: () => Job[] }
}
window.__frame = draw;
/** Every distinct video to render, with its captions. */
window.__jobs = () => {
  const out = new Map<string, Job>();
  for (const id of Object.keys(TIMELINES) as LessonId[]) {
    for (const anatomy of ['general', 'male', 'female'] as Anatomy[]) {
      const stem = videoStem(id, anatomy);
      if (out.has(stem)) continue;
      const tl = TIMELINES[id];
      const cues = tl.cues(anatomy);
      out.set(stem, { stem, id, anatomy, duration: tl.duration, vtt: { en: toVtt(cues, 'en'), fil: toVtt(cues, 'fil') } });
    }
  }
  return [...out.values()];
};
const sheet = params.get('sheet');
if (sheet) {
  // Contact sheet for visual review: ?sheet=v01:10:female,v02:13
  document.getElementById('root')!.style.width = 'auto';
  root.render(
    <div className="k-stage" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 8, background: '#888' }}>
      {sheet.split(',').map((spec) => {
        const [id, t, anatomy = 'general', lang = 'en'] = spec.split(':');
        return <LessonFrame key={spec} id={id as LessonId} t={Number(t)} ctx={{ anatomy: anatomy as Anatomy, lang: lang as Lang }} className="block h-[360px] w-[640px]" />;
      })}
    </div>,
  );
} else draw({
  id: (params.get('id') as LessonId) || 'v01',
  t: Number(params.get('t') || 20),
  anatomy: (params.get('anatomy') as Anatomy) || 'general',
  lang: (params.get('lang') as Lang) || 'en',
  layer: (params.get('layer') as FrameReq['layer']) || 'all',
});
