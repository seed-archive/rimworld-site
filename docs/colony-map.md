# The colony map

`/tools/map`: `app/[lang]/tools/map/page.tsx`, the screen `components/rimworld/MapScreen.tsx`, drawn by the shared
flat map viewer (`@seed-archive/map/viewer`, loaded in the browser only, since Leaflet needs `window`). The map is
computed in the visitor's browser by the RimWorld generator's WebAssembly, in a worker, through the archive's one
map interface (`worlds`, `tile`, `overlay`, `places`, `point`).

## What it computes

- The settings come from the address ([settings.md](settings.md)); the map is keyed by `generatorKey`, so the
  tile and the map size choose it. A change of a field rewrites the address.
- For the chosen set of DLC the page fetches two static files once, `public/globe/factions-<dlc>.bin` (the world's
  factions step, from which the tile's mutators come) and `public/globe/colony-<dlc>.bin` (the colony map's
  tables: biomes, mutators, ores, terrains, the ruins' buildings and floors), and hands them to the worker
  (`globeFactionData`, `colonyData`).
- The generator then makes the map as the game does, step by step: elevation and fertility, the mutators that
  shape them, rock and roofs, ore lumps, terrain, the ruins (the simple ruins, the ancient utility building, the
  Ancient Danger's rect), the steam geysers, and after them the mechanoid remains' drop beacon, the
  ancient landing pad and the void monolith.
- `tile` returns one palette byte a cell, the terrain class or ruins (`TERRAIN_PALETTE`); `overlay` layer 0 marks
  each Ancient Danger's rect (`OVERLAYS`), layer 1 the defensible spots (`DEFENCE_LAYER`: 1 fertile open ground in a
  half ring of natural rock, 2 in a nearly closed ring; how the rays are cast is the RimWorld generator's); `places` gives the steam geysers and the temples (`PLACE_KINDS`, drawn as
  `DOTS`); `point` what a click reads (the biome among it).

## What it shows and says

- One world, the square of the map size, a cell a unit, y up as the game's z. Zoom from `MIN_ZOOM` to `MAX_ZOOM`;
  nothing is computed finer than a cell (`MAX_NATIVE_ZOOM` 0), so above it a cell stays a sharp square.
- An Ancient Danger is drawn as its empty rect: its insides (walls, caskets, loot) change from one launch of the
  game to the next on the same seed, and the page says so.
- The ruins' buildings, the drop beacon, the landing pad's beacons and the monolith's 3 × 3 are drawn as ruins.
- **Find a defensible spot** (off by default): shows the defensible layer (`WITH_DEFENCE` / `WITHOUT_DEFENCE`
  visibility) and a note under the switch on what the two blues mean (`pages.map.defenceNote`).

## Limits

- Ruins, geysers, the landing pad and the monolith equal the game's on the generator's reference maps of the
  default scenario (Crashlanded); another scenario that places the monolith itself (The Anomaly) differs.
- A geyser near an Ancient Danger may differ from the game's on some launches, since the temple's caskets, which
  the geysers keep away from, change each launch.
