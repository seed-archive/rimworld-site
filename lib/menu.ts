// The header's menu (D15: at most Database, Guides, Tools, Quests, named the
// same in every game; "Database" replaced "Catalog", the owner, 2026-11-24):
// each item its index page and the pages in its dropdown, with the sentence
// its index gives each page. An item with no pages yet is a plain link, its
// index noindex and out of the sitemap until the first page.
// A page may belong to a group (`archive.group.<group>`). A group is a page of
// its own, `<item>/<group>`, the index of its pages, and its pages stand
// under it, `<item>/<group>/<slug>` (the portal's docs/seo.md: a page's
// address follows the menu, level by level; every level is a page). The
// shared header and index pages draw it (`@seed-archive/ui/menu`,
// `components/archive/useMenu.ts`). A Markdown page names its search title
// (`title`, a message id); its text is `content/<lang><item>/<group>/<slug>.md`.
export type MenuPage = {
  href: string;
  id: string;
  line: string;
  group?: string;
  title?: string;
};

// A database page: its address under its group, its menu label and its
// index sentence; a page with its own component keeps its own ids.
const dbPage = (
  group: string,
  slug: string,
  id = `archive.db.${slug}`,
  line = `pages.database.${slug}Line`,
): MenuPage => ({ href: `/database/${group}/${slug}`, id, line, group });
export type MenuItem = { id: string; href: string; pages: MenuPage[] };

// A Markdown page of a sectioned item: its address, its menu label
// (`archive.<key>`), its index sentence (`pages.<item>.<key>`) and its
// search title (`seo.<key>`).
const markdownPage = (
  item: "guides" | "quests",
  group: string,
  slug: string,
  key: string,
): MenuPage => ({
  href: `/${item}/${group}/${slug}`,
  id: `archive.${key}`,
  line: `pages.${item}.${key}`,
  group,
  title: `seo.${key}`,
});

