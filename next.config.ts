import type { NextConfig } from "next";

import { DEFAULT_LOCALE, LOCALES, PUBLISHED } from "./lib/i18n/locales";
import { BASE_PATH } from "./lib/site";

// The domain's root, the portal, and the archive's pages it serves.
const PORTAL = "https://seedarchive.gg";
const PORTAL_PAGES = ["privacy", "terms", "release-notes", "support"];

// The first segments of the section's pages after the language (app/[lang]).
const SECTIONS = ["database", "tools", "guides"];

const nextConfig: NextConfig = {
  basePath: BASE_PATH,
  reactStrictMode: true,
  // The root layout sits under [lang], so an address no route answers gets
  // app/global-not-found.tsx (D20).
  experimental: { globalNotFound: true },
  async redirects() {
    // The archive's own pages live in the portal: with or without this
    // section's prefix, they lead there, in the address's language or in
    // English when it names none (D20).
    const langs = LOCALES.join("|");
    const portal = PORTAL_PAGES.flatMap((page) => [
      ...[`/${page}`, `${BASE_PATH}/${page}`].map((from) => ({
        source: from,
        destination: `${PORTAL}/${DEFAULT_LOCALE}/${page}`,
        basePath: false as const,
        permanent: true,
      })),
      {
        source: `${BASE_PATH}/:lang(${langs})/${page}`,
        destination: `${PORTAL}/:lang/${page}`,
        basePath: false as const,
        permanent: true,
      },
    ]);
    // An address without a language: the same page in English, always (D20),
    // never by the browser's language. Only the section's own first segments
    // count, so an unknown language (/rimworld/fr/…) stays a 404.
    const sections = SECTIONS.join("|");
    const bare = [
      { source: "/", destination: `/${DEFAULT_LOCALE}` },
      {
        source: `/:section(${sections})/:path*`,
        destination: `/${DEFAULT_LOCALE}/:section/:path*`,
      },
    ].map((r) => ({ ...r, permanent: true }));
    // A language the section is not translated into yet: the English page,
    // for now (307, D20).
    const later = LOCALES.filter((l) => !PUBLISHED.includes(l)).join("|");
    const untranslated = later
      ? [
          { source: `/:lang(${later})`, destination: `/${DEFAULT_LOCALE}` },
          {
            source: `/:lang(${later})/:path+`,
            destination: `/${DEFAULT_LOCALE}/:path+`,
          },
        ].map((r) => ({ ...r, permanent: false }))
      : [];
    // Pages that moved inside the section (the portal's docs/crafting.md: the
    // recipes went from the Database to Tools; the game-bugs page folded into
    // the Anomaly entities guide, the forum of 2026-12-04).
    const moved = [
      {
        source: `/:lang(${langs})/database/colony/recipes`,
        destination: "/:lang/tools/recipes",
        permanent: true,
      },
      {
        source: `/:lang(${langs})/guides/game/game-bugs`,
        destination: "/:lang/guides/anomaly/entities",
        permanent: true,
      },
    ];
    return [...portal, ...bare, ...untranslated, ...moved];
  },
};

export default nextConfig;
