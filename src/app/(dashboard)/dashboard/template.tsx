"use client";

import { ViewTransition } from "react";
import { usePathname } from "next/navigation";
import { MENU_AREAS } from "../areas";

// Each keeps its frame on screen across its own pages: a side menu and a title.
// Every area in MENU_AREAS is one. See below.
const FRAMED_SECTIONS: string[] = MENU_AREAS.map((area) => area.root);

/**
 * The page transition.
 *
 * Each time a page changes, a picture of the old page fades out over 160ms
 * while the new page fades in and rises 8px over 320ms (`page-out` and
 * `page-in` in globals.css). The old page itself is gone at once. React's
 * <ViewTransition> asks the browser for the picture, because the App Router
 * swaps pages in one step. So Back works as before. A browser with no view
 * transitions (an older Safari or Firefox) shows only the new page rising in.
 *
 * The keys are by path because Next mounts a fresh template only when the
 * first part of the path under /dashboard changes. Settings to Settings →
 * Users kept the same one, so that page arrived with no transition at all.
 *
 * The key remounts everything below it, layouts included. So an area with a
 * side menu shares one key across its pages: its `layout.tsx` keeps the side
 * menu and title on screen, and the frame changes only the part under the
 * title (`SectionFrame`). Without that exception, a page still loading shows
 * the bare skeleton (`loading.tsx`) with no side menu, so the main menu comes
 * back out for a moment.
 *
 * Changing only the search params (filters, tabs, a page of a list) keeps the
 * same path, so lists don't flicker. `default="none"`: the picture is only for
 * leaving a page, never for an update inside one.
 */
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isUnder = (section: string) => pathname === section || pathname.startsWith(`${section}/`);
  const framedSection = FRAMED_SECTIONS.find(isUnder);
  const pageKey = framedSection ?? pathname;
  return (
    <ViewTransition key={pageKey} exit="page-out" default="none">
      <div className="animate-page-in">{children}</div>
    </ViewTransition>
  );
}
