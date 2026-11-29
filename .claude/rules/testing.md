<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Testing

- Derive test cases from the acceptance criteria, not from the code you just wrote.
- A test proves a criterion only if it fails when the criterion is broken. For a bug fix, write the test first and see it fail on the old code; say so in the report.
- Test behaviour through the public API of the unit (a component's rendered output and form state, a package's exports, a generator's command and the data it writes), not private details.
- Every test cleans up the data it created, also when it fails (`afterEach` / `finally`), and does not depend on the order of other tests or on seed data it changes.
- No fixed waits (`setTimeout`, `waitForTimeout`) in tests: wait for a state.
- Focused tests are forbidden in every runner: `vitest run` fails on `.only` when `CI` is set, and a session runs the tests that way before a PR. A forgotten `.only` silently drops every other test.
- When a change touches test infrastructure, dependencies or shared behaviours, compare the number of tests per package before and after; a drop is a failure until explained.
- To watch a test fail on the old code, put the old code back with git (`git stash` of the fix) and restore it the same way (`git stash pop`), never with `sed`; then check the diff before pushing.
- Do not weaken a check to get green: no skipped tests, raised timeouts, broader matchers or mocked-out code under test. A test that cannot run in CI is reported, not deleted.
- A change to build configuration (`tsconfig*`, `next.config.*`, `package.json` exports or scripts) is verified with the production build of every app and package it affects, not only with type checks or a dev server. Name the builds in the report.
- Test code is type-checked like production code. Vitest only transpiles, and `tsconfig` often excludes tests, so type errors in tests stay hidden. Each package has a `typecheck` script (`tsc --noEmit` over a config that includes the tests) and it runs in the local checks before a PR.
- Published code is tested as it is published when the packaging matters (for example `require()` and `import` of the built `dist` in a separate process).
