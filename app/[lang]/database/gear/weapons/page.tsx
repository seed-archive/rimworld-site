import type { Metadata } from "next";

import {
  type Quality,
  type Weapon,
  WeaponsPage,
} from "@/components/database/WeaponsPage";
import { alternates } from "@/lib/alternates";
import { serverFormat, serverIntl } from "@/lib/i18n/server";
import { bookOfThings } from "@/lib/rimworld/craft";
import quality from "@/lib/rimworld/quality.json";
import weapons from "@/lib/rimworld/weapons.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/gear/weapons">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.weapons.meta"),
    description: serverFormat(lang, "pages.database.weapons.lead"),
    alternates: alternates(lang, "/database/gear/weapons"),
  };
}

export default async function WeaponsDatabasePage(
  props: PageProps<"/[lang]/database/gear/weapons">,
) {
  const { lang } = await props.params;
  // Odyssey's unique weapons have their own page (unique-weapons), not a row here.
  const list = (weapons as Weapon[]).filter(
    (w) => w.category !== "WeaponsUnique",
  );
  return (
    <WeaponsPage
      intl={serverIntl(lang)}
      weapons={list}
      book={bookOfThings(
        list.map((w) => w.def),
        "weapons",
      )}
      quality={quality as Quality}
    />
  );
}
