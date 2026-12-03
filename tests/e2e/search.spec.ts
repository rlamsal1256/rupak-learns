import { test, expect, type Page } from '@playwright/test';

const BOTTLENECK = 'I measured four months of my AI workflow. The bottleneck is me.';

const results = (page: Page, scope = page.locator('main')) => scope.locator('.pagefind-ui__result-link');

test('search page finds a post and links to it under the base path', async ({ page }) => {
  await page.goto('search/');
  await page.getByRole('search').getByRole('textbox').fill('bottleneck');
  const first = results(page).first();
  await expect(first).toHaveText(BOTTLENECK);
  await expect(first).toHaveAttribute('href', /^\/rupak-learns\/posts\/2026-12-03-ai-workflow-bottleneck-is-me\//);
  await first.click();
  await expect(page.locator('h1')).toHaveText(BOTTLENECK);
});

test('only post bodies are indexed, not lists or tag pages', async ({ page }) => {
  await page.goto('search/');
  await page.getByRole('search').getByRole('textbox').fill('hugo');
  await expect(results(page).first()).toBeVisible();
  const hrefs = await results(page).evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) expect(href).toMatch(/^\/rupak-learns\/posts\/[^/]+\//);
  await expect(results(page).filter({ hasText: 'Setting Up Hugo Blog' })).toHaveCount(1);
});

for (const key of ['Meta+k', 'Control+k']) {
  test(`${key} opens search from any page and Escape closes it`, async ({ page }) => {
    await page.goto('');
    const dialog = page.locator('dialog#search-dialog');
    await expect(dialog).not.toBeVisible();
    await page.keyboard.press(key);
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole('search').getByRole('textbox');
    await expect(input).toBeFocused();
    await input.fill('evals');
    await expect(results(page, dialog).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
  });
}

// Umami's script is the one third-party request the spec allows (present only when an id is set).
const ALLOWED_HOSTS = ['localhost', 'cloud.umami.is'];

test('typing straight after ⌘K keeps every character', async ({ page }) => {
  await page.goto('');
  await page.keyboard.press('Meta+k');
  await page.keyboard.type('review', { delay: 20 });
  const dialog = page.locator('dialog#search-dialog');
  await expect(dialog.getByRole('search').getByRole('textbox')).toHaveValue('review');
  await expect(results(page, dialog).first()).toBeVisible();
});

test('pages make no requests to other hosts', async ({ page }) => {
  const offsite: string[] = [];
  page.on('request', (r) => {
    if (!ALLOWED_HOSTS.includes(new URL(r.url()).hostname)) offsite.push(r.url());
  });
  await page.goto('');
  await page.goto('posts/2026-12-03-ai-workflow-bottleneck-is-me/');
  await page.goto('search/');
  await page.getByRole('search').getByRole('textbox').fill('review');
  await expect(results(page).first()).toBeVisible();
  expect(offsite).toEqual([]);
});
