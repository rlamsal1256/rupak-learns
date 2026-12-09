import { test, expect, type Page } from '@playwright/test';

const POST = 'posts/2025-11-14-skills-explained/';
const LIGHT_BG = 'rgb(246, 241, 231)';
const DARK_BG = 'rgb(28, 25, 21)';

const bodyBg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const toggle = (page: Page) => page.getByRole('button', { name: 'Toggle dark mode' });

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

test('follows the OS setting when the reader has not chosen', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(POST);
  expect(await bodyBg(page)).toBe(DARK_BG);
  await page.emulateMedia({ colorScheme: 'light' });
  expect(await bodyBg(page)).toBe(LIGHT_BG);
});

test('toggle overrides the OS and is remembered across pages', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(POST);
  await toggle(page).click();
  expect(await bodyBg(page)).toBe(DARK_BG);
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
  await page.goto('posts/2025-11-14-setting-up-hugo-blog/');
  expect(await bodyBg(page)).toBe(DARK_BG);
  await toggle(page).click();
  expect(await bodyBg(page)).toBe(LIGHT_BG);
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
});

test('a stored choice applies before the page finishes loading', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.goto(POST, { waitUntil: 'domcontentloaded' });
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('light');
  expect(await bodyBg(page)).toBe(LIGHT_BG);
});

test('works when storage is blocked', async ({ page }) => {
  const errors = trackErrors(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(POST);
  await toggle(page).click();
  expect(await bodyBg(page)).toBe(DARK_BG);
  expect(errors).toEqual([]);
});

test('nav shows the logo and links under the base path', async ({ page }) => {
  await page.goto(POST);
  const nav = page.locator('header nav');
  await expect(nav.getByRole('link', { name: 'Rupak learns' })).toHaveAttribute('href', '/rupak-learns/');
  for (const [name, href] of [
    ['posts', '/rupak-learns/posts/'],
    ['about', '/rupak-learns/about/'],
    ['tags', '/rupak-learns/tags/'],
    ['search ⌘K', '/rupak-learns/search/'],
    ['rss', '/rupak-learns/index.xml'],
  ]) {
    await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
  }
});

test('no horizontal scroll at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('posts/2026-12-03-ai-workflow-bottleneck-is-me/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
