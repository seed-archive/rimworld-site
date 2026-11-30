import type { Metadata } from "next";

import { UniqueWeaponsPage } from "@/components/database/UniqueWeaponsPage";
import { alternates } from "@/lib/alternates";
import { serverFormat } from "@/lib/i18n/server";
import { traitLabels, uniqueRows, uniqueTraits } from "@/lib/rimworld/unique";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/gear/unique-weapons">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.uniqueWeapons.meta"),
    description: serverFormat(lang, "pages.database.uniqueWeapons.lead"),
    alternates: alternates(lang, "/database/gear/unique-weapons"),
  };
}

// Odyssey's unique weapons and their rolls (seed-archive/rimworld-site#14).
export default function UniqueWeaponsDatabasePage() {
  return (
    <UniqueWeaponsPage
      rows={uniqueRows()}
      traits={uniqueTraits()}
      labels={traitLabels()}
    />
  );
}
