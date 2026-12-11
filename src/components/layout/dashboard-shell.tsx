"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { usePathname } from "next/navigation";
import { ChevronLeft, Search } from "lucide-react";
import { APP_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";
import type { PermissionedNavItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { BrandSeal } from "./brand-mark";
import { CommandPalette, usePaletteShortcut, type AreaJumpItem } from "./command-palette";
import { PageGlow } from "./page-glow";
import { SidebarContent } from "./sidebar-content";
import { isActive } from "./sidebar-nav";
import { TabBar } from "./tab-bar";

interface DashboardShellProps {
  navItems: PermissionedNavItem[];
  /** The pages inside the areas with a side menu that this account may open, for ⌘K. */
  areaPages: AreaJumpItem[];
  /** Which menu items the phone's tab bar shows, in order. */
  tabHrefs: string[];
  /** A picker under the logo, like a branch or workspace picker. Most apps have none. */
  picker?: ReactNode;
  children: ReactNode;
}

/**
 * The frame around every signed-in page, over a soft glow (PageGlow).
 *
 * - Laptop (1024px and up): a glass sidebar floats beside the page and folds
 *   to icons from the round button on its edge. Only its width animates. See
 *   fold.ts for why nothing inside moves.
 * - Tablet (768 to 1023px): the sidebar stays folded. Its menu button opens the
 *   full menu from the left, over the page.
 * - Phone: a glass top bar with the page title and search, and a glass tab bar
 *   at the bottom. The tab bar's last tab, Menu, opens the full menu from the
 *   bottom, where the thumb already is. The top bar's title is the page's own
 *   (see PhoneTitle), so the page hides its heading on a phone.
 *
 * The folded look is the `sidebar-folded:` variant in globals.css, so it works
 * without reading the screen width in JavaScript.
 */
export function DashboardShell({ navItems, areaPages, tabHrefs, picker, children }: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [sideMenuOpen, setSideMenuOpen] = useState(false);
  const [phoneMenuOpen, setPhoneMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [pageTitle, setPageTitle] = useState<PageTitle | null>(null);
  const pathname = usePathname();

  // The side menu while a side-menu area is open, else null.
  const [sideMenu, setSideMenu] = useState<SideMenuSize | null>(null);
  const inMenuArea = sideMenu !== null;

  const isLaptop = useMediaMatch(LAPTOP);
  const canHover = useMediaMatch(MOUSE);
  // Icons only: folded by hand on a laptop, and always on a tablet.
  const railFolded = collapsed || !isLaptop;
  // In an area with its own side menu (SectionFrame), the rail tucks behind
  // that side menu, so the side menu and the page get the room. A rail folded by
  // hand is narrow already, so it stays. So does the rail on a touch screen:
  // with no pointer to hover, a tucked rail could never come forward.
  const slidAway = inMenuArea && isLaptop && canHover && !collapsed;
  // You open those areas by clicking the rail, so the pointer is still on it.
  // Pointing would pull it straight back in front of the side menu you came
  // for. So then pointing brings it forward only once the pointer has left it.
  // Arriving any other way (a link on the page, ⌘K, a reload), it works at once.
  const [pointerOnRail, setPointerOnRail] = useState(false);
  const [peekBlocked, setPeekBlocked] = useState(false);
  // Which side-menu area is open ("settings" from /dashboard/settings/…), so
  // going from one to another counts as arriving too.
  const tuckedArea = slidAway ? pathname.split("/")[2] : null;
  const [lastTuckedArea, setLastTuckedArea] = useState(tuckedArea);
  if (tuckedArea !== lastTuckedArea) {
    setLastTuckedArea(tuckedArea);
    setPeekBlocked(pointerOnRail);
  }
  const canPeek = !peekBlocked;

  const togglePalette = useCallback(() => setPaletteOpen((open) => !open), []);
  usePaletteShortcut(togglePalette);

  const openPalette = () => {
    setSideMenuOpen(false);
    setPhoneMenuOpen(false);
    setPaletteOpen(true);
  };

  const shared = { navItems, pathname, picker, onSearch: openPalette };
  const menuTitle = navItems.find((item) => isActive(item.href, pathname))?.name ?? APP_NAME;
  // The page's own title, once it has sent one for this address. Before that
  // (the server's render, a page still loading) and on a page with no title
  // (the dashboard's greeting), the menu item's name.
  const title = pageTitle?.pathname === pathname ? pageTitle.title : menuTitle;

  // The panel narrows but keeps its height, so the side menu's height is the
  // same in the panel's own pixels. Below the side menu the main menu shows
  // whole, but only where the side menu is as wide as it. A folded side menu
  // (64px) isn't: the main menu would stick out past it, over the page. So
  // then the tuck runs past the panel's bottom (by a corner's height, so the
  // bottom corner's curve falls outside it too) and the main menu stays
  // tucked all the way down.
  const tuckHeight = sideMenu?.folded ? "calc(100% + var(--radius-3xl))" : `${sideMenu?.height}px`;
  const tuckStyle = slidAway ? ({ "--tuck-height": tuckHeight } as CSSProperties) : undefined;

  return (
    <div className="relative flex h-dvh overflow-hidden bg-background">
      <PageGlow />

      {/* 240px open, 82px folded, with the glass panel inset 12px from the
          edge. Folding waits 100ms so the labels are gone before it narrows.
          It sits above <main> so the fold button can hang over the edge.
          Tucked (see below), it is cut off where the side menu starts. */}
      <aside
        data-sidebar="rail"
        data-collapsed={collapsed}
        data-slid={slidAway}
        data-peek={slidAway && canPeek}
        onPointerEnter={() => setPointerOnRail(true)}
        onPointerLeave={() => {
          setPointerOnRail(false);
          setPeekBlocked(false);
        }}
        className="group/rail relative z-20 hidden w-60 shrink-0 py-3 pl-3 transition-[width] duration-320 ease-standard data-[collapsed=true]:w-[82px] data-[collapsed=true]:delay-100 data-[slid=true]:w-20 max-lg:w-[82px] md:block"
      >
        {/* Tucked, like the card at the back of a wallet: the rail takes
            80px and the panel keeps its full 228px, tucked under the side
            menu, so its icons and the start of each name still show. It
            narrows a little from its left edge, so it reads as the card
            behind. Its height never changes. Beside the
            side menu it fades out just before that menu's edge, and below a
            short side menu it shows whole (`rail-tucked` in globals.css).
            Pointing at it (see canPeek) or tabbing into it slides it out to
            the front, whole and full size, over the side menu, without moving
            the page. Pointing waits 160ms first, so a pointer passing on its
            way to the side menu doesn't pull it over the links. Leaving
            tucks it back at once. A mouse click leaves no visible focus, so
            it doesn't. */}
        <div
          style={tuckStyle}
          className={cn(
            "glass relative isolate h-full overflow-hidden rounded-3xl border transition-[scale,--tuck-edge] duration-320 ease-standard [--muted-foreground:var(--rail-muted)]",
            slidAway &&
              "rail-tucked w-57 origin-left scale-x-96 group-has-focus-visible/rail:rail-peek group-has-focus-visible/rail:scale-x-100",
            slidAway && canPeek && "group-hover/rail:rail-peek group-hover/rail:scale-x-100 group-hover/rail:delay-160",
          )}
        >
          {/* A thin layer of the primary colour under the wash (--rail-tint).
              -z-10 keeps it below the wash, which sits at -z-1. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-(--rail-tint)" />
          {/* Colour soaked into the glass, under the menu. See `wash`. */}
          <div aria-hidden="true" className="wash wash-rail">
            <span />
            <span />
          </div>
          <SidebarContent {...shared} variant="rail" folded={railFolded} onOpenSheet={() => setSideMenuOpen(true)} />
        </div>
        {!slidAway && <FoldButton collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />}
      </aside>

      <Sheet open={sideMenuOpen} onOpenChange={setSideMenuOpen}>
        <SheetContent side="left" showCloseButton={false} className="glass-menu w-72 gap-0 rounded-r-3xl bg-popover p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SidebarContent {...shared} variant="sheet" onNavigate={() => setSideMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <Sheet open={phoneMenuOpen} onOpenChange={setPhoneMenuOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="glass-menu h-[86dvh] gap-0 rounded-t-3xl bg-popover p-0 pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SidebarContent {...shared} variant="phone" onNavigate={() => setPhoneMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* The phone's top bar sits inside the scrolling area, so the page
          slides under its glass. The bottom padding clears the tab bar. */}
      <main className="relative z-10 min-w-0 flex-1 overflow-y-auto pb-28 md:pb-0">
        <PhoneTopBar title={title} onSearch={openPalette} />
        <PageTitleContext.Provider value={setPageTitle}>
          <MenuAreaContext.Provider value={setSideMenu}>{children}</MenuAreaContext.Provider>
        </PageTitleContext.Provider>
      </main>

      <TabBar items={navItems} tabHrefs={tabHrefs} pathname={pathname} onOpenMenu={() => setPhoneMenuOpen(true)} />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} navItems={navItems} areaPages={areaPages} />
    </div>
  );
}

// 1024px and up is a laptop, where the rail opens. It matches Tailwind's `lg`,
// which the rail's own CSS folds on.
const LAPTOP = "(min-width: 64rem)";
// A mouse or trackpad: something that can point without clicking.
const MOUSE = "(hover: hover) and (pointer: fine)";

// The server can't know, so it says no until the browser answers. For LAPTOP
// that means tablet (folded), which only affects hover labels. For MOUSE it
// means the rail tucks a moment after the page first shows, with its slide.
function useMediaMatch(media: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(media);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(media).matches,
    () => false,
  );
}

interface FoldButtonProps {
  collapsed: boolean;
  onToggle: () => void;
}

// Laptop only. It hangs over the rail's edge, level with the logo, so it shows
// both open and folded, and nothing inside the rail moves to make room for it.
// The chevron turns to point the way the rail will go.
function FoldButton({ collapsed, onToggle }: FoldButtonProps) {
  const label = collapsed ? "Open the menu" : "Fold the menu";
  return (
    <Button
      variant="outline"
      size="icon-xs"
      onClick={onToggle}
      aria-label={label}
      aria-expanded={!collapsed}
      title={label}
      className="absolute top-8.75 right-0 hidden translate-x-1/2 rounded-full text-muted-foreground lg:inline-flex"
    >
      <ChevronLeft className={cn("transition-transform duration-320 ease-standard", collapsed && "rotate-180")} />
    </Button>
  );
}

interface PageTitle {
  pathname: string;
  title: string;
}

const PageTitleContext = createContext<((title: PageTitle) => void) | null>(null);

/**
 * Sends a page's title up to the phone's top bar. PageLayout renders it, so
 * no page has to. Without it the bar says the menu item's name, which is
 * "Settings" on every Settings page.
 */
export function PhoneTitle({ title }: { title: string }) {
  const sendTitle = useContext(PageTitleContext);
  const pathname = usePathname();
  if (!sendTitle) throw new Error("PhoneTitle needs DashboardShell above it, or no top bar can show the title.");
  // Before the browser paints, so a page you move to never shows the last
  // page's name. Only a full reload shows the menu's name first: the server
  // can't know a page's title before the page renders.
  useLayoutEffect(() => {
    sendTitle({ pathname, title });
  }, [sendTitle, pathname, title]);
  return null;
}

interface SideMenuSize {
  height: number;
  folded: boolean;
}

const MenuAreaContext = createContext<((sideMenu: SideMenuSize | null) => void) | null>(null);

/**
 * Tucks the main menu behind the side menu while the side menu is on screen.
 * The side menu (SectionMenu) calls it with its glass panel, so it holds for
 * every page of the area and stops the moment you leave. It follows the
 * panel's height, which changes with the links this account may open and the
 * screen's height, so the main menu shows whole below it. `folded` is whether
 * the side menu is folded to icons, too narrow to show it whole below.
 */
export function useSlideMainMenuAway(panelRef: RefObject<HTMLElement | null>, folded: boolean) {
  const setSideMenu = useContext(MenuAreaContext);
  if (!setSideMenu) throw new Error("useSlideMainMenuAway needs DashboardShell above it.");
  // Before the browser paints, so the menu starts moving on the first frame.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) throw new Error("useSlideMainMenuAway: the side menu's panel isn't on screen.");
    const measure = () => setSideMenu({ height: panel.getBoundingClientRect().height, folded });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    return () => {
      observer.disconnect();
      setSideMenu(null);
    };
  }, [panelRef, setSideMenu, folded]);
}

interface PhoneTopBarProps {
  title: string;
  onSearch: () => void;
}

// The menu is not up here: it is the tab bar's last tab. Its view transition
// name keeps it above the old page's picture as pages change (globals.css).
function PhoneTopBar({ title, onSearch }: PhoneTopBarProps) {
  return (
    <header className="glass sticky top-0 z-20 flex h-[calc(env(safe-area-inset-top)+3.5rem)] items-center gap-2.5 border-b px-3 pt-[env(safe-area-inset-top)] [view-transition-name:phone-top-bar] md:hidden">
      <BrandSeal className="size-8" />
      <p className="min-w-0 flex-1 truncate font-display text-section text-foreground">{title}</p>
      <Button variant="secondary" size="icon-sm" className="rounded-full" onClick={onSearch} aria-label="Search or jump to a page">
        <Search />
      </Button>
    </header>
  );
}
