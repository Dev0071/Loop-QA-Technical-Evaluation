import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { credentials } from './config/credentials';

/**
 * Dedicated coverage for the login form itself (task's "Login Automation"
 * section), independent of the board scenarios. Runs in the "chromium-unauth"
 * project (see playwright.config.ts), which deliberately does NOT apply the
 * shared storageState, so every test here starts from a clean, logged-out
 * context.
 */
test.describe('Login', () => {
  test('valid credentials sign the user in and render the board', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(credentials.username, credentials.password);

    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
  });

  test('invalid credentials are rejected with an error and no access to the board', async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.submit(credentials.username, 'wrong-password');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.signInButton).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Projects' })).not.toBeVisible();
  });

  test('empty credentials do not submit the user in', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.signInButton.click();

    await expect(loginPage.signInButton).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Projects' })).not.toBeVisible();
  });
});
