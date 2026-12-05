# The planet page

`/tools/globe`: `app/[lang]/tools/globe/page.tsx`, the screen `components/rimworld/GlobeScreen.tsx`, the tile card
`components/rimworld/TilePane.tsx` and `TileDetails.tsx`. The planet is drawn by the shared globe packages
(`@seed-archive/globe` with its cells plugin); everything on it is computed in the visitor's browser by the RimWorld
generator's WebAssembly (`public/wasm/`), in a worker.

## What it computes and when

- The settings come from the address ([settings.md](settings.md)); the planet is keyed by `planetKey`, so picking
  another tile recomputes nothing but the tile.
- Every answer of the worker, and the static file below, is a TanStack Query query (the `react` rule → Server
  data), keyed by what it is computed from (`["globe", <call>, planetKey, coverage, …]`). The generator is a pure
  function of the key, so a cached answer holds for a new worker. The ground's layers, the rivers, the hills and the
  hovered tile keep their last answer on screen until the new one is in (`keepPreviousData`); the settlements, the
  good start layer and the picked tile show only their own key's answer.
- The ground: the generator's cells (`grid` from the coverage), the ground colours, the depth layer
  (`DEPTH_LAYER`: water darkens over `DEPTH_BANDS` bands to `DEPTH_MAX_ALPHA`) and the pollution layer
  (`POLLUTION_LAYER`, Biotech, `POLLUTION_BANDS` bands).
- Rivers: `globeLines`, drawn as lines through the tile centres in the shallow water's colour with no outline
  (`RIVER_WIDTHS`, `NARROW`, `BANK`; a mouth from the coastline, `MOUTH_FLARE`).
- Settlements, roads and landmarks need the factions' tables of the chosen set of DLC: the page reads
  `public/globe/factions-<dlc>.bin` as a query once a session (`setFileQuery` of `lib/rimworld/globe-sets.ts`; a
  failed response is an error, not data). It hands the file to the worker once a worker (`handOnce`,
  `globeFactionData`), inside every query whose answer needs it; then
  `globeTowns`, `globeTownNames`, `globeFactions`, `globeRoads` (the game's road layers, order and colours, each
  road at the game's widths, `ROAD_VISIBLE` of it shown), `globeLandmarkSprites` and `globeLandmarkMasks`
  (Odyssey's landmarks as pictures), `globeOrbitTowns` and `globeOrbitNames` (Odyssey's orbit stations), and
  `globeWorldFeatures` (the world's named features: islands, seas, oceans, bays, mountain ranges and biome regions,
  as the game names them; one line each, kind, name, latitude, longitude, span in tiles). Each feature is a marker
  of layer `FEATURES_ID`: its name centred on the point, not interactive, its font from `FEATURE_LABEL_MIN` growing
  by `FEATURE_LABEL_PER_TILE` a tile of span up to `FEATURE_LABEL_MAX`; the name is escaped before it goes into the
  marker's HTML.
- The tile under the pointer or picked: `globeTileFeatures` (its mutators, landmark and the labels the card shows).

## What the visitor switches

- **Our art or the game's** (`ownArt`): the hill sprites, the landmarks' pictures and the like, the game's (© Ludeon
  Studios, from the generator) or our own in the same layout. One switch for all of them.
- **Feature names** (`featureNames`, on by default, as the game shows them): the named features' labels; hidden in
  the orbit view, as the game hides the surface's.
- **Day and night** (`dayNight`, off by default): the sun stands at noon over the picked tile on day 0, at the
  game's latitude for that day (`SUN_LATITUDE`); without it the light rides with the camera.
- **Find a good start** (`goodStart`, off by default): once the settlements and roads are in, the page asks the
  worker for `globeColors` layer `GOOD_START_LAYER` and draws it with `GOOD_START_PALETTE`: amber (1) on or beside a
  road network that reaches a town of every faction trading with the player from the first day (a civil outlander
  union, a gentle tribe, a nudist tribe; whichever the world has), green (2) the same with large hills or mountains
  within two tiles. Which factions and how the networks are found is the RimWorld generator's. The layer is kept
  with the world it was computed for, so a changed world never shows the old one. A note under the switch says what
  the colours mean (`pages.globe.goodStartNote`).
- **The orbit**: zooming out past `ORBIT_FROM` radii shows Odyssey's stations at `ORBIT_ALTITUDE` and hides the
  surface's settlements; zooming back in past `SURFACE_BELOW` returns to the surface, as the game switches its
  layers by zoom.
- Development-mode choices (`dev`): the coverages and map sizes only the game's development mode offers.

## The tile card

A dark pane over the globe, as the game's world inspector (`WorldInspectPane`): the tile's biome, hills, terrain,
rainfall, temperatures, growing period, stones, roads (in the game's priority order), pollution (in the game's
description steps), movement difficulty with winter's addition, diseases' frequency, the landmark and its
mutators. Its Terrain and Planet tabs open above it as the game's do. Water tiles have no colony map and no stones.
Picking a tile writes it into the address and opens the way to the colony map ([colony-map.md](colony-map.md)).

## How close it is to the game

Under the settings, the shared block `components/rimworld/GameMatch` lists every layer of the surface and of
Odyssey's orbit (`GLOBE_LAYERS` in `lib/rimworld/map-status.ts`) with its status (`MatchStatus`: `TESTED` matches the
game's own saves, `PORTED` computed as the game does but not yet compared, `LOOK` drawn our own way, `OPEN` not on
the map yet) and the game version they were checked on (`GAME_VERSION`). The rows and statuses follow the RimWorld
generator's own list of layers; a row changes only when that list does. Under the list, `pages.match.firstWorld`
says the planet is the first world of a fresh game run: the game keeps some noise from the first world it makes, so
a second world made in the same run can differ. Messages: `pages.match.*`.

## Limits

- The generator gives settlements and roads for every set of DLC (`FACTION_SETS`, all 32), Tested against saves of
  the game with Core alone, Core with each of Royalty, Biotech, Anomaly and Odyssey, and all five.
- The first thing ID of a game is not from the seed (the game's counter runs across the game); the page starts it
  at 0, a fresh game's first world.
