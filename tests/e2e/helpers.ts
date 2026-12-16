import { expect, type Page } from '@playwright/test';

/** Start with onboarding done (and optional settings) so tests can go straight to a screen. */
export async function seed(page: Page, state: Record<string, unknown> = {}) {
  await page.addInitScript((s) => {
    if (!localStorage.getItem('k28-settings')) localStorage.setItem('k28-settings', JSON.stringify({ state: { onboarded: true, ...s }, version: 1 }));
  }, state);
}

/** Fail the test on any console error or uncaught exception. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  return {
    errors,
    expectNone: () => expect(errors, errors.join('\n')).toEqual([]),
  };
}
