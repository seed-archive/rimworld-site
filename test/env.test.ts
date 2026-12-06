import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The local environment (the kit's site-code → Local environment): `.env.sample`
// names every variable the site reads, so `cp .env.sample .env.local` is a
// working start (seed-archive/rimworld-site#190).

// The folders and files whose code reads `process.env`.
const CODE = ["app", "components", "lib"];
const FILES = ["next.config.ts"];

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));
}

// Every `process.env.NAME` the code reads.
const READ = [
  ...new Set(
    [...CODE.flatMap(sources), ...FILES].flatMap((file) =>
      [
        ...readFileSync(file, "utf8").matchAll(/process\.env\.([A-Z0-9_]+)/g),
      ].map((m) => m[1]),
    ),
  ),
];

// The names the sample sets, one `NAME=value` a line.
const SAMPLE = readFileSync(".env.sample", "utf8")
  .split("\n")
  .filter((line) => /^[A-Z0-9_]+=/.test(line))
  .map((line) => line.slice(0, line.indexOf("=")));

// What the shared sign-in reads, through the site (D13): the archive's
// Supabase and its Google client.
const SIGN_IN = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "NEXT_PUBLIC_GOOGLE_CLIENT_ID",
];

describe(".env.sample", () => {
  it("names every variable the code reads", () => {
    const missing = READ.filter((name) => !SAMPLE.includes(name));
    expect(missing).toEqual([]);
  });

  it("names every variable the archive's sign-in reads", () => {
    const missing = SIGN_IN.filter((name) => !SAMPLE.includes(name));
    expect(missing).toEqual([]);
  });

  // The site reads at least its base address, so the scan finds names at all.
  it("finds the site's base address among what the code reads", () => {
    expect(READ).toContain("NEXT_PUBLIC_BASE_URL");
  });
});
