import { describe, expect, it, vi } from "vitest";
import { tree } from "@seed-archive/ui/crafting";

import RecipesPage from "@/app/[lang]/tools/recipes/[page]/page";
import * as itemRoute from "@/app/api/recipes/item/[id]/[lang]/route";
import * as stationRoute from "@/app/api/recipes/[page]/[station]/[lang]/route";
import en from "@/lib/i18n/en.json";
import { PUBLISHED } from "@/lib/i18n/locales";
import { MENU } from "@/lib/menu";
import { oldRecipeIndex, RECIPES, stationsOn } from "@/lib/rimworld/craft";
import {
  oldRecipeHref,
  pageOfStation,
  recipeHref,
  RecipePage,
  stationOf,
  wantOf,
} from "@/lib/rimworld/recipe-book";
import { itemOfPath, itemPath } from "@/lib/rimworld/recipe-queries";
import {
  recipeBook,
  stationBook,
  stationEntries,
} from "@/lib/rimworld/recipe-server";

// The book's module refuses the browser (`import "server-only"`); a test runs
// on the server's side of that boundary.
vi.mock("server-only", () => ({}));

// The portal's docs/crafting.md → The recipe tool and The data, as RimWorld
// has it: two pages under Tools → Recipes, stations in the Architect menu's
// order, the address `?station=<station's name>&want=<def>`, a station's slice
// and an item's card from static endpoints, and every Database link opening
// its recipe.

const LANG = "en";
const ITEMS = RECIPES.items;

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

// The address of a link, without the site's origin.
const linkOf = (href: string) => new URL(href, "https://seedarchive.gg");

// What a page shows for an address: the station it names, and the recipes of
// that station's slice, filtered to the item it wants when the station makes
// it.
function shown(href: string) {
  const url = linkOf(href);
  const page = url.pathname.split("/").at(-1) as RecipePage;
  const station = stationOf(
    stationEntries(page),
    url.searchParams.get("station"),
  );
  const book = stationBook(page, station.slug, LANG)!;
  const want = url.searchParams.get("want");
  const made = book.recipes.filter((r) =>
    r.at.includes(`thing:${station.def}`),
  );
  const wanted =
    want && made.some((r) => wantOf(r.out[0].item) === wantOf(want))
      ? wantOf(want)
      : null;
  const products = made
    .filter((r) => !wanted || wantOf(r.out[0].item) === wanted)
    .map((r) => r.out[0].item);
  return { page, station: station.def, want: wanted, products };
}

// The endpoints' answers, as the browser reads them.
async function stationAnswer(page: string, station: string) {
  const response = await stationRoute.GET(new Request("https://x"), {
    params: Promise.resolve({ page, station, lang: LANG }),
  });
  return response.json();
}
async function itemAnswer(id: string) {
  const response = await itemRoute.GET(new Request("https://x"), {
    params: Promise.resolve({ id, lang: LANG }),
  });
  return response.json();
}

// A thing of the crafting page: the revolver, made at the machining table.
const REVOLVER = RECIPES.rows.find((r) => r[0] === "thing:Gun_Revolver")!;
const MACHINING = "machining-table";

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
      const slugs = stationEntries(page).map((s) => s.slug);
      expect(new Set(slugs).size).toEqual(slugs.length);
      expect(slugs.filter((s) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s))).toEqual(
        [],
      );
    }
    const machining = stationEntries(RecipePage.CRAFTING).find(
      (s) => s.def === "TableMachining",
    )!;
    expect(machining.slug).toEqual(MACHINING);
  });
});

