# The faction panel

The world page's "Factions" box as the game draws it, on the planet page: `FactionsField` in
`components/rimworld/SettingsFields.tsx`, the rules in `lib/rimworld/factions.ts`, the data in
`lib/rimworld/factions.json` (written by the RimWorld generator).

## The data

`factions.json` holds every faction a player may configure (`FACTIONS`: label, description, icon, colour, whether
it is hidden, the most of it a world may hold), and for each set of DLC (a bit mask of `DLCS`) the "Add..." menu's
factions in the game's order and the game's default list.

## What the panel does

- The list is the player's (`Settings.factions`) or, while the player has changed nothing, the game's default for
  the chosen DLC (`defaultFactions`). Factions the game does not show stay in the list unseen.
- Each row has a remove button; "Add..." opens the menu of the DLC's factions (`menuFactions`), each with how
  many the list holds, or why it is refused (`refusal`):
  - `TOTAL`: the list already holds `MAX_VISIBLE_FACTIONS` factions that are not hidden (a hidden one is never
    refused for this);
  - `MAX`: the list already holds that faction's own maximum (one Empire; outlander unions may repeat).
- Under the list, the game's warnings in its order (`factionWarnings`): no visible faction at all; no Empire with
  Royalty; no mechanoids; no insects; and Odyssey's two warnings for mechanoids and insects.
- The list goes into the address and both generator keys ([settings.md](settings.md)), so the planet's
  settlements and roads follow it.

## Tests

`test/factions.test.ts` → "the faction panel": the default list of the chosen DLC; only the menu's factions are
offered; a second Empire is refused, a second outlander union is not; a visible faction past the limit is
refused, a hidden one never.
