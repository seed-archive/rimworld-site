import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { flattenMessages } from "@seed-archive/ui/localization";
import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/en.json";
import {
  chartMessage,
  GUIDE_CHARTS,
  splitAtWidgets,
  WIDGET_MARK,
} from "@/lib/rimworld/guide-charts";
import { isGuideDiagram } from "@/lib/rimworld/guide-diagrams";
import {
  GUIDE_THINGS,
  HEAD_ICONS,
  ICON_SHEETS,
  THING_PAGES,
  ThingPage,
} from "@/lib/rimworld/guide-things";
import { MENU } from "@/lib/menu";

// The guides' widgets (docs/guides.md → Charts, Things): every mark in the
// Markdown has its chart or its row of things; every chart its rows, values
// and words; every thing its icon and its database row; every chart and row
// stands on a page; and the quest pages' head icons exist.

const CONTENT = path.join(process.cwd(), "content");
const messages = flattenMessages(en);

// Every Markdown file under `content/`, with its text.
async function markdownFiles(dir: string): Promise<[string, string][]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return Promise.all(
    entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map(async (entry) => {
        const file = path.join(entry.parentPath, entry.name);
        return [path.relative(dir, file), await readFile(file, "utf8")];
      }),
  );
}

const marks = (await markdownFiles(CONTENT)).flatMap(([file, text]) =>
  [...text.matchAll(new RegExp(WIDGET_MARK, "g"))].map(
    (match) => [file, match[1]] as const,
  ),
);
const charts = Object.entries(GUIDE_CHARTS);

describe("guide widgets", () => {
  // A mark draws a chart, a row of things or a diagram: exactly one of them,
  // never nothing.
  it.each(marks)("%s: the mark %s has one widget", (_, key) => {
    const widgets = [
      key in GUIDE_CHARTS,
      key in GUIDE_THINGS,
      isGuideDiagram(key),
    ].filter(Boolean);
    expect(widgets).toHaveLength(1);
  });
});

describe("guide things", () => {
  const lists = Object.entries(GUIDE_THINGS);
  const items = lists.flatMap(([key, list]) =>
    list.defs.map((def) => [key, def, list.page] as const),
  );

  it.each(lists)("%s stands on a page", (key) => {
    const used = marks.some((mark) => mark[1] === key);
    expect(used).toBe(true);
  });

  // Each thing has its icon in its page's sheet and a row on that database
  // page, whose id is the def.
  it.each(items)("%s: %s has its icon", (_, def, page) => {
    const tile = ICON_SHEETS[THING_PAGES[page].sheet].tiles[def];
    expect(tile).toBeTypeOf("number");
  });

  it.each(items)("%s: %s has its database row", (_, def, page) => {
    const label = THING_PAGES[page].labels[def];
    expect(label).toBeTypeOf("string");
  });

  // A def with a row elsewhere is not a row of this page: a mech is no
  // animal, and the implants page holds no meal.
  it.each([
    [ThingPage.ANIMALS, "Mech_Scyther"],
    [ThingPage.IMPLANTS, "MealSimple"],
    [ThingPage.FOOD, "BionicEye"],
  ])("%s has no row for %s", (page, def) => {
    const label = THING_PAGES[page].labels[def];
    expect(label).toBeUndefined();
  });

  // Each row under the section it serves (rimworld-site#145).
  it.each([
    ["meals", "guides/first-colony/food.md"],
    ["mechRaiders", "guides/raids/mechanoids.md"],
    ["mechBosses", "guides/raids/mechanoids.md"],
    ["bionicsHead", "guides/colonists/bionics.md"],
    ["bionicsTorso", "guides/colonists/bionics.md"],
    ["tamingJobs", "guides/colonists/taming.md"],
    ["hiveInsects", "guides/raids/infestations.md"],
    ["xenotypes", "guides/biotech/xenotypes.md"],
  ])("%s stands on %s", (key, page) => {
    const file = path.join("en", page);
    const used = marks.some((mark) => mark[0] === file && mark[1] === key);
    expect(used).toBe(true);
  });

  const heads = Object.entries(HEAD_ICONS);
  const pages = MENU.flatMap((item) => item.pages.map((p) => p.href));

  it.each(heads)("the head icon of %s has its tile", (_, icon) => {
    const tile = ICON_SHEETS[icon.sheet].tiles[icon.def];
    expect(tile).toBeTypeOf("number");
  });

  it.each(heads)("the head icon of %s is a menu page's", (href) => {
    expect(pages).toContain(href);
  });

  it.each([
    "/quests/visitors/sanguophage-meeting",
    "/quests/visitors/sanguophage-ship",
    "/quests/visitors/hunted-noble",
    "/quests/visitors/deserter",
  ])("%s has a head icon", (href) => {
    expect(HEAD_ICONS[href]).toBeDefined();
  });
});

