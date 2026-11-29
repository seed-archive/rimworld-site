import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "threats";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/threats">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title: "RimWorld threats: raids, disasters and every danger — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function ThreatsGuidePage(
  props: PageProps<"/[lang]/guides/threats">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.threatsGuide"
      lang={lang}
    />
  );
}
