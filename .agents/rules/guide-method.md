---
description: How RimWorld's guides and quest pages are written, from the page map to the check before the owner reads them.
---

# Writing RimWorld's guides

RimWorld's own method (the owner, 2026-11-21: a game builds its method from its game and reads Valheim's and No Man's
Sky's only as examples, the skills `guide-method` and `guide-method-open`). Written 2026-11-24 for the
first group, storytellers and colony wealth; **a plan until the owner has read a page made by it**. What the first
pages teach goes into this file.

## What kind of game this is

RimWorld has no order of places (Valheim's biomes) and no map of places to hunt (No Man's Sky's systems). It has one
colony that grows along two axes the player cannot step outside: **days** and **wealth**. What happens to him is
decided by the storyteller he picked, the difficulty, and those two numbers. So a page is neither a chapter nor a
place: it is **a choice the player makes about his colony's growth** (which storyteller, how fast to get rich, when to
build defences), and its numbers are placed on the days–wealth axis.

| | Valheim (an order) | No Man's Sky (no order) | RimWorld |
|---|---|---|---|
| The unit of a page | a stretch of the game | a decision | a decision about the colony's growth |
| Where the reader stands | the previous chapter's exit | unknown | his day and his wealth, which he can read in the game |
| What keeps a fact single | the ledgers | one home page a fact | one home page a fact |
| Numbers given as | distances from home | the game's card | colony wealth and day, as the History tab and the date show them |
| What the owner reads first | the ledgers | a group's page map | a group's page map |

## Quest pages (the owner, 2026-11-29)

The Quests section (`content/<lang>/quests/<slug>.md`, its facts in the generator's `docs/quests.md`) takes every
quest apart **exhaustively**, the rest of this method applying. Each page answers, in this order:

1. **The card**: the DLC it belongs to; whether it recurs and how often at most (`minRefireDays`), and whether it
   can come at all on your difficulty and in your colony (its conditions, told as days and wealth, never points);
   how long the offer stands.
2. **Declining or ignoring it**: what happens, including nothing.
3. **Taking it**: what comes, when, in game hours and days.
4. **Every branch**: a quest that forks (a random event, a choice, betraying the giver) has each branch told, with
   its chance when the game draws it.
5. **Completing it**: every reward, each with the condition that gives it (a choice offered only when…, a skill
   that sets the odds), and its size by the colony.
6. **Failing it**: what fails it, and what failure costs (goodwill, a raid, nothing).
7. **What you need**: the colonists, skills, buildings, items, caravan or defences the quest asks for.
8. **Take it or not**: and how, with the deciding numbers, as the page's last paragraph, never under a heading
   of its own.

A part with nothing to say gets one sentence ("Declining costs nothing"), never silence. A quest with an ending
keeps its home in the Endings guide; the Quests index links it there.

## The method

1. **One reader, one question a group.** The storytellers-and-wealth group: a player who has started a few colonies
   and is choosing a storyteller and difficulty for the next, or is deciding how fast his colony may grow; his
   question, "what will hit me, and when?". Each page opens with its own cut of it in bold, in a player's words (the
   group's questions as players type them, from a `web-reader`), answered in the same line.
2. **A page assumes nothing read before it.** A reader lands from a search. What it relies on is linked where the
   sentence needs it, never retold.
3. **Place every number on the days–wealth axis.** The game shows the reader his colony wealth (History tab) and the
   day, never his threat points. So a threshold the code keeps in points is told as the wealth and day at which it
   opens, for a stated colony (colonists, difficulty), with the chart that lets the reader set his own. A number is
   never left in points alone.
4. **State the conditions of a number.** Difficulty (Strive to survive unless said), storyteller, colonist count, and
   the DLC a rule comes from (Royalty, Ideology, Biotech, Anomaly, Odyssey; the site computes vanilla with all five).
5. **The game is written down before it is told.** Every claim is in the generator's docs first with its label
   (`docs.md`): the code and data it comes from. A page states only what is known; what is only
   Traced and not Tested in the game is still stated, but never more exactly than the code allows (a random range
   stays a range).
6. **Do not repeat the game.** The storyteller's own description on the selection screen, the difficulty screen's
   texts and the in-game letters are left out. The site gives what the game hides: when, how strong, how often, and
   from what wealth.
7. **No myth sections** (the owner, 2026-11-30: «Мы не разбиватели легенд. Мы аналитический портал»). A page has no
   "Myths" or "What players believe" heading. When a belief players repeat hides a useful number, that number is
   told in the section of the decision it serves, as a plain fact; a belief that changes no decision is left out.
8. **A fact earns its place by a decision.** This group's decisions: which storyteller, which difficulty, how fast to
   grow wealth, what to build before which threat. A number or table that changes none of them leaves the page. One or
   two values are a sentence; a table has three rows or more of one kind. **What to do stands under the data**: a
   sentence or two saying what to choose or build and why, with the deciding numbers, inside the section the data is
   in; a number the tables do not hold is computed by the generator, never guessed. **No "The conclusion" heading**
   (the owner, 2026-11-30): a page is one continuous story, and it ends by handing the reader to the next page of
   that story.
9. **One home for every fact**, the page of the decision it serves; another page gives the consequence in a clause
   and links it.
10. **Interactive where the reader's own colony decides.** A chart or calculator belongs on a guide page when the
    answer depends on the reader's numbers (wealth, colonists, difficulty); the page says what to read off it and
    gives the answer for the stated colony in text, so it reads without touching it.
11. **The page map first.** Before a group is written, its map in the generator's notes: one row a page with its
    question, its answer in a line, the decision, the facts it is the home of, the pages it links. The owner reads the
    map, then the first page, before the rest.
12. **One author writes the whole page**; agents bring facts, never sentences.
12a. **Two readers, two lines of pages** (the owner, 2026-11-25, on Valheim's model): the usual colony and the
    fast start. Each has its own ledgers in the generator's notes (the walkthrough and the fast start), written
    before any page; each page counts from its own reader's start. They are separate pages, never a switch and
    never sections of one another: the fast start is its own page, linked once from the end of the usual stage it
    replaces. A remark for the other kind of player appears only as a footnote, a blockquote opening with the
    mode in bold ("> **Fast start** …").
12b. **Three voices** (the owner, 2026-11-30): the site exists to make a player's game faster and better, showing
    how to get an advantage quickly and with the least losses. The main story is the ordinary player's, who checks
    mechanics and dies to raids and bosses because he does not know how they work. Two threads run beside it: the
    speedrunner, who wants an ending in the fewest days, and the hardcore player, who sets custom rules or forbids
    himself something (no ranged weapons, no melee) — the challenges, organised as Valheim's are. The game has no
    plot order, but every place has its quests; the guides lead the reader through them as one story without an
    order, as No Man's Sky tells its game (`guide-method-open`).
13. **The check before the owner sees a page**, read whole as a reader from a search; each answer must be no:
    - Does a sentence need another page read first?
    - Is a fact told here that has its home on another page?
    - Is a threshold left in points, or a number without its conditions (difficulty, colonists, DLC)?
    - Is a table under three rows, or a number that changes none of the group's decisions?
    - Does it tell what the game's own screens already tell?
    - Is a claim without its proof in the generator's docs, or stated more exactly than the code allows?
    - Is there a "Myths" or "The conclusion" heading?
    - Is a sample size given?

    One independent read-only reader answers the same list. Every remark of the owner becomes a question of it.
