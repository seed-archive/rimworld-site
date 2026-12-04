import { GuideDiagram } from "@/lib/rimworld/guide-diagrams";

// The flow diagrams: steps in the order the game takes them, top to bottom.
// Each step's words are `<id>.title` and `<id>.detail` under the diagram's
// messages; every number in them is one its page states.

export enum Tone {
  // An ordinary step.
  STEP = "step",
  // A clock that runs whether you are ready or not.
  TIMER = "timer",
  // The end of the road.
  END = "end",
}

export interface Step {
  id: string;
  tone: Tone;
}

const steps = (ids: string[], tones: Record<string, Tone> = {}): Step[] =>
  ids.map((id) => ({ id, tone: tones[id] ?? Tone.STEP }));

export const FLOWS: Partial<Record<GuideDiagram, Step[]>> = {
  // gravcores.md → When each site comes.
  [GuideDiagram.GRAVCORE_CHAIN]: steps(
    ["engine", "start", "one", "two", "three", "five", "seven"],
    { engine: Tone.TIMER, seven: Tone.END },
  ),
  // archonexus.md → When does it come, and what does each move wait for?
  [GuideDiagram.ARCHONEXUS_MOVES]: steps(
    ["offer", "first", "second", "third", "core"],
    { core: Tone.END },
  ),
  // void-monolith.md → Where does the monolith come from; What happens when
  // I awaken it?; Is there a timer?
  [GuideDiagram.MONOLITH_TIMELINE]: steps(
    [
      "investigate",
      "attune",
      "awaken",
      "firstStage",
      "firstWaves",
      "secondStage",
      "secondWaves",
      "gleam",
      "choice",
    ],
    { secondStage: Tone.TIMER, choice: Tone.END },
  ),
  // royal-ascent.md → When does the offer come?; What happens once I
  // accept?; How does it end?
  [GuideDiagram.ROYAL_ASCENT_TIMELINE]: steps(
    ["offer", "accept", "stay", "shuttle", "board"],
    { stay: Tone.TIMER, board: Tone.END },
  ),
};
