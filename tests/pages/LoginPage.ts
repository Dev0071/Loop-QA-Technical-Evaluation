import { Page, Locator, expect } from '@playwright/test';

/**
 * Page object for the login screen.
 *
 * The demo app uses a simple username/password form (fields `#username` and
 * `#password`) with a "Sign in" submit button.
 */
export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.signInButton = page.getByRole('button', { name: 'Sign in' });
    this.errorMessage = page.getByText('Invalid username or password');
  }

  /** Navigate to the app root, which renders the login form. */
  async goto(): Promise<void> {
    await this.page.goto('/');
    await expect(this.usernameInput).toBeVisible();
  }

  /** Fill the credentials and submit the form, without asserting the outcome. */
  async submit(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  /** Fill the credentials, submit, and wait for the successful (board) outcome. */
  async login(username: string, password: string): Promise<void> {
    await this.submit(username, password);
    // Login succeeded once the login form is gone (board is rendered).
    await expect(this.signInButton).toBeHidden();
  }
}
