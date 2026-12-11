"use client";

import { useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useLogout, useAuthStore } from "@/lib/auth";
import { getInitials } from "@/lib/utils";
import type { PermissionedNavItem } from "@/types";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CommandPalette, usePaletteShortcut, useShortcutLabel } from "./command-palette";

interface DashboardShellProps {
  navItems: PermissionedNavItem[];
  children: React.ReactNode;
  moduleTitle?: string;
}

/**
 * Defined at module scope, not inside `DashboardShell`.
 *
 * A component created during render is a brand-new type on every render, so React
 * unmounts and remounts the whole nav each time — losing scroll position and focus,
 * and throwing away any state inside it. `react-hooks/static-components` catches it.
 */
function NavLinks({
  navItems,
  pathname,
  collapsed,
  onNavigate,
}: {
  navItems: PermissionedNavItem[];
  pathname: string;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  // Preserve declaration order, but pull each group's items together under one
  // heading. Ungrouped items keep their place at the top.
  const sections = navItems.reduce<{ group?: string; items: PermissionedNavItem[] }[]>(
    (acc, item) => {
      const existing = acc.find((s) => s.group === item.group);
      if (existing) existing.items.push(item);
      else acc.push({ group: item.group, items: [item] });
      return acc;
    },
    [],
  );

  return (
    <nav className="flex-1 overflow-y-auto px-2 py-2">
      {sections.map((section, i) => (
        <div key={section.group ?? `_ungrouped-${i}`} className={cn(i > 0 && "mt-4")}>
          {section.group && !collapsed && (
            <p className="px-3 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
              {section.group}
            </p>
          )}
          {/* Collapsed rail has no room for headings — a rule keeps the grouping
              legible without them. */}
          {section.group && collapsed && i > 0 && (
            <div className="mx-2 mb-2 h-px bg-sidebar-border" />
          )}
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.name : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground/70",
                    collapsed && "justify-center px-2",
                  )}
                >
                  {Icon && <Icon className="size-4 shrink-0" />}
                  {!collapsed && <span className="truncate">{item.name}</span>}
                  {!collapsed && item.badge !== undefined && (
                    <span className="ml-auto rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

/**
 * The visible way into the palette, for everyone who does not know the
 * shortcut. A palette only ⌘K can open is one most people never find.
 */
function PaletteTrigger({ collapsed, onOpen }: { collapsed: boolean; onOpen: () => void }) {
  const shortcut = useShortcutLabel();
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Search or jump to a page"
      title={`Search or jump to a page (${shortcut})`}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg border border-sidebar-border px-2.5 py-1.5 text-sm text-sidebar-foreground/60",
        "transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      <Search className="size-4 shrink-0" />
      {!collapsed && (
        <>
          <span className="flex-1 truncate text-left">Search…</span>
          <kbd className="rounded border border-sidebar-border px-1.5 font-sans text-[11px]">{shortcut}</kbd>
        </>
      )}
    </button>
  );
}

export function DashboardShell({
  navItems,
  children,
  moduleTitle = process.env.NEXT_PUBLIC_APP_NAME ?? "My App",
}: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const { mutate: logout } = useLogout();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const togglePalette = useCallback(() => setPaletteOpen((open) => !open), []);
  usePaletteShortcut(togglePalette);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* ── Desktop Sidebar ───────────────────────────────────────────────── */}
      <aside
        className={cn(
          "hidden lg:flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-200",
          collapsed ? "w-[60px]" : "w-[240px]",
        )}
      >
        {/* Header */}
        <div
          className={cn(
            "flex h-14 items-center border-b border-sidebar-border px-3",
            collapsed ? "justify-center" : "justify-between",
          )}
        >
          {!collapsed && (
            <span className="text-sm font-semibold text-sidebar-foreground truncate">
              {moduleTitle}
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? (
              <ChevronRight className="size-4" />
            ) : (
              <ChevronLeft className="size-4" />
            )}
          </Button>
        </div>

        <div className="px-2 pt-3">
          <PaletteTrigger collapsed={collapsed} onOpen={() => setPaletteOpen(true)} />
        </div>

        <NavLinks navItems={navItems} pathname={pathname} collapsed={collapsed} />

        {/* User footer */}
        {user && (
          <div className="border-t border-sidebar-border p-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm",
                    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors",
                    collapsed && "justify-center",
                  )}
                >
                  <Avatar className="size-7">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {getInitials(user.fullName || user.email)}
                    </AvatarFallback>
                  </Avatar>
                  {!collapsed && (
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-xs font-medium text-sidebar-foreground truncate">
                        {user.fullName || user.email}
                      </span>
                      <span className="text-[11px] text-sidebar-foreground/50 truncate">
                        {user.email}
                      </span>
                    </div>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="top" className="w-48">
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => logout(undefined)}
                >
                  <LogOut className="size-4 mr-2" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </aside>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="flex lg:hidden h-14 items-center border-b px-4 gap-3">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
              >
                {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[240px] bg-sidebar p-0">
              <div className="flex h-14 items-center border-b border-sidebar-border px-4">
                <span className="text-sm font-semibold text-sidebar-foreground">
                  {moduleTitle}
                </span>
              </div>
              <NavLinks
                navItems={navItems}
                pathname={pathname}
                collapsed={false}
                onNavigate={() => setMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>
          <span className="text-sm font-semibold">{moduleTitle}</span>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto size-8"
            aria-label="Search or jump to a page"
            onClick={() => setPaletteOpen(true)}
          >
            <Search className="size-4" />
          </Button>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} navItems={navItems} />
    </div>
  );
}
