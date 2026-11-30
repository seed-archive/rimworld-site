import type { Metadata } from "next";

import { IndexPage } from "@/components/archive/IndexPage";
import { alternates } from "@/lib/alternates";

export async function generateMetadata(
  props: PageProps<"/[lang]/quests">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "RimWorld quests — Seed Archive",
    description:
      "RimWorld quests and places from the game's own code: what to loot, who comes to visit, and every ending.",
    alternates: alternates(lang, "/quests"),
  };
}

export default function QuestsPage() {
  return <IndexPage href="/quests" />;
}
