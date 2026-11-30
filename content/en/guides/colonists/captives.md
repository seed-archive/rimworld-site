# RimWorld prisoners, slaves and entities: how to keep them from breaking out

**How many prisoners should share a cell?** One. Each prisoner rolls his own break, and any roll takes the whole room out, so five in one cell break out five times as often as each would alone; give each a cell with one door, and keep prison blocks more than 20 cells apart.

## How often does a prisoner try to escape?

A healthy prisoner behind one door starts a prison break on average once every **60 days he spends awake** in his cell; a [creep joiner](/guides/anomaly/entities#the-quiet-ones-the-golden-cube-the-unnatural-corpse-harbinger-trees-and-the-creep-joiner) (Anomaly) once every 30. The Prisoner tab shows you his own interval and what moves it, but counts it as if he never slept: the clock really stops while he sleeps, and it never runs outside a prison cell. A prisoner keeps no schedule: he stays up until he is exhausted and sleeps until fully rested, so in a bed he is awake about 7 hours in 10, and every awake day is about 1.4 days on your calendar (1.5 on a sleeping spot). Sixty awake days come to about 85 days in a bed. Nothing you do for his comfort moves it: mood, food, a fine room, the warden's visits and his ideology play no part. What does move it is the prisoner himself (Biotech): an aggressive one (a yttakin, Neanderthal, waster or sanguophage) breaks out every 36 awake days, a hyper-aggressive [hussar](/guides/biotech/xenotypes#the-xenotypes-at-a-glance) every 24, a dead-calm genie never; a lame prisoner waits longer. What the tab cannot show you is what your build does before you build it: how many share the cell, how many doors it has, and how close it stands to the next one.

A downed prisoner never breaks out. One more trigger sits outside his cell: a colonist in the Jailbreaker mental break talks a prisoner into a break at once ([which breaks come when](/guides/colonists/mood#the-kinds-of-break)).

## One prisoner or five: who breaks out more?

The break is rolled by each prisoner, not by the room. Five prisoners are five rolls, and the first one to come up takes everyone in his cell with him, sleepers included. So a crowded cell does not change any one prisoner's own odds; it multiplies the cell's.

| In one cell, one door | Breaks within 15 awake days | Within 30 awake days | A break, on average, every |
| --------------------- | --------------------------- | -------------------- | -------------------------- |
| 1 prisoner            | 22 %                        | 39 %                 | 60 awake days              |
| 2 prisoners           | 39 %                        | 63 %                 | 30                         |
| 5 prisoners           | 71 %                        | 92 %                 | 12                         |

For each prisoner the cost is the same: in a cell of five he is out in every break any of the five starts, five times as often as alone. A cell of one is the only cell whose breaks cost you one prisoner.

## Do doors matter?

More than anything else you build. Every door that leads out of the cell to another room divides the interval: a second door halves it, so one prisoner behind two doors breaks out within 15 awake days 39 % of the time instead of 22 %. Give a cell exactly one door. A security door (Anomaly) adds a tenth to the interval when every door of the cell is one; a cell without any door is no safer than a cell with one.

## How far apart must two prisons be?

When a break starts, every other prison cell with any floor within **20 cells** of the prisoner who started it, counted in a straight line through walls, joins with a chance of one half, and everyone inside it comes too. Beyond 20 cells nothing joins. Five prisoners, one door each:

| Layout                                                     | A break every | Prisoners out per break |
| ---------------------------------------------------------- | ------------- | ----------------------- |
| One cell of five                                           | 12 awake days | 5                       |
| Five single cells side by side                             | 12 awake days | 3 on average            |
| Five single cells, each more than 20 cells from the others | 12 awake days | 1                       |

The breaks come just as often; what the layout decides is how many come out. With many captives, build blocks of single cells and keep 20 cells of anything — rock, field, corridor — between the nearest floors of two blocks.

## What do escaping prisoners do?

They run for the edge of the map. They first gather in the nearest open room outside the prison, then make for a random point on the map's edge that they can reach. Every door opens for them, locked or not, so a door stops a prisoner only before the break, never during it. On the way they take any combat drugs they carry and pick up every weapon they pass, and the violent ones fight whoever comes near.

Half of all breaks have a sapper: the prisoner who started it digs and smashes through whatever walls stand on the shortest way to the edge instead of walking round by the doors, and the others follow him. So a wall is no barrier once a break has begun, and any weapon near the prison arms them: keep weapons and drugs out of the rooms around it, and catch them close to the cells, since you cannot know which edge they will run for.

## How do I keep slaves from rebelling? (Ideology)

A slave's rebellion starts on his own roll too, and only while he is awake: a healthy slave at 50 % suppression and 50 % mood starts one every 45 days. Doors do not count for slaves, and the room counts only in the two ways below. Suppression counts most of all: full suppression makes the wait four times longer, none makes it five times shorter. Terror helps only by slowing how fast suppression falls, and a little of it goes a long way ([suppression and terror](/guides/ideology/slaves)). Mood moves it a little: ×1.25 at full mood, ÷1.5 at none.

The slave tab shows you the colony's interval for the slaves you have now; what it cannot show is what the next slave will do to it. The more slaves you keep, the longer each one waits, but the colony as a whole sees rebellions sooner:

| Slaves on the map | At 50 % suppression: each | Any of them | At full suppression: each | Any of them |
| ----------------- | ------------------------- | ----------- | ------------------------- | ----------- |
| 1                 | 45 days                   | 45 days     | 180 days                  | 180 days    |
| 2                 | 60                        | 30          | 240                       | 120         |
| 5                 | 90                        | 18          | 360                       | 72          |
| 10                | 150                       | 15          | 600                       | 60          |
| 20                | 225                       | 11          | 900                       | 45          |

Three things cut the wait hard: a weapon he holds, or one he could pick up within 6.9 cells in the same indoor room, when he is capable of violence (÷4); a room touching the map edge (÷1.7); and a map with no free colonist up and about (÷20, so never leave slaves alone with a caravan gone).

A rebellion is one of three kinds, each as likely: the slave alone, every slave within **35 cells** of him, or every slave on the map. Half of them fight, half run. Distance between slave quarters therefore helps only against the middle kind; what helps against all three is sleep, since a sleeping slave never joins. Split your slaves into two sleep shifts and any rebellion finds half of them in bed.

## How many entities can share a room? (Anomaly)

A downed entity on a [holding platform](/guides/anomaly/entities#holding-them-containment-and-escape) stays as long as the room is strong enough, and the later entities need far stronger rooms: a containment strength of 30 for a sightstealer, 60 for a [gorehulk](/guides/anomaly/entities#gorehulks-chimeras-and-devourers) or noctol, 70 a chimera, 80 the [revenant](/guides/anomaly/entities#the-revenant), 90 a devourer, 110 a metalhorror.

You build that strength out of the room itself. Your walls count by their hit points: about 51 for granite blocks, 84 for plasteel, 90 for a room dug into a granite mountain. Your door counts a fifth of its hit points: only 32 for a steel door, but 160 for a security door, more than any wall you can build. Light adds up to 10, a bioferrite floor 15, a powered electric inhibitor within 4 cells of the platform 10; a missing roof costs you 30, a bioferrite harvester 15, and a room touching the map edge holds nothing at all. So a lit granite-block cell with a steel door holds 93, and plasteel walls with a security door hold 254.

What keeps an entity in is how far you build above its minimum. At the bare minimum most entities try every 60 days (a noctol 50, the revenant 45); 100 points to spare make that wait three times longer, 200 points eight times, and a room under the minimum makes it twenty times shorter. Put a gorehulk in a room below its minimum and it is out every 3 days or so; give it 33 points to spare and it waits about 100 days, and with 194 to spare (plasteel walls and a security door) about 460. The nociosphere never tries. Two rules decide how many share a room:

- **Every other platform in the room cuts what the walls, door, light and floor give by a tenth**, for every platform there; an inhibitor's bonus is not cut.
- **An escape spreads only inside its room.** Each other entity held in the same room joins with a chance of one half at a 60-day interval, a third at 120 days, nine in ten when its own interval is 10 days or less. A platform behind a wall, however close, never joins.

Gorehulks (minimum 60) in a lit granite-block room with a steel door, 93 strength for one platform, in their first 15 days held:

| Platforms in the room | Strength each         | Each escapes every | The room loses one every | Each other one joins |
| --------------------- | --------------------- | ------------------ | ------------------------ | -------------------- |
| 1                     | 93                    | 100 days           | 100 days                 | —                    |
| 2                     | 84                    | 88                 | 44                       | 42 %                 |
| 3                     | 75                    | 78                 | 26                       | 45 %                 |
| 5                     | 61                    | 61                 | 12                       | 50 %                 |
| 6                     | 55, under the minimum | 3                  | under a day              | 90 %                 |

The number of doors does not matter for entities: the doors count by their average hit points, so a second door only hurts when it is weaker than the first. One entity a room, its own door, and walls between rooms are all the distance you need.

A [recruited prisoner](/guides/colonists/recruiting#how-long-does-a-prisoner-take-to-recruit) brings his genes with him, and they decide what he will be good and bad at: the [xenotypes guide](/guides/biotech/xenotypes) shows each kind of human.
