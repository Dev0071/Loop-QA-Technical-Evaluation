# Asana-like Board — Data-Driven Playwright Suite

A Playwright + TypeScript test suite that verifies card placement and tags on the
[demo Asana-like app](https://create-asana-like-pr-39y5.bolt.host/). All six
acceptance scenarios are driven from a single JSON file so that new cases can be
added **without writing any new test code**.

## Prerequisites

- Node.js 18+ (developed on Node 24)
- npm

## Setup

```bash
npm install            # install dependencies
npx playwright install chromium   # install the browser (one-time)
```

## Running the tests

```bash
npm test               # headless run (all scenarios)
npm run test:headed    # watch it drive a real browser
npm run test:ui        # Playwright's interactive UI mode
npm run report         # open the HTML report from the last run
npm run typecheck      # TypeScript type-check only
```

Filter to a single case by its ID:

```bash
npx playwright test -g "TC5"
```

## How the data-driven design works

The whole suite is a **single parameterised test body** that iterates over the
scenarios defined in [`tests/data/testCases.json`](tests/data/testCases.json):

```jsonc
{
  "id": "TC1",
  "project": "Web Application",
  "column": "To Do",
  "card": "Implement user authentication",
  "tags": ["Feature", "High Priority"]
}
```

For each entry, [`tests/board.spec.ts`](tests/board.spec.ts) opens the project
(already authenticated — see [Authentication](#authentication) below), then asserts:

1. **Placement** — the card is visible inside the expected column.
2. **Tags** — the card's tag pills exactly match the expected set (order-independent).

### Adding a new test case

Append one object to the `cases` array in `testCases.json`. No code changes are
required — the new scenario is picked up automatically and gets its own test with
a descriptive title.

## Project structure

```
tests/
├── board.spec.ts              # data-driven spec: one loop over all scenarios
├── login.spec.ts              # dedicated login-form coverage (valid/invalid/empty)
├── fixtures.ts                 # custom `boardPage` fixture (pre-authenticated)
├── global-setup.ts             # logs in once, saves storage state to disk
├── config/
│   ├── credentials.ts         # login creds (env-overridable, sensible defaults)
│   └── storageState.ts        # shared path to the cached auth session
├── data/
│   ├── testCases.json         # the scenarios that drive every test
│   └── testCase.types.ts      # TypeScript types for the scenario shape
└── pages/
    ├── LoginPage.ts           # Page Object: login form
    └── BoardPage.ts           # Page Object: projects sidebar + board/columns/cards
playwright.config.ts           # base URL, reporters, browsers/projects, retries
.github/workflows/playwright.yml  # CI: install, typecheck, run, upload report
```

## Authentication

Two Playwright **projects** run against one browser (`playwright.config.ts`):

| Project            | Spec matched      | Storage state                          |
|--------------------|-------------------|-----------------------------------------|
| `chromium`         | `board.spec.ts`   | Pre-authenticated (see below)            |
| `chromium-unauth`  | `login.spec.ts`   | Clean/logged-out, on purpose             |

A [`globalSetup`](tests/global-setup.ts) hook logs in **once** before the whole
run and persists the resulting `localStorage` session (the app stores an
`auth_data` key there) to `playwright/.auth/user.json`. The `chromium` project
loads that file as its `storageState`, so all 6 board tests start already
signed in — no repeated login traffic, and a single [`boardPage`
fixture](tests/fixtures.ts) hands each test a ready-to-use `BoardPage` via
`test('...', async ({ boardPage }) => { ... })`.

`login.spec.ts` intentionally runs in the separate `chromium-unauth` project
(no storage state) since it needs a logged-out context to exercise the login
form itself — valid credentials, invalid credentials (asserts the "Invalid
username or password" error and that the board is not reachable), and empty
fields (native HTML5 validation blocks submission).

## Design notes

- **Page Object Model** keeps selectors and page interactions out of the test
  logic, so a UI change is fixed in one place.
- **Robust locators.** The app ships no `data-testid`s, so locators are built
  from accessible roles and stable structure (heading levels, the sidebar
  `<nav>`, tag pills identified by their `rounded-full` class) rather than
  brittle full class strings.
- **Exact tag matching.** Tags are compared as a set, so both a *missing* and an
  *unexpected* tag fail the test (verified with a negative sanity check during
  development).
- **Login is isolated from board logic.** Board tests assert board behaviour;
  login tests assert login behaviour. Neither has to also cover the other's
  failure modes.
- **Configurable environment.** `BASE_URL`, `APP_USERNAME`, and `APP_PASSWORD`
  can be supplied via environment variables; the task's demo values are the
  defaults.
- **Failure diagnostics.** On failure Playwright captures a screenshot, video,
  and (on retry) a trace, available via `npm run report`.
- **CI-ready.** [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml)
  installs dependencies, type-checks, runs the suite headlessly on every push/PR
  to `main`, and uploads the HTML report (and traces/videos on failure) as
  build artifacts.

## Credentials

Defaults match the task (`admin` / `password123`). Override without touching
source:

```bash
BASE_URL=https://example.com APP_USERNAME=someone APP_PASSWORD=secret npm test
```
# Loop-QA-Technical-Evaluation
