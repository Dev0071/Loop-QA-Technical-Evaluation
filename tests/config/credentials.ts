/**
 * Login credentials for the demo app.
 *
 * Defaults match the credentials provided in the task, but can be overridden
 * with environment variables (e.g. in CI or to keep secrets out of source).
 */
export const credentials = {
  username: process.env.APP_USERNAME ?? 'admin',
  password: process.env.APP_PASSWORD ?? 'password123',
};
