import { readFile } from "node:fs/promises";
import path from "node:path";

import { flattenMessages } from "@seed-archive/ui/localization";
import { renderToStaticMarkup } from "react-dom/server";
import { IntlProvider } from "react-intl";
import { describe, expect, it } from "vitest";

import { GuideDiagram } from "@/components/guides/GuideDiagram";
import en from "@/lib/i18n/en.json";
import {
  GuideDiagram as DiagramKey,
  PLAN_DIAGRAMS,
} from "@/lib/rimworld/guide-diagrams";
import { WIDGET_MARK } from "@/lib/rimworld/guide-charts";

// The guides' diagrams (docs/guides.md → Diagrams, rimworld-site#145): each
// stands under its section on its own page, draws with every word in the
// English messages, says it is an example when it is a floor plan, and shows
// no number its page does not state.

const messages = flattenMessages(en);
const EXAMPLE = messages["archive.guideDiagram.example"];

// Each diagram and the page that explains what it draws.
const PAGES: [DiagramKey, string][] = [
  [DiagramKey.KILLBOX, "guides/raids/combat.md"],
  [DiagramKey.DOOR_BLOCKER, "guides/raids/combat.md"],
  [DiagramKey.HIVE_ZONE, "guides/raids/infestations.md"],
  [DiagramKey.PRISON_LAYOUTS, "guides/colonists/captives.md"],
  [DiagramKey.FIRST_HALL, "guides/first-colony/first-days.md"],
  [DiagramKey.SMALLEST_SHIP, "quests/endings/own-ship.md"],
  [DiagramKey.GRAVCORE_CHAIN, "quests/endings/gravcores.md"],
  [DiagramKey.ARCHONEXUS_MOVES, "quests/endings/archonexus.md"],
  [DiagramKey.MONOLITH_TIMELINE, "quests/endings/void-monolith.md"],
  [DiagramKey.ROYAL_ASCENT_TIMELINE, "quests/endings/royal-ascent.md"],
];

const readPage = (page: string) =>
  readFile(path.join(process.cwd(), "content", "en", page), "utf8");

// A diagram drawn as the page draws it, with the message ids react-intl
// could not find.
function draw(name: string) {
  const missing: string[] = [];
  const html = renderToStaticMarkup(
    <IntlProvider
      locale="en"
      messages={messages}
      onError={(error) => missing.push(error.message)}
    >
      <GuideDiagram name={name} />
    </IntlProvider>,
  );
  return { html, missing };
}

// The numbers in a text, a group of thousands kept whole ("350 000", "1.4").
const numbers = (text: string) =>
  [...text.matchAll(/\d+(?:[ ,]\d{3}(?!\d))*(?:\.\d+)?/g)].map((match) =>
    match[0].replace(/[ ,]/g, ""),
  );

describe("guide diagrams", () => {
  it("has a page for every diagram", () => {
    const keys = PAGES.map(([key]) => key).sort();
    expect(keys).toEqual(Object.values(DiagramKey).sort());
  });

  it.each(PAGES)("%s stands on %s", async (key, page) => {
    const text = await readPage(page);
    const keys = [...text.matchAll(new RegExp(WIDGET_MARK, "g"))].map(
      (match) => match[1],
    );
    expect(keys).toContain(key);
  });

  it.each(PAGES)("%s draws with every word in the messages", (key) => {
    const { html, missing } = draw(key);
    expect(missing).toEqual([]);
    expect(html).toContain("<svg");
  });

  // A plan is an example that follows the page's rules, never the game's own
  // layout, and says so; a flow is the game's order and does not.
  it.each(PAGES)("%s says whether it is an example", (key) => {
    const { html } = draw(key);
    const saysExample = html.includes(EXAMPLE.replace("'", "&#x27;"));
    expect(saysExample).toBe(PLAN_DIAGRAMS.includes(key));
  });

  // Every number in a diagram's words is a number its page states.
  it.each(PAGES)("%s shows only numbers %s states", async (key, page) => {
    const prefix = `archive.guideDiagram.${key}.`;
    const words = Object.entries(messages)
      .filter(([id]) => id.startsWith(prefix))
      .map(([, text]) => text)
      .join("\n");
    const stated = new Set(numbers(await readPage(page)));
    const unstated = numbers(words).filter((n) => !stated.has(n));
    expect(unstated).toEqual([]);
  });

  // A chart's key, real on another page, is no diagram.
  it("draws nothing for a key that is not a diagram", () => {
    const { html } = draw("weaponDps");
    expect(html).toEqual("");
  });
});
