// How close the globe and the colony map are to the game: one row a layer the
// page shows, with its status. It follows the RimWorld generator's own list of
// layers and their confidence; change a row here only when that list changes.

// The game version every status was checked on (the RimWorld generator's).
export const GAME_VERSION = "1.6";

export enum MatchStatus {
  // Equal to the game's own saves.
  TESTED = "TESTED",
  // Computed as the game computes it, not yet compared with a save.
  PORTED = "PORTED",
  // Drawn our own way, not the game's data.
  LOOK = "LOOK",
  // Not on the map yet.
  OPEN = "OPEN",
}

export interface MapLayer {
  // The message `pages.match.layers.<id>`.
  id: string;
  status: MatchStatus;
}

// The globe: the surface, then Odyssey's orbit.
export const GLOBE_LAYERS: MapLayer[] = [
  { id: "globeGrid", status: MatchStatus.TESTED },
  { id: "globeClimate", status: MatchStatus.TESTED },
  { id: "globeRivers", status: MatchStatus.TESTED },
  { id: "globeRoads", status: MatchStatus.TESTED },
  { id: "globePollution", status: MatchStatus.TESTED },
  { id: "globeFactions", status: MatchStatus.TESTED },
  { id: "globeLandmarks", status: MatchStatus.TESTED },
  { id: "globeNames", status: MatchStatus.TESTED },
  { id: "globeTileLabels", status: MatchStatus.PORTED },
  { id: "globeHills", status: MatchStatus.PORTED },
  { id: "globeRiverLines", status: MatchStatus.LOOK },
  { id: "globeColours", status: MatchStatus.LOOK },
  { id: "orbitStationsHalf", status: MatchStatus.TESTED },
  { id: "orbitStationsOther", status: MatchStatus.PORTED },
  { id: "orbitSwitch", status: MatchStatus.LOOK },
];

// The colony map, in the game's order of steps.
export const COLONY_LAYERS: MapLayer[] = [
  { id: "mapGround", status: MatchStatus.TESTED },
  { id: "mapRock", status: MatchStatus.TESTED },
  { id: "mapFeaturesTested", status: MatchStatus.TESTED },
  { id: "mapFeaturesPorted", status: MatchStatus.PORTED },
  { id: "mapRivers", status: MatchStatus.TESTED },
  { id: "mapRuins", status: MatchStatus.TESTED },
  { id: "mapGeysers", status: MatchStatus.TESTED },
  { id: "mapChunks", status: MatchStatus.TESTED },
  { id: "mapSnow", status: MatchStatus.TESTED },
  { id: "mapLargeSizes", status: MatchStatus.PORTED },
  { id: "mapDefence", status: MatchStatus.LOOK },
  { id: "mapRoads", status: MatchStatus.OPEN },
  { id: "mapLife", status: MatchStatus.OPEN },
];

// The tile mutators (by the game's def name) that shape the colony map as the
// game does but are not yet compared with a save: the lake, coast, cave,
// standalone and terrain-only families, less their members already Tested.
export const PORTED_MUTATORS = new Set([
  // The lake family.
  "Lake",
  "LakeWithIsland",
  "LakeWithIslands",
  "Pond",
  "Oasis",
  "DryLake",
  "ToxicLake",
  "Basin",
  // The coast family.
  "Archipelago",
  "CoastalAtoll",
  "Cove",
  "Iceberg",
  "Peninsula",
  // The cave family.
  "Cavern",
  "CaveLakes",
  "IceCaves",
  "LavaCaves",
  "UndergroundCave",
  // The standalone mutators.
  "Chasm",
  "Crevasse",
  "Hollow",
  "HotSprings",
  "LavaCrater",
  "Plateau",
  "TerraformingScar",
  // The terrain-only mutators.
  "Dunes",
  "IceDunes",
  "Wetland",
]);

export interface UncheckedTile {
  // A road crosses the tile: the game lays it across the map, which the map
  // does not draw yet, and the steps after it may differ.
  road: boolean;
  // The game's labels of the tile's mutators that are only Ported.
  mutators: string[];
}

// What makes a tile's colony map not yet checked against the game, from the
// tile's feature lines (`mutator label description def`, `road def`).
export function uncheckedTile(rows: string[][]): UncheckedTile {
  return {
    road: rows.some((r) => r[0] === "road"),
    mutators: rows
      .filter((r) => r[0] === "mutator" && PORTED_MUTATORS.has(r[3]))
      .map((r) => r[1]),
  };
}
