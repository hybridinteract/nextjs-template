import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { Circle } from "lucide-react";
import type { AuthUser } from "@/lib/auth";
import { MENU_AREAS } from "@/app/(dashboard)/areas";
import { jumpFilter } from "./command-palette";
import { areaJumpItems, type MenuArea } from "./section-frame";

const APP_ROOT = join(process.cwd(), "src/app/(dashboard)");

const signedIn: AuthUser = {
  id: "u1",
  email: "staff@example.com",
  fullName: "Staff",
  isActive: true,
  isSuperuser: false,
  role: "member",
  effectivePermissions: [],
  createdAt: "2026-12-11T00:00:00Z",
  updatedAt: "2026-12-11T00:00:00Z",
};

function pagesOf(area: MenuArea): string[] {
  return area.groups.flatMap((group) => group.sections.map((section) => section.href));
}

// Each page folder under the area's address: /dashboard/design → design/controls → /dashboard/design/controls.
function routeFolders(area: MenuArea): string[] {
  const folder = join(APP_ROOT, area.root);
  if (!existsSync(folder)) throw new Error(`${area.name}: no folder at src/app/(dashboard)${area.root}`);
  const entries = readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isDirectory());
  return entries.map((entry) => `${area.root}/${entry.name}`);
}

// If this breaks, a page of an area is missing from its side menu: nobody can
// reach it but by its address, and opening it throws ("no section").
describe.each(MENU_AREAS.map((area) => [area.name, area] as const))("the %s side menu", (_name, area) => {
  it("puts every page folder in a group", () => {
    const listed = pagesOf(area);
    expect(routeFolders(area).filter((href) => !listed.includes(href))).toEqual([]);
  });

  it("lists each page once, under the area's address", () => {
    const listed = pagesOf(area);
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed.filter((href) => !href.startsWith(`${area.root}/`))).toEqual([]);
  });

  it("has a unique slot, or two areas' sliding marks fly between each other", () => {
    expect(MENU_AREAS.filter((other) => other.slot === area.slot)).toHaveLength(1);
  });
});

// If this breaks, ⌘K stops finding the pages inside an area, since the main
// menu reaches only the area itself.
describe("⌘K entries for an area's pages", () => {
  const area: MenuArea = {
    slot: "books",
    name: "Accounting",
    subtitle: "Books",
    icon: Circle,
    root: "/dashboard/accounting",
    groups: [
      {
        name: "Setup",
        about: "",
        sections: [
          { href: "/dashboard/accounting/tds", label: "TDS sections", title: "Tax deducted at source", description: "", icon: Circle },
        ],
      },
    ],
  };

  it("names each page with its area, and matches on the group and title too", () => {
    const [tds] = areaJumpItems(area, signedIn);
    expect(tds.label).toBe("Accounting › TDS sections");
    expect(tds.keywords).toContain("Setup");
    expect(tds.keywords).toContain("Tax deducted at source");
  });
});

// If this breaks, typing "tds" in ⌘K puts Central Dashboard (t in Central, d in
// Dashboard, s in desk) above Accounting › TDS sections, and Enter opens the wrong page.
describe("⌘K's matching", () => {
  it("hides letters scattered across words, and keeps a real match and a short form", () => {
    expect(jumpFilter("Central Dashboard Front desk", "tds")).toBe(0);
    expect(jumpFilter("Accounting Setup TDS sections", "tds")).toBeGreaterThan(0.5);
    expect(jumpFilter("Purchase & Stock Inventory Stock", "stk")).toBeGreaterThan(0);
  });
});
