import type { Metadata } from "next";

import { GuidesIndex } from "@/components/guides/GuidesIndex";
import { alternates } from "@/lib/alternates";

export async function generateMetadata(
  props: PageProps<"/[lang]/quests">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "RimWorld quests — Seed Archive",
    description:
      "RimWorld quests from the game's own code: the sanguophage ship, the sanguophage meeting and peace talks.",
    alternates: alternates(lang, "/quests"),
  };
}

export default function QuestsPage() {
  return <GuidesIndex href="/quests" />;
}
