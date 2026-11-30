import type { Metadata } from "next";

import { AnimalsPage } from "@/components/database/AnimalsPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import animals from "@/lib/rimworld/animals.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/people/animals">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.animals.meta"),
    description: serverFormat(lang, "pages.database.animals.lead"),
    alternates: alternates(lang, "/database/people/animals"),
  };
}

export default function AnimalsDatabasePage() {
  return <AnimalsPage data={animals} />;
}
