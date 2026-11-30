import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GroupPage } from "@/components/database/DatabasePage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import {
  bookOf,
  GENERIC_GROUPS,
  groupLoose,
  groupRows,
} from "@/lib/rimworld/craft";

// The crafting groups without a page of their own (weapons and armour have
// theirs): apparel, utility, implants and the rest.
export function generateStaticParams() {
  return GENERIC_GROUPS.map((group) => ({ group }));
}

export const dynamicParams = false;

export async function generateMetadata(
  props: PageProps<"/[lang]/database/[group]">,
): Promise<Metadata> {
  const { lang, group } = await props.params;
  return {
    title: serverFormat(lang, `pages.database.${group}.meta`),
    description: serverFormat(lang, `pages.database.${group}.lead`),
    alternates: alternates(lang, `/database/${group}`),
  };
}

export default async function GroupDatabasePage(
  props: PageProps<"/[lang]/database/[group]">,
) {
  const { group } = await props.params;
  if (!GENERIC_GROUPS.includes(group)) {
    notFound();
  }
  return (
    <GroupPage
      group={group}
      book={bookOf(groupRows(group), group, groupLoose(group))}
    />
  );
}
