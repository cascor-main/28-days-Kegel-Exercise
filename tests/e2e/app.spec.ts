import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { seed, watchErrors } from './helpers';

test('onboarding: five screens, safety, then Day 1', async ({ page }) => {
  const errs = watchErrors(page);
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'A calm, private guide to your pelvic floor' })).toBeVisible();
  await page.getByRole('button', { name: 'Get started' }).click();
  await page.getByRole('radio', { name: /Male anatomy/ }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Step 3 of 5')).toBeVisible();
  await page.getByRole('radio', { name: /Complete beginner/ }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Seated' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'When strengthening may not be right' })).toBeVisible();
  await page.getByRole('button', { name: /I understand/ }).click();
  await expect(page).toHaveURL(/#\/day\/1$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Understanding Your Pelvic Floor' })).toBeVisible();
  errs.expectNone();
});

test('continue without account still shows safety', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Continue without account' }).click();
  await expect(page.getByRole('heading', { name: 'Safety and technique' })).toBeVisible();
});

test('bottom navigation reaches every tab and settings', async ({ page }) => {
  const errs = watchErrors(page);
  await seed(page);
  await page.goto('./');
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const [name, heading] of [
    ['Program', 'Program'],
    ['Train', 'Train'],
    ['Progress', 'Progress'],
    ['Learn', 'Learn'],
    ['Home', /Good (morning|afternoon|evening)/],
  ] as const) {
    await nav.getByRole('link', { name }).click();
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }
  await page.getByRole('link', { name: 'Settings' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
  errs.expectNone();
});

test('all 28 days open, with steps, session and safety', async ({ page }) => {
  const errs = watchErrors(page);
  await seed(page);
  for (let d = 1; d <= 28; d++) {
    await page.goto(`./#/day/${d}`);
    await expect(page.getByText(`Week ${Math.ceil(d / 7)}`).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How to do it' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Session', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: new RegExp(`(Start|Repeat) Day ${d}`) })).toBeVisible();
  }
  errs.expectNone();
});

