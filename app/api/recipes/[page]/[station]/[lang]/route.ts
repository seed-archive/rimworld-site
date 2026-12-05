import { notFound } from "next/navigation";

import { PUBLISHED } from "@/lib/i18n/locales";
import { isRecipePage, RecipePage } from "@/lib/rimworld/recipe-book";
import { stationBook, stationEntries } from "@/lib/rimworld/recipe-server";

// A station's slice of the recipe book (the portal's docs/crafting.md → The
// data): a static file a page, station and language, served by the CDN.
export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  Object.values(RecipePage).flatMap((page) =>
    stationEntries(page).flatMap(({ slug }) =>
      PUBLISHED.map((lang) => ({ page, station: slug, lang })),
    ),
  );

export async function GET(
  _request: Request,
  context: RouteContext<"/api/recipes/[page]/[station]/[lang]">,
) {
  const { page, station, lang } = await context.params;
  const book = isRecipePage(page) ? stationBook(page, station, lang) : null;
  if (!book) {
    notFound();
  }
  return Response.json(book);
}
