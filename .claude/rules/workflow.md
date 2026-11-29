<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Task workflow

1. **Start** — understand the task from the user or the reviewer. Write the acceptance criteria before writing code; if the task has none, propose them and get them confirmed. If the requirement is ambiguous, ask; do not guess.
2. **Branch** — before the first edit, switch to a branch for the task created from the repository's base branch (`AGENTS.md` → Commands → Base branch). Without a given name use `wip-<short-topic>`.
3. **Implement** — the smallest change that satisfies the criteria. Follow the rules. Stay inside this repository's area; what another repository must do is a message to its owner, not an edit there.
4. **Verify** — run the verification gates (`AGENTS.md` → Commands). Tests must check the acceptance criteria, not the implementation you just wrote (`testing` rule).
5. **Simplify** — KISS / DRY / YAGNI pass over the whole diff (`kiss-dry-yagni` rule). Re-run the affected checks.
6. **Approval** — a commit, a push, a merge or a release needs the user's word for it, or the coordinator's (Sessions below). Merge only after it.
7. **Document** — knowledge notes, ADRs, `AGENTS.md` and package READMEs (`documentation` rule).
8. **Report** — what changed, the checks run with their outcome, what is left, and every question to the user that is still unanswered (from the repository's `docs/questions.md`, asked again). Follow-ups go to the plan file, not into code. Before the turn ends, the repository's `docs/now.md` is rewritten and its other three session files are brought up to date (`documentation` rule, "The plan file").

Problems noticed outside the task's scope are not fixed silently and not dropped: report them and add them to the plan file. A question to the user is not dropped either when it stays unanswered (missed, scrolled away, cannot be answered yet): it goes into the repository's `docs/questions.md` with its date and is asked again (`documentation` rule, "The plan file").

## CI

- Verify locally: run the repository's checks (build, tests, lint) on your machine and name them in the PR description with their outcome. A green local run is the gate.
- CI runs only what deploys: a site's database migrations on its push to `main`. Do not add triggers or new jobs, and do not start or re-run workflows by hand without the user's yes.

## Sessions

One agent session owns each area; the user decides finally.

- **The coordinator** owns what the repositories share: the domain, the hosting projects and their variables, the portal, releases, the order of work between sessions, and this kit's rules.
- **Each game's session** owns that game's generator and site.
- **Each package's session** owns its package in the packages monorepo.
- An area is changed only by its owner; another session writes to the coordinator what it needs and why. Anything another side consumes (a package API, a data file a site reads, a WebAssembly interface) is agreed with the consumer before it is implemented.
- The coordinator's word counts as the user's for commits, pushes, merges, branches and releases; those questions never go to the user. Product, data, credential and destructive decisions do, and a permission prompt of the agent's app is always the user's.
- A shared checkout, its `node_modules` and a running server are touched only with the ok of the session they belong to.

## Definition of Done

- Every acceptance criterion is met and has a test or a recorded manual check that proves it.
- Lint, typecheck/build and the relevant tests were **run** and **passed** in this session, with the command named in the report.
- No new lint suppressions, `any`, double casts (`as unknown as`), `@ts-ignore`, skipped or focused tests, or raised timeouts introduced to get green.
- KISS / DRY / YAGNI pass done.
- Public interfaces (package exports, data files a site reads, WebAssembly exports, migrations) are backward compatible, or the break is a major version and is stated in the report and the changelog.
- Documentation updated.

## Reporting

Keep three statements apart: **test written**, **test run**, **test passed**. "Verified" means a check ran and passed in this session. When a check was not run, say so and why. When a check failed, show the failing output.

## Git

- Never write code on the base branch or on someone else's branch. Check `git branch --show-current` right before every commit and push; if it is not the task's branch, stop.
- Commit messages follow conventional commits (`fix:`, `feat:`, `chore:`, `docs:`, `test:`; never `!` or `BREAKING CHANGE:`, since no package releases a major), one logical change per commit.
- A pull request targets the base branch. Its description says what changes and why, how it was verified (commands and results), and what is not verified.
- Do not force-push shared branches and do not rewrite pushed history. Tags are not deleted without the user's yes.
- Pull requests are merged with **squash** (one commit per PR on the base branch), except a release: the merge of the base branch into the production branch is a merge commit, so both keep the same history.
- Work in the repository's main checkout on a task branch: no git worktrees, temporary clones or side checkouts. Uncommitted changes found there are shown to the user, not routed around.
- Before merging in a monorepo, run the root test command (all projects) and name the project count in the PR.
- After a merge, delete the task branch locally; the remote branch is deleted by the coordinator, from a checked list (repository, branch, merged PR, unique commits). A squash-merged branch is not an ancestor of the base branch, so `git branch -d` and "is it merged?" checks by commits say no: check by the pull request instead (`gh pr list --state merged --head <branch>`), then `git push origin --delete <branch>` and `git branch -D <branch>`. A branch with unmerged work that is still wanted stays.
- Uncommitted changes of another session in a shared checkout are not yours: do not stash, reset or commit them.
