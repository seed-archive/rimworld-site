import type { Metadata } from "next";

import { EntitiesPage } from "@/components/database/EntitiesPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import { type CreaturesData, MECHANOID_KINDS } from "@/lib/rimworld/creatures";
import creatures from "@/lib/rimworld/creatures.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/people/entities">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.entities.meta"),
    description: serverFormat(lang, "pages.database.entities.lead"),
    alternates: alternates(lang, "/database/people/entities"),
  };
}

export default function EntitiesDatabasePage() {
  // The mechanoids and drones have their own page.
  const list = (creatures as CreaturesData).creatures.filter(
    (c) => !MECHANOID_KINDS.includes(c.kind),
  );
  return <EntitiesPage creatures={list} />;
}
