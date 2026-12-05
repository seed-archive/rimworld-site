import { describe, expect, it } from "vitest";
import { tree } from "@seed-archive/ui/crafting";

import en from "@/lib/i18n/en.json";
import { MENU } from "@/lib/menu";
import {
  bookOf,
  oldRecipeIndex,
  RECIPES,
  stationsOn,
} from "@/lib/rimworld/craft";
import {
  addressOf,
  cleared,
  craftingBook,
  formOf,
  oldRecipeHref,
  pageOfStation,
  recipeHref,
  RecipePage,
  stationOf,
  stationSlug,
  wantOf,
  withStation,
} from "@/lib/rimworld/recipe-book";

// The portal's docs/crafting.md → The recipe tool, as RimWorld has it: two
// pages under Tools → Recipes, stations in the Architect menu's order, the
// address `?station=<station's name>&want=<def>`, Clear, and every Database
// link opening its recipe.

// The cooking page's stations, as the archive's standard names them, in the
// Architect menu's order (Production by uiOrder: butcher spot 2000, butcher
// table 2100, fueled stove 2110, electric stove 2120, brewery 2300; then the
// Temperature tab: the campfire).
const COOKING = [
  "ButcherSpot",
  "TableButcher",
  "FueledStove",
  "ElectricStove",
  "Brewery",
  "Campfire",
];

// Every recipe as one page's data, and the names the addresses are written
// from.
const ALL = bookOf(RECIPES.rows);
const ITEMS = RECIPES.items;

// The address of a link, without the site's origin.
const linkOf = (href: string) => new URL(href, "https://seedarchive.gg");

// What a page shows for an address: the recipes of its station, filtered to
// the item it wants.
function shown(href: string) {
  const url = linkOf(href);
  const page = url.pathname.split("/").at(-1) as RecipePage;
  const form = formOf(
    ALL,
    stationsOn(page),
    url.searchParams.get("station"),
    url.searchParams.get("want"),
  );
  const rows = RECIPES.rows.filter(
    (r) =>
      r[4].includes(form.station) && (!form.want || wantOf(r[0]) === form.want),
  );
  return { page, form, products: rows.map((r) => r[0]) };
}

// A recipe made at more than one station: the fueled and electric stoves
// and the campfire make a simple meal.
const MEAL = RECIPES.rows.find((r) => r[0] === "thing:MealSimple")!;
// A thing of the crafting page: the revolver, made at the machining table.
const REVOLVER = RECIPES.rows.find((r) => r[0] === "thing:Gun_Revolver")!;

describe("Tools → Recipes: the pages", () => {
  it("lists crafting and cooking under the Recipes group of Tools", () => {
    const tools = MENU.find((item) => item.href === "/tools")!;
    const recipes = tools.pages.filter((p) => p.group === "recipes");
    expect(recipes.map((p) => p.href)).toEqual([
      "/tools/recipes/crafting",
      "/tools/recipes/cooking",
    ]);
    expect(en.archive.group.recipes).toEqual("Recipes");
  });

  it("puts the campfire, stoves, butcher spot and table and brewery on cooking, the rest on crafting", () => {
    const cooking = stationsOn(RecipePage.COOKING);
    const crafting = stationsOn(RecipePage.CRAFTING);
    expect(cooking).toEqual(COOKING);
    expect(crafting).toContain("DrugLab");
    expect(crafting).toHaveLength(RECIPES.stations.length - COOKING.length);
    expect(crafting.filter((s) => cooking.includes(s))).toEqual([]);
  });

  it("offers every station a recipe names on a page", () => {
    const offered = Object.values(RecipePage).flatMap(stationsOn);
    const missing = RECIPES.rows
      .flatMap((r) => r[4])
      .filter((b) => !offered.includes(b));
    expect(missing).toEqual([]);
  });

  it("orders the crafting page's stations as the Architect menu does", () => {
    const crafting = stationsOn(RecipePage.CRAFTING);
    // Production first (order 600), the crafting spot first in it (uiOrder
    // 2000); Biotech (12) before Anomaly (11).
    expect(crafting[0]).toEqual("CraftingSpot");
    expect(crafting.indexOf("TableMachining")).toBeLessThan(
      crafting.indexOf("FabricationBench"),
    );
    expect(crafting.indexOf("MechGestator")).toBeLessThan(
      crafting.indexOf("SerumCentrifuge"),
    );
    expect(crafting.indexOf("DrugLab")).toBeLessThan(
      crafting.indexOf("MechGestator"),
    );
  });

  it("names every station on a page by a slug of its own", () => {
    for (const page of Object.values(RecipePage)) {
      const slugs = stationsOn(page).map((def) => stationSlug(def, ITEMS));
      expect(new Set(slugs).size).toEqual(slugs.length);
      expect(slugs.filter((s) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s))).toEqual(
        [],
      );
    }
    expect(stationSlug("TableMachining", ITEMS)).toEqual("machining-table");
  });
});

