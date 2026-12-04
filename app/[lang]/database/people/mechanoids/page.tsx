import type { Metadata } from "next";

import {
  CreatureKind,
  type CreaturesData,
} from "@/components/database/Creatures";
import { MechanoidsPage } from "@/components/database/MechanoidsPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import { bookOfThings } from "@/lib/rimworld/craft";
import creatures from "@/lib/rimworld/creatures.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/people/mechanoids">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.mechanoids.meta"),
    description: serverFormat(lang, "pages.database.mechanoids.lead"),
    alternates: alternates(lang, "/database/people/mechanoids"),
  };
}

export default function MechanoidsDatabasePage() {
  const mechs = (creatures as CreaturesData).creatures.filter(
    (c) => c.kind === CreatureKind.mechanoid,
  );
  return (
    <MechanoidsPage
      mechs={mechs}
      book={bookOfThings(
        mechs.map((m) => m.def),
        "mechanoids",
      )}
    />
  );
}
