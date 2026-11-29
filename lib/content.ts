import { readFile } from "node:fs/promises";
import path from "node:path";

import { marked } from "marked";

import { BASE_PATH } from "@/lib/site";

// Long text lives in content/<locale>/<name>.md (site-code.md: long texts in
// Markdown), the other sites' way. These files are ours, so the HTML is
// rendered as is. The first line is the page's h1 (`# Title`), the second its
// bold question with the answer.

export type Guide = { title: string; html: string; fact: string };

// The archive's own pages, served by the portal at the domain's root
// (architecture.md → Pages that belong to the whole archive).
const ARCHIVE_PAGES = [
  "privacy",
  "terms",
  "release-notes",
  "credits",
  "support",
];
const ARCHIVE_PAGE = new RegExp(
  `href="\\/((?:${ARCHIVE_PAGES.join("|")})(?=["#?]))`,
  "g",
);

// A path written into the text in the page's language (D20): a page of the
// portal gets the language (`/privacy` → `/en/privacy`), a link of this
// section the section's prefix and the language (Next.js prefixes only its
// own links), a picture only the prefix.
const withBase = (html: string, lang: string) =>
  html
    .replace(ARCHIVE_PAGE, `href="/${lang}/$1`)
    .replace(
      new RegExp(
        `href="\\/(?!\\/|${lang}\\/(?:${ARCHIVE_PAGES.join("|")})(?:["#?]))`,
        "g",
      ),
      `href="${BASE_PATH}/${lang}/`,
    )
    .replace(/src="\/(?!\/)/g, `src="${BASE_PATH}/`);

// A heading's id from its words, so any section can be linked (the shared
// seo.md, Links): letters without accents, an apostrophe dropped, every other
// run of signs one hyphen.
function slug(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function anchorHeadings(html: string) {
  return html.replace(
    /<h([2-4])>(.*?)<\/h\1>/g,
    (_, level: string, inner: string) =>
      `<h${level} id="${slug(inner.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'"))}">${inner}</h${level}>`,
  );
}

// A guide (or a quest, `folder` "quests"): its title (the h1), its body as
// HTML, and its fact, the meta description (the answer after the bold
// question, without the markup).
export async function readGuide(
  name: string,
  locale = "en",
  folder = "guides",
): Promise<Guide> {
  const file = path.join(
    process.cwd(),
    "content",
    locale,
    folder,
    `${name}.md`,
  );
  const text = await readFile(file, "utf8");
  const [first, ...rest] = text.split("\n");
  const body = rest.join("\n");
  const lead = body.trim().split("\n")[0] ?? "";
  const fact = lead
    .replace(/\*\*[^*]*\*\*/, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .trim();
  return {
    title: first.replace(/^#\s*/, ""),
    html: withBase(anchorHeadings(await marked.parse(body)), locale),
    fact,
  };
}
