"use client";

import type { ReactNode } from "react";
import { Menu, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PermissionedNavItem } from "@/types";
import { Button } from "@/components/ui/button";
import { BrandMark } from "./brand-mark";
import { useShortcutLabel } from "./command-palette";
import { FOLD_FADE } from "./fold";
import { SidebarNav } from "./sidebar-nav";
import { UserMenu } from "./user-menu";

interface SidebarContentProps {
  navItems: PermissionedNavItem[];
  pathname: string;
  /**
   * "rail" is the sidebar beside the page. "sheet" is the tablet's menu that
   * slides in from the left, "phone" the phone's that rises from the tab bar.
   */
  variant: "rail" | "sheet" | "phone";
  /** The rail shows icons only: folded by hand on a laptop, or always on a tablet. */
  folded?: boolean;
  /** A picker under the logo, like a branch or workspace picker. Most apps have none. */
  picker?: ReactNode;
  onSearch: () => void;
  /** Rail on a tablet: open the full menu over the page. */
  onOpenSheet?: () => void;
  onNavigate?: () => void;
}

/**
 * Everything inside the sidebar, top to bottom: the logo, a picker if the app
 * has one, search, the menu, and who is signed in. The rail and both slide-in menus
 * render this, so they can never drift apart.
 *
 * Nothing here moves when the rail folds (see fold.ts). The rail is 70px wide
 * folded, and every icon's centre sits 35px from its left edge.
 */
export function SidebarContent({
  navItems,
  pathname,
  variant,
  folded = false,
  picker,
  onSearch,
  onOpenSheet,
  onNavigate,
}: SidebarContentProps) {
  const rail = variant === "rail";

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 py-4">
      <div className="flex h-10 shrink-0 items-center pr-3 pl-4">
        <BrandMark nameClassName={FOLD_FADE} className="min-w-0 flex-1" />
      </div>

      {/* A tablet's rail never opens in place. This opens the full menu over the page. */}
      {rail && (
        <div className="flex shrink-0 px-3 lg:hidden">
          <Button variant="ghost" size="icon" className="mx-auto text-muted-foreground" onClick={onOpenSheet} aria-label="Show the full menu">
            <Menu />
          </Button>
        </div>
      )}

      <div className="flex shrink-0 flex-col gap-2 px-3">
        {picker}
        <SearchButton onClick={onSearch} />
      </div>

      <SidebarNav items={navItems} pathname={pathname} layoutId={variant} folded={folded} onNavigate={onNavigate} />

      <div className="shrink-0 px-3">
        <UserMenu />
      </div>
    </div>
  );
}

function SearchButton({ onClick }: { onClick: () => void }) {
  const shortcut = useShortcutLabel();
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={onClick}
      aria-label="Search or jump to a page"
      className="h-9 w-full justify-start gap-3 rounded-full pr-2 pl-3.75 font-normal text-muted-foreground has-[>svg]:pr-2 has-[>svg]:pl-3.75"
    >
      <Search />
      <span className={cn("min-w-0 flex-1 overflow-hidden text-left whitespace-nowrap", FOLD_FADE)}>Search…</span>
      <kbd className={cn("rounded-md bg-card px-1.5 font-sans text-micro text-muted-foreground shadow-quiet", FOLD_FADE)}>{shortcut}</kbd>
    </Button>
  );
}
