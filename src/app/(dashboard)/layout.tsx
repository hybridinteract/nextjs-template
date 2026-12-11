"use client";

import { useEffect, ViewTransition } from "react";
import { usePathname } from "next/navigation";
import { AppError } from "@/types";
import { useMe, useAuthStore, useSessionStore } from "@/lib/auth";
import { useRoleStore, useFilteredNavItems } from "@/lib/permissions";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ServerUnreachable } from "@/components/layout/server-unreachable";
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
  const { data: user, error: meError, refetch, isFetching } = useMe();
  const pathname = usePathname();
  const markExpired = useSessionStore((s) => s.markExpired);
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

  // The proxy lets a page through when an access cookie exists, not when it is
  // valid. A revoked token or a deactivated account used to leave a dashboard
  // with no name and no sign-out. /me is the real check, so its 401 or 403
  // ends the session properly, through the session-expired dialog.
  const signedOut = meError instanceof AppError && (meError.statusCode === 401 || meError.statusCode === 403);
  useEffect(() => {
    if (signedOut) markExpired(pathname);
  }, [signedOut, pathname, markExpired]);
  // Any other failure is the server, not the session: say so in the page's place.
  const unreachable = meError !== null && !signedOut && !user;

  // `enter` plays only when the console arrives by a page change, which is
  // straight after sign-in (`console-in` in globals.css). A reload or an opened
  // link draws it at once.
  return (
    <ViewTransition enter="console-in" default="none">
      <DashboardShell navItems={navItems} areaPages={areaPages} tabHrefs={PHONE_TAB_HREFS}>
        {unreachable ? <ServerUnreachable onRetry={() => void refetch()} retrying={isFetching} /> : children}
      </DashboardShell>
    </ViewTransition>
  );
}
