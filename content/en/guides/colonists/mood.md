# RimWorld mood: mental breaks and what moves each trait's mood

**Why do my colonists break, and how do I stop it?** A colonist breaks when his mood stays under his break threshold, 35 % for most people, not from one bad event. The longer and deeper he stays under it, the worse the break; after it he feels relief, +40 mood for 3 days. So the cure is a margin above that threshold, and the tables below show what builds it for each kind of colonist.

## When a colonist breaks

Every colonist has three thresholds, all set by one number, his break threshold:

| Break   | Mood below (most colonists) | [Iron-willed](/database/people/traits#Nerves_2) | [Steadfast](/database/people/traits#Nerves_1) | [Nervous](/database/people/traits#Nerves_-1) | [Volatile](/database/people/traits#Nerves_-2) |
| ------- | --------------------------- | ----------------------------------------------- | --------------------------------------------- | -------------------------------------------- | --------------------------------------------- |
| Minor   | 35 %                        | 17 %                                            | 26 %                                          | 43 %                                         | 50 %                                          |
| Major   | 20 %                        | 9.7 %                                           | 14.9 %                                        | 24.6 %                                       | 28.6 %                                        |
| Extreme | 5 %                         | 2.4 %                                           | 3.7 %                                         | 6.1 %                                        | 7.1 %                                         |

[Neurotic](/database/people/traits#Neurotic_1) breaks like nervous (43 / 24.6 / 6.1 %) and [very neurotic](/database/people/traits#Neurotic_2) at 49 / 28 / 7 %, but make up for it with +20 % and +40 % work speed; [too smart](/database/people/traits#TooSmart) breaks at 47 / 26.9 / 6.7 % and learns 75 % faster. The minor threshold never goes above 50 %. No gene, precept, apparel or building changes the thresholds; scaria and Anomaly's neurosis pulse, duplicate sickness and cube interest raise them.

The chart sets every trait's three thresholds on one scale: read a colonist's minor threshold off it, and that is the mood to keep him above.

<!-- widget:moodBreaks -->

How fast it comes:

- The colonist must spend at least **0.8 hours** under a threshold. After that a break comes on average in **12 hours** under the extreme one, **19 hours** under the major one, **4 days** under the minor one.
- The moment his mood climbs back over the threshold, the clock starts again from zero, so a short dip under the minor threshold, where the wait averages 4 days, seldom ends in a break.
- For **6 waking hours** after any break, no new one can start.
- A colonist breaks at the deepest level he has stayed under long enough. If no break of that level is possible for him, he takes one a level lighter.

After the break comes **catharsis**: +40 mood for 3 days, which usually lifts him well clear of his thresholds. Breaks forced by a psycast, an item, a drug's withdrawal, a gene or a trait give none.

Breaks come from mood held low for hours, not from one bad event, so the cure is a margin: keep each colonist above his minor threshold (35 % for most, 43–50 % for the nervous, volatile, neurotic and too smart) with good bedrooms, fine meals, a dining table and recreation, and low mood will not break him; only a few traits ([gourmand](/database/people/traits#Gourmand), [pyromaniac](/database/people/traits#Pyromaniac), void fascination), a sanguophage's fear of fire, a drug's withdrawal and a few illnesses (resurrection psychosis, Royalty's psychic breakdown) still can. Iron-willed and [sanguine](/database/people/traits#NaturalMood_2) colonists give you the widest margin, volatile and depressive the narrowest. The one colonist worth keeping just under 35 % is a tortured artist, whose breaks can end in inspired creativity: [how to break him on purpose](/guides/colonists/crafting#breaking-a-tortured-artist-on-purpose).

## The kinds of break

| Minor                                     | Major                                                       | Extreme                                             |
| ----------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------- |
| Food binge                                | Drug binge                                                  | Berserk                                             |
| Sad wandering                             | Psychotic wandering (28–36 hours)                           | Hard drug binge                                     |
| Hiding in his room                        | Tantrum, targeted tantrum, bedroom tantrum (smashes things) | Catatonic (1.7–5 days in bed)                       |
| Insulting spree, targeted insulting spree | Sadistic rage (beats prisoners)                             | Jailbreaker (frees a prisoner)                      |
|                                           | Corpse obsession (digs up and displays a corpse)            | Slaughterer (kills your animals)                    |
|                                           | Wild decree (Royalty, a knight to a count)                  | Murderous rage (hunts one colonist to kill)         |
|                                           |                                                             | Run wild (leaves the faction until tamed back)      |
|                                           |                                                             | Give up and leave (leaves for good unless arrested) |
|                                           |                                                             | Fire-starting spree (pyromaniacs only)              |
|                                           |                                                             | Ideoligion change (Ideology)                        |
|                                           |                                                             | Slave rebellion (Ideology, slaves only)             |

How long a break keeps a colonist out of work depends on its kind:

- **Violent breaks** (tantrums that smash things, the slaughterer, the fire-starting spree): 3 to 5 hours; sadistic rage up to 12.
- **Wanderings, binges, insulting sprees and berserk**: half a day to a day.
- **Psychotic wandering** 28–36 hours, **murderous rage** 40 hours, **catatonia** 1.7–5 days in bed.

Many of them end early the moment the colonist falls asleep. What the colony looks like changes the odds:

- **Murderous rage and run wild** are rare in a small colony: a tenth as likely with 2 colonists, full from 7.
- **Give up and leave** never happens with 7 colonists or fewer and is at full weight from 12.
- **Drug binges** need a drug on the map; addictions make them more likely, ×1.4 for one, ×2.8 for two, ×4.2 for three; chemical interest ×2.5, chemical fascination ×5. A teetotaler never binges.
- **Pyromaniacs** take only the fire-starting spree at the extreme level, **gourmands** only the food binge at the minor level. Both also break that way at any mood, once in 50 days on average.
- **Biotech aggression genes**: dead calm never takes a violent break, aggressive twice as often, hyper-aggressive almost always (×999).
- **Anomaly**: as the monolith wakes, up to 60 % of breaks turn into the void's own (dark visions, insane ramblings, killing or freeing captive entities, terrifying hallucinations).
- **Anomaly, at any mood**: three to six hours out in a blood rain sends a colonist into a short berserk rage (an animal goes manhunter), so call people under a roof when it starts; a colonist taken with the golden cube breaks into sculpting cubes about once in five days at first and every two days once deep in its grip.
- Visitors and other outsiders break only at the extreme level.

## What moves mood, and for whom

### Traits that set mood for good

| Trait                                                | Mood |
| ---------------------------------------------------- | ---- |
| Sanguine                                             | +12  |
| [Optimist](/database/people/traits#NaturalMood_1)    | +6   |
| [Pessimist](/database/people/traits#NaturalMood_-1)  | −6   |
| Tortured artist                                      | −8   |
| [Depressive](/database/people/traits#NaturalMood_-2) | −12  |

The Biotech mood genes do the same, a little more gently: very happy +10 (every highmate has it), happy +5, unhappy −5 (every impid), very unhappy −10. A tortured artist almost always gets a burning passion for Artistic with the trait, so his −8 buys a fast-learning artist.

When you choose between two recruits, weigh these numbers against skill: a sanguine colonist carries +12 for life, the same as a lavish meal every single day, and an optimist +6. A sanguine or optimist recruit with a weaker skill usually serves you longer than a gifted pessimist or depressive who breaks on a bad week.

### Expectations: the poorer the colony, the happier

Colonists expect more as the map grows rich, and the bonus they start with shrinks:

| Map wealth below | 15 000 | 31 000 | 81 000 | 182 000 | 308 000 | above |
| ---------------- | ------ | ------ | ------ | ------- | ------- | ----- |
| Mood             | +30    | +24    | +18    | +12     | +6      | 0     |

With Royalty a titled colonist expects more only if his title made him conceited, which for your colonists happens only with [abrasive](/database/people/traits#Abrasive), [greedy](/database/people/traits#Greedy) or [jealous](/database/people/traits#Jealous): then a baron expects −6 and a count or higher −12, issues decrees and demands food and recreation. With Ideology the leader and the moralist expect two steps more than the rest. How wealth also raises raids is in the [colony wealth guide](/guides/raids/colony-wealth).

The first step costs the most for the least: a young colony loses 6 mood at 15 000 wealth, which a stockpile of steel and silver passes long before the rooms are good. Turn wealth into what your colonists feel (bedrooms, a dining room, recreation) rather than into a pile in the storeroom, which only lowers their bonus and raises the raids.

### The big events

| Event                                                                                                                                 | Mood            | For            | Who does not care                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------- | --------------- | -------------- | ------------------------------------------------------------------- |
| A relative died or was lost (spouse or child −20, parent −8, [all of them](/guides/world/relations#your-relatives-among-the-raiders)) | −4 to −20       | 30 days        | no trait, not even psychopath                                       |
| Friend died (by how close)                                                                                                            | −1.5 to −10     | 20 days        | [psychopath](/database/people/traits#Psychopath)                    |
| Rival died                                                                                                                            | +1.5 to +10     | 10 days        | —                                                                   |
| Bonded animal died                                                                                                                    | −8              | 20 days        | psychopath (never bonds)                                            |
| Saw an ally die                                                                                                                       | −5              | 2 days         | psychopath, [bloodlust](/database/people/traits#Bloodlust)          |
| Colonist died, unseen                                                                                                                 | −3              | 6 days         | psychopath, bloodlust                                               |
| Colonist left unburied                                                                                                                | −10             | while it lasts | psychopath                                                          |
| Prisoner executed                                                                                                                     | −5              | 6 days         | psychopath, bloodlust, [cannibal](/database/people/traits#Cannibal) |
| Organ harvested                                                                                                                       | −5              | 8 days         | psychopath, bloodlust; cannibal for a guest's or prisoner's organ   |
| Ate without a table                                                                                                                   | −3              | 1 day          | [ascetic](/database/people/traits#Ascetic)                          |
| Ate raw food / kibble                                                                                                                 | −7 / −12        | 1 day          | ascetic                                                             |
| Ate human meat, raw / cooked                                                                                                          | −20 / −15       | 1 day          | cannibal (gets +20 / +15)                                           |
| Fine / lavish meal                                                                                                                    | +5 / +12        | 1 day          | ascetic (gets neither)                                              |
| Darkness                                                                                                                              | −5              | while it lasts | night owl, undergrounder                                            |
| Saw a corpse / a rotting corpse                                                                                                       | −4 / −6         | half a day     | psychopath, bloodlust, cannibal / bloodlust only                    |
| Wearing a dead man's clothes                                                                                                          | −5 to −14       | while worn     | bloodlust only                                                      |
| Slept outside, on the ground, in cold or heat                                                                                         | −4 each         | 1 day          | —                                                                   |
| Insulted                                                                                                                              | −5              | 2 days         | —                                                                   |
| Broken up with / cheated on / divorced                                                                                                | −15 / −20 / −20 | 25–30 days     | —                                                                   |

The relatives' grief is the one no trait escapes. Each repeat of the same thought counts for less: a second colonist's death does not hit as hard as the first.

Most of this table you control. Bury or burn your dead the same day: an unburied colonist costs everyone 10 for as long as he lies there, and a corpse in sight 4 more. An execution costs every colonist 5 for 6 days wherever it happens, not only those who watch, so recruit or release a prisoner instead unless your ideoligion wants it; selling him costs 3 for 4 days. Put a table in every room where people eat (3 a meal saved), and burn or sell a dead man's clothes rather than wearing them (5 to 14 while worn).

### Trait by trait

- **Psychopath**: shrugs off almost every death, execution, organ harvest, corpse and banishment, never bonds an animal, and his opinion of others never grows from talk. He still grieves his own family in full.
- **Bloodlust**: +12 for each kill and +8 for each death he sees (4 days, up to five times); the only trait that does not mind rotting corpses or dead men's clothes. Starts social fights four times as often.
- **Cannibal**: +20 for raw and +15 for cooked human meat, where others get −20 and −15; does not mind corpses, butchering or human leather.
- **Ascetic**: no thoughts about how food tastes, good or bad (raw food, kibble, paste, fine and lavish meals), and no table needed; happiest in a poor bedroom (+3 to +5), −5 in one that is somewhat impressive or better; ignores titles and their demands.
- **Greedy**: −8 to −4 until his bedroom is slightly impressive (impressiveness 50). **Jealous**: −8 while anyone's room beats his by a tenth.
- **Night owl**: +16 awake at night (from 23:00 until 6:00), −10 awake in the day (from 11:00 until 18:00); does not mind darkness. **Undergrounder**: +4 under a rock roof, +3 under a built one, −3 outdoors; does not mind darkness.
- **Nudist**: +20 with nothing on his torso or legs, −3 clothed.
- **Masochist**: pain lifts his mood (+5 to +20) instead of lowering it. **Wimp**: always feels pain (−5 to −20), even where his ideoligion idealises it.
- **Pyromaniac**: +8 for using a flame weapon, +2 for carrying one, up to +8 near fires. **Brawler**: −10 while carrying a ranged weapon.
- **Body modder**: +4 for one added part, implant or xenogene, up to +13 for six, −4 with none. **Body purist**: −10 for one, down to −35 for six.
- **Chemical interest / fascination**: −2 to −6 / −4 to −12 while craving drugs, +1 to +3 / +3 to +6 when satisfied.
- **Recluse** (Biotech): +12 alone on the map, +6 with 2–4 people, −4 with 11–15, −8 with 16 or more.
- **[Kind](/database/people/traits#Kind)**: never insults anyone, sometimes says kind words (+5 mood to the listener for 2 days), and ignores looks and annoying voices. **Abrasive**: insults 2.3 times as often.

Ideology rewrites many of these through [precepts](/guides/ideology/ideoligion#which-memes-cost-the-most-mood): a cannibal ideoligion turns human meat into +2 to +6 and makes its absence hurt, vegetarian precepts punish any meat by −4 to −24, a required execution gives +10, a "rough living" precept removes the table, rain and sleeping-outside thoughts.

The cheapest boosts are the ones only some colonists need: an ascetic wants none of them, a greedy one wants his room. A colony that keeps its people happy can take in more of them, and the [recruiting guide](/guides/colonists/recruiting) shows the fastest way to get them.
