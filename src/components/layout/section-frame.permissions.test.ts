import { describe, expect, it } from "vitest";
import { Circle } from "lucide-react";
import type { AuthUser } from "@/lib/auth";
import { areaJumpItems, visibleGroups, type FrameGroup, type MenuArea } from "./section-frame";

// Its own file so `ncube remove permissions` can delete it with the permission
// code. Without permissions every page shows, and section-frame.test.ts covers that.

function accountWith(permissions: string[]): AuthUser {
  return {
    id: "u1",
    email: "staff@example.com",
    fullName: "Staff",
    isActive: true,
    isSuperuser: false,
    role: "member",
    effectivePermissions: permissions,
    createdAt: "2026-12-11T00:00:00Z",
    updatedAt: "2026-12-11T00:00:00Z",
  };
}

const icon = Circle;
const GROUPS: FrameGroup[] = [
  {
    name: "People",
    about: "",
    sections: [
      { href: "/dashboard/admin/users", label: "Users", title: "Users", description: "", icon, permissions: ["users.view"] },
      { href: "/dashboard/admin/roles", label: "Roles", title: "Roles", description: "", icon, permissions: ["roles.manage"], alsoNeeds: ["users.view"] },
    ],
  },
  {
    name: "Workspace",
    about: "",
    sections: [
      { href: "/dashboard/admin/settings", label: "Settings", title: "Settings", description: "", icon, permissions: ["settings.view"] },
      { href: "/dashboard/admin/help", label: "Help", title: "Help", description: "", icon },
    ],
  },
];
const AREA: MenuArea = { slot: "admin", name: "Admin", subtitle: "", icon, root: "/dashboard/admin", groups: GROUPS };

const labels = (groups: FrameGroup[]) => groups.map((group) => [group.name, group.sections.map((s) => s.label)]);

// If this breaks, someone sees menu entries and cards for pages that only answer
// "You don't have access", or an empty heading with nothing under it.
describe("hiding what you can't open", () => {
  it("keeps only the pages you may open, and drops a group left empty", () => {
    expect(labels(visibleGroups(GROUPS, accountWith(["users:read"])))).toEqual([
      ["People", ["Users"]],
      ["Workspace", ["Help"]],
    ]);
  });

  it("needs a page's own permission and its alsoNeeds both", () => {
    const rolesOnly = visibleGroups(GROUPS, accountWith(["system:permissions_read"]));
    expect(rolesOnly[0]?.sections.map((s) => s.label) ?? []).not.toContain("Roles");
    const both = visibleGroups(GROUPS, accountWith(["system:permissions_read", "users:read"]));
    expect(both[0].sections.map((s) => s.label)).toContain("Roles");
  });

  it("shows a page with no permissions to everyone signed in", () => {
    expect(labels(visibleGroups(GROUPS, accountWith([])))).toEqual([["Workspace", ["Help"]]]);
  });

  it("leaves out of ⌘K what the menu hides", () => {
    expect(areaJumpItems(AREA, accountWith([])).map((item) => item.label)).toEqual(["Admin › Help"]);
  });
});
