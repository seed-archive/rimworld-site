<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Long-running commands: in the sandbox, one report at the end

The owner, 2026-12-04: a command that may run longer than a minute (an install, a build, a test suite, a generator's
run, anything over many repositories) runs inside the sandbox, never in a Terminal panel tab. A tab runs outside the
sandbox, and every such command then waits on the owner's permission; the progress counter a tab showed told him
nothing he needed. This replaces the earlier rule of a tab with a live indicator.

## How a long command runs

1. **Quick checks first** (`workflow` rule, Fail fast): the slow stage starts only when the quick check of its files is
   green.
2. **In the sandbox, in the background**: the Bash tool with `run_in_background: true`. The harness wakes the session
   once, when the command ends; no waiter, no polling, no `sleep` loops, no `read_terminal`.
3. **Into a log**: the command's full output goes to a log file in the session's scratchpad (`2>&1 | tee <log>` or
   `> <log> 2>&1`), never pasted whole into the chat. Several stages go into one script in the scratchpad, run as
   `bash <script>`, which stops at the first failing stage and exits with that stage's code.
4. **One report**: in the chat, one line when it starts (what runs), and one when it ends (passed, failed with the
   failing lines read from the log, or stopped). Nothing in between.

## What does not run

- **No Terminal panel tab** for any command of a session (`run_in_terminal` is not used).
- **`npm start` / `next start` only when a check needs it** (a redirect, a header, a page the owner asked to see), in
  the sandbox, and stopped when the check is done. If the sandbox does not let the server listen, it is not started
  outside it; the check is reported as not run.
- **Never `npx` or `sed`** (the owner, 2026-12-04): a project's own script (`npm run …`) or an installed binary
  instead of `npx`; the editor or `jq` instead of `sed`.
- A long run of a generator (a big scan, a walk, a full cook) starts only on the owner's word (`generators` rule).
