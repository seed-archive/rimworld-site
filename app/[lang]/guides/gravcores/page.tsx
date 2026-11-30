import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "gravcores";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/gravcores">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title:
      "RimWorld gravcores: every site that holds one, and the ancient structures — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function GravcoresGuidePage(
  props: PageProps<"/[lang]/guides/gravcores">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.gravcores"
      lang={lang}
    />
  );
}
