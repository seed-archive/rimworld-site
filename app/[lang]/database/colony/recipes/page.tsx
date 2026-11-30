import type { Metadata } from "next";

import { RecipeBook } from "@/components/database/RecipeBook";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import { bookOf, RECIPES } from "@/lib/rimworld/craft";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/colony/recipes">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "RimWorld crafting recipes: what makes what — Seed Archive",
    description: serverFormat(lang, "pages.database.recipes.lead"),
    alternates: alternates(lang, "/database/colony/recipes"),
  };
}

// Every recipe; `?item=<id>` opens a thing's window with the page.
export default function RecipesDatabasePage() {
  return <RecipeBook data={bookOf(RECIPES.rows, "recipes")} />;
}
