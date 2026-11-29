import { Suspense } from "react";
import type { Metadata } from "next";

import { MapScreen } from "@/components/rimworld/MapScreen";
import { alternates } from "@/lib/alternates";

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/map">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Test colony map — RimWorld — Seed Archive",
    description: "The map of a RimWorld tile from its seed, tile and map size.",
    alternates: alternates(lang, "/tools/map"),
  };
}

export default function MapPage() {
  return (
    <Suspense>
      <MapScreen />
    </Suspense>
  );
}
