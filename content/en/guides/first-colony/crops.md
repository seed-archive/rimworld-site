# RimWorld crops: what to plant on which soil, and when it grows

**What should I plant, and where?** Rice on good soil and in hydroponics, potatoes on gravel and poor ground, corn when you want fewer sowings; every crop grows best between 6 and 42 °C and not at all below 0. Soil, light and temperature multiply each other, so a crop's place matters as much as its kind. What each crop gives and needs is on the [plants page](/database/colony/plants); how many tiles a colonist eats is on the [food page](/guides/first-colony/food#how-much-to-grow).

## What decides how fast a crop grows

A crop grows only from a quarter to four fifths of the day, about 6:00 to 19:00, so its growing days take 1.8 times as many calendar days. While it grows, three factors multiply:

- **Soil.** The growth rate is `fertility × sensitivity + (1 − sensitivity)`. Plain soil is 100 %, rich soil 140 %, gravel 70 %, sand 10 %, and mud, soft sand and ice let nothing grow. A hydroponics basin is 280 %, as long as its 70 W never stops: a cut kills its plants.
- **Temperature.** Full speed from 6 to 42 °C; below 6 the rate falls in a straight line to nothing at 0 °C, above 42 to nothing at 58 °C. No crop in the game has other limits.
- **Light.** A crop starts to grow at 51 % light and grows fully at 100 %, which daylight gives outdoors and a sun lamp indoors. Roses, daylilies and tinctoria start at 30 %; nutrifungus needs no light at all and dies in it.

The chart shows the temperature factor at each temperature: read your field's temperature off it, and a crop at 3 °C grows at half speed.

<!-- widget:cropTemperature -->

## Which food crop for which ground

How much each staple loses or gains, as its growth rate:

| Crop          | Soil sensitivity | Gravel (70 %) | Soil | Rich soil (140 %) | Hydroponics (280 %) | Nutrition a tile a day at full rate |
| ------------- | ---------------- | ------------- | ---- | ----------------- | ------------------- | ----------------------------------- |
| Rice          | full             | 70 %          | 100 % | 140 %            | 280 %               | 0.055                               |
| Corn          | full             | 70 %          | 100 % | 140 %            | soil only           | 0.054                               |
| Potatoes      | 40 %             | 88 %          | 100 % | 116 %            | 172 %               | 0.052                               |
| Strawberries  | full, Plants 5   | 70 %          | 100 % | 140 %            | 280 %               | 0.048                               |
| Nutrifungus   | 15 % (Ideology)  | 96 %          | 100 % | 106 %            | 127 %               | 0.050                               |
| Toxipotatoes  | none (Biotech)   | 100 %         | 100 % | 100 %            | 100 %               | 0.039                               |
| Haygrass      | 60 % (for animals) | 82 %        | 100 % | 124 %            | soil only           | 0.071                               |

So put rice in your best soil and in every hydroponics basin: in a basin it grows 2.8 times as fast, the most food per tile in the game. Put potatoes on gravel and stony ground, where they keep 88 % of their speed against rice's 70 %. Corn ties with rice per tile but needs sowing a quarter as often, which saves your growers' time in a big field. Nutrifungus barely cares for soil and must be kept dark, so it is the crop for caves and dark rooms. Toxipotatoes grow only on polluted ground, at the same speed on any of it, and are the way to farm a polluted map.

## Cash and medicine crops

| Crop        | Needs                         | A harvest          | Raw value a tile a day |
| ----------- | ----------------------------- | ------------------ | ---------------------- |
| Hops        | Plants 3                      | 8 hops             | 1.1                    |
| Smokeleaf   | Plants 4                      | 9 leaves           | 1.1                    |
| Cotton      | —                             | 10 cloth           | 1.0                    |
| Psychoid    | Plants 6; any ground          | 8 leaves           | 0.9                    |
| Devilstrand | Plants 10, its research; any ground | 6 devilstrand | 0.8                 |
| Healroot    | Plants 8                      | 1 herbal medicine  | 0.8                    |
| Tinctoria   | —                             | 1 dye              | 0.7                    |

