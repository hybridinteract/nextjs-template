"use client";

import { useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { LayoutGroup, motion } from "motion/react";
import { ChevronLeft, ChevronsUpDown } from "lucide-react";
import Link from "next/link";
import { DURATION, EASE_SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useSlideMainMenuAway } from "./dashboard-shell";
import type { FrameGroup, FrameSection, MenuArea } from "./section-frame";

/**
 * The section that shows as picked: the one clicked while its page is on the
 * way, or else the address. So the mark moves on the click, and a slow page
 * never looks like a dead click. The side menu and the picker's sheet both use
 * it.
 */
export function usePickedHref(pathname: string) {
  const [clicked, setClicked] = useState<string | null>(null);
  // Forgotten each time the address changes (the page arrived, or Back), so
  // the address decides again. Checking only "is this still the page it was
  // clicked on" kept a stale click alive after Back. During render, not in an
  // effect, so the mark never paints one frame in the wrong place.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setClicked(null);
  }

  function onLinkClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    // A cmd-, ctrl- or shift-click opens another tab or window, and this page stays put.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    setClicked(href);
  }

  return { picked: clicked ?? pathname, onLinkClick };
}

// Folded or open is kept per browser, for every area. Storage can be blocked
// (a private window, a locked-down office PC), so it is only a memory: when it
// can't be read the menu opens, and when it can't be written the fold still
// holds until the next reload.
const FOLD_KEY = "section-menu-folded";
const foldListeners = new Set<() => void>();
let foldedThisVisit: boolean | null = null;

function readFolded(): boolean {
  if (foldedThisVisit !== null) return foldedThisVisit;
  try {
    return window.localStorage.getItem(FOLD_KEY) === "1";
  } catch {
    return false;
  }
}

function saveFolded(folded: boolean) {
  foldedThisVisit = folded;
  try {
    window.localStorage.setItem(FOLD_KEY, folded ? "1" : "0");
  } catch {
    // Blocked storage: kept for this visit only, see above.
  }
  foldListeners.forEach((listener) => listener());
}

function subscribeFolded(listener: () => void) {
  foldListeners.add(listener);
  return () => foldListeners.delete(listener);
}

// Like the main menu's FOLD_FADE (fold.ts), in two beats so no text slides:
// labels fade out, then the menu narrows; it widens, then labels fade back in.
// fold.ts reads the main rail's own attribute, so this menu says it here.
function foldFade(folded: boolean) {
  return cn(
    "transition-opacity ease-standard",
    folded ? "pointer-events-none opacity-0 duration-100" : "duration-160 delay-200",
  );
}

function foldAppear(folded: boolean) {
  return cn("transition-opacity duration-160 ease-standard", folded ? "opacity-100 delay-200" : "opacity-0");
}

interface SectionMenuProps {
  area: MenuArea;
  /** The area's groups, already trimmed to what this account may open. */
  groups: FrameGroup[];
  pathname: string;
  /** A count beside a page, by its href. Zero shows nothing. */
  counts?: Record<string, number>;
}

/**
 * The area's own menu, between the main menu and the page, from 1024px up.
 * It is a second glass panel beside the main one, 16px from it, with the same
 * header row, headings and round rows. It has no wash, and its pick is a pale
 * pill rather than the lit one, so it reads as the level under the main menu.
 *
 * It folds to icons from the round button on its edge, level with the header,
 * as the main menu does. Nothing in it moves when it folds: every icon sits
 * 32px from the panel's left edge, the middle of the folded panel.
 */
