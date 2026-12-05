# The colony map

`/tools/map`: `app/[lang]/tools/map/page.tsx`, the screen `components/rimworld/MapScreen.tsx`, drawn by the shared
flat map viewer (`@seed-archive/map/viewer`, loaded in the browser only, since Leaflet needs `window`). The map is
computed in the visitor's browser by the RimWorld generator's WebAssembly, in a worker, through the archive's one
map interface (`worlds`, `tile`, `overlay`, `places`, `point`).

## What it computes

- The settings come from the address ([settings.md](settings.md)); the map is keyed by `generatorKey`, so the
  tile and the map size choose it. A change of a field rewrites the address.
- For the chosen set of DLC the page reads two static files as TanStack Query queries, once a session
  (`setFileQuery` of `lib/rimworld/globe-sets.ts`): `public/globe/factions-<dlc>.bin` (the world's factions step,
  from which the tile's mutators come) and `public/globe/colony-<dlc>.bin` (the colony map's tables: biomes,
  mutators, ores, terrains, the ruins' buildings and floors). It hands them to the worker once a worker
  (`handOnce`; `globeFactionData`, `colonyData`).
- The worker's answers are queries too, keyed by `generatorKey`, coverage, tile and set: the tile's biome
  (`globeCell`), and the map's world, places and the tile's feature lines. The last answer stays on screen until
  the new one is in (`keepPreviousData`), so the viewer keeps its world while a new tile is computed.
- The generator then makes the map as the game does, step by step: elevation and fertility, the mutators that
  shape them, rock and roofs, ore lumps, terrain, the ruins (the simple ruins, the ancient utility building, the
  Ancient Danger's rect), the steam geysers, and after them the mechanoid remains' drop beacon, the
  ancient landing pad and the void monolith; the rock chunks and their rubble; then the snow the map starts with, at the start the game picks itself
  (the first warm twelfth: the page passes no season), and with Odyssey the thin ice on frozen water.
- `tile` returns one palette byte a cell, the terrain class or ruins (`TERRAIN_PALETTE`; thin ice is drawn as ice);
  `overlay` layer 0 marks each Ancient Danger's rect (`OVERLAYS`), layer 1 the defensible spots (`DEFENCE_LAYER`: 1
  fertile open ground in a half ring of natural rock, 2 in a nearly closed ring; how the rays are cast is the
  RimWorld generator's), layer 2 the snow (`SNOW_LAYER`: 0 none, 1 to 4 by depth, a quarter of the full depth each),
  layer 3 the rock chunks (`CHUNKS_LAYER`: 1 rock rubble, 2 a chunk);
  `places` gives the steam geysers and the temples (`PLACE_KINDS`, drawn as
  `DOTS`); `point` what a click reads (the biome among it).

## What it shows and says

- One world, the square of the map size, a cell a unit, y up as the game's z. Zoom from `MIN_ZOOM` to `MAX_ZOOM`;
  nothing is computed finer than a cell (`MAX_NATIVE_ZOOM` 0), so above it a cell stays a sharp square.
- An Ancient Danger is drawn as its empty rect: its insides (walls, caskets, loot) change from one launch of the
  game to the next on the same seed, and the page says so.
- The ruins' buildings, the drop beacon, the landing pad's beacons and the monolith's 3 × 3 are drawn as ruins.
- **Find a defensible spot**, **Snow at landing** and **Rock chunks** (each off by default): each shows its layer
  and a note under its switch (`pages.map.defenceNote`, `pages.map.snowNote`, `pages.map.chunksNote`). `VISIBLE`
  holds one visibility object for each combination of the switches (`SWITCHED`, keyed by `visibleKey`), so the
  viewer redraws only when a switch changes.

## How close it is to the game

- Under the map, the shared block `components/rimworld/GameMatch` lists every layer the map shows or leaves out
  (`COLONY_LAYERS` in `lib/rimworld/map-status.ts`) with its status (`MatchStatus`): matches the game's own saves
  (`TESTED`), computed as the game does but not yet compared (`PORTED`), drawn our own way (`LOOK`), not on the map
  yet (`OPEN`), and the game version they were checked on (`GAME_VERSION`). Messages: `pages.match.*`. The rows and
  statuses follow the RimWorld generator's own list of layers; a row changes only when that list does.
- Once the set's data is in, the page also asks the worker for the tile's feature lines (`globeTileFeatures`, the
  same lines the globe's tile pane reads; a mutator line ends with the mutator's def name). `uncheckedTile` reads
  them: a `road` line, or a mutator whose def is in `PORTED_MUTATORS` (the lake, coast, cave, standalone and
  terrain-only families, less their members already Tested). Either one puts a warning (`pages.map.unchecked.*`) in
  the panel over the map: one line for the road (the game lays roads across the map, which this map does not draw,
  and the steps after it may differ) and one a mutator, named by the game's label. A tile with neither shows none.

## Limits

- Ruins, geysers, the landing pad and the monolith equal the game's on the generator's reference maps of the
  default scenario (Crashlanded); another scenario that places the monolith itself (The Anomaly) differs.
- A geyser near an Ancient Danger may differ from the game's on some launches, since the temple's caskets, which
  the geysers keep away from, change each launch.
- The snow equals the game's on the generator's reference maps, given the same ground; it is drawn on this map's
  own ground, so it differs wherever that ground does. A start in a season the player chooses is not offered yet.
- The rock chunks equal the game's on some of the generator's reference maps, given the same ground; each formation
  draws from one stream, so a difference in the ground before them (the scenario's scattered things are not
  drawn) moves every formation after it.
