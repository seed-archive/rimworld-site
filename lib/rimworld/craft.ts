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

// The database's crafting pages (the owner, 2026-11-27: one page a group, as
// Valheim's gear pages, each in sections by DLC, as Valheim's by biome). The
// RimWorld generator writes the recipes (`recipes.json`, docs/database.md);
// this file groups them, on the server, and hands a page the compact arrays
// that `lib/crafting.ts` turns into the shared recipe book in the browser.

// `[product, count, ingredients, work, benches, research, skill, nutrition, pack]`;
// an ingredient is one id or several joined by `|` (any of them), its count in
// units, or in nutrition when `nutrition` is true.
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
export type RecipeItem = { label: string; pack: string; category: string };

// What a page sends the browser: its own rows for its table, every recipe for
// the trees and for what a thing goes into, and the names and pictures they
// need.
export type RecipeData = {
  // The page's recipes, the rows of its table.
  rows: RecipeRow[];
  // The page's things that no recipe makes.
  loose?: string[];
  // Every recipe of the game.
  every: RecipeRow[];
  items: Record<string, RecipeItem>;
  // Each "one of" group (`cat:`, `stuff:`) and its members.
  groups: Record<string, string[]>;
  research: Record<string, string>;
  // Each item's database page, its home.
  homes: Record<string, string>;
  // The page's sheet and each item's tile in it, and the recipe book's sheet,
  // which holds what the page's things go into, for the item window.
  sheet?: { src: string; columns: number; tiles: Record<string, number> };
  upSheet: { src: string; columns: number; tiles: Record<string, number> };
};

type Stored = {
  rows: RecipeRow[];
  items: Record<string, RecipeItem>;
  groups: Record<string, string[]>;
  research: Record<string, string>;
};

export const RECIPES = recipes as unknown as Stored;

// The things' icons, one sheet a page that the RimWorld generator draws from
// the game's own textures (`public/icons/<page>.webp`, its tiles by the
// thing's def in `icons/<page>.json`): the page's things and everything below
// them; the recipe book's holds every recipe's product and ingredients.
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
// has none and is found by its key.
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
// The generic pages, in the menu's order (weapons and armour have their own).
export const GENERIC_GROUPS = [
  "ammo",
  "apparel",
  "utility",
  "implants",
  "drugs",
  "food",
  "materials",
  "mechanoids",
  "art",
];

const isMech = (id: string) => id.startsWith("thing:Mech_");

// Whether a thing belongs to a group's page.
function inGroup(group: string, id: string): boolean {
  if (group === "mechanoids") {
    return isMech(id);
  }
  const cats = GROUPS[group] ?? [];
  return !isMech(id) && cats.includes(RECIPES.items[id]?.category ?? "");
}

// The page a thing lives on, none for a thing no page lists.
function homeOf(id: string): string | undefined {
  return [...Object.keys(GROUPS), "mechanoids"].find((g) => inGroup(g, id));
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

// A sheet's tiles by item id, for the items named.
function tilesOf(page: string, ids: string[]) {
  const sheet = ICON_PAGES[page];
  const tiles: Record<string, number> = {};
  for (const id of ids) {
    const tile = sheet.tiles[id.slice("thing:".length)];
    if (tile !== undefined) {
      tiles[id] = tile;
    }
  }
  return { src: `/icons/${page}.webp`, columns: sheet.columns, tiles };
}

// A page's book: its rows and things, every recipe, and only the names,
// groups and pictures those recipes and things use.
export function bookOf(
  rows: RecipeRow[],
  page?: string,
  loose: string[] = [],
): RecipeData {
  const named = new Set<string>(loose);
  const research: Record<string, string> = {};
  for (const r of RECIPES.rows) {
    named.add(r[0]);
    for (const [id] of r[2]) {
      for (const one of String(id).split("|")) {
        named.add(one);
        for (const member of RECIPES.groups[one] ?? []) {
          named.add(member);
        }
      }
    }
    for (const b of r[4]) {
      named.add(`thing:${b}`);
    }
    if (r[5]) {
      research[r[5]] = RECIPES.research[r[5]] ?? r[5];
    }
  }
  const items: Record<string, RecipeItem> = {};
  const homes: Record<string, string> = {};
  const groups: Record<string, string[]> = {};
  for (const id of named) {
    if (RECIPES.items[id]) {
      items[id] = RECIPES.items[id];
    }
    const home = homeOf(id);
    if (home) {
      homes[id] = home;
    }
    if (RECIPES.groups[id]) {
      groups[id] = RECIPES.groups[id];
    }
  }
  const ids = [...named];
  return {
    rows,
    loose,
    every: RECIPES.rows,
    items,
    groups,
    research,
    homes,
    ...(page && ICON_PAGES[page] ? { sheet: tilesOf(page, ids) } : {}),
    upSheet: tilesOf("recipes", ids),
  };
}

// The book of a page that lists these things itself (weapons, armour): their
// recipes, and their pictures in the page's sheet.
export function bookOfThings(defs: string[], page: string): RecipeData {
  const wanted = new Set(defs.map((d) => `thing:${d}`));
  const rows = RECIPES.rows.filter((r) => wanted.has(r[0]));
  const made = new Set(rows.map((r) => r[0]));
  const book = bookOf(
    rows,
    page,
    [...wanted].filter((id) => !made.has(id) && RECIPES.items[id]),
  );
  return { ...book, loose: undefined };
}
