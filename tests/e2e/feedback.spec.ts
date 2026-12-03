import { test, expect } from '@playwright/test';

const SLUG = '2026-12-02-ai-flow-stops-twice';
const POST = `posts/${SLUG}/`;

test('a vote is acknowledged and remembered for that post', async ({ page }) => {
  await page.goto(POST);
  const feedback = page.locator('.feedback');
  await feedback.getByRole('button', { name: '👍 yes' }).click();
  await expect(feedback.getByText('Thanks for the signal.')).toBeVisible();
  await expect(feedback.getByRole('button')).toHaveCount(0);
  expect(await page.evaluate((s) => localStorage.getItem(`useful:${s}`), SLUG)).toBe('yes');

  await page.reload();
  await expect(feedback.getByText('Thanks for the signal.')).toBeVisible();
  await expect(feedback.getByRole('button')).toHaveCount(0);

  await page.goto('posts/2025-11-14-skills-explained/');
  await expect(page.locator('.feedback').getByRole('button')).toHaveCount(2);
});

test('voting still works when storage is blocked', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
  });
  await page.goto(POST);
  await page.locator('.feedback').getByRole('button', { name: '👎 not really' }).click();
  await expect(page.locator('.feedback').getByText('Thanks for the signal.')).toBeVisible();
  expect(errors).toEqual([]);
});
