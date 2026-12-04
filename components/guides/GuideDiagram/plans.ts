import { GuideDiagram } from "@/lib/rimworld/guide-diagrams";

// The floor plans the guides draw, cell by cell. Each is an example that
// follows the rules its page states, never a layout the game builds; the
// numbers that are the game's are named below, with the page that states them.

// What a cell of a plan holds; a value is also its legend's message id.
export enum Tile {
  WALL = "wall",
  DOOR = "door",
  FLOOR = "floor",
  KILL_ZONE = "killZone",
  SANDBAG = "sandbag",
  TRAP = "trap",
  BUILDING = "building",
  SHOOTER = "shooter",
  MELEE = "melee",
  RAIDER = "raider",
  RAIDER_REACH = "raiderReach",
  PRISONER = "prisoner",
  BED = "bed",
  PATH = "path",
  BEAM = "beam",
  CASKET = "casket",
  CORE = "core",
  REACTOR = "reactor",
  ENGINE = "engine",
  SENSOR = "sensor",
}

// A rectangle of cells, `w` × `h` from its top-left cell (one cell when not
// given).
export interface Block {
  x: number;
  y: number;
  w?: number;
  h?: number;
  tile: Tile;
}

// Words drawn on the plan, centred on a point given in cells from the
// plan's top-left corner.
export interface Note {
  x: number;
  y: number;
  id: string;
}

// One drawing of a plan, `width` × `height` cells, with an optional title.
export interface Panel {
  title?: string;
  width: number;
  height: number;
  blocks: Block[];
  // Paths through cell centres, drawn as arrows.
  paths?: [number, number][][];
  notes?: Note[];
  // Cells where a casket's head lies, marked with a dot.
  heads?: [number, number][];
}

export interface Plan {
  panels: Panel[];
  legend: Tile[];
}

// A ring of walls round a room, its outer corners at (x, y) and
// (x + w − 1, y + h − 1), with gaps left where the doors go.
function ring(
  x: number,
  y: number,
  w: number,
  h: number,
  doors: [number, number][] = [],
): Block[] {
  const cells: [number, number][] = [];
  for (let i = 0; i < w; i += 1) {
    cells.push([x + i, y], [x + i, y + h - 1]);
  }
  for (let j = 1; j < h - 1; j += 1) {
    cells.push([x, y + j], [x + w - 1, y + j]);
  }
  const isDoor = (cx: number, cy: number) =>
    doors.some(([dx, dy]) => dx === cx && dy === cy);
  return [
    ...cells
      .filter(([cx, cy]) => !isDoor(cx, cy))
      .map(([cx, cy]) => ({ x: cx, y: cy, tile: Tile.WALL })),
    ...doors.map(([dx, dy]) => ({ x: dx, y: dy, tile: Tile.DOOR })),
  ];
}

// combat.md: a raider looks at buildings within five cells of his way.
const RAIDER_GLANCE_CELLS = 5;
// first-days.md: the first hall, 7 cells across inside, one door.
const HALL_INSIDE = 7;
// first-days.md: five colonists of a Lost Tribe.
const TRIBE_COLONISTS = 5;
// own-ship.md: each part's size in cells.
const BEAM = { w: 2, h: 6 };
const CASKET = { w: 2, h: 1 };
const COMPUTER_CORE = { w: 2, h: 2 };
const REACTOR = { w: 6, h: 7 };
const ENGINE = { w: 3, h: 4 };
const SENSOR_CLUSTER = { w: 2, h: 2 };