Raw value is before you turn it into beer, joints, flake or clothes, which is where these crops pay. Devilstrand takes 41 calendar days to grow, but its cloth is worth 5.5 a unit, the most of any crop; psychoid and devilstrand also grow on polluted ground.

So sow cotton first: it needs no skill and clothes the colony. Add healroot as soon as a grower reaches Plants 8, since it is the only medicine you can grow. Then hops or smokeleaf for the money and the mood, and devilstrand once a grower has Plants 10 and the research: its cloth is the best armour a tailor can make from a field.

## When it grows: the season

A tile grows food in the twelfths of the year whose average temperature lies from 6 to 42 °C; the [planet tool](/tools/globe) gives that period for every tile ("Growing period" in its Terrain tab), and the [landing site guide](/guides/first-colony/landing-site#the-growing-season) what it means for your stores. A crop that cannot finish before the cold stops at 0 °C and dies in a frost between −10 and −18 °C, so in a short season sow fast crops: rice (5.5 days) and strawberries (8.4) finish where corn (20.5) does not. Hydroponics under a roof with heaters grows all year anywhere.

## Blight: what it takes and how to stop it

Crop blight strikes your home map at most once in 30 days. It picks one of your sown crops and blights every plant of that same crop in the same field or room around it: in a young colony everything within about 5 tiles and some plants out to 7 (raids under 100 points); once your raids are worth 500 points, within 8 tiles and some to 11; from 2,000 points, within 16 and some to 22 ([your colony's points](/tools/raid-size)). A blighted plant takes damage once a day and passes the blight to one more crop within 4 tiles, of any kind, every 17 hours at first and every 2 hours once it is a day old.

So cut every blighted plant the day the letter comes: the blight dies with its plant, and a field left alone is lost within days. Split big fields by crop and leave a gap of 5 tiles between fields, so the blight that jumps 4 tiles stops at the gap. Some crops never blight: devilstrand, nutrifungus, psilocap, timbershroom and willowgill, and so does any crop that also grows wild in your biome.

## Wild plants grow back

Bushes, grass and trees you cut or that burn grow back by themselves: the bare ground is re-seeded on a clock of 13 days in a tropical swamp, grassland or glowforest, 15 in a rainforest or temperate swamp, 20 in a temperate forest, 25 in a boreal one and 35 in a desert, and the sparser the biome's plants, the more of those turns pass with nothing. A cleared forest returns within a few seasons; a desert's few bushes, once eaten, barely come back. Ground under a roof stays bare, except under a cave's rock roof, where cave plants creep back over some 130 days.

## The special trees

Some plants do more than grow:

- the **polux tree** (Biotech) cleans one polluted cell within 7.9 tiles every 10 hours, as long as no building stands near it ([pollution](/guides/biotech/pollution));
- the **archean tree** (Odyssey) turns the ground within 6.9 tiles into rich soil, a cell every 20 seconds, and makes air in a vacuum: plant it where you want a farm;
- the **anima tree** (Royalty) gives psylinks and spreads anima grass, the **gauranlen tree** (Ideology) grows dryads for the colonist connected to it, and the **harbinger tree** (Anomaly) is a void meditation focus.

Your colonists never cut any of these down by themselves. Each of the working ones wants room: a polux tree stops cleaning while any building stands within 7.9 tiles, a gauranlen tree's bond weakens every day for each building within 7.9 tiles, more the closer it stands, and an anima tree loses meditation strength for artificial structures within 27.9 tiles. So plant them away from the base, and plant the archean tree in the middle of the field you want to enrich. The glowing fungi (agarilux, bryolux, glowstool) light a cave without power. Every plant, its harvest and its limits are on the [plants page](/database/colony/plants); what to cook from your harvest is on the [food page](/guides/first-colony/food).
