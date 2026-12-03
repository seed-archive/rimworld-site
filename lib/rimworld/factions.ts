import catalog from "@/lib/rimworld/factions.json";

// The world page's faction panel as the game draws it (RimWorld 1.6, the
// "Factions" box of the world page): the list the world is made with, the
// "Add..." menu, the limits that refuse an addition and the warnings under the
// list. `factions.json` is written by the RimWorld generator: every faction a
// player may configure, and for each set of DLC (a bit mask of `DLCS`) the
// menu's factions in the game's order and the game's default list.

export type FactionInfo = {
  // The game's English label and description.
  label: string;
  description: string;
  // A hidden faction does not count toward `MAX_VISIBLE_FACTIONS`.
  hidden: boolean;
  // Whether the panel lists it; the rest stay in the list unseen.
  display: boolean;
  // The most of this faction a world may hold.
  max: number;
  // The world map icon, a file in `globe/icons/`, and its default colour.
  icon: string;
  color: string;
};

export const FACTIONS: Record<string, FactionInfo> = catalog.factions;

// The most factions a world may hold that are not hidden (the game's
// `WorldFactionsUIUtility`).
export const MAX_VISIBLE_FACTIONS = 12;

// The game's default list for a set of DLC.
export function defaultFactions(dlc: number): string[] {
  return catalog.sets[dlc].defaults;
}

// The "Add..." menu's factions for a set of DLC, in the game's order.
export function menuFactions(dlc: number): string[] {
  return catalog.sets[dlc].menu;
}

// Why the panel refuses to add a faction, or null when it may be added.
export enum Refusal {
  TOTAL = "TOTAL",
  MAX = "MAX",
}

export function refusal(list: string[], def: string): Refusal | null {
  const visible = list.filter((d) => !FACTIONS[d].hidden).length;
  if (!FACTIONS[def].hidden && visible >= MAX_VISIBLE_FACTIONS) {
    return Refusal.TOTAL;
  }
  if (list.filter((d) => d === def).length >= FACTIONS[def].max) {
    return Refusal.MAX;
  }
  return null;
}

// The warnings under the panel, in the game's order.
export enum FactionWarning {
  NONE = "NONE",
  EMPIRE = "EMPIRE",
  MECHANOID = "MECHANOID",
  INSECT = "INSECT",
  ODYSSEY_MECHANOID = "ODYSSEY_MECHANOID",
  ODYSSEY_INSECT = "ODYSSEY_INSECT",
}

// The bits of Royalty and Odyssey in `Settings.dlc` (`DLCS`' order).
const ROYALTY = 1 << 0;
const ODYSSEY = 1 << 4;

export function factionWarnings(list: string[], dlc: number): FactionWarning[] {
  if (list.every((d) => FACTIONS[d].hidden)) {
    return [FactionWarning.NONE];
  }
  const out: FactionWarning[] = [];
  if (dlc & ROYALTY && !list.includes("Empire")) {
    out.push(FactionWarning.EMPIRE);
  }
  if (!list.includes("Mechanoid")) {
    out.push(FactionWarning.MECHANOID);
  }
  if (!list.includes("Insect")) {
    out.push(FactionWarning.INSECT);
  }
  if (dlc & ODYSSEY) {
    if (!list.includes("Mechanoid")) {
      out.push(FactionWarning.ODYSSEY_MECHANOID);
    }
    if (!list.includes("Insect")) {
      out.push(FactionWarning.ODYSSEY_INSECT);
    }
  }
  return out;
}
