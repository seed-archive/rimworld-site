import { flattenMessages } from "@seed-archive/ui/localization";
import { createIntl, type IntlShape } from "react-intl/server";

import { MESSAGES, messagesLocale } from "@/lib/i18n";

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
