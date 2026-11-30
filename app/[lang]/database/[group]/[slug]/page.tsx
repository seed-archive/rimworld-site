import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GroupPage } from "@/components/database/DatabasePage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import { itemOf } from "@/lib/menu";
import {
  bookOf,
  GENERIC_GROUPS,
  groupLoose,
  groupRows,
} from "@/lib/rimworld/craft";

// The crafting groups without a page of their own (weapons, armour, recipes,
// genes and traits have theirs): apparel, utility, implants and the rest, each
// under its menu group (`lib/menu.ts`).
const PAGES = itemOf("/database")
  .pages.map((p) => p.href.split("/"))
  .filter(([, , , slug]) => GENERIC_GROUPS.includes(slug))
  .map(([, , group, slug]) => ({ group, slug }));

export function generateStaticParams() {
  return PAGES;
}

export const dynamicParams = false;

export async function generateMetadata(
  props: PageProps<"/[lang]/database/[group]/[slug]">,
): Promise<Metadata> {
  const { lang, group, slug } = await props.params;
  return {
    title: serverFormat(lang, `pages.database.${slug}.meta`),
    description: serverFormat(lang, `pages.database.${slug}.lead`),
    alternates: alternates(lang, `/database/${group}/${slug}`),
  };
}

export default async function GroupDatabasePage(
  props: PageProps<"/[lang]/database/[group]/[slug]">,
) {
  const { group, slug } = await props.params;
  if (!PAGES.some((p) => p.group === group && p.slug === slug)) {
    notFound();
  }
  return (
    <GroupPage
      group={slug}
      book={bookOf(groupRows(slug), slug, groupLoose(slug))}
    />
  );
}
