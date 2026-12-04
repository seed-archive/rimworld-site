# RimWorld genes: what they cost, how they combine and how to pass them on

**How do I give my colonists the genes I want, and what will it cost me?** Every gene costs complexity, the room it takes in what the gene assembler can build, and metabolism, which is paid in food: a useful gene takes metabolism away, a harmful one gives it back. You get genes as genepacks, from traders or by extracting them from people, assemble them into a xenogerm and implant it; a sanguophage can pass his own by reimplanting, and children inherit only germline genes. Every gene with its numbers is in the [genes database](/database/people/genes). All of this is Biotech.

## What a gene costs

**Complexity** is the room a gene takes in a xenogerm. **Metabolism** is its price in food: useful genes are negative (−1, −2, −3…), harmful ones positive (+1, +2, +3…). **Archite** is the number of archite capsules the xenogerm needs; only the strongest genes ask for them.

A colonist's genes add up. Two genes of +1 make +2; a gene of +1 and one of −1 make 0, so a weakness pays for a strength. The total sets how fast he gets hungry:

| Metabolism | −5    | −4  | −3    | −2   | −1    | 0   | +1   | +2   | +3   | +4   | +5   |
| ---------- | ----- | --- | ----- | ---- | ----- | --- | ---- | ---- | ---- | ---- | ---- |
| Hunger     | ×2.25 | ×2  | ×1.75 | ×1.5 | ×1.25 | ×1  | ×0.9 | ×0.8 | ×0.7 | ×0.6 | ×0.5 |

A xenogerm cannot be assembled below −5. Beyond −5 and +5 the hunger stays at the end values, so a total of +7 eats no less than +5: the extra weaknesses buy nothing.

The chart shows the same curve two steps past each end: each step toward −5 costs a quarter more food, each step toward +5 saves only a tenth, so a strength costs more food than a weakness gives back.

<!-- widget:geneHunger -->

## Levels: the steps of one trait