describe("Tools → Recipes: the address", () => {
  // What the group's page sends the browser to move an old address.
  const OLD = oldRecipeIndex();

  it("opens the station and the item it names", () => {
    const { page, station, want, products } = shown(
      `/tools/recipes/crafting?station=${MACHINING}&want=Gun_Revolver`,
    );
    expect(page).toEqual(RecipePage.CRAFTING);
    expect(station).toEqual("TableMachining");
    expect(want).toEqual("Gun_Revolver");
    expect(products).toEqual(["thing:Gun_Revolver"]);
  });

  it("opens the page's first station for an unknown one, and ignores an unknown item", () => {
    const { station, want } = shown(
      `/tools/recipes/cooking?station=${MACHINING}&want=Gun_Revolver`,
    );
    expect(station).toEqual(COOKING[0]);
    expect(want).toEqual(null);
  });

  it("ignores an item the named station does not make", () => {
    const { station, want } = shown(
      "/tools/recipes/crafting?station=crafting-spot&want=Gun_Revolver",
    );
    expect(station).toEqual("CraftingSpot");
    expect(want).toEqual(null);
  });

  it("reads an old address's station by its def", () => {
    const { station } = shown("/tools/recipes/crafting?station=TableMachining");
    expect(station).toEqual("TableMachining");
  });

  it.each([
    [
      "TableMachining",
      "thing:Gun_Revolver",
      `/tools/recipes/crafting?station=${MACHINING}&want=Gun_Revolver`,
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

describe("Tools → Recipes: the station endpoint", () => {
  it("answers a station's recipes exactly from the data, and only the items they name", async () => {
    const answer = await stationAnswer(RecipePage.CRAFTING, MACHINING);
    const expected = RECIPES.rows
      .filter((r) => r[4].includes("TableMachining"))
      .map((r) => r[0])
      .sort();
    const products = answer.recipes
      .map((r: { out: { item: string }[] }) => r.out[0].item)
      .sort();
    expect(products).toEqual(expected);
    const named = new Set(
      answer.recipes.flatMap(
        (r: {
          out: { item: string }[];
          in: { any: { item: string }[] }[];
          at: string[];
          unlock?: string[];
        }) => [
          ...r.out.map((o) => o.item),
          ...r.in.flatMap((i) => i.any.map((o) => o.item)),
          ...r.at,
          ...(r.unlock ?? []),
        ],
      ),
    );
    const extra = Object.keys(answer.items).filter((id) => !named.has(id));
    expect(extra).toEqual([]);
  });

  it("rejects a station of the other page", async () => {
    const other = stationAnswer(RecipePage.COOKING, MACHINING);
    await expect(other).rejects.toThrow();
  });

  it("is a static file for every station of both pages in every language", () => {
    const params = stationRoute.generateStaticParams();
    const expected = Object.values(RecipePage).flatMap((page) =>
      stationEntries(page).flatMap(({ slug }) =>
        PUBLISHED.map((lang) => `${page}/${slug}/${lang}`),
      ),
    );
    const paths = params.map((p) => `${p.page}/${p.station}/${p.lang}`);
    expect(paths.sort()).toEqual(expected.sort());
    expect(stationRoute.dynamic).toEqual("force-static");
  });
});

describe("Tools → Recipes: the item endpoint", () => {
  it("answers an item's card with its own tree", async () => {
    const answer = await itemAnswer(itemPath("thing:Gun_Revolver"));
    const root = tree(answer, "thing:Gun_Revolver");
    expect(root.item).toEqual("thing:Gun_Revolver");
    expect(root.parts).toHaveLength(REVOLVER[2].length);
  });

  it("rejects an item the book does not hold", async () => {
    const unknown = itemAnswer("thing.NoSuchThing");
    await expect(unknown).rejects.toThrow();
  });

  it("is a static file for every item of the book in every language", () => {
    const params = itemRoute.generateStaticParams();
    const ids = params.map((p) => itemOfPath(p.id));
    expect(ids.sort()).toEqual(Object.keys(recipeBook(LANG).items).sort());
    expect(itemRoute.dynamic).toEqual("force-static");
  });

  it("keeps an item's id in its path both ways", () => {
    const path = itemPath("thing:Gun_Revolver");
    expect(path).toEqual("thing.Gun_Revolver");
    expect(itemOfPath(path)).toEqual("thing:Gun_Revolver");
  });
});

describe("Tools → Recipes: the first view", () => {
  it.each(Object.values(RecipePage).map((page) => [page]))(
    "%s renders its first station's slice only",
    async (page) => {
      const element = await RecipesPage({
        params: Promise.resolve({ lang: LANG, page }),
      });
      const screen = element.props.children;
      const first = stationEntries(page)[0];
      expect(screen.props.first).toEqual(stationBook(page, first.slug, LANG));
      const elsewhere = screen.props.first.recipes.filter(
        (r: { at: string[] }) => !r.at.includes(`thing:${first.def}`),
      );
      expect(elsewhere).toEqual([]);
    },
  );
});

describe("Tools → Recipes: the Database's links", () => {
  it.each(RECIPES.rows.map((row) => [row[0], row] as const))(
    "%s links to a page whose table holds it",
    (product, row) => {
      const href = recipeHref(row, ITEMS);
      const { want, products } = shown(href);
      expect(linkOf(href).pathname).toEqual(
        `/tools/recipes/${pageOfStation(row[4][0])}`,
      );
      expect(want).toEqual(wantOf(product));
      expect(products).toContain(product);
    },
  );

  // The card's shared tree: under each product, the ingredients of the first
  // recipe that makes it.
  const book = recipeBook(LANG);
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
