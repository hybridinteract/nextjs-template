# Design system

> Read this before you build a screen, add a part, or pick a size, a colour or an animation.
> Last verified against the code: 11 Dec 2026.

Guardrail: [`../../CLAUDE.md`](../../CLAUDE.md) §18. Colour tokens and the lint rules:
[`10-styling.md`](10-styling.md). Changing the brand for a new project:
[`../REBRAND.md`](../REBRAND.md). See every part live at `/dashboard/design`.

---

## 1. What & why

The system came from Herbally IP (Dec 2026), the cleanest of the projects built on this
template. The colours and fonts are the template's own, so a new project starts from a look
that belongs to no client:

- **A cool porcelain page with a soft glow behind it.** Indigo, teal and lilac lights sit behind
  the top of every page. The glass needs colour behind it, or it looks grey.
- **Glass for what floats.** The sidebar, the phone's top bar and tab bar, menus, ⌘K and toasts
  are frosted.
- **Crisp surfaces.** Cards hold a ring of shadow instead of a border. Fields are a filled tint.
  The primary button is lit from above, with a rim and a glow of its own colour.
- **One indigo, a little teal.** Indigo is the brand: buttons, the picked menu item, links.
  Teal is the second colour, for text only.
- **Bricolage Grotesque for headings and big numbers, Geist for the rest.** Geist Mono for IDs.

The system is a set of tokens in `globals.css` and a small set of parts. Every module builds
from these. It prevents one failure: each module inventing its own card, label size and status
colour. Twenty modules built that way look like twenty apps. Dark mode then breaks in the
modules nobody checked, and a rebrand never finishes. So the rules below are mostly "use the
part", and the lint rule makes the rest checkable.

**A project changes the brand, not the system.** The colour values marked `BRAND`, the three
fonts, the logo and the names. Never the token names and never the parts. The list is in
[`../REBRAND.md`](../REBRAND.md).

## 2. The rules

**Frame**

- Every page is `<PageLayout title description>`. Inside an area it is the area's
  `SectionFrame` that renders it (rule 08).
- A page fills the width beside the sidebar (`PAGE_FRAME`), up to 1920px. Folding the menu hands
  its width to the page. Never wrap a page in your own `max-w-*`: a cap turns the fold into two
  empty gutters. Cap a line of text instead (`max-w-2xl` on a paragraph). There is no icon
  beside the title: the menu already says where you are.
- Only a page that opens with its own heading leaves `title` out. In the template that is the
  dashboard, which opens with its greeting.
- Don't add a page-enter or page-exit animation. `app/(dashboard)/dashboard/template.tsx`
  already fades the old page out and the new one in on every navigation (Motion, below).

**Colour**

- Tokens only. No hex, no raw palette (`text-red-500`, `text-white`), no `bg-[#…]`. Lint fails
  on all three outside `components/ui` and `components/layout`.
- One strong colour on a screen at a time. Most of a screen is ink, muted text and white.
- `muted`, `secondary`, `accent` and `border` are see-through tints, so one value sits right on
  the page, a white card and glass alike. Don't use them where something must be opaque. A
  frozen table cell is the one place that needs it opaque, and `globals.css` handles it.
- `brand-accent` is the second colour, for text only: a date above a greeting, money in a tile,
  a modal's kicker.
- `bg-brand` is the brand surface: the sign-in's panel, and at most one lead tile on a
  dashboard. Text on it is `on-brand` or `on-brand-muted`. A second one on the same screen means
  neither leads.
- `waiting` (bright amber) is only for work waiting on someone: a menu count, a meter.
  `warning` is the darker amber, for text.
- `destructive` means something is wrong. "Cancelled" is `neutral`.
- `identity-1…4` say *which one* (a branch, a team). They never mean a status.

**Surfaces**

- `glass` is for what floats over the page: the sidebar, the phone's top bar and tab bar, the
  toast. `glass-menu` is thicker, for what you read from: menus, pickers, ⌘K.
- Behind a dialog, ⌘K or a confirm prompt is `veil`: a light tint with the page blurred behind
  it. On a machine without a graphics card (remote desktop, a blocked GPU) the slide over it
  runs at about 40 frames a second instead of 120 (measured in Herbally IP, 24 Sep 2026). Use
  `veil`; never make a blur by hand. Someone whose system asks for less transparency gets a
  plain, darker tint.
