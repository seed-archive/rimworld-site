import type { Book } from "@seed-archive/ui/crafting";

import ammo from "@/lib/rimworld/icons/ammo.json";
import apparel from "@/lib/rimworld/icons/apparel.json";
import armour from "@/lib/rimworld/icons/armour.json";
import art from "@/lib/rimworld/icons/art.json";
import drugs from "@/lib/rimworld/icons/drugs.json";
import food from "@/lib/rimworld/icons/food.json";
import implants from "@/lib/rimworld/icons/implants.json";
import materials from "@/lib/rimworld/icons/materials.json";
import mechanoids from "@/lib/rimworld/icons/mechanoids.json";
import recipeIcons from "@/lib/rimworld/icons/recipes.json";
import utility from "@/lib/rimworld/icons/utility.json";
import weapons from "@/lib/rimworld/icons/weapons.json";
import recipes from "@/lib/rimworld/recipes.json";
import sourcesFile from "@/lib/rimworld/sources.json";

// The database's crafting pages (the owner, 2026-11-27: one page a group, as
// Valheim's gear pages, each in sections by DLC, as Valheim's by biome). The
// RimWorld generator writes the recipes (`recipes.json`, docs/database.md);
// this file groups them.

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
// they need.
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

// Sources whose name differs from thing to thing of one kind (each leather
// its animal), so two things that differ only there share a row.
const PER_THING_KINDS = ["butcher", "wool", "milk", "egg", "harvest"];

// The uncrafted things in rows: one row for the things of a category whose
// sources are the same but for the per-thing kinds; the rest alone.
function looseRowsOf(
  loose: string[],
  sources: Record<string, string[][]>,
): string[][] {
  const keyOf = (id: string) =>
    JSON.stringify([
      RECIPES.items[id]?.category,
      (sources[id] ?? []).map(([kind, name]) =>
        PER_THING_KINDS.includes(kind) ? [kind] : [kind, name],
      ),
    ]);
  const rows = new Map<string, string[]>();
  for (const id of loose) {
    const key = keyOf(id);
    rows.set(key, [...(rows.get(key) ?? []), id]);
  }
  return [...rows.values()];
}

// Where the things nothing makes come from (the owner, 2026-11-30: where to
// get every unique thing), as the RimWorld generator read it.
const SOURCES: {
  sources: Record<string, string[][]>;
  labels: Record<string, string>;
} = sourcesFile;

// `stations`: every station a recipe names, by its def, in the game's
// Architect menu order (its tabs, then each building's order in its tab), as
// the RimWorld generator read it.
type Stored = {
  rows: RecipeRow[];
  stations: string[];
  items: Record<string, RecipeItem>;
  research: Record<string, string>;
};

export const RECIPES = recipes as unknown as Stored;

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

// A page's stations, in the game's order.
export const stationsOn = (page: RecipePage) =>
  RECIPES.stations.filter((def) => pageOfStation(def) === page);

// A station's name in the address: its English name, lower case, dashes.
export const stationSlug = (def: string) =>
  (RECIPES.items[`thing:${def}`]?.label ?? def)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// The station an address names on a page, by its slug or, for an old
