import type { Metadata } from "next";

import { ResearchPage } from "@/components/database/ResearchPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import research from "@/lib/rimworld/research.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/colony/research">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.research.meta"),
    description: serverFormat(lang, "pages.database.research.lead"),
    alternates: alternates(lang, "/database/colony/research"),
  };
}

export default function ResearchDatabasePage() {
  return <ResearchPage data={research} />;
}
