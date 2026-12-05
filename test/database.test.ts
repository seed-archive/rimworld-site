import { describe, expect, it } from "vitest";

import {
  BuildingKind,
  type BuildingsData,
} from "@/components/database/BuildingsPage";
import {
  CureKind,
  DiseaseKind,
  type DiseasesData,
  StageEffectKind,
} from "@/components/database/DiseasesPage";
import en from "@/lib/i18n/en.json";
import { bookOfThings, RECIPES } from "@/lib/rimworld/craft";
import { recipeOf } from "@/lib/rimworld/recipe-book";
import buildingsFile from "@/lib/rimworld/buildings.json";
import {
  CreatureKind,
  type CreaturesData,
  MECHANOID_KINDS,
} from "@/lib/rimworld/creatures";
import creaturesFile from "@/lib/rimworld/creatures.json";
import diseasesFile from "@/lib/rimworld/diseases.json";

// The database pages the RimWorld generator's data files fill (docs/database.md):
// every row stands in a group its page draws, every word a row needs is in
// the messages, and a mech a mechanitor gestates keeps its recipe link.

type Messages = { [key: string]: string | Messages };
const message = (id: string) =>
  id
    .split(".")
    .reduce<string | Messages | undefined>(
      (node, part) => (typeof node === "object" ? node[part] : undefined),
      en as Messages,
    );

const { diseases, injuries } = diseasesFile as DiseasesData;
const { buildings } = buildingsFile as BuildingsData;
const { creatures } = creaturesFile as CreaturesData;
const mechs = creatures.filter((c) => MECHANOID_KINDS.includes(c.kind));
const effects = diseases.flatMap((d) => d.stages.flatMap((s) => s.effects));
const cures = diseases.flatMap((d) => d.cures);

describe("the data files", () => {
  // A row of a kind its page does not draw would silently vanish.
  it.each([
    ["diseases", diseases.map((d) => d.kind), Object.values(DiseaseKind)],
    ["buildings", buildings.map((b) => b.kind), Object.values(BuildingKind)],
    ["creatures", creatures.map((c) => c.kind), Object.values(CreatureKind)],
    [
      "stage effects",
      effects.map((e) => e.kind),
      Object.values(StageEffectKind),
    ],
    ["cures", cures.map((c) => c.kind), Object.values(CureKind)],
  ] as const)(
    "every row of %s is of a kind its page draws",
    (_, kinds, known) => {
      const unknown = kinds.filter((k) => !(known as string[]).includes(k));
      expect(unknown).toEqual([]);
    },
  );

  it.each([
    ...Object.values(DiseaseKind).map(
      (k) => `pages.database.diseases.group.${k}`,
    ),
    ...Object.values(BuildingKind).map(
      (k) => `pages.database.buildings.group.${k}`,
    ),
    ...Object.values(CreatureKind).map(
      (k) => `pages.database.creatures.butchered.${k}`,
    ),
    ...[CreatureKind.entity, CreatureKind.insect].map(
      (k) => `pages.database.entities.group.${k}`,
    ),
    ...new Set(
      creatures.flatMap((c) =>
        c.melee.map((a) => `pages.database.creatures.damage.${a.kind}`),
      ),
    ),
    ...Object.values(StageEffectKind).map(
      (k) => `pages.database.diseases.effect.${k}`,
    ),
    ...Object.values(CureKind).map((k) => `pages.database.diseases.cure.${k}`),
    ...new Set(
      creatures.flatMap((c) =>
        c.study ? [`pages.database.entities.study.${c.study.category}`] : [],
      ),
    ),
    ...new Set(
      [...diseases, ...injuries, ...buildings, ...creatures].map(
        (r) => `pages.database.craft.pack.${r.pack}`,
      ),
    ),
  ])("%s is in the messages", (id) => {
    const text = message(id);
    expect(typeof text).toEqual("string");
  });

  it("gives every range from its least to its most", () => {
    const pairs = [
      ...buildings.flatMap((b) => [
        b.hitPoints,
        b.beauty,
        b.work,
        b.value,
        b.comfort,
        b.rest,
      ]),
      ...diseases.flatMap((d) => [
        d.deathDays,
        d.lasts,
        d.worsensFactor,
        d.victims,
      ]),
    ].filter((p) => p !== null);
    const reversed = pairs.filter((p) => p[0] > p[1]);
    expect(reversed).toEqual([]);
  });

  // The page reads a disease's biomes as shortest first, and its stages from
  // the least severity.
  it("orders every disease's biomes and stages", () => {
    const unordered = diseases.filter(
      (d) =>
        d.every.some((e, i) => i > 0 && e[1] < d.every[i - 1][1]) ||
        d.stages.some(
          (s, i) => i > 0 && s.severity <= d.stages[i - 1].severity,
        ),
    );
    expect(unordered.map((d) => d.def)).toEqual([]);
  });

  // Only beds have comfort and rest, only heaters, coolers and fires heat,
  // only turrets have a gun.
  it("gives a building's use only to the kind that has it", () => {
    const misplaced = buildings.filter(
      (b) =>
        (b.comfort !== null) !== (b.kind === BuildingKind.bed) ||
        (b.gun !== null) !== (b.kind === BuildingKind.turret),
    );
    expect(misplaced.map((b) => b.def)).toEqual([]);
  });
});

describe("the mechanoids page", () => {
  const book = bookOfThings(
    mechs.map((m) => m.def),
    "mechanoids",
  );
  // Every mech a recipe makes: a mechanitor gestates it.
  const gestated = [
    ...new Set(
      RECIPES.rows
        .map((r) => r[0])
        .filter((id) => id.startsWith("thing:Mech_"))
        .map((id) => id.slice("thing:".length)),
    ),
  ];

  it.each(gestated)("%s stands on the page with its recipe", (def) => {
    const row = recipeOf(book, def);
    expect(mechs.map((m) => m.def)).toContain(def);
    expect(row?.[0]).toEqual(`thing:${def}`);
  });

  it("lists the mechs that come only as enemies too", () => {
    const hostileOnly = mechs.filter((m) => recipeOf(book, m.def) === null);
    expect(hostileOnly.map((m) => m.def)).toContain("Mech_Termite");
  });

  it("lists Odyssey's drones beside the mechs", () => {
    const drones = mechs.filter((m) => m.kind === CreatureKind.drone);
    expect(drones.map((m) => m.def)).toEqual([
      "Drone_Hunter",
      "Drone_Wasp",
      "Drone_Sentry",
    ]);
  });
});
