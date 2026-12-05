import { BASE_PATH } from "@/lib/site";

// The static files the RimWorld generator writes for each set of DLC
// (`public/globe/<file>-<dlc>.bin`): the world's factions step and the colony
// map's tables. The browser fetches them as server data, through TanStack
// Query (the `react` rule → Server data), and hands them to the generator's
// WebAssembly, which computes with them.
export enum SetFile {
  FACTIONS = "factions",
  COLONY = "colony",
}

// One file of a set as a query: fetched once a session (the files change only
// with a deploy), its bytes as the generator takes them. A failed response
// throws, so the query errors instead of handing the generator a page.
export const setFileQuery = (file: SetFile, dlc: number) => ({
  queryKey: ["globe-set", file, dlc],
  queryFn: async () => {
    const response = await fetch(`${BASE_PATH}/globe/${file}-${dlc}.bin`);
    if (!response.ok) {
      throw new Error(`${file}-${dlc}.bin: ${response.status}`);
    }
    return new Uint8Array(await response.arrayBuffer());
  },
  staleTime: Infinity,
});

// The files each generator client already holds (a named cache, by client):
// a query whose answer needs a set hands it first, once a client, so a cached
// answer and a new client (the page opened again) never disagree.
const HANDED = new WeakMap<object, Map<string, Promise<unknown>>>();

export function handOnce(
  client: object,
  file: SetFile,
  dlc: number,
  hand: () => Promise<unknown>,
): Promise<unknown> {
  let held = HANDED.get(client);
  if (!held) {
    held = new Map();
    HANDED.set(client, held);
  }
  const name = `${file}-${dlc}`;
  let done = held.get(name);
  if (!done) {
    done = hand();
    held.set(name, done);
  }
  return done;
}
