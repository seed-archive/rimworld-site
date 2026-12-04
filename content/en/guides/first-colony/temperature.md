# RimWorld temperature and weather: cold, heat, heaters and the freezer

**How cold or hot can my colonists get before it kills them, and what keeps them safe?** A colonist is comfortable from 16 to 26 °C plus whatever his clothes add, and he only starts to freeze or overheat 10 °C past that; from there the cold downs him in under a day and kills him in about a day and a third. One heater keeps a closed 7 × 7 room at 21 °C down to about −27 °C outside, and one cooler keeps a freezer of that size below zero until the outdoors pass about 35 °C.

The numbers below are for an ordinary human, clothes of normal quality and every DLC, on any difficulty: temperature works the same on all of them, and only Community builder and Peaceful switch off the extreme weather ([which events](/guides/first-colony/difficulty#your-colonists)).

## How warm does a colonist need to be?

Three lines matter, and the game shows you only the first.

- **His comfortable range**, 16 to 26 °C, widened by his clothes. Each 10 °C outside it costs mood: −4 at first, then −8, −12 and −16 from 30 °C past it.
- **The safe line**, 10 °C past the comfortable range. Beyond it hypothermia or heatstroke builds; inside it nothing builds and nothing heals. A colonist who already has hypothermia recovers only once he is back inside his comfortable range, and then fast: from unconscious to clear in about 3 hours.
- **His bed.** A colonist who sleeps below 16 °C or above 26 °C wakes with −4 for a day, whatever he wears: in bed only his body counts. With Biotech, genes that change his comfort change this line too.

So keep bedrooms between 16 and 26 °C, and let the clothes handle the work outside.

## How fast do the cold and the heat kill?

Faster the further past the safe line he stands. At the safe line itself hypothermia already runs at its slowest rate, which holds up to about 12 °C past it; heatstroke starts at half that rate and climbs with the heat.

| Past the safe line | Hypothermia: unconscious / dead | Heatstroke: unconscious / dead |
| ------------------ | ------------------------------- | ------------------------------ |
| up to 10 °C        | 20 hours / 32 hours             | 23 to 40 hours / 37 to 64 hours |
| 20 °C              | 11½ hours / 19 hours            | 11½ hours / 19 hours           |
| 30 °C              | 8 hours / 12 hours              | 8 hours / 13 hours             |
| 50 °C              | 4½ hours / 7½ hours             | —                              |

Long before he falls, it slows him: at the serious stage, which the slowest hypothermia reaches in about 11 hours, he moves 30 % slower and his hands work at half strength. From that stage on, below 0 °C, frostbite starts taking toes, fingers, ears and his nose, one bite every two hours or so, and two bites destroy a finger.

So a colonist caught outside in a hard frost has most of a working day before he is in danger, not a week. Pull everyone in when the first one shows serious hypothermia; a warm room clears it in hours, while a lost toe stays lost.

## What do clothes add?

Each piece adds its insulation to the range: cold insulation lowers the bottom, heat insulation raises the top. Quality multiplies it, from 0.8 for awful to 1.8 for legendary. What common outfits give:

| Outfit (normal quality)                                     | Comfortable    | Hypothermia below | Heatstroke above |
| ----------------------------------------------------------- | -------------- | ----------------- | ---------------- |
| Nothing                                                     | 16 to 26 °C    | 6 °C              | 36 °C            |
| Cloth shirt and pants                                       | 8 to 29 °C     | −2 °C             | 39 °C            |
| Cloth tribalwear                                            | 6 to 36 °C     | −4 °C             | 46 °C            |
| Cloth shirt and pants, cloth parka and tuque                | −37 to 29 °C   | −47 °C            | 39 °C            |
| The same with a muffalo-wool parka and tuque                | −62 to 29 °C   | −72 °C            | 39 °C            |
| Cloth shirt and pants, cloth duster and cowboy hat          | −4 to 54 °C    | −14 °C            | 64 °C            |
| The same with a devilstrand duster and cowboy hat           | −6 to 62 °C    | −16 °C            | 72 °C            |
| [Marine armour](/database/gear/armour#Apparel_PowerArmor) and helmet over cloth shirt and pants | −64 to 41 °C | −74 °C | 51 °C |

The fabric decides as much as the cut. Wool is warm and poor in heat: muffalo wool insulates 28 against cold and 12 against heat, cloth 18 and 18. Devilstrand, camel and panthera leather resist heat best among the common ones. The parka adds nothing against heat, so take it off in summer.

For a cold tile, a cloth parka and tuque on everyone who works outdoors holds off hypothermia down to about −47 °C, and wool to −72 °C; for a hot one, a duster and a cowboy hat hold off heatstroke up to 64 °C. Put your own colonist's clothes into the [colonist calculator](/tools/colonist) to read his range.

## How many heaters does a room need?

A heater pushes its heat into the room it stands in, and a room loses heat through its roof and its outer walls. A bigger room loses more through its roof for each heater, so one heater goes much further in a small room. The coldest outdoors at which one heater still holds a closed room at 21 °C:

| Room inside | Single walls in the open | Double walls | Dug into the mountain |
| ----------- | ------------------------ | ------------ | --------------------- |
| 5 × 5       | −54 °C                   | −98 °C       | below −150 °C         |
| 7 × 7       | −27 °C                   | −51 °C       | about −120 °C         |
| 10 × 10     | −9 °C                    | −21 °C       | about −73 °C          |
| 13 × 13     | +1 °C                    | −6 °C        | about −47 °C          |

These leave out the doors, which leak more each time someone walks through, so keep a margin. Two heaters double the margin.

- **The material of the wall does not matter.** Wood holds heat exactly as well as granite. What matters is a second wall: a cell of wall or rock beyond the first halves the loss through it.
- **A roof matters most.** An unroofed cell loses heat 14 times as fast as a roofed one. Overhead mountain never lets the winter in at all: it only pulls a room toward 15 °C, which is why a room dug into the rock barely needs heating.
- **A campfire heats exactly like a heater**, up to 28 °C, for 10 wood a day and no power; a torch, or with Royalty a brazier, heats a sixth as much. A tribe heats with campfires until it has [electricity](/database/colony/research#Electricity); a heater costs 175 W and a tenth of that while the room is already warm.
- **A vent** (30 steel, no power) passes air between two rooms, so one heater can warm a bedroom next to it.

In a cold biome, build bedrooms small and side by side, so they share walls, and give the colony's big rooms double outer walls. And keep a campfire with a few logs beside the electric heater: a [solar flare](/guides/first-colony/power#what-cuts-the-power) shuts every heater for up to 12 hours, long enough for the cold to down a sleeping colonist.

## Coolers and the freezer

Food never rots below 0 °C ([storing food](/guides/first-colony/food#storing-food)), so a freezer is a room a cooler holds under zero. The [cooler](/database/colony/research#AirConditioning) is set in the wall: its cold side faces into the room, its hot side out, and it loses strength as the hot side gets hotter. So vent the hot side outdoors or into a big room, never back into the house. The hottest outdoors at which one cooler holds a closed freezer at 0 °C:

| Freezer inside | Single walls in the open | Double walls | Dug into the mountain |
| -------------- | ------------------------ | ------------ | --------------------- |
| 5 × 5          | 48 °C                    | 62 °C        | 80 °C                 |
| 7 × 7          | 35 °C                    | 46 °C        | 69 °C                 |
| 10 × 10        | 24 °C                    | 32 °C        | 57 °C                 |
| 13 × 13        | 17 °C                    | 22 °C        | 49 °C                 |

A 7 × 7 freezer with single walls is fine through a mild summer and fails in a heat wave. Give it double walls, or a second cooler (that carries it to about 55 °C), or dig it into the mountain. Set the cooler a few degrees below zero, for the door.

Without power, a [passive cooler](/database/colony/research#PassiveCooler) gives about half a cooler's cold for 10 wood a day, and never cools below 17 °C: it saves a bedroom in a heat wave, never a freezer. On a tile with a winter, any roofed room left unheated is a freezer for as long as the outdoors stay below zero.

## Heat waves and cold snaps

A heat wave adds 17 °C to the outdoors, a cold snap takes 20 °C away, each reaching full strength over about 5 hours; when each can come is on [threats](/guides/raids/threats#natural-disasters).

A cold snap on a 10 °C autumn day means −10 °C, and −17 °C at night, when a day swings 7 °C either way. A colonist in shirt and pants is then 8 to 15 °C past his safe line: unconscious in 15 to 20 hours. It also kills your crops, which lose their leaves and die between −10 and −18 °C ([the growing season](/guides/first-colony/landing-site#the-growing-season)). Harvest what is close to ready, put everyone working outdoors into warm clothes, and keep the heaters fueled.

A heat wave on a 30 °C summer day means 47 °C, past the heatstroke line of a colonist in shirt and pants, and even of one in tribalwear (46 °C). Work outdoors only in a duster and a cowboy hat, cool the bedrooms, and check the freezer against the table above.

## Volcanic winter

The longest of the weather events: up to 40 days of 7 °C colder air, darker skies and half the wild animals. It sets in over most of a day. The cold is mild, but the dark is not: in daylight your outdoor crops grow at about three quarters of their speed, on top of whatever the cold takes, and the hunters find half as much. Enter it with stored food, grow under a roof with sun lamps if you can, and do not count on hunting for the duration.

## Toxic fallout

Everyone standing under open sky, colonists and animals alike, gathers about 0.4 toxic buildup a day; it kills at 1, and from 0.4 on it can bring dementia and cancer. A roof stops it entirely. Outdoors, it kills about a fifth of your exposed plants every day, nearly all of them in a long fallout, and in warm weather makes food lying in the open rot almost three times as fast. It can last up to 10½ days, and nothing regrows or wanders in while it does.

Restrict everyone to a roofed area, keep your food indoors, and send someone out only for short jobs: a full day outdoors reaches the stage that can cause dementia. The buildup wears off by only 0.08 a day, and with Biotech only while he is under a roof. Stored food carries you through it; a field outdoors does not survive it.

## Flashstorm

For about two hours, lightning strikes a circle of the map 90 to 120 cells across, mostly near its middle, about nine times; each strike sets fire within two cells. It never strikes a roofed cell, and no rain falls during it or for 12 hours after, so the fires burn until someone puts them out. Pull everyone under a roof, then send your firefighters to the strikes near your buildings and fields once it is over ([what fire does](/guides/raids/combat#what-does-fire-do-in-a-fight)).

## Drought (Odyssey)

On grassland, a drought cuts the growth of every plant to 30 %, and a greenhouse on soil is no exception: only crops in hydroponics basins and plant pots, and cave plants such as nutrifungus, grow at full speed. Lean on stored food and hydroponics until it ends ([crops](/guides/first-colony/crops#what-decides-how-fast-a-crop-grows)).

The weather is one kind of danger; what else the storyteller sends, and when, is on [threats](/guides/raids/threats).
