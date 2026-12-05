"use client";

import { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Providers as ArchiveProviders } from "@seed-archive/ui/providers";

// No Supabase yet: the section has no tables and no sign-in of its own until a
// page needs the archive's shared one (D13).
const noSupabase = () => null;

// The app's one query client (the `react` rule → Server data): what only the
// visitor's browser asks for goes through it. The pages are static and read
// their data on the server, so no request shares it on the server.
const QUERY_CLIENT = new QueryClient();

export interface IProvidersProps {
  // The messages' language (`messagesLocale`), and the flat messages every
  // page's client components read (`sharedMessages`), chosen on the server:
  // the browser never imports the catalogue. A section adds its own below
  // (`sectionLayout`).
  locale: string;
  messages: Record<string, string>;
}

// The archive's shared providers in the page's language (D20), with the
// app's query client.
export const Providers = ({
  children,
  locale,
  messages,
}: PropsWithChildren<IProvidersProps>) => (
  <QueryClientProvider client={QUERY_CLIENT}>
    <ArchiveProviders
      i18n={{ [locale]: messages }}
      defaultLanguage={locale}
      getSupabase={noSupabase}
    >
      {children}
    </ArchiveProviders>
  </QueryClientProvider>
);
