import { describe, expect, it } from "vitest";
import { flattenMessages, MESSAGE_KEYS } from "@seed-archive/ui/localization";

import en from "@/lib/i18n/en.json";
import { serverFormat, serverIntl } from "@/lib/i18n/server";

const FLAT = flattenMessages(en);

// Every message the shared packages read is in the site's messages
// (`@seed-archive/ui` README → Messages the package reads).
describe("messages", () => {
  it("hold every key the shared packages read", () => {
    const missing = MESSAGE_KEYS.filter((key) => !(key in FLAT));
    expect(missing).toEqual([]);
  });

  // react-intl parses a message as ICU on the server and in the browser
  // alike, so a message that does not parse breaks both.
  const intl = serverIntl("en");
  it.each(Object.entries(FLAT))("%s parses as ICU", (_, message) => {
    const parse = () => intl.formatters.getMessageFormat(message, intl.locale);
    expect(parse).not.toThrow();
  });
});

// The server's text goes through react-intl, as the browser's does.
describe("serverFormat", () => {
  it("fills a hole", () => {
    const title = serverFormat("en", "seo.toolsGroup", { name: "Recipes" });
    expect(title).toEqual("RimWorld tools: Recipes — Seed Archive");
  });

  it.each([
    [1, "1 recipe"],
    [3, "3 recipes"],
  ])("chooses the plural for %i", (count, expected) => {
    const text = serverFormat("en", "archive.crafting.count", { count });
    expect(text).toEqual(expected);
  });

  it("throws on a key with no message instead of printing it", () => {
    const missing = () => serverFormat("en", "archive.crafting.noSuchKey");
    expect(missing).toThrow();
  });
});
