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
    return MENU.map((item) => {
      const groups = groupsOf(item.href);
      const key = item.href.replace("/", ".");
      return {
        label: intl.formatMessage({ id: item.id }),
        href: `/${lang}${item.href}`,
        children: groups.length
          ? groups.map((g) => ({
              label: intl.formatMessage({ id: `archive.group.${g.group}` }),
              href: `/${lang}${g.href}`,
              line: `pages${key}.group.${g.group}`,
              children: g.pages.map(entry),
            }))
          : item.pages.map(entry),
      };
    });
  }, [intl, lang]);
}
