"use client";

import { useParams, usePathname } from "next/navigation";
import { useIntl } from "react-intl";
import { LanguageSwitcher } from "@seed-archive/ui/language-switcher";
import { SiteHeader } from "@seed-archive/ui/menu";

import { useMenu } from "@/components/archive/useMenu";
import {
  DEFAULT_LOCALE,
  isLocale,
  PUBLISHED,
  withoutLocale,
} from "@/lib/i18n/locales";
import { BASE_PATH } from "@/lib/site";

// The archive's one header (D15), drawn by the shared package: the portal,
// the game's home, the section's menu, the languages this page is in (D20),
// and the archive's account (D13).
export function ArchiveBar() {
  const intl = useIntl();
  const params = useParams<{ lang?: string }>();
  const lang = isLocale(params.lang) ? params.lang : DEFAULT_LOCALE;
  const menu = useMenu(lang);
  // The same page in each published language: every page of the section is
  // in all of them.
  const path = withoutLocale(usePathname());
  const translations = PUBLISHED.map((l) => ({
    lang: l,
    href: `${BASE_PATH}/${l}${path === "/" ? "" : path}`,
  }));
  return (
    <SiteHeader
      name={intl.formatMessage({ id: "archive.game" })}
      home={`/${lang}`}
      portal={`/${lang}`}
      menu={menu}
      actions={<LanguageSwitcher current={lang} translations={translations} />}
    />
  );
}
