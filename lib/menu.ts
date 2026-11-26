// The header's menu (D15: at most Database, Guides, Tools, Quests, named the
// same in every game; "Database" replaced "Catalog", the owner, 2026-11-24):
// each item its index page and the pages in its dropdown, with the sentence
// its index gives each page. An item with no pages yet is a plain link, its
// index noindex and out of the sitemap until the first page.
export type MenuPage = { href: string; id: string; line: string };
export type MenuItem = { id: string; href: string; pages: MenuPage[] };

export const MENU: MenuItem[] = [
  { id: "archive.database", href: "/database", pages: [] },
  {
    id: "archive.guides",
    href: "/guides",
    pages: [
      {
        href: "/guides/storytellers",
        id: "archive.storytellers",
        line: "pages.guides.storytellers",
      },
      {
        href: "/guides/colony-wealth",
        id: "archive.colonyWealth",
        line: "pages.guides.colonyWealth",
      },
      {
        href: "/guides/threats",
        id: "archive.threatsGuide",
        line: "pages.guides.threats",
      },
    ],
  },
  {
    id: "archive.tools",
    href: "/tools",
    pages: [
      { href: "/tools/globe", id: "archive.globe", line: "pages.tools.globe" },
      { href: "/tools/map", id: "archive.map", line: "pages.tools.map" },
      {
        href: "/tools/raid-size",
        id: "archive.threats",
        line: "pages.tools.threats",
      },
    ],
  },
];
