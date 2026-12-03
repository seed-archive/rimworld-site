import { Suspense } from "react";
import type { Metadata } from "next";

import { RecipesScreen } from "@/components/rimworld/RecipesScreen";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import { bookOf, RECIPES } from "@/lib/rimworld/craft";

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/recipes">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.tools.recipes.meta"),
    description: serverFormat(lang, "pages.tools.recipes.lead"),
    alternates: alternates(lang, "/tools/recipes"),
  };
}

// Every recipe; the screen reads `?station=` and `?want=` from the address, so
// it renders in the browser.
export default function RecipesPage() {
  return (
    <Suspense>
      <RecipesScreen data={bookOf(RECIPES.rows, "recipes")} />
    </Suspense>
  );
}