// address, its def; the page's first when it names none or an unknown one.
export function stationOf(page: RecipePage, asked: string | null): string {
  const stations = stationsOn(page);
  return (
    stations.find((def) => stationSlug(def) === asked || def === asked) ??
    stations[0]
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

// The form an address names: its station (`stationOf`), and the item it
// wants when that station makes it; an unknown item is ignored.
export function formOf(
  page: RecipePage,
  rows: RecipeRow[],
  station: string | null,
  want: string | null,
): RecipeForm {
  const def = stationOf(page, station);
  const key = want ? wantOf(want) : null;
  return { station: def, want: makes(rows, def, key) ? key : null };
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
export function addressOf(form: RecipeForm): URLSearchParams {
  const params = new URLSearchParams({ station: stationSlug(form.station) });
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

// Tools → Recipes, opened on a recipe's first station with its product picked
// (the portal's docs/crafting.md: `?station=<station's name>&want=<def>`).
export const recipeHref = (row: RecipeRow) =>
  `/tools/recipes/${pageOfStation(row[4][0])}?${addressOf({
    station: row[4][0],
    want: wantOf(row[0]),
  })}`;

// Where an old address of `/tools/recipes` (`?station=<def>`,
// `?want=thing:<def>`, or both) now opens: the station's page, or the page
// of the first recipe that makes the wanted thing; null when it names
// neither.
export function oldRecipeHref(
  station: string | null,
  want: string | null,
): string | null {
  const def =
    station && RECIPES.stations.includes(station) ? station : undefined;
  const key = want ? wantOf(want) : undefined;
  const made = key
    ? RECIPES.rows.find(
        (r) => wantOf(r[0]) === key && (!def || r[4].includes(def)),
      )
    : undefined;
  if (made && !def) {
    return recipeHref(made);
  }
  if (!def) {
    return null;
  }
  return `/tools/recipes/${pageOfStation(def)}?${addressOf({
    station: def,
    want: made ? key! : null,
  })}`;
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

// The things' icons, one sprite a page that the RimWorld generator draws from
// the game's own textures (`public/icons/<page>.webp`, its tiles by the
// thing's def in `icons/<page>.json`), as No Man's Sky's pages have them.
const ICON_PAGES: Record<
  string,
  { columns: number; tiles: Record<string, number> }
> = {
  ammo,
  apparel,
  armour,
  art,
  drugs,
  food,
  implants,
  materials,
  mechanoids,
  recipes: recipeIcons,
  utility,
  weapons,
};

// Each page's things by their first thing category (`ThingCategoryDef`); a mech
// has none and stands on no generic page.
export const GROUPS: Record<string, string[]> = {
  weapons: [
    "WeaponsRanged",
    "WeaponsMelee",
    "WeaponsMeleeBladelink",
    "WeaponsUnique",
  ],
  ammo: ["Grenades", "MortarShells"],
  armour: ["ApparelArmor", "ArmorHeadgear"],
  apparel: [
    "Headgear",
    "ApparelMisc",
    "ApparelNoble",
    "HeadgearNoble",
    "Apparel",
  ],
  utility: ["ApparelUtility"],
  implants: [
    "BodyPartsBionic",
    "BodyPartsProsthetic",
    "BodyPartsMechtech",
    "BodyPartsGhoul",
    "BodyPartsArchotech",
  ],
  drugs: ["Drugs", "Medicine"],
  food: ["FoodMeals", "Foods"],
  materials: [
    "Manufactured",
    "StoneBlocks",
    "ResourcesRaw",
    "Leathers",
    "Textiles",
    "Artifacts",
  ],
  art: ["BuildingsArt", "BuildingsJoy"],
};
// The generic pages, in the menu's order (weapons, armour and mechanoids have
// their own).
export const GENERIC_GROUPS = [
  "ammo",
  "apparel",
  "utility",
  "implants",
  "drugs",
  "food",
  "materials",
  "art",
];

const isMech = (id: string) => id.startsWith("thing:Mech_");

// Whether a thing belongs to a group's page.
function inGroup(group: string, id: string): boolean {
  const cats = GROUPS[group] ?? [];
  return !isMech(id) && cats.includes(RECIPES.items[id]?.category ?? "");
}

// The recipes of a group.
export function groupRows(group: string): RecipeRow[] {
  return RECIPES.rows.filter((r) => inGroup(group, r[0]));
}

// The things of a group that no recipe makes (the owner, 2026-11-30: a page
// holds what is crafted and what is not), by label.
export function groupLoose(group: string): string[] {
  const made = new Set(RECIPES.rows.map((r) => r[0]));
  return Object.keys(RECIPES.items)
    .filter((id) => id.startsWith("thing:") && !made.has(id))
    .filter((id) => inGroup(group, id))
    .sort((a, b) =>
      RECIPES.items[a].label.localeCompare(RECIPES.items[b].label),
    );
}

// Only what these rows and things name, so a page sends no more than it
// shows; on a page with a sprite, each item's tile in it.
export function bookOf(
  rows: RecipeRow[],
  page?: string,
  loose: string[] = [],
): RecipeData {
  const items: Record<string, RecipeItem> = {};
  const research: Record<string, string> = {};
  for (const id of loose) {
    items[id] = RECIPES.items[id];
  }
  for (const r of rows) {
    const ids = [
      r[0],
      ...r[2].flatMap(([id]) => String(id).split("|")),
      ...r[4].map((b) => `thing:${b}`),
    ];
    for (const id of ids) {
      if (RECIPES.items[id]) {
        items[id] = RECIPES.items[id];
      }
    }
    if (r[5]) {
      research[r[5]] = RECIPES.research[r[5]] ?? r[5];
    }
  }
  const sources: Record<string, string[][]> = {};
  const sourceLabels: Record<string, string> = {};
  for (const id of loose) {
    sources[id] = SOURCES.sources[id] ?? [];
    for (const [kind, name] of sources[id]) {
      const key = `${kind}:${name}`;
      if (SOURCES.labels[key]) {
        sourceLabels[key] = SOURCES.labels[key];
      }
    }
  }
  const book = {
    rows,
    sources,
    sourceLabels,
    looseRows: looseRowsOf(loose, sources),
    items,
    research,
  };
  const sheet = page ? ICON_PAGES[page] : undefined;
  if (!sheet) {
    return book;
  }
  const icons: Record<string, number> = {};
  for (const id of Object.keys(items)) {
    const tile = sheet.tiles[id.slice("thing:".length)];
    if (tile !== undefined) {
      icons[id] = tile;
    }
  }
  return {
    ...book,
    icons,
    sprite: { src: `/icons/${page}.webp`, columns: sheet.columns },
  };
}

// The book of a page that lists these things itself (weapons, armour): their
// recipes, the sources of those it lists without one, and their pictures in
// the page's sheet.
export function bookOfThings(defs: string[], page: string): RecipeData {
  const wanted = new Set(defs.map((d) => `thing:${d}`));
  const rows = RECIPES.rows.filter((r) => wanted.has(r[0]));
  const made = new Set(rows.map((r) => r[0]));
  return bookOf(
    rows,
    page,
    [...wanted].filter((id) => !made.has(id) && RECIPES.items[id]),
  );
}
