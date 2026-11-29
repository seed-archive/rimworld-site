import { flattenMessages } from "@seed-archive/ui/localization";

import { MESSAGES, messagesLocale } from "@/lib/i18n";

// The messages for a server component in a language, by the same keys the
// client uses (react-intl runs only in the browser): plain `{name}` holes,
// nothing more.
const serverMessages = (lang: string) =>
  flattenMessages(MESSAGES[messagesLocale(lang)]);

export function serverFormat(
  lang: string,
  id: string,
  values: Record<string, string | number> = {},
): string {
  const message = serverMessages(lang)[id] ?? id;
  return message.replace(/\{(\w+)\}/g, (hole, name: string) =>
    name in values ? String(values[name]) : hole,
  );
}
