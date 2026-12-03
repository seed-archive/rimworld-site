import { describe, expect, it } from "vitest";
import { tree } from "@seed-archive/ui/crafting";

import {
  bookOf,
  craftingBook,
  RECIPES,
  recipeHref,
  stationsOf,
} from "@/lib/rimworld/craft";

// The portal's docs/crafting.md: a Database row links to its recipe in Tools →
// Recipes as `?station=<station>&want=<item>`, and that station's table holds
// the item.

// What `/tools/recipes` shows for a station: the recipes made there.
const madeAt = (station: string) =>
  RECIPES.rows.filter((r) => r[4].includes(station)).map((r) => r[0]);

describe("Tools → Recipes", () => {
  it.each(RECIPES.rows.map((row) => [row[0], row] as const))(
    "%s links to a station whose table holds it",
    (product, row) => {
      const url = new URL(recipeHref(row), "https://seedarchive.gg");
      const station = url.searchParams.get("station")!;
      expect(url.pathname).toEqual("/tools/recipes");
      expect(url.searchParams.get("want")).toEqual(product);
      expect(madeAt(station)).toContain(product);
    },
  );

  // The card's shared tree: under each product, the ingredients of the first
  // recipe that makes it.
  const book = craftingBook(bookOf(RECIPES.rows, "recipes"));
  const firstRecipe = new Map(
    [...RECIPES.rows].reverse().map((row) => [row[0], row]),
  );
  it.each([...firstRecipe.values()].map((row) => [row[0], row] as const))(
    "%s's tree stands on its first recipe's ingredients",
    (product, row) => {
      const root = tree(book, product);
      const options = row[2].map(([id]) => String(id).split("|"));
      expect(root.item).toEqual(product);
      expect(root.parts).toHaveLength(options.length);
      root.parts.forEach((part, k) => expect(options[k]).toContain(part.item));
    },
  );

  it("offers every station a recipe names, once", () => {
    const stations = stationsOf(RECIPES.rows);
    const named = new Set(RECIPES.rows.flatMap((r) => r[4]));
    expect(stations).toHaveLength(named.size);
    expect(new Set(stations)).toEqual(named);
  });
});
