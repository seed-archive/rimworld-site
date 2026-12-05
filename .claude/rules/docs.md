<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Documentation: the shared rules

- `AGENTS.md`, in every repository, is written by hand: what the repository is, its structure, the run commands, the
  gotchas, where the docs are (`documentation` rule). Every rule goes into the repository's rules or `docs/`.
- A generator's open work, what only the game or the owner can supply (why, where, the exact command, what to
  collect) and the questions waiting for the owner are GitHub issues of its repository (`needs-decision` for an ask),
  kept current with every change (the owner, 2026-12-04: no session files).
- **Only the current version of the game** (the owner, 2026-12-04, for every game): a generator, its docs, its
  fixtures and its site take apart and describe the latest released version of the game alone, and speak of it as
  the game, the only one. Nothing is compared with an earlier version ("since 1.6", "changed in the last patch",
  "was"), since an earlier version is never installed again, only the next. Evidence from an earlier version (a save,
  a screenshot, a record, a players' page about an old patch) proves nothing and is not chased: a mismatch it shows is
  closed, not investigated. When the game updates, the docs are brought to the new version and say how the game is
  now; what changed is in `git log`.
- Every finding goes into its topical doc in the same step: a ported rule, a number, a game check, a refuted
  assumption. Write it when it lands, not when asked, then search the docs for statements it contradicts and fix them.
- **Refuted ideas stay, beside the number that refuted them** (the owner, 2026-12-05, seed-archive#80). Each topical
  doc of a generator ends with a section "Ruled out": one entry an idea that was tried and failed (a method, a
  shortcut, an optimisation, a player's belief, a killed gate), with the measurement or the trace that killed it and
  where it is recorded. It says what is true now ("X does not hold: measured Y"), so it is not history; an entry
  leaves only when the game's current version makes it true. Before proposing a method or a shortcut, a session
  reads the "Ruled out" of the docs it concerns.
- **When our code and a reference part**, the gap is read before anyone is called wrong: run several inputs and
  look at its shape (where it starts, whether it grows, which inputs carry it). A reference is a second
  implementation, and it can be the wrong one; the game decides (the labels below). The reference's own game build
  is recorded beside its output.
- **Everything taken apart is written down so it is never taken apart twice** (the owner, 2026-11-18). Whatever a
  session reads out of a game — a binary, bytecode, scripts, data files, a save — goes into the generator's docs in
  the same step as the reading, before it is reported, whatever the language or the tool. A later session must be
  able to use the finding from the docs alone, without reading the code again. For each piece:
  - **where**: the game build or version; the file (an executable, a library, an archive and the path inside it, a
    data table, a save) and the place in it — address or offset, class and method, section, key or record name;
  - **what**: function, method, class and variable names, as the game has them or as we named them (say which), with
    what each takes, returns and changes; constants, magic numbers, markers, hashes and enums with their values;
  - **how it was found**: the tool and the exact command or query (a disassembler, a decompiler, a dumper, a diff
    between two saves), so it can be repeated on the next build;
  - **the data**: how a value is stored (type, width, byte order, encoding, compression, the field or key it sits
    under), how to read it out with our command, and, for a save, how to write it back and what else must change
    with it (checksums, counters, linked records) so the game accepts the save;
  - **what is not known yet**, marked Open, and its confidence label (below).

  It is written in the moment, never after the fact (the owner, 2026-11-19: «Не надо сейчас задним числом создавать
  документы. Это нужно делать в моменте»): no session goes back to document old readings or old dumps; it documents
  what it reads now.

  One topical page per subsystem (the save format, the world generator, an item's rolls…), linked from `docs/index.md`,
  so the next search starts there. A finding that changes an earlier page fixes that page in the same step.

  No hook enforces this (the owner, 2026-11-22: the guard `game-docs.sh` kept a turn from ending while a long run
  wrote its files, and was removed); each session keeps it itself. For every file a session makes from the game in a
  generator, a page of that generator's `docs/` names the game files it was made from, as fully as above; a change
  that used nothing of the game gets one dated line saying so. Whatever is dumped out of a game (tables, strings, traces) goes inside the generator, never into a session's
  scratchpad or `/tmp`.
- A claim in a generator's docs carries its confidence label:
  - Observed: read directly from a current-game screenshot or save. An old coordinate page or a record from an older
    game version is not Observed.
  - Traced: followed through the game's executable code or a file schema's serializer. It says nothing about our code.
  - Ported: in our code.
  - Tested: our code matches recorded current-game evidence, a fixture from a screenshot or a save. Agreement with
    another tool or a players' report is a hint, not Tested.
  - Open: a branch, input or rule is not known. An Open item stays visible in the notes and is never filled with a
    plausible guess.

  The labels are steps, and each claims only itself: Traced is not Ported, and Ported is not Tested on every branch.
  Only what the game itself showed proves a claim; two tools disagreeing proves nothing.
