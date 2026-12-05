import { afterEach, describe, expect, it, vi } from "vitest";

import { handOnce, SetFile, setFileQuery } from "@/lib/rimworld/globe-sets";
import { BASE_PATH } from "@/lib/site";

// The globe's and the colony map's data files, read through TanStack Query
// and handed to the generator (seed-archive/rimworld-site#181).

// A set of DLC the generator writes files for.
const DLC = 31;
const BYTES = new Uint8Array([1, 2, 3]);

// The network, the boundary of these reads: one answer for any address.
function stubFetch(status: number) {
  const fetch = vi.fn(
    async (address: string) =>
      new Response(address.endsWith(".bin") ? BYTES : null, { status }),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a set's file as a query", () => {
  it("reads the set's file and gives its bytes", async () => {
    const fetch = stubFetch(200);
    const query = setFileQuery(SetFile.FACTIONS, DLC);
    const bytes = await query.queryFn();
    expect(fetch.mock.calls[0][0]).toEqual(
      `${BASE_PATH}/globe/factions-31.bin`,
    );
    expect([...bytes]).toEqual([...BYTES]);
  });

  it("fails on a failed response instead of handing over its page", async () => {
    stubFetch(404);
    const query = setFileQuery(SetFile.COLONY, DLC);
    const read = query.queryFn();
    await expect(read).rejects.toThrow("colony-31.bin: 404");
  });

  it("keys each file of each set apart", () => {
    const factions = setFileQuery(SetFile.FACTIONS, DLC).queryKey;
    const colony = setFileQuery(SetFile.COLONY, DLC).queryKey;
    const core = setFileQuery(SetFile.FACTIONS, 0).queryKey;
    expect(factions).not.toEqual(colony);
    expect(factions).not.toEqual(core);
  });
});

describe("handing a set to the generator", () => {
  it("hands a set to a client once", async () => {
    const client = {};
    const hand = vi.fn(async () => true);
    await handOnce(client, SetFile.FACTIONS, DLC, hand);
    await handOnce(client, SetFile.FACTIONS, DLC, hand);
    expect(hand).toHaveBeenCalledTimes(1);
  });

  it("hands it again to a new client, and another set to the same one", async () => {
    const first = {};
    const second = {};
    const hand = vi.fn(async () => true);
    await handOnce(first, SetFile.FACTIONS, DLC, hand);
    await handOnce(second, SetFile.FACTIONS, DLC, hand);
    await handOnce(first, SetFile.FACTIONS, 0, hand);
    expect(hand).toHaveBeenCalledTimes(3);
  });
});
