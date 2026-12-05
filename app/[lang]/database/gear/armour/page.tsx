import type { Metadata } from "next";

import { type Armour, ArmourPage } from "@/components/database/ArmourPage";
import type { Quality } from "@/components/database/WeaponsPage";
import { alternates } from "@/lib/alternates";
import { serverFormat, serverIntl } from "@/lib/i18n/server";
import armour from "@/lib/rimworld/armour.json";
import { bookOfThings } from "@/lib/rimworld/craft";
import quality from "@/lib/rimworld/quality.json";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/gear/armour">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: serverFormat(lang, "pages.database.armour.meta"),
    description: serverFormat(lang, "pages.database.armour.lead"),
    alternates: alternates(lang, "/database/gear/armour"),
  };
}

export default async function ArmourDatabasePage(
  props: PageProps<"/[lang]/database/gear/armour">,
) {
  const { lang } = await props.params;
  const list = armour as Armour[];
  return (
    <ArmourPage
      intl={serverIntl(lang)}
      armour={list}
      book={bookOfThings(
        list.map((a) => a.def),
        "armour",
      )}
      quality={quality as Quality}
    />
  );
}
