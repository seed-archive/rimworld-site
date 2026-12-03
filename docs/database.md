# The database

`/database`: the index `app/[lang]/database/page.tsx`, the groups and pages under `app/[lang]/database/…`, the
components in `components/database/`. Every page reads JSON the RimWorld generator writes into `lib/rimworld/`
(`weapons.json`, `unique-weapons.json`, `armour.json`, `recipes.json`, `sources.json`, `quality.json`,
`genes.json`, `traits.json`, `animals.json`, `plants.json`, `research.json`) and the item icons under
`public/`; the site computes nothing of the game, it renders.

## The pages

Four groups (the menu, `lib/menu.ts`): gear, body, colony and people. A group is a page of its own (its index) and
its pages stand under it, `/database/<group>/<page>`.

- Pages with a component of their own: weapons, unique weapons, armour (gear); recipes, research, plants
  (colony); genes, traits, animals (people).
- The crafting groups without one (ammo, apparel, utility, implants, drugs, food, materials, art, mechanoids) share
  one route, `app/[lang]/database/[group]/[slug]/page.tsx` (`GroupPage`): the group's recipes by DLC.

## What a page holds

- A frame (`DatabasePage.tsx`): the bar, the trail Home › Database › its group › the page, the title and lead
  (`pages.database.<page>.title`, `.lead`), the footer.
- Recipes are the site's own cells (`Craft.tsx`; the owner chose them over the shared crafting components of
  `@seed-archive/ui`): what a recipe takes, its bench, research and skill, and work (`RECIPE_HEADS`), each thing after
  its icon in the page's sprite (`bookOf` in `lib/rimworld/craft.ts` sends only the names and tiles the page shows).
  A generic group names the benches above their recipes and leaves the bench column out. A thing nothing makes
  says where it comes from instead (`sources.json`: traders, factions, places, in a fixed order of kinds); things
  of one category from the same places share a row.
- The recipe book (`RecipeBook.tsx`, `/database/colony/recipes`): find a recipe by what it makes, what it takes or
  its bench (`?product=<id>` starts on a thing), `TABLE_ROWS` shown at most; a click on a thing opens its card, what
  it is made from and what it goes into.
- Sections by DLC in the order the packs came out; what quality does, from the game's quality tables.
- Armour: armour at normal quality against sharp, blunt and heat, from the worst to the best material, body armour
  and headgear, each piece with its recipe.

## Tests

`test/guides.test.ts` → "the menu": every menu page has its labels and text. `test/growing.test.ts` checks the
plants' growing ranges.
