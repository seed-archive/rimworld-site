import type { Metadata } from "next";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { SharedAnalytics } from "@seed-archive/ui/analytics";

import { Providers } from "@/components/providers/providers";
import { alternates } from "@/lib/alternates";
import { manrope } from "@/lib/font";
import { messagesLocale } from "@/lib/i18n";
import { clientMessages } from "@/lib/i18n/server";
import { PUBLISHED } from "@/lib/i18n/locales";
import { BASE_PATH, SHARED_ANALYTICS } from "@/lib/site";

// Every published language is built ahead; any other first segment is no page
// of the section (D20: a language the archive does not have is 404).
export const generateStaticParams = () => PUBLISHED.map((lang) => ({ lang }));
export const dynamicParams = false;

export async function generateMetadata(
  props: LayoutProps<"/[lang]">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "RimWorld seeds — Seed Archive",
    description: "RimWorld planets and maps computed from their seeds.",
    // The home page's (a client page, it sets no metadata); every other page
    // sets its own.
    alternates: alternates(lang, "/"),
    openGraph: {
      siteName: "Seed Archive",
      type: "website",
    },
    // Not open to search engines until the section has its first pages.
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout(props: LayoutProps<"/[lang]">) {
  const { children, params } = props;
  const { lang } = await params;

  return (
    <html lang={lang} className={manrope.variable} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript attribute="class" />
        <Providers
          locale={messagesLocale(lang)}
          messages={clientMessages(lang)}
        >
          {children}
        </Providers>
        <SharedAnalytics basePath={BASE_PATH} endpoint={SHARED_ANALYTICS} />
      </body>
    </html>
  );
}
