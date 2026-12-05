---
name: guide-method-open
description: How the guides of a game without an order are written (No Man's Sky's way) - a page is a decision, each fact has one home page, a group's page map is written first. Use before writing or rewriting a guide of such a game; another game reads it as an example.
---

<!-- Shared file. Maintained outside this repository; local edits are overwritten. -->

# Writing the guides of a game without an order

> **For a new game, an example, not a recipe** (the owner, 2026-11-21): this method is how No Man's Sky already
> writes, and the `guide-method` skill how Valheim does. Another game reads both as examples and builds its
> own from its game; it never carries out one of them where it does not fit.

The owner, 2026-11-21: two guide methods, one per kind of game. A game played in one order (Valheim, biome after
biome) follows the `guide-method` skill. A game without an order follows this one: a player goes anywhere,
takes any quest, hunts any item for as long as he likes (No Man's Sky). Worked out by the No Man's Sky session;
its reading of its own guides by this method is in `no-mans-sky/docs/guide-writing.md`. **A plan, not a proven
recipe**: the owner has read a page made by neither method yet. What a game learns goes into this file.

## What changes without an order

The linear method rests on a chapter's ledger: what the reader has when he arrives, what he does in order, what he
leaves with. That needs a reader whose state is known at every page; here it is not.

| | A game with an order | A game without one |
|---|---|---|
| The reader's state at a page | known: the previous chapter's exit | unknown: he comes from a search, at any hour of play |
| The unit of a page | a stretch of the game | a decision |
| The order of pages | the order the game is lived | from the largest choice to the smallest; any page may be the first |
| What keeps a thing from being told twice | each event happens once in the ledgers | each fact has one home page; the others link it |
| "From where the reader stands" | distances from his home | numbers as his own screen prints them |
| Other ways of playing | pages of their own beside the chapters | groups of their own: each goal is a group or a section |
| What is written first | the ledgers of all chapters | the page map of a group |

Unchanged: one reader and his question, the game written down before it is told, nothing the game already says, a
fact kept only for a decision, one author a page, a fixed check that finishes the page. The owner's reading is never
a step or a gate (`working` rule → Never his reading).

## The method

1. **One reader, one question for the whole section.** A page is one cut of that question and opens with it in bold,
   in the words a player types, answered in the same line.
2. **A page assumes nothing read before it.** The reader may land on it first. What it relies on is linked in the
   sentence that needs it, never retold; what the reader must know to use the answer (where a number is shown in the
   game, what a word means) is said in a clause.
3. **Pages are ordered by decision, not by time.** The menu is one trip from the largest choice to the smallest
   (No Man's Sky: where to look, what to find, what is only upgraded, who comes along; an item group runs find →
   judge → upgrade → its modules). A page's closing sentence names the next decision of that trip: an offer, not a
   sequel; no page depends on the reader having taken it.
4. **One home for every fact.** A rule, a number or a table lives on one page, the page of the decision it serves.
   Another page that needs it gives the consequence in a clause and links the home.
5. **The page map instead of the ledgers.** Before a group is written or rewritten, it gets a map in the generator's
   notes: one row a page with its question, its answer in a line, the decision it serves, the facts it is the home
   of, and the pages it relies on. Two pages with the same decision are one page; a page with no decision is a tool,
   a catalog list, or nothing. A group's map is written and checked before its pages are written.
6. **The game is written down before it is told.** Every claim is proven in the generator's docs first, with its
   label (`.claude/rules/docs.md`); a page states only what is known. Nothing is claimed because a table would look
   fuller with it.
7. **Do not repeat the game.** What the game's own screens, cards and hints tell is left out. The guides give what
   the game hides: the odds, the limits, where a thing can be at all, what a choice costs later.
8. **Numbers as the reader's screen prints them.** A stat is given in the unit and form of the game's own card, so
   the reader compares it with what he holds. A number measured on one thing says so in the sentence.
9. **A fact earns its place by a decision.** The game names its own few (No Man's Sky's five: where to go, take it or
   leave it, roll again or stop, what to buy, where to place it). A number, table or chart that changes none of them
   leaves the page. A full list is a tool with a filter or a catalog list; the guide says what to pick from it and
   links it once. One or two values are a sentence with the values in it; a table has three rows or more of one
   kind (the one exception: a table that carries pictures, such as a quest's items).

   **A conclusion stands under the data** (the owner, 2026-11-21). The analysed data is what the site brings its
   readers, and a table without its conclusion is not analysis: under a table, or the tables of one thing, a sentence
   or two say what to take, buy, keep or skip, and why, with the numbers that decide it. Where the tables do not hold
   the deciding number, the generator computes it; the text never guesses it.

   **A page ends with its conclusion**, with the link to the next decision inside it; a bare "the next one is X" is
   not an ending.

   **A heading is a question only where a player really types that question** (the page's semantic core lists it);
   then the section's first sentence answers it. Every other heading is a short name. The site is for a living reader
   who came with a question, indexed so that he lands on its answer — never a site written by robots for robots.

   **Pages of similar things stay separate pages** (one page a vehicle, a weapon, a ship), told in the same order,
   each built on what differs; only differences proven in the generator's notes go on a page.
10. **A kind of place, never a place** (`.claude/rules/site-text.md`).
11. **The parts that do have an order follow the linear method.** A quest, an expedition, a build told step by step:
    inside such a page, the steps in order, each once, what the reader has at the end. A quest page says what the
    quest gives before the reader takes it, so it may list the game's own step names.
12. **One author writes the whole page**; agents bring facts, never sentences.
13. **The check before the owner sees a page.** Read whole, as a reader who came from a search. Each answer must be
    no:
    - Does a sentence need another page read first?
    - Is a fact told here that has its home on another page?
    - Is there a table of fewer than three rows, or an empty one?
    - Is there a table, chart or number that changes none of the game's decisions?
    - Does it tell what the game's own screen already tells?
    - Is a number given in another form than the game's card?
    - Is a concrete place named, or a sample size given?
    - Is a claim without its proof in the docs?
    - Does the closing sentence lead where no decision leads?

    One independent read-only reader answers the same list. Every remark of the owner becomes a question of it.
14. **Two readings by the owner before the bulk**: a group's page map, then its first page.
