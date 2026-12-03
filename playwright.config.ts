import { defineConfig, devices } from '@playwright/test';

// Runs against `astro preview` of the current dist/, so `npm run build` must run first (`npm test` does).
// --ignore-lock keeps preview in the foreground; Astro otherwise backgrounds itself when it detects an AI agent.
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4329/rupak-learns/' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run preview -- --port 4329 --ignore-lock',
    url: 'http://localhost:4329/rupak-learns/posts/2025-11-14-skills-explained/',
    reuseExistingServer: false,
  },
});
