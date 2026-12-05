# Tools → Recipes

What is made where, the archive's standard (the portal's `docs/crafting.md` → The recipe tool). The site reads every
recipe the RimWorld generator writes (`lib/rimworld/recipes.json`, through `bookOf` in `lib/rimworld/craft.ts`, with
the recipes' icon sprite); it computes nothing of the game.

## Server and browser

The recipes are read on the server only. `lib/rimworld/craft.ts` imports the data files (`recipes.json`,
`sources.json`, the icon tables), so only pages and other server code import it. A page passes its client components
only what it shows: a `RecipeData` of its rows from `bookOf` or `bookOfThings`, the station list from `stationsOn`,
or the old-address index from `oldRecipeIndex`. The client components import only `lib/rimworld/recipe-book.ts`: the
types, the address and form helpers and the tree's book. That module reads no data file, so its helpers take the
names they need as arguments (`items`, the page's stations). Every station a page's rows name is in that page's
`items`, so `stationSlug` can always write its address. `test/client-boundary.test.ts` fails when a page or layout is a
client component, when a client component imports the recipe data, or when `recipe-book.ts` imports a data file.

## The pages

- `/tools/recipes` (`app/[lang]/tools/recipes/page.tsx`): the Recipes group of Tools, the index of its two pages
  (`IndexPage`; its sentence `pages.tools.group.recipes`, its title `seo.toolsGroup`).
- `/tools/recipes/crafting` and `/tools/recipes/cooking` (`app/[lang]/tools/recipes/[page]/page.tsx`, the values of
  `RecipePage`; any other name is a 404): the screen `components/rimworld/RecipesScreen.tsx`. The cooking page holds
  `COOKING_STATIONS` (the campfire, the fueled and electric stoves, the butcher spot and table, the brewery); the
  crafting page every other station (`pageOfStation`), the drug lab and the crafting spot among them. A page gets
  only the rows made at one of its stations.
- The menu (`lib/menu.ts`, Tools) lists both pages in the group `recipes` after the tools of their own;
  `components/archive/useMenu.ts` keeps a group where its first page stands.

## The form

A React Hook Form form of two values, `RecipeForm`: `station` (a def) and `want` (an item's key, or none).

- **Station**: the page's stations (`stationsOn`) in the game's Architect menu order, which the generator writes as
  `stations` (its tabs, then each building's order in its tab). The crafting spot is a station like the others;
  there is no "by hand" and no "any". The page's first station when the address names none or an unknown one.
- **What you want to make**: the items the chosen station makes, each once, by name. Picking one filters the table to
  its recipes (one item may have several). Another station keeps the item only when it makes it too
  (`withStation`).
- **Clear** (`cleared`): empties the item and keeps the station; disabled while no item is picked.

## The address

`?station=<slug>&want=<def>` (`addressOf`): the station by its English name, lower case, dashes (`stationSlug`:
"machining table" → `machining-table`), the item by its def without its kind (`wantOf`). Every change of the form
rewrites it; a link to another station or item of the page (an item's card) moves the form there (`formOf`). An
unknown item is ignored.

Old addresses still open:

- `?station=<def>` on either page reads the station by its def (`stationOf`);
- `/tools/recipes?station=<def>&want=thing:<def>` (either part alone too) moves, in the browser, to the station's page
  with the station and item it named, or, with only `want`, to that item's first recipe (`oldRecipeHref`,
  `components/rimworld/OldRecipeAddress.tsx`); with neither the group's index stays. The group's page passes it
  `oldRecipeIndex()`: every station, each product with its stations, and the stations' names.

The Database links each thing it lists to `recipeHref` of the first recipe that makes it: its first station's page,
that station and the item.

## The table

**Item | Ingredients** (`pages.tools.recipes.head.*`), every cell aligned to the top (`StyledGroupTable`), the rows
sorted by the item's name.

- **Item**: its icon and name (the name opens its card), its batch count when a recipe makes more than one, and under
  it, in small text, a note a line:
  - a butchering bill (the product `recipe:<def>`): what it yields comes by the body
    (`pages.tools.recipes.yields.<def>`), with no fixed by-product;
  - the recipe's other stations ("also at …");
  - its research;
  - its work skill, with its minimum level when it has one (`skillName.<skill>`);
  - its work as the game shows it on a bill, the work amount over `WORK_SHOWN_PER` rounded up;
  - "Makes a quality item", linking the crafting guide, for a thing made with a quality (`quality` in the data);
  - a DLC tag for a recipe outside the base game (`pages.database.craft.pack.<pack>`).
- **Ingredients**: one a line after its icon, each with its amount on the badge. An ingredient that can be any of
  several things, the things that stand for one another (any meat, any vegetables) or the materials the player
  chooses ("Any metallic", "Any woody", `anyStuff`, one choice a stuff category), is the shared "one of" block
  (`OneOf` of `@seed-archive/ui/one-of`, captioned `archive.crafting.oneOf`), each choice with its tile and amount;
  a cooking one is captioned "In nutrition" (`inNutrition`) above it. A single cooking ingredient reads "Nutrition
  from …" (`nutrition`).
- **Amounts** stand on the tile's badge (the portal's rule): `Thing` (`components/database/Craft.tsx`) passes every
  amount, a count, a stuff count, a batch or a nutrition, to `SlotTile`'s `amount`. A page without icons has no
  tile, and there the amount stands before the name.
- Every thing's name opens its card (`ItemCard`): the shared recipe tree of `@seed-archive/ui/crafting`, and a button
  to its recipe (`recipeHref`) when one makes it. The tree's book (`craftingBook`): each recipe's product and count,
  its ingredients (nutrition a unit), its stations, its research and its minimum skill level as needs, its work.

## Tests

`test/recipes.test.ts`: the two pages in the menu; the cooking and crafting split; the stations' order; slugs unique
a page; the address in its new and old forms (an unknown station and an unknown item); the form's station change and
Clear; every Database link opening a page whose table holds the thing; every product's tree; every butchering bill
and work skill has its message. `test/messages.test.ts`: the site's messages hold every key the shared packages
read.
