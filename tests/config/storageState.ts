import path from 'path';

/**
 * Where the authenticated browser storage state (localStorage session) is
 * cached between global setup and test runs. Shared by playwright.config.ts
 * and global-setup.ts so there is a single source of truth for the path.
 */
export const STORAGE_STATE_PATH = path.join(__dirname, '..', '..', 'playwright', '.auth', 'user.json');
