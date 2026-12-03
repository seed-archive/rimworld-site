# The raid size calculator

`/tools/raid-size`: `app/[lang]/tools/raid-size/page.tsx`, the screen `components/rimworld/ThreatsScreen.tsx`. The
game's threat points formula, ported by the RimWorld generator and run in the visitor's browser through its
WebAssembly (`threatPoints`, `threatCurve`, `threatThresholds`).

## Inputs

A React Hook Form with the colony's items, buildings and creatures wealth, colonists, the day, the difficulty
(`DIFFICULTIES`, Peaceful to Losing is fun, in the generator's order) and the storyteller (`STORYTELLERS`).
`DEFAULTS` is an example colony a few seasons in on Strive to survive (our own choice).

## Outputs

- The threat points for the colony, and for Randy the spread of a threat's points (`RANDY_LOW` to `RANDY_HIGH`,
  the game's `randomPointsFactorRange`).
- Adaptation is computed for a colony with no losses (`NO_LOSSES`, below the game's floor, so the generator takes
  the no-loss case).
- A chart of points against total wealth (`CHART_STEPS` steps up to `CHART_MIN_WEALTH` or the colony's), with
  lines at `CHART_LINES` points and ticks every `Y_TICK`.
- The thresholds (`THRESHOLDS`, in the generator's order): the points at which drop pods, mechanoids,
  infestations, ship parts, mech clusters (Royalty), sieges, sappers, breachers, problem causers (Royalty) and
  Anomaly's hate chanters, shamblers, revenant and pit gate can come, each marked with the DLC it needs.

## Limits

The formula is the game's on the ported paths; the guides that link this tool give the answers for a stated
colony in text, so they read without it.
