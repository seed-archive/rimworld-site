<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Task workflow

1. **Start** — understand the task from the user or the reviewer. Write the acceptance criteria before writing code; if the task has none, propose them and get them confirmed. If the requirement is ambiguous, ask; do not guess.
2. **Branch** — before the first edit, switch to a branch for the task created from the repository's base branch (`AGENTS.md` → Commands → Base branch). Without a given name use `wip-<short-topic>`.
3. **Implement** — the smallest change that satisfies the criteria. Follow the rules. Stay inside this repository's area; what another repository must do is a message to its owner, not an edit there.
4. **Verify** — run the verification gates (`AGENTS.md` → Commands). Tests must check the acceptance criteria, not the implementation you just wrote (`testing` rule).
5. **Simplify** — KISS / DRY / YAGNI pass over the whole diff (`kiss-dry-yagni` rule). Re-run the affected checks.
6. **Approval** — a commit, a push, a merge or a release needs the user's word for it, or the coordinator's (Sessions below). Merge only after it.
7. **Document** — knowledge notes, ADRs, `AGENTS.md` and package READMEs (`documentation` rule).
8. **Report** — what changed, the checks run with their outcome, what is left, and every question to the user that is still unanswered (its open `needs-decision` issue, asked again). Follow-ups become issues, not code (`documentation` rule, "Findings and follow-ups are issues").

Problems noticed outside the task's scope are not fixed silently and not dropped: report them and open an issue for each. A question to the user is not dropped either when it stays unanswered (missed, scrolled away, cannot be answered yet): its `needs-decision` issue stays open and it is asked again.

## Bugs are GitHub issues

Every known bug is a GitHub issue in the repository that owns the fix. The coordinator keeps the order of all of them in agent-kit `docs/bugs.md`; there is no Projects board.

- A bug found in your own repository: open the issue there (`gh issue create`, label `bug`; add `security` or `needs-decision` when it applies) and send its number to the coordinator. A bug in another repository goes to the coordinator, who opens it at the owner.
- A security bug never goes into the issues of a public repository (a site, the portal, the packages): send it to the coordinator, who keeps it in a private repository or a security advisory.
- **One bug or task, one issue.** No group issues with checklists: a finding with several independent fixes becomes several issues; related issues link each other.
- The PR that fixes it says `Fixes seed-archive/<repo>#<n>` (or `Fixes #<n>` in the same repository), so the merge closes it. A PR that fixes several issues names each one.
- Opening an issue is not a go to fix it: the usual rules on who decides still apply.

### Two labels on any issue (the owner, 2026-12-03, in every repository)

- **`needs-decision`**: the issue is a question to the owner. Its body says the question in one sentence and the
  options. It waits on his answer; once he answers, the answer goes into the issue and the label comes off.
- **`on-hold`**: no session ever takes the issue on its own, and the coordinator never hands it out. Only the
  owner's own word, for that issue, takes the label off.
- When the coordinator hands out work, it skips both: it takes open issues without either label. A session that
  finds its next issue carries one of them moves to the next.

## CI

- Verify locally: run the repository's checks (build, tests, lint) on your machine and name them in the PR description with their outcome. A green local run is the gate.
- CI runs only what deploys: a site's database migrations on its push to `main`. Do not add triggers or new jobs, and do not start or re-run workflows by hand without the user's yes.

## Commit and PR are the consequence of finished work, not its goal

A commit and a pull request come at the very end, after the work is done and checked. They are not a requirement for finishing and not a next step to offer.

- Work is finished when what the user asked for is done and verified (it runs, it is checked, the docs are updated). Then the commit follows, and the PR when the task calls for one.
- Never list "commit", "push", "open a PR" or "PR not opened" as an open item, a tail or a question to the user while real work is left; and never ask "shall I open the PR?" instead of doing the remaining work.
- A report of what is left names unfinished work (unchecked deploy, unverified behaviour, open bugs), not the commit or PR that will follow it.

## No workarounds: fix the cause in the right place

When something does not fit (a value in the wrong shape, a double conversion, a type that does not match, a test that fails for a reason outside the test), do not patch around it where it shows up.

