import { describe, expect, it } from "vitest";
import { flattenMessages, MESSAGE_KEYS } from "@seed-archive/ui/localization";

import en from "@/lib/i18n/en.json";

// Every message the shared packages read is in the site's messages
// (`@seed-archive/ui` README → Messages the package reads).
describe("messages", () => {
  it("hold every key the shared packages read", () => {
    const flat = flattenMessages(en);
    const missing = MESSAGE_KEYS.filter((key) => !(key in flat));
    expect(missing).toEqual([]);
  });
});
