"use client";

import { useState } from "react";
import Link, { useLinkStatus } from "next/link";
import { LayoutGroup, motion } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import { DURATION, EASE_SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { NavBadgeTone, PermissionedNavItem } from "@/types";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FOLD_APPEAR, FOLD_FADE } from "./fold";

interface NavSection {
  group?: string;
  items: PermissionedNavItem[];
}

/**
 * Keeps declaration order, but pulls each group's items together under one
 * heading. Ungrouped items keep their place. The sidebar and ⌘K both use this,
 * so the two always list the menu the same way.
 */
export function groupNavItems(items: PermissionedNavItem[]): NavSection[] {
  const sections: NavSection[] = [];
  for (const item of items) {
    const existing = sections.find((s) => s.group === item.group);
    if (existing) existing.items.push(item);
    else sections.push({ group: item.group, items: [item] });
  }
  return sections;
}

// The dashboard home is only active on itself. Every other item is active on
// its own page and anything under it, but not on a sibling that shares a
// prefix: /dashboard/orders must not light up on /dashboard/orders-archive.
export function isActive(href: string, pathname: string): boolean {
  if (pathname === href) return true;
  if (href === "/dashboard") return false;
  return pathname.startsWith(`${href}/`);
}

interface SidebarNavProps {
  items: PermissionedNavItem[];
  pathname: string;
  /**
   * Scopes the sliding active pill. The rail and the phone menu can both be
   * mounted, and without separate ids the pill would fly between them.
   */
  layoutId: string;
  /** The rail shows icons only, so each item names itself on hover. */
  folded?: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({ items, pathname, layoutId, folded = false, onNavigate }: SidebarNavProps) {
  const sections = groupNavItems(items);

  return (
    <LayoutGroup id={layoutId}>
      <TooltipProvider>
        {/* With a mouse, the 8px scrollbar (globals.css) always has its lane at
            the right edge, cut from the right padding. Without that, a long menu
            would squeeze every row, and the folded pill would slide off
            its icon. */}
        <nav
          aria-label="Main"
          className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-3 pb-2 pointer-fine:pr-1 pointer-fine:[scrollbar-gutter:stable]"
        >
          {sections.map((section, i) => (
            <div key={section.group ?? `_ungrouped-${i}`} className="flex flex-col gap-0.5">
              {section.group && <GroupHeading label={section.group} />}
              {section.items.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  active={isActive(item.href, pathname)}
                  folded={folded}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ))}
        </nav>
      </TooltipProvider>
    </LayoutGroup>
  );
}

// Folded, the heading fades into a short rule in the same space, so the items
// below it stay exactly where they were.
function GroupHeading({ label }: { label: string }) {
  return (
    <div className="relative h-9 shrink-0">
      <p className={cn("absolute inset-x-0 bottom-1 overflow-hidden px-3.5 text-label font-semibold whitespace-nowrap text-muted-foreground", FOLD_FADE)}>
        {label}
      </p>
      <span
        aria-hidden
        className={cn("absolute inset-x-2 top-1/2 h-px bg-sidebar-border", FOLD_APPEAR)}
      />
    </div>
  );
}

interface NavLinkProps {
  item: PermissionedNavItem;
  active: boolean;
  folded: boolean;
  onNavigate?: () => void;
}

// Folded, pointing at an icon (or tabbing to it) shows its name, and its count,
// in a pill beside the rail. Open, the name is already there, so it never shows.
function NavLink({ item, active, folded, onNavigate }: NavLinkProps) {
  const [pointedAt, setPointedAt] = useState(false);

  // While the pill is shut, nothing tells it the pointer left: Radix closes a
  // tooltip from the open pill, not from the item. So `pointedAt` stays on for
  // every item passed over while the rail is open. Forget it whenever the rail
  // folds or opens, or folding shows all those names at once.
  const [wasFolded, setWasFolded] = useState(folded);
  if (folded !== wasFolded) {
    setWasFolded(folded);
    setPointedAt(false);
  }

  return (
    <Tooltip open={folded && pointedAt} onOpenChange={setPointedAt}>
      <TooltipTrigger asChild>
        <NavLinkAnchor item={item} active={active} onNavigate={onNavigate} />
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={16} className="rounded-full px-3 py-1.5 text-small font-semibold">
        {item.name}
        {item.badge !== undefined && <span className="ml-1.5 font-normal opacity-70">{item.badge}</span>}
      </TooltipContent>
    </Tooltip>
  );
}

type NavLinkAnchorProps = Omit<NavLinkProps, "folded"> & React.ComponentProps<"a">;

// The link itself. It passes on the props and ref the tooltip's trigger adds.
function NavLinkAnchor({ item, active, onNavigate, className, ...triggerProps }: NavLinkAnchorProps) {
  return (
    <Link
      {...triggerProps}
      href={item.href}
      onClick={(event) => {
        triggerProps.onClick?.(event);
        onNavigate?.();
      }}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-9 shrink-0 items-center gap-3 rounded-full pr-3 pl-3.5 text-sm font-medium transition-colors duration-100",
        active
          ? "font-semibold text-sidebar-primary-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        className,
      )}
    >
      {/* One pill in the primary colour, lit like the primary button, that
          slides to the item you picked and lands with a small overshoot. */}
      {active && (
        <motion.span
          layoutId="active-pill"
          aria-hidden
          className="absolute inset-0 rounded-full bg-sidebar-primary bg-primary-lit shadow-button"
          transition={{ duration: DURATION.slow, ease: EASE_SPRING }}
        />
      )}
      <NavLinkBody item={item} active={active} />
    </Link>
  );
}

