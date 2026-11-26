import type { NestedMessages } from "@seed-archive/ui/localization";

import en from "./en.json";
import { DEFAULT_LOCALE } from "./locales";

// The messages of every language that has them, by the language of the
// address. A translation is one more entry here (and in PUBLISHED).
export const MESSAGES = { en } satisfies Record<string, NestedMessages>;
export type MessagesLocale = keyof typeof MESSAGES;

// The language of the messages for an address's language: its own when it
// has messages, else the default.
export const messagesLocale = (lang: string | undefined): MessagesLocale =>
  lang !== undefined && lang in MESSAGES
    ? (lang as MessagesLocale)
    : (DEFAULT_LOCALE as MessagesLocale);
