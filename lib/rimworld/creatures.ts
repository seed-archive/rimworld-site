// The mechanoids, drones, insects and Anomaly entities as the RimWorld
// generator writes them (`lib/rimworld/creatures.json`), each keyed by the
// game's def. A module of its own, not a client component's, so the server
// pages can read its enum and lists.
export type Attack = {
  label: string;
  power: number;
  cooldown: number;
  kind: string;
};
export type Gun = {
  label: string;
  damage: number | null;
  burst: number;
  range: number | null;
};
export type Leaving = {
  label: string;
  min: number;
  max: number;
  hostileOnly: boolean;
};
export enum CreatureKind {
  mechanoid = "mechanoid",
  drone = "drone",
  insect = "insect",
  entity = "entity",
}
// The kinds the mechanoids page lists (mechs and Odyssey's drones); the
// entities page lists the rest.
export const MECHANOID_KINDS = [CreatureKind.mechanoid, CreatureKind.drone];
export type Creature = {
  def: string;
  label: string;
  pack: string;
  kind: CreatureKind;
  body: number;
  health: number;
  // Sharp, blunt, heat.
  armour: number[];
  speed: number;
  melee: Attack[];
  // The guns its kind carries, and the turrets on its own body.
  guns: Gun[];
  turrets: Gun[];
  // The raid points it costs; a mechanitor's bandwidth it takes.
  combat: number | null;
  bandwidth: number | null;
  // Held on a platform (Anomaly): the containment it needs, the mean days
  // between its escapes before containment (below 0: never on its own),
  // whether cold helps hold it, what a study session gives, and bioferrite
  // a day.
  containment: number | null;
  escapeDays: number | null;
  coldBonus: boolean;
  study: { knowledge: number; category: string; days: number } | null;
  bioferrite: number | null;
  // Flammability, psychic sensitivity, toxic resistance (shares).
  flammability: number;
  psychic: number;
  toxic: number;
  // What butchering (shredding or smashing a mechanoid) gives at full
  // efficiency, and what it leaves where it dies.
  butchered: Leaving[];
  killed: Leaving[];
  meat: number;
  meatLabel: string | null;
  leather: number;
  leatherLabel: string | null;
};
export type CreaturesData = { creatures: Creature[] };
