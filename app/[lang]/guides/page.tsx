import type { Metadata } from "next";

import { GuidesIndex } from "@/components/guides/GuidesIndex";
import { alternates } from "@/lib/alternates";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "RimWorld guides — Seed Archive",
    description:
      "RimWorld guides from the game's own code: storytellers, raids and colony wealth.",
    alternates: alternates(lang, "/guides"),
  };
}

export default function GuidesPage() {
  return <GuidesIndex />;
}
