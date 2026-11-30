import type { Metadata } from "next";

import { type TraitsData, TraitsPage } from "@/components/database/TraitsPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import traits from "@/lib/rimworld/traits.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/people/traits">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.traits.meta"),
    description: serverFormat(lang, "pages.database.traits.lead"),
    alternates: alternates(lang, "/database/people/traits"),
  };
}

export default function TraitsDatabasePage() {
  return <TraitsPage data={traits as unknown as TraitsData} />;
}
