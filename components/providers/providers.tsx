"use client";

import { PropsWithChildren } from "react";
import { Providers as ArchiveProviders } from "@seed-archive/ui/providers";

import { MESSAGES, messagesLocale } from "@/lib/i18n";

// No Supabase yet: the section has no tables and no sign-in of its own until a
// page needs the archive's shared one (D13).
const noSupabase = () => null;

// The archive's shared providers with this section's messages in the page's
// language (D20).
export const Providers = ({
  children,
  lang,
}: PropsWithChildren<{ lang: string }>) => {
  const locale = messagesLocale(lang);
  return (
    <ArchiveProviders
      i18n={{ [locale]: MESSAGES[locale] }}
      defaultLanguage={locale}
      getSupabase={noSupabase}
    >
      {children}
    </ArchiveProviders>
  );
};
