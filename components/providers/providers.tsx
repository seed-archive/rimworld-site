"use client";

import { PropsWithChildren } from "react";
import { Providers as ArchiveProviders } from "@seed-archive/ui/providers";

// No Supabase yet: the section has no tables and no sign-in of its own until a
// page needs the archive's shared one (D13).
const noSupabase = () => null;

export interface IProvidersProps {
  // The messages' language (`messagesLocale`), and the flat messages every
  // page's client components read (`sharedMessages`), chosen on the server:
  // the browser never imports the catalogue. A section adds its own below
  // (`sectionLayout`).
  locale: string;
  messages: Record<string, string>;
}

// The archive's shared providers in the page's language (D20).
export const Providers = ({
  children,
  locale,
  messages,
}: PropsWithChildren<IProvidersProps>) => (
  <ArchiveProviders
    i18n={{ [locale]: messages }}
    defaultLanguage={locale}
    getSupabase={noSupabase}
  >
    {children}
  </ArchiveProviders>
);
