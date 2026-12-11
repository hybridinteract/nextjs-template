import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// The shared code every project starts from. A project's own words belong in its
// modules (src/components/<domain>), never here. data-view is optional: a project
// that ran `ncube remove data-view` has no such folder, and nothing there to check.
const SHARED = [
  "src/components/ui",
  "src/components/layout",
  "src/components/shared",
  "src/components/data-view",
  "src/components/providers",
  "src/components/design",
  "src/lib",
  "src/app/globals.css",
];

/**
 * Words from one project's trade or brand. Herbally IP is a hospital with a
 * forest-green and gold brand on an ivory page, and the template's design came
 * from it. A project's name in a comment is fine: it says where a rule was
 * learned. Its trade and its colours are not.
 */
const PROJECT_WORDS =
  /\b(patients?|uhid|inpatients?|hospitals?|wards?|clinics?|treatments?|therap(y|ies)|ayur\w*|kerala|occupancy|room allocation|forest|gold|turmeric|ivory)\b/i;

/** Class names for a brand colour by its look, not its job. The job names are bg-brand, text-brand-accent, on-brand. */
const BRAND_LOOK_CLASSES = /\b(bg|text|border|ring|from|to|via)-(forest|gold|cream|mint)\b|\bon-forest\b/;

function filesUnder(path: string): string[] {
  if (/\.(tsx?|css)$/.test(path)) return [path];
  const entries = readdirSync(path, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const child = join(path, entry.name);
    if (entry.isDirectory()) return filesUnder(child);
    return /\.(tsx?|css)$/.test(entry.name) ? [child] : [];
  });
}

function findLines(pattern: RegExp): string[] {
  const root = process.cwd();
  const present = SHARED.map((path) => join(root, path)).filter((path) => existsSync(path));
  const files = present.flatMap((path) => filesUnder(path));
  return files.flatMap((file) => {
    // This file names the words it bans.
    if (file.endsWith("brand-free.test.ts")) return [];
    const lines = readFileSync(file, "utf8").split("\n");
    return lines
      .map((line, i) => ({ line, at: `${relative(root, file)}:${i + 1}` }))
      .filter(({ line }) => pattern.test(line))
      .map(({ line, at }) => `${at}  ${line.trim()}`);
  });
}

// If this breaks, a new project starts with another client's trade in its
// shared parts: a hospital word in a tooltip, a "forest" class every rebrand
// has to hunt down. Use a general word, or move the code into the module that
// needs it.
describe("shared code carries no project's words", () => {
  it("has no words from one project's trade or brand", () => {
    expect(findLines(PROJECT_WORDS)).toEqual([]);
  });

  it("names brand colours by their job, not their look", () => {
    expect(findLines(BRAND_LOOK_CLASSES)).toEqual([]);
  });
});
