import { describe, expect, it } from "vitest";

import { growingRanges } from "@/lib/rimworld/growing";

// The Terrain tab's growing period (`QuadrumUtility.QuadrumsRangeLabel`): one
// range a run of growing twelfths, a run across the new year kept whole.

describe("the growing period's ranges", () => {
  it.each([
    [[3, 4, 5, 6], [[3, 6]]],
    [[0, 1, 2], [[0, 2]]],
    [[10, 11, 0, 1], [[10, 1]]],
    [
      [1, 2, 7, 8],
      [
        [1, 2],
        [7, 8],
      ],
    ],
    [
      [0, 5, 11],
      [
        [11, 0],
        [5, 5],
      ],
    ],
  ])("twelfths %j give %j", (growing, expected) => {
    const ranges = growingRanges(growing);
    expect(ranges).toEqual(expected);
  });
});
