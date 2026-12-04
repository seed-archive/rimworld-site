# The database

`/database`: the index `app/[lang]/database/page.tsx`, the groups and pages under `app/[lang]/database/…`, the
components in `components/database/`. Every page reads JSON the RimWorld generator writes into `lib/rimworld/`
(`weapons.json`, `unique-weapons.json`, `armour.json`, `recipes.json`, `sources.json`, `quality.json`,
`genes.json`, `traits.json`, `animals.json`, `plants.json`, `research.json`, `diseases.json`, `buildings.json`,
`creatures.json`) and the item icons under `public/`; the site computes nothing of the game, it renders.

## The pages

Four groups (the menu, `lib/menu.ts`): gear, body, colony and people. A group is a page of its own (its index) and
its pages stand under it, `/database/<group>/<page>`.

- Pages with a component of their own: weapons, unique weapons, armour (gear); diseases (body); research, plants,
  buildings (colony); genes, traits, animals, mechanoids, entities (people).
- Diseases and wounds (`DiseasesPage.tsx`, `diseases.json`): the diseases in four groups by `kind`
  (`DiseaseKind`: raced by immunity, chronic, other diseases, other deadly conditions), each with its severity a day
  (and the random factor a case draws, and the days until it goes on its own), immunity a day and the recovery once
  immune, the race (days to full immunity against days to death untended), what one tend at full quality does and
  how long it holds, and the severity that kills; an animals' disease reads "(animals)". Then every kind of wound:
  bleeding a day and pain for each point of damage, its infection chance, whether it may scar.
- Buildings and defences (`BuildingsPage.tsx`, `buildings.json`): a group a `kind` (`BuildingKind`: walls, doors,
  beds, cover, traps, turrets, generators, heaters and coolers), each with its cost (the material count and the
  categories it takes, then the fixed items), hit points, beauty and work to build from the material that gives the
  least to the most, the power it uses or makes at most, and its research.
- Mechanoids (`MechanoidsPage.tsx`) and entities and insects (`EntitiesPage.tsx`) share `creatures.json` and one
  table (`Creatures.tsx`, `CreatureTable`): health scale, body size, armour sharp / blunt / heat, move speed, melee
  attacks (damage kinds by `pages.database.creatures.damage.<kind>`), the guns its kind carries, and its drops
  (butchered, or shredded or smashed for a mechanoid, and where it dies; a drop only a hostile one leaves says so).
  The mechanoids page takes every `kind` mechanoid, by DLC, with a last column, how to get it (`ObtainCell`: the
  gestation recipe of a mech a mechanitor makes, else its sources); the entities page takes the rest, entities then
  insects, the insects with their pictures from the animals' sheet.
- Filters (`Filters.tsx`): the pages that list rows of their own (diseases, buildings, mechanoids, entities) filter by
  name and DLC (`useNameFilter`, React Hook Form, `pages.database.filter.*`) and print a row's DLC under its name
  (`PackNote`).
- The research page's Techprints column: for a project that needs techprints (Royalty), their count, each one's
  market value (`techprintPrice`) and the faction categories that hold them (`techprintHolders`, named by
  `pages.database.research.holders.<tag>`; a new tag in the data needs its message).
- The crafting groups without one (ammo, apparel, utility, implants, drugs, food, materials, art) share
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
plants' growing ranges. `test/database.test.ts`: every row of `diseases.json`, `buildings.json` and
`creatures.json` is of a kind its page draws, every message a row needs exists (groups, damage kinds, DLCs), every
range runs from least to most, and every mech a recipe makes stands on the mechanoids page with its recipe.
