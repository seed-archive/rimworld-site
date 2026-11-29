import type { Metadata } from "next";

import { ColonistScreen } from "@/components/rimworld/ColonistScreen";
import { alternates } from "@/lib/alternates";

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/colonist">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title:
      "Colonist calculator: value, damage, armour — RimWorld — Seed Archive",
    description:
      "Dress a RimWorld colonist and give him bionics: his market value, damage per shot and per second, armour by body part, move speed, work, comfortable temperature and pain.",
    alternates: alternates(lang, "/tools/colonist"),
  };
}

export default function ColonistPage() {
  return <ColonistScreen />;
}
