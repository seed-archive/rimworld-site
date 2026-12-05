# The colonist calculator ("the doll")

`/tools/colonist`: `app/[lang]/tools/colonist/page.tsx`, the screen `components/rimworld/ColonistScreen.tsx`, the
formulas `lib/rimworld/doll.ts` over `lib/rimworld/doll.json` (written by the RimWorld generator). Everything runs
in the page; no WebAssembly.

The browser imports `doll.json` and `quality.json` whole, which the `react` rule allows only when it computes with
all of the data. Here it does: every body part, implant, apparel, stuff, weapon and trait in them is a choice the
visitor can make. The formulas also read stats by name as the colonist changes (`statMods`, `WORK_STATS`), so the
page cannot pass a smaller subset as props. Props reach the browser too and would carry the same bytes. Some stats
the generator writes are never read (mass, work to make, hit points), but they cost under 2 KB compressed.

## What the visitor builds

A colonist on a drawn body ("the doll"): skills, traits, implants and replacements on the body parts a surgery fits
(brain and torso take several, every other slot one; an implant on a limb needs the natural limb), worn apparel by
body group and layer (two pieces that clash cannot be worn together, `clash`), each piece's material and quality,
and a weapon. Only things of the chosen DLC are offered (Core always). The starting colonist is an adult with every
skill at 6 and some starting gear (our own choice).

## What it computes, each the game's formula

- capacities (`capacities`: consciousness, moving, manipulation, sight and the rest, from parts and implants);
- market value (`marketValue`);
- move speed and work speeds fed by capacities (`moveSpeed`, `workFactors`);
- a ranged attack's accuracy and damage at a distance (`shootingAccuracy`, `ranged`), a melee attack (`melee`);
- armour by body part against a sharp, blunt or heat hit with a piercing share (`armourByPart`, `overallArmour`;
  the default hit an assault rifle bullet's), drawn as the damage left of a hit on the doll;
- comfortable temperatures and pain (`comfort`, `pain`).

Every number and curve is the game's (`SimpleCurve` flat beyond its ends); what the doll chooses to show is marked
in `doll.ts` as our own.