test('every lesson plays, seeks and shows captions', async ({ page }) => {
  const errs = watchErrors(page);
  await seed(page);
  for (const id of ['v01', 'v02', 'v03', 'v04', 'v05', 'v06', 'v07', 'v08']) {
    await page.goto(`./#/lesson/${id}`);
    const player = page.getByRole('region', { name: 'Lesson player' });
    await player.getByRole('button', { name: 'Play' }).first().click();
    await expect(player.getByRole('button', { name: 'Pause' })).toBeVisible();
    await page.waitForTimeout(600);
    const seek = player.getByRole('slider', { name: 'Seek' });
    expect(Number(await seek.inputValue())).toBeGreaterThan(0);
    await player.getByRole('button', { name: 'Pause' }).click();
    await seek.fill('20');
    await expect(player.getByText(/0:20 \//)).toBeVisible();
    await player.getByRole('button', { name: 'Transcript' }).click();
    await expect(page.getByRole('region', { name: 'Transcript' }).getByRole('listitem').first()).toBeVisible();
  }
  errs.expectNone();
});

test('guided session runs to completion with no timer drift', async ({ page }) => {
  await page.clock.install();
  await seed(page);
  await page.goto('./#/play?src=relaxation');
  await expect(page.getByRole('heading', { name: 'GET READY' })).toBeVisible();
  // Relaxation session: 5 s ready + 8 × 10 s breaths = 85 s.
  await page.clock.runFor(30_000);
  await expect(page.getByText(/0:55 left/)).toBeVisible();
  await page.clock.runFor(56_000);
  await expect(page.getByRole('heading', { name: 'Session complete' })).toBeVisible();
  await expect(page.getByText('1:25')).toBeVisible();
});

test('pause, resume and stop', async ({ page }) => {
  await page.clock.install();
  await seed(page);
  await page.goto('./#/play?src=custom');
  await page.clock.runFor(8_000);
  await page.getByRole('button', { name: 'Pause' }).click();
  const left = await page.getByText(/left$/).textContent();
  await page.clock.runFor(20_000);
  await expect(page.getByText(/left$/)).toHaveText(left!);
  await page.getByRole('button', { name: 'Resume' }).click();
  await page.clock.runFor(10_000);
  await expect(page.getByText(/left$/)).not.toHaveText(left!);
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await page.getByRole('button', { name: 'End session' }).click();
  await expect(page.getByRole('heading', { name: 'Practice saved' })).toBeVisible();
});

test('progress persists after reload', async ({ page }) => {
  await page.clock.install();
  await seed(page);
  await page.goto('./#/play?src=program&day=1');
  await page.clock.runFor(200_000);
  await expect(page.getByRole('heading', { name: 'Session complete' })).toBeVisible();
  await page.reload();
  await page.goto('./#/progress');
  await expect(page.getByText('1/28')).toBeVisible();
  await page.goto('./');
  await expect(page.getByText('Day 2 of 28')).toBeVisible();
});

test('Filipino language and dark theme', async ({ page }) => {
  await seed(page);
  await page.goto('./#/settings');
  await page.getByRole('radio', { name: 'Filipino' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fil');
  await page.getByRole('radio', { name: 'Madilim' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.goto('./#/program');
  await expect(page.getByText('Linggo 1 · Pundasyon')).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('export, delete and import progress', async ({ page }, info) => {
  await page.clock.install();
  await seed(page);
  await page.goto('./#/play?src=relaxation');
  await page.clock.runFor(90_000);
  await expect(page.getByRole('heading', { name: 'Session complete' })).toBeVisible();

  await page.goto('./#/settings');
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export progress (JSON)' }).click();
  const file = info.outputPath('backup.json');
  await (await dl).saveAs(file);
  const json = JSON.parse(await readFile(file, 'utf8'));
  expect(json.app).toBe('kegel-28');
  expect(json.sessions).toHaveLength(1);

  await page.getByRole('button', { name: 'Delete all personal data' }).click();
  await page.getByLabel('Type DELETE to confirm').fill('DELETE');
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'A calm, private guide to your pelvic floor' })).toBeVisible();

  await page.evaluate(() => localStorage.setItem('k28-settings', JSON.stringify({ state: { onboarded: true }, version: 1 })));
  await page.goto('./#/settings');
  await page.reload();
  await page.getByTestId('import-file').setInputFiles(file);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Progress imported.')).toBeVisible();
  await page.goto('./#/progress');
  await expect(page.getByRole('term').filter({ hasText: 'Sessions' }).locator('..').getByText('1', { exact: true })).toBeVisible();
});

test('reduced motion: lessons never autoplay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seed(page);
  await page.goto('./#/lesson/v02');
  await expect(page.getByText(/Reduced motion is on/)).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/reduce-motion/);
});

test('works offline after the first visit', async ({ page, context }) => {
  await seed(page);
  await page.goto('./');
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return !!reg.active;
  });
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: /Good (morning|afternoon|evening)/ })).toBeVisible();
  await page.goto('./#/lesson/v03');
  await expect(page.getByRole('region', { name: 'Lesson player' })).toBeVisible();
  const cached = await page.evaluate(async () => {
    const r = await fetch('./media/v03.mp4');
    return r.ok;
  });
  expect(cached).toBe(true);
  await context.setOffline(false);
});

test('day page shows an animated demonstration that can be paused', async ({ page }) => {
  const errs = watchErrors(page);
  await seed(page);
  await page.goto('./#/day/3');
  const demo = page.getByRole('img', { name: /Animated demonstration/ });
  await demo.scrollIntoViewIfNeeded();
  await expect(demo).toBeVisible();
  const first = await demo.innerHTML();
  await page.waitForTimeout(700);
  expect(await demo.innerHTML()).not.toBe(first);
  await page.getByRole('button', { name: 'Pause animation' }).click();
  const paused = await demo.innerHTML();
  await page.waitForTimeout(500);
  expect(await demo.innerHTML()).toBe(paused);
  errs.expectNone();
});

test('with reduced motion the demonstration starts paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seed(page);
  await page.goto('./#/day/3');
  await expect(page.getByRole('button', { name: 'Play animation' })).toBeVisible();
});
