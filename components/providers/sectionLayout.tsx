import type { ReactNode } from "react";

import { SectionMessages } from "@/components/providers/providers";
import { messagesLocale } from "@/lib/i18n";
import { ClientScope, clientMessages } from "@/lib/i18n/server";

// A section's layout (a server component): its pages' client components get
// the shared messages and the section's scope (docs/messages.md).
export const sectionLayout = (scope: ClientScope) =>
  async function SectionLayout(props: {
    children: ReactNode;
    params: Promise<{ lang: string }>;
  }) {
    const { lang } = await props.params;
    return (
      <SectionMessages
        locale={messagesLocale(lang)}
        messages={clientMessages(lang, scope)}
      >
        {props.children}
      </SectionMessages>
    );
  };
