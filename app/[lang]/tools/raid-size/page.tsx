import type { Metadata } from "next";

import { ThreatsScreen } from "@/components/rimworld/ThreatsScreen";
import { alternates } from "@/lib/alternates";

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/raid-size">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Raid size calculator — RimWorld — Seed Archive",
    description:
      "RimWorld raid points from your colony wealth, colonists and difficulty, and the wealth at which drop pods, sieges, infestations and mechanoids begin.",
    alternates: alternates(lang, "/tools/raid-size"),
  };
}

export default function RaidSizePage() {
  return <ThreatsScreen />;
}
