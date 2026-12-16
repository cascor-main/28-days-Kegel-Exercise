// Renders the source images @capacitor/assets turns into Android launcher icons and splash screens.
// Usage: node scripts/render-android-assets.mjs && npx capacitor-assets generate --android
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'assets');
const PATH = 'M24,34 C24,66 58,70 66,48 C71,34 58,27 51,36 C44,46 56,62 76,56';
const TEAL = '#087F78';

const mark = (scale, stroke = '#FFFFFF') => {
  const offset = (100 - 100 * scale) / 2;
  return `<g transform="translate(${offset} ${offset}) scale(${scale})"><path d="${PATH}" fill="none" stroke="${stroke}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
};

const files = {
  // Legacy square icon: full-bleed teal with the mark inside the safe area.
  'icon-only.png': [1024, `<rect width="100" height="100" fill="${TEAL}"/>${mark(0.72)}`],
  // Adaptive icon layers: the launcher masks the shape, so the mark stays inside the inner 66%.
  'icon-foreground.png': [1024, mark(0.6)],
  'icon-background.png': [1024, `<rect width="100" height="100" fill="${TEAL}"/>`],
  'splash.png': [2732, `<rect width="100" height="100" fill="#F8FAF9"/><g transform="translate(40 40) scale(0.2)"><rect width="100" height="100" rx="22" fill="${TEAL}"/>${mark(1)}</g>`],
  'splash-dark.png': [2732, `<rect width="100" height="100" fill="#0D191E"/><g transform="translate(40 40) scale(0.2)"><rect width="100" height="100" rx="22" fill="${TEAL}"/>${mark(1)}</g>`],
};

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, [size, body]] of Object.entries(files)) {
  await page.setViewportSize({ width: Math.min(size, 1400), height: Math.min(size, 1400) });
  await page.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${body}</svg></body></html>`);
  await page.locator('svg').screenshot({ path: path.join(out, name), omitBackground: true });
  console.log('wrote', name);
}
await browser.close();