export function SectionMenu({ area, groups, pathname, counts }: SectionMenuProps) {
  const folded = useSyncExternalStore(subscribeFolded, readFolded, () => false);
  // Only a fold you asked for animates. On a reload the remembered fold just
  // applies, instead of the menu shrinking in front of you.
  const [toggled, setToggled] = useState(false);
  const { picked, onLinkClick } = usePickedHref(pathname);
  const label = folded ? `Open the ${area.name} menu` : `Fold the ${area.name} menu`;
  // Two menus side by side leave the page little room, so the main one tucks
  // behind this one, down to this panel's bottom edge. Folded, this panel is
  // narrower than the main menu, so the main menu stays tucked all the way down.
  const panelRef = useRef<HTMLDivElement>(null);
  useSlideMainMenuAway(panelRef, folded);

  function toggle() {
    setToggled(true);
    saveFolded(!folded);
  }

  return (
    // 232px open (a 216px panel). A row's label gets 140px, about 20
    // characters in bold, before it is cut. Keep labels shorter. 80px folded
    // (64px). The 16px on the left leaves
    // room for the main menu's fold button, which hangs over its edge.
    // Only as tall as its links: an account that may open a few pages would
    // otherwise get a tall, mostly empty panel. A long menu stops at the
    // screen's height and scrolls inside (the nav's min-h-0).
    <aside
      data-slot="section-menu"
      data-folded={folded}
      className={cn(
        "sticky top-0 hidden max-h-dvh shrink-0 flex-col self-start py-3 pl-4 lg:flex",
        folded ? "w-20" : "w-58",
        toggled && "transition-[width] duration-320 ease-standard",
        toggled && folded && "delay-100",
      )}
    >
      <div ref={panelRef} className="glass flex min-h-0 flex-col overflow-hidden rounded-3xl border">
        <MenuHeader area={area} pathname={pathname} folded={folded} />
        <TooltipProvider>
          <nav aria-label={area.name} className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-3 pb-3">
            <MenuGroups
              groups={groups}
              picked={picked}
              pathname={pathname}
              onLinkClick={onLinkClick}
              layoutId={`${area.slot}-menu`}
              folded={folded}
              counts={counts}
            />
          </nav>
        </TooltipProvider>
      </div>
      <Button
        variant="outline"
        size="icon-xs"
        onClick={toggle}
        aria-label={label}
        aria-expanded={!folded}
        title={label}
        className="absolute top-8.75 right-0 translate-x-1/2 rounded-full text-muted-foreground"
      >
        <ChevronLeft className={cn("transition-transform duration-320 ease-standard", folded && "rotate-180")} />
      </Button>
    </aside>
  );
}

interface SectionPickerProps {
  area: MenuArea;
  groups: FrameGroup[];
  pathname: string;
  current: FrameSection;
  counts?: Record<string, number>;
}

/**
 * Below 1024px there is no room for the side menu, so this button under the
 * title names the page you are on, and opens the same groups in a sheet from
 * the bottom, where the thumb already is.
 */
