import { describe, expect, it } from "vitest";
import { flattenMessages } from "@seed-archive/ui/localization";

import en from "@/lib/i18n/en.json";
import {
  COLONY_LAYERS,
  GLOBE_LAYERS,
  MatchStatus,
  uncheckedTile,
} from "@/lib/rimworld/map-status";

// A tile's feature lines as the generator gives them: `mutator label
// description def`, `road def`.
const MOUNTAIN = ["mutator", "mountain", "A mountain.", "Mountain"];
const LAKE = ["mutator", "lake", "A lake lies here.", "Lake"];
const DUNES = ["mutator", "dunes", "Sand dunes cover this tile.", "Dunes"];
const ROAD = ["road", "DirtRoad"];
const BIOME = ["biome", "temperate forest", "A forest.", "1"];

describe("the matches-the-game block", () => {
  const flat = flattenMessages(en);

  it("names every layer and status in the messages", () => {
    const ids = [
      ...[...GLOBE_LAYERS, ...COLONY_LAYERS].map(
        (l) => `pages.match.layers.${l.id}`,
      ),
      ...Object.values(MatchStatus).map((s) => `pages.match.status.${s}`),
    ];
    const missing = ids.filter((id) => !(id in flat));
    expect(missing).toEqual([]);
  });

  it("keeps each layer once", () => {
    const ids = [...GLOBE_LAYERS, ...COLONY_LAYERS].map((l) => l.id);
    expect(new Set(ids).size).toEqual(ids.length);
  });
});

describe("a tile not yet checked against the game", () => {
  it("is checked when it has neither a road nor an untested feature", () => {
    const unchecked = uncheckedTile([BIOME, MOUNTAIN]);
    expect(unchecked).toEqual({ road: false, mutators: [] });
  });

  it("names a road", () => {
    const unchecked = uncheckedTile([BIOME, ROAD]);
    expect(unchecked.road).toEqual(true);
  });

  it("names only the features that are not yet compared, by their labels", () => {
    const unchecked = uncheckedTile([MOUNTAIN, LAKE, DUNES]);
    expect(unchecked.mutators).toEqual(["lake", "dunes"]);
  });

  it("reads the feature's def, not its label", () => {
    // A Tested feature whose label reads like an untested one's def.
    const unchecked = uncheckedTile([["mutator", "Lake", "", "Lakeshore"]]);
    expect(unchecked.mutators).toEqual([]);
  });
});
