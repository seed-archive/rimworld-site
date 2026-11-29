<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Editing files: with the editor, never with a script

The owner, 2026-11-16, after a game's session wrote site pages, i18n JSON and docs through shell heredocs and Python
scripts: he follows the work through the editor's added and removed lines, and a file written by a command hides
what changed and what it cost. This holds in every repository of the archive, generators and sites, the portal and
the map package, and in the archive's shared rules and docs outside them.

- Every change to a file — code, pages, i18n JSON, docs, configs — is made with the editor (Write or Edit), so the
  owner sees the diff line by line. A large change is several Edit calls, not one rewrite by a script.
- Bash is for reading, for git, and for running the repository's own tools and the commands it documents. It never
  writes or rewrites a file: no heredoc or `>` into a file, no `sed -i` or `perl -pi`, not even for one line, no
  `python -c` or `python -` that edits files, no `json.dump` over a file, no code in one language generating
  another's (JavaScript from Python).
- What a repository's own documented command writes (a generator writing pages and data into its site, a code
  generator such as Supabase types) is not an edit by hand: it stays a command.

## No one-off scripts

- A job a utility does is run with that utility's command. When the utility exists but lacks the command, the
  command is added to it, with its doc line (`generators.md` → Commands).
- The same holds in every language and every disguise: no `python -c`, `python - <<EOF`, `node -e`, `node -p`,
  `ruby -e`, `perl -e`, `awk` programs, `osascript`, a heredoc fed to any interpreter, a script file written to a
  scratch folder and run once, or a chain of shell tools that rebuilds what a utility does. They cost tokens, nothing
  reuses them, and an unchecked script can corrupt a save or a data file.
- No new scripts in a site's `package.json` unless the owner asks.
