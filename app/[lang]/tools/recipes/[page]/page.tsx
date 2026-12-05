import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RecipesScreen } from "@/components/rimworld/RecipesScreen";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import { bookOf, RECIPES, stationsOn } from "@/lib/rimworld/craft";
import { pageOfStation, RecipePage } from "@/lib/rimworld/recipe-book";

type Props = { params: Promise<{ lang: string; page: string }> };

const isPage = (page: string): page is RecipePage =>
  Object.values<string>(RecipePage).includes(page);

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

// A page of Tools → Recipes: its stations in the game's order and every
// recipe made at one of them. The screen reads `?station=` and `?want=` from
// the address, so it renders in the browser.
export default async function RecipesPage(props: Props) {
  const { page } = await props.params;
  if (!isPage(page)) {
    notFound();
  }
  const rows = RECIPES.rows.filter((r) =>
    r[4].some((b) => pageOfStation(b) === page),
  );
  return (
    <Suspense>
      <RecipesScreen
        page={page}
        stations={stationsOn(page)}
        data={bookOf(rows, "recipes")}
      />
    </Suspense>
  );
}
