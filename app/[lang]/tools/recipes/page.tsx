import { Suspense } from "react";
import type { Metadata } from "next";

import { IndexPage } from "@/components/archive/IndexPage";
import { OldRecipeAddress } from "@/components/rimworld/OldRecipeAddress";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import { oldRecipeIndex } from "@/lib/rimworld/craft";

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/recipes">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const name = serverFormat(lang, "archive.group.recipes");
  return {
    title: serverFormat(lang, "seo.toolsGroup", { name }),
    description: serverFormat(lang, "pages.tools.group.recipes"),
    alternates: alternates(lang, "/tools/recipes"),
  };
}

// Tools → Recipes, the group over its crafting and cooking pages (the
// portal's docs/crafting.md → The recipe tool). An old address of the single
// recipe page (`?station=<def>`, `?want=thing:<def>`) moves to the page,
// station and item it named.
export default function RecipesGroupPage() {
  return (
    <>
      <Suspense>
        <OldRecipeAddress index={oldRecipeIndex()} />
      </Suspense>
      <IndexPage href="/tools/recipes" />
    </>
  );
}
