import type { Metadata } from "next";

import {
  CreatureKind,
  type CreaturesData,
} from "@/components/database/Creatures";
import { EntitiesPage } from "@/components/database/EntitiesPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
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
  // The mechanoids have their own page.
  const list = (creatures as CreaturesData).creatures.filter(
    (c) => c.kind !== CreatureKind.mechanoid,
  );
  return <EntitiesPage creatures={list} />;
}
