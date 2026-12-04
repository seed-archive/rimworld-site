import type { AnimalsData } from "@/components/database/AnimalsPage";
import type { GenesData } from "@/components/database/GenesPage";
import animals from "@/lib/rimworld/animals.json";
import { groupLoose, groupRows, RECIPES } from "@/lib/rimworld/craft";
import { type CreaturesData, MECHANOID_KINDS } from "@/lib/rimworld/creatures";
import creatures from "@/lib/rimworld/creatures.json";
import genes from "@/lib/rimworld/genes.json";
import animalIcons from "@/lib/rimworld/icons/animals.json";
import apparelIcons from "@/lib/rimworld/icons/apparel.json";
import foodIcons from "@/lib/rimworld/icons/food.json";
import geneIcons from "@/lib/rimworld/icons/genes.json";
import implantIcons from "@/lib/rimworld/icons/implants.json";
import materialIcons from "@/lib/rimworld/icons/materials.json";
import mechanoidIcons from "@/lib/rimworld/icons/mechanoids.json";

// The things a guide or quest page shows with their icons (docs/guides.md →
// Things): the icon sheets the RimWorld generator draws for the database
// (`public/icons/<sheet>.webp`, each def's tile in `icons/<sheet>.json`),
// reused, never a picture of their own.

export enum IconSheet {
  ANIMALS = "animals",
  APPAREL = "apparel",
  FOOD = "food",
  GENES = "genes",
  IMPLANTS = "implants",
  MATERIALS = "materials",
  MECHANOIDS = "mechanoids",
}

export const ICON_SHEETS: Record<
  IconSheet,
  { columns: number; tiles: Record<string, number> }
> = {
  [IconSheet.ANIMALS]: animalIcons,
  [IconSheet.APPAREL]: apparelIcons,
  [IconSheet.FOOD]: foodIcons,
  [IconSheet.GENES]: geneIcons,
  [IconSheet.IMPLANTS]: implantIcons,
  [IconSheet.MATERIALS]: materialIcons,
  [IconSheet.MECHANOIDS]: mechanoidIcons,
};

// A database page whose rows a guide's things link: its sheet, its address,
// and the game's name of every def it has a row for (the row's id is the def).
export enum ThingPage {
  ANIMALS = "animals",
  FOOD = "food",
  IMPLANTS = "implants",
  MECHANOIDS = "mechanoids",
  XENOTYPES = "xenotypes",
}

// The game's names of a generic crafting page's things, as that page lists
// them (its recipes' products and the things no recipe makes).
function groupLabels(group: string): Record<string, string> {
  const ids = [...groupRows(group).map((r) => r[0]), ...groupLoose(group)];
  return Object.fromEntries(
    ids.map((id) => [id.slice("thing:".length), RECIPES.items[id].label]),
  );
}

export const THING_PAGES: Record<
  ThingPage,
  { sheet: IconSheet; href: string; labels: Record<string, string> }
> = {
  [ThingPage.ANIMALS]: {
    sheet: IconSheet.ANIMALS,
    href: "/database/people/animals",
    labels: Object.fromEntries(
      (animals as AnimalsData).animals.map((a) => [a.def, a.label]),
    ),
  },
  [ThingPage.FOOD]: {
    sheet: IconSheet.FOOD,
    href: "/database/colony/food",
    labels: groupLabels("food"),
  },
  [ThingPage.IMPLANTS]: {
    sheet: IconSheet.IMPLANTS,
    href: "/database/body/implants",
    labels: groupLabels("implants"),
  },
  [ThingPage.MECHANOIDS]: {
    sheet: IconSheet.MECHANOIDS,
    href: "/database/people/mechanoids",
    labels: Object.fromEntries(
      (creatures as CreaturesData).creatures
        .filter((c) => MECHANOID_KINDS.includes(c.kind))
        .map((c) => [c.def, c.label]),
    ),
  },
  [ThingPage.XENOTYPES]: {
    sheet: IconSheet.GENES,
    href: "/database/people/genes",
    labels: Object.fromEntries(
      (genes as GenesData).xenotypes.map(([name, label]) => [name, label]),
    ),
  },
};

