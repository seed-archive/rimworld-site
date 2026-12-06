<!-- Repository rule. Source: .agents/rules/repository.md (rendered for every agent); edit the source, not this copy. -->

# Repository and release

- Work and commit on `dev`; every pull request, Renovate's included, targets `dev`. `main` holds releases: the
  coordinator merges `dev` into `main` on the owner's word (`architecture.md`, Repositories).
- **The RimWorld session owns this repository**: pages, texts, data, the globe, components.
- **The coordinating session owns what the games share**: the domain and DNS, the Vercel project and its environment
  variables, the portal's routing of `/rimworld/*`, and the zone contract — `basePath` stays `/rimworld`
  (`lib/site.ts`), the domain and sign-in stay shared. A change to any of these goes through the coordinator.
- The site is public: nothing from the generator's private repository — no paths, file or function names, or methods
  — reaches it. It says "the RimWorld generator".
- Every word a visitor reads goes through `react-intl` (`lib/i18n/*.json`); long texts will be Markdown.
- Sign-in is the archive's (D13): one Supabase session and one Google client for every section, given to the shared
  `Providers` of `@seed-archive/ui`. The section keeps no tables and no migrations of its own; its local Supabase is the
  archive's one. `.env.sample` names every variable the site and the sign-in read, with their local values
  (`cp .env.sample .env.local`), and `test/env.test.ts` fails on one it lacks.
- No Sentry yet: added the way the other sites have it, on the production deploy only.
- Release notes live in the portal (`content/release-notes/rimworld.md`, D16), not here.
- The theme is light only, in the No Man's Sky site's colours, until D14.
