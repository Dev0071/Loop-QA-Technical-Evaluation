import { defineConfig, devices } from '@playwright/test';
import { STORAGE_STATE_PATH } from './tests/config/storageState';

/**
 * Playwright configuration for the Asana-like demo app test suite.
 *
 * The base URL and login credentials are sourced from environment variables so
 * the same suite can run against different environments without code changes.
 * Sensible defaults are provided for the demo app given in the task.
 *
 * Two projects share one browser (Chromium):
 *   - "chromium"            board.spec.ts — pre-authenticated via storageState
 *                            (login happens once in globalSetup, not per test).
 *   - "chromium-unauth"     login.spec.ts — deliberately starts with a clean,
 *                            unauthenticated context to exercise the login form.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  globalSetup: require.resolve('./tests/global-setup.ts'),

  use: {
    baseURL: process.env.BASE_URL ?? 'https://create-asana-like-pr-39y5.bolt.host/',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      testMatch: /board\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE_PATH },
    },
    {
      name: 'chromium-unauth',
      testMatch: /login\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
