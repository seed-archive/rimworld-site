import type {
  Book,
  Choose,
  Ingredient,
  Item,
  Recipe,
  Sheet,
} from "@seed-archive/ui/crafting";

import type { RecipeData, RecipeRow } from "@/lib/rimworld/craft";

// RimWorld's recipes in the archive's shared recipe shape
// (`@seed-archive/ui/crafting`, the portal's docs/crafting.md), built in the
// browser from the compact arrays a page sends (`lib/rimworld/craft.ts`).

// The game shows work divided by sixty, rounded up (`GenText.ToStringWorkAmount`):
// the number on its bills and info cards.
const WORK_TICKS = 60;

// How deep a full tree goes: our own choice, deeper than any chain of the
// game's recipes (power armour, three steps down to steel).
export const FULL_DEPTH = 6;

// The keys of the picture sheets an item's icon names.
const PAGE = "page";
const UP = "up";

// The recipe of a row: its benches as "one of" stations, a material ingredient
// (`stuff:`) marked as changing the product, cooking counted in nutrition.
export function recipeOf(row: RecipeRow): Recipe {
  const [product, count, parts, work, benches, research, skill, nutrition] =
    row;
  return {
    out: [{ item: product, n: count }],
    in: parts.map(([id, n]): Ingredient => {
      const options = String(id).split("|");
      return {
        any: options.map((item) => ({
          item,
          n: Number(n),
          ...(nutrition ? { unit: "nutrition" as const } : {}),
        })),
        ...(options.every((o) => o.startsWith("stuff:"))
          ? { material: true }
          : {}),
      };
    }),
    at: benches.map((b) => `thing:${b}`),
    ...(work ? { work: Math.ceil(work / WORK_TICKS) } : {}),
    ...(research ? { unlock: [`research:${research}`] } : {}),
    ...(skill
      ? { skill: { item: `skill:${skill[0]}`, level: Number(skill[1]) } }
      : {}),
  };
}

// The book of a page: every recipe, its items named, pictured from the page's
// sheet or, failing that, the recipe book's, each linking to its home page.
// `href` makes the address of an item's home in the page's language.
export function toBook(
  data: RecipeData,
  href: (page: string, item: string) => string,
): Book {
  const recipes = data.every.map(recipeOf);
  const made = new Set(data.every.map((r) => r[0]));
  const items: Record<string, Item> = {};
  for (const [id, item] of Object.entries(data.items)) {
    const page = data.sheet?.tiles[id];
    const up = data.upSheet.tiles[id];
    const home = data.homes[id];
    items[id] = {
      name: item.label,
      ...(page !== undefined
        ? { icon: { sheet: PAGE, tile: page } }
        : up !== undefined
          ? { icon: { sheet: UP, tile: up } }
          : {}),
      ...(home ? { href: href(home, id) } : {}),
      // What no recipe makes is mined, grown, bought or found: a tree stops.
      ...(id.startsWith("thing:") && !made.has(id) ? { raw: true } : {}),
      ...(data.groups[id] ? { members: data.groups[id] } : {}),
    };
  }
  for (const [id, label] of Object.entries(data.research)) {
    items[`research:${id}`] = { name: label };
  }
  for (const row of data.every) {
    if (row[6]) {
      // The skill's def name, which is its English name.
      items[`skill:${row[6][0]}`] = { name: String(row[6][0]) };
    }
  }
  return { recipes, items };
}

// The sheets of a page's tables, and of its item window, which also draws what
// lies below and above from the recipe book's sheet.
export function sheetsOf(data: RecipeData): {
  page: Record<string, Sheet>;
  card: Record<string, Sheet>;
  up: Record<string, Sheet>;
} {
  const page: Record<string, Sheet> = data.sheet
    ? { [PAGE]: { src: data.sheet.src, columns: data.sheet.columns } }
    : {};
  const up = {
    [UP]: { src: data.upSheet.src, columns: data.upSheet.columns },
  };
  return { page, card: { ...page, ...up }, up };
}

// Which recipe makes an item in a tree: the first the game lists, a meal's
// single cooking before its bulk one.
export const choose: Choose = (_item, recipes) => recipes[0];
