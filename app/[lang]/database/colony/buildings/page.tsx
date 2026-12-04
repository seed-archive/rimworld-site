import type { Metadata } from "next";

import {
  BuildingsPage,
  type BuildingsData,
} from "@/components/database/BuildingsPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import buildings from "@/lib/rimworld/buildings.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/colony/buildings">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.buildings.meta"),
    description: serverFormat(lang, "pages.database.buildings.lead"),
    alternates: alternates(lang, "/database/colony/buildings"),
  };
}

export default function BuildingsDatabasePage() {
  // The generator writes the kinds the page's enum names, and pairs as arrays.
  return <BuildingsPage data={buildings as BuildingsData} />;
}
