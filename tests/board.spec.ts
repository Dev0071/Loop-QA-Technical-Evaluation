import { test, expect } from './fixtures';
import testData from './data/testCases.json';
import type { TestCaseFile } from './data/testCase.types';

const { cases } = testData as TestCaseFile;

/**
 * Data-driven board verification suite.
 *
 * A single test body is parameterised over every scenario defined in
 * testCases.json. Each scenario opens the target project and asserts that the
 * expected card lives in the expected column with the expected tags.
 * Adding a scenario means adding one JSON object — no new test code.
 *
 * Login happens once for the whole run (see global-setup.ts); the `boardPage`
 * fixture arrives pre-authenticated via storageState, so there's no per-test
 * login step here — see login.spec.ts for login-form coverage.
 */
test.describe('Asana-like board — card placement and tags', () => {
  for (const testCase of cases) {
    const title =
      `${testCase.id}: "${testCase.card}" is in "${testCase.column}" of ` +
      `"${testCase.project}" with tags [${testCase.tags.join(', ')}]`;

    test(title, async ({ boardPage }) => {
      await test.step(`Navigate to "${testCase.project}"`, async () => {
        await boardPage.openProject(testCase.project);
      });

      await test.step(
        `Verify "${testCase.card}" is in the "${testCase.column}" column`,
        async () => {
          const card = boardPage.card(testCase.column, testCase.card);
          await expect(
            card,
            `"${testCase.card}" should appear in the "${testCase.column}" column`,
          ).toBeVisible();
        },
      );

      await test.step(`Confirm tags [${testCase.tags.join(', ')}]`, async () => {
        const actualTags = await boardPage.tagsFor(testCase.column, testCase.card);
        expect(
          actualTags.slice().sort(),
          `"${testCase.card}" should have exactly the expected tags`,
        ).toEqual(testCase.tags.slice().sort());
      });
    });
  }
});
