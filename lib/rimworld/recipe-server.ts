import "server-only";

import {
  type Book,
  type CardSlice,
  cardSlice,
  type Item,
  type Recipe,
  stationSlice,
} from "@seed-archive/ui/crafting/book";

import { messagesLocale } from "@/lib/i18n";
import { bookOf, RECIPES, stationsOn } from "@/lib/rimworld/craft";
import {
  RECIPE_SHEET,
  type RecipePage,
  type StationEntry,
  stationSlug,
} from "@/lib/rimworld/recipe-book";

// Tools → Recipes' data (the portal's docs/crafting.md → The data): the full
// book of the shared crafting shape, built on the server only, and the slices
// the page and its endpoints send. The browser never imports it.
//
// What a recipe and an item show beyond the shared tree, under the site's own
// keys (`facts`): a recipe's DLC (`pack`) and its work skill without a
// minimum level (`workSkill`); a thing's DLC, its first category and whether
// it is made with a quality (`quality`).
export enum RecipeFact {
  PACK = "pack",
  WORK_SKILL = "workSkill",
  CATEGORY = "category",
  QUALITY = "quality",
}

// One book a language, built on first use (a named cache). The game's names
// come in English from the RimWorld generator; a language without them reads
// English.
const BOOKS = new Map<string, Book>();

export function recipeBook(lang: string): Book {
  const locale = messagesLocale(lang);
  const cached = BOOKS.get(locale);
  if (cached) {
    return cached;
  }
  const data = bookOf(RECIPES.rows, RECIPE_SHEET);
  const items: Record<string, Item> = {};
  for (const [id, item] of Object.entries(data.items)) {
    const tile = data.icons?.[id];
    items[id] = {
      name: item.label,
      ...(tile === undefined ? {} : { icon: { sheet: RECIPE_SHEET, tile } }),
      facts: {
        [RecipeFact.PACK]: item.pack,
        [RecipeFact.CATEGORY]: item.category,
        ...(item.quality ? { [RecipeFact.QUALITY]: true } : {}),
      },
    };
  }
  for (const [key, name] of Object.entries(data.research)) {
    items[`research:${key}`] = { name };
  }
  const recipes: Recipe[] = data.rows.map((r) => ({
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
    // Only a minimum level is a condition; the work skill alone is a fact.
    ...(r[6] && Number(r[6][1]) > 0
      ? { skill: { item: String(r[6][0]), level: Number(r[6][1]) } }
      : {}),
    work: r[3],
    facts: {
      [RecipeFact.PACK]: r[8],
      ...(r[6] ? { [RecipeFact.WORK_SKILL]: String(r[6][0]) } : {}),
    },
  }));
  // The order the page shows a station's recipes: by the made thing's name.
  const nameOf = (recipe: Recipe) => items[recipe.out[0].item]?.name ?? "";
  recipes.sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const book: Book = {
    recipes,
    items,
    sheets: data.sprite ? { [RECIPE_SHEET]: data.sprite } : {},
  };
  BOOKS.set(locale, book);
  return book;
}

// A page's stations, in the game's order.
export const stationEntries = (page: RecipePage): StationEntry[] =>
  stationsOn(page).map((def) => ({
    def,
    name: RECIPES.items[`thing:${def}`]?.label ?? def,
    slug: stationSlug(def, RECIPES.items),
  }));

// One station's slice (`stationSlice` of the shared package), the station
// named by its slug among its page's stations; null for a slug the page does
// not have.
export function stationBook(
  page: RecipePage,
  slug: string,
  lang: string,
): Book | null {
  const station = stationEntries(page).find((s) => s.slug === slug);
  return station
    ? stationSlice(recipeBook(lang), `thing:${station.def}`)
    : null;
}

// An item's card: its whole tree and its first makers and users
// (`cardSlice`).
export const itemCard = (id: string, lang: string): CardSlice =>
  cardSlice(recipeBook(lang), id);
