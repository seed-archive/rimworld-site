import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "ancient-danger";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/ancient-danger">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title:
      "RimWorld Ancient Danger: guards, cryptosleep caskets and loot odds — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function AncientDangerGuidePage(
  props: PageProps<"/[lang]/guides/ancient-danger">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.ancientDanger"
      lang={lang}
    />
  );
}
