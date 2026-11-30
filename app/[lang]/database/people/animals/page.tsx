import type { Metadata } from "next";

import {
  AnimalsPage,
  type AnimalsData,
} from "@/components/database/AnimalsPage";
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
  // The generator writes `litter` and `comfy` as pairs.
  return <AnimalsPage data={animals as AnimalsData} />;
}
