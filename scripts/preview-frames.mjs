import { chromium } from "@playwright/test";
const [,, base, out, ...specs] = process.argv;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
await page.goto(base + '/render.html');
await page.waitForFunction(() => typeof window.__frame === 'function');
for (const s of specs) {
  const [id, t, anatomy='general', lang='en'] = s.split(':');
  await page.evaluate((f) => window.__frame(f), { id, t: Number(t), anatomy, lang, layer: 'all' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}/${id}-${t}-${anatomy}-${lang}.png` });
}
await browser.close();
