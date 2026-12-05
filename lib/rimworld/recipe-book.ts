import type { Book } from "@seed-archive/ui/crafting";

// What the browser may import of the recipes: the types of a page's data, the
// recipe tool's address and form, and the shared tree's book. It reads no data
// file; a page reads the recipes on the server (`craft.ts`) and passes its
// client components only the rows and names it shows.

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

// A station's name in the address: its English name, lower case, dashes.
export const stationSlug = (def: string, items: Record<string, RecipeItem>) =>
  (items[`thing:${def}`]?.label ?? def)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// The station an address names among a page's stations, by its slug or, for
// an old address, its def; the page's first when it names none or an unknown
// one.
export function stationOf(
  stations: string[],
  items: Record<string, RecipeItem>,
  asked: string | null,
): string {
  return (
    stations.find(
      (def) => stationSlug(def, items) === asked || def === asked,
    ) ?? stations[0]
  );
}

// A product's key in the address (`want`): its def, without its kind; an old
// address's `thing:<def>` reads the same.
export const wantOf = (product: string) => product.replace(/^[a-z]+:/, "");

// A recipe page's form: the station picked (its def) and the item wanted
// (its key), or none.
export type RecipeForm = { station: string; want: string | null };

const makes = (rows: RecipeRow[], station: string, want: string | null) =>
  rows.some((r) => r[4].includes(station) && wantOf(r[0]) === want);

// The form an address names on a page of these stations: its station
// (`stationOf`), and the item it wants when that station makes it; an
// unknown item is ignored.
export function formOf(
  data: RecipeData,
  stations: string[],
  station: string | null,
  want: string | null,
): RecipeForm {
  const def = stationOf(stations, data.items, station);
  const key = want ? wantOf(want) : null;
  return { station: def, want: makes(data.rows, def, key) ? key : null };
}

// The form after another station is picked: the item stays only when that
// station makes it too.
export const withStation = (
  rows: RecipeRow[],
  form: RecipeForm,
  station: string,
): RecipeForm => ({
  station,
  want: makes(rows, station, form.want) ? form.want : null,
});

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

// Clear: the item goes, the station stays.
export const cleared = (form: RecipeForm): RecipeForm => ({
  station: form.station,
  want: null,
});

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

// The shared recipe tree's book (`@seed-archive/ui/crafting`) from a page's
// data: each recipe's products, ingredients (any of them; nutrition for a
// cooking recipe), stations, research and skill as its needs, and work; each
// thing's name and its tile in the page's sprite, `RECIPE_SHEET`.
export const RECIPE_SHEET = "recipes";
export function craftingBook(data: RecipeData): Book {
  const items: Book["items"] = {};
  for (const [id, item] of Object.entries(data.items)) {
    const tile = data.icons?.[id];
    items[id] = {
      name: item.label,
      ...(tile === undefined ? {} : { icon: { sheet: RECIPE_SHEET, tile } }),
    };
  }
  for (const [key, name] of Object.entries(data.research)) {
    items[`research:${key}`] = { name };
  }
  const recipes = data.rows.map((r) => ({
    out: [{ item: r[0], n: r[1] }],
    in: r[2].map(([id, count]) => ({
      any: String(id)
        .split("|")
        .map((item) => ({
          item,
          n: Number(count),
          ...(r[7] ? { unit: "nutrition" as const } : {}),
        })),
    })),
    at: r[4].map((b) => `thing:${b}`),
    ...(r[5] ? { unlock: [`research:${r[5]}`] } : {}),
    // Only a minimum level is a condition; the work skill alone is a note.
    ...(r[6] && Number(r[6][1]) > 0
      ? { skill: { item: String(r[6][0]), level: Number(r[6][1]) } }
      : {}),
    work: r[3],
  }));
  return { recipes, items };
}

// The recipe of a page's book that makes this thing (by its def), if any.
export const recipeOf = (book: RecipeData, def: string) =>
  book.rows.find((r) => r[0] === `thing:${def}`) ?? null;
