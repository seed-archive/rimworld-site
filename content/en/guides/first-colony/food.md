# RimWorld food: how much to grow, what to cook, and how to stop food poisoning

**How big a farm do I need, what should my cook make, and why do my colonists keep getting food poisoning?** An adult eats 1.6 nutrition a day. Cooked into simple or fine meals that is about 16 tiles of rice for each colonist at full growth; eaten raw, 29. Food poisoning comes from two rolls when a meal is cooked, the kitchen's dirt and the cook's skill, and a clean kitchen with a good cook brings it down to one meal in a thousand, never to zero; raw food carries its own 2 %.

## How much to grow

A fed adult loses 1.6 nutrition a day. A hungry one loses it half as fast, which is why a short famine looks gentler than it is. Children eat less: 1.28 a day for a child, 1.44 for a pre-teenager, 0.2 for a baby.

Plants grow only from 6:00 to 19:00, so a crop's growing days stretch to almost twice as many calendar days. At full growth rate (rich enough soil, warm, lit), the staple crops give nearly the same food per tile:

| Crop         | Days from sowing to harvest | Nutrition per tile a day | On poor soil                                                                                                           |
| ------------ | --------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Rice         | 5.5                         | 0.055                    | loses fully                                                                                                            |
| Corn         | 20.5                        | 0.054                    | loses fully                                                                                                            |
| Potatoes     | 10.5                        | 0.052                    | loses only 40 % as much                                                                                                |
| Strawberries | 8.4                         | 0.048                    | loses fully; can be eaten raw without the raw-food penalty, though still with 2 % poisoning, but needs Plants 5 to sow |

Corn ties with rice and potatoes per tile; what it saves is sowings, since it needs the fewest.

What you cook decides how many tiles a colonist needs, at full growth all year:

| Eaten as             | Raw food a colonist a day | Rice tiles a colonist |
| -------------------- | ------------------------- | --------------------- |
| Raw                  | 1.6                       | 29                    |
| Simple or fine meals | 0.89                      | 16                    |
| Nutrient paste       | 0.53                      | 10                    |

A season that does not last the whole year needs the winter's food grown and stored in summer: if your [crops grow half the year](/guides/first-colony/landing-site#the-growing-season), plant twice the tiles. The difficulty scales every harvest too, ×0.8 on Losing is fun and ×1.2 on Community builder ([difficulty](/guides/first-colony/difficulty#harvests-research-and-trade)). Blight, a cold snap and a clumsy harvester cut into it too, so plan above these numbers.

## What to cook

Only what your colony can make day after day counts here. Every meal below is cooked from what you grow, raise and hunt.

<!-- widget:meals -->

| Meal                                 | Takes                                 | Gives | Cook needs                 | Work (as the bill shows it) | Mood          |
| ------------------------------------ | ------------------------------------- | ----- | -------------------------- | --------------------------- | ------------- |
| Simple meal                          | 0.5 of any raw food                   | 0.9   | campfire or stove          | 5                           | —             |
| Fine meal                            | 0.25 meat, milk or eggs + 0.25 plants | 0.9   | stove, Cooking 6           | 8                           | +5 for a day  |
| Fine meal, vegetarian or carnivore   | 0.75 of one kind                      | 0.9   | stove, Cooking 6           | 8                           | +5 for a day  |
| Lavish meal                          | 0.5 meat, milk or eggs + 0.5 plants   | 1.0   | stove, Cooking 8           | 14                          | +12 for a day |
| Lavish meal, vegetarian or carnivore | 1.25 of one kind                      | 1.0   | stove, Cooking 8           | 14                          | +12 for a day |
| Nutrient paste                       | 0.3 from the hoppers                  | 0.9   | powered dispenser, no cook | —                           | −4 for a day  |
| Packaged survival meal               | 0.3 + 0.3                             | 0.9   | stove, Cooking 8           | 8                           | —             |
| Pemmican (16 a batch)                | 0.25 + 0.25                           | 0.8   | campfire or stove          | 12 a batch                  | —             |

Every recipe, with its stations and ingredients, is on [cooking](/tools/recipes/cooking); every food item on [food](/database/colony/food).

Eating raw costs −7 mood for a day, eating without a table −3; both stack on top of any meal.

- **Simple meals** are the floor: they turn half a meal's worth of anything into a full one and need no skill.
- **Fine meals** cost exactly as much food as simple ones once you have meat, milk or eggs for half of them. The +5 is free mood for a cook of 6; the one-kind versions, for Ideology's vegetarian or carnivore precepts, cost half as much food again.
- **Lavish meals** cost almost twice the food of a simple meal, and the one-kind versions more than twice: for a colony of ten, the difference is about 130 more rice tiles, or the same in meat. Use them when mood is what is breaking your colonists, not as the everyday meal.
- **Nutrient paste** feeds the most people from the least food and needs no cook at all, at −4 mood each meal. It is the meal for prisoners, for a colony that has run short, and for a colony too small to spare a cook.
- **Survival meals and pemmican** are for travel: they keep for a long time (below). Pemmican can be cooked on a campfire with no skill.

The bill screen shows work in the units of the table, and a cook at normal speed does 1,000 of them in a full day before walking and hauling. Feeding one colonist takes about 9 of them a day in simple meals, 13 in fine and 21 in lavish, so feeding ten colonists simple meals takes about a tenth of one cook's day, and lavish meals about a fifth.

## Food poisoning

When a meal is cooked, the game rolls twice:

1. **The kitchen.** A room of cleanliness −2 or better adds nothing. Below that the chance rises to 2.5 % at −3.5 and 5 % at −5; cooking outdoors is 2 %. Keep the floor clean, and keep anything that makes filth, such as a butchering table, out of it or cleaned after.
2. **The cook.** By Cooking skill: 5 % at 0, 3 % at 2, 1 % at 5, 0.25 % at 7, 0.15 % at 8, and 0.1 % from 9 up. Above 9 the chance does not fall any further.

The difficulty then multiplies the chance, ×0.3 on Peaceful to ×1.2 on Losing is fun ([difficulty](/guides/first-colony/difficulty#your-colonists)).

Raw food is never cooked, so it skips both rolls but carries its own chance: 2 % each time a colonist eats raw crops, berries, meat, milk, eggs, insect jelly or kibble, twenty times the best kitchen's.

A poisoned meal does not stay one meal: when stacks merge, the poison becomes a share of the whole stack, so a single bad meal makes every meal in its stack a little dangerous. That is why poisoning seems to come in streaks.

The nutrient paste dispenser makes its meals without either roll: paste is never poisoned when it is made.

## Storing food

Food rots at full speed from 10 °C up, slower as it cools, and **not at all below 0 °C**. A freezer only has to stay under zero ([how many coolers it takes](/guides/first-colony/temperature#coolers-and-the-freezer)); going colder only buys room for the heat that comes in each time the door opens.

At full rotting speed meals last 4 days and nutrient paste less than one, which is why a dispenser makes its paste only when someone eats. Pemmican lasts 70 days, hay 60, and packaged survival meals and kibble never rot; left outdoors they still wear away.

## Food you cannot make

Chocolate has no recipe: colonists eat it for recreation, not as food, and it gives only 0.1 nutrition. Insect jelly comes only from insect hives, hemogen packs (Biotech) only by drawing a person's blood in surgery, and anything else only from traders and ruins. They are welcome when you find them; no food plan rests on them.

Once the colony eats, the storyteller starts to test it: what comes, when, and what each threat needs from you is in the [threats guide](/guides/raids/threats).
