import type { Metadata } from "next";

import { DatabaseIndex } from "@/components/database/DatabaseIndex";
import { alternates } from "@/lib/alternates";
import { MENU } from "@/lib/menu";

// Out of the index while it lists nothing (the owner, 2026-11-24); the first
// entry lifts it.
const EMPTY = !MENU.find((m) => m.href === "/database")?.pages.length;

export async function generateMetadata(
  props: PageProps<"/[lang]/database">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "RimWorld database — Seed Archive",
    description: "RimWorld reference pages, read from the game's own data.",
    alternates: alternates(lang, "/database"),
    ...(EMPTY ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function DatabasePage() {
  return <DatabaseIndex />;
}