// The killbox: one gap in the outer wall, a corridor of bare ground behind
// it, sandbags at its end with the shooters behind them, traps in the forced
// path never side by side, and a generator out of the raiders' glance.
const KILLBOX_PATH_ROW = 7;
const killbox: Plan = {
  panels: [
    {
      width: 30,
      height: 16,
      blocks: [
        { x: 7, y: 6, w: 15, h: 3, tile: Tile.KILL_ZONE },
        ...ring(6, 0, 24, 16).filter(
          (block) => !(block.x === 6 && block.y === KILLBOX_PATH_ROW),
        ),
        { x: 7, y: 5, w: 15, tile: Tile.WALL },
        { x: 7, y: 9, w: 15, tile: Tile.WALL },
        { x: 6, y: KILLBOX_PATH_ROW, tile: Tile.TRAP },
        { x: 9, y: KILLBOX_PATH_ROW, tile: Tile.TRAP },
        { x: 22, y: 6, h: 3, tile: Tile.SANDBAG },
        { x: 23, y: 6, tile: Tile.SHOOTER },
        { x: 23, y: 7, tile: Tile.SHOOTER },
        { x: 23, y: 8, tile: Tile.SHOOTER },
        {
          x: 16,
          y: KILLBOX_PATH_ROW + RAIDER_GLANCE_CELLS,
          w: 2,
          h: 2,
          tile: Tile.BUILDING,
        },
      ],
      paths: [
        [
          [0, KILLBOX_PATH_ROW],
          [21, KILLBOX_PATH_ROW],
        ],
      ],
    },
  ],
  legend: [
    Tile.PATH,
    Tile.WALL,
    Tile.TRAP,
    Tile.KILL_ZONE,
    Tile.SANDBAG,
    Tile.SHOOTER,
    Tile.BUILDING,
  ],
};

// Holding a door: the blocker one cell inside a corridor one cell wide,
// against the same blocker in the doorway.
const doorWalls: Block[] = [
  { x: 3, y: 0, h: 3, tile: Tile.WALL },
  { x: 3, y: 4, h: 3, tile: Tile.WALL },
  { x: 4, y: 2, w: 6, tile: Tile.WALL },
  { x: 4, y: 4, w: 6, tile: Tile.WALL },
  { x: 4, y: 3, w: 6, tile: Tile.FLOOR },
];
const doorBlocker: Plan = {
  panels: [
    {
      title: "inside",
      width: 10,
      height: 7,
      blocks: [
        ...doorWalls,
        { x: 4, y: 3, tile: Tile.MELEE },
        { x: 6, y: 3, tile: Tile.SHOOTER },
        { x: 8, y: 3, tile: Tile.SHOOTER },
        { x: 3, y: 3, tile: Tile.RAIDER_REACH },
        { x: 2, y: 2, tile: Tile.RAIDER },
        { x: 2, y: 4, tile: Tile.RAIDER },
        { x: 1, y: 3, tile: Tile.RAIDER },
      ],
    },
    {
      title: "doorway",
      width: 10,
      height: 7,
      blocks: [
        ...doorWalls,
        { x: 3, y: 3, tile: Tile.MELEE },
        { x: 5, y: 3, tile: Tile.SHOOTER },
        { x: 7, y: 3, tile: Tile.SHOOTER },
        { x: 2, y: 2, tile: Tile.RAIDER_REACH },
        { x: 2, y: 3, tile: Tile.RAIDER_REACH },
        { x: 2, y: 4, tile: Tile.RAIDER_REACH },
        { x: 1, y: 3, tile: Tile.RAIDER },
      ],
    },
  ],
  legend: [
    Tile.WALL,
    Tile.FLOOR,
    Tile.MELEE,
    Tile.SHOOTER,
    Tile.RAIDER_REACH,
    Tile.RAIDER,
  ],
};

