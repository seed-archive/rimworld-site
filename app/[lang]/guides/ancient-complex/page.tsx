import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "ancient-complex";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/ancient-complex">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title:
      "RimWorld ancient complex: threats, crates and the mechanitor complex — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function AncientComplexGuidePage(
  props: PageProps<"/[lang]/guides/ancient-complex">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.ancientComplex"
      lang={lang}
    />
  );
}
