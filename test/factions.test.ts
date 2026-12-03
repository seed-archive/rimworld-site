import { describe, expect, it } from "vitest";

import {
  FactionWarning,
  MAX_VISIBLE_FACTIONS,
  Refusal,
  defaultFactions,
  factionWarnings,
  menuFactions,
  refusal,
} from "@/lib/rimworld/factions";
import {
  ALL_DLC,
  DEFAULTS,
  generatorKey,
  planetKey,
  readSettings,
  settingsQuery,
} from "@/lib/rimworld/settings";

// The world page's faction panel (RimWorld 1.6, `WorldFactionsUIUtility`):
// its limits and warnings, and the list carried by the page's address into
// the generator's key (its line 10, the factions' def names by commas).

// Core alone: the game's default list (FactionDefs' `startingCountAtWorldCreation`
// by `configurationListOrderPriority`, Core's Data folder).
const CORE = 0;
const CORE_DEFAULTS = [
  "OutlanderCivil",
  "OutlanderRough",
  "TribeCivil",
  "TribeRough",
  "TribeSavage",
  "Pirate",
  "Mechanoid",
  "Insect",
  "Ancients",
  "AncientsHostile",
];
// The bits of Royalty and Odyssey in `Settings.dlc`.
const ROYALTY = 1;
const ODYSSEY = 16;
// The key's line that holds the list.
const FACTIONS_LINE = 10;
const keyLine = (key: string) => key.split("\n")[FACTIONS_LINE];

describe("the faction panel", () => {
  it("starts from the game's default list of the chosen DLC", () => {
    const core = defaultFactions(CORE);
    expect(core).toEqual(CORE_DEFAULTS);
    const royalty = defaultFactions(ROYALTY);
    expect(royalty.includes("Empire")).toEqual(true);
  });

  it("offers only the factions the game's menu lists", () => {
    const menu = menuFactions(ALL_DLC);
    // Shown in the list's defaults but never in the game's panel.
    expect(menu.includes("Ancients")).toEqual(false);
    expect(menu.includes("Empire")).toEqual(true);
  });

  it("refuses a second Empire but not a second outlander union", () => {
    const list = defaultFactions(ALL_DLC);
    expect(refusal(list, "Empire")).toEqual(Refusal.MAX);
    expect(refusal(list, "OutlanderCivil")).toEqual(null);
  });

  it("refuses a visible faction past the limit, never a hidden one", () => {
    const full = Array.from(
      { length: MAX_VISIBLE_FACTIONS },
      () => "OutlanderCivil",
    );
    expect(refusal(full, "OutlanderCivil")).toEqual(Refusal.TOTAL);
    expect(refusal(full, "Mechanoid")).toEqual(null);
    const below = full.slice(1);
    expect(refusal(below, "OutlanderCivil")).toEqual(null);
  });

  it.each([
    [[], ROYALTY, [FactionWarning.NONE]],
    [["Mechanoid", "Insect"], ROYALTY, [FactionWarning.NONE]],
    [["OutlanderCivil", "Mechanoid", "Insect"], CORE, []],
    [
      ["OutlanderCivil", "Mechanoid", "Insect"],
      ROYALTY,
      [FactionWarning.EMPIRE],
    ],
    [
      ["OutlanderCivil", "Empire"],
      ROYALTY | ODYSSEY,
      [
        FactionWarning.MECHANOID,
        FactionWarning.INSECT,
        FactionWarning.ODYSSEY_MECHANOID,
        FactionWarning.ODYSSEY_INSECT,
      ],
    ],
  ])("warns of %j with DLC %i", (list, dlc, expected) => {
    const warnings = factionWarnings(list, dlc);
    expect(warnings).toEqual(expected);
  });
});

describe("the faction list in the address and the key", () => {
  it("sends the game's default list while the player has changed nothing", () => {
    const query = settingsQuery(DEFAULTS);
    expect(query.includes("factions")).toEqual(false);
    const line = keyLine(generatorKey({ ...DEFAULTS, dlc: CORE }));
    expect(line).toEqual(CORE_DEFAULTS.join(","));
  });

  it("carries the player's list through the address into both keys", () => {
    const factions = ["OutlanderCivil", "OutlanderCivil", "Ancients"];
    const query = settingsQuery({ ...DEFAULTS, factions });
    const read = readSettings(new URLSearchParams(query));
    expect(read.factions).toEqual(factions);
    expect(keyLine(generatorKey(read))).toEqual(factions.join(","));
    expect(keyLine(planetKey(read))).toEqual(factions.join(","));
  });

  it("keeps an emptied list empty rather than the default", () => {
    const query = settingsQuery({ ...DEFAULTS, factions: [] });
    const read = readSettings(new URLSearchParams(query));
    expect(read.factions).toEqual([]);
  });

  it("drops names the game does not have", () => {
    const read = readSettings(new URLSearchParams("factions=Pirate,Nobody"));
    expect(read.factions).toEqual(["Pirate"]);
  });

  it("puts the population slider into the globe's key", () => {
    const low = planetKey({ ...DEFAULTS, population: 0 });
    const high = planetKey({ ...DEFAULTS, population: 6 });
    expect(low === high).toEqual(false);
  });
});
