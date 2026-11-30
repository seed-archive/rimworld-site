import type { Metadata } from "next";

import { type GenesData, GenesPage } from "@/components/database/GenesPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import genes from "@/lib/rimworld/genes.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/people/genes">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.genes.meta"),
    description: serverFormat(lang, "pages.database.genes.lead"),
    alternates: alternates(lang, "/database/people/genes"),
  };
}

export default function GenesDatabasePage() {
  return <GenesPage data={genes as unknown as GenesData} />;
}
