import { notFound } from "next/navigation";

import { PUBLISHED } from "@/lib/i18n/locales";
import { itemOfPath, itemPath } from "@/lib/rimworld/recipe-queries";
import { itemCard, recipeBook } from "@/lib/rimworld/recipe-server";

// An item's card of the recipe book (the portal's docs/crafting.md → The
// data): its whole tree and its first makers and users, a static file an item
// and language. The item is in the path as `kind.def` (`itemPath`).
export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  PUBLISHED.flatMap((lang) =>
    Object.keys(recipeBook(lang).items).map((id) => ({
      id: itemPath(id),
      lang,
    })),
  );

export async function GET(
  _request: Request,
  context: RouteContext<"/api/recipes/item/[id]/[lang]">,
) {
  const { id, lang } = await context.params;
  const item = itemOfPath(id);
  if (!(item in recipeBook(lang).items)) {
    notFound();
  }
  return Response.json(itemCard(item, lang));
}
