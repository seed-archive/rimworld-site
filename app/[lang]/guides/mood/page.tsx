import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "mood";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/mood">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title:
      "RimWorld mood: mental breaks, the tortured artist and traits — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function MoodGuidePage(
  props: PageProps<"/[lang]/guides/mood">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.mood"
      lang={lang}
    />
  );
}
