// The header's menu (D15: at most Database, Guides, Tools, Quests, named the
// same in every game; "Database" replaced "Catalog", the owner, 2026-11-24):
// each item its index page and the pages in its dropdown, with the sentence
// its index gives each page. An item with no pages yet is a plain link, its
// index noindex and out of the sitemap until the first page.
export type MenuPage = { href: string; id: string; line: string };
export type MenuItem = { id: string; href: string; pages: MenuPage[] };

export const MENU: MenuItem[] = [
  {
    id: "archive.database",
    href: "/database",
    pages: [
      {
        href: "/database/armour",
        id: "archive.armour",
        line: "pages.database.armourLine",
      },
      {
        href: "/database/weapons",
        id: "archive.weapons",
        line: "pages.database.weaponsLine",
      },
      {
        href: "/database/genes",
        id: "archive.genes",
        line: "pages.database.genesLine",
      },
      {
        href: "/database/traits",
        id: "archive.traits",
        line: "pages.database.traitsLine",
      },
      ...[
        "ammo",
        "apparel",
        "utility",
        "implants",
        "drugs",
        "food",
        "materials",
        "mechanoids",
        "art",
      ].map((group) => ({
        href: `/database/${group}`,
        id: `archive.db.${group}`,
        line: `pages.database.${group}Line`,
      })),
      {
        href: "/database/recipes",
        id: "archive.recipes",
        line: "pages.database.recipesLine",
      },
    ],
  },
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
      {
        href: "/guides/combat",
        id: "archive.combat",
        line: "pages.guides.combat",
      },
      {
        href: "/guides/trade",
        id: "archive.trade",
        line: "pages.guides.trade",
      },
      {
        href: "/guides/relations",
        id: "archive.relations",
        line: "pages.guides.relations",
      },
      {
        href: "/guides/genes",
        id: "archive.genes",
        line: "pages.guides.genes",
      },
      {
        href: "/guides/xenotypes",
        id: "archive.xenotypes",
        line: "pages.guides.xenotypes",
      },
      {
        href: "/guides/mechanoids-insects",
        id: "archive.mechanoidsInsects",
        line: "pages.guides.mechanoidsInsects",
      },
      {
        href: "/guides/endings",
        id: "archive.endings",
        line: "pages.guides.endings",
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
  {
    // The quests the guides name, a page each, as No Man's Sky's Quests (the
    // owner, 2026-11-29).
    id: "archive.quests",
    href: "/quests",
    pages: [
      {
        href: "/quests/sanguophage-ship",
        id: "archive.sanguophageShip",
        line: "pages.quests.sanguophageShip",
      },
      {
        href: "/quests/sanguophage-meeting",
        id: "archive.sanguophageMeeting",
        line: "pages.quests.sanguophageMeeting",
      },
      {
        href: "/quests/peace-talks",
        id: "archive.peaceTalks",
        line: "pages.quests.peaceTalks",
      },
    ],
  },
];
