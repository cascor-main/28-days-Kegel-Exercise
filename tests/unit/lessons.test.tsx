import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { TIMELINES, toVtt, videoStem, cueAt } from '../../src/animation/lessons';
import { LessonFrame } from '../../src/animation/Stage';
import type { LessonId } from '../../src/data/lessons';
import type { Anatomy } from '../../src/animation/art';

const ids = Object.keys(TIMELINES) as LessonId[];
const anatomies: Anatomy[] = ['general', 'male', 'female'];

describe('lesson timelines', () => {
  it('captions are ordered, non-overlapping and inside the duration', () => {
    for (const id of ids) {
      for (const a of anatomies) {
        const tl = TIMELINES[id];
        const cues = tl.cues(a);
        expect(cues.length, id).toBeGreaterThan(3);
        cues.forEach((c, i) => {
          expect(c.end).toBeGreaterThan(c.start);
          expect(c.end).toBeLessThanOrEqual(tl.duration + 0.001);
          if (i > 0) expect(c.start).toBeGreaterThanOrEqual(cues[i - 1]!.end - 0.001);
        });
        expect(cueAt(cues, 0.1)).toBeDefined();
      }
    }
  });

  it('every frame renders (start, middle, end) in both languages and anatomies', () => {
    for (const id of ids) {
      const d = TIMELINES[id].duration;
      for (const t of [0, d * 0.25, d * 0.5, d * 0.75, d - 0.05]) {
        for (const anatomy of anatomies) {
          for (const lang of ['en', 'fil'] as const) {
            const html = renderToStaticMarkup(<LessonFrame id={id} t={t} ctx={{ anatomy, lang }} />);
            expect(html, `${id}@${t}`).toContain('<svg');
            expect(html).not.toContain('NaN');
          }
        }
      }
    }
  });

  it('animates: frames differ over time', () => {
    for (const id of ids) {
      const d = TIMELINES[id].duration;
      const a = renderToStaticMarkup(<LessonFrame id={id} t={d * 0.3} ctx={{ anatomy: 'general', lang: 'en' }} layer="art" />);
      const b = renderToStaticMarkup(<LessonFrame id={id} t={d * 0.3 + 1.3} ctx={{ anatomy: 'general', lang: 'en' }} layer="art" />);
      expect(a, id).not.toBe(b);
    }
  });

  it('anatomy-specific lessons have one video per anatomy', () => {
    expect(videoStem('v01', 'male')).toBe('v01-male');
    expect(videoStem('v03', 'male')).toBe('v03');
  });

  it('exports valid WebVTT', () => {
    const vtt = toVtt(TIMELINES.v02.cues('female'), 'fil');
    expect(vtt.startsWith('WEBVTT\n\n')).toBe(true);
    expect(vtt).toMatch(/\d{2}:\d{2}:\d{2}\.\d{3} --> \d{2}:\d{2}:\d{2}\.\d{3}/);
  });
});
