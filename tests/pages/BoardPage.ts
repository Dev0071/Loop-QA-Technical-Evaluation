import { Page, Locator, expect } from '@playwright/test';

/**
 * Page object for the Kanban board (post-login).
 *
 * Locators are built from accessible roles and stable structure rather than
 * volatile styling classes where possible:
 *   - Projects live in the sidebar <nav> as buttons titled by an <h2>.
 *   - Each column is a container with an <h2> heading like "To Do (2)".
 *   - Each card is a container with an <h3> title.
 *   - Tags are pill <span>s carrying a `rounded-full` class (author/date
 *     spans have no class, so this reliably distinguishes them).
 */
export class BoardPage {
  readonly page: Page;
  readonly sidebar: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sidebar = page.locator('nav');
  }

  /** Open a project from the sidebar and wait for its board to load. */
  async openProject(projectName: string): Promise<void> {
    const projectButton = this.sidebar
      .locator('button')
      .filter({ has: this.page.getByRole('heading', { level: 2, name: projectName, exact: true }) });
    await expect(projectButton, `project "${projectName}" should exist in the sidebar`).toBeVisible();
    await projectButton.click();
  }

  /**
   * The column container for a given status (e.g. "To Do").
   * Column headings render as "<status> (<count>)", so we match by prefix.
   */
  column(columnName: string): Locator {
    return this.page
      .locator('div.w-80')
      .filter({ has: this.page.getByRole('heading', { level: 2, name: new RegExp(`^${escapeRegExp(columnName)}\\b`) }) });
  }

  /** The card with the given title, scoped to a specific column. */
  card(columnName: string, cardTitle: string): Locator {
    return this.column(columnName)
      .locator('div.bg-white')
      .filter({ has: this.page.getByRole('heading', { level: 3, name: cardTitle, exact: true }) });
  }

  /** The tag pill texts for a given card (order preserved as rendered). */
  async tagsFor(columnName: string, cardTitle: string): Promise<string[]> {
    const tags = await this.card(columnName, cardTitle).locator('span.rounded-full').allInnerTexts();
    return tags.map((t) => t.trim());
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
