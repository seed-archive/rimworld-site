# RimWorld wounds and disease: bleeding, infection, the immunity race and medicine

**My colonist is wounded or sick: will he live, and what saves him?** Any tend, with or without medicine, stops a wound's bleeding at once. Every killing disease is a race between its severity and his immunity, and the tend quality decides it: in an ordinary bed, a steady 50 % tend wins every race even with the worst luck. Industrial medicine in the hands of a doctor of Medicine 3 gives that, herbal medicine needs Medicine 10, and a hospital bed lowers every bar.

The numbers below are for an adult colonist under about 50, fed and rested, on Strive to survive, unless a line says otherwise. Other difficulties change how often diseases come and how often wounds get infected ([by difficulty](/guides/first-colony/difficulty#your-colonists)).

## How long can a colonist bleed?

Longer than the Health tab says. Its "death in" countdown assumes the bleeding never slows, but every open wound closes a little each hour: a colonist lying down heals 12 points of wounds a day even untended, more in a bed. So a downed colonist whose wounds on the body and limbs bleed under about 90 % a day never even passes out from blood loss, and one under about 120 % lives untended. Above that he dies unless someone tends him. A head wound bleeds twice as fast as the same wound on the body, a neck wound four times.

What the game leaves out:

- **Any tend stops a wound bleeding**, whatever its quality and with no medicine at all. Without medicine a doctor closes one wound per treatment; with one medicine, wounds adding up to 20 damage at once. So when three colonists are down, tend the fastest bleeder first, even with nothing in hand.
- **Under 10 % a day, no blood is lost at all**, and a third of what was lost comes back each day.
- **Blood loss knocks him out at 60 %** and slows his mind from 15 %. A wound left alone stops bleeding by itself after 1.5 to 3 days, the bigger the wound the later.
- **A starving colonist does not heal**, so the slowing above does not happen for him.

How to get the wounded off the field in the first place is on [combat](/guides/raids/combat#downed-or-dead-how-to-pull-the-wounded-out).

## How good is a tend?

The tend quality decides how fast a disease falls, how often a wound gets infected and how fast it heals. It is the doctor's medical tend quality, times the medicine's strength, plus what the bed adds, capped by the medicine.

| Medicine                                | Doctor Medicine 3 | Medicine 6 | Medicine 10 | Medicine 15 |
| --------------------------------------- | ----------------- | ---------- | ----------- | ----------- |
| None                                    | 15 %              | 24 %       | 33 %        | 41 %        |
| Herbal (cap 70 %)                       | 30 %              | 48 %       | 66 %        | 70 %        |
| Industrial (cap 100 %)                  | 50 %              | 80 %       | 100 %       | 100 %       |
| Glitterworld (cap 130 %)                | 80 %              | 128 %      | 130 %       | 130 %       |

In an ordinary bed, a doctor with healthy eyes and hands. A hospital bed adds 10 points and a vitals monitor beside it 7 more, under the same caps. Each tend then lands up to 25 points higher or lower by luck, never past the cap.

So herbal medicine is worth a skilled doctor and wasted on a poor one: at Medicine 3 it gives what Medicine 10 gives with no medicine at all. Keep industrial medicine for diseases and for your weakest doctor, and use herbal medicine for wounds by your best one. Glitterworld medicine is the only way past 100 %, and against a disease every point above 100 still counts. Herbal medicine grows as [healroot](/guides/first-colony/crops#cash-and-medicine-crops) and rots three times faster than industrial; industrial is made at the drug lab from one herbal medicine, one neutroamine and three cloth, after [medicine production](/database/colony/research#MedicineProduction).

## Will the wound get infected?

Each wound rolls for infection once, 6 to 18 hours after it was made. A tend that comes later does not help, so tend within six hours.

| Wound                         | Untended | Tended at 50 %, outdoors | Tended at 100 %, room with a clean floor | Tended at 100 %, clean sterile tiles |
| ----------------------------- | -------- | ------------------------ | ---------------------------------------- | ------------------------------------ |
| Cut, stab, gunshot, crush     | 15 %     | 8 %                      | 3 %                                      | 1.9 %                                |
| Shredded                      | 20 %     | 11 %                     | 4 %                                      | 2.6 %                                |
| Frostbite                     | 25 %     | 14 %                     | 5 %                                      | 3.2 %                                |
| Burn, bite                    | 30 %     | 17 %                     | 6 %                                      | 3.8 %                                |

For a wound of 12 damage or more, a revolver bullet's; smaller wounds less, a 1-damage scratch a tenth as often. Bones, and parts replaced with bionics, never get infected.

The room counts as much as the doctor. Any room halves the chance against the open air, and a clean one does better still. Filth works against you: a pool of blood counts as much as ten cells of bare soil, so ten pools in a 20-cell room put it back at the open air's odds. A floor of bare soil already loses a fifth of the gain. A hospital with [sterile tiles](/database/colony/research#SterileMaterials) cuts the chance by two thirds, if someone mops it after every patient.

## Who wins the immunity race?

A killing disease rises from nothing to death while his immunity rises from nothing to 100 %; whichever gets there first decides. Each illness draws his luck once, an immunity gain between 80 % and 120 % of normal, and good tending slows the disease until his immunity catches up. The Health tab shows both numbers.

| Disease                 | Untended, dead in | Immune in, ordinary bed (worst luck) | Untended in a bed, lives | Tend that saves the unluckiest, ordinary bed | Hospital bed with vitals monitor |
| ----------------------- | ----------------- | ------------------------------------ | ------------------------ | -------------------------------------------- | -------------------------------- |
| Wound infection         | 1.2 days          | 1.3 days (1.6)                       | about 1 in 4             | 44 %                                         | 38 %                             |
| Plague                  | 1.5 days          | 1.6 days (2.0)                       | about 3 in 10            | 48 %                                         | 41 %                             |
| Malaria                 | 2.7 days          | 2.8 days (3.6)                       | about 1 in 3             | 40 %                                         | 33 %                             |
| Flu                     | 4 days            | 3.6 days (4.4)                       | about 4 in 5             | 32 %                                         | 15 %                             |
| Sleeping sickness       | 8.3 days          | 8.5 days (10.6)                      | a little under half      | 37 %                                         | 30 %                             |

The tend must be kept up: a plague, malaria, flu or infection tend lasts 12 hours, a sleeping sickness tend 32.

Put the sick to bed. Out of bed, at work, the bars climb steeply: plague needs 69 %, an infection 61 %, flu 75 %. Then medicine by the table above: industrial medicine from any doctor of Medicine 3 or more clears every bar in an ordinary bed; herbal medicine from Medicine 6 clears all but plague, which it meets only on average; with no medicine, a doctor of Medicine 10 saves only from flu. In a hospital bed with a vitals monitor the same Medicine 10 doctor clears every bar with no medicine at all, so a hospital is worth more than a stockpile.

After he recovers he cannot catch the same disease again for a while: about a week after flu, 13 days after malaria, 20 after plague or sleeping sickness. A disease event strikes a fifth to a half of your colonists and prisoners at once, so a doctor laid low by it is the real danger; train a second one.

How often a disease comes, and which, is set by the biome: in a temperate forest one about every 50 days, in a tropical swamp every 30, on ice every 90 ([which diseases each biome brings](/guides/first-colony/landing-site#the-biomes)). On a tropical tile, [penoxycyline](/database/body/drugs#Penoxycyline) keeps a colonist from catching malaria, sleeping sickness and plague for five and a half days a dose; it cures nothing already caught. With Biotech, a colonist with the super-strong immunity gene wins every race above in a bed with no tend at all, and one with perfect immunity never catches them.

## The diseases that do not race

- **Gut worms and muscle parasites** never kill. Gut worms double his hunger and make him vomit about once a day; muscle parasites cost 30 % of manipulation and moving and tire him twice as fast. Both leave once his tends add up to 300 % quality, one tend every two days: about four days at 100 %, ten at 50 %, nearly three weeks with no medicine. Use your best medicine here only when he is a key worker.
- **Fibrous and sensory mechanites** never kill and leave after 15 to 30 days, and they are a gift if you tend them. Fibrous ones add 50 % to manipulation, moving and blood pumping; sensory ones 50 % to sight, hearing and talking, which is six levels of shooting ([what sight buys](/guides/colonists/bionics#how-a-part-works)). The price is pain: 20 % while tended, 60 % after two days untended, and a few wounds on top of that put him down at 80 %. A tend of 25 % or more every two days keeps them at the low pain: any medicine does, or a doctor of Medicine 10 with none.
- **Organ decay** strikes one colonist's heart, lung or kidney and destroys it in 30 to 60 days; no tend touches it. It kills only on the heart. Replace the organ before it fails, or use a [healer mech serum](/guides/colonists/bionics#growing-a-lost-part-back-instead).
- **Lung rot** comes from breathing the rot stink of corpses. Untended it kills in 3.3 days and lasts 4 to 8; a tend of 30 % or more every two days holds it. Burn or bury corpses away from where people sleep.
- **Blood rot and paralytic abasia** (Royalty) never come as a random disease. Blood rot kills in 2.5 days untended and lasts 30 to 40; a tend above 40 % every day holds it, or one surgery with 10 glitterworld medicine by a doctor of Medicine 5 cures it. Abasia comes with a wanderer who joins already ill: he cannot walk for 30 to 40 days, with a 1 % chance each day to recover early; the same 10 glitterworld medicine cure it.

## Beds and the hospital room

Where the patient lies matters for every number on this page.

| Where he lies                                                        | Immunity gain | Wounds heal a day | Tend quality | Surgery chance |
| -------------------------------------------------------------------- | ------------- | ----------------- | ------------ | -------------- |
| On his feet, working                                                 | ×1            | 8                 | —            | —              |
| Sleeping spot or the ground                                          | ×1.1          | 12                | +0           | ×0.7           |
| Bedroll                                                              | ×1.16         | 16                | +0           | ×1             |
| Bed                                                                  | ×1.18         | 16                | +0           | ×1             |
| [Hospital bed](/database/colony/research#HospitalBed)                | ×1.22         | 22                | +10          | ×1.1           |
| Hospital bed and [vitals monitor](/database/colony/research#VitalsMonitor) | ×1.24   | 22                | +17          | ×1.1           |

A tended wound heals 4 to 12 more a day by the tend's quality. A hungry or exhausted colonist gains immunity more slowly, and an old one too: a fifth slower at 96.

So a hospital is one clean room with hospital beds, a vitals monitor linked to each bed (a bed takes one), light, and a floor that is mopped. Surgery there loses a quarter of its chance in the dark and 15 % outdoors, and a filthy room costs up to 40 %. The hospital bed needs its research after microelectronics, and 80 steel, 5 components and 40 metal of your choice.

## Tending yourself

A lone colonist has no one else. Self-tending is off by default: turn on "Allow self-tend" in his Health tab on the first day. A colonist who cannot work as a doctor can never tend himself, so leave him in the pod screen of a one-colonist start ([what else kills a lone colonist](/guides/challenges/hardcore#naked-brutality-the-first-month)).

He tends himself at 70 % of the quality he would give another, the bed's bonus included. A Medicine 6 colonist with industrial medicine gives himself 56 %, enough for every race in a bed; with herbal medicine, 34 %, enough only against flu. So a lone colonist keeps a few industrial medicines for disease alone.

## When to amputate

When an infection in a limb is losing the race. Read its severity and his immunity in the Health tab: in an ordinary bed his immunity climbs about 76 points a day, while the infection climbs 84 untended, 57 under a 50 % tend and 31 under a 100 % tend. If the infection will reach 100 first, cut the part off before it does: the infection goes with it. This works for an arm, leg, hand, foot, finger, toe, eye, ear, nose or jaw; an infection in the torso, head, neck or spine cannot be cut away.

The surgery takes one medicine and leaves a fresh stump that bleeds fast: an arm or leg at 360 % a day, dead in under seven hours, a hand at 240 %. Have the stump tended the moment he leaves the table; one tend stops it. A painful scar on a finger or toe can be cut away the same way.

## Scars

Whether a wound scars is decided the moment it is made, and nothing a doctor does changes it. A wound to the body or a limb of 4 damage or less never scars, one of 14 or more scars one time in fifty. The spine scars six times as often, an eye 30 % of the time whatever the wound, and **every wound to the brain scars**. Half of all scars never hurt, and one in ten hurts six times as much as a mild one.

A bionic part ends the scar on the part it replaces. Luciferium heals one scar every 15 to 30 days, and the [other cures](/guides/colonists/bionics#growing-a-lost-part-back-instead) work on a scar as on a lost part. Keep helmets on your fighters for the brain and eyes, since those are the scars that cost the most.

With a hospital, medicine and a second doctor ready, the rest of what a raid sends is on [threats](/guides/raids/threats).