// Five prisoners, one door each: one cell, five cells side by side, five
// cells more than 20 cells apart (captives.md).
const sideBySide = [0, 2, 4, 6, 8];
const farApart = [0, 10, 20, 30, 40];
const prisonLayouts: Plan = {
  panels: [
    {
      title: "one",
      width: 7,
      height: 6,
      blocks: [
        { x: 1, y: 1, w: 5, h: 4, tile: Tile.FLOOR },
        ...ring(0, 0, 7, 6, [[3, 5]]),
        { x: 1, y: 1, tile: Tile.PRISONER },
        { x: 3, y: 1, tile: Tile.PRISONER },
        { x: 5, y: 1, tile: Tile.PRISONER },
        { x: 2, y: 3, tile: Tile.PRISONER },
        { x: 4, y: 3, tile: Tile.PRISONER },
      ],
    },
    {
      title: "sideBySide",
      width: 11,
      height: 4,
      blocks: sideBySide.flatMap((x) => [
        { x: x + 1, y: 1, h: 2, tile: Tile.FLOOR },
        ...ring(x, 0, 3, 4, [[x + 1, 3]]),
        { x: x + 1, y: 1, tile: Tile.PRISONER },
      ]),
    },
    {
      title: "apart",
      width: 43,
      height: 4,
      blocks: farApart.flatMap((x) => [
        { x: x + 1, y: 1, h: 2, tile: Tile.FLOOR },
        ...ring(x, 0, 3, 4, [[x + 1, 3]]),
        { x: x + 1, y: 1, tile: Tile.PRISONER },
      ]),
      // Between two cells, not to scale: the words give the distance.
      notes: farApart
        .slice(1)
        .map((x) => ({ x: x - 3.5, y: 2, id: "farther" })),
    },
  ],
  legend: [Tile.WALL, Tile.DOOR, Tile.PRISONER],
};

// The first hall: one room 7 cells across inside, one door, a bed or a
// bedroll for each of five.
const HALL_OUTSIDE = HALL_INSIDE + 2;
const firstHall: Plan = {
  panels: [
    {
      width: HALL_OUTSIDE,
      height: HALL_OUTSIDE,
      blocks: [
        { x: 1, y: 1, w: HALL_INSIDE, h: HALL_INSIDE, tile: Tile.FLOOR },
        ...ring(0, 0, HALL_OUTSIDE, HALL_OUTSIDE, [
          [(HALL_OUTSIDE - 1) / 2, HALL_OUTSIDE - 1],
        ]),
        ...Array.from({ length: TRIBE_COLONISTS }, (_, at) => ({
          x: 1 + at,
          y: 1,
          h: 2,
          tile: Tile.BED,
        })),
      ],
    },
  ],
  legend: [Tile.FLOOR, Tile.WALL, Tile.DOOR, Tile.BED],
};

// The smallest ship: one of each part and three engines, every part joined
// edge to edge, the casket's head against the beam.
const smallestShip: Plan = {
  panels: [
    {
      width: 10,
      height: 11,
      blocks: [
        { x: 0, y: 0, ...REACTOR, tile: Tile.REACTOR },
        { x: 6, y: 0, ...BEAM, tile: Tile.BEAM },
        { x: 8, y: 0, ...CASKET, tile: Tile.CASKET },
        { x: 8, y: 2, ...COMPUTER_CORE, tile: Tile.CORE },
        { x: 8, y: 4, ...SENSOR_CLUSTER, tile: Tile.SENSOR },
        { x: 0, y: 7, ...ENGINE, tile: Tile.ENGINE },
        { x: 3, y: 7, ...ENGINE, tile: Tile.ENGINE },
        { x: 6, y: 7, ...ENGINE, tile: Tile.ENGINE },
      ],
      heads: [[8, 0]],
    },
  ],
  legend: [
    Tile.BEAM,
    Tile.CASKET,
    Tile.CORE,
    Tile.REACTOR,
    Tile.ENGINE,
    Tile.SENSOR,
  ],
};

export const PLANS: Partial<Record<GuideDiagram, Plan>> = {
  [GuideDiagram.KILLBOX]: killbox,
  [GuideDiagram.DOOR_BLOCKER]: doorBlocker,
  [GuideDiagram.PRISON_LAYOUTS]: prisonLayouts,
  [GuideDiagram.FIRST_HALL]: firstHall,
  [GuideDiagram.SMALLEST_SHIP]: smallestShip,
};
