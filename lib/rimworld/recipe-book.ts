// What the browser may import of the recipes: the types of a page's data and
// the recipe tool's addresses. It reads no data file; the Database reads the
// recipes on the server (`craft.ts`), and Tools → Recipes gets its slices of
// the book from `recipe-server.ts` and its endpoints.

// `[product, count, ingredients, work, benches, research, skill, nutrition, pack]`;
// an ingredient is one id or several joined by `|` (any of them), its count in
// units, or in nutrition when `nutrition` is true. The product is a thing
// (`thing:<def>`), or a butchering bill itself (`recipe:<def>`), whose yield
// comes by the body. The skill is `[work skill, minimum level]`, the level 0
// when the recipe asks for none.
export type RecipeRow = [
  string,
  number,
  (string | number)[][],
  number,
  string[],
  string | null,
  (string | number)[] | null,
  boolean,
  string,
];
// `quality`: the thing is made with a quality, rolled from the maker's skill.
export type RecipeItem = {
  label: string;
  pack: string;
  category: string;
  quality?: boolean;
};

// What a page sends the browser: its rows and only the names and pictures
// they need. `items` holds every station its rows name, so the address of a
// station can be written from it (`stationSlug`).
export type RecipeData = {
  rows: RecipeRow[];
  items: Record<string, RecipeItem>;
  research: Record<string, string>;
  // Each item's tile in the icon sprite, for the items that have one.
  icons?: Record<string, number>;
  sprite?: { src: string; columns: number };
  // Where each of the page's uncrafted things comes from (`sources.json`,
  // the RimWorld generator: `[kind, name]`), and the game's names of the
  // traders, factions and things those sources name, by `kind:name`.
  sources: Record<string, string[][]>;
  sourceLabels: Record<string, string>;
  // The page's uncrafted things in rows: things of one category that come
  // from the same places share a row (the owner, 2026-11-30: leathers and
  // such textiles as synthread in one row).
  looseRows: string[][];
};

// What an old address of `/tools/recipes` needs to find its new page: every
// station in the game's order, each product with the stations that make it,
// and the stations' names.
export type OldRecipeIndex = {
  stations: string[];
  products: [string, string[]][];
  items: Record<string, RecipeItem>;
};

// Tools → Recipes (the portal's docs/crafting.md → The recipe tool): two
// pages, cooking for the stations that make food, crafting for every other;
// each value is the page's address under `/tools/recipes`, in menu order.
export enum RecipePage {
  CRAFTING = "crafting",
  COOKING = "cooking",
}

// The stations of the cooking page (our own choice, the archive's standard
// for RimWorld): the campfire, the stoves, the butcher spot and table, the
// brewery. The drug lab stays on crafting.
const COOKING_STATIONS = [
  "Campfire",
  "FueledStove",
  "ElectricStove",
  "ButcherSpot",
  "TableButcher",
  "Brewery",
];

// The page a station stands on.
export const pageOfStation = (def: string): RecipePage =>
  COOKING_STATIONS.includes(def) ? RecipePage.COOKING : RecipePage.CRAFTING;

export const isRecipePage = (page: string): page is RecipePage =>
  Object.values<string>(RecipePage).includes(page);

// A name in an address: lower case, dashes.
export const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// A station's name in the address: its English name as a slug.
export const stationSlug = (def: string, items: Record<string, RecipeItem>) =>
  slugOf(items[`thing:${def}`]?.label ?? def);

// A page's station as its picker and its addresses name it: the def, the
// game's name and the address's slug (`stationEntries` on the server).
export type StationEntry = { def: string; name: string; slug: string };

// The station an address names among a page's stations, by its slug or, for
// an old address, its def; the page's first when it names none or an unknown
// one.
export const stationOf = (
  stations: StationEntry[],
  asked: string | null,
): StationEntry =>
  stations.find((s) => s.slug === asked || s.def === asked) ?? stations[0];

// A product's key in the address (`want`): its def, without its kind; an old
// address's `thing:<def>` reads the same.
export const wantOf = (product: string) => product.replace(/^[a-z]+:/, "");

// A recipe's address: the station (its def) and the item wanted (its key), or
// none.
export type RecipeForm = { station: string; want: string | null };

// The address of a form: the station by its name, the item by its key.
export function addressOf(
  form: RecipeForm,
  items: Record<string, RecipeItem>,
): URLSearchParams {
  const params = new URLSearchParams({
    station: stationSlug(form.station, items),
  });
  if (form.want) {
    params.set("want", form.want);
  }
  return params;
}

const hrefOf = (form: RecipeForm, items: Record<string, RecipeItem>) =>
  `/tools/recipes/${pageOfStation(form.station)}?${addressOf(form, items)}`;

// Tools → Recipes, opened on a recipe's first station with its product picked
// (the portal's docs/crafting.md: `?station=<station's name>&want=<def>`).
export const recipeHref = (row: RecipeRow, items: Record<string, RecipeItem>) =>
  hrefOf({ station: row[4][0], want: wantOf(row[0]) }, items);

// Where an old address of `/tools/recipes` (`?station=<def>`,
// `?want=thing:<def>`, or both) now opens: the station's page, or the page
// of the first recipe that makes the wanted thing; null when it names
// neither.
export function oldRecipeHref(
  index: OldRecipeIndex,
  station: string | null,
  want: string | null,
): string | null {
  const def = station && index.stations.includes(station) ? station : undefined;
  const key = want ? wantOf(want) : undefined;
  const made = key
    ? index.products.find(
        ([product, at]) =>
          wantOf(product) === key && (!def || at.includes(def)),
      )
    : undefined;
  if (made && !def) {
    return hrefOf({ station: made[1][0], want: key! }, index.items);
  }
  if (!def) {
    return null;
  }
  return hrefOf({ station: def, want: made ? key! : null }, index.items);
}

// The recipe book's one sprite sheet: the things' icons the RimWorld
// generator draws for Tools → Recipes.
export const RECIPE_SHEET = "recipes";

// The recipe of a page's book that makes this thing (by its def), if any.
export const recipeOf = (book: RecipeData, def: string) =>
  book.rows.find((r) => r[0] === `thing:${def}`) ?? null;
