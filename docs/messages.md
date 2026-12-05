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

`clientMessages(lang, scope?)` chooses the flat messages a provider gets:

- **Shared**, on every page: the keys the shared packages read (`MESSAGE_KEYS` of `@seed-archive/ui/localization`),
  every `archive.*` message but the guides' diagrams and charts (`ARCHIVE_SCOPED`), and the menu's labels and lines
  (`MENU_IDS`, from `lib/menu.ts`), which the header and the index pages draw.
- **A scope** (`ClientScope`, its prefixes in `SCOPE_PREFIXES`) adds a section's namespaces:
  - `DATABASE`: `pages.database.*`.
  - `TOOLS`: the globe, map, match, threats and colonist pages' namespaces, the recipe tool's, the database's craft,
    sources and quality (the recipe screen shares the database's tables), and `settings.*`.
  - `GUIDES`: `archive.guideDiagram.*`.

Who passes them (`components/providers/providers.tsx`, both client components):

- The root layout (`app/[lang]/layout.tsx`) and `app/global-not-found.tsx` give the shared messages to `Providers`
  (the archive's shared providers with `locale` and `messages` props).
- A section's layout (`app/[lang]/database/layout.tsx`, `tools/`, `guides/`, `quests/`, each made by
  `sectionLayout(scope)` of `components/providers/sectionLayout.tsx`) wraps its pages in `SectionMessages`, react-intl's `IntlProvider` with the shared messages and the section's scope. A nested provider
  replaces the outer one's messages, so a section's set includes the shared ones (a database page draws the header
  inside its own frame).

A section's set is a page's whole need, the messages shown only after a click included: a scope takes whole
namespaces, not the ids a first render uses.

## Tests

`test/client-boundary.test.ts`:

- no client file imports the catalogue (`@/lib/i18n`, `@/lib/i18n/server`, `en.json`);
- every message id a client component names literally is in the set of its folder's scope (`components/database`
  the Database's, `components/rimworld` the tools', `components/guides` the guides', any other the shared);
- a section's own message stays out of the shared set and out of another section's, and every section's set holds
  the shared one.

An id built from a template (`` `pages.doll.${key}` ``) is not checked by name. Its namespace has to be in the scope
whole.