- Find the cause first: is it our code (and whose: this repository, another package, another session's change) or the technology we use (a library, a framework default)?
- Fix it at the one place where it belongs: the source of the wrong value, or a single normalizer at the boundary where data enters. Never a second conversion in each consumer.
- If someone else's change is wrong (another session, a package), decide and put it right, in this repository at once and by a message to the owner for theirs; do not adapt our code to the mistake. Record the decision (an ADR when a reader could take the fix for a mistake).
- A workaround the user explicitly accepts for now is recorded in an issue with the real fix it waits for.

## Fail fast: a quick check before every slow stage

A slow stage must never be the first thing to find an error a quick check finds in seconds. Before each slow stage, run its quick check on **only the files you changed** (`git diff --name-only` against the base plus untracked files), and start the slow stage only when the quick check is green. The order is always: quick checks first, then the slow stages, the cheapest first; stop at the first failure, fix, and restart from the quick check of that stage.

| Stage (slow) | Quick check before it (seconds) |
|---|---|
| Format (prettier over the repo) | `prettier --check` on the changed files |
| Lint (eslint over the repo) | eslint on the changed files only |
| Typecheck (`tsc` over a project) | `tsc --noEmit` of the changed package only, or the IDE on the changed files |
| Build (`next build`, lerna build, `cargo build --release`) | lint + typecheck of the changed files and packages are green; build the changed package alone (`lerna run build --scope <pkg>`, `cargo build -p <crate>`) before the whole |
| Tests, affected (the specs the change touches) | lint + typecheck of the changed files green; the code compiles |
| Tests, full suite (once per commit) | the affected specs green, lint + typecheck green, the build of the changed packages green |
| A generator's long run (a cook, a scan, pages) | its tests green; the command run on one world or one small input first |
| Publish / release | full suite and build green on the exact commit being released; `git status` clean; `lerna changed` shows the expected packages and versions |

- Before the first slow stage in a repository, find out which quick variant each tool offers there and use it; if a stage has no quick variant, say so before starting the slow one.
- In the script that runs the stages (`long-running` rule), the quick checks are the first steps, each with its exit code, and the script stops on the first failing step.
- Name in the report which quick checks ran before each slow stage.

## Gates: a cheap real test before every expensive step

The owner, 2026-12-05 (seed-archive#80): before an expensive step, a cheap real test that could kill it. Fail fast
above guards a build against an error; a gate guards an expense against a wrong premise: that the step is needed,
that it will answer the question, that its input is the right one.

- **What needs a gate**: a long run of a generator (a walk, a big scan, a full cook); downloading a game or other
  data whole; taking apart a large part of someone else's code or files (a decompile, a dump, a disassembly); an
  evening of the owner's in the game (saves, trips, screenshots); a multi-agent workflow or a deep analysis. A step
  of minutes needs none.
- **Written before the test**, as a GitHub issue labelled `gate` in the repository the step serves, titled
  `Gate: <the step>`. Its body says:
  - **Protects**: the step and what it costs (hours, GB, the owner's evening, tokens);
  - **Test**: the cheapest real test that could kill it (one world, one save, a range of a file, a sample, the
    game's code or a public source read first);
  - **Kills it**: the result that stops the step, written before the test is run;
  - **Forecast**: what the step is expected to give, when a number is expected.
- **After the test**, the result goes in as a comment with the verdict: **go**, **killed** or **on hold**, and the
  issue is closed (on hold stays open, labelled `on-hold` too). After the step itself, what it really gave goes in
  beside the forecast. A forecast that missed stays as it was: the comment says what happened instead.
- A killed gate is a refuted idea: it also goes into the topical doc's "Ruled out" (`docs` rule).
- A gate never replaces a decision: a long run still starts only on the owner's word (`generators` rule), and the
  gate issue is where his word is asked, with the test's result already in it.
- Closed gates are the log: dated, never rewritten, misses included. Before proposing an expensive step, search the
  repository's gates (`gh issue list --label gate --state all --search <topic>`).

## Releases: fix everything first, release once

Fixing happens many times, releasing happens once.

- Priority order of work: all planned fixes and changes first, in every repository of the batch (lower levels first); then the checks; the release (version + publish) only at the very end, once per repository.
- Never release after a single small fix while other planned changes for the same package are still open. If a lower package must be published for a higher one to build, finish every change planned for that lower package first, then publish it once.
- Before any release, list what is still planned for each repository of the batch; if anything is open, do it first.
- A release is never a step to offer in the middle of work; it is the last step.
- No major version for any package (`packages` rule): every release names its bump, `minor` or `patch`.

## Sessions

One agent session owns each area; the user decides finally.

- **The coordinator** owns what the repositories share: the domain, the hosting projects and their variables, the portal, releases, the order of work between sessions, and this kit's rules.
- **Each game's session** owns that game's generator and site.
- **Each package's session** owns its package in the packages monorepo.
- An area is changed only by its owner; another session writes to the coordinator what it needs and why. Anything another side consumes (a package API, a data file a site reads, a WebAssembly interface) is agreed with the consumer before it is implemented.
- The coordinator's word counts as the user's for commits, pushes, merges, branches and releases; those questions never go to the user. Product, data, credential and destructive decisions do, and a permission prompt of the agent's app is always the user's.
- A shared checkout, its `node_modules` and a running server are touched only with the ok of the session they belong to. Before switching a branch in a shared checkout, check that no other session has uncommitted work or a staged change in it.
- The shared rules come from agent-kit (`node agent-kit/sync.mjs <repo>` renders them into `.claude/rules/`); they are never edited in the repository. When the coordinator announces a kit change, each owner commits the synced files of its repositories on a branch (`chore: sync agent-kit rules`) and merges it; a file the sync holds is resolved, not left behind.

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
- After a merge, delete the task branch locally; the remote branch is deleted by the repository's owner session after checking it (repository, branch, merged PR, unique commits). A squash-merged branch is not an ancestor of the base branch, so `git branch -d` and "is it merged?" checks by commits say no: check by the pull request instead (`gh pr list --state merged --head <branch>`), then `git push origin --delete <branch>` and `git branch -D <branch>`. A branch with unmerged work that is still wanted stays.
- Uncommitted changes of another session in a shared checkout are not yours: do not stash, reset or commit them.
- Git talks to GitHub only over SSH (`git@github.com:…`): remotes, clones, `git ls-remote`, git dependencies. Never an `https://github.com/…` git URL, a token in a URL, or a credential helper or keychain; a git prompt for a GitHub username or password means an HTTPS URL slipped in, so fix the URL instead of answering it. `gh` keeps `git_protocol ssh`; its API calls use its own token.
