# Tools → Recipes

What is made where, the archive's standard (the portal's `docs/crafting.md` → The recipe tool, The data). The site
reads every recipe the RimWorld generator writes (`lib/rimworld/recipes.json`, through `bookOf` in
`lib/rimworld/craft.ts`, with the recipes' icon sprite); it computes nothing of the game.

## Server and browser

The recipes are read on the server only. `lib/rimworld/craft.ts` imports the data files (`recipes.json`,
`sources.json`, the icon tables), so only pages and other server code import it.

- **The book** (`lib/rimworld/recipe-server.ts`, `import "server-only"`): `recipeBook(lang)` builds the full `Book`
  of `@seed-archive/ui/crafting` once a language (`BOOKS`). It holds every recipe and every item it names: things,
  stuff categories, butchering bills, research, stations. The recipes are sorted by the made thing's name, the page's
  order. Its one sheet is `RECIPE_SHEET`. What only the page shows is in `facts`, by `RecipeFact`:
  - on a recipe: its DLC (`pack`), and its work skill without a minimum level (`workSkill`);
  - on an item: its DLC, its first category, and `quality` for a thing made with a quality.
- **The slices**: `stationBook(page, slug, lang)` is one station's slice (`stationSlice`), null for a slug the page
  does not have; `itemCard(id, lang)` is an item's card (`cardSlice`: its tree, its first `CARD_ROWS` makers and
  users, `more`). `stationEntries(page)` names a page's stations for the picker: def, name, slug.
- **Two static endpoints** (`dynamic = "force-static"`, `generateStaticParams` over every value, an unknown value a
  404):
  - `GET /rimworld/api/recipes/<page>/<station slug>/<lang>` (`app/api/recipes/[page]/[station]/[lang]/route.ts`): a
    station's slice;
  - `GET /rimworld/api/recipes/item/<kind.def>/<lang>` (`app/api/recipes/item/[id]/[lang]/route.ts`): an item's
    card. The id's colon is a dot in the path (`itemPath`, `itemOfPath`), since a path segment keeps no colon.
- **The page** (`app/[lang]/tools/recipes/[page]/page.tsx`) renders the first station's slice on the server and
  passes it with the stations to `RecipesScreen`.
- **The browser** asks the endpoints through TanStack Query (`lib/rimworld/recipe-queries.ts`: `stationQuery`
  `["recipes", page, slug, lang]`, `itemQuery` `["recipes", "item", id, lang]`, `staleTime: Infinity`). The first
  station's query starts from the server's slice (`initialData`).

The client components import only `lib/rimworld/recipe-book.ts` (the types, the addresses: `stationOf`, `wantOf`,
`slugOf`, `recipeHref`) and the query module; neither reads a data file. `test/client-boundary.test.ts` fails when a
page or layout is a client component, when a client component imports the recipe data or the book's module, or when
`recipe-book.ts` imports a data file.

## The pages

- `/tools/recipes` (`app/[lang]/tools/recipes/page.tsx`): the Recipes group of Tools, the index of its two pages
  (`IndexPage`; its sentence `pages.tools.group.recipes`, its title `seo.toolsGroup`).
- `/tools/recipes/crafting` and `/tools/recipes/cooking` (`app/[lang]/tools/recipes/[page]/page.tsx`, the values of
  `RecipePage`; any other name is a 404): the screen `components/rimworld/RecipesScreen.tsx`. The cooking page holds
  `COOKING_STATIONS` (the campfire, the fueled and electric stoves, the butcher spot and table, the brewery); the
  crafting page every other station (`pageOfStation`), the drug lab and the crafting spot among them. A page holds
  one station's slice at a time.
- The menu (`lib/menu.ts`, Tools) lists both pages in the group `recipes` after the tools of their own;
  `components/archive/useMenu.ts` keeps a group where its first page stands.

## The form

A React Hook Form form of two values, `RecipeForm`: `station` (a slug) and `want` (an item's key, or none).

- **Station**: the page's stations (`stationEntries`) in the game's Architect menu order, which the generator writes
  as `stations` (its tabs, then each building's order in its tab). The crafting spot is a station like the others;
  there is no "by hand" and no "any". The page's first station when the address names none or an unknown one
  (`stationOf`). Picking a station loads its slice.
- **What you want to make**: the items the loaded station makes, each once, by name. Picking one filters the table to
  its recipes (one item may have several). An item the station does not make is ignored, so another station keeps
  the item only when it makes it too.
- **Clear**: empties the item and keeps the station; disabled while no item is picked.

## The address

`?station=<slug>&want=<def>`: the station by its English name, lower case, dashes (`slugOf`: "machining table" →
`machining-table`), the item by its def without its kind (`wantOf`). Every change of the form rewrites it; a link to
another station or item of the page (an item's card) moves the form there. An unknown item is ignored.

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
  - "Makes a quality item", linking the crafting guide, for a thing made with a quality (the item's `quality` fact);
  - a DLC tag for a recipe outside the base game (the recipe's `pack` fact, `pages.database.craft.pack.<pack>`).
- **Ingredients**: one a line after its icon, each with its amount on the badge. An ingredient that can be any of
  several things, the things that stand for one another (any meat, any vegetables) or the materials the player
  chooses ("Any metallic", "Any woody", `anyStuff`, one choice a stuff category), is the shared "one of" block
  (`OneOf` of `@seed-archive/ui/one-of`, captioned `archive.crafting.oneOf`), each choice with its tile and amount;
  a cooking one is captioned "In nutrition" (`inNutrition`) above it. A single cooking ingredient reads "Nutrition
  from …" (`nutrition`).
- **Amounts** stand on the tile's badge (the portal's rule): the screen's `Thing` passes every amount, a count, a
  stuff count, a batch or a nutrition, to `SlotTile`'s `amount`. A thing without an icon has no tile, and there the
  amount stands before the name.
- Every thing's name opens its card: the shared `ItemCard` of `@seed-archive/ui/crafting` (the portal's
  docs/crafting.md → The item card), under the page's `CraftingProvider` (the tiles' `basePath` and sheets), over the
  item's own slice from the item endpoint (`archive.crafting.loading` while it loads, `.failed` when it cannot). The
  card draws the item's makers and users ("N more"), its tree and each recipe's stations, level, work and research.
  A click on any item in it opens that item's card. The site adds:
  - the item's DLC and quality note (`facts`);
  - a recipe's butchering yield and its work skill when it has no minimum level (`recipeNote`);
  - a button to the first maker's station (`actions.makers`).

## Tests

`test/recipes.test.ts`:
- the two pages in the menu; the cooking and crafting split; the stations' order; slugs unique a page;
- the address in its new and old forms (an unknown station and an unknown item);
- the station endpoint: a sample station's recipes exactly from the data, only the items they name; a station of
  the other page refused; a static file for every station of both pages in every language;
- the item endpoint: a card holding its item's tree; an unknown item refused; a static file for every item; the
  item's path both ways;
- the first view: each page renders its first station's slice only;
- every Database link opening a page whose station's slice holds the thing; every product's tree; every butchering
  bill and work skill has its message.

`test/messages.test.ts`: the site's messages hold every key the shared packages read.
