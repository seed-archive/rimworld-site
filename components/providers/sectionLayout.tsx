import type { ReactNode } from "react";
import { MessagesProvider } from "@seed-archive/ui/localization";

import { ClientScope, scopeMessages } from "@/lib/i18n/server";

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