- Cards are `<Card>` or a part built on it: `bg-card`, a 20px corner, `shadow-card`. No border.
- Toasts go through `notify` (`@/lib/toast`, rule 05), styled once in `components/ui/sonner.tsx`.
  Good news is a mild glass of the primary, so it stands out on the page. Errors and warnings
  stay plain glass, with the colour in the icon: a problem must never look like a success.
  Never pass `richColors` or style a toast by hand.
- The picked menu item (the sidebar, the phone's menu and its tab bar) is a pill in the primary,
  lit like the primary button: `bg-sidebar-primary bg-primary-lit shadow-button`, with
  `text-sidebar-primary-foreground` on it, so where you are reads at a glance.
- An area's side menu (rule 08) picks its page with a pale primary pill instead, so it reads as
  the level under the main menu.
- The picked tab in a tab list (`components/ui/tabs`) stays white with `shadow-pill`: a soft
  shadow and no ring. In dark mode it is a faint tint with a lit top edge.
- Sidebar items are full ink (`text-sidebar-foreground`), solid. Group headings and plain counts
  are `text-muted-foreground`. Never see-through text over glass: it turns grey over the glow.
- One thin scrollbar everywhere, always in sight, set once in `globals.css` for a mouse or
  trackpad. Phones and tablets keep their own. Thin means narrow, not faint: never hide it until
  hover. Never style a scrollbar in a component.
- In Chrome and Edge every corner is a squircle (`corner-shape`), a step larger. Pills
  (`rounded-full`) stay round. Other browsers get the plain corners.

**Type**

- Bricolage Grotesque (`font-display`) for headings and big numbers: page titles, card and
  section titles, the greeting, KPI numbers, the modal's title, the phone's top bar.
- Never in a table, a form, a label, a button or running text. Those are Geist (`font-sans`,
  the default).
- Sizes are named by job: `text-hero`, `text-greeting`, `text-display`, `text-title`,
  `text-kpi`, `text-section`, `text-sm` (body), `text-small`, `text-label`, `text-micro`. Lint
  fails on `text-[13px]`. `text-hero` and `text-greeting` grow with the screen. `text-greeting`
  is the one headline a screen leads with: the dashboard greeting, the sign-in's "Welcome
  back.". `text-hero` is the line on the sign-in's brand panel, or the one number a dashboard
  leads with.
- The heading face has no italic. Emphasis in a heading is colour: `text-brand-accent`, with
  `not-italic` on an `<em>`.
- No capital-letter labels. Sentence case everywhere, table headers included.
- IDs (an order, an invoice, a customer code) render with `<IdText>`.
- Numbers that line up in a column get `tabular-nums`. Table cells and `StatsCard` already
  have it.

**Status**

- A status is `<StatusBadge label tone>`, in sentence case. Seven tones: `neutral`, `info`,
  `upcoming`, `warning`, `success`, `danger`, `brand`.
- A module maps its statuses in one object in its own code (`{ label, tone }` per status).
  Cells look it up. Never pick a tone inline.
- `brand` is for the app's own highlights, never a status.

| Meaning | Tone | Examples |
|---|---|---|
| Nothing to do, or set aside | `neutral` | Draft, Cancelled, Archived |
| Happening now | `info` | In progress, Shipped |
| Booked for later | `upcoming` | Scheduled, Confirmed |
| Waiting on someone | `warning` | Awaiting approval, Due soon, Unpaid |
| Done and good | `success` | Paid, Delivered, Approved |
| Wrong, needs fixing | `danger` | Overdue, Failed, Rejected |

**The button that closes a dialog without acting** says what staying means.

- A form, where you type and then save: `Cancel`.
- A question whose action removes, voids or cancels something that exists: `Keep it`, or
  `Keep the …` naming it (`Keep the order`). Never `Cancel` beside `Cancel order`.
- A question that confirms a step you may well take a moment later (mark done, approve):
  `Not yet`.
- The unsaved-changes guard: `Keep editing` beside `Discard`. Sign out: `Stay signed in`. A
  dialog with nothing to save: `Close`.

**Parts.** Use the part. Don't restyle a `div` to look like one.

| Need | Part |
|---|---|
| A number with a label (KPI) | `StatsCard` (`tone` for the dot, `meter` for a bar, `trend`) |
| A titled block of content | `SectionCard` (`flush` for a table or list edge to edge) |
| A person in a row or cell | `PersonCell` |
| An identifier | `IdText` |
| A 0–100 bar | `Meter` |
| A trend, with its figure written beside it | `Sparkline` (`area`, `fromZero`; colour with `text-*`) |
| A short explanation of a word, beside its control or heading | `HelpTip` (`label` names it for screen readers) |
| A long list to pick from, with a search box | `SearchableSelect`. Records of another module: `ReferencePicker` (rule 13) |
| Nothing here yet | `EmptyState`, passed to `<DataView emptyState>` |
| A list of records | `DataView` (rule 07): search, filters, sort, paging, Columns |
| Open a record from a list, to view or edit it | `Modal`, the side panel (rule 08) |
| Start something new | `Modal placement="center"` with `kicker` and `description` |
| A modal's buttons | `ModalFooter` (`note` on the left, the primary action last, `type="submit"` on it) |
| An area with pages of its own | `SectionFrame` and `MenuArea` (rule 08) |
| A grid that arrives | the `stagger` class on its parent |
| Questions and answers | `Accordion` (`components/ui`) |
| The mark, or the mark and a name | `BrandSeal`, `BrandMark` (`components/layout`); names from `@/lib/brand` |

**Motion**

- Four durations only: `duration-100` (press, hover), `duration-160` (menus, pills),
  `duration-220` (cards, a tab's content), `duration-320` (large panels, a page arriving). Two
  easings: `ease-standard` for nearly everything, `ease-spring` for what you press or what
  lands. Motion code (`motion/react`) takes them from `@/lib/motion`.
- **Changing page.** A picture of the old page fades out over `duration-160` while the new page
  fades in and rises 8px over `duration-320` (`page-out` and `page-in` in `globals.css`, run by
  `dashboard/template.tsx`). React's `<ViewTransition>` asks the browser for the picture, so
  the old page itself is gone at once and Back works as before. What floats over the page has
  its own view transition name, which `globals.css` lifts above the picture: the phone's top
  bar and tab bar, and the toasts. Something new that floats over the page needs the same. A
  browser with no view transitions shows only the new page rising in.
- **Areas.** Inside an area the frame stays put and only the part under the title changes, the
  same way a page does (`SectionBody` in `section-frame.tsx`).
- **Dialogs.** A centred dialog opens over the veil and rises 14px while growing from 98% on
  `ease-spring`, so it lands with a small overshoot. It leaves quicker. The side panel slides in
  over `duration-320`. On a phone both rise as a bottom sheet with a grab handle. All of it is
  inside `Modal`: never animate a dialog yourself.
- **Closing.** Escape, a click on the veil and the X close any `Modal`. With `isDirty`, each
  asks "Discard your changes?" first. Escape in a dropdown or a confirm question over a panel
  closes only that, and in a panel opened from a panel it closes only the top one. Tab stays
  inside the top panel. Focus goes back to what opened it.
- **The X.** It floats outside the panel, a round card on the veil, so it reads as "leave"
  rather than as one of the panel's own buttons. Above the middle of a centred dialog and
  of a phone's sheet. Left of a side panel, level with its title, since a side panel's top
  is near the screen's. Each keeps a strip of veil free for it. A side panel that fills the
  width (`panel`, `full`, `content`) has no strip on its left, so there the X stays in the
  header.
- The sidebar folds from the round button on its edge, in two beats: labels fade out, then the
  menu narrows. Nothing inside it moves. Use `FOLD_FADE` and `FOLD_APPEAR` from
  `components/layout/fold.ts` for anything new in it, never `sidebar-folded:hidden`, which
  makes it jump.
- **What arrives after the page.** Rows that replace a list's skeleton rise in the way a page
  does, and `DataTable` already does it. Only what waited rises.
- **Tabs.** The white pill slides to the tab you pick. What sits under a row of tabs goes in
  `<TabsBody tab>` (`components/ui/tabs.tsx`).
- No counting-up numbers. No motion that loops, except the wash.
- **The wash.** The sidebar's glass and the phone's tab bar look diluted with colour: a marbled
  ribbon, like ink on water, that slowly flows (`wash` in `globals.css`, its images in
  `public/wash/`). It is the app's one loop. Only transform and opacity move. With reduce
  motion it stops.
- A part that swaps a sheet's slide for its own animation needs that animation's name in
  `cn()`'s list in `src/lib/utils.ts`, like a new text size.
- Everything must still work with the system's reduce-motion setting on. CSS follows it
  through `globals.css`, Motion through `<MotionProvider>`.

**Menu**

- Each module is a menu item in `dashboardNavItems` (`app/(dashboard)/config.ts`), with a
  `group` heading past about eight. A part of the app with several pages is an area with its
  own side menu (rule 08).
- The phone's tab bar shows the items in `PHONE_TAB_HREFS` (up to four), then Menu, which opens
  the whole menu. Each needs a `short` label.
- The phone's top bar says the page's name, so a phone never shows it twice. `PageLayout` sends
  its `title` up (`PhoneTitle` in `dashboard-shell.tsx`) and `PageHeader` hides its own title
  below 768px. A page with no title, like the dashboard, shows its menu item's name.
- A count beside an item is `badge`. Leave `badgeTone` out for a plain grey number.
  `badgeTone: "waiting"` is amber, for work waiting on someone. `"done"` is green, for that
  work at zero. Nothing else gets a colour.

**Adding to the system**

- A new part needs three real uses first. It goes in `components/shared`, and onto the design
  page in the same change.
- A new text size, shadow or animation goes in `globals.css` **and** in the
  `extendTailwindMerge` list in `src/lib/utils.ts`. Without the second, `cn()` silently drops
  the class next to it. `src/lib/utils.test.ts` fails if you forget.
- A new colour is a token set in both `:root` and `.dark`, written in oklch with the hex it came
  from beside it, and checked for 4.5:1 contrast on the page, on a card and on its own tint.

## 3. How it works here

| File | Responsibility |
|---|---|
| `src/app/globals.css` | Every token: colours for both themes (brand lines marked `BRAND`), the type scale, corners, shadows, the easings, `glass`, `glass-menu`, `veil`, `bg-brand`, `bg-primary-lit`, the squircle corners, the animations, the page change, `stagger`, the `wash`, frozen table cells, the z-index ladder, the reduce-motion switch. |
| `src/app/layout.tsx` | Loads Geist, Bricolage Grotesque and Geist Mono onto `<html>`. The browser bar's colours. |
| `src/app/manifest.ts` | The installed app's colours. |
| `src/lib/brand.ts` | The names on screen: `APP_NAME` and `APP_DETAIL`. |
| `src/lib/utils.ts` | `cn()`, taught the custom sizes, shadows and animations. |
| `src/lib/motion.ts` | The durations, the two easings and the spring for Motion. |
| `src/components/providers/motion-provider.tsx` | Motion follows reduce-motion. |
| `src/components/ui/*` | shadcn parts, restyled: 40px controls, 12px corners, filled fields, the lit button, glass menus, pill tabs, glass toasts, the modal. |
| `src/components/ui/status-badge.tsx` | The seven tones, and `TONE_FILL` for dots and bars. |
| `src/components/shared/*` | `StatsCard`, `SectionCard`, `EmptyState`, `PersonCell`, `IdText`, `Meter`, `Sparkline`, `HelpTip`, `SearchableSelect`, `DataTable`. |
| `src/components/layout/dashboard-shell.tsx` | The frame: the glow, the glass menu with its wash and fold button on a laptop, the slide-in menu on a tablet, the top bar, tab bar and bottom menu on a phone. |
| `src/components/layout/brand-mark.tsx` | `BrandSeal`, the stand-in logo (the app's first letter on a lit square), and `BrandMark`, the logo with a name. |
| `src/components/layout/section-frame.tsx`, `section-menu.tsx`, `area-home.tsx` | Areas with their own side menu (rule 08). |
| `src/components/layout/fold.ts` | `FOLD_FADE` and `FOLD_APPEAR`: how things in the menu fold without moving. |
| `src/components/layout/page-glow.tsx` | The three lights behind the page. |
| `src/components/layout/sidebar-nav.tsx` | Groups, the sliding pill, counts, the name beside a folded item. |
| `src/components/layout/tab-bar.tsx` | The phone's floating tab bar. |
| `src/components/layout/user-menu.tsx` | Who is signed in, a one-tap light/dark button, and sign out, which asks first. |
| `src/components/ui/modal.tsx` | `Modal` and `ModalFooter`. |
| `src/components/design/*` | The `/dashboard/design` pages and their sample data. |
| `public/wash/*.svg` | The sidebar's marbled ribbon, light and dark. |
| `eslint.config.mjs` | Bans made-up values, the raw palette, hex, raw controls and the sonner import. |
| `.claude/settings.json`, `scripts/claude-lint-hook.mjs` | After Claude edits a file under `src/`, lint runs on it and any error goes straight back to Claude. |
| `.claude/skills/build-ui/SKILL.md` | What Claude reads before any UI work. |

## 4. Deliberately not done

| Not done | Why |
|---|---|
| **No real logo** | `BrandSeal` is a placeholder: the first letter of `APP_NAME`. Each project draws its own (REBRAND.md). |
| **The blurred veil is not tuned for machines without a GPU** | The blur behind dialogs is for the look. If people work over remote desktop and the slide stutters, drop the `backdrop-filter` lines in `veil` in `globals.css`: one place, every dialog follows. |
| **Squircle corners only in Chrome and Edge** | Safari and Firefox don't draw `corner-shape` yet. They get plain round corners, one step smaller. |
| **No compact table size** | Tables have one size. Ledgers and stock reports will want shorter rows. Add a `density` option to `Table` and `DataView` with the first such screen, saved like the Columns choice. |
| **No step indicator** | Build it with the first wizard that needs one, then move it to `shared`. |
| **Herbally IP's public-site styles** (`masthead`, `statement`, `curtain`, the arch) | They belong to one client's marketing site. The template's public pages use the console's type. |
| **`components/ui` and `components/layout` may use made-up values** | They are where the scale is built, and shadcn's own files use them. Every other folder may not. |
| **No counting-up numbers** | They slow reading, and a number that moves looks like it is still wrong. |
| **The design page is in the menu only under `npm run dev`** | It's a reference for developers, not a screen for the people using the app. A build leaves the "Developer" group out. ⌘K finds its pages, and its address works everywhere, since it holds no real data. |

## 5. New module checklist

1. Find each part you need on `/dashboard/design` and copy how it is used there. A "New …"
   flow is a centred `Modal`. Viewing a record is the side panel.
2. Map your statuses to tones in one object.
3. IDs through `<IdText>`, money through `formatMoney`, dates through `@/lib/date-utils`.
4. Freeze the column you read a row by, and keep it on screen (`freeze`, `hideable: false`).
5. Check the screen in dark mode, and at phone width with the tab bar over it.
6. `npm run lint` must pass. It catches made-up values, raw colours, raw controls and the
   wrong toast import. With Claude, the hook in `.claude/settings.json` runs it after every
   edit.

## 6. How to re-check this doc

```bash
# Made-up values, hand-picked colours, raw palette. Expect no errors.
npm run lint
```

```bash
# cn() knows every custom text size, shadow and animation in globals.css. Expect all passing.
npx vitest run src/lib/utils.test.ts
```

```bash
# The heading face stays out of tables, forms and labels. Expect no <td>, <th>, <input>,
# <label> or Field line in the output.
grep -rn "font-display" src --include="*.tsx" | grep -Ei "<td|<th|<input|<label|Field"
```

```bash
# No hand-made blur behind a dialog. Expect only veil's users and small floating parts.
grep -rn "backdrop-blur" src --include="*.tsx"
```

```bash
# Every shared part is shown on the design page. Expect "ok" for each.
for p in StatsCard SectionCard EmptyState PersonCell IdText Meter Sparkline HelpTip SearchableSelect; do
  grep -rq "$p" src/components/design && echo "ok $p" || echo "MISSING $p"
done
```

```bash
# Shared parts carry no project's words. Expect all passing.
npx vitest run src/components/brand-free.test.ts
```
