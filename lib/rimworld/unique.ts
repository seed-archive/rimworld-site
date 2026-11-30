import type { Weapon } from "@/components/database/WeaponsPage";
import uniqueWeapons from "@/lib/rimworld/unique-weapons.json";
import weapons from "@/lib/rimworld/weapons.json";

// Odyssey's unique weapons as the RimWorld generator writes them
// (`unique-weapons.json`): every trait with its effects, and for each weapon
// its trait pool with each trait's chance and the lowest and highest each
// effect reaches over the sets it can roll.

// An effect's key: `+<stat>` an offset, `x<stat>` a factor.
export type Effects = Record<string, number>;

export type UniqueTrait = {
  label: string;
  pack: string;
  category: string;
  description: string;
  damage: string | null;
  extra: { def: string; amount: number }[];
  ignoresAccuracyMaluses: boolean;
  effects: Effects;
};

type Range = { low: number; high: number };

type UniqueWeapon = {
  label: string;
  categories: string[];
  pool: { trait: string; chance: number }[];
  ranges: Record<string, Range>;
};

type UniqueData = {
  weapons: Record<string, UniqueWeapon>;
  traits: Record<string, UniqueTrait>;
};

const DATA: UniqueData = uniqueWeapons;

// The traits that set a weapon's ammunition: the categories of rounds,
// pellets and arrows.
const AMMO_CATEGORIES = ["BulletFiring", "PelletFiring", "Bow"];

// What the page shows of one weapon: its base numbers and the range each
// takes over every roll.
export type UniqueRow = {
  def: string;
  label: string;
  damage: number;
  burst: number;
  dps: number | null;
  damageRange: [number, number];
  pierceRange: [number, number];
  accuracyRange: [number, number];
  burstRange: [number, number];
  rounds: { trait: string; chance: number }[];
};

// The lowest and highest of a stat: a base and an offset range (`1 + offset`,
// the game's multiplier stats), or a factor range.
const offset = (base: number, range?: Range): [number, number] =>
  range ? [base * (1 + range.low), base * (1 + range.high)] : [base, base];
const factor = (base: number, range?: Range): [number, number] =>
  range ? [base * range.low, base * range.high] : [base, base];

// The page's rows, by the weapons' order in the generator's file.
export function uniqueRows(): UniqueRow[] {
  const base = new Map((weapons as Weapon[]).map((w) => [w.def, w]));
  return Object.entries(DATA.weapons).map(([def, w]) => {
    const ranged = base.get(def)!.ranged!;
    const damage = ranged.damage ?? 0;
    const accuracy = ranged.accuracy[2] ?? 0;
    const [low, high] = factor(accuracy, w.ranges.xAccuracyMedium);
    return {
      def,
      label: w.label,
      damage,
      burst: ranged.burst,
      dps: ranged.dps,
      damageRange: offset(damage, w.ranges["+RangedWeapon_DamageMultiplier"]),
      pierceRange: offset(
        ranged.pierce ?? 0,
        w.ranges["+RangedWeapon_ArmorPenetrationMultiplier"],
      ),
      // Accuracy never goes above the whole.
      accuracyRange: [Math.min(low, 1), Math.min(high, 1)],
      burstRange: factor(ranged.burst, w.ranges.xburstCount),
      rounds: w.pool.filter((p) =>
        AMMO_CATEGORIES.includes(DATA.traits[p.trait].category),
      ),
    };
  });
}

// Every trait a unique weapon can roll, with the weapons it fits.
export function uniqueTraits(): (UniqueTrait & {
  def: string;
  fits: string[];
})[] {
  return Object.entries(DATA.traits)
    .map(([def, t]) => ({
      ...t,
      def,
      fits: Object.values(DATA.weapons)
        .filter((w) => w.pool.some((p) => p.trait === def))
        .map((w) => w.label),
    }))
    .filter((t) => t.fits.length);
}

// A trait's label by its def, for the rounds a weapon can roll.
export const traitLabels = (): Record<string, string> =>
  Object.fromEntries(
    Object.entries(DATA.traits).map(([def, t]) => [def, t.label]),
  );
