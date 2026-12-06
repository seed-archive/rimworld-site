# Messages: the server's and the browser's

Every label is a message in `lib/i18n/<lang>.json` (`MESSAGES` in `lib/i18n/index.ts`, by the language of the
address through `messagesLocale`). Only server code imports the catalogue; the browser gets the messages its client
components read, as props.

## On the server

`lib/i18n/server.ts`:

- `serverIntl(lang)`: react-intl's `createIntl` over the whole catalogue, one per language in `INTL_CACHE`. It
  formats ICU (plurals, selects, `{name}` holes) and rich-text tags (`<link>`), so a page renders its text without
  becoming a client component (the home page does). Its `onError` throws: a missing message or value fails the build
  instead of printing a key.
- `serverFormat(lang, id, values)`: `serverIntl(lang).formatMessage` as plain text, for titles, descriptions,
  crumbs and chart labels.

## In the browser

Two functions choose the flat messages the browser gets:

- **Shared** (`sharedMessages(lang)`), on every page: the keys the shared packages read (`MESSAGE_KEYS` of `@seed-archive/ui/localization`),
  every `archive.*` message but the guides' diagrams and charts (`ARCHIVE_SCOPED`), and the menu's labels and lines
  (`MENU_IDS`, from `lib/menu.ts`), which the header and the index pages draw.
- **A scope** (`scopeMessages(lang, scope)`, `ClientScope`, its prefixes in `SCOPE_PREFIXES`) is a section's
  namespaces, without the shared ids:
  - one scope a tool, each with only what its screen reads:
    - `GLOBE`: `pages.globe.*`, `pages.match.*`, `settings.*`;
    - `MAP`: `pages.map.*` and the globe's tile card, match and settings;
    - `THREATS`: `pages.threats.*`;
    - `COLONIST`: `pages.doll.*`, `settings.*`;
    - `RECIPES`: `pages.tools.recipes.*`, `pages.database.craft.*`.

    The Tools index carries only the shared set.
  - `GUIDES`: `archive.guideDiagram.*`.
- **A Database page** (`databaseMessages(lang, page)`): its own texts, `pages.database.<page>.*` (`genes`,
  `uniqueWeapons`, a group page's slug), and the small parts every Database page's components share
  (`DATABASE_SHARED`: the craft labels and DLC names, the filters, the quality table, the creature tables). Where an
  uncrafted thing comes from (`pages.database.sources.*`) goes only to the mechanoids' page (`DATABASE_EXTRA`), the
  one that draws it in the browser. The Database index and its group indexes carry only the shared set.

Who passes them:

- The root layout (`app/[lang]/layout.tsx`) and `app/global-not-found.tsx` give the shared messages to `Providers`
  (`components/providers/providers.tsx`, the archive's shared providers with `locale` and `messages` props).
- A section's layout (each tool's `tools/<tool>/layout.tsx`, `guides/`, `quests/`, each made by `sectionLayout(scope)`
  of `components/providers/sectionLayout.tsx`), and each Database page's own layout (`databaseLayout(page)`; the
  group pages' route `[group]/[slug]` by its slug), wraps its pages in `MessagesProvider` of
  `@seed-archive/ui/localization` with its messages. It merges them into the root's intl: the locale, the
  options and the error handling stay the root's, and no shared message is sent twice.

A section's set is a page's whole need, the messages shown only after a click included: a scope takes whole
namespaces, not the ids a first render uses.

## Tests

`test/client-boundary.test.ts`:

- no client file imports the catalogue (`@/lib/i18n`, `@/lib/i18n/server`, `en.json`);
- every message id a client component names literally is in the shared set and the set of each place it is drawn:
  a Database page's component by its page (the filters and the creature tables on every page that draws them, an
  unlisted Database component on every Database page), `components/guides` the guides', a tool's component by file
  with every tool scope it is drawn in (one not listed fails);
- a section's own message stays out of the shared set and out of another section's, and no scope repeats a shared
  message.

An id built from a template (`` `pages.doll.${key}` ``) is not checked by name. Its namespace has to be in the scope
whole.
