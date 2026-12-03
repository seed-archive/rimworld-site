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
- Recipes are drawn by the archive's shared crafting components (`@seed-archive/ui/crafting`): a page builds its
  recipe book in the browser from what the page sent (`Craft.tsx`, `lib/crafting.ts`), and a click on any thing
  opens its window (what it is made from and used in, its DLC). A thing nothing makes says where it comes from
  instead (`sources.json`: traders, factions, places, in a fixed order of kinds); a raw material says nothing.
- Sections by DLC in the order the packs came out; what quality does, from the game's quality tables.
- Armour: armour at normal quality against sharp, blunt and heat, from the worst to the best material, body armour
  and headgear, each piece with its recipe.
- `databaseHref(slug)` turns a page's last segment into its address for the links the recipe book makes.

## Tests

`test/guides.test.ts` → "the menu": every menu page has its labels and text. `test/growing.test.ts` checks the
plants' growing ranges.
