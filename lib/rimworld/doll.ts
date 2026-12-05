// The colonist calculator ("the doll"): the game's formulas for a colonist's
// value, capacities, attacks, armour and comfort, over the data the RimWorld
// generator writes (`doll.json`). Every formula and number is the game's, as
// traced in the generator's docs (value, armour by body part, bionics,
// attacks); the doll's choices of what to show are marked.

// The calculator imports both tables whole, in the browser, because it
// computes with all of them: every body part, implant, apparel, stuff,
// weapon and trait is a choice the visitor can make, and the formulas read
// their stats by name as the colonist changes (`statMods`, `WORK_STATS`).
// They are about 13 KB of the page's download after compression.
import data from "./doll.json";
import quality from "./quality.json";

type Numbers = Record<string, number>;
export type Tool = {
  label: string | null;
  capacities: string[];
  power: number;
  cooldown: number | null;
  chance: number | null;
  pierce: number | null;
  group: string | null;
};
export type BodyPart = {
  def: string;
  label: string | null;
  parent: number | null;
  coverage: number | null;
  depth: string | null;
  height: string | null;
  groups: string[];
  hitPoints: number | null;
  tags: string[];
};
export type CapMod = {
  capacity: string;
  offset: number | null;
  postFactor: number | null;
  setMax: number | null;
};
export type Part = {
  recipe: string;
  def: string;
  label: string | null;
  pack: string;
  replaces: boolean;
  on: string[];
  efficiency: number | null;
  partOffset: number | null;
  capMods: CapMod[];
  statOffsets: Numbers;
  statFactors: Numbers;
  painFactor: number | null;
  tools: Tool[];
  value: number | null;
  priceImpact: boolean;
  medicine: number | null;
};
export type Apparel = {
  def: string;
  label: string | null;
  pack: string;
  layers: string[];
  groups: string[];
  stuff: string[];
  stats: Numbers;
  worn: Numbers;
  wornFactors: Numbers;
};
export type Stuff = {
  def: string;
  label: string | null;
  categories: string[];
  stats: Numbers;
  factors: Numbers;
};
export type Weapon = {
  def: string;
  label: string | null;
  pack: string;
  stuff: string[];
  stats: Numbers;
  worn: Numbers;
  tools: Tool[];
  warmup: number | null;
  burst: number | null;
  gap: number | null;
  range: number | null;
  damage: number | null;
  pierce: number | null;
};
export type TraitDegree = {
  def: string;
  degree: number;
  label: string;
  pack: string;
  statOffsets: Numbers;
  statFactors: Numbers;
  value: number | null;
};

const DATA = data as unknown as {
  body: BodyPart[];
  human: { stats: Numbers; tools: Tool[] };
  parts: Part[];
  apparel: Apparel[];
  stuffs: Stuff[];
  weapons: Weapon[];
  traits: TraitDegree[];
};
export const BODY = DATA.body;
export const PARTS = DATA.parts;
export const APPAREL = DATA.apparel;
export const STUFFS = DATA.stuffs;
export const WEAPONS = DATA.weapons;
export const TRAITS = DATA.traits;
const HUMAN = DATA.human;
const QUALITY = quality as unknown as Record<string, { factors: number[] }>;

// The game's quality levels, Awful 0 … Legendary 6.
export const QUALITIES = [
  "awful",
  "poor",
  "normal",
  "good",
  "excellent",
  "masterwork",
  "legendary",
] as const;
export const NORMAL = 2;
const qualityFactor = (stat: string, q: number) =>
  QUALITY[stat]?.factors[q] ?? 1;

// The twelve skills (`SkillDef`), in the game's order.
export const SKILLS = [
  "Shooting",
  "Melee",
  "Construction",
  "Mining",
  "Cooking",
  "Plants",
  "Animals",
  "Crafting",
  "Artistic",
  "Medicine",
  "Social",
  "Intellectual",
] as const;
export type Skill = (typeof SKILLS)[number];

