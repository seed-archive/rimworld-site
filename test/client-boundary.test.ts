import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The `react` rule → Server and client components: a page is a server
// component, and no client component imports the recipe data to read a part
// of it (seed-archive/rimworld-site#165, #166).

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

// The recipe data: the module that reads it and the files it reads.
const RECIPE_DATA = [
  /^@\/lib\/rimworld\/craft$/,
  /^@\/lib\/rimworld\/recipes\.json$/,
  /^@\/lib\/rimworld\/sources\.json$/,
];
const isRecipeData = (path: string) =>
  RECIPE_DATA.some((pattern) => pattern.test(path));

describe("the server and client boundary", () => {
  it.each(
    sources("app")
      .filter((file) => /\/(page|layout)\.tsx$/.test(file))
      .map((file) => [file]),
  )("%s is a server component", (file) => {
    const client = isClient(file);
    expect(client).toEqual(false);
  });

  it.each(
    [...sources("components"), ...sources("lib")]
      .filter(isClient)
      .map((file) => [file]),
  )("%s imports no recipe data", (file) => {
    const data = importsOf(file).filter(isRecipeData);
    expect(data).toEqual([]);
  });

  it("keeps the recipes' browser module free of data files", () => {
    const data = importsOf("lib/rimworld/recipe-book.ts").filter(
      (path) => isRecipeData(path) || path.endsWith(".json"),
    );
    expect(data).toEqual([]);
  });

  // The tables a visitor cannot filter render on the server, so their rows
  // reach the browser once, as HTML, and never as client props
  // (seed-archive/rimworld-site#177).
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
});
