import type { MetadataRoute } from "next";

import { pageUrl } from "@/lib/alternates";
import { DEFAULT_LOCALE, PUBLISHED } from "@/lib/i18n/locales";
import { groupsOf, MENU } from "@/lib/menu";

// Every page in every language it is translated into, each with its
// alternates (D20). The pages are the header's menu: each item's index, its
// groups' pages where it has them, and its pages; an index with no pages yet
// is left out (noindex, the owner, 2026-11-24).
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...MENU.filter((item) => item.pages.length > 0).flatMap((item) => [
      item.href,
      ...groupsOf(item.href).map((g) => g.href),
      ...item.pages.map((p) => p.href),
    ]),
  ];
  return paths.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(PUBLISHED.map((l) => [l, pageUrl(l, path)])),
      "x-default": pageUrl(DEFAULT_LOCALE, path),
    };
    return PUBLISHED.map((lang) => ({
      url: pageUrl(lang, path),
      alternates: { languages },
    }));
  });
}