export const MENU: MenuItem[] = [
  {
    id: "archive.database",
    href: "/database",
    // In four groups (the owner, 2026-11-30): what a colonist carries and
    // wears, what goes into his body, what the colony makes, and who lives
    // in it.
    pages: [
      dbPage("gear", "weapons", "archive.weapons"),
      dbPage(
        "gear",
        "unique-weapons",
        "archive.db.uniqueWeapons",
        "pages.database.uniqueWeaponsLine",
      ),
      dbPage("gear", "ammo"),
      dbPage("gear", "armour", "archive.armour"),
      dbPage("gear", "apparel"),
      dbPage("gear", "utility"),
      dbPage("body", "implants"),
      dbPage("body", "drugs"),
      dbPage("body", "diseases"),
      dbPage("colony", "food"),
      dbPage("colony", "plants"),
      dbPage("colony", "materials"),
      dbPage("colony", "art"),
      dbPage("colony", "research", "archive.db.research"),
      dbPage("colony", "buildings"),
      dbPage("people", "genes", "archive.genes"),
      dbPage("people", "traits", "archive.traits"),
      dbPage("people", "animals", "archive.db.animals"),
      dbPage("people", "mechanoids"),
      dbPage("people", "entities"),
    ],
  },
  {
    // The ordinary player's story in the order a colony lives (the owner,
    // 2026-11-30, after the forum of players: the guides were mixed between
    // sections): the first colony, what attacks it, its people, the world
    // around it. The quests and the endings are the Quests item's.
    id: "archive.guides",
    href: "/guides",
    pages: [
      markdownPage("guides", "first-colony", "words", "words"),
      markdownPage("guides", "first-colony", "easiest-start", "easiestStart"),
      markdownPage("guides", "first-colony", "landing-site", "landingSite"),
      markdownPage("guides", "first-colony", "storytellers", "storytellers"),
      markdownPage("guides", "first-colony", "difficulty", "difficulty"),
      markdownPage("guides", "first-colony", "first-days", "firstDays"),
      markdownPage("guides", "first-colony", "food", "food"),
      markdownPage("guides", "first-colony", "crops", "crops"),
      markdownPage("guides", "first-colony", "power", "power"),
      markdownPage("guides", "first-colony", "temperature", "temperature"),
      markdownPage("guides", "raids", "threats", "threatsGuide"),
      markdownPage("guides", "raids", "colony-wealth", "colonyWealth"),
      markdownPage("guides", "raids", "combat", "combat"),
      markdownPage("guides", "raids", "weapons-and-armour", "weaponsGuide"),
      markdownPage("guides", "raids", "mechanoids", "mechanoids"),
      markdownPage("guides", "raids", "infestations", "infestations"),
      markdownPage("guides", "raids", "wounds-and-disease", "woundsAndDisease"),
      markdownPage("guides", "colonists", "mood", "mood"),
      markdownPage("guides", "colonists", "rooms", "rooms"),
      markdownPage("guides", "colonists", "bionics", "bionics"),
      markdownPage("guides", "colonists", "recruiting", "recruiting"),
      markdownPage("guides", "colonists", "captives", "captives"),
      markdownPage("guides", "colonists", "taming", "taming"),
      markdownPage("guides", "colonists", "crafting", "craftingGuide"),
      markdownPage("guides", "world", "factions", "factions"),
      markdownPage("guides", "world", "relations", "relations"),
      markdownPage("guides", "world", "trade", "trade"),
      markdownPage("guides", "world", "caravans", "caravans"),
      markdownPage("guides", "world", "roads", "roads"),
      // A group a DLC (the owner, 2026-11-30): what each expansion adds, its
      // mechanics on its own pages; the base game's pages link into them.
      markdownPage("guides", "royalty", "empire", "empire"),
      markdownPage("guides", "royalty", "psycasts", "psycasts"),
      markdownPage("guides", "ideology", "ideoligion", "ideoligion"),
      markdownPage("guides", "ideology", "slaves", "slaves"),
      markdownPage("guides", "ideology", "relics", "relics"),
      markdownPage("guides", "biotech", "xenotypes", "xenotypes"),
      markdownPage("guides", "biotech", "genes", "genesGuide"),
      markdownPage("guides", "biotech", "mechanitor", "mechanitor"),
      markdownPage("guides", "biotech", "pollution", "pollution"),
      markdownPage("guides", "anomaly", "entities", "anomaly"),
      markdownPage("guides", "anomaly", "obelisks", "obelisks"),
      markdownPage("guides", "anomaly", "ghouls", "ghouls"),
      markdownPage("guides", "odyssey", "gravship", "gravship"),
      markdownPage("guides", "odyssey", "fishing", "fishing"),
      // The threads beside the ordinary player's story, as Valheim's
      // challenges (the owner, 2026-11-30): the hardcore player's pages
      // first, the speedrunner's pair last (the forum, 2026-12-04).
      markdownPage("guides", "challenges", "hardcore", "hardcore"),
      markdownPage("guides", "challenges", "extreme-biomes", "extremeBiomes"),
      markdownPage("guides", "challenges", "weapon-rules", "weaponRules"),
      markdownPage("guides", "challenges", "other-rules", "otherRules"),
      markdownPage("guides", "challenges", "mole-people", "molePeople"),
      markdownPage("guides", "challenges", "speedrun", "speedrun"),
      markdownPage(
        "guides",
        "challenges",
        "a-speedrunners-start",
        "speedrunnersStart",
      ),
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
      // What is made where (the portal's docs/crafting.md → The recipe
      // tool): the Recipes group, its crafting and cooking pages.
      {
        href: "/tools/recipes/crafting",
        id: "archive.recipePage.crafting",
        line: "pages.tools.recipes.craftingLine",
        group: "recipes",
      },
      {
        href: "/tools/recipes/cooking",
        id: "archive.recipePage.cooking",
        line: "pages.tools.recipes.cookingLine",
        group: "recipes",
      },
    ],
  },
  {
    // The places and quests a colony goes out to, a page each, as No Man's
    // Sky's Quests (the owner, 2026-11-29); in three groups since
    // 2026-11-30: places to loot, visitors who come to you, and the endings.
    id: "archive.quests",
    href: "/quests",
    pages: [
      markdownPage("quests", "loot", "ancient-danger", "ancientDanger"),
      markdownPage("quests", "loot", "ruins", "ruins"),
      markdownPage("quests", "loot", "ancient-complex", "ancientComplex"),
      markdownPage("quests", "loot", "site-quests", "siteQuests"),
      markdownPage("quests", "loot", "space-sites", "spaceSites"),
      markdownPage("quests", "loot", "alpha-thrumbo", "alphaThrumbo"),
      // The hunted noble first: it starts the archon clock.
      markdownPage("quests", "visitors", "hunted-noble", "huntedNoble"),
      markdownPage("quests", "visitors", "peace-talks", "peaceTalks"),
      markdownPage("quests", "visitors", "deserter", "deserter"),
      markdownPage(
        "quests",
        "visitors",
        "sanguophage-meeting",
        "sanguophageMeeting",
      ),
      markdownPage("quests", "visitors", "sanguophage-ship", "sanguophageShip"),
      markdownPage("quests", "endings", "every-ending", "endings"),
      markdownPage("quests", "endings", "ship-to-the-stars", "shipToTheStars"),
      markdownPage("quests", "endings", "royal-ascent", "royalAscent"),
      markdownPage("quests", "endings", "own-ship", "ownShip"),
      markdownPage("quests", "endings", "archonexus", "archonexus"),
      markdownPage("quests", "endings", "void-monolith", "voidMonolith"),
      // Gravcores are the road to the mechhive.
      markdownPage("quests", "endings", "gravcores", "gravcores"),
      markdownPage("quests", "endings", "mechhive", "mechhive"),
    ],
  },
];

// A menu item by its address.
export const itemOf = (href: string) => MENU.find((m) => m.href === href)!;

// An item's groups in menu order, each with its pages; none for an item whose
// pages have no group. Tools mixes pages of its own with one group, Recipes.
export const groupsOf = (href: string) => {
  const pages = itemOf(href).pages.filter((p) => p.group);
  return [...new Set(pages.map((p) => p.group!))].map((group) => ({
    group,
    href: `${href}/${group}`,
    pages: pages.filter((p) => p.group === group),
  }));
};
