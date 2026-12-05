import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RecipesScreen } from "@/components/rimworld/RecipesScreen";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import { isRecipePage, RecipePage } from "@/lib/rimworld/recipe-book";
import { stationBook, stationEntries } from "@/lib/rimworld/recipe-server";

type Props = { params: Promise<{ lang: string; page: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.values(RecipePage).map((page) => ({ page }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, page } = await props.params;
  return {
    title: serverFormat(lang, `pages.tools.recipes.${page}.meta`),
    description: serverFormat(lang, `pages.tools.recipes.${page}.lead`),
    alternates: alternates(lang, `/tools/recipes/${page}`),
  };
}

// A page of Tools → Recipes: its stations in the game's order and the first
// station's slice of the recipe book, rendered on the server (the portal's
// docs/crafting.md → The data). Another station's slice comes from its static
// endpoint; the screen reads `?station=` and `?want=` in the browser.
export default async function RecipesPage(props: Props) {
  const { lang, page } = await props.params;
  if (!isRecipePage(page)) {
    notFound();
  }
  const stations = stationEntries(page);
  const first = stationBook(page, stations[0].slug, lang)!;
  return (
    <Suspense>
      <RecipesScreen page={page} stations={stations} first={first} />
    </Suspense>
  );
}
