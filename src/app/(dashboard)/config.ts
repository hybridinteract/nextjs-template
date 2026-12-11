import { LayoutDashboard, Palette } from "lucide-react";
import type { PermissionedNavItem } from "@/lib/permissions";

// ── Navigation items ────────────────────────────────────────────────────────
// Add permission/permissions to gate visibility by role.
// Leave both undefined to show to all authenticated users.
// `node ncube.js startdomain` adds each new module here and to ROUTES.
export const dashboardNavItems: PermissionedNavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    short: "Home",
  },
];

// ── The phone's tab bar ─────────────────────────────────────────────────────
// Up to four menu items a thumb reaches without opening the menu, in order.
// The tab bar's last tab, Menu, opens the whole menu. Each needs a `short` label.
export const PHONE_TAB_HREFS: string[] = ["/dashboard"];

// ── Route constants ─────────────────────────────────────────────────────────
// Never hardcode URL strings in components. Import from here.
export const ROUTES = {
  home: "/dashboard",
  login: "/login",
  design: "/dashboard/design",
} as const;

// ── The developer group, while developing ───────────────────────────────────
// The design pages show every shared part working: a reference for whoever
// builds a module, not a screen for the people using the app. So they are in
// the menu only under `npm run dev`. A build leaves them out, and the pages
// still answer at their address. The layout puts this group last.
export const developerNavItems: typeof dashboardNavItems =
  process.env.NODE_ENV === "development"
    ? [{ name: "Design system", href: ROUTES.design, icon: Palette, group: "Developer" }]
    : [];
