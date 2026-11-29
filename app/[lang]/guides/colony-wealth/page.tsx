import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "colony-wealth";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/colony-wealth">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title: "RimWorld colony wealth and raids — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function ColonyWealthPage(
  props: PageProps<"/[lang]/guides/colony-wealth">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.colonyWealth"
      lang={lang}
    />
  );
}
