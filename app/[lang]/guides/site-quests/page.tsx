import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "site-quests";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/site-quests">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title:
      "RimWorld site quests to farm: infested settlements, insect lairs, distress calls — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function SiteQuestsGuidePage(
  props: PageProps<"/[lang]/guides/site-quests">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.siteQuests"
      lang={lang}
    />
  );
}
