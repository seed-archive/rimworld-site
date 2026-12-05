---
name: guide-method
description: How the guides of a game played in one order are written (Valheim's way) - a ledger a chapter written before any page, one author a page, a fixed check. Use before writing or rewriting a guide of such a game; another game reads it as an example.
---

<!-- Shared file. Maintained outside this repository; local edits are overwritten. -->

# Writing the guides of a game with an order

> **For a new game, an example, not a recipe** (the owner, 2026-11-21): this method is how Valheim writes, and
> the `guide-method-open` skill how No Man's Sky does. Another game reads both as examples and builds
> its own from its game; it never carries out one of them where it does not fit.

The owner, 2026-11-21: two guide methods, one per kind of game. This one is for a game played in one order (Valheim,
biome after biome); a game without an order follows the `guide-method-open` skill. Worked out by the Valheim session before it rewrote its
seventeen guides; its own findings are in `valheim-site/docs/guide-writing.md`. **A plan, not a proven recipe**: the
owner has not yet read a page made this way. What the first game learns goes into this file.

## Why

Valheim's guides went through a forum of player personas, a judge, a style pass and an SEO pass, and the owner
still could not read past half of the first page. The causes were not in the sentences:

- **The pages answered another reader's questions.** They were planned for the speedrun, then re-voiced for the
  usual player without being derived again.
- **The story was bent to fit the data.** Every measure got a sentence and a table, and facts were invented to carry
  them.
- **A page was a pile of separate answers**, so events happened twice and sections contradicted each other.
- **No one owned the whole page.** Each pass looked at its own part; no one read the page in order as its reader.

## The method

1. **Name the reader and his question.** One baseline reader a guide section, in a sentence, with the question he
   asks of a chapter (Valheim: a player at his own pace, "how do I explore this biome?"). Every other way of playing
   has pages of its own, told in the same order as the chapters.
2. **Write the game down before telling it.** In the generator's notes, for each chapter, how the baseline reader
   lives that part of the game, each fact with its source: the game's data (what the part gives, what is made from
   it, what is dangerous), and players' written guides read as text by a `web-reader` (what players in fact do).
   Nothing is claimed because it suits a measure. An account written for another reader keeps its own name beside
   the new one.
3. **Do not repeat the game.** Read the game's own tutorial and hint texts and leave out what they already tell. The
   site gives what the game does not: the odds, the amounts, the distances.
4. **Measure from where this reader stands.** A distance is counted from the home of the reader a page is written
   for. A measure taken from the wrong place makes the text invent a reason for it.
5. **A ledger a chapter**: what the reader has when he arrives, what he does in order, what he has when he leaves.
   A chapter starts from the previous exit; each event happens once. All the ledgers are written and checked
   against each other before any chapter is written. The owner's reading is not a step (`working` rule → Never his
   reading).
6. **A fact earns its place by a decision of this reader.** A number, table or chart that changes nothing he does
   goes to the page of the player it serves, or stays in a tool. One or two values are a sentence; a table has three
   rows or more of one kind. **A conclusion stands under the data** (the owner, 2026-11-21, first said for No Man's
   Sky): under a table, a sentence or two say what to take, keep or skip, and why, with the numbers that decide it; a
   number the tables do not hold is computed by the generator, never guessed. **A chapter ends with its
   conclusion**, the way into the next chapter inside it, not a bare "next is X".
7. **One author writes the whole page** from its ledger, in the order the reader lives it. Agents bring facts, never
   sentences.
8. **The check before the owner sees a page**: a fixed list of questions, each to be answered no, read top to bottom
   after the previous chapter — anything twice? anything the ledger does not give? another reader's matter? a table
   under three rows? a claim without a source? a number that decides nothing? a joke where a fact should be? One
   independent read-only reader answers the same list. Every remark of the owner becomes a question of the list.
9. **Two readings by the owner before the bulk**: the ledgers, then the first chapter with its part of the other
   ways of playing. The rest is written after both.

## What a game needs to start

- Its guide pages, read whole, with counts that show the faults (tables by rows, repeated events, statistics per
  page).
- The notes on how its game is played, and an honest look at whose game they describe.
- Its catalogue data by chapter, so a chapter links a list instead of copying it.

## The forum, after this

The guide forum (`.claude/skills/guide-forum`) no longer writes pages. Its players may still bring what each way of
playing needs, the questions, the facts and the measures wanted; the page is written by one author by this method.
