// Rasterises the Kegel 28 mark (one continuous curve) into the PWA icon set.
// Usage: node scripts/render-icons.mjs
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public', 'icons');
const PATH = 'M24,34 C24,66 58,70 66,48 C71,34 58,27 51,36 C44,46 56,62 76,56';
const TEAL = '#087F78';

/** Standard icon: rounded square. Maskable: full-bleed, mark kept inside the 80% safe zone. */
const svg = ({ maskable = false, rounded = true } = {}) => {
  const scale = maskable ? 0.72 : 1;
  const offset = (100 - 100 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" ${rounded && !maskable ? 'rx="22"' : ''} fill="${TEAL}"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})">
    <path d="${PATH}" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;
};

await mkdir(out, { recursive: true });
await writeFile(path.join(out, 'favicon.svg'), svg());
await writeFile(path.join(out, 'mark.svg'), svg());

const browser = await chromium.launch();
const page = await browser.newPage();
const targets = [
  ['icon-192.png', 192, {}],
  ['icon-512.png', 512, {}],
  ['icon-maskable-512.png', 512, { maskable: true }],
  ['apple-touch-icon.png', 180, { rounded: false }],
  ['favicon-32.png', 32, {}],
];
for (const [name, size, opts] of targets) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg(opts).replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.locator('svg').screenshot({ path: path.join(out, name), omitBackground: true });
  console.log('wrote', name);
}
await browser.close();
