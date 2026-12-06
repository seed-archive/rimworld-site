<!-- Shared rule (stacks: site). Maintained outside this repository; local edits are overwritten. -->

# Site code: the shared rules

What every game's site and the portal share in their code. A site keeps its own specifics (its data helpers, charts,
paths) in a rule of its own repository.

- The stack: Next.js (App Router), React, Material UI, React Hook Form, react-intl, each used the way its own
  documentation recommends. KISS, DRY, YAGNI; delete code nothing uses.
- Name every constant: a number with a meaning gets a name and a comment on where it comes from (a game file, the
  game's generator, or "our own choice"). Layout numbers are exempt.
- A page is a server component and static where it can be; `"use client"` goes on the smallest component that needs
  it. Data is read on the server; a large client library loads lazily where only one page needs it. The detail,
  with examples, is the `react` rule → Server and client components.
- **A heavy table a visitor filters is served by an endpoint** (the owner, 2026-12-06): its full data stays on the
  server; the page renders its default view on the server, so a crawler and a visitor without JavaScript see a
  real page, and the client asks a route handler for the rows of the filters picked instead of carrying every row
  in its HTML. The recipe tools first; then any table that weighs hundreds of KB and has filters. The recipe, the
  endpoints and their shape are the portal's `docs/crafting.md` → The data.
- **Local environment, one way in every app** (the owner, 2026-12-06): a committed `.env.sample` names every
  variable the app's code reads, with its local value (the port, the section's address with its prefix, the local
  Supabase URL) and secrets left empty, and a test fails on a `process.env` name the sample lacks; each machine
  copies it to one `.env.local`, never committed. No `.env.development`, `.env.production` or their `.local`
  copies: production values live only in the Vercel project, and Sentry is never named locally. Every app points at
  the archive's one local Supabase (`supabase start` in the No Man's Sky site), so sign-in works locally in every
  section. `AGENTS.md` → Run says `cp .env.sample .env.local` once.
- Every form holds its values in React Hook Form. Plain `useState` is for what is not a form's value.
- Localization on two levels: every label, button, table head and short string through react-intl and
  `lib/i18n/<locale>.json`; every long text through Markdown in `content/<locale>/`. A generator writes message keys,
  not English words; it may do so at the one function that writes a data file, turning each text into a stable key
  and its English into a catalogue, with ICU holes and plurals, and a test that fails on a translation older than
  its English (No Man's Sky's `statistics.json`). A page is converted when it is next changed, never all at once —
  except a section being translated (No Man's Sky and Valheim translate every page into `ru`, `es`, `de`; addresses
  by D20 in the portal's `docs/architecture.md`).
- Text in several languages, on every site:
  - **Plurals.** The word beside a number is chosen by ICU `plural` in the page's language (`one`, `few`, `many`,
    `other`), never written as "улей(-ья)". Messages are formatted by react-intl, on the server by its `createIntl`.
  - **Numbers in Markdown.** A guide marks only the expression that needs it, `{{bees, plural, one {# улей} …}}`,
    and the site formats that expression alone with `intl-messageformat` in the page's language. The whole text
    never goes through ICU, since its braces and apostrophes are ICU syntax.
  - **Lists** are joined by `intl.formatList`, never by a typed ", " or " and ".
  - **One sentence, one message**, with `<link>` and `<b>` as tags inside it. No sentence is assembled from pieces,
    and nothing changes a message's case to set it mid-sentence.
  - **The game's names** come from the game's own tables by the game's key: one English word can have two
    translations in a game's tables. A site may look a name up in a table keyed by its English text only when that
    table was built by key (each translation from the same game key as its English) and leaves out every English
    string the game translates two ways; those stay English or are settled by hand.
- **The language offer** ("this page in Russian…") is a Material UI `Snackbar` at the bottom centre over the page,
  as No Man's Sky's `components/archive/LanguageNotice.tsx` has it, never a bar above the header: every section's
  anchors are offset by the header's height alone, and a bar above it pushes them off.
- **Menu levels**: in the header's drawer and menus a level-one heading never reads smaller
  than its children; the size stays the same or grows upward and the weight falls with depth (700, 600, 400).
- Supabase types are generated from the local database by the site's documented command, never edited by hand. The
  remote database is reached only through CI.

## Tests

For every JavaScript repository of the archive: the sites, the portal and the packages. Generators keep
`cargo test` and pytest (`generators.md`).

- Tests are written in Vitest: with Vite it is 35 packages and 36 MB against Jest with jsdom's 319 and 66 MB, and
  Playwright is more than the archive needs.
- Code that needs a DOM runs under jsdom, named at the top of its test file (`// @vitest-environment jsdom`);
  everything else runs in Node.
- `vitest` and `jsdom` are pinned exactly in `devDependencies`; `"test": "vitest run"` in `package.json`; no config
  file unless a repository needs one.
- In a package, tests live in `test/*.test.ts(x)`, outside `src`, so the build never ships them.
