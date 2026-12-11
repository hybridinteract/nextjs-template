"use client";

import { useState, ViewTransition, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useAuthStore, type AuthUser } from "@/lib/auth";
import { accountCan, type Permission } from "@/lib/permissions";
import { PageLayout } from "./page-layout";
import type { AreaJumpItem } from "./command-palette";
import { SectionMenu, SectionPicker } from "./section-menu";

/** One part of an area, each its own page, so Back and bookmarks work. */
export interface FrameSection {
  href: string;
  label: string;
  /** The page's title and the line under it, shown above the section row. */
  title: string;
  description: string;
  /** Any one of these opens it. Leave it out and everyone signed in may. One line, so `ncube remove permissions` can strip it. */
  permissions?: Permission[];
  /** Each of these is needed as well, as a stock page needs `stock.view` beside its own. One line too. */
  alsoNeeds?: Permission[];
  /** Beside its name in the side menu, and alone when the menu is folded. */
  icon: LucideIcon;
}

/** A heading in the side menu, and a card on the area's home page. */
export interface FrameGroup {
  name: string;
  /** One plain line about the group, on its card. */
  about: string;
  sections: FrameSection[];
}

/**
 * An area with pages of its own, like Settings or Accounting. A side menu of
 * groups sits between the main menu and the page. Below 1024px it is a "pick a
 * page" button that opens the same groups in a sheet. Areas are listed in
 * `app/(dashboard)/areas.ts`.
 */
export interface MenuArea {
  slot: string;
  name: string;
  /** Under the name, at the top of the side menu. */
  subtitle: string;
  icon: LucideIcon;
  /** The folder every page of the area sits under. The page transition keeps the frame on screen inside it. */
  root: string;
  groups: FrameGroup[];
  /** The area's own address, when it is a page of its own: a card per group (`AreaHome`). */
  home?: { href: string; title: string; description: string };
}

export function canOpenSection(user: AuthUser, section: FrameSection): boolean {
  const anyOf = section.permissions ?? [];
  const hasOne = anyOf.length === 0 || anyOf.some((permission) => accountCan(user, permission));
  const hasTheRest = (section.alsoNeeds ?? []).every((permission) => accountCan(user, permission));
  return hasOne && hasTheRest;
}

/** Each group with only the pages this account may open. A group left empty is dropped. */
export function visibleGroups(groups: FrameGroup[], user: AuthUser): FrameGroup[] {
  const trimmed = groups.map((group) => ({
    ...group,
    sections: group.sections.filter((section) => canOpenSection(user, section)),
  }));
  return trimmed.filter((group) => group.sections.length > 0);
}

/** Every page of the area that this account may open, for ⌘K: "Settings › Users". */
export function areaJumpItems(area: MenuArea, user: AuthUser): AreaJumpItem[] {
  return visibleGroups(area.groups, user).flatMap((group) =>
    group.sections.map((section) => ({
      href: section.href,
      label: `${area.name} › ${section.label}`,
      keywords: `${area.name} ${group.name} ${section.label} ${section.title}`,
      icon: section.icon,
    })),
  );
}

interface SectionFrameProps {
  area: MenuArea;
  children: ReactNode;
  /** Beside every page's title: a guide button, say. */
  headerActions?: ReactNode;
  /** A count beside a page in the side menu, by its href: reviews waiting, say. */
  counts?: Record<string, number>;
}

/**
 * The frame every page of an area sits in, from the area's `layout.tsx`: the
 * side menu, the title, and the page under it. The frame stays on screen as
 * you move between sections, so only the page changes. The page transition
 * leaves the frame alone (`dashboard/template.tsx`).
 *
 * The side menu sits beside the page and stays put while you scroll it. Below
 * 1024px there is no room, so the picker button under the title takes its
 * place.
 */
export function SectionFrame({ area, children, headerActions, counts }: SectionFrameProps) {
  const pathname = usePathname();
  const onHome = area.home?.href === pathname;
  const section = area.groups.flatMap((group) => group.sections).find((s) => s.href === pathname);
  const page = onHome ? area.home : section;
  const user = useAuthStore((s) => s.user);
  const groups = user ? visibleGroups(area.groups, user) : [];
  // A page under the area needs its section here, or it has no title.
  if (!page) throw new Error(`${area.name}: no section for ${pathname}. Add it to one of the area's groups.`);
  // An account that may open none of the area's pages gets no menu of them,
  // and the main menu stays as it is. The page says what it can't show.
  const hasMenu = groups.length > 0;

  return (
    <div className="flex min-h-full">
      {hasMenu && <SectionMenu area={area} groups={groups} pathname={pathname} counts={counts} />}
      <div className="min-w-0 flex-1">
        <PageLayout title={page.title} description={page.description} headerActions={headerActions}>
          {/* Home lists every page as cards already. */}
          {section && hasMenu && (
            <SectionPicker area={area} groups={groups} pathname={pathname} current={section} counts={counts} />
          )}
          <SectionBody pathname={pathname}>{children}</SectionBody>
        </PageLayout>
      </div>
    </div>
  );
}

/**
 * What is under the title. A section is its own page, so it changes the way a
 * page does: a picture of the last section fades out while this one rises in
 * (`page-out` and `page-in`, see `dashboard/template.tsx`). Not on the first
 * paint, which already rose with the page. It keeps rising once you have
 * moved, back to the first section too.
 */
function SectionBody({ pathname, children }: { pathname: string; children: ReactNode }) {
  const [firstPath] = useState(pathname);
  const [moved, setMoved] = useState(false);
  if (!moved && pathname !== firstPath) setMoved(true);
  return (
    <ViewTransition key={pathname} exit="page-out" default="none">
      <div data-slot="section-body" className={moved ? "animate-page-in" : undefined}>
        {children}
      </div>
    </ViewTransition>
  );
}
