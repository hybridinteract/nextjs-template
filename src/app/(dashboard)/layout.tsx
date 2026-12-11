"use client";

import { useEffect, ViewTransition } from "react";
import { useMe, useAuthStore } from "@/lib/auth";
import { useRoleStore, useFilteredNavItems } from "@/lib/permissions";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { areaJumpItems } from "@/components/layout/section-frame";
import { AppProviders } from "@/components/providers/app-providers";
import { MENU_AREAS } from "./areas";
import { PHONE_TAB_HREFS, dashboardNavItems, developerNavItems } from "./config";

// The modules, then the developer group, so its heading ends the menu.
const MENU_ITEMS = [...dashboardNavItems, ...developerNavItems];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppProviders>
      <DashboardFrame>{children}</DashboardFrame>
    </AppProviders>
  );
}

// A child of the layout, not the layout itself, because useMe needs the query
// client that AppProviders puts above it.
function DashboardFrame({ children }: { children: React.ReactNode }) {
  const { data: user } = useMe();
  const setUser = useAuthStore((s) => s.setUser);
  const { setRole, setIsSuperuser, setEffectivePermissions } = useRoleStore();
  const navItems = useFilteredNavItems(MENU_ITEMS);
  // Every page inside an area that this account may open, for ⌘K.
  const areaPages = user ? MENU_AREAS.flatMap((area) => areaJumpItems(area, user)) : [];

  useEffect(() => {
    if (user) {
      setUser(user);
      setRole(user.role);
      setIsSuperuser(user.isSuperuser);
      setEffectivePermissions(user.effectivePermissions);
    }
  }, [user, setUser, setRole, setIsSuperuser, setEffectivePermissions]);

  // `enter` plays only when the console arrives by a page change, which is
  // straight after sign-in (`console-in` in globals.css). A reload or an opened
  // link draws it at once.
  return (
    <ViewTransition enter="console-in" default="none">
      <DashboardShell navItems={navItems} areaPages={areaPages} tabHrefs={PHONE_TAB_HREFS}>
        {children}
      </DashboardShell>
    </ViewTransition>
  );
}
