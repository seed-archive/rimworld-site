import type { Metadata } from "next";

import { IndexPage } from "@/components/archive/IndexPage";
import { alternates } from "@/lib/alternates";

export async function generateMetadata(
  props: PageProps<"/[lang]/tools">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Tools in RimWorld — Seed Archive",
    description: "Tools that read a RimWorld planet from its seed.",
    alternates: alternates(lang, "/tools"),
  };
}

export default function ToolsPage() {
  return <IndexPage href="/tools" />;
}
