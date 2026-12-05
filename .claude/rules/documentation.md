<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Documentation and decisions

Context ends; project knowledge must not. Anything whose loss would force someone to re-investigate, or would lead to a wrong decision, goes into the repository's `docs/`. `docs/` is committed with the code it describes.

## Where things live

| What | Where | Committed |
|---|---|---|
| What the project is, architecture, infrastructure, commands, gotchas, where the docs are | `AGENTS.md` (written by hand) | yes |
| Lasting knowledge about the system; how every feature works, one feature per file | `docs/<topic>.md`, `docs/<feature>.md`, index in `docs/README.md` | yes |
| Decisions a reader could take for a mistake | `docs/adr/NNNN-<title>.md` | yes |
| Package usage for consumers | the package's `README.md` | yes |
| The work left, findings outside the task's scope, follow-ups, questions for the user, input only an outside party can supply | GitHub issues of the repository that owns it (`needs-decision` for a question or an outside ask, `on-hold` for what the owner set aside) | — |

Do not create task-, plan-, question- or status-files in `docs/`.

```
<repo>/docs/
  README.md            # index: one line per note and per ADR — keep it current
  <topic>.md           # knowledge notes, kebab-case
  adr/NNNN-<title>.md  # architecture decision records
```

Write in English, short sentences. Existing notes in another language stay as they are; continue a note in its own language.

## Knowledge notes (`docs/<topic>.md`)

Record:

- How a part of the system actually behaves when it is not obvious from one file: flows across modules or services, ordering, retries, idempotency, state transitions.
- Dependencies between components, packages and services, and contracts with external providers (what they really return, quirks, limits).
- Results of investigations: what was checked, what was found, what was ruled out.
- Implementation details a future change must respect.

Do not record: a list of files opened or changed, a diary of steps, anything the code or `git log` already says plainly, secrets or personal data.

Update an existing note instead of creating a parallel one. A note describes the current state; delete statements that became false. Add every new note to `docs/README.md`. Describe what is merged into the base branch, not work in progress.

- **No history in notes.** Describe how it works now. Do not compare with how it worked before or write which PR changed it. That belongs in `git log` and ADRs.
- **Configuration by name, never by value.** Name the config key and the env variable. Do not write the value it has now; values change in config and deployment without touching the note.
- **Keys and secrets.** Never write a secret.

```md
<!-- Bad: history and current values -->
The tree now opens whole; until ui 1.8.0 it showed the last step alone.
The site's base URL is https://seedarchive.gg.

<!-- Good: current behaviour, names only -->
A dish's tree opens whole when the generator marks it full.
The site's base URL comes from `NEXT_PUBLIC_BASE_URL`.
```

## Feature documentation (after every turn)

Every repository documents, in its `docs/`, how each of its features works: the exports of a package, the pages, tools and data of a site, the commands and outputs of a generator. **One feature per file** (`docs/<feature>.md`, kebab-case, listed in `docs/README.md`); a feature too large for one file gets a folder `docs/<feature>/` with one file per part. A public repository describes its features without naming a generator's internals.

- **After every turn that changes the repository** (code, tests, config, a commit), before the turn ends, bring the feature notes of what changed up to date. If the feature has no note yet, write it now, for the whole feature, not only the changed part. This is not left for a later docs PR.
- **Exhaustive, for the current state.** A note says what the feature is for, who calls what (entry points, pages, commands), the state and its transitions, where the data goes, the invariants and limits (by constant or config name), the errors and when they happen, and the edge cases a change must respect. Someone who has not read the code can use and change the feature from the note.
- A turn that only reads or answers changes nothing and needs no note. A change with no effect on any feature (formatting, a typo) says so in the report instead.
- The same rules as knowledge notes apply: no history, configuration by name, no secrets.

## Every question to the user is written down before it is asked

A question asked only in chat is lost when the context ends. Hard rules:

1. **Write first, then ask.** Before asking the user anything (chat text, a wrap-up question, AskUserQuestion), open it in the same turn as a GitHub issue labelled `needs-decision` in the repository it concerns (for the kit, the portal): the problem, what it affects, the options (`working` rule → How a question to the owner is put).
2. **No weight filter.** Every unanswered question goes there: speed, refactoring, design, tooling, dependencies, a choice between two next steps, a request from another session that needs the user's yes.
3. **Its own issue, never a clause** inside another issue or the reply text only.
4. **Self-check before ending the turn.** Every question to the user in the reply has its issue; a question asked earlier and still unanswered is asked again and its issue stays open until answered. Missing one is a mistake to admit in the reply.

## Architecture decision records (`docs/adr/`)

Write an ADR when a decision is not obvious from the code and a future reader could take it for a mistake: an unusual structure, a rejected "obvious" alternative, a pinned version, a constraint imposed by a tool, a provider or production. Number sequentially, never reuse a number.

- **Only decisions that were actually made.** How a part of the system behaves is a knowledge note, not an ADR.
- **The title states the decision, not a comparison.** "Chainlink stays on 1.4", not "Chainlink 1.4 instead of 1.5"; the rejected options go under Alternatives.

```md
# NNNN. <Decision in a short phrase>

Status: accepted | superseded by NNNN
Date: YYYY-MM-DD

## Context
What forced the decision. Constraints, facts, numbers.

## Decision
What we do.

## Alternatives
What else was considered and why it was rejected.

## Consequences
What becomes easier, harder, or must not be changed without revisiting this ADR.
```

Before changing code that an ADR covers, read the ADR. If the change contradicts it, write a new ADR that supersedes it (set the old one's status to `superseded by NNNN`); do not edit the decision of an accepted ADR.

## Findings and follow-ups are issues

The owner, 2026-12-04: there are no session files (`now.md`, `plan.md`, `questions.md`, `missing.md`); the state of the work is the open issues of each repository, and a session resumes from them and `git status` (`working` rule → Resume point).

Open the issue in the same turn you notice it, before you answer. Mentioning it in the reply, telling another session or adding a rule is not a record. A mistake of your own (a missed review finding, a wrong claim, a broken build you let through) is recorded the same way.

While working on a task you notice things that are not part of it: a bug, a security hole, a test that never runs, a wrong doc, a rule the code breaks. They are out of scope, so you do not fix them now, and they are not ignored either: each becomes an issue, so it is picked up later.

- One issue per finding: where (`file:line`), what is wrong and what it causes, the proposed fix if you have one, and what it waits for.
- One you cannot judge or fix without a decision, or one that waits on input only the owner, the game or an outside party can supply (a map, a measurement, a key, a deploy), is labelled `needs-decision` with the exact ask; tell the user in your report.
- Security holes and data loss are marked as such (a security bug of a public repository goes to the coordinator, not into its issues) and named in the report every time until taken into work.
- A finding in a repository another session owns goes to that session or the coordinator, who opens it there.

## Names and keys

- Internal working names never appear in what a visitor reads, and a public repository never names a generator's internals: no paths, file or function names, or methods of a private repository.
- No key or token is committed or described anywhere.

## Package READMEs

A published package's `README.md` describes its current public API for a consumer: what it exports, required providers and peers, configuration by env name, and one minimal example. Breaking changes are described in the changelog (conventional commits), not as history in the README.

## Before finishing a task

Check whether the task changed something a note, an ADR, `AGENTS.md` or a README states, and write the feature notes the task touched ("Feature documentation" above). Update them in the same change, and open issues for follow-ups instead of fixing unrelated things.
