import type { Metadata } from "next";

import { PlantsPage, type PlantsData } from "@/components/database/PlantsPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import plants from "@/lib/rimworld/plants.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/colony/plants">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.plants.meta"),
    description: serverFormat(lang, "pages.database.plants.lead"),
    alternates: alternates(lang, "/database/colony/plants"),
  };
}

export default function PlantsDatabasePage() {
  // The generator writes `glow` and `temperatures` as tuples.
  return <PlantsPage data={plants as PlantsData} />;
}