// The guides' rows of things by their mark, `<!-- widget:KEY -->`, each in the
// order the page lists them (our own choice, from the page's text).
export const GUIDE_THINGS: Record<string, { page: ThingPage; defs: string[] }> =
  {
    meals: {
      page: ThingPage.FOOD,
      defs: [
        "MealSimple",
        "MealFine",
        "MealFine_Veg",
        "MealFine_Meat",
        "MealLavish",
        "MealLavish_Veg",
        "MealLavish_Meat",
        "MealNutrientPaste",
        "MealSurvivalPack",
        "Pemmican",
      ],
    },
    mechRaiders: {
      page: ThingPage.MECHANOIDS,
      defs: [
        "Mech_Scyther",
        "Mech_Lancer",
        "Mech_Pikeman",
        "Mech_CentipedeBlaster",
        "Mech_CentipedeGunner",
        "Mech_CentipedeBurner",
        "Mech_Militor",
        "Mech_Scorcher",
      ],
    },
    mechBosses: {
      page: ThingPage.MECHANOIDS,
      defs: ["Mech_Diabolus", "Mech_Warqueen", "Mech_Apocriton"],
    },
    bionicsHead: {
      page: ThingPage.IMPLANTS,
      defs: [
        "BionicEye",
        "ArchotechEye",
        "BionicEar",
        "CochlearImplant",
        "AestheticNose",
        "GastroAnalyzer",
        "BionicJaw",
        "BionicTongue",
        "VenomFangs",
      ],
    },
    bionicsArms: {
      page: ThingPage.IMPLANTS,
      defs: [
        "BionicArm",
        "ArchotechArm",
        "SimpleProstheticArm",
        "DrillArm",
        "ElbowBlade",
        "PowerClaw",
        "FieldHand",
        "HandTalon",
        "VenomTalon",
      ],
    },
    bionicsLegs: {
      page: ThingPage.IMPLANTS,
      defs: [
        "BionicLeg",
        "ArchotechLeg",
        "SimpleProstheticLeg",
        "KneeSpike",
        "BionicSpine",
        "RevenantVertebrae",
      ],
    },
    bionicsOrgans: {
      page: ThingPage.IMPLANTS,
      defs: [
        "BionicHeart",
        "SimpleProstheticHeart",
        "DetoxifierLung",
        "DetoxifierKidney",
        "Immunoenhancer",
        "BionicStomach",
        "DetoxifierStomach",
        "NuclearStomach",
        "ReprocessorStomach",
      ],
    },
    bionicsBrain: {
      page: ThingPage.IMPLANTS,
      defs: [
        "Joywire",
        "Painstopper",
        "CircadianAssistant",
        "CircadianHalfCycler",
        "LearningAssistant",
        "Neurocalculator",
        "PsychicReader",
        "PsychicSensitizer",
        "PsychicHarmonizer",
        "Mindscrew",
        "PilotAssistant",
      ],
    },
    bionicsTorso: {
      page: ThingPage.IMPLANTS,
      defs: [
        "ToughskinGland",
        "ArmorskinGland",
        "StoneskinGland",
        "VacskinGland",
        "Coagulator",
        "HealingEnhancer",
        "AestheticShaper",
        "LoveEnhancer",
        "DeathAcidifier",
      ],
    },
    tamingJobs: {
      page: ThingPage.ANIMALS,
      defs: [
        "Husky",
        "LabradorRetriever",
        "Muffalo",
        "Horse",
        "Elephant",
        "Alpaca",
        "Megasloth",
        "Cow",
        "Yak",
        "Chicken",
        "Boomalope",
        "Warg",
        "Bear_Grizzly",
        "Thrumbo",
        "Cat",
      ],
    },
    hiveInsects: {
      page: ThingPage.ANIMALS,
      defs: ["Megascarab", "Spelopede", "Megaspider", "Locust", "HiveQueen"],
    },
    xenotypes: {
      page: ThingPage.XENOTYPES,
      defs: [
        "Hussar",
        "Genie",
        "Dirtmole",
        "Yttakin",
        "Neanderthal",
        "Pigskin",
        "Impid",
        "Waster",
        "Highmate",
        "Starjack",
        "Sanguophage",
      ],
    },
  };

// A quest page's picture beside its h1, by the page's address (our own
// choice): what the quest is about, from the database's sheets.
export const HEAD_ICONS: Record<string, { sheet: IconSheet; def: string }> = {
  "/quests/visitors/sanguophage-meeting": {
    sheet: IconSheet.GENES,
    def: "Sanguophage",
  },
  "/quests/visitors/sanguophage-ship": {
    sheet: IconSheet.GENES,
    def: "Sanguophage",
  },
  "/quests/visitors/hunted-noble": {
    sheet: IconSheet.APPAREL,
    def: "Apparel_Coronet",
  },
  "/quests/visitors/deserter": {
    sheet: IconSheet.IMPLANTS,
    def: "PsychicAmplifier",
  },
  "/quests/loot/alpha-thrumbo": {
    sheet: IconSheet.ANIMALS,
    def: "AlphaThrumbo",
  },
  "/quests/endings/gravcores": {
    sheet: IconSheet.MATERIALS,
    def: "Gravcore",
  },
  "/quests/endings/royal-ascent": {
    sheet: IconSheet.APPAREL,
    def: "Apparel_CrownStellic",
  },
};

// A sheet's sprite as `SlotTile` takes it.
export const spriteOf = (sheet: IconSheet) => ({
  src: `/icons/${sheet}.webp`,
  columns: ICON_SHEETS[sheet].columns,
});
