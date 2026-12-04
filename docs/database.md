# The database

`/database`: the index `app/[lang]/database/page.tsx`, the groups and pages under `app/[lang]/database/…`, the
components in `components/database/`. Every page reads JSON the RimWorld generator writes into `lib/rimworld/`
(`weapons.json`, `unique-weapons.json`, `armour.json`, `recipes.json`, `sources.json`, `quality.json`,
`genes.json`, `traits.json`, `animals.json`, `plants.json`, `research.json`) and the item icons under
`public/`; the site computes nothing of the game, it renders.

## The pages

Four groups (the menu, `lib/menu.ts`): gear, body, colony and people. A group is a page of its own (its index) and
its pages stand under it, `/database/<group>/<page>`.

- Pages with a component of their own: weapons, unique weapons, armour (gear); research, plants (colony); genes,
  traits, animals (people).
- The research page's Techprints column: for a project that needs techprints (Royalty), their count, each one's
  market value (`techprintPrice`) and the faction categories that hold them (`techprintHolders`, named by
  `pages.database.research.holders.<tag>`; a new tag in the data needs its message).
- The crafting groups without one (ammo, apparel, utility, implants, drugs, food, materials, art, mechanoids) share
  one route, `app/[lang]/database/[group]/[slug]/page.tsx` (`GroupPage`): the group's things by DLC.

## What a page holds

The portal's `docs/crafting.md`: the Database lists each thing once with its stats and no recipe; the recipes are in
Tools → Recipes ([recipes.md](recipes.md)).

- A frame (`DatabasePage.tsx`): the bar, the trail Home › Database › its group › the page, the title and lead
  (`pages.database.<page>.title`, `.lead`), the footer.
- Each thing after its icon in the page's sprite (`bookOf` in `lib/rimworld/craft.ts` sends only the names and
  tiles the page shows), and one column, how to get it (`ObtainCell` in `Craft.tsx`): a link to its recipe at the
  recipe's first station (`recipeHref`, `/tools/recipes?station=…&want=…`) when a recipe makes it; else where it
  comes from (`sources.json`: traders, factions, places, in a fixed order of kinds), things of one category from the
  same places sharing a row.
- Sections by DLC in the order the packs came out; what quality does, from the game's quality tables.
- Armour: armour at normal quality against sharp, blunt and heat, from the worst to the best material, body armour
  and headgear, each piece with how to get it.
- `/database/colony/recipes`, where the recipes stood, redirects to `/tools/recipes` (`next.config.ts`).

## Tests

`test/guides.test.ts` → "the menu": every menu page has its labels and text. `test/growing.test.ts` checks the
plants' growing ranges.