describe("guide charts", () => {
  it.each(charts)("%s stands on a page", (key) => {
    const used = marks.some((mark) => mark[1] === key);
    expect(used).toBe(true);
  });

  it.each(charts)("%s has a value for every row", (_, chart) => {
    for (const series of chart.series) {
      expect(series.values).toHaveLength(chart.labels.length);
    }
    expect(chart.series.length).toBeGreaterThan(0);
  });

  it.each(charts)("%s has every word in the messages", (key, chart) => {
    const ids = [
      chart.title,
      chart.label,
      chart.axis,
      ...(chart.row ? [chart.row] : []),
      ...chart.labels.filter((label) => typeof label === "string"),
      ...chart.series.map((series) => series.label),
      ...chart.marks.map((mark) => mark.label),
    ];
    const missing = ids.filter((id) => !(chartMessage(key, id) in messages));
    expect(missing).toEqual([]);
  });

  // Each chart under the section it serves (rimworld-site#145).
  it.each([
    ["storytellerDays", "guides/first-colony/storytellers.md"],
    ["weaponDps", "guides/raids/weapons-and-armour.md"],
    ["armourThrough", "guides/raids/weapons-and-armour.md"],
    ["moodBreaks", "guides/colonists/mood.md"],
    ["recruitDays", "guides/colonists/recruiting.md"],
    ["slaveRebellion", "guides/ideology/slaves.md"],
    ["geneHunger", "guides/biotech/genes.md"],
    ["peaceTalks", "quests/visitors/peace-talks.md"],
    ["sitePoints", "quests/loot/site-quests.md"],
    ["shipDistance", "quests/endings/ship-to-the-stars.md"],
  ])("%s stands on %s", (key, page) => {
    const file = path.join("en", page);
    const used = marks.some((mark) => mark[0] === file && mark[1] === key);
    expect(used).toBe(true);
  });

  // A stacked chart is one whole: every row's shares add up to 1, within the
  // generator's rounding of each value to four places.
  it.each(charts.filter(([, chart]) => chart.kind === "stack"))(
    "%s adds up to the whole in every row",
    (_, chart) => {
      const sums = chart.labels.map((_label, at) =>
        chart.series.reduce((sum, series) => sum + series.values[at], 0),
      );
      for (const sum of sums) {
        expect(sum).toBeCloseTo(1, 3);
      }
    },
  );

  // A value each page's text states, read off its chart.
  const value = (key: string, series: string, row: number | string) => {
    const chart = GUIDE_CHARTS[key];
    const at = chart.labels.indexOf(row);
    const line = chart.series.find((s) => s.label === series)!;
    return line.values[at];
  };

  it.each([
    ["storytellerDays", "phoebe", "bigThreat", 13],
    ["weaponDps", "assaultRifle", 20, 3.96],
    ["armourThrough", "assaultRifle", "flakVest", 0.37],
    ["moodBreaks", "minor", "none", 0.35],
    ["recruitDays", "low", 12, 4.5],
    ["slaveRebellion", "moodHalf", 50, 45],
    ["geneHunger", "hunger", -5, 2.25],
    ["peaceTalks", "success", 8, 0.55],
    ["sitePoints", "site", 1000, 300],
    ["shipDistance", "farthest", 1, 800],
  ] as const)("%s %s at %s is %s", (key, series, row, expected) => {
    const actual = value(key, series, row);
    expect(actual).toBeCloseTo(expected, 2);
  });

  it("cuts a page at its marks, in order", () => {
    const html =
      "<p>a</p>\n<!-- widget:one -->\n<p>b</p>\n<!-- widget:two -->\n";
    const parts = splitAtWidgets(html);
    expect(parts.keys).toEqual(["one", "two"]);
    expect(parts.texts).toEqual(["<p>a</p>\n", "\n<p>b</p>\n", "\n"]);
  });
});
