import type { Metadata } from "next";

import { IndexPage } from "@/components/archive/IndexPage";
import { alternates } from "@/lib/alternates";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "RimWorld guides — Seed Archive",
    description:
      "RimWorld guides from the game's own code: your first colony, the raids, your colonists and the world around you.",
    alternates: alternates(lang, "/guides"),
  };
}

export default function GuidesPage() {
  return <IndexPage href="/guides" />;
}
