import { Suspense } from "react";
import type { Metadata } from "next";

import { GlobeScreen } from "@/components/rimworld/GlobeScreen";
import { alternates } from "@/lib/alternates";

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/globe">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Test planet — RimWorld — Seed Archive",
    description: "A RimWorld planet of the game's own tiles drawn as a globe.",
    alternates: alternates(lang, "/tools/globe"),
  };
}

export default function GlobePage() {
  return (
    <Suspense>
      <GlobeScreen />
    </Suspense>
  );
}
