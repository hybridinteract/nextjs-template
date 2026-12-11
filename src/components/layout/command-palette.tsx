"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { defaultFilter } from "cmdk";
import type { LucideIcon } from "lucide-react";
import type { PermissionedNavItem } from "@/types";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { groupNavItems } from "./sidebar-nav";
import { ThemeCommand } from "./theme-command";

/** One line in ⌘K for a page inside an area: "Settings › Users". See section-frame.tsx. */
export interface AreaJumpItem {
  href: string;
  label: string;
  /** What else typing should match: the area, the group and the page's title. */
  keywords: string;
  icon?: LucideIcon;
}

/**
 * ⌘K on a Mac, Ctrl K everywhere else. The server renders the Mac form, and the
 * browser corrects it on the first paint.
 */
export function useShortcutLabel(): string {
  return useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K"),
    () => "⌘K",
  );
}

/**
 * Opens and closes the palette on ⌘K or Ctrl+K, from anywhere in the app.
 *
 * In the capture phase, so it fires even when a text field stops the key.
 * ⌘K from inside a search box is exactly when someone reaches for it. Chrome's
 * own ⌘K focuses the address bar, and inside the app ours wins.
 */
export function usePaletteShortcut(toggle: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k") return;
      if (!event.metaKey && !event.ctrlKey) return;
      event.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [toggle]);
}

// cmdk counts letters scattered across words as a match: in Herbally IP "tds"
// found the t in "Central", the d in "Dashboard" and the s in "desk", and that
// page sat above Settings › TDS sections. Matches that loose score about 0.03
// and are hidden. Short forms like "stk" score 0.15 and stay.
const LOOSEST_MATCH = 0.05;

export function jumpFilter(value: string, search: string, keywords?: string[]): number {
  const score = defaultFilter(value, search, keywords);
  return score < LOOSEST_MATCH ? 0 : score;
}

/**
 * Jump to any page the sidebar has, and run a few app-wide actions.
 *
 * It lists the sidebar's own items, already filtered by permission, so a page
 * someone cannot open never shows up here either. The pages inside an area
 * with its own side menu follow, each named with its area ("Settings › Users"),
 * since the main menu reaches only the area itself. A search over records (a
 * customer by name, an order by number) belongs here too once a project has
 * one: add a group that reads a reference feed, never a module's list hook.
 */
export function CommandPalette({
  open,
  onOpenChange,
  navItems,
  areaPages,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navItems: PermissionedNavItem[];
  /** Pages inside the areas with a side menu, already filtered by permission. */
  areaPages: AreaJumpItem[];
}) {
  const router = useRouter();

  // Close first, then act. Navigating while the dialog is still mounted races
  // Radix's own unmount, and can leave its overlay on the new page.
  const run = (action: () => void) => {
    onOpenChange(false);
    action();
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      filter={jumpFilter}
      title="Search"
      description="Jump to a page or run an action"
    >
      <CommandInput placeholder="Search pages and actions…" />
      <CommandList>
        <CommandEmpty>Nothing matches that.</CommandEmpty>
        {groupNavItems(navItems).map(({ group, items }) => (
          <CommandGroup key={group ?? "_ungrouped"} heading={group ?? "Go to"}>
            {items.map((item) => (
              // cmdk matches on `value`, not on what is drawn. The group is in
              // it, so "settings" finds every page under Settings.
              <CommandItem
                key={item.href}
                value={`${item.name} ${item.group ?? ""}`}
                onSelect={() => run(() => router.push(item.href))}
              >
                {item.icon && <item.icon className="size-4 text-muted-foreground" />}
                {item.name}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        {areaPages.length > 0 && (
          <CommandGroup heading="Pages">
            {areaPages.map((page) => (
              <CommandItem
                key={page.href}
                value={`${page.keywords} ${page.href}`}
                onSelect={() => run(() => router.push(page.href))}
              >
                {page.icon && <page.icon className="size-4 text-muted-foreground" />}
                {page.label}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        <CommandGroup heading="Actions">
          <ThemeCommand run={run} />
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
