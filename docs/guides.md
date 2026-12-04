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

## Things

A guide shows the things a section lists with their icons by the same mark as a chart, `<!-- widget:KEY -->`, on
a line of its own where the page lists them (under the section's heading or the sentence that introduces them).
`components/guides/MarkdownGuide.tsx` puts `components/guides/GuideThings.tsx` beside `GuideChart` in place of each
mark; each draws only its own keys, and a key is either a chart or a row of things, never both.

- **The lists** are `GUIDE_THINGS` in `lib/rimworld/guide-things.ts`, hand-written (our own choice, in the page's
  order): each key names its database page (`ThingPage`) and the defs it shows.
- **The pictures** are the database's icon sheets that the RimWorld generator draws (`public/icons/<sheet>.webp`,
  each def's tile in `lib/rimworld/icons/<sheet>.json`, `ICON_SHEETS`), drawn by `SlotTile` of
  `@seed-archive/ui/slot-tile`. A guide adds no picture of its own.
- **The names** are the game's, from the data the database page renders (`THING_PAGES[page].labels`): animals from
  `animals.json`, mechanoids from `creatures.json`, xenotypes from `genes.json`, food and implants from the
  recipes of those generic pages (`groupRows` and `groupLoose`). No message is added: a row holds no words of the
  site's own.
- **The links**: each thing links its row on its database page, `<page>#<def>`. The animals, mechanoids and
  entities pages give a row the def as its id, the genes page each xenotype row its name, and a generic crafting
  page (`GroupTable` in `components/database/Craft.tsx`) each thing in a row its def.
- **The rows**: `meals` (first-colony/food), `mechRaiders` and `mechBosses` (raids/mechanoids), `bionicsHead`,
  `bionicsArms`, `bionicsLegs`, `bionicsOrgans`, `bionicsBrain`, `bionicsTorso` (colonists/bionics), `tamingJobs`
  (colonists/taming), `hiveInsects` (raids/infestations), `xenotypes` (biotech/xenotypes).
- **Sets with no sheet**: buildings (generators), plants (crops), Anomaly's entities, psycasts and fish have no icon
  sheet, so the power, crops, entities, psycasts and fishing guides have no row of things until the generator draws
  one.

### Head icons

A quest page may show a picture beside its h1: `HEAD_ICONS` in `lib/rimworld/guide-things.ts`, keyed by the page's
menu address (`sectionRoutes.tsx` passes it as `href`), each a sheet and a def from the same icon sheets. The
sanguophage meeting and ship show the sanguophage, the hunted noble a coronet, the deserter the psylink neuroformer
he brings, the alpha thrumbo its animal, gravcores the gravcore, Royal Ascent the stellic crown. A page without an
entry shows its h1 alone.

## Diagrams

A guide or quest page places a diagram by the same mark as a chart, `<!-- widget:KEY -->`, on a line of its own
under the section it explains. `components/guides/MarkdownGuide.tsx` puts `components/guides/GuideDiagram` beside
`GuideChart` and `GuideThings` in place of each mark; a key is a chart, a row of things or a diagram, never two.

- **The keys** are the `GuideDiagram` enum in `lib/rimworld/guide-diagrams.ts`; `PLAN_DIAGRAMS` names the ones that
  draw a floor plan.
- **The drawings** are React SVG in `components/guides/GuideDiagram/` (a client component, since it reads the theme
  and react-intl), coloured from Material UI's light palette (`useTheme`), sized in their own units and shrinking to
  a narrow screen:
  - floor plans (`plans.ts`, drawn by `Plan.tsx`): panels of cells, each block a `Tile` (wall, door, sandbags, a
    shooter, a ship part…), with arrows for a path, words on the plan and a legend of its tiles;
  - the hive map (`HiveZone.tsx`): the part of a mountain within the page's 30 cells of your buildings;
  - flows (`flows.ts`, drawn by `Flow.tsx`): one box a step, top to bottom, its words wrapped to the box; a step's
    tone marks a clock that runs on its own (`TIMER`) or the end (`END`);
  - the royal ascent's bar of raid days (`RaidCycles.tsx`) under its flow.
- **The words** are messages under `archive.guideDiagram.<KEY>` in `lib/i18n/<lang>.json`: `caption` (the line under
  the drawing that says what it shows), `panel.<id>` (a panel's title), `legend.<tile>`, a flow step's
  `<id>.title` and `<id>.detail`. Every floor plan adds `archive.guideDiagram.example` to its caption: a plan is an
  example that follows its page's rules, never a layout the game builds.
- **The numbers** a diagram shows are the ones its page states; the game's numbers in the drawings' code (a ship
  part's size, the 30 cells of the hive range, the stellarch's 12 days) are named constants that cite their page.
- **The diagrams**: `killbox` and `doorBlocker` (raids/combat), `hiveZone` (raids/infestations), `prisonLayouts`
  (colonists/captives), `firstHall` (first-colony/first-days), `smallestShip` (quests/endings/own-ship),
  `gravcoreChain` (quests/endings/gravcores), `archonexusMoves` (quests/endings/archonexus), `monolithTimeline`
  (quests/endings/void-monolith), `royalAscentTimeline` (quests/endings/royal-ascent).
- **Not drawn**: the mechhive's layout, landing-site's four hilliness thumbnails and the gravship's reach need
  captures of a generated map, which the site's tools do not export; they wait for the RimWorld generator to draw
  them.

## Languages

Every address names its language (`/rimworld/<lang>/…`, D20): `en`, `ru`, `es`, `de`, of which only `PUBLISHED`
(`lib/i18n/locales.ts`) is built. No language → 308 to `/en/…`; an unpublished one → 307 to the English page; any
other → 404 (`next.config.ts`). Short strings are react-intl messages (`lib/i18n/<lang>.json`), long texts Markdown.

## Tests

`test/guides.test.ts`: every menu page has its labels and text; every link in the guides and quests leads to a page
the menu names, and every anchor to a heading on it. `test/guide-charts.test.ts`: every mark in `content/` has exactly
one widget, a chart or a row of things; every chart stands on a page, has a value for every row and every word in
the English messages, and a page is cut at its marks in order; every row of things stands on a page, and each of its
things has its tile in its sheet and a row on its database page (and none on another page's); every head icon has
its tile and belongs to a menu page, and the sanguophage, hunted-noble and deserter pages have one.
`test/guide-diagrams.test.tsx`: every diagram stands on its page, draws with every word in the English messages,
says it is an example exactly when it is a floor plan, and states no number its page does not; a key that is not a
diagram draws nothing.
