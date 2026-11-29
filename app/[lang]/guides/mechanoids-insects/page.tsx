import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "mechanoids-insects";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/mechanoids-insects">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title: "RimWorld mechanoids, insects and entities — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function MechanoidsInsectsGuidePage(
  props: PageProps<"/[lang]/guides/mechanoids-insects">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.mechanoidsInsects"
      lang={lang}
    />
  );
}
