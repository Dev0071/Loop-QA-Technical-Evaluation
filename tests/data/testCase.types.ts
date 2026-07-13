/** Shape of a single data-driven test scenario from testCases.json. */
export interface BoardTestCase {
  /** Stable identifier, e.g. "TC1". Used in the test title. */
  id: string;
  /** Project (sidebar item) to open, e.g. "Web Application". */
  project: string;
  /** Board column the card is expected to live in, e.g. "To Do". */
  column: string;
  /** Card title to locate. */
  card: string;
  /** Exact set of tags the card is expected to display. */
  tags: string[];
}

export interface TestCaseFile {
  description: string;
  cases: BoardTestCase[];
}
