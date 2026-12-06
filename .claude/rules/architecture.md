<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Seed Archive: how the games and the site fit together

The reasons, the rejected alternatives and the costs of every point below are in
`seed-archive/docs/architecture.md` (the portal repository, in this folder); read it before proposing to change any of this.

## The shape

Seed Archive (seedarchive.gg) is a portal over several games, built as Next.js **Multi-Zones**.

- **Each game is its own Next.js app** with `basePath` equal to its slug (`/no-mans-sky`, `/valheim`) and its own Vercel
  project. It lives next to the game's generator, and the generator writes its data and pages into it — never into
  another game's repository.
- **The portal** (`seed-archive`) is a small app of its own: the domain's root, the list of games, the shared pages, and
  the routing that hands `/<slug>/*` to that game's project. It is built only when a second game has a site; until
  then the domain points straight at the No Man's Sky project, whose `/` redirects into its section.
- **One Supabase database** for all games. Each game's tables live in its own Postgres schema named by its slug
  (`nms` for No Man's Sky); tables of the site itself stay in `public`. Never a prefix on a table name. Supabase keeps
  one migration history per project, so one repository applies all migrations: the No Man's Sky site today, the portal
  once it exists.
- **Sign-in belongs to the whole archive** (D13): one Google origin `https://seedarchive.gg`, one Supabase session in
  cookies on `/`. The portal and every game's site support it; no game keeps a sign-in of its own.

## Repositories (GitHub organisation `seed-archive`, folders in `~/WebstormProjects/seed-archive/`)

| Repository | What | Owner |
|---|---|---|
| `no-mans-sky` (was `crimson-orb`) | the No Man's Sky generator | No Man's Sky session |
| `no-mans-sky-site` (was `atlas-archive`) | the No Man's Sky app, `basePath /no-mans-sky` | No Man's Sky session |
| `seed-archive` | the portal: the architecture docs today, the portal app once a second game has a site | coordinator |
| `packages` | the shared packages every site installs from GitHub Packages, one monorepo (D19, npm workspaces and Lerna): `@seed-archive/ui` (UI session), `@seed-archive/map` the flat map viewer and `@seed-archive/globe` the globe viewer (map session) | each package its session; the monorepo's setup, coordinator |
| `map`, `ui` | archived: moved into `packages` with their history (D19) | — |
| a game's generator and its site | one pair per game, named by the game | that game's session |

A generator and its site stay two repositories: the generator commits straight to `main`, while a site works on `dev`
and its `main` is the production deploy. In one repository those two branch models collide.

**Branches**: **only generators and `renovate-config` commit to `main`.** Every other
repository — each site and the portal — works on `dev`: every change and every pull request, Renovate's included
(`baseBranchPatterns: ["dev"]`), goes into `dev`. A **release** is the coordinator merging `dev` into `main` on the
owner's word; Vercel then deploys each app through its Git link to `main`. The steps are in the portal's
`docs/releases.md`.

## Who owns what

- **A game's session** owns its generator, its site app (pages, texts, data, pictures, components), its migrations
  for its own schema, and its commits.
- **The coordinator** owns what the games share: the domain and DNS (Cloudflare), the Vercel projects, their
  environment variables and their link to repositories, the redirects of old addresses, the zone contract (`basePath`
  equals the slug, shared domain and sign-in), the shared database conventions, the portal, the order of releases
  while something moves between repositories, and **one infrastructure for every generator** (`generators.md`).
- A game's session asks the coordinator before touching anything in that list; the coordinator tells a game's session
  before touching anything inside the game's repositories, and never edits them without agreeing first.
- Commits and merges need the owner's word unless he has given that session standing permission.

## Pages that belong to the whole archive

- **Privacy policy and terms of service are global**: they live in the portal at `/privacy` and `/terms`, without a
  game's prefix. A game's site does not keep its own copy; it links to them with a plain `<a>`.
- **Release notes are global** (D16): one list at `/release-notes` in the portal, newest first, for every
  game and the portal. A game's site keeps no release notes of its own: it redirects its old page and links to the
  portal's with a plain `<a>`.
  **The hard rules of the release notes** (the owner, 2026-12-06), no exceptions:
  1. **One release, one entry**, however many games it carries (two or ten): one heading, one version, in the
     portal's `content/release-notes/seed-archive.md`. Never an entry a game, never the same version in two files.
     The games' own files keep only their past releases.
  2. **Only what was really added or fixed**: each line names one thing this release added or fixed for a visitor;
     nothing rebuilt inside, nothing announced before, nothing that merely moved.
  3. **Minor for something added, patch for something fixed**: a release that adds a page, a tool or data a
     visitor did not have raises the minor (1.8 → 1.9); a release that only fixes or improves what is there raises
     the patch (1.8 → 1.8.1). When in doubt, patch.
  4. **No translation lines**: nothing about languages, translations, plurals or wording in another language.
  5. **No search lines**: nothing about titles, descriptions, search results, sitemaps, redirects or any other SEO.
     Pages retitled to meet what players search for are our own kitchen; a visitor never hears of it.
  6. **Only what a visitor sees on the page** and uses (below).
  The coordinator writes the entry and gives the number; a game's session only proposes lines
  (`docs/releases.md`, Version).
  **One version**: the archive's, `Seed Archive 1.1`; a game keeps no version or release counter of its own.
  **Only what a player uses**: a line is written for a changed guide, tool or data, or a guide
  regenerated for a new game version; never for headings, menus, packages, builds or anything else of how the site
  works inside (`docs/releases.md`, What the release notes say).
  **Only what a player sees as new**: a line names something a visitor sees on the site that
  was not there before or now answers differently. No line for finishing work already announced (a translation
  completed after "now reads in Russian…"), for shared components, cards or pages rebuilt inside, or for anything a
  player cannot tell from the page itself. The coordinator writes the lines: a game's session may propose them, and
  the coordinator keeps only those that pass this test.
- **"How it works" stays with each game** (`/<slug>/about`).
- **The portal's footer** shows the global pages and what concerns the whole archive; **a game's footer** is about that
  game and links to the global privacy and terms. The move is planned in D12 of `seed-archive/docs/architecture.md`.

## Sentry: production only

Sentry runs on the production deploy only, never locally and never on a preview. Its variables
live only in the Production environment of each Vercel project; no local file of any app (`.env.sample`, `.env*`,
`.env.sentry-build-plugin`) names Sentry; each Sentry file initialises only when `NEXT_PUBLIC_VERCEL_ENV` is
`production`. The recipe is the portal's `docs/monitoring.md`.

## Local ports

Seed Archive develops on ports **in the 5000s**; 3000 belongs to PayPilot and 4000 to Ethberry.

Each app takes a ten: `next dev` on its round number, the built app (`next start`) on the next one, and the rest of
the ten stays free for that app's other servers. **5000 itself is never used**: macOS's AirPlay Receiver
(ControlCenter) listens on it, so the portal starts at 5001.

| App | `next dev` | built (`next start`) |
|---|---|---|
| Portal | 5001 | 5002 |
| No Man's Sky site | 5010 | 5011 |
| Valheim site | 5020 | 5021 |

The next game takes the next ten (5030). Each app fixes its port in `package.json` (`next dev -p …`) and uses it in every
local address: the `NEXT_PUBLIC_BASE_URL` fallback, `.env.sample`, Supabase's `site_url` and redirect URLs, and the
local origins of the Google sign-in client. `.claude/launch.json` holds the same numbers.

## Theme

- Until D14 is done, every app is **light only**, in the No Man's Sky site's colours (Material UI's default light
  theme); a new app copies them rather than following the system.
- D14 (planned): light and dark, the system's by default, one switch whose choice holds on the portal and every game.

## Visibility

- **Generators are private**: they hold the method and the in-game recordings, the part that cannot be copied.
- **The map viewer is private too** (D17): a built package on GitHub Packages; a site installs it with a token
  (`NPM_RC` on Vercel), never with one written into its repository.
- **Sites and the portal are public.** Vercel's free plan does not deploy private repositories of a GitHub organisation,
  and a site holds nothing its visitors do not already see.
- **A public repository never names a generator's internals** — no paths, file or function names, or methods of a
  private repository, in code, comments or docs. It says "the No Man's Sky generator" and stops there.

## Names that must match

The game's slug is the same everywhere: the site path `/<slug>/`, the `basePath`, the database schema (short form
allowed: `nms`), the folder and repository names. Internal working names (Crimson Orb, Atlas Archive) never appear in
what a visitor reads.
