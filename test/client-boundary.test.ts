import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { flattenMessages } from "@seed-archive/ui/localization";

import en from "@/lib/i18n/en.json";
import { ClientScope, scopeMessages, sharedMessages } from "@/lib/i18n/server";

// The `react` rule → Server and client components: a page is a server
// component, no client component imports the recipe data or the message
// catalogue to read a part of it, and the browser gets only the messages its
// components read (seed-archive/rimworld-site#165, #166, #168).

// Every source file under a folder of the site.
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));
}

const isClient = (file: string) =>
  readFileSync(file, "utf8").startsWith('"use client"');

// What a file imports, by module path.
const importsOf = (file: string) =>
  [...readFileSync(file, "utf8").matchAll(/from "([^"]+)"/g)].map((m) => m[1]);

// What only the server reads: the recipe data (the module that reads it and
// its files) and the message catalogue (the modules that import it and the
// file itself).
const SERVER_DATA = [
  /^@\/lib\/rimworld\/craft$/,
  /^@\/lib\/rimworld\/recipes\.json$/,
  /^@\/lib\/rimworld\/sources\.json$/,
  /^@\/lib\/i18n$/,
  /^@\/lib\/i18n\/server$/,
  /\/i18n\/en\.json$/,
];
const isServerData = (path: string) =>
  SERVER_DATA.some((pattern) => pattern.test(path));

// The message ids a file names literally (`id="…"`, `id: "…"`); ids built
// from a template are left out.
const idsOf = (file: string) =>
  [...readFileSync(file, "utf8").matchAll(/\bid[=:]\s*"([a-zA-Z][\w.]*)"/g)]
    .map((m) => m[1])
    .filter((id) => id in FLAT);
const FLAT = flattenMessages(en);

// The scope of a client component's messages by its folder; a folder not
// named reads only the shared messages.
const SCOPES: [string, ClientScope][] = [
  ["components/database/", ClientScope.DATABASE],
  ["components/rimworld/", ClientScope.TOOLS],
  ["components/guides/", ClientScope.GUIDES],
];
const scopeOf = (file: string) =>
  SCOPES.find(([folder]) => file.startsWith(folder))?.[1];

const CLIENT_FILES = [...sources("components"), ...sources("lib")].filter(
  isClient,
);

describe("the server and client boundary", () => {
  it.each(
    sources("app")
      .filter((file) => /\/(page|layout)\.tsx$/.test(file))
      .map((file) => [file]),
  )("%s is a server component", (file) => {
    const client = isClient(file);
    expect(client).toEqual(false);
  });

  it.each(CLIENT_FILES.map((file) => [file]))(
    "%s imports no server-only data",
    (file) => {
      const data = importsOf(file).filter(isServerData);
      expect(data).toEqual([]);
    },
  );

  it("keeps the recipes' browser module free of data files", () => {
    const data = importsOf("lib/rimworld/recipe-book.ts").filter(
      (path) => isServerData(path) || path.endsWith(".json"),
    );
    expect(data).toEqual([]);
  });

  // The browser reads server data only through TanStack Query: a component
  // never fetches itself; a query module (`lib/`) does, inside a `queryFn`
  // (seed-archive/rimworld-site#181).
  it.each(CLIENT_FILES.map((file) => [file]))(
    "%s fetches nothing itself",
    (file) => {
      const fetches = readFileSync(file, "utf8").includes("fetch(");
      expect(fetches).toEqual(false);
    },
  );

  // The tables a visitor cannot filter render on the server, so their rows
  // never reach the browser as client props (seed-archive/rimworld-site#177).
  it.each([
    ["components/database/Craft.tsx"],
    ["components/database/WeaponsPage.tsx"],
    ["components/database/ArmourPage.tsx"],
    ["components/database/UniqueWeaponsPage/index.tsx"],
    ["app/[lang]/database/[group]/[slug]/page.tsx"],
  ])("%s renders its table on the server", (file) => {
    const client = isClient(file);
    expect(client).toEqual(false);
  });

  it.each(CLIENT_FILES.map((file) => [file]))(
    "%s gets every message it names",
    (file) => {
      const scope = scopeOf(file);
      // The root's shared messages, and below a section's layout its scope's
      // merged in (`MessagesProvider`).
      const messages = {
        ...sharedMessages("en"),
        ...(scope ? scopeMessages("en", scope) : {}),
      };
      const missing = idsOf(file).filter((id) => !(id in messages));
      expect(missing).toEqual([]);
    },
  );
});

describe("the messages the browser gets", () => {
  // A Database page's own heading: not shared, in the Database's scope only.
  const DATABASE_ONLY = "pages.database.genes.title";

  it("leaves a section's messages out of the shared ones", () => {
    const shared = sharedMessages("en");
    expect(DATABASE_ONLY in shared).toEqual(false);
  });

  it("gives a section its own messages", () => {
    const database = scopeMessages("en", ClientScope.DATABASE);
    const tools = scopeMessages("en", ClientScope.TOOLS);
    expect(database[DATABASE_ONLY]).toEqual(FLAT[DATABASE_ONLY]);
    expect(DATABASE_ONLY in tools).toEqual(false);
  });

  it("sends no shared message twice", () => {
    const shared = sharedMessages("en");
    for (const scope of Object.values(ClientScope)) {
      const twice = Object.keys(scopeMessages("en", scope)).filter(
        (id) => id in shared,
      );
      expect(twice).toEqual([]);
    }
  });
});
