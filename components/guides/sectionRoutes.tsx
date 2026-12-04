import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { IndexPage } from "@/components/archive/IndexPage";
import { MarkdownGuide } from "@/components/guides/MarkdownGuide";
import { alternates } from "@/lib/alternates";
import { readGuide } from "@/lib/content";
import { serverFormat } from "@/lib/i18n/server";
import { groupsOf, itemOf } from "@/lib/menu";

// The two routes of a menu item with groups (`lib/menu.ts`), written once: a
// group's page, `<item>/<group>`, the index of its pages (Database, Guides,
// Quests), and, for Guides and Quests,
// a page, `<item>/<group>/<slug>`, its Markdown from
// `content/<lang><item>/<group>/<slug>.md`. Every address the menu does not
// name is a 404.

type GroupParams = { params: Promise<{ lang: string; group: string }> };
type PageParams = {
  params: Promise<{ lang: string; group: string; slug: string }>;
};

const pageOf = (item: string, group: string, slug: string) =>
  itemOf(item).pages.find((p) => p.href === `${item}/${group}/${slug}`);

export function groupRoute(item: string) {
  return {
    generateStaticParams: () => groupsOf(item).map(({ group }) => ({ group })),
    generateMetadata: async (props: GroupParams): Promise<Metadata> => {
      const { lang, group } = await props.params;
      const name = serverFormat(lang, `archive.group.${group}`);
      return {
        title: serverFormat(lang, `seo${item.replace("/", ".")}Group`, {
          name,
        }),
        description: serverFormat(
          lang,
          `pages${item.replace("/", ".")}.group.${group}`,
        ),
        alternates: alternates(lang, `${item}/${group}`),
      };
    },
    Page: async (props: GroupParams) => {
      const { group } = await props.params;
      if (!groupsOf(item).some((g) => g.group === group)) {
        notFound();
      }
      return <IndexPage href={`${item}/${group}`} />;
    },
  };
}

export function pageRoute(item: string) {
  return {
    generateStaticParams: () =>
      itemOf(item).pages.map((p) => {
        const [, , group, slug] = p.href.split("/");
        return { group, slug };
      }),
    generateMetadata: async (props: PageParams): Promise<Metadata> => {
      const { lang, group, slug } = await props.params;
      const page = pageOf(item, group, slug);
      const { fact } = await readGuide(slug, lang, `${item}/${group}`);
      return {
        title: page?.title ? serverFormat(lang, page.title) : undefined,
        description: fact,
        alternates: alternates(lang, `${item}/${group}/${slug}`),
      };
    },
    Page: async (props: PageParams) => {
      const { lang, group, slug } = await props.params;
      const page = pageOf(item, group, slug);
      if (!page) {
        notFound();
      }
      return (
        <MarkdownGuide
          guide={await readGuide(slug, lang, `${item}/${group}`)}
          crumb={page.id}
          lang={lang}
          href={page.href}
          section={{ id: itemOf(item).id, href: item }}
          group={{ id: `archive.group.${group}`, href: `${item}/${group}` }}
        />
      );
    },
  };
}
