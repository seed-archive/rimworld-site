import type { Metadata } from "next";

import {
  DiseasesPage,
  type DiseasesData,
} from "@/components/database/DiseasesPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import diseases from "@/lib/rimworld/diseases.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/body/diseases">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.diseases.meta"),
    description: serverFormat(lang, "pages.database.diseases.lead"),
    alternates: alternates(lang, "/database/body/diseases"),
  };
}

export default function DiseasesDatabasePage() {
  // The generator writes the kinds the page's enum names, and pairs as arrays.
  return <DiseasesPage data={diseases as DiseasesData} />;
}
