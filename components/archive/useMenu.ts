"use client";

import { useMemo } from "react";
import { useIntl } from "react-intl";
import type { MenuItem } from "@seed-archive/ui/menu";

import { groupsOf, MENU, type MenuPage } from "@/lib/menu";

// The section's menu (`lib/menu.ts`) as the shared header and index pages take
// it (`@seed-archive/ui/menu`): labels in the page's language, every address
// with the language in it, three levels (item, group, page). A group's
// sentence is `pages.<item>.group.<group>`.
export function useMenu(lang: string): MenuItem[] {
  const intl = useIntl();
  return useMemo(() => {
    const entry = (page: MenuPage): MenuItem => ({
      label: intl.formatMessage({ id: page.id }),
      href: `/${lang}${page.href}`,
      line: page.line,
    });
    // An item's children in menu order: a page of its own where it stands,
    // a group where its first page stands.
    return MENU.map((item) => {
      const groups = groupsOf(item.href);
      const key = item.href.replace("/", ".");
      const children = item.pages.flatMap((page): MenuItem[] => {
        if (!page.group) {
          return [entry(page)];
        }
        const g = groups.find((one) => one.group === page.group)!;
        return g.pages[0] === page
          ? [
              {
                label: intl.formatMessage({ id: `archive.group.${g.group}` }),
                href: `/${lang}${g.href}`,
                line: `pages${key}.group.${g.group}`,
                children: g.pages.map(entry),
              },
            ]
          : [];
      });
      return {
        label: intl.formatMessage({ id: item.id }),
        href: `/${lang}${item.href}`,
        children,
      };
    });
  }, [intl, lang]);
}
