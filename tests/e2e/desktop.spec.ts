import { expect, test } from '@playwright/test';
import { seed, watchErrors } from './helpers';

test('desktop side rail navigation and centred layout', async ({ page }) => {
  const errs = watchErrors(page);
  await seed(page);
  await page.goto('./');
  const rail = page.getByRole('navigation', { name: 'Main' });
  await expect(rail).toBeVisible();
  for (const [name, hash] of [
    ['Program', '#/program'],
    ['Train', '#/train'],
    ['Progress', '#/progress'],
    ['Learn', '#/learn'],
    ['Settings', '#/settings'],
    ['Home', '#/'],
  ] as const) {
    await rail.getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`${hash.replace('/', '\\/')}$`));
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  }
  await expect(page.getByRole('heading', { level: 1, name: /Good (morning|afternoon|evening)/ })).toBeVisible();
  await expect(page.locator('main')).toBeVisible();
  const width = await page.locator('main').evaluate((el) => el.getBoundingClientRect().width);
  expect(width).toBeGreaterThan(300);
  expect(width).toBeLessThanOrEqual(800);
  // No horizontal scrolling.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  errs.expectNone();
});