// `useLinkStatus` only works inside a <Link>, which is why the body is its own
// component. While the next page loads, its icon turns into a spinner, so a
// slow click never looks like a dead one.
function NavLinkBody({ item, active }: { item: PermissionedNavItem; active: boolean }) {
  const { pending } = useLinkStatus();
  const Icon = item.icon;

  return (
    <>
      {pending ? (
        <Loader2 className="relative size-4.5 shrink-0 animate-spin text-muted-foreground" />
      ) : (
        Icon && <Icon className="relative size-4.5 shrink-0" />
      )}
      <span className={cn("relative min-w-0 flex-1 overflow-hidden whitespace-nowrap", FOLD_FADE)}>{item.name}</span>
      {item.badge !== undefined && <NavCount value={item.badge} tone={item.badgeTone} onPrimary={active} />}
    </>
  );
}

// On the primary pill, grey and green counts would vanish, so they turn white.
function NavCount({ value, tone, onPrimary }: { value: string | number; tone?: NavBadgeTone; onPrimary: boolean }) {
  if (!tone) {
    return (
      <span className={cn("relative shrink-0 text-label whitespace-nowrap tabular-nums", onPrimary ? "text-sidebar-primary-foreground/85" : "text-muted-foreground", FOLD_FADE)}>
        {value}
      </span>
    );
  }

  const doneFill = onPrimary ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground" : "bg-success/15 text-success";
  const fill = tone === "waiting" ? "bg-waiting text-waiting-foreground" : doneFill;
  const content = tone === "done" ? <Check className="size-3" aria-label="Done" /> : value;
  // Keyed on the value, so a count that changes mounts again and pops once.
  // Open, it sits at the end of the row. Folded, a small copy on the icon's
  // corner fades in as the row one fades out.
  return (
    <>
      <span
        key={String(value)}
        className={cn("relative flex h-5 min-w-5 shrink-0 animate-pop items-center justify-center rounded-full px-1.5 text-micro font-semibold tabular-nums", fill, FOLD_FADE)}
      >
        {content}
      </span>
      <span
        aria-hidden
        className={cn(
          "absolute top-0.5 left-6.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-micro font-semibold tabular-nums",
          fill,
          FOLD_APPEAR,
        )}
      >
        {content}
      </span>
    </>
  );
}
