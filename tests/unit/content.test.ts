import { describe, expect, it } from 'vitest';
import { PROGRAM, WEEKS, MAINTENANCE_PLAN } from '../../src/data/program';
import { ARTICLES, TIPS } from '../../src/data/articles';
import { LESSONS } from '../../src/data/lessons';
import { REFERENCES, getRef } from '../../src/data/references';
import { SAFETY, DISCLAIMER, PRIVACY } from '../../src/data/safety';
import { PHASE_LABEL, VOICE, PHASE_HINT, POSITION_LABEL } from '../../src/data/phases';
import { UI } from '../../src/i18n/ui';
import { TIMELINES } from '../../src/animation/lessons';
import { countContractions, LIMITS, planDurationSec, buildPhases } from '../../src/engine/schedule';

/** Walk any structure and collect every {en, fil} pair. */
function collect(x: unknown, path = '', out: { path: string; en: string; fil: string }[] = []) {
  if (Array.isArray(x)) x.forEach((v, i) => collect(v, `${path}[${i}]`, out));
  else if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>;
    if (typeof o.en === 'string' && typeof o.fil === 'string') out.push({ path, en: o.en, fil: o.fil });
    else for (const [k, v] of Object.entries(o)) collect(v, `${path}.${k}`, out);
  }
  return out;
}

describe('translations', () => {
  const all = collect({ UI, PROGRAM, WEEKS, ARTICLES, TIPS, LESSONS, SAFETY, DISCLAIMER, PRIVACY, PHASE_LABEL, VOICE, PHASE_HINT, POSITION_LABEL });
  it('every string exists in English and Filipino', () => {
    expect(all.length).toBeGreaterThan(500);
    for (const s of all) {
      expect(s.en.trim(), s.path).not.toBe('');
      expect(s.fil.trim(), s.path).not.toBe('');
    }
  });
  it('placeholders match between languages', () => {
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
    for (const s of all) expect(vars(s.fil), s.path).toBe(vars(s.en));
  });
  it('contains no placeholder or filler text', () => {
    for (const s of all) expect(`${s.en} ${s.fil}`.toLowerCase(), s.path).not.toMatch(/lorem|ipsum|todo|tbd|xxx/);
  });
});

describe('28-day program', () => {
  it('has 28 consecutive days in 4 weeks of 7', () => {
    expect(PROGRAM.map((d) => d.day)).toEqual(Array.from({ length: 28 }, (_, i) => i + 1));
    for (const w of [1, 2, 3, 4]) expect(PROGRAM.filter((d) => d.week === w)).toHaveLength(7);
  });
  it('has unique titles and a lesson for each day', () => {
    // The specified schedule uses "Recovery and Review" for both day 14 and day 21; every other title is unique.
    const titles = PROGRAM.filter((d) => d.title.en !== 'Recovery and Review').map((d) => d.title.en);
    expect(new Set(titles).size).toBe(titles.length);
    expect(PROGRAM.filter((d) => d.title.en === 'Recovery and Review').map((d) => d.day)).toEqual([14, 21]);
    for (const d of PROGRAM) expect(TIMELINES[d.lessonId], `day ${d.day}`).toBeDefined();
  });
  it('keeps every session conservative', () => {
    for (const d of PROGRAM) {
      const sec = planDurationSec(d.plan);
      expect(sec, `day ${d.day}`).toBeLessThanOrEqual(LIMITS.softMaxSessionSec);
      for (const b of d.plan.blocks) {
        if (b.kind === 'relaxation') continue;
        expect(b.contractSec).toBeLessThanOrEqual(LIMITS.contractSec.max);
        expect(b.reps).toBeLessThanOrEqual(LIMITS.reps.max);
        expect(b.relaxSec, `day ${d.day} relax >= squeeze`).toBeGreaterThanOrEqual(b.contractSec);
      }
      expect(buildPhases(d.plan).length).toBeGreaterThan(2);
    }
  });
  it('includes relaxation-only days', () => {
    expect(PROGRAM.filter((d) => countContractions(d.plan) === 0).length).toBeGreaterThanOrEqual(3);
  });
  it('maintenance plan is short', () => {
    expect(planDurationSec(MAINTENANCE_PLAN)).toBeLessThanOrEqual(LIMITS.softMaxSessionSec);
  });
});

describe('learn library', () => {
  it('has 11 articles and 8 lessons', () => {
    expect(ARTICLES).toHaveLength(11);
    expect(LESSONS).toHaveLength(8);
    expect(Object.keys(TIMELINES)).toHaveLength(8);
  });
  it('every article cites known references with https links', () => {
    for (const a of ARTICLES) {
      expect(a.refs.length, a.id).toBeGreaterThan(0);
      for (const r of a.refs) expect(getRef(r), `${a.id} → ${r}`).toBeDefined();
    }
    for (const r of REFERENCES) expect(r.url).toMatch(/^https:\/\//);
  });
});
