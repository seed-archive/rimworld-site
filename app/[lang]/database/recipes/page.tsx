import { Suspense } from "react";
import type { Metadata } from "next";

import { type RecipeData, RecipeBook } from "@/components/database/RecipeBook";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import recipes from "@/lib/rimworld/recipes.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/recipes">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "RimWorld crafting recipes: what makes what — Seed Archive",
    description: serverFormat(lang, "pages.database.recipes.lead"),
    alternates: alternates(lang, "/database/recipes"),
  };
}

// The book reads `?product=` from the address, so it renders in the browser.
export default function RecipesDatabasePage() {
  return (
    <Suspense>
      <RecipeBook data={recipes as unknown as RecipeData} />
    </Suspense>
  );
}
