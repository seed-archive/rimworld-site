import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";
import { MENU } from "@/lib/menu";

// A quest of the Quests menu item, written in `content/<lang>/quests/<slug>.md`.
const QUESTS = MENU.find((m) => m.href === "/quests")?.pages ?? [];
const FOLDER = "quests";

const questOf = (slug: string) =>
  QUESTS.find((q) => q.href === `/quests/${slug}`);

export const dynamicParams = false;

export function generateStaticParams() {
  return QUESTS.map((q) => ({ slug: q.href.split("/").pop() }));
}

export async function generateMetadata(
  props: PageProps<"/[lang]/quests/[slug]">,
): Promise<Metadata> {
  const { lang, slug } = await props.params;
  const { title, fact } = await readGuide(slug, lang, FOLDER);
  return {
    title: `${title} in RimWorld — Seed Archive`,
    description: fact,
    alternates: alternates(lang, `/quests/${slug}`),
  };
}

export default async function QuestPage(
  props: PageProps<"/[lang]/quests/[slug]">,
) {
  const { lang, slug } = await props.params;
  const quest = questOf(slug);
  if (!quest) {
    notFound();
  }
  return (
    <MarkdownGuide
      guide={await readGuide(slug, lang, FOLDER)}
      crumb={quest.id}
      lang={lang}
      section={{ id: "archive.quests", href: "/quests" }}
    />
  );
}
