import { test as base, expect } from '@playwright/test';
import { BoardPage } from './pages/BoardPage';

interface Fixtures {
  /** A BoardPage backed by an already-authenticated context (see global-setup.ts). */
  boardPage: BoardPage;
}

export const test = base.extend<Fixtures>({
  boardPage: async ({ page }, use) => {
    await page.goto('/');
    await use(new BoardPage(page));
  },
});

export { expect };
