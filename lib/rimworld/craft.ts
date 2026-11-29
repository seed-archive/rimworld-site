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
// this file groups them.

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
export type RecipeData = {
  rows: RecipeRow[];
  // The page's things that no recipe makes.
  loose?: string[];
  items: Record<string, RecipeItem>;
  research: Record<string, string>;
  // Each item's tile in the icon sprite, for the items that have one.
  icons?: Record<string, number>;
  sprite?: { src: string; columns: number };
};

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

export const RECIPES = recipes as unknown as RecipeData;

// Each page's things by their first thing category (`ThingCategoryDef`); a mech
// has none and is found by its key.
export const GROUPS: Record<string, string[]> = {
  weapons: ["WeaponsRanged", "WeaponsMelee"],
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
  const sheet = page ? ICON_PAGES[page] : undefined;
  if (!sheet) {
    return { rows, loose, items, research };
  }
  const icons: Record<string, number> = {};
  for (const id of Object.keys(items)) {
    const tile = sheet.tiles[id.slice("thing:".length)];
    if (tile !== undefined) {
      icons[id] = tile;
    }
  }
  return {
    rows,
    loose,
    items,
    research,
    icons,
    sprite: { src: `/icons/${page}.webp`, columns: sheet.columns },
  };
}

// The recipes of these things, by def, as one book; with a page's sprite, the
// things themselves have their icons too.
export function bookOfThings(defs: string[], page?: string): RecipeData {
  const wanted = new Set(defs.map((d) => `thing:${d}`));
  const rows = RECIPES.rows.filter((r) => wanted.has(r[0]));
  const made = new Set(rows.map((r) => r[0]));
  const book = bookOf(
    rows,
    page,
    [...wanted].filter((id) => !made.has(id) && RECIPES.items[id]),
  );
  // The page lists these things itself; the book only names them.
  return { ...book, loose: undefined };
}
