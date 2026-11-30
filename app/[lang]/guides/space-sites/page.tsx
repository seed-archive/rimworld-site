import type { Metadata } from "next";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";

const NAME = "space-sites";

export async function generateMetadata(
  props: PageProps<"/[lang]/guides/space-sites">,
): Promise<Metadata> {
  const { lang } = await props.params;
  const { fact } = await readGuide(NAME, lang);
  return {
    title:
      "RimWorld orbital scanner sites: asteroids, platforms, wrecks, satellites — Seed Archive",
    description: fact,
    alternates: alternates(lang, `/guides/${NAME}`),
  };
}

export default async function SpaceSitesGuidePage(
  props: PageProps<"/[lang]/guides/space-sites">,
) {
  const { lang } = await props.params;
  return (
    <MarkdownGuide
      guide={await readGuide(NAME, lang)}
      crumb="archive.spaceSites"
      lang={lang}
    />
  );
}
