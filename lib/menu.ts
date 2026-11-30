// The header's menu (D15: at most Database, Guides, Tools, Quests, named the
// same in every game; "Database" replaced "Catalog", the owner, 2026-11-24):
// each item its index page and the pages in its dropdown, with the sentence
// its index gives each page. An item with no pages yet is a plain link, its
// index noindex and out of the sitemap until the first page.
// A page may belong to a group (`archive.group.<group>`), drawn as a heading
// over its pages in the dropdown and on the index.
export type MenuPage = {
  href: string;
  id: string;
  line: string;
  group?: string;
};

// A database page of the generic kind (`/database/<group>`).
const dbPage = (slug: string, group: string): MenuPage => ({
  href: `/database/${slug}`,
  id: `archive.db.${slug}`,
  line: `pages.database.${slug}Line`,
  group,
});
export type MenuItem = { id: string; href: string; pages: MenuPage[] };

export const MENU: MenuItem[] = [
  {
    id: "archive.database",
    href: "/database",
    // In four groups (the owner, 2026-11-30): what a colonist carries and
    // wears, what goes into his body, what the colony makes, and who lives
    // in it.
    pages: [
      {
        href: "/database/weapons",
        id: "archive.weapons",
        line: "pages.database.weaponsLine",
        group: "gear",
      },
      {
        href: "/database/unique-weapons",
        id: "archive.db.uniqueWeapons",
        line: "pages.database.uniqueWeaponsLine",
        group: "gear",
      },
      dbPage("ammo", "gear"),
      {
        href: "/database/armour",
        id: "archive.armour",
        line: "pages.database.armourLine",
        group: "gear",
      },
      dbPage("apparel", "gear"),
      dbPage("utility", "gear"),
      dbPage("implants", "body"),
      dbPage("drugs", "body"),
      dbPage("food", "colony"),
      dbPage("materials", "colony"),
      dbPage("art", "colony"),
      {
        href: "/database/recipes",
        id: "archive.recipes",
        line: "pages.database.recipesLine",
        group: "colony",
      },
      {
        href: "/database/genes",
        id: "archive.genes",
        line: "pages.database.genesLine",
        group: "people",
      },
      {
        href: "/database/traits",
        id: "archive.traits",
        line: "pages.database.traitsLine",
        group: "people",
      },
      dbPage("mechanoids", "people"),
    ],
  },
  {
    id: "archive.guides",
    href: "/guides",
    pages: [
      {
        href: "/guides/landing-site",
        id: "archive.landingSite",
        line: "pages.guides.landingSite",
      },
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
        href: "/guides/factions",
        id: "archive.factions",
        line: "pages.guides.factions",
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
        href: "/guides/bionics",
        id: "archive.bionics",
        line: "pages.guides.bionics",
      },
      {
        href: "/guides/mood",
        id: "archive.mood",
        line: "pages.guides.mood",
      },
      {
        href: "/guides/crafting",
        id: "archive.craftingGuide",
        line: "pages.guides.crafting",
      },
      {
        href: "/guides/food",
        id: "archive.food",
        line: "pages.guides.food",
      },
      {
        href: "/guides/ancient-danger",
        id: "archive.ancientDanger",
        line: "pages.guides.ancientDanger",
      },
      {
        href: "/guides/ruins",
        id: "archive.ruins",
        line: "pages.guides.ruins",
      },
      {
        href: "/guides/site-quests",
        id: "archive.siteQuests",
        line: "pages.guides.siteQuests",
      },
      {
        href: "/guides/ancient-complex",
        id: "archive.ancientComplex",
        line: "pages.guides.ancientComplex",
      },
      {
        href: "/guides/gravcores",
        id: "archive.gravcores",
        line: "pages.guides.gravcores",
      },
      {
        href: "/guides/space-sites",
        id: "archive.spaceSites",
        line: "pages.guides.spaceSites",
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
      { href: "/tools/colonist", id: "archive.doll", line: "pages.tools.doll" },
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
