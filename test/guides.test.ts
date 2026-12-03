import { describe, expect, it } from "vitest";

import { readGuide } from "@/lib/content";
import en from "@/lib/i18n/en.json";
import { MENU, groupsOf } from "@/lib/menu";
import { BASE_PATH } from "@/lib/site";

// What every page of the menu needs (site-code.md: labels through react-intl,
// long text in Markdown; seo.md: every section can be linked): its labels in
// the English messages, its Markdown text, and links that land on a real page
// and a real heading.

type Messages = { [key: string]: string | Messages };

// A message by its dotted id, as react-intl reads `lib/i18n/en.json`.
const message = (id: string) =>
  id
    .split(".")
    .reduce<string | Messages | undefined>(
      (node, part) => (typeof node === "object" ? node[part] : undefined),
      en as Messages,
    );

const LANG = "en";
// The longest index line (the portal's docs/seo.md → An index line).
const INDEX_LINE_MAX = 160;
const pages = MENU.flatMap((item) => item.pages);
const markdownPages = pages.filter((page) => page.title !== undefined);

// Every address the site answers: the items, their groups and their pages.
const addresses = new Set([
  ...MENU.map((item) => item.href),
  ...MENU.flatMap((item) => groupsOf(item.href).map((group) => group.href)),
  ...pages.map((page) => page.href),
]);

// A Markdown page's file: `/guides/first-colony/power` is
// `content/en/guides/first-colony/power.md`.
const readPage = (href: string) => {
  const [, folder, ...name] = href.split("/");
  return readGuide(name.join("/"), LANG, folder);
};

// Each page's heading ids, read once for all the link checks.
const headingIds = new Map(
  await Promise.all(
    markdownPages.map(async (page) => {
      const guide = await readPage(page.href);
      const ids = [...guide.html.matchAll(/<h[2-4] id="([^"]+)"/g)].map(
        (match) => match[1],
      );
      return [page.href, { ...guide, ids: new Set(ids) }] as const;
    }),
  ),
);

// The links a page's text makes into this section, as `[address, anchor]`.
const sectionLinks = (html: string) =>
  [
    ...html.matchAll(
      new RegExp(`href="${BASE_PATH}/${LANG}([^"#]*)(?:#([^"]*))?"`, "g"),
    ),
  ].map((match) => [match[1], match[2]] as const);

describe("the menu", () => {
  it.each(pages.map((page) => [page.href, page] as const))(
    "%s has its label and its index line",
    (_, page) => {
      const label = message(page.id);
      const line = message(page.line);
      expect(typeof label).toEqual("string");
      expect(typeof line).toEqual("string");
    },
  );

  // The portal's docs/seo.md → An index line: below the page's name, a
  // description that stands alone.
  it.each(pages.map((page) => [page.href, page] as const))(
    "%s has an index line that reads alone",
    (_, page) => {
      const label = message(page.id) as string;
      const line = message(page.line) as string;
      expect(line.length).toBeLessThanOrEqual(INDEX_LINE_MAX);
      expect(line[0]).toEqual(line[0].toUpperCase());
      expect(line).not.toMatch(/[:?<]/);
      expect(line.toLowerCase()).not.toContain(label.toLowerCase());
    },
  );

  it.each(markdownPages.map((page) => [page.href, page] as const))(
    "%s has its search title and a text with a title and a fact",
    (href, page) => {
      const title = message(page.title!);
      const guide = headingIds.get(href)!;
      expect(typeof title).toEqual("string");
      expect(guide.title).not.toEqual("");
      expect(guide.fact).not.toEqual("");
    },
  );
});

describe("links in the guides and quests", () => {
  it.each(markdownPages.map((page) => [page.href] as const))(
    "every link of %s lands on a page and a heading",
    (href) => {
      const links = sectionLinks(headingIds.get(href)!.html);
      const broken = links.filter(([address, anchor]) => {
        if (!addresses.has(address)) {
          return true;
        }
        const target = headingIds.get(address);
        return (
          anchor !== undefined &&
          target !== undefined &&
          !target.ids.has(anchor)
        );
      });
      expect(broken).toEqual([]);
    },
  );
});
