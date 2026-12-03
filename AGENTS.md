# RimWorld site

The RimWorld section of Seed Archive, to be served at https://seedarchive.gg/rimworld/ (`basePath` `/rimworld`,
`lib/site.ts`); the RimWorld generator (`../rimworld`) fills its data. How the games and the portal fit together is
`../.claude/rules/architecture.md`; how to work here is `.claude/rules/`.

## Parts

| Part         | What it is                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------ |
| `app`        | Next.js routes under `[lang]` (every address names its language, D20 in the portal's `docs/architecture.md`): the home page, `database`, `guides` and `quests` (pages in groups, `/<item>/<group>/<page>`, every group a page of its own; guides and quests are Markdown in `content/<lang>/<item>/<group>/<page>.md` through two shared routes in `components/guides/sectionRoutes.tsx`; the groups and pages in `lib/menu.ts`, drawn by the shared header and index pages of `@seed-archive/ui/menu` through `components/archive/useMenu.ts`; restart `next dev` after adding a page, since the static params are cached), `tools`, `tools/globe` (the planet), `tools/map` (the colony map), `tools/raid-size` (the raid size calculator), `tools/colonist` (the colonist calculator); at the root `robots.ts`, `sitemap.ts`, `global-not-found.tsx` |
| `components` | `archive` (the shared header with the language switcher, the section's footer), `providers` (theme, intl in the page's language), `LocaleLink` (next/link in the page's language), `guides`, `rimworld` (the test planet over the shared globe `@seed-archive/globe`, the test colony map over the shared viewer `@seed-archive/map`, the game's settings fields), `tools` (the Tools index) |
| `lib`        | `site.ts` (the section's prefix), `i18n` (messages by language; `locales.ts` the languages, the published ones and the path rule), `alternates.ts` (canonical and hreflang), `content.ts` (Markdown in `content/<lang>/`), `menu.ts` (the header's menu), `rimworld` (palettes; the game's world and map settings, their address and the generator's key) |
| `docs`       | how each feature works, one note a feature, listed in `docs/README.md` |

Languages (D20): `/rimworld/<lang>/…` with `en`, `ru`, `es`, `de`; only `PUBLISHED` (`en` today) is built. No
language → 308 to `/en/…`; an unpublished one → 307 to the English page; any other → 404 (`next.config.ts`). A
translation adds `lib/i18n/<lang>.json`, `content/<lang>/`, and the language to `MESSAGES` and `PUBLISHED`.
| `public`     | static files; `wasm/` the RimWorld generator built to WebAssembly (`rimworld.js`, `rimworld_bg.wasm`, generated); `globe/` the globe's pictures and `factions-<dlc>.bin`, the factions data for each set of DLC the globe settles (generated; the page fetches the chosen set's) |

## Run

```bash
npm install      # @seed-archive/ui comes from GitHub Packages: the token in ~/.npmrc
npm run dev      # the site on localhost:5040/rimworld
npm run lint
npm test         # Vitest, test/*.test.ts: every menu page has its labels and text, every guide and quest link its page and heading
npm run build
```
