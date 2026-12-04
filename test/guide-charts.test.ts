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

// The guides' charts (docs/guides.md → Charts): every mark in the Markdown has
// its chart, every chart its rows, values and words, and every chart stands on
// a page.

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

describe("guide charts", () => {
  it.each(marks)("%s: the mark %s has its chart", (_, key) => {
    expect(GUIDE_CHARTS[key]).toBeDefined();
  });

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
