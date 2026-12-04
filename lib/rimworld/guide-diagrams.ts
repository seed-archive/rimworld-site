// The guides' diagrams (docs/guides.md → Diagrams): drawings a guide or quest
// page places by the same mark as a chart, `<!-- widget:KEY -->`. Each key is
// drawn by `components/guides/GuideDiagram`; every word is a message under
// `archive.guideDiagram.<key>`. Every number a diagram shows is one its page
// already states.
export enum GuideDiagram {
  KILLBOX = "killbox",
  DOOR_BLOCKER = "doorBlocker",
  HIVE_ZONE = "hiveZone",
  PRISON_LAYOUTS = "prisonLayouts",
  FIRST_HALL = "firstHall",
  SMALLEST_SHIP = "smallestShip",
  GRAVCORE_CHAIN = "gravcoreChain",
  ARCHONEXUS_MOVES = "archonexusMoves",
  MONOLITH_TIMELINE = "monolithTimeline",
  ROYAL_ASCENT_TIMELINE = "royalAscentTimeline",
}

// The diagrams that draw a floor plan: each is an example the page's rules
// allow, never a layout the game itself builds, and says so.
export const PLAN_DIAGRAMS = [
  GuideDiagram.KILLBOX,
  GuideDiagram.DOOR_BLOCKER,
  GuideDiagram.HIVE_ZONE,
  GuideDiagram.PRISON_LAYOUTS,
  GuideDiagram.FIRST_HALL,
  GuideDiagram.SMALLEST_SHIP,
];

const DIAGRAM_KEYS = new Set<string>(Object.values(GuideDiagram));

export const isGuideDiagram = (key: string): key is GuideDiagram =>
  DIAGRAM_KEYS.has(key);

export const diagramMessage = (key: string, id: string) =>
  `archive.guideDiagram.${key}.${id}`;
