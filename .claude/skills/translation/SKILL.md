---
name: translation
description: How a site's pages and messages are translated into the archive's languages - the English fixed first, the game's words from its own tables, a literal translation, a blind translation back into English, a comparison and a read of the result. Use before translating or re-translating any page, guide, message catalogue or data text of a site.
---

<!-- Shared file. Maintained outside this repository; local edits are overwritten. -->

# Translating a site

The owner, 2026-12-04: one way of translating for every game, the way No Man's Sky and Valheim already did it in
November: translate, translate back, read what came out. Which languages the archive speaks is in the portal's
`docs/languages.md`; how a site's code carries them (react-intl messages, Markdown in `content/<locale>/`, ICU
plurals, lists, one sentence a message) is the `site-code` rule.

## Before anything is translated

1. **The English is right first.** The pages of the part are read for errors and contradictions against their data
   and the generator's docs. An error is fixed in English first (in the generator when the generator writes that
   text), so it is never copied into three languages. Text that cannot be translated as it stands (a sentence glued
   from pieces, English typed in code, a word chosen in code by case) is fixed in code first.
2. **The game's words come from the game.** Every name, term and label the game has in a language is taken from the
   game's own translation tables, looked up by the game's key, and put in place before any sentence is translated,
   so translators find the game's terms already there (`site-code` rule → The game's names).
3. **A glossary a site and language** (`docs/glossary.md`, `docs/glossary-<lang>.md` in the site): each game term
   with its key and its form in the language, the site's own recurring words, how the reader is addressed, the
   typography (quotes, dashes, units, capitals) and the plural forms. The address is the one the game's own voice
   uses to the player in that language, counted in its tables over tips, objectives and interface, never
   characters' speech. A term the community writes differently from the game takes the game's form, except what the
   glossary names (Russian «сид»).
4. **Parts.** The work goes a group of pages at a time, since no context holds every page; each part goes through
   all the steps below before the next one starts.

## The steps, for every page and every language

1. **Translate.** One agent a page (or one message file of a group), literal, never retold or "improved". It keeps
   every placeholder (`{n}`, `{{name}}`, `#`), every tag (`<link>`, `<b>`), every plural branch the language needs,
   and the order and number of the headings, since a translated guide takes the English guide's anchors in order.
   No two agents write one file.
2. **Translate back, blind.** A separate agent, which never sees the English original, translates the new text back
   into English. It gets only the translation and the glossary, so it cannot copy the original's meaning into its
   answer.
3. **Compare.** The session compares the back-translation with the original, sentence by sentence, and lists every
   difference: a meaning changed, lost or added; a number, unit, condition, negation or comparison that moved; a game
   term that is not the glossary's; a placeholder or tag gone. For each one it decides where the fault is:
   - in the translation: the sentence is translated again or corrected;
   - in the English (the back-translation read it another way because the original allows it): the English is fixed
     first, then the sentence translated again;
   - in the back-translation alone (a synonym, a word order): left.
4. **Read the result.** The translation itself is read whole as a native reader of that language reads it: grammar
   and agreement, plural forms beside numbers, the glossary's terms and address, the typography, a sentence that is
   correct but reads as a translation. The session reads it, with one read-only agent per language when the part is
   large; every remark is checked before it is applied.
5. **Check by tests.** The site's translation tests (every English key has its translation, the same placeholders
   and tags, ICU parses, the glossary's forbidden forms absent, no translation older than its English), lint and
   the build.
6. **Publish the page.** A page is listed among the site's translated pages only when its text and every label on it
   are done.

Every language goes through every step, Russian included. The owner's reading is not a step (`working` rule → Never
his reading).

## Records

- A term decided in the comparison or the read goes into the glossary in the same step.
- An error found in the English is fixed there and named in the part's report; a recurring kind of difference
  becomes a line of the glossary or of this skill.
- The site's `docs/` say which parts are translated and where their messages live; the work left is an issue
  (`working` rule → Resume point).
