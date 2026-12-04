# RimWorld power: every generator, what it costs, and what cuts it

**Which power source should I build, and how do I keep the lights on?** Every generator you can build costs something: wood or chemfuel every day, a special spot on the map (a steam geyser, a river), the weather, or pollution. Only a few found items run on nothing, and even they go dark in a solar flare, which no building can stop.

## What each generator costs you

| Generator          | Power                             | What it needs                                                                        | Built from                                                                                  |
| ------------------ | --------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Wood-fired         | 1,000 W                           | 22 logs a day                                                                        | 100 steel, 2 components; [Electricity](/database/colony/research#Electricity)               |
| Chemfuel           | 1,000 W                           | 4.5 chemfuel a day                                                                   | 100 steel, 3 components; [Electricity](/database/colony/research#Electricity)               |
| Solar panel (4×4)  | up to 1,700 W                     | daylight on its whole roofless face: nothing at night, less in an eclipse            | 100 steel, 3 components; [Solar panels](/database/colony/research#SolarPanels)              |
| Wind turbine (7×2) | 2,300 W × the wind, up to 3,450 W | a clear strip in front and behind: each blocked cell takes a fifth; nothing in orbit | 100 steel, 2 components; [Electricity](/database/colony/research#Electricity)               |
| Geothermal (6×6)   | 3,600 W                           | a steam geyser to stand on                                                           | 340 steel, 8 components; [Geothermal power](/database/colony/research#GeothermalPower)      |
| Watermill (5×6)    | 1,100 W                           | a river                                                                              | 280 wood, 80 steel, 3 components; [Watermill](/database/colony/research#WatermillGenerator) |
| Toxifier (Biotech) | 1,400 W                           | it pollutes 6 cells within 27 every 3 days ([pollution](/guides/biotech/pollution))  | 125 steel, 3 components; [Toxifier generator](/database/colony/research#ToxifierGenerator)  |

A geyser is the best deal on the map: the most power of any generator, for nothing once it is built. Wind comes close to it in a strong wind but swings with the weather: rain, snow, storms and windy days make the wind half again as strong, while fog and the gray pall halve it. Solar gives nothing at night, so both need batteries to carry you through. The two fuel burners are the steadiest and the hungriest: a wood-fired generator burns 22 logs every day.

So make your first generator a wind turbine, not a wood-fired one: the same 100 steel and 2 components, no fuel, and 2,300 W times the wind against the burner's steady 1,000. The 22 logs a day come to about 660 a month, some two dozen full-grown poplars, which a grassland or a desert cannot keep up for long; save the wood burner for a forest tile, or for a backup that runs only when the wind drops.

## Power that runs on nothing

Three things make power with no fuel and no special place. None can be built from scratch; each comes from somewhere else, and each is worth carrying from colony to colony.

- **Vanometric power cell**, 1,000 W. A quest reward, an exotic trader's stock, or loot from an [ancient complex](/quests/loot/ancient-complex) or a high-value crate. It never runs out and never breaks: the best thing to put a colony's critical machines on.
- **Unstable power cell** (Royalty), 400 W. One of the good parts a [mech cluster](/guides/raids/mechanoids) can carry. Once the cluster is beaten you can take it home, but treat it as a bomb: damaged to half its hit points, it explodes with a radius of 10 cells. Keep it alone, away from walls an attack would hit.
- **Gravcore power cell** (Odyssey), 1,200 W. Built from a gravcore, 50 gravlite panels, two spacer components and 60 steel once you have [Advanced gravtech](/database/colony/research#AdvancedGravtech), but it works only on gravship substructure: on the ground it gives nothing. On a [gravship](/guides/odyssey/gravship) it is the ship's own power plant.

The infinite chemreactor is not one of them: it uses 300 W and makes chemfuel, which a chemfuel generator then burns.

## Batteries

A battery holds 600 watt-days, but half of every watt you put in is lost on the way, and a charged battery leaks 5 W. Put batteries behind solar and wind to cover the night and the calm, not behind a fuel burner, which can run all night anyway.

## What cuts the power

- **A solar flare** shuts down every electrical device on the planet for 3.6 to 12 hours, never more than once in 15 days. Nothing protects against it, not even the cells above. Keep a cooler or a heater's job covered by something that needs no power: a passive cooler, a campfire, a fueled stove.
- **Ice on the river** (Odyssey): once the water under a watermill freezes, it stops within half an hour and starts again as soon as the ice melts, so a winter tile needs a second source for the cold months.
- **A short circuit** drains every battery on a net and sets off a flame explosion with a radius of up to 15 cells, larger the more is stored. It can only start in an ordinary power conduit: hidden and waterproof conduits never short. Lay hidden or waterproof conduit wherever batteries share the net, and a short circuit can never start.
- **Rain** sets a small fire at a battery holding charge, or at a working heater, sun lamp, television, comms console, stove or electric workbench, when it stands under open sky; the conduit makes no difference. Roof every battery and powered device, and rain can never reach them.
- **An eclipse** dims the sky for about a day, and solar output falls with it.

The surest supply is a geyser or a vanometric cell for what must never stop, wind and solar with batteries for the rest, and a fuel burner in reserve for the calm nights. A colony that has to burn fuel pays for it in wood, chemfuel or [pollution](/guides/biotech/pollution), and the next thing to fix is the [food](/guides/first-colony/food) the generators keep cold.
