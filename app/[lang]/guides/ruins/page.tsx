import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "ruins";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/ruins">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title:
      "RimWorld ancient ruins: cryptosleep caskets, safes and what guards them — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function RuinsGuidePage(
  props: PageProps<"/[lang]/guides/ruins">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.ruins"
      lang={lang}
    />
  );
}
