import { chromium, type FullConfig } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { credentials } from './config/credentials';
import { STORAGE_STATE_PATH } from './config/storageState';

/**
 * Logs in once before the whole run and persists the resulting localStorage
 * session to disk. Board tests then start each browser context pre-authenticated
 * via `storageState`, so login only happens once instead of once per test.
 *
 * The dedicated login spec intentionally runs in a separate project without
 * this storage state, since it needs to exercise the login form itself.
 */
export default async function globalSetup(config: FullConfig): Promise<void> {
  const baseURL = config.projects[0]?.use?.baseURL;
  const browser = await chromium.launch();
  const page = await browser.newPage({ baseURL });

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(credentials.username, credentials.password);

  await page.context().storageState({ path: STORAGE_STATE_PATH });
  await browser.close();
}