export function SectionPicker({ area, groups, pathname, current, counts }: SectionPickerProps) {
  const [open, setOpen] = useState(false);
  const { picked, onLinkClick } = usePickedHref(pathname);
  const Icon = current.icon;

  return (
    <div className="mb-5 lg:hidden">
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="w-full justify-between sm:w-auto sm:min-w-64"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" />}
          <span className="sr-only">Pick a page in {area.name}. Now on </span>
          <span className="truncate">{current.label}</span>
        </span>
        <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="glass-menu max-h-[86dvh] gap-0 rounded-t-3xl bg-popover p-0 pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <SheetTitle className="sr-only">Pages in {area.name}</SheetTitle>
          <MenuHeader area={area} pathname={pathname} onNavigate={() => setOpen(false)} />
          <nav aria-label={area.name} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-4">
            <MenuGroups
              groups={groups}
              picked={picked}
              pathname={pathname}
              onLinkClick={onLinkClick}
              layoutId={`${area.slot}-picker`}
              onNavigate={() => setOpen(false)}
              counts={counts}
            />
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}

interface MenuHeaderProps {
  area: MenuArea;
  pathname: string;
  folded?: boolean;
  onNavigate?: () => void;
}

// The area's icon, name and one line, laid out like the main menu's brand row
// and level with it. The icon is the seal's size, and its centre sits 32px in
// like every row's icon, so it stays put when the menu folds. Where the area
// has a home page (a card per group), it is the way back to it.
function MenuHeader({ area, pathname, folded = false, onNavigate }: MenuHeaderProps) {
  const Icon = area.icon;
  const body = (
    <>
      <span className="flex size-9.5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary inset-ring inset-ring-primary/15">
        <Icon className="size-4.5" />
      </span>
      <span className={cn("grid min-w-0 leading-tight whitespace-nowrap", foldFade(folded))}>
        <span className="truncate font-display text-base font-semibold tracking-tight text-foreground">{area.name}</span>
        <span className="truncate text-label text-muted-foreground">{area.subtitle}</span>
      </span>
    </>
  );
  const row = "flex h-10 min-w-0 items-center gap-2";

  return (
    <div className="shrink-0 pt-4 pr-2 pl-3.25">
      {area.home ? (
        <Link
          href={area.home.href}
          onClick={onNavigate}
          aria-current={pathname === area.home.href ? "page" : undefined}
          className={cn(row, "rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40")}
        >
          {body}
        </Link>
      ) : (
        <div className={row}>{body}</div>
      )}
    </div>
  );
}

interface MenuGroupsProps {
  groups: FrameGroup[];
  picked: string;
  pathname: string;
  onLinkClick: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
  /** Scopes the sliding bar, so it never flies between the side menu and the sheet. */
  layoutId: string;
  folded?: boolean;
  onNavigate?: () => void;
  counts?: Record<string, number>;
}

function MenuGroups({ groups, picked, pathname, onLinkClick, layoutId, folded = false, onNavigate, counts }: MenuGroupsProps) {
  return (
    <LayoutGroup id={layoutId}>
      {groups.map((group) => (
        <div key={group.name} className="flex flex-col gap-0.5">
          <MenuHeading label={group.name} folded={folded} />
          {group.sections.map((section) => (
            <MenuLink
              key={section.href}
              section={section}
              picked={picked === section.href}
              current={pathname === section.href}
              folded={folded}
              count={counts?.[section.href] ?? 0}
              onClick={(event) => {
                onLinkClick(event, section.href);
                onNavigate?.();
              }}
            />
          ))}
        </div>
      ))}
    </LayoutGroup>
  );
}

// Folded, the heading fades into a short rule in the same space, so the pages
// below it stay exactly where they were. Sentence case, like the main menu's.
function MenuHeading({ label, folded }: { label: string; folded: boolean }) {
  return (
    <div className="relative h-9 shrink-0">
      <p className={cn("absolute inset-x-0 bottom-1 overflow-hidden px-3 text-label font-semibold whitespace-nowrap text-muted-foreground", foldFade(folded))}>
        {label}
      </p>
      <span aria-hidden className={cn("absolute inset-x-2 top-1/2 h-px bg-sidebar-border", foldAppear(folded))} />
    </div>
  );
}

interface MenuLinkProps {
  section: FrameSection;
  /** Shows as picked: the page you are on, or the one you just clicked. */
  picked: boolean;
  /** The page you are on, for screen readers. */
  current: boolean;
  folded: boolean;
  /** Work waiting there, like the main menu's count. Zero shows nothing. */
  count: number;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}

// Folded, pointing at an icon (or tabbing to it) shows the page's name beside it.
function MenuLink({ section, picked, current, folded, count, onClick }: MenuLinkProps) {
  const Icon = section.icon;
  // `prefetch`: fetched in full ahead of the click. These pages hold no data of
  // their own (their lists load in the browser), so it costs little. Only in a
  // production build: `next dev` never fetches ahead.
  const link = (
    <Link
      href={section.href}
      prefetch
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      className={cn(
        "relative flex h-9 shrink-0 items-center gap-3 rounded-full px-2.75 text-sm font-medium transition-colors duration-100",
        picked
          ? "font-semibold text-primary"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
    >
      {/* A pale primary pill slides to the page you picked, as the main menu's lit one does. */}
      {picked && (
        <motion.span
          data-slot="section-mark"
          layoutId="section-mark"
          aria-hidden
          className="absolute inset-0 rounded-full bg-primary/10 inset-ring inset-ring-primary/15"
          transition={{ duration: DURATION.slow, ease: EASE_SPRING }}
        />
      )}
      {Icon && <Icon className="relative size-4.5 shrink-0" />}
      <span className={cn("relative min-w-0 flex-1 truncate", foldFade(folded))}>{section.label}</span>
      {count > 0 && (
        <span
          className={cn(
            "relative flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-waiting px-1.5 text-micro font-semibold text-waiting-foreground tabular-nums",
            foldFade(folded),
          )}
        >
          {count}
        </span>
      )}
    </Link>
  );

  if (!folded) return link;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={12} className="rounded-full px-3 py-1.5 text-small font-semibold">
        {section.label}
      </TooltipContent>
    </Tooltip>
  );
}