Many traits come as a family of genes, each a step: slow wound healing (+2), fast (−2), superfast (−3); slow runner (+3), fast (−3), very fast (−5); awful, poor, strong and great at each skill (+2, +1, −1, −3). The steps of one family never stack. A colonist carrying two has only one working, and the other counts for nothing in his totals: a **xenogene** beats a germline gene, and between two of the same kind the one the game lists first wins (the database lists genes in the game's order).

Some genes need another: every hemogen ability needs hemogenic, and the assembler refuses them without it. Of several hair or skin colour genes the colonist shows one, at random.

## Germline genes and xenogenes

A person has two sets. **Germline** genes (endogenes) are the ones he was born with and pass to his children. **Xenogenes** come from an implanted xenogerm, are never inherited, and give way to the next xenogerm. Every xenotype is one or the other: the [database](/database/people/genes) says which.

## Where genes come from

**Genepacks** hold one gene or a few. A random genepack, sold or given as a reward, holds 1 gene two times in three, 2 genes one time in five, 3 or 4 rarely, and one time in fourteen an archite gene with one or two others. Outlander towns, the Empire's towns and caravans, the outlander exotic, combat supplier and pirate merchant caravans, and the exotic, combat, pirate and Empire ships in orbit sell them, at a market value of 100 each.

**The gene extractor** takes a genepack from a living person in half a day. The pack holds 1 gene seven times in ten, 2 one time in five, 3 or 4 one time in ten, never an archite gene, and genes that do something are three times as likely as cosmetic ones. The donor keeps his genes, but they regrow for 12 to 20 days, and **extracting from him again before they finish kills him**. Prisoners are the usual donors, and they hate it.

So use the extractor for an ordinary gene you can see in a prisoner, and buy packs only for the archite genes, which the extractor never takes: a bought pack's ordinary genes are a lottery you can skip.

A genepack decays unless it sits in a **gene bank with power**, where it recovers instead.

## Putting genes into a person

**Assemble a xenogerm.** The gene assembler takes genepacks from gene banks linked to it and combines them. On its own it holds a xenogerm of complexity 6; each powered gene processor linked to it adds 2. Assembly takes longer as the complexity grows:

| Complexity | 0   | 4   | 8   | 12  | 16  | 20  |
| ---------- | --- | --- | --- | --- | --- | --- |
| Hours      | 3   | 5   | 8   | 12  | 17  | 23  |

**Implant it.** The surgery costs 4 medicine and always succeeds. The patient falls into a coma for 1 to 3 days: shorter with a good doctor, a good bed and room and better medicine, longer with a complex xenogerm and an old patient. The new xenogerm **replaces the xenogenes** he had; his germline genes stay. Implanting someone of another faction is a violation and costs 70 goodwill with it.

**Reimplanting**, a sanguophage's ability, copies his xenotype and every xenogene to another person, replacing the recipient's xenogenes; the recipient sleeps for 2 days. The sanguophage keeps his genes, but they regrow for **100 to 140 days**, and reimplanting again before then kills him. The bloodfeeder's bite only drinks hemogen and passes no genes.

Plan a xenogerm by its metabolism first, because hunger is the price you pay every day, then by its complexity, because that is what your assembler and processors can hold.

## Children

A child inherits only **germline** genes: each of a parent's with a chance of one in two, and for certain a gene both parents carry. Archite genes and xenogenes are never passed on, and the game redraws until the child's metabolism is within −5 and +5. Skin colour comes from the parents' skin. Two parents of the same germline xenotype, or one known parent of a germline xenotype, give the child that xenotype; mixed parents give a hybrid. An embryo grown outside the body draws its genes from the father and mother the same way; the woman who carries it adds nothing.

## Hunting the genes players want

**The archite genes** are the ones players want first: [deathless](/database/people/genes#Deathless) (he dies only if his brain is destroyed), [perfect immunity](/database/people/genes#PerfectImmunity), [ageless](/database/people/genes#Ageless), [non-senescent](/database/people/genes#DiseaseFree), [scarless](/database/people/genes#TotalHealing) and [archite metabolism](/database/people/genes#ArchiteMetabolism). Together they make a colonist who never falls ill, never grows old and outlives the colony. There are eight archite genes in all. Seven live in one xenotype, the sanguophage: those six and the [xenogerm reimplanter](/database/people/genes#XenogermReimplanter), which lets him pass his genes on. Otherwise they come only in random genepacks; Odyssey's eighth, breathless, only genepacks hold. The gene extractor never takes an archite gene, so there are two ways to them.

**Buy and wait.** One random genepack in fourteen holds an archite gene, always with one or two others, and the particular one you want is in fewer than one pack in a hundred. Every genepack you [buy](/guides/world/trade#who-sells-and-buys-what), win as a reward or find in an [ancient complex](/quests/loot/ancient-complex) is drawn this way. The orbital exotic trader brings the most, 3 to 5 at a time, and the outlander exotic caravan 3 to 4. The assembler also asks for archite capsules for each archite gene.

**Take a sanguophage.** Sanguophages come only with two quests, each at most once in 200 days: the [sanguophage ship](/quests/visitors/sanguophage-ship), a crashed shuttle carrying a hostile master and his thralls, and the [sanguophage meeting](/quests/visitors/sanguophage-meeting) your colony hosts, which can give a colonist the xenotype. Betray the meeting, or down the shuttle's master, and you can force a downed sanguophage, or a prisoner you have downed, to give his xenogerm to a colonist. The colonist gets the whole xenotype: the seven archite genes, and the price, which is hemogen from human blood, deathrest, and weakness to fire and sunlight. A sanguophage kept as a prisoner gives one colonist every 100 to 140 days, and the game warns that doing it sooner kills him. Half of all sanguophages arrive with their genes already regrowing, for up to 140 days, so a fresh captive may make you wait.

**Ordinary genes** come from the extractor, taken from people who carry them. The captured sanguophage is worth extracting too: besides his archite genes he carries [robust](/database/people/genes#Robust), [superfast wound healing](/database/people/genes#WoundHealing_SuperFast), coagulate, low sleep and longjump legs, and the extractor can take those. [Hussars](/guides/biotech/xenotypes#the-xenotypes-at-a-glance) carry superfast wound healing and unstoppable, and genies carry elongated fingers. Neanderthals and yttakin carry robust as well. The Empire (Royalty) brings the most hussars and genies, 15 % and 10 % of its people. Never sleep, quick study and superclotting belong to no xenotype, so only random genepacks bring them. The extractor takes genes at random, so the more genes a donor carries, the more extractions a chosen one takes, 12 to 20 days apart.

So for the archite genes, a sanguophage is the only sure way and genepacks are a lottery: take the shuttle's master alive and keep him. For ordinary genes, capture raiders of the xenotype that carries the gene. A gene you want in every generation goes in as germline, because a xenogerm lasts only one life. What genes cannot change, a surgeon can replace: the [bionics guide](/guides/colonists/bionics) shows every part and what it is worth.
