import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "crafting";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/crafting">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title: "RimWorld crafting: how to make legendary items — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function CraftingGuidePage(
  props: PageProps<"/[lang]/guides/crafting">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.craftingGuide"
      lang={lang}
    />
  );
}
