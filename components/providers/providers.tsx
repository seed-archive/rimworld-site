"use client";

import { PropsWithChildren } from "react";
import { IntlProvider } from "react-intl";
import { Providers as ArchiveProviders } from "@seed-archive/ui/providers";

// No Supabase yet: the section has no tables and no sign-in of its own until a
// page needs the archive's shared one (D13).
const noSupabase = () => null;

export interface IMessagesProps {
  // The messages' language (`messagesLocale`), and the flat messages the
  // server chose for this part of the page (`clientMessages`): the browser
  // never imports the catalogue.
  locale: string;
  messages: Record<string, string>;
}

// The archive's shared providers with the messages every page's client
// components read (D20).
export const Providers = ({
  children,
  locale,
  messages,
}: PropsWithChildren<IMessagesProps>) => (
  <ArchiveProviders
    i18n={{ [locale]: messages }}
    defaultLanguage={locale}
    getSupabase={noSupabase}
  >
    {children}
  </ArchiveProviders>
);

// A section's messages over the shared ones, for the client components of
// that section's pages (a section's layout).
export const SectionMessages = ({
  children,
  locale,
  messages,
}: PropsWithChildren<IMessagesProps>) => (
  <IntlProvider locale={locale} defaultLocale={locale} messages={messages}>
    {children}
  </IntlProvider>
);