// A piecewise linear curve, flat beyond its ends (the game's `SimpleCurve`).
type Curve = [number, number][];
function evaluate(curve: Curve, x: number): number {
  if (x <= curve[0][0]) return curve[0][1];
  for (let i = 1; i < curve.length; i++) {
    const [x1, y1] = curve[i];
    if (x <= x1) {
      const [x0, y0] = curve[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return curve[curve.length - 1][1];
}
const lerp = (a: number, b: number, t: number) =>
  a + (b - a) * Math.min(Math.max(t, 0), 1);

// --- The body ------------------------------------------------------------

const children: number[][] = BODY.map(() => []);
BODY.forEach((p, i) => {
  if (p.parent !== null) children[p.parent].push(i);
});
function descendants(i: number): number[] {
  const out: number[] = [];
  const stack = [...children[i]];
  while (stack.length) {
    const j = stack.pop()!;
    out.push(j);
    stack.push(...children[j]);
  }
  return out;
}
function ancestors(i: number): number[] {
  const out: number[] = [];
  for (let p = BODY[i].parent; p !== null; p = BODY[p].parent) out.push(p);
  return out;
}

// A part's share of all hits: its coverage down the tree, less what its
// children take (`BodyDef`, coverageAbs; the root's coverage is 1).
export const COVERAGE: number[] = (() => {
  const own = BODY.map((p) => (p.parent === null ? 1 : (p.coverage ?? 1)));
  const chain = BODY.map((_, i) =>
    [i, ...ancestors(i)].reduce((m, j) => m * own[j], 1),
  );
  return BODY.map(
    (_, i) => chain[i] * (1 - children[i].reduce((s, c) => s + own[c], 0)),
  );
})();
// Melee hits only outside parts (`BodyPartDepth` not Inside), shares renormalised.
const OUTSIDE = BODY.map((p) => p.depth !== "Inside");
const OUTSIDE_TOTAL = COVERAGE.reduce((s, c, i) => s + (OUTSIDE[i] ? c : 0), 0);

// The doll's slots: every body part a surgery fits on (`RecipeDef
// appliedOnFixedBodyParts`). Brain and torso take several implants; every
// other slot one item (an implant on a limb needs the natural limb, so it
// cannot stand beside a replacement).
export const MULTI_SLOTS = new Set(["Brain", "Torso"]);
const SLOT_DEFS = new Set(PARTS.flatMap((p) => p.on));
export const SLOTS: { index: number; def: string; label: string }[] = BODY.map(
  (p, index) => ({ index, def: p.def, label: p.label ?? p.def }),
).filter((s) => SLOT_DEFS.has(s.def));
export const partsFor = (def: string) =>
  PARTS.filter((p) => p.on.includes(def));
export const partByRecipe = (recipe: string) =>
  PARTS.find((p) => p.recipe === recipe);

// --- The colonist --------------------------------------------------------

export type Worn = { def: string; stuff: string | null; quality: number };
export type Colonist = {
  age: number;
  skills: Record<Skill, number>;
  traits: string[]; // `def:degree`
  installed: Record<number, string[]>; // body index → recipes
  apparel: Worn[];
  weapon: Worn | null;
};
export const traitKey = (t: TraitDegree) => `${t.def}:${t.degree}`;

function installedParts(c: Colonist): { at: number; part: Part }[] {
  return Object.entries(c.installed).flatMap(([at, recipes]) =>
    recipes
      .map((r) => partByRecipe(r))
      .filter((p): p is Part => !!p)
      .map((part) => ({ at: Number(at), part })),
  );
}
const chosenTraits = (c: Colonist) =>
  TRAITS.filter((t) => c.traits.includes(traitKey(t)));
export const stuffOf = (def: string | null) =>
  def ? STUFFS.find((s) => s.def === def) : undefined;
export const apparelOf = (def: string) => APPAREL.find((a) => a.def === def);
export const weaponOf = (def: string) => WEAPONS.find((w) => w.def === def);

// Every stat offset and factor on the colonist: traits, parts, worn gear
// (`StatWorker.GetValueUnfinalized`: offsets are added, then factors multiply).
function statMods(
  c: Colonist,
  stat: string,
): { offset: number; factor: number } {
  let offset = 0;
  let factor = 1;
  for (const t of chosenTraits(c)) {
    offset += t.statOffsets[stat] ?? 0;
    factor *= t.statFactors[stat] ?? 1;
  }
  for (const { part } of installedParts(c)) {
    offset += part.statOffsets[stat] ?? 0;
    factor *= part.statFactors[stat] ?? 1;
  }
  for (const w of c.apparel) {
    const a = apparelOf(w.def);
    offset += a?.worn[stat] ?? 0;
    factor *= a?.wornFactors[stat] ?? 1;
  }
  if (c.weapon) offset += weaponOf(c.weapon.def)?.worn[stat] ?? 0;
  return { offset, factor };
}

// --- Capacities (`PawnCapacityWorker_*`, `PawnCapacityUtility`) ---------

export const CAPACITIES = [
  "Consciousness",
  "Sight",
  "Hearing",
  "Moving",
  "Manipulation",
  "Talking",
  "Eating",
  "Breathing",
  "BloodFiltration",
  "BloodPumping",
  "Metabolism",
] as const;
export type Capacity = (typeof CAPACITIES)[number];
// Moving below this is not capable (`PawnCapacityDef minForCapable`).
const MOVING_MIN_FOR_CAPABLE = 0.15;
// The best of two eyes or ears weighs this (`PartEfficiencySpecialWeight`).
const BEST_WEIGHT = 0.75;
// A limb's digits weigh this in it: fingers, toes (`appendageWeight`).
const FINGER_WEIGHT = 0.8;
const TOE_WEIGHT = 0.4;
// Moving needs at least half the legs working (`functionalPercentage`).
const MIN_LEGS = 0.4999;
// How much breathing, blood pumping and filtration pull other capacities.
const PULL_BREATHING = 0.2;
const PULL_PUMPING = 0.2;
const PULL_FILTRATION = 0.1;

export function capacities(c: Colonist): Record<Capacity, number> {
  const parts = installedParts(c);
  const replaced = new Map<number, number>();
  const offsets = new Map<number, number>();
  for (const { at, part } of parts) {
    if (part.replaces) replaced.set(at, part.efficiency ?? 1);
    if (part.partOffset)
      offsets.set(at, (offsets.get(at) ?? 0) + part.partOffset);
  }
  // A part takes the efficiency of a replacement above it; else its own.
  const efficiency = (i: number) => {
    const above = ancestors(i).find((a) => replaced.has(a));
    if (above !== undefined) return replaced.get(above)!;
    return Math.max((replaced.get(i) ?? 1) + (offsets.get(i) ?? 0), 0);
  };
  // In a limb a part under a replacement counts 1: the replacement counts once.
  const immediate = (i: number) =>
    ancestors(i).some((a) => replaced.has(a)) ? 1 : efficiency(i);
  const tagged = (tag: string) =>
    BODY.map((p, i) => (p.tags.includes(tag) ? i : -1)).filter((i) => i >= 0);
  const tag = (t: string, max = Infinity, best = -1) => {
    const es = tagged(t).map(efficiency);
    if (!es.length) return 1;
    const sum = es.reduce((s, e) => s + e, 0);
    let v = sum / es.length;
    if (best >= 0 && es.length >= 2) {
      const top = Math.max(...es);
      v = top * best + ((sum - top) / (es.length - 1)) * (1 - best);
    }
    return Math.min(v, max);
  };
  const limb = (core: string, segment: string, digit: string, w: number) => {
    const cores = tagged(core);
    const levels = cores.map((ci) => {
      let top = ci;
      while (
        BODY[top].parent !== null &&
        BODY[BODY[top].parent!].tags.includes(segment)
      )
        top = BODY[top].parent!;
      const under = [top, ...descendants(top)];
      let l = immediate(ci);
      for (const s of under)
        if (BODY[s].tags.includes(segment)) l *= immediate(s);
      const digits = under.filter((d) => BODY[d].tags.includes(digit));
      if (digits.length) {
        const avg =
          digits.reduce((s, d) => s + immediate(d), 0) / digits.length;
        l = l + (l * avg - l) * w;
      }
      return l;
    });
    const working = levels.filter((l) => l > 0).length / levels.length;
    return {
      level: levels.reduce((s, l) => s + l, 0) / levels.length,
      working,
    };
  };
  const mods = (cap: Capacity, raw: number) => {
    let level = raw;
    let post = 1;
    let max = Infinity;
    if (raw > 0)
      for (const { part } of parts)
        for (const m of part.capMods)
          if (m.capacity === cap) {
            level += m.offset ?? 0;
            post *= m.postFactor ?? 1;
            if (m.setMax !== null) max = Math.min(max, m.setMax);
          }
    return Math.max(Math.min(level * post, max), 0);
  };
  const breathing = mods(
    "Breathing",
    tag("BreathingSource") *
      tag("BreathingPathway", 1) *
      tag("BreathingSourceCage", 1),
  );
  const pumping = mods("BloodPumping", tag("BloodPumpingSource"));
  const filtration = mods(
    "BloodFiltration",
    tag("BloodFiltrationKidney") * tag("BloodFiltrationLiver"),
  );
  let mind = tag("ConsciousnessSource");
  mind = lerp(mind, mind * Math.min(pumping, 1), PULL_PUMPING);
  mind = lerp(mind, mind * Math.min(breathing, 1), PULL_BREATHING);
  mind = lerp(mind, mind * Math.min(filtration, 1), PULL_FILTRATION);
  const consciousness = mods("Consciousness", mind);
  const legs = limb(
    "MovingLimbCore",
    "MovingLimbSegment",
    "MovingLimbDigit",
    TOE_WEIGHT,
  );
  let moving =
    legs.working < MIN_LEGS ? 0 : legs.level * tag("Pelvis") * tag("Spine");
  moving = lerp(moving, moving * breathing, PULL_BREATHING);
  moving = lerp(moving, moving * pumping, PULL_PUMPING);
  moving *= Math.min(consciousness, 1);
  const arms = limb(
    "ManipulationLimbCore",
    "ManipulationLimbSegment",
    "ManipulationLimbDigit",
    FINGER_WEIGHT,
  );
  const jaw = (source: string) => tag(source) * tag("TalkingPathway", 1);
  return {
    Consciousness: consciousness,
    Sight: mods("Sight", tag("SightSource", Infinity, BEST_WEIGHT)),
    Hearing: mods("Hearing", tag("HearingSource", Infinity, BEST_WEIGHT)),
    Moving: mods("Moving", moving),
    Manipulation: mods("Manipulation", arms.level * consciousness),
    Talking: mods(
      "Talking",
      jaw("TalkingSource") * tag("Tongue", 1) * consciousness,
    ),
    Eating: mods("Eating", jaw("EatingSource") * consciousness),
    Breathing: breathing,
    BloodFiltration: filtration,
    BloodPumping: pumping,
    Metabolism: mods("Metabolism", tag("MetabolismSource")),
  };
}

// --- Market value (`PriceUtility.PawnQualityPriceFactor`, `StatWorker_MarketValue`)

// The race's base value (`ThingDef Human statBases/MarketValue`).
const BASE_VALUE = HUMAN.stats.MarketValue ?? 1750;
// The mean skill → factor (`PriceUtility.AverageSkillCurve`).
const SKILL_VALUE_CURVE: Curve = [
  [0, 0.2],
  [5.5, 1],
  [20, 3],
];
// The whole value by biological years (`StatPart_Age` on MarketValue).
const AGE_VALUE_CURVE: Curve = [
  [3, 0.5],
  [13, 0.9],
  [18, 1],
];
// The life stage factor inside the quality factor (`LifeStageDef
// marketValueFactor`): baby to 3, child to 9, preteen to 13, then 1.
const LIFE_STAGES: [number, number][] = [
  [3, 0.5],
  [9, 0.9],
  [13, 0.95],
];
// Not capable of a capacity: this factor (`PriceUtility`); else lerp(0.5, 1).
const INCAPABLE_FACTOR = 0.6;
// One point of beauty adds this to the factor; the factor's floor.
const BEAUTY_FACTOR = 0.2;
const MIN_FACTOR = 0.1;
// Values above this round to 5 (`MarketValue roundToFiveOver`).
const ROUND_TO_FIVE_OVER = 200;

export type Value = {
  capacities: number;
  skills: number;
  stage: number;
  traits: number;
  beauty: number;
  factor: number;
  implants: number;
  age: number;
  total: number;
};
export function marketValue(c: Colonist, caps = capacities(c)): Value {
  const capFactor = CAPACITIES.reduce((f, cap) => {
    const level = caps[cap];
    const capable =
      cap === "Moving" ? level > MOVING_MIN_FOR_CAPABLE : level > 0;
    return f * (capable ? lerp(0.5, 1, level) : INCAPABLE_FACTOR);
  }, 1);
  const mean = SKILLS.reduce((s, k) => s + c.skills[k], 0) / SKILLS.length;
  const skills = evaluate(SKILL_VALUE_CURVE, mean);
  const stage = LIFE_STAGES.find(([to]) => c.age < to)?.[1] ?? 1;
  const traits = chosenTraits(c).reduce((s, t) => s + (t.value ?? 0), 0);
  const beauty = beautyOf(c);
  const factor = Math.max(
    capFactor * skills * stage + traits + beauty * BEAUTY_FACTOR,
    MIN_FACTOR,
  );
  const implants = installedParts(c)
    .filter(({ part }) => part.priceImpact)
    .reduce((s, { part }) => s + (part.value ?? 0), 0);
  const age = evaluate(AGE_VALUE_CURVE, Math.floor(c.age));
  let total = Math.max((BASE_VALUE * factor + implants) * age, 0);
  if (total > ROUND_TO_FIVE_OVER) total = Math.round(total / 5) * 5;
  return {
    capacities: capFactor,
    skills,
    stage,
    traits,
    beauty,
    factor,
    implants,
    age,
    total,
  };
}
export const beautyOf = (c: Colonist) => statMods(c, "PawnBeauty").offset;

// --- Stats fed by capacities (`StatDef capacityFactors / capacityOffsets`) -

// Human move speed (`ThingDef Human statBases/MoveSpeed`), cells a second.
const BASE_MOVE_SPEED = HUMAN.stats.MoveSpeed ?? 4.6;
export function moveSpeed(c: Colonist, caps = capacities(c)): number {
  const { offset, factor } = statMods(c, "MoveSpeed");
  return Math.max((BASE_MOVE_SPEED + offset) * factor * caps.Moving, 0);
}

// Work stats and their capacity factors: [capacity, weight, max]
// (`StatDef.tsv`, docs/trace-bionics.md → How capacities feed stats).
export const WORK_STATS: [string, [Capacity, number, number][]][] = [
  [
    "ConstructionSpeed",
    [
      ["Manipulation", 1, Infinity],
      ["Sight", 0.2, 1],
    ],
  ],
  [
    "MiningSpeed",
    [
      ["Manipulation", 1, Infinity],
      ["Sight", 0.5, 1],
    ],
  ],
  [
    "PlantWorkSpeed",
    [
      ["Manipulation", 1, Infinity],
      ["Sight", 0.3, 1],
    ],
  ],
  [
    "GeneralLaborSpeed",
    [
      ["Manipulation", 1, Infinity],
      ["Sight", 0.5, 1],
    ],
  ],
  [
    "ResearchSpeed",
    [
      ["Manipulation", 0.5, 1.1],
      ["Sight", 0.5, 1.1],
    ],
  ],
  [
    "MedicalTendSpeed",
    [
      ["Manipulation", 1, Infinity],
      ["Sight", 0.8, 1.3],
    ],
  ],
  [
    "MedicalTendQuality",
    [
      ["Manipulation", 1, 1.4],
      ["Sight", 0.7, 1.4],
    ],
  ],
  [
    "MedicalSurgerySuccessChance",
    [
      ["Manipulation", 1, Infinity],
      ["Sight", 0.4, 1],
    ],
  ],
  ["CarryingCapacity", [["Manipulation", 1, Infinity]]],
];
// A work stat relative to the same colonist with healthy hands and eyes: the
// capacity factors, then the factors on the colonist; offsets listed apart.
export function workFactors(c: Colonist, caps = capacities(c)) {
  return WORK_STATS.map(([stat, terms]) => {
    const { offset, factor } = statMods(c, stat);
    const f = terms.reduce(
      (v, [cap, w, max]) => lerp(v, v * Math.min(caps[cap], max), w),
      factor,
    );
    return { stat, factor: f, offset };
  });
}

// --- Ranged attack (`ShotReport`, `Verb_LaunchProjectile`) --------------

// Shooting accuracy a cell: skill + capacity and gear offsets → this curve
// (`StatDef ShootingAccuracyPawn postProcessCurve`).
const SHOOTING_CURVE: Curve = [
  [-20, 0.7],
  [-10, 0.8],
  [-6, 0.83],
  [-4, 0.85],
  [-2, 0.87],
  [0, 0.89],
  [2, 0.93],
  [4, 0.94],
  [6, 0.95],
  [8, 0.96],
  [10, 0.97],
  [12, 0.975],
  [14, 0.98],
  [16, 0.98333],
  [18, 0.98666],
  [20, 0.99],
  [22, 0.9925],
  [26, 0.995],
  [30, 0.9965],
  [40, 0.998],
  [60, 0.999],
];
// The capacity offsets of shooting: [scale, max].
const SHOOTING_SIGHT: [number, number] = [12, 2];
const SHOOTING_MANIPULATION: [number, number] = [8, 1];
// The weapon's accuracy bands' distances (`ShotReport`, `VerbProperties`).
const TOUCH = 3;
const SHORT = 12;
const MEDIUM = 25;
const LONG = 40;
// Floors of the shooter's and the shot's factors (`ShotReport`).
const MIN_SHOOTER = 0.0201;
const MIN_WEAPON = 0.01;
// Ticks a second; armour piercing of a projectile without its own value.
const TICKS = 60;
const PIERCE_PER_DAMAGE = 0.015;

export function shootingAccuracy(c: Colonist, caps = capacities(c)): number {
  const { offset } = statMods(c, "ShootingAccuracyPawn");
  const x =
    c.skills.Shooting +
    (Math.min(caps.Sight, SHOOTING_SIGHT[1]) - 1) * SHOOTING_SIGHT[0] +
    (Math.min(caps.Manipulation, SHOOTING_MANIPULATION[1]) - 1) *
      SHOOTING_MANIPULATION[0] +
    offset;
  return evaluate(SHOOTING_CURVE, x);
}

export type Ranged = {
  damage: number;
  pierce: number;
  hit: number;
  cycle: number;
  dps: number;
};
export function ranged(
  c: Colonist,
  distance: number,
  caps = capacities(c),
): Ranged | null {
  const w = c.weapon && weaponOf(c.weapon.def);
  if (!w || w.damage === null || !c.weapon) return null;
  const q = c.weapon.quality;
  const acc = (band: string) =>
    Math.min((w.stats[band] ?? 1) * qualityFactor(band, q), 1);
  const [t, s, m, l] = [
    "AccuracyTouch",
    "AccuracyShort",
    "AccuracyMedium",
    "AccuracyLong",
  ].map(acc);
  const d = distance;
  const band =
    d <= TOUCH
      ? t
      : d <= SHORT
        ? lerp(t, s, (d - TOUCH) / (SHORT - TOUCH))
        : d <= MEDIUM
          ? lerp(s, m, (d - SHORT) / (MEDIUM - SHORT))
          : d <= LONG
            ? lerp(m, l, (d - MEDIUM) / (LONG - MEDIUM))
            : l;
  const shooter = Math.max(Math.pow(shootingAccuracy(c, caps), d), MIN_SHOOTER);
  const hit = Math.min(
    Math.max(shooter * Math.min(Math.max(band, MIN_WEAPON), 1), MIN_SHOOTER),
    1,
  );
  const damage = Math.round(
    w.damage * qualityFactor("RangedWeapon_DamageMultiplier", q),
  );
  const pierce =
    (w.pierce ?? w.damage * PIERCE_PER_DAMAGE) *
    qualityFactor("RangedWeapon_ArmorPenetrationMultiplier", q);
  const aim = 1 + statMods(c, "AimingDelayFactor").offset;
  const cool = 1 + statMods(c, "RangedCooldownFactor").offset;
  const burst = w.burst ?? 1;
  const cycle =
    Math.round(TICKS * (w.warmup ?? 0) * aim) +
    (burst - 1) * (w.gap ?? 0) +
    Math.round(TICKS * (w.stats.RangedWeapon_Cooldown ?? 0) * cool);
  const dps = cycle > 0 ? (burst * hit * damage * TICKS) / cycle : 0;
  return { damage, pierce, hit, cycle: cycle / TICKS, dps };
}

// --- Melee attack (`VerbUtility`, `Verb_MeleeAttack`) --------------------

// Hit chance: melee skill + capacity offsets → curve
// (`StatDef MeleeHitChance`); dodge likewise (`MeleeDodgeChance`).
const MELEE_HIT_CURVE: Curve = [
  [-20, 0.05],
  [-10, 0.1],
  [0, 0.5],
  [10, 0.8],
  [20, 0.9],
  [40, 0.96],
  [60, 0.98],
];
const DODGE_CURVE: Curve = [
  [5, 0],
  [20, 0.3],
  [60, 0.5],
];
const HIT_TERMS: [Capacity, number, number][] = [
  ["Manipulation", 12, 1.5],
  ["Sight", 12, 1.5],
];
const DODGE_TERMS: [Capacity, number, number][] = [
  ["Moving", 18, Infinity],
  ["Sight", 8, 1.4],
];
// The verb choice: Best at 0.95 of the top weight shares this; Mid the rest;
// Worst below 0.25 of the top gets none (`VerbUtility`).
const BEST_SHARE = 0.75;
const BEST_FROM = 0.95;
const WORST_BELOW = 0.25;
// A human's fist when the hand's part is natural (`ThingDef Human tools`).
const SHARP = ["Cut", "Stab", "Scratch", "Bite"];

function skillCurve(
  c: Colonist,
  caps: Record<Capacity, number>,
  stat: string,
  terms: [Capacity, number, number][],
  curve: Curve,
) {
  const x =
    c.skills.Melee +
    terms.reduce(
      (s, [cap, k, max]) => s + (Math.min(caps[cap], max) - 1) * k,
      0,
    ) +
    statMods(c, stat).offset;
  return evaluate(curve, x);
}
export const meleeHit = (c: Colonist, caps = capacities(c)) =>
  skillCurve(c, caps, "MeleeHitChance", HIT_TERMS, MELEE_HIT_CURVE);
export const meleeDodge = (c: Colonist, caps = capacities(c)) =>
  skillCurve(c, caps, "MeleeDodgeChance", DODGE_TERMS, DODGE_CURVE);

// One attack of the pool and its share of the blows.
export type Attack = { label: string; damage: number; share: number };
export type Melee = {
  damage: number;
  cooldown: number;
  hit: number;
  dps: number;
  attacks: Attack[];
};
export function melee(
  c: Colonist,
  targetDodge: number,
  caps = capacities(c),
): Melee {
  type Verb = {
    label: string;
    damage: number;
    pierce: number;
    cooldown: number;
    chance: number;
  };
  const verbs: Verb[] = [];
  const parts = installedParts(c);
  // The hands' parts replaced: their fists go, the replacement's attack stays.
  const handGone = (group: string) =>
    parts.some(
      ({ at, part }) =>
        part.replaces &&
        [at, ...descendants(at)].some((i) => BODY[i].groups.includes(group)),
    );
  const damageFactor = statMods(c, "MeleeDamageFactor");
  const add = (t: Tool, mult: number, coolMult: number, label: string) => {
    const damage =
      t.power * mult * (1 + damageFactor.offset) * damageFactor.factor;
    verbs.push({
      label,
      damage,
      pierce: t.pierce ?? damage * PIERCE_PER_DAMAGE,
      cooldown: (t.cooldown ?? 2) * coolMult,
      chance: t.chance ?? 1,
    });
  };
  // A tool gives one verb per capacity (`ManeuverDef`: a barrel is a smash and
  // a poke).
  const addEach = (
    t: Tool,
    mult: (capacity: string) => number,
    coolMult: number,
    owner: string | null,
  ) => {
    const caps = t.capacities.length ? t.capacities : [""];
    const name = [owner, t.label].filter(Boolean).join(" ");
    for (const capacity of caps)
      add(
        t,
        mult(capacity),
        coolMult,
        caps.length > 1 ? `${name} (${capacity.toLowerCase()})` : name,
      );
  };
  for (const t of HUMAN.tools)
    if (!t.group || !handGone(t.group)) addEach(t, () => 1, 1, null);
  for (const { part } of parts)
    for (const t of part.tools) addEach(t, () => 1, 1, part.label);
  // The held weapon's tools join the body's: a gun's stock and barrel too
  // (`Pawn_MeleeVerbs`), with its quality and, if made of one, its material.
  const w = c.weapon && weaponOf(c.weapon.def);
  if (w && c.weapon) {
    const stuff = stuffOf(c.weapon.stuff);
    const q = qualityFactor("MeleeWeapon_DamageMultiplier", c.weapon.quality);
    const cool = stuff?.factors.MeleeWeapon_CooldownMultiplier ?? 1;
    for (const t of w.tools)
      addEach(
        t,
        (capacity) =>
          q *
          (SHARP.includes(capacity)
            ? (stuff?.stats.SharpDamageMultiplier ?? 1)
            : (stuff?.stats.BluntDamageMultiplier ?? 1)),
        cool,
        null,
      );
  }
  const weight = (v: Verb) =>
    ((v.damage * (1 + v.pierce)) / v.cooldown) * v.chance;
  const top = Math.max(...verbs.map(weight));
  const best = verbs.filter((v) => weight(v) >= BEST_FROM * top);
  const mid = verbs.filter(
    (v) => weight(v) < BEST_FROM * top && weight(v) >= WORST_BELOW * top,
  );
  const shares = new Map<Verb, number>();
  best.forEach((v) =>
    shares.set(v, (mid.length ? BEST_SHARE : 1) / best.length),
  );
  mid.forEach((v) => shares.set(v, (1 - BEST_SHARE) / mid.length));
  let dmg = 0;
  let cool = 0;
  for (const [v, s] of shares) {
    dmg += s * v.damage;
    cool += s * v.cooldown;
  }
  const hit = meleeHit(c, caps);
  return {
    damage: dmg,
    cooldown: cool,
    hit,
    dps: cool > 0 ? (dmg * hit * (1 - targetDodge)) / cool : 0,
    attacks: verbs
      .map((v) => ({
        label: v.label,
        damage: v.damage,
        share: shares.get(v) ?? 0,
      }))
      .sort((a, b) => b.share - a.share),
  };
}

// --- Armour (`ArmorUtility.ApplyArmor`) ----------------------------------

export const DAMAGE_KINDS = ["Sharp", "Blunt", "Heat"] as const;
export type DamageKind = (typeof DAMAGE_KINDS)[number];
// Armour ratings are capped at this (`ArmorUtility`).
const MAX_ARMOUR = 2;
// The layers' order, outermost first (`ApparelLayerDef drawOrder`).
const LAYER_ORDER = [
  "EyeCover",
  "Overhead",
  "Belt",
  "Shell",
  "Middle",
  "OnSkin",
];

export function armourOf(w: Worn, kind: DamageKind): number {
  const a = apparelOf(w.def);
  if (!a) return 0;
  const stuff = stuffOf(w.stuff);
  const base =
    (a.stats[`ArmorRating_${kind}`] ?? 0) +
    (a.stats.StuffEffectMultiplierArmor ?? 0) *
      (stuff?.stats[`StuffPower_Armor_${kind}`] ?? 0);
  return Math.min(
    base * qualityFactor(`ArmorRating_${kind}`, w.quality),
    MAX_ARMOUR,
  );
}
const covers = (a: Apparel, part: BodyPart) =>
  a.groups.some((g) => part.groups.includes(g));
const outermost = (a: Apparel) =>
  Math.min(
    ...a.layers.map((l) => LAYER_ORDER.indexOf(l)).filter((i) => i >= 0),
  );

// The share of a hit's damage left on average after one layer: deflected
// below half the margin, halved below the margin, full above it.
function leftAfter(rating: number, pierce: number): number {
  const e = Math.max(rating - pierce, 0);
  const deflect = Math.min(e / 2, 1);
  const half = Math.min(e, 1) - deflect;
  return half * 0.5 + (1 - deflect - half);
}

// For each body part: its share of ranged and melee hits and the damage left of
// a hit of this kind and piercing, every covering layer and the natural armour.
export function armourByPart(c: Colonist, kind: DamageKind, pierce: number) {
  const natural = statMods(c, `ArmorRating_${kind}`).offset;
  return BODY.map((part, i) => {
    const layers = c.apparel
      .map((w) => ({ w, a: apparelOf(w.def) }))
      .filter((x): x is { w: Worn; a: Apparel } => !!x.a && covers(x.a, part))
      .sort((x, y) => outermost(x.a) - outermost(y.a));
    let left = layers.reduce(
      (l, x) => l * leftAfter(armourOf(x.w, kind), pierce),
      1,
    );
    left *= leftAfter(Math.min(natural, MAX_ARMOUR), pierce);
    return {
      index: i,
      ranged: COVERAGE[i],
      melee: OUTSIDE[i] ? COVERAGE[i] / OUTSIDE_TOTAL : 0,
      left,
    };
  });
}

// The gear tab's overall number (`ITab_Pawn_Gear` OverallArmor).
export function overallArmour(c: Colonist, kind: DamageKind): number {
  const n = Math.min(
    Math.max(statMods(c, `ArmorRating_${kind}`).offset / 2, 0),
    1,
  );
  const sum = BODY.reduce((s, part, i) => {
    const remain = c.apparel
      .filter((w) => {
        const a = apparelOf(w.def);
        return a && covers(a, part);
      })
      .reduce(
        (r, w) => r * (1 - Math.min(Math.max(armourOf(w, kind) / 2, 0), 1)),
        1 - n,
      );
    return s + COVERAGE[i] * (1 - remain);
  }, 0);
  return Math.min(Math.max(2 * sum, 0), 2);
}

// Two pieces cannot be worn together when they share a layer and cover a body
// part in common (`ApparelUtility.CanWearTogether`: a full-head piece excludes
// an upper-head one on the same layer, and so on).
export function clash(a: Apparel, b: Apparel): boolean {
  return (
    a.layers.some((l) => b.layers.includes(l)) &&
    BODY.some((part) => covers(a, part) && covers(b, part))
  );
}
export const coversGroup = (a: Apparel, groups: string[]) =>
  a.groups.some((g) => groups.includes(g));

// --- Comfort and pain ------------------------------------------------------

// The comfortable range of a human (`ThingDef Human statBases`).
const COMFY_MIN = HUMAN.stats.ComfyTemperatureMin ?? 16;
const COMFY_MAX = HUMAN.stats.ComfyTemperatureMax ?? 26;
function insulation(w: Worn, kind: "Cold" | "Heat"): number {
  const a = apparelOf(w.def);
  if (!a) return 0;
  const stuff = stuffOf(w.stuff);
  const base =
    (a.stats[`Insulation_${kind}`] ?? 0) +
    (a.stats[`StuffEffectMultiplierInsulation_${kind}`] ?? 0) *
      (stuff?.stats[`StuffPower_Insulation_${kind}`] ?? 0);
  return base * qualityFactor(`Insulation_${kind}`, w.quality);
}
export function comfort(c: Colonist): [number, number] {
  const cold = c.apparel.reduce((s, w) => s + insulation(w, "Cold"), 0);
  const heat = c.apparel.reduce((s, w) => s + insulation(w, "Heat"), 0);
  return [
    COMFY_MIN - cold + statMods(c, "ComfyTemperatureMin").offset,
    COMFY_MAX + heat + statMods(c, "ComfyTemperatureMax").offset,
  ];
}

// The pain at which a colonist collapses (`StatDef PainShockThreshold`, base
// 0.8), and how much pain he feels (the implants' `painFactor`).
const PAIN_SHOCK = 0.8;
export function pain(c: Colonist): { threshold: number; factor: number } {
  const { offset, factor } = statMods(c, "PainShockThreshold");
  const felt = installedParts(c).reduce(
    (f, { part }) => f * (part.painFactor ?? 1),
    1,
  );
  return {
    threshold: Math.max((PAIN_SHOCK + offset) * factor, 0),
    factor: felt,
  };
}