describe("Tools → Recipes: the address", () => {
  // What the group's page sends the browser to move an old address.
  const OLD = oldRecipeIndex();

  it("opens the station and the item it names", () => {
    const { page, form, products } = shown(
      "/tools/recipes/crafting?station=machining-table&want=Gun_Revolver",
    );
    expect(page).toEqual(RecipePage.CRAFTING);
    expect(form).toEqual({ station: "TableMachining", want: "Gun_Revolver" });
    expect(products).toEqual(["thing:Gun_Revolver"]);
  });

  it("opens the page's first station for an unknown one, and ignores an unknown item", () => {
    const form = formOf(
      ALL,
      stationsOn(RecipePage.COOKING),
      "machining-table",
      "Gun_Revolver",
    );
    expect(form).toEqual({ station: COOKING[0], want: null });
  });

  it("ignores an item the named station does not make", () => {
    const form = formOf(
      ALL,
      stationsOn(RecipePage.CRAFTING),
      "crafting-spot",
      "Gun_Revolver",
    );
    expect(form).toEqual({ station: "CraftingSpot", want: null });
  });

  it("rewrites the address from the form", () => {
    const address = addressOf(
      { station: "FueledStove", want: "MealSimple" },
      ITEMS,
    );
    expect(address.toString()).toEqual("station=fueled-stove&want=MealSimple");
    const none = addressOf({ station: "FueledStove", want: null }, ITEMS);
    expect(none.toString()).toEqual("station=fueled-stove");
  });

  it("reads an old address's station by its def", () => {
    const station = stationOf(
      stationsOn(RecipePage.CRAFTING),
      ITEMS,
      "TableMachining",
    );
    expect(station).toEqual("TableMachining");
  });

  it.each([
    [
      "TableMachining",
      "thing:Gun_Revolver",
      "/tools/recipes/crafting?station=machining-table&want=Gun_Revolver",
    ],
    [null, "thing:Gun_Revolver", recipeHref(REVOLVER, ITEMS)],
    ["FueledStove", null, "/tools/recipes/cooking?station=fueled-stove"],
    [
      "Campfire",
      "thing:MealSimple",
      "/tools/recipes/cooking?station=campfire&want=MealSimple",
    ],
  ])(
    "moves the old /tools/recipes?station=%s&want=%s to %s",
    (station, want, expected) => {
      const href = oldRecipeHref(OLD, station, want);
      expect(href).toEqual(expected);
    },
  );

  it("leaves an old address that names nothing known on the group page", () => {
    const none = oldRecipeHref(OLD, null, null);
    const unknown = oldRecipeHref(OLD, "NoSuchBench", null);
    expect(none).toEqual(null);
    expect(unknown).toEqual(null);
  });
});

describe("Tools → Recipes: the form", () => {
  it("keeps the item when the new station makes it too", () => {
    const form = withStation(
      RECIPES.rows,
      { station: "FueledStove", want: "MealSimple" },
      "Campfire",
    );
    expect(MEAL[4]).toContain("Campfire");
    expect(form).toEqual({ station: "Campfire", want: "MealSimple" });
  });

  it("clears the item when the new station does not make it", () => {
    const form = withStation(
      RECIPES.rows,
      { station: "FueledStove", want: "MealSimple" },
      "Brewery",
    );
    expect(form).toEqual({ station: "Brewery", want: null });
  });

  it("Clear empties the item and keeps the station", () => {
    const form = cleared({ station: "TableMachining", want: "Gun_Revolver" });
    expect(form).toEqual({ station: "TableMachining", want: null });
  });
});

describe("Tools → Recipes: the Database's links", () => {
  it.each(RECIPES.rows.map((row) => [row[0], row] as const))(
    "%s links to a page whose table holds it",
    (product, row) => {
      const href = recipeHref(row, ITEMS);
      const { form, products } = shown(href);
      expect(linkOf(href).pathname).toEqual(
        `/tools/recipes/${pageOfStation(row[4][0])}`,
      );
      expect(form.want).toEqual(wantOf(product));
      expect(products).toContain(product);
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
});

describe("Tools → Recipes: the notes", () => {
  const recipes = en.pages.tools.recipes;
  it.each(
    RECIPES.rows
      .filter((r) => r[0].startsWith("recipe:"))
      .map((r) => [wantOf(r[0])] as const),
  )("the butchering bill %s says what it yields", (def) => {
    const line = recipes.yields[def as keyof typeof recipes.yields];
    expect(typeof line).toEqual("string");
  });

  it("names every work skill a recipe asks for", () => {
    const skills = [
      ...new Set(RECIPES.rows.flatMap((r) => (r[6] ? [String(r[6][0])] : []))),
    ];
    const missing = skills.filter((s) => !(s in recipes.skillName));
    expect(missing).toEqual([]);
  });
});
