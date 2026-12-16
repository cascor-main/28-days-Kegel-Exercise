// Captures key screens at 360, 390, 430, 768 and 1440 px wide into docs/screenshots.
// Needs a running preview: npm run build && npm run preview -- --port 4173
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const base = process.env.BASE || 'http://localhost:4173/';
const out = 'docs/screenshots';
const widths = [360, 390, 430, 768, 1440];
const screens = [
  ['home', '#/'],
  ['program', '#/program'],
  ['day1', '#/day/1'],
  ['learn', '#/learn'],
  ['progress', '#/progress'],
  ['settings', '#/settings'],
];

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w >= 768 ? 1000 : 800 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => localStorage.setItem('k28-settings', JSON.stringify({ state: { onboarded: true }, version: 1 })));
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  for (const [name, hash] of screens) {
    await page.goto(base + hash);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${name}-${w}.png` });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow) console.warn(`horizontal overflow: ${name} @ ${w}`);
  }
  // Onboarding and the guided player (fresh context state each time).
  await page.evaluate(() => localStorage.clear());
  await page.goto(base);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/onboarding-${w}.png` });
  await page.evaluate(() => localStorage.setItem('k28-settings', JSON.stringify({ state: { onboarded: true }, version: 1 })));
  await page.goto(base + '#/play?src=program&day=3');
  await page.waitForTimeout(7600);
  await page.screenshot({ path: `${out}/player-${w}.png` });
  if (errors.length) console.warn(`console errors @ ${w}:`, errors);
  await ctx.close();
}
await browser.close();
console.log('saved to', out);
