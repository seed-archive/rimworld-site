import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "storytellers";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/storytellers">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title: "RimWorld storytellers: Cassandra, Phoebe and Randy — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function StorytellersPage(
  props: PageProps<"/[lang]/guides/storytellers">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.storytellers"
      lang={lang}
    />
  );
}
