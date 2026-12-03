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
- A thing a recipe makes is a link to its own recipe (`recipeHref`), so the reader walks down the chain.

## The address

`?station=<def>&want=<thing:def>`: the station picked, and the row of the wanted product highlighted and scrolled
to (its row id is the def). A change of station rewrites the address with the station alone. The Database links each
thing it lists to `recipeHref` of the first recipe that makes it, at that recipe's first station.

## Not yet

The item card with the shared recipe tree (`@seed-archive/ui/crafting`) comes when the UI session releases the new
tree (packages#75).
