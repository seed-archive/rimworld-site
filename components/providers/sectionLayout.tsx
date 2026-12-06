import type { ReactNode } from "react";
import { MessagesProvider } from "@seed-archive/ui/localization";

import {
  ClientScope,
  databaseMessages,
  scopeMessages,
} from "@/lib/i18n/server";

// A section's layout (a server component): its pages' client components get
// the section's scope merged into the root's shared messages
// (docs/messages.md).
export const sectionLayout = (scope: ClientScope) =>
  async function SectionLayout(props: {
    children: ReactNode;
    params: Promise<{ lang: string }>;
  }) {
    const { lang } = await props.params;
    return (
      <MessagesProvider messages={scopeMessages(lang, scope)}>
        {props.children}
      </MessagesProvider>
    );
  };

// A Database page's layout: its own texts and the parts Database pages share
// (`databaseMessages`). A page's key (`genes`, `uniqueWeapons`), or, for the
// group pages' one route, the address's `slug`.
export const databaseLayout = (page?: string) =>
  async function DatabaseLayout(props: {
    children: ReactNode;
    params: Promise<{ lang: string; slug?: string }>;
  }) {
    const { lang, slug } = await props.params;
    return (
      <MessagesProvider messages={databaseMessages(lang, page ?? slug!)}>
        {props.children}
      </MessagesProvider>
    );
  };
