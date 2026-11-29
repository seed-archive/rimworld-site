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
  items: Record<string, RecipeItem>;
  research: Record<string, string>;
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

// The recipes of a group.
export function groupRows(group: string): RecipeRow[] {
  if (group === "mechanoids") {
    return RECIPES.rows.filter((r) => isMech(r[0]));
  }
  const cats = GROUPS[group] ?? [];
  return RECIPES.rows.filter(
    (r) => !isMech(r[0]) && cats.includes(RECIPES.items[r[0]]?.category ?? ""),
  );
}

// Only what these rows name, so a page sends no more than it shows.
export function bookOf(rows: RecipeRow[]): RecipeData {
  const items: Record<string, RecipeItem> = {};
  const research: Record<string, string> = {};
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
  return { rows, items, research };
}

// The recipes of these things, by def, as one book.
export function bookOfThings(defs: string[]): RecipeData {
  const wanted = new Set(defs.map((d) => `thing:${d}`));
  return bookOf(RECIPES.rows.filter((r) => wanted.has(r[0])));
}
