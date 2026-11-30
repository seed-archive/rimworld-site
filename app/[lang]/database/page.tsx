import type { Metadata } from "next";

import { IndexPage } from "@/components/archive/IndexPage";
import { alternates } from "@/lib/alternates";

export async function generateMetadata(
  props: PageProps<"/[lang]/database">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "RimWorld database — Seed Archive",
    description: "RimWorld reference pages, read from the game's own data.",
    alternates: alternates(lang, "/database"),
  };
}

export default function DatabasePage() {
  return <IndexPage href="/database" />;
}
