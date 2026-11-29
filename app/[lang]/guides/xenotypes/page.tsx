import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "xenotypes";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/xenotypes">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title:
      "RimWorld xenotypes: strengths and weaknesses of each — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function XenotypesGuidePage(
  props: PageProps<"/[lang]/guides/xenotypes">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.xenotypes"
      lang={lang}
    />
  );
}
