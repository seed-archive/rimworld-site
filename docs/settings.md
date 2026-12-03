# The game settings, their address and the generator's key

`lib/rimworld/settings.ts`, the fields in `components/rimworld/SettingsFields.tsx`.

## What a player chooses

`Settings` holds what the game lets a player choose for a world and its colony map, with the game's own values
and defaults:

- the world page: the seed, the globe coverage (`COVERAGES`; `DEV_COVERAGES` only in the game's development
  mode), the seven-step sliders rainfall, temperature, population and landmarks (`SLIDER_STEPS`, the normal
  `SLIDER_NORMAL`), and pollution in steps of `POLLUTION_STEP` (Biotech);
- the DLC the world is made with, one bit each in `DLCS`' order (`ALL_DLC` all five);
- the faction list (the world page's panel, [faction-panel.md](faction-panel.md)): the factions' def names in
  order, or `null` for the game's default list of the chosen DLC;
- the new game's advanced settings: the map size (`MAP_SIZES`, `DEV_MAP_SIZES` in development mode; past
  `LARGE_MAP` the game warns) and the starting season (`SEASONS`);
- the tile settled, `null` until one is picked on the globe.

`DEFAULTS` are the game's defaults. The fields are React Hook Form controls; a change rewrites the address.

## The address

`settingsQuery` writes only what differs from the default (the seed always), so a shared link is short;
`readSettings` reads it back, a missing value taking the default. An unknown season falls back to the default; a
faction name the game does not have is dropped; an empty `factions` stays an empty list, not the default.

## The generator's key

The WebAssembly takes the settings as one text, one setting a line, in the order the generator reads them:

- `generatorKey`: seed, coverage, temperature, rainfall, population, landmarks, pollution, tile (0 when none),
  map size, DLC mask, faction list joined by commas (the player's, or the game's default for the DLC);
- `planetKey`: the same with the tile and map size empty, so every tile picked shares one planet: the globe
  computes the planet and its settlements once per `planetKey` and the tile's map per `generatorKey`.

`WASM_PATH` is the generator's glue under `public/wasm/`.

## Tests

`test/factions.test.ts` → "the faction list in the address and the key": the default list goes out while the
player has changed nothing; the player's list goes through the address into both keys; an emptied list stays
empty; unknown names are dropped; the population slider reaches the globe's key.
