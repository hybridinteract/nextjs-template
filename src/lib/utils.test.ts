import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cn } from "./utils";

// The custom names in globals.css, read from the file itself, so a size, shadow
// or animation added there is tested here without anyone remembering to.
const css = readFileSync(join(__dirname, "../app/globals.css"), "utf8");

function namesOf(prefix: string): string[] {
  const pattern = new RegExp(`^\\s*--${prefix}-([a-z0-9-]+?)(?:--[a-z-]+)?:`, "gm");
  const names = [...css.matchAll(pattern)].map((match) => match[1]);
  return [...new Set(names)];
}

const textSizes = namesOf("text");
const shadows = namesOf("shadow");
const animations = namesOf("animate");

describe("cn", () => {
  // If this fails, a button or badge silently loses its text colour: tailwind-merge
  // takes an unknown `text-small` for a colour and deletes the real colour next to
  // it. It shipped in Herbally IP as an Approve button with dark text on green.
  it.each(textSizes)("keeps text-%s beside a text colour", (size) => {
    const merged = cn("bg-primary text-primary-foreground", `text-${size}`);
    expect(merged).toContain("text-primary-foreground");
    expect(merged).toContain(`text-${size}`);
  });

  // If this fails, a size change in a variant stops winning: two sizes would
  // both stay on the element and CSS order, not the author, would pick one.
  it("lets a later text size replace an earlier one", () => {
    expect(cn("text-sm", "text-small")).toBe("text-small");
  });

  // If this fails, a hovered card keeps its resting shadow under the lifted one,
  // or an outline button given `shadow-button` keeps its hairline ring.
  it.each(shadows)("treats shadow-%s as a shadow", (name) => {
    expect(cn("shadow-sm", `shadow-${name}`)).toBe(`shadow-${name}`);
  });

  // If this fails, a part that swaps a sheet's slide for its own animation gets
  // both, and the one later in the stylesheet wins, not the one asked for.
  it.each(animations)("lets animate-%s replace the sheet's slide", (name) => {
    expect(cn("data-[state=open]:animate-in", `data-[state=open]:animate-${name}`)).toBe(
      `data-[state=open]:animate-${name}`,
    );
  });

  // If this fails, the lists above came back empty and every test above passed
  // on nothing: the regular expression no longer matches globals.css.
  it("found the names in globals.css", () => {
    expect(textSizes).toEqual(expect.arrayContaining(["small", "label", "kpi"]));
    expect(shadows).toEqual(expect.arrayContaining(["card", "pop"]));
    expect(animations).toEqual(expect.arrayContaining(["rise", "page-in"]));
  });
});
