import type { Book, CardSlice } from "@seed-archive/ui/crafting/book";

import type { RecipePage } from "@/lib/rimworld/recipe-book";
import { BASE_PATH } from "@/lib/site";

// Tools → Recipes asks its two static endpoints through TanStack Query (the
// portal's docs/crafting.md → The data): a station's slice and an item's card.
// The files change only with a deploy, so an answer never goes stale.

// An item's id in an address: its kind and def joined by a dot
// (`thing:Gun_Revolver` → `thing.Gun_Revolver`), since a path segment keeps
// no colon; no def holds a dot.
export const itemPath = (id: string) => id.replace(":", ".");
export const itemOfPath = (path: string) => path.replace(".", ":");

async function read<T>(address: string): Promise<T> {
  const response = await fetch(`${BASE_PATH}${address}`);
  if (!response.ok) {
    throw new Error(`${address}: ${response.status}`);
  }
  return (await response.json()) as T;
}

// A station's slice, by the station's slug.
export const stationQuery = (page: RecipePage, slug: string, lang: string) => ({
  queryKey: ["recipes", page, slug, lang],
  queryFn: () => read<Book>(`/api/recipes/${page}/${slug}/${lang}`),
  staleTime: Infinity,
});

// An item's card: its tree, its first makers and users.
export const itemQuery = (id: string, lang: string) => ({
  queryKey: ["recipes", "item", id, lang],
  queryFn: () => read<CardSlice>(`/api/recipes/item/${itemPath(id)}/${lang}`),
  staleTime: Infinity,
});
