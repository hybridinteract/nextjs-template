import { Blocks, LayoutPanelTop, Palette, SwatchBook, Table2 } from "lucide-react";
import type { MenuArea } from "@/components/layout/section-frame";
import { ROUTES } from "./config";

// ── Areas with a side menu ──────────────────────────────────────────────────
// Pure data, like config.ts. An area is a part of the app with pages of its
// own: Settings, Accounting, HR. Its pages sit in a folder under one address,
// with a `layout.tsx` that renders <SectionFrame area={…}>. Add the area to
// MENU_AREAS too: that is what puts its pages in ⌘K and keeps its frame on
// screen as you move between them. docs/rules/08-components-and-routing.md.
//
// `permissions` on a page hides it from whoever can't open it, as on a menu
// item. Leave it out and everyone signed in sees it. Keep it on one line.

/**
 * The design system, built as an area so the template has one to copy. It's a
 * reference for developers, so it is in the main menu only under `npm run dev`
 * (`developerNavItems` in config.ts). ⌘K finds its pages either way.
 */
export const DESIGN_AREA: MenuArea = {
  slot: "design",
  name: "Design",
  subtitle: "Every shared part",
  icon: Palette,
  root: ROUTES.design,
  home: {
    href: ROUTES.design,
    title: "Design system",
    description: "Every shared part, in its common states. Check both themes before you copy one.",
  },
  groups: [
    {
      name: "Basics",
      about: "The colours and type every screen is built from.",
      sections: [
        {
          href: `${ROUTES.design}/foundations`,
          label: "Foundations",
          icon: SwatchBook,
          title: "Foundations",
          description: "Colour, type, shape and motion. Use the names, never a raw colour or size.",
        },
      ],
    },
    {
      name: "Parts",
      about: "What people press, fill in and read.",
      sections: [
        {
          href: `${ROUTES.design}/controls`,
          label: "Controls",
          icon: Blocks,
          title: "Controls",
          description: "Buttons, fields, status and feedback.",
        },
        {
          href: `${ROUTES.design}/content`,
          label: "Content",
          icon: LayoutPanelTop,
          title: "Content",
          description: "Cards, lists of records, empty states, and the dialogs that open from them.",
        },
        {
          href: `${ROUTES.design}/tables`,
          label: "Tables",
          icon: Table2,
          title: "Tables",
          description: "A working list: search, filters, sort, paging, picking rows, and hiding and pinning columns.",
        },
      ],
    },
  ],
};

export const MENU_AREAS: MenuArea[] = [DESIGN_AREA];
