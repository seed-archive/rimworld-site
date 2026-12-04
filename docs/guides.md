# Guides, quests and the menu

## The menu

`lib/menu.ts`: the header's items (D15: Database, Guides, Tools, Quests, named the same in every game), each with
its index page and the pages of its dropdown, and the sentence the index gives each page. An item with no pages
yet is a plain link, its index `noindex` and out of the sitemap. A page may belong to a group
(`archive.group.<group>`); the group is a page of its own, `<item>/<group>`, the index of its pages, and its pages
stand under it, `<item>/<group>/<slug>` (an address follows the menu, level by level). The shared header and index
pages of `@seed-archive/ui/menu` draw it, through `components/archive/useMenu.ts`.

An index draws each page as its name, a bold link, with its `line` message below in plain text (the portal's
`docs/seo.md` → An index line): a description that starts with a capital, reads as a whole phrase, holds no colon,
question or markup, is at most `INDEX_LINE_MAX` characters and does not repeat the page's name. `test/guides.test.ts`
checks every line.

## Guides and quests

- Markdown in `content/<lang>/<item>/<group>/<slug>.md` (`lib/content.ts`): the first line the page's h1, the
  second its bold question with the answer. The files are ours, so their HTML is rendered as is.
- Two routes written once for every item with groups (`components/guides/sectionRoutes.tsx`): a group's page, and,
  for Guides and Quests, a page from its Markdown. Every address the menu does not name is a 404. Restart
  `next dev` after adding a page: the static params are cached.
- `components/guides/MarkdownGuide.tsx` frames a page: the header, the trail Home › section › group › page, the h1
  and the body, styled as the other sites' guides (h2 as section headings, links in the theme's colour, tables
  framed).
- A path in the text is written in the page's language (D20): a page of the portal (`/privacy`) gets the language;
  a link of this section gets the section's prefix and the language; a picture only the prefix.
- Guide groups: first colony, raids, colonists, the game, the world, challenges, and one a DLC (Royalty, Ideology,
  Biotech, Anomaly, Odyssey). Quest groups: endings, loot, visitors.

## Charts

A guide or quest page places a chart with a line of its own in its Markdown, `<!-- widget:KEY -->`, under the
section the chart serves and after the sentence that says what to read off it. Markdown keeps the comment as it is;
`components/guides/MarkdownGuide.tsx` cuts the page's HTML at the marks (`splitAtWidgets` in
`lib/rimworld/guide-charts.ts`) and puts `components/guides/GuideChart.tsx` in place of each. A key with no chart
draws nothing. The page stays static: the data is read on the server, and only the chart itself is drawn in the
browser.

- **The data** is `lib/rimworld/guide-charts.json`, written by the RimWorld generator from the game's definitions
  and code, never by hand: one entry a key, with its `kind` and `format` (as `@seed-archive/ui/chart-spec`'s
  `ChartSpec` takes them), its row `labels` (a number, printed in the page's language, or a message id), its
  `series` (a message id and one value a row), its `marks` (a value and a message id, for a bar chart whose labels
  stand above), `labelPosition`, and `title`, `label`, `axis` and an optional `row` as message ids.
- **The words** are messages under `archive.guideChart.<KEY>.<id>` in `lib/i18n/<lang>.json`; `row` (for example
  `Level {value}`) prints a number row.
- **The drawing** is `ChartBlock` of `@seed-archive/ui/chart`, with a switch between the chart and its table; the
  table stays in the HTML under it, for search and for a reader with no JavaScript. Marks are added to the table as
  rows of their own.
- **The charts**: `colonyWealth` (raids/colony-wealth), `combatHitChance` (raids/combat), `cropTemperature`
  (first-colony/crops), `craftingQuality` (colonists/crafting), `caravanSpeed` (world/caravans), `goodwillScale`
  (world/relations), `psycastHeat` (royalty/psycasts), `tradePrice` (world/trade), `endingDays`
  (quests/endings/every-ending).

## Languages

Every address names its language (`/rimworld/<lang>/…`, D20): `en`, `ru`, `es`, `de`, of which only `PUBLISHED`
(`lib/i18n/locales.ts`) is built. No language → 308 to `/en/…`; an unpublished one → 307 to the English page; any
other → 404 (`next.config.ts`). Short strings are react-intl messages (`lib/i18n/<lang>.json`), long texts Markdown.

## Tests

`test/guides.test.ts`: every menu page has its labels and text; every link in the guides and quests leads to a page
the menu names, and every anchor to a heading on it. `test/guide-charts.test.ts`: every mark in `content/` has its
chart, every chart stands on a page, has a value for every row and every word in the English messages, and a page is
cut at its marks in order.
