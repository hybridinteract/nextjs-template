"use client";

import Link from "next/link";
import { LayoutGroup, motion } from "motion/react";
import { Check, Menu } from "lucide-react";
import { DURATION, EASE_STANDARD } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { PermissionedNavItem } from "@/types";
import { isActive } from "./sidebar-nav";

interface TabBarProps {
  /** The menu, already filtered by permission. */
  items: PermissionedNavItem[];
  /** Which menu items get a tab, in order. Each needs a `short` label. */
  tabHrefs: string[];
  pathname: string;
  /** Opens the full menu. It is the last tab, so the phone has one place to find everything. */
  onOpenMenu: () => void;
}

/**
 * The phone's floating tab bar: four screens a thumb reaches without opening
 * anything, then Menu for the rest. Frosted glass over the page, with the
 * sidebar's lit pill sliding to the tab you are on. On a page that has
 * no tab of its own, the pill sits on Menu, because that is where you found it.
 * Its view transition name keeps it above the old page's picture as pages
 * change (globals.css).
 */
export function TabBar({ items, tabHrefs, pathname, onOpenMenu }: TabBarProps) {
  const tabs = tabHrefs.flatMap((href) => items.filter((item) => item.href === href));
  const onATab = tabs.some((item) => isActive(item.href, pathname));

  return (
    <nav
      aria-label="Tabs"
      className="glass fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+6px)] isolate z-30 rounded-3xl border p-1.5 [view-transition-name:phone-tab-bar] md:hidden"
    >
      {/* The sidebar's colour, soaked into the dock's glass. See `wash`. */}
      <div aria-hidden="true" className="wash wash-dock">
        <span />
        <span />
      </div>
      <LayoutGroup id="tab-bar">
        <ul className="flex">
          {tabs.map((item) => (
            <li key={item.href} className="flex-1">
              <Tab item={item} active={isActive(item.href, pathname)} />
            </li>
          ))}
          <li className="flex-1">
            <MenuTab active={!onATab} onClick={onOpenMenu} />
          </li>
        </ul>
      </LayoutGroup>
    </nav>
  );
}

const TAB = "relative flex h-12.5 w-full flex-col items-center justify-center gap-0.5 rounded-2xl text-micro font-semibold transition-colors duration-100";

function TabPill() {
  return (
    <motion.span
      layoutId="tab-pill"
      aria-hidden
      className="absolute inset-0 rounded-2xl bg-primary bg-primary-lit shadow-button"
      transition={{ duration: DURATION.base, ease: EASE_STANDARD }}
    />
  );
}

function Tab({ item, active }: { item: PermissionedNavItem; active: boolean }) {
  // The tab bar has room for one short word. A missing one is a config mistake,
  // and a truncated "Purchase or…" would hide it.
  if (!item.short) throw new Error(`Tab bar: menu item "${item.name}" needs a short label`);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(TAB, active ? "text-primary-foreground" : "text-muted-foreground")}
    >
      {active && <TabPill />}
      {Icon && <Icon className="relative size-5" />}
      <span className="relative">{item.short}</span>
      {item.badgeTone && <TabCount value={item.badge} tone={item.badgeTone} onPrimary={active} />}
    </Link>
  );
}

function MenuTab({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className={cn(TAB, "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40", active ? "text-primary-foreground" : "text-muted-foreground")}
    >
      {active && <TabPill />}
      <Menu className="relative size-5" />
      <span className="relative">Menu</span>
    </button>
  );
}

// Only counts that wait on someone reach the tab bar. "13 in" has no room here.
// On the primary pill a green "done" tick would be hard to read, so it turns white.
function TabCount({ value, tone, onPrimary }: { value: PermissionedNavItem["badge"]; tone: "waiting" | "done"; onPrimary: boolean }) {
  const doneFill = onPrimary ? "bg-primary-foreground/20 text-primary-foreground" : "bg-success/15 text-success";
  return (
    <span
      className={cn(
        "absolute top-1 left-[calc(50%+4px)] flex h-4 min-w-4 animate-pop items-center justify-center rounded-full px-1 text-micro font-semibold tabular-nums",
        tone === "waiting" ? "bg-waiting text-waiting-foreground" : doneFill,
      )}
    >
      {tone === "done" ? <Check className="size-3" aria-label="Done" /> : value}
    </span>
  );
}
