import { flattenMessages, MESSAGE_KEYS } from "@seed-archive/ui/localization";
import { createIntl, type IntlShape } from "react-intl/server";

import { MESSAGES, messagesLocale } from "@/lib/i18n";
import { groupsOf, MENU } from "@/lib/menu";

// One formatter a language, made on first use (a named cache: react-intl keeps
// its parsed messages inside it).
const INTL_CACHE = new Map<string, IntlShape>();

// react-intl's formatter for a server component in a language: the same
// messages as the client's, with ICU (plurals, `{name}` holes) and rich-text
// tags (`<link>`), so a page renders its text on the server instead of
// becoming a client component. A missing message or value throws, so the
// build fails instead of printing a key.
export function serverIntl(lang: string): IntlShape {
  const locale = messagesLocale(lang);
  let intl = INTL_CACHE.get(locale);
  if (!intl) {
    intl = createIntl({
      locale,
      messages: flattenMessages(MESSAGES[locale]),
      onError: (error) => {
        throw error;
      },
    });
    INTL_CACHE.set(locale, intl);
  }
  return intl;
}

// A message as plain text (a title, a description, a crumb), formatted by
// `serverIntl`.
export const serverFormat = (
  lang: string,
  id: string,
  values: Record<string, string | number> = {},
): string => serverIntl(lang).formatMessage({ id }, values);

// The messages the browser gets (the `react` rule: a client component gets
// only what it uses). Every page's client components read the shared
// packages' keys, the header, footer and menu (`archive.*` and the menu's
// labels and lines); a section's client components read their scope's
// namespaces besides.
export enum ClientScope {
  GLOBE = "GLOBE",
  MAP = "MAP",
  THREATS = "THREATS",
  COLONIST = "COLONIST",
  RECIPES = "RECIPES",
  GUIDES = "GUIDES",
}

// Each tool's page carries only what its screen reads: the globe and the map
// share the tile card (`pages.globe.*`), the game's match and the settings'
// fields; the recipe screen uses the database's craft labels.
const SCOPE_PREFIXES: Record<ClientScope, string[]> = {
  [ClientScope.GLOBE]: ["pages.globe.", "pages.match.", "settings."],
  [ClientScope.MAP]: [
    "pages.map.",
    "pages.globe.",
    "pages.match.",
    "settings.",
  ],
  [ClientScope.THREATS]: ["pages.threats."],
  [ClientScope.COLONIST]: ["pages.doll.", "settings."],
  [ClientScope.RECIPES]: ["pages.tools.recipes.", "pages.database.craft."],
  [ClientScope.GUIDES]: ["archive.guideDiagram."],
};

// `archive.*` but the guides' diagrams (their scope) and charts (formatted on
// the server only).
const ARCHIVE = "archive.";
const ARCHIVE_SCOPED = ["archive.guideDiagram.", "archive.guideChart."];

// The menu's labels and lines, as `useMenu` and the index pages read them.
const MENU_IDS = new Set(
  MENU.flatMap((item) => [
    item.id,
    ...item.pages.flatMap((page) => [page.id, page.line]),
    ...groupsOf(item.href).map(
      (g) => `pages${item.href.replace("/", ".")}.group.${g.group}`,
    ),
  ]),
);
const SHARED_IDS = new Set<string>([...MESSAGE_KEYS, ...MENU_IDS]);

const isShared = (id: string) =>
  SHARED_IDS.has(id) ||
  (id.startsWith(ARCHIVE) &&
    !ARCHIVE_SCOPED.some((prefix) => id.startsWith(prefix)));

const pick = (lang: string, keep: (id: string) => boolean) =>
  Object.fromEntries(
    Object.entries(flattenMessages(MESSAGES[messagesLocale(lang)])).filter(
      ([id]) => keep(id),
    ),
  );

// The flat messages the root layout gives the shared `Providers`: what every
// page's client components read.
export const sharedMessages = (lang: string): Record<string, string> =>
  pick(lang, isShared);

// The flat messages a section's layout adds below the root's
// (`MessagesProvider` of `@seed-archive/ui/localization` merges them in): its
// scope's namespaces, without the shared ones the root already has.
const scoped = (lang: string, prefixes: string[]) =>
  pick(
    lang,
    (id) => !isShared(id) && prefixes.some((prefix) => id.startsWith(prefix)),
  );

export const scopeMessages = (
  lang: string,
  scope: ClientScope,
): Record<string, string> => scoped(lang, SCOPE_PREFIXES[scope]);

// A Database page carries only its own texts (`pages.database.<page>.*`) and
// the small parts every Database page's components share: the DLC names and
// the craft labels (`craft`), the filters, the quality table, the creature
// tables. Where an uncrafted thing comes from (`sources`) is read in the
// browser only by the mechanoids' page; elsewhere the server formats it.
const DATABASE_SHARED = [
  "pages.database.craft.",
  "pages.database.filter.",
  "pages.database.quality.",
  "pages.database.creatures.",
];
const DATABASE_EXTRA: Record<string, string[]> = {
  mechanoids: ["pages.database.sources."],
};

export const databaseMessages = (
  lang: string,
  page: string,
): Record<string, string> =>
  scoped(lang, [
    `pages.database.${page}.`,
    ...DATABASE_SHARED,
    ...(DATABASE_EXTRA[page] ?? []),
  ]);
