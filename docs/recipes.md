# Tools → Recipes

`/tools/recipes`: `app/[lang]/tools/recipes/page.tsx`, the screen `components/rimworld/RecipesScreen.tsx`. What is
made where, the archive's standard (the portal's `docs/crafting.md`). It reads every recipe the RimWorld generator
writes (`lib/rimworld/recipes.json`, through `bookOf` in `lib/rimworld/craft.ts`, with the recipes' icon sprite);
the site computes nothing of the game.

## What it shows

- A station picker at the top (`pages.tools.recipes.station`): every station some recipe names (`stationsOf`),
  sorted by the game's name; a form value in React Hook Form. The first station by name when the address names
  none or an unknown one.
- Under it, the station's recipes sorted by their product's name, in two columns, **Result | Ingredients**
  (`pages.tools.recipes.head.*`):
  - the result after its icon, with its count when a recipe makes more than one, and under it, as small notes, the
    recipe's other stations (`alsoAt`), its research, its skill and its work;
  - the ingredients, one a line after the icon, each with its count, or its nutrition for a cooking recipe that
    counts nutrition; ingredients that stand for one another (any of them) joined by "or".
- Every thing's name opens its card (`ItemCard`): the shared recipe tree of `@seed-archive/ui/crafting`
  (`RecipeTree`, with its Short / Full switch and the raw total), and, when a recipe makes the thing, a button to
  its recipe (`recipeHref`). A click on an item inside the tree opens that item's card (`CraftingProvider`'s
  `onOpen`).
- The tree's book (`craftingBook` in `lib/rimworld/craft.ts`): each recipe's product and count, its ingredients
  (any of them; nutrition for a cooking recipe), its stations, its research (`research:<key>`) and skill as needs,
  and its work; each thing's name and its tile in the recipes' sprite (`RECIPE_SHEET`). The tree follows the first
  recipe that makes a thing, and stops at a thing no recipe makes.

## The address

`?station=<def>&want=<thing:def>`: the station picked, and the row of the wanted product highlighted and scrolled
to (its row id is the def). A change of station rewrites the address with the station alone. The Database links each
thing it lists to `recipeHref` of the first recipe that makes it, at that recipe's first station.

## Tests

`test/recipes.test.ts`: every Database link opens a station whose table holds the thing; every product's tree
stands on its first recipe's ingredients; every station is offered once. `test/messages.test.ts`: the site's
messages hold every key the shared packages read.
