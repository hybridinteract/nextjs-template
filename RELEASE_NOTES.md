# Release Notes

All notable changes to this template are tracked here.
Follow [Semantic Versioning](https://semver.org/): `MAJOR.MINOR.PATCH`

| Bump type | When to use |
|-----------|-------------|
| `patch`   | Bug fixes, typo corrections, minor doc updates |
| `minor`   | New features, new shadcn components, new CLI commands — backwards-compatible |
| `major`   | Breaking structure changes, dependency major upgrades, architecture changes |

---

## [1.0.0] — 2026-12-11

The template gets a full design system, and the three shared parts every project was building
again: a table with frozen and hidden columns, a modal that keeps the keyboard inside it, and
a side menu for parts of the app with many pages. The system came from Herbally IP, the
cleanest of the projects built on the template. The colours and fonts are new and belong to
no client: a cool porcelain page, an indigo primary, a teal second colour, Bricolage
Grotesque headings and Geist text. A new project changes them with `docs/REBRAND.md`.

**Breaking, for a project merging this.** Existing projects (Influen, Credon, Herbally IP)
should not merge the new look: each has its own, and `globals.css` and every UI part would
conflict. Take fixes one by one instead. What changes for code built on 0.4.0:

- `globals.css` is replaced. Old Tailwind sizes still work, but the parts use the new named
  sizes, shadows and colours.
- `PageLayout` and `PageHeader` have no `icon` prop. Remove it from each page.
- `<Modal>` wraps its body and footer in one `<form>` (`asForm`, on by default), so Enter
  presses the footer button marked `type="submit"`. A modal whose body holds its own
  `<form>` must pass `asForm={false}`: forms can't nest.
- `DashboardShell` takes `navItems`, `areaPages`, `tabHrefs` and `picker`.
- Every DataView column with a header can be hidden from the new Columns button. Pass
  `hideable: false` on a column that must stay.
- Sign out asks "Sign out?" first.

### Added

- **The design system** (rule 18, `docs/rules/18-design-system.md`). Sizes named by job
  (`text-title`, `text-kpi`, `text-small`, `text-label` and the rest), shadows by job, four
  durations and two easings in CSS and `src/lib/motion.ts`, glass for what floats, a blurred
  veil behind dialogs, a page transition, and a slow marbled wash in the sidebar. Every text
  colour passes 4.5:1 in both themes.
- **Shared parts:** `SectionCard`, `EmptyState`, `PersonCell`, `IdText`, `Meter`,
  `Sparkline`, `HelpTip`, `SearchableSelect`, a restyled `StatsCard`, `Accordion`, and
  `FormSection` and `DetailSection` in the form fields.
- **The shell:** a glass sidebar that folds, a phone top bar and tab bar, the user card with
  a light and dark button, `BrandSeal` and `BrandMark` with names from `src/lib/brand.ts`,
  and a two-panel sign-in page.
- **Table columns.** DataView's Columns button hides, shows and pins columns. A pinned
  column stays at the left edge while the table scrolls sideways, with the tick box beside
  it. The choice is saved per table in the browser. `freeze` and `hideable` on a column set
  the page's default. `e2e/columns.spec.ts`.
- **The modal:** Tab stays inside the top panel, focus moves in when it opens, Enter
  submits, a panel opened from a panel works, and `kicker` and `description` lines. The X
  floats outside the panel: above the middle of a centred dialog or a phone's sheet, and
  left of a side panel. `e2e/modal.spec.ts` has four new
  tests.
- **Areas with a side menu** (`SectionFrame`, rule 08). A part of the app with many pages
  lists them in a side menu that folds and remembers it, turns into a "pick a page" sheet on
  a phone, hides pages you can't open, and puts them in ⌘K. The design page is built as one,
  so there is always one to copy. `node ncube.js startdomain Invoice --area accounting`
  builds a module inside an area.
- `docs/REBRAND.md`: every place the brand lives.
- `src/components/brand-free.test.ts` fails if a project's trade or brand words reach the
  shared code.
- The design page shows every shared part, on four pages: Foundations, Controls, Content,
  and Tables, a working list where you can try search, filters, paging, picking rows, and
  hiding and pinning columns. Under `npm run dev` it is in the sidebar, in a "Developer"
  group, as in Herbally IP. A build leaves it out of the menu.

### Changed

- The app's name is read from `src/lib/brand.ts` everywhere, the manifest included.
- The placeholder app icons, the browser bar colours and the crash page use the new palette.
- `onGreen` in the menu code is `onPrimary`.
- The TanStack Query devtools button is gone, and so is `@tanstack/react-query-devtools`.
  It sat over the page in development, on top of the tab bar and the wash.
- Rules 07, 08 and 10 and `CLAUDE.md` describe the new parts. Rule 10 no longer says there
  are no motion tokens or named sizes.
- **Sign-in needs `expires_in` in the backend's token reply**, and fails loudly without it.
  The access cookie now lives as long as the token does. Phoenix, Influen and Herbally IP
  all send it. The mock sends 7200.
- **`entityName` on `<DataView>` takes `{ one, many }`**, not a string, so one row reads
  "1 order", not "1 orders". A project passing a string gets a type error. The generator
  writes the new form.
- The browser tests start their mock on port 8797, not 8787. A `npm run dev:mock` left
  running from before a mock change was being reused, so the suite tested old replies.

### Fixed

- Escape in a panel opened from another panel closed both. Only the top one closes now.
  Herbally IP has this bug.
- `ncube remove dark-mode` takes out the new light and dark button too, and
  `ncube remove permissions` leaves the side menu working, with every page shown.
- A reload after 2 hours idle no longer signs you out. The proxy renews the session from
  the refresh cookie first. Taken from Herbally IP.
- `/api/auth/me` keeps the new refresh token after renewing. It used to save only the access
  token, so the next renewal sent a retired refresh token and signed you out.
- Signing in goes back to the page you came from, query string included. It always went to
  the dashboard. `safeRedirect` refuses a link to another site.
- A server that can't be reached shows "Can't reach the server" with a Try again button. It
  used to leave an empty dashboard, or say your session had ended.
- A list on a page past the end, as a bulk delete leaves the last page, steps back to the
  last page with rows. It said "nothing here yet", with no Previous button.
- A trailing space in a list search, as a phone keyboard adds, no longer finds nothing.
- Searching, sorting, paging and switching tabs no longer render the page on the server
  again. `useDataView` and `useTabState` use `history.replaceState`, not `router.replace`.

---

## [0.4.0] — 2026-12-11

Every package brought to December 2026, as Credon did in its PR #2 (issue #3 here). Five
major upgrades, and the code changes they need. `npm audit` is clean.

**Breaking:** Node 26 or later. `framer-motion` is now `motion`, zod 3 is now zod 4, and
`vitest.config.ts` is now `vitest.config.mts`. A project merging this needs the code changes
below in its own files too.

### Changed

- Minor upgrades: Next.js and `eslint-config-next` 16.5.1, React 19.3, TanStack Query 5.108,
  Zustand 5.1, Tailwind 4.3, radix-ui 1.8, react-hook-form 7.92, Playwright 1.65.
- Major upgrades:
  - `framer-motion` is replaced by its successor `motion` 15, imported from `motion/react`.
    Same API, so only the imports changed (`modal.tsx`, `bulk-action-bar.tsx`).
  - zod 4.6 with `@hookform/resolvers` 7. Emails use `z.email()`.
  - `tailwind-merge` 3, which knows Tailwind 4's class names. `cn()` needed no change.
  - lucide-react 1. Icons are hidden from screen readers by default, so an icon-only button
    needs its own `aria-label`.
  - Vitest 5 with jest-dom 8 and jsdom 31.
  - TypeScript 6.0, held below 6.1 because typescript-eslint and `eslint-config-next` require
    it. ESLint stays on 9 until the plugins `eslint-config-next` bundles support 10.
- `useForm` takes its types from the resolver, with no type argument: in the login form, the
  `ncube` generator and rule 09. The form fields component `ncube` writes types the form with
  the schema's input and output apart, so a schema that transforms still type-checks.
- The three error boundaries call `retry()` (Next 16.3), which fetches the server data again,
  instead of `reset()`, which only re-renders. `error` is typed `unknown` and read through
  `errorDigest()` (`@/lib/utilities`), so a thrown non-`Error` cannot crash the boundary.
- `vitest.config.mts` uses Vite's own `resolve.tsconfigPaths`, and `vite-tsconfig-paths` is
  gone. `tsconfig.json` type-checks `*.mts`.
- Node 26 (the active LTS): `.nvmrc`, `engines`, `@types/node` 26, and CI reads `.nvmrc`.
- CI uses `actions/checkout` and `actions/setup-node` v7 with a read-only token.
- `--turbopack` is gone from `dev` and `dev:mock` (the default since Next 16), and so is
  `optimizePackageImports: ["lucide-react"]` (Next does it already).
- `AGENTS.md` is committed. `next dev` writes it on every start.
- `@types/big.js` moved to `devDependencies`.

### Fixed

- Sign-in trims the email before checking it, and so does `updateProfileSchema`. A pasted
  `" name@example.com "` was refused as an invalid address.
- The sidebar's collapse button and the mobile menu button had no name for screen readers.
  They now have an `aria-label`.

---

## [0.3.0] — 2026-09-30

What Influen and Herbally IP learned after they were built from 0.2.0. Their bug fixes,
defaults that match the projects this template is actually used for, a module generator
whose output you can keep, a public site, DataView filters and a command palette. Sign-in
works against the backend template again, and signing out now ends the session there too.

**Breaking:** `/` is a public page, not a redirect, and a `daterange` filter needs
`fromKey` and `toKey`. Both are under Changed.

### Fixed

- **Sign-in works against the backend template again.** The login route posted an OAuth2
  form to `/api/v1/auth/login`. The backend template moved login to
  `/api/v1/auth/password/login`, JSON `{ email, password }`, on 8 Jun 2026, so every
  project started since could not sign in until someone found this. Phoenix and Influen
  had each fixed it in their own copies. The mock still took the old form, so every test
  passed. It now answers like the backend, and refuses the wrong path or body. Like the
  backend, it also retires a refresh token once it has been used.
- **Signing out now revokes the session on the backend.** The logout route sent no body.
  The backend needs one, with the refresh token, so it refused, and a copied refresh token
  kept working for up to 7 days after sign-out. It now sends the token whenever there is
  one, even after the 2-hour access token has expired. A Playwright test signs out, puts the
  old token back and checks it is refused. It failed before the fix.
- **Nothing in the app could switch to dark mode.** The theme defaulted to light, and no
  control changed it, so the dark tokens were reachable only by editing localStorage. The
  command palette now has "Switch to dark mode". See Added.
- **A list no longer says "0 widgets" while it loads, or after it fails.** `total` is 0
  in both cases, and 0 is a wrong answer, not a missing one. The count waits for an answer.
  From Influen.
- **Escape on a dropdown inside a `<Modal>` no longer closes the whole panel.** Radix
  closes its own layer on Escape and marks the key handled, and the Modal closed as well,
  so backing out of a Select threw the panel away. The delete confirm and every popover
  inside a modal did the same. A Playwright test failed on desktop and mobile before the
  fix. Phoenix, Influen and Herbally IP have the same Modal code.
- **An empty submodule entry, `.claude/worktrees/confident-chaum-ff140c`, is gone.** An agent
  worktree was committed by accident on 5 May, so every project made from the template got
  it. `.claude/worktrees/` and `.claude/settings.local.json` are now ignored.
- **A `<Select>`, dropdown, popover or tooltip opened inside a `<Modal>` now opens on top
  of it.** The modal sat at `z-[100]` and every popper at `z-50`, so the option list painted
  behind the panel and the control looked dead. Every portalled layer now takes its z-index
  from a named ladder in `globals.css` (`--z-modal`, `--z-dialog`, `--z-popper`,
  `--z-tooltip`). A Playwright test clicks an option inside a modal and checks it is the
  topmost element. It failed before the fix, on desktop and mobile.
- **September prints as "Sep", like every other month.** Newer ICU spells it "Sept" in
  `en-GB`, and only that month. `date-utils` now cuts every short month to three letters.
- **The login route no longer passes FastAPI's raw `detail` through as the message.** On a
  422 that is a list of issues, not a sentence. A new `detailToMessage`
  (`src/lib/backend-error.ts`) turns a string, a 422 issue list or a `{ message }` object
  into words. The api-client uses it too, so a `{ message }` refusal no longer shows as
  "Request failed with status 403".
- **`<Toaster>` is mounted first, not last.** Sonner's Toaster only shows toasts raised
  after its own effect subscribes, and React runs later siblings' effects later. A toast
  raised while a page mounted went nowhere.
- **A deliberate sign-out can no longer raise "Your session has ended".** The session
  store has an `isSigningOut` flag, raised before the logout request. The plain template
  did not show this, but Influen did as soon as its logout cleared a saved store, and so
  would any project that follows rule 17 and clears things on logout.
- Four links to `docs/TEMPLATE_UPDATE_PLAN.md`, removed in the last release, now point to
  git history. The README's Variants table, which described an admin panel that does not
  exist, is gone. The README checklist named a `permissions/helpers.ts` that does not exist.
- **`ncube startdomain` writes code that passes lint and follows the rules.** Its output
  used to fail `npm run lint` on the first run (a `toLocaleDateString()`), and it wrote a
  Zustand store, a raw `<button>`, a shadcn `Dialog` with no unsaved-work guard and plain
  `useMutation`. Nothing noticed, because nothing ran it. See Changed for what it writes now.
- **`ncube remove` no longer leaves dead links.** Removing permissions, reference pickers or
  DataView deleted the rule doc but left up to four links into it. Those links now become
  plain text marked as removed.
- **The README said a failed refresh redirects to `/login`.** It shows the session-expired
  dialog, and has since 0.2.0. The README also described the old generator's output and
  the removed `create` command.
- **Rules 04, 11 and 15 still sent errors through `handleError` and `toast.error`.**
  `notify.fromError` replaced both in this release, and ESLint blocks `toast`. Rule 06 still
  listed the deleted role colours.
- **Five re-check commands in the rule docs were wrong.** Rule 15's navigation check was
  missing a quote, so it never ran. Rule 17's manifest check checked nothing. Rules 04, 06
  and 15 each had one that flagged code that was fine.

### Changed

- **The defaults are India.** `DEFAULT_TIME_ZONE` is `"Asia/Kolkata"` (was `"UTC"`), times
  are 12-hour by default, and `NUMBER_LOCALE` is `"en-IN"` (was `"en-GB"`), so amounts group
  as ₹12,75,000. New `DEFAULT_CURRENCY = "INR"` in `@/lib/numeric`. Influen inherited UTC and
  every time on screen read 5.5 hours behind. Both projects switched the locale by hand.
  For a project outside India, change the three constants once.
- **`ncube startdomain` is rewritten.** It writes a DataView list, a `<Modal>` with `isDirty`
  and view/edit modes, a react-hook-form + zod form, a delete button with a confirm, a
  query-key factory, `useBlockingMutation` with invalidation inside the `mutationFn`, and
  `asEnum` and `formToPayload` in the transformer. It registers the sidebar item, the route
  and the permission keys itself, and prints the lines to add by hand if a file no longer
  matches. Folders, route and API path are plural (`categories`), like the backend's routes.
  `--plural` handles names like Person. If you removed permissions or the blocking overlay,
  it writes code without them. It stops before writing anything if the module exists.
- **The mock backend moved from `e2e/fixtures/` to `scripts/mock-api.mjs`**, because
  `dev:mock` uses it too. Otherwise `ncube remove e2e`, which `remove numeric` and
  `remove data-view` need first, would have deleted it.
- **CI no longer runs the Playwright suite.** Run `npm run test:e2e` on your machine before
  a PR, as Influen and Herbally IP already do. CI now also runs `check:docs` and
  `test:generator`.
- **`npm run type-check` covers the test files.** `tsconfig.json` left out `*.test.ts`, a
  leftover from when Node's own runner ran them. Vitest does not check types, so nothing
  did. All seven pass. A project that merges this may find type errors in its own tests.
- `config.ts` lost its Settings, Users and Access Control sidebar items. Those pages do not
  exist, so the links went to a 404.
- The README is rewritten: one quick start, a table of what to change for a new project,
  and no legacy sections.

- **Toasts go through `notify` (`@/lib/toast`).** ESLint blocks importing `toast` from
  sonner. Errors stay 8 seconds and successes 4, and a retried write replaces its last
  error instead of stacking three. The auth hooks, the bulk-action bar and `startdomain`'s
  output use it. A bulk run that skipped rows is now a warning, not a green success.
  Ported from Influen.
- **The `<Modal>` panel is a dialog to a screen reader**, named by its title. Only the
  discard prompt had a role before.
- **ESLint holds the design rules.** No raw Tailwind palette, hex or hand-picked colour in a
  class name. No size in square brackets outside the folders that build parts. No raw
  `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>` or `<table>` in feature code.
  No other icon set or UI kit, Radix only through `components/ui`, fonts only in the root
  layout. "Zero raw palette" used to be only written down. Ported from Herbally IP, with its
  own type scale left out.
- **`ROLE_COLORS` is deleted.** It held four raw-palette strings and nothing used it, in the
  template or in any project built from it.
- **CLAUDE.md's 23-item anti-patterns list is now a short index.** Each item repeated a rule
  in its own section. Influen made the same cut.
- **`/` is a public home page, not a redirect to `/dashboard`.** See Added.
  `ncube remove site` puts the redirect back, in `next.config.ts`.
- **Query, toasts, the loading overlay and the session dialog left the root layout.** They
  are in `<AppProviders>` (`components/providers/app-providers.tsx`), which the `(auth)` and
  `(dashboard)` layouts mount. The root layout keeps fonts, metadata and the theme. On a
  production build the home page loads 181KB of script gzipped, against 214KB with them in
  the root layout. One catch: a toast raised just before sign-in or sign-out moves you
  between groups is lost with the old toaster. Say it on the page you land on.
- **A `daterange` filter now needs `fromKey` and `toKey`**, the backend params its two
  halves go to. Before, the joined `"from|to"` string went to the backend under `key`, and
  page code had to split it. Existing code fails to type-check until you add the two keys
  and pass `filters` to `useDataView`, and then the manual split can go.
- **`ncube remove` skips an edit to a file another removed part already deleted.**
  `reference` edits the DataView files, and `data-view` deletes them, so either order now
  works. A file that is missing for any other reason still stops the command.
- **`QueryProvider` keeps one query client per browser tab**, and a new one per request on
  the server. With a client per mount, the split above threw away the `/me` that sign-in
  fetches ahead, and the dashboard mounted with no user and fetched it again. Influen split its providers that way and has this bug. A Playwright test
  counts the `/me` calls. It failed before this change.

### Added

- **`npm run dev:mock`** runs the app against a fake backend that accepts any login, so
  you can open the app before the real backend exists. Ported from Herbally IP.
- **`npm run test:generator`** runs `startdomain` in throwaway copies of the project, with
  and without permissions and the blocking overlay, then type-checks and lints the result.
- **`npm run check:docs`** fails on a dead markdown link or a rule with no "Last verified"
  stamp, and warns about stamps older than 30 days. Ported from Influen.
- **A Claude Code hook** (`.claude/settings.json`, `scripts/claude-lint-hook.mjs`) lints
  every file Claude edits and hands the errors straight back. Ported from Herbally IP.
- **`<Modal placement="center">`** opens in the middle of a laptop screen, for starting
  something new. A phone still gets the bottom sheet. From Herbally IP, without its styling.
- **`useLastOpenValue`** (`@/lib/forms`) keeps a closing panel showing its record while it
  slides out, for a wrapper that reads the record before rendering `<Modal>`. From Influen.
- **Date helpers.** `formatTimeLeft` ("3 days left"), `formatCountdown` ("15:00") and the
  `datetime-local` pair `instantFromZonedInput` / `zonedInputValue` from Influen.
  `formatBusinessDayMonth` ("25 Sep") and `formatBusinessDateLong` ("Thursday, 24
  September") from Herbally IP.
- **`formatMoneyShort`** (`@/lib/numeric`): ₹8.21L and ₹1.25Cr for a tile with no room.
  From Herbally IP, with its minus sign moved before the ₹ above a lakh.
- **A design page at `/dashboard/design`** shows every shared part in its common states:
  colours, type, buttons, fields, status tones, data, toasts and dialogs. It uses only
  parts `ncube remove` cannot take out. Not in the sidebar. The idea is Herbally IP's, the
  page is new.
- **A `build-ui` skill for Claude Code** (`.claude/skills/build-ui/`) sends Claude to the
  design page and the parts before it builds a screen. Rewritten from Herbally IP's.
- **A public site, `app/(site)`**, for pages anyone can read without signing in. It has a
  plain header with a "Sign in" link, a footer and a placeholder home page, and mounts no
  providers. Influen and Herbally IP both added one. `node ncube.js remove site` takes it
  out, the eighth removable part.
- **DataView filters from Influen**: `multiselect`, `reference` (searched on the server,
  from a rule 13 options feed), `numberrange` (with one-click bands) and `boolean` (Any,
  Yes, No), beside `select` and `daterange`. Past four filters the Filters button opens a
  panel that drafts and applies in one URL write, and asks before throwing a draft away.
  Applied filters show as pills, each removable. A filter can take a `group` heading and a
  `hint` line. Influen's 180-line control is split into one small component per type, and
  its card layout, arrival defaults and filter search are left out (rule 07 §4 says why).
- **Two sort options can share a field**, for "Newest first" and "Oldest first", by
  setting `order`. They used to share one React key.
- **A command palette.** Ctrl+K (⌘K on a Mac), or the search button in the sidebar or the
  phone's top bar. It lists the sidebar's pages after the permission filter, and switches
  the theme. Herbally IP's, with Influen's capture-phase shortcut, so it opens even from
  inside a search box. `cmdk` was already a dependency.
- **The sign-in pages are `noindex`**, set once in the `(auth)` layout, so a search for
  the product never lands on a login form.

### Removed

- **`ncube create` and its `--variant` flag.** Deprecated since May 2026. Use GitHub's
  "Use this template" and `ncube init`.

---

## [0.2.0] — 2026-08-19

Rebuilt most of the shared infrastructure from a production app this template seeded,
and fixed two things that had never worked. The plan behind it, with the reasoning and
what was deliberately left behind, was removed once the work was done. Read it with
`git show 7086b93:docs/TEMPLATE_UPDATE_PLAN.md`.

### Fixed

- **Authenticated API calls now work.** They never did. `api-client` built browser URLs
  against `NEXT_PUBLIC_API_URL`, so every call went cross-origin to the backend while the
  httpOnly cookies sat on the Next origin — they never travelled. Meanwhile `proxy.ts`
  answered `/api/v1/*` with `NextResponse.next()`, but the app has no such route, so it
  returned a 404 HTML page and the backend was never contacted. Browser requests are now
  same-origin, and the proxy rewrites to the backend after attaching the token.
- **The proxy strips six spoofable hop headers** (`x-forwarded-for`, `x-real-ip` and
  friends) before forwarding. A browser can set them, and a backend reads them for rate
  limits and the audit trail.
- **`src/components/ui/` is now committed.** It used to be fetched from the shadcn registry
  by `ncube setup`, so a fresh clone failed `type-check` and `build` on ~25 missing modules
  and CI was red. `ncube setup` still works as a refresh.
- **`Permission` is a strict union again.** The `| string` in it collapsed the type to plain
  `string`, so a mistyped key compiled and returned `false` for every non-superuser — a
  silently missing button.
- **Modals now unmount.** framer-motion's `onAnimationComplete` does not fire in this setup,
  so every panel slid out of view and then stayed in the DOM. Unmount runs off a timer that
  shares one duration with the animation, and an e2e test now guards it.
- **Form labels are associated with their controls.** `<Field>` rendered a label with no
  `htmlFor`, so clicking it did nothing and a screen reader announced "edit text" with no
  name. It now wires `id`, `aria-invalid` and `aria-describedby`, honouring a control's own
  id when it has one.
- **`usePermission` takes `Permission`, not `string`.** The parameter type undid the strict
  union: a mistyped key compiled and returned false for everyone, so the button simply went
  missing.
- **`useLogin` primes the `/me` cache instead of invalidating it.** Nothing observes that
  query on the login page, so invalidation fetched nothing and the dashboard mounted with an
  empty sidebar. `useLogout` is a blocking mutation now, so it cannot be double-clicked.
- **`lint` runs clean.** `next lint` was removed in Next 16; the script is now `eslint .` on
  a flat config, and the 28 problems it surfaced are fixed rather than baselined.

### Added

- **DataView** (`@/components/data-view`) — the list system. URL-synced search, filters,
  sort and paging; server-driven; bulk actions; sortable headers; row selection. Four
  explicit display states, including an **error slot with retry** and a real **empty state**.
- **`<Modal>`** (`@/components/ui/modal`) — side panel on desktop, bottom sheet on mobile,
  with tabs, view↔edit mode, and an **unsaved-work guard**. Companions in `@/lib/forms`:
  `isFormDirty` and `useResetOnOpen`.
- **`@/lib/numeric`** — money and quantities as decimal strings on big.js, with one pinned
  locale.
- **`@/lib/date-utils` rewritten** plus **`@/lib/timezone`** — instants and business dates
  are different things, and the output format is fixed so it cannot be misread as mm/dd/yyyy.
- **`@/lib/reference` + `<ReferencePicker>`** — ungated dropdown feeds. Fixes the shape where
  a picker fed by a gated module list leaves a required field silently empty for anyone who
  may use the form but not browse the register.
- **Four error boundaries** — `app/error.tsx`, `global-error.tsx`, `not-found.tsx`, and
  `(dashboard)/dashboard/error.tsx`, which keeps the shell alive when one page crashes.
- **A session-expiry dialog** instead of a hard redirect from the api-client, which used to
  throw away anything half-typed.
- **Security headers** in `next.config.ts` — CSP, nosniff, frame options, referrer and
  permissions policy, COOP, and HSTS in production.
- **ESLint rules** that block `toLocale*String()`, `toISOString().slice(0,10)` and raw
  `Intl.NumberFormat` at error level. Only ESLint catches these.
- **Two test layers.** `npm test` is Vitest + Testing Library (jsdom) for pure modules and
  component logic — 36 tests, about a second. `npm run test:e2e` is Playwright across desktop
  and mobile viewports — 40 tests, covering what jsdom cannot see: that a modal actually
  leaves the DOM after closing, that the table becomes cards on a phone, that an
  authenticated request really reaches the backend. It starts its own mock API, so it runs
  with no backend.
- **`--success` / `--warning` / `--info` tokens** in both themes, plus `<StatusBadge>`,
  `<PageHeader>`, `<PageLayout>`, `<Field>` and `<DetailRow>`.
- **`node ncube.js remove <feature>`** — strips an optional subsystem cleanly: files, barrel
  exports, imports, dependencies and its rule doc, then type-checks and reports honestly.
  Seven are removable: permissions, numeric, reference, blocking-loading, data-view,
  dark-mode and the e2e layer. `docs/OPTIONAL_PARTS.md` is generated from the same manifest,
  so the two cannot drift.
- **Installable as a PWA** — manifest, icons (including a full-bleed maskable one),
  theme-color and `viewport-fit: cover`. **No service worker**, deliberately:
  `docs/rules/17-pwa-and-offline.md` explains why, and what to do when a project needs
  offline.
- **`CLAUDE.md`** and **`docs/rules/`** — the conventions as a guardrail, and one file per
  rule behind it.
- Mobile card layout in `DataTable`, nav grouping in the sidebar, `useOlderPages`,
  `usePrefersReducedMotion`, `withAuthRetry`, `downloadApiFile`, `logger`, `ifMatch`.

### Changed

- **Docs reorganised.** `FRONTEND_ARCHITECTURE_GUIDE_V2.md` → `docs/FRONTEND_ARCHITECTURE_GUIDE_V3.md`,
  rewritten as a narrative that links to `docs/rules/` rather than restating every rule.
- `useMediaQuery` uses `useSyncExternalStore`, so a desktop no longer flashes the mobile
  layout on first paint.
- `useTabState` reads `useSearchParams` and holds no local state — the URL is the only
  source of truth.
- `NavLinks` moved out of `DashboardShell`'s render; it was remounting the whole nav on
  every render.
- The `Toaster` is the theme-aware shadcn wrapper.
- CI runs type-check, lint, test and build.
- Node 22 in CI.

### Removed

- **`formatCurrency` and `formatNumber`** from `lib/utils.ts`. Both took a `locale` argument
  and did float maths on money. Use `@/lib/numeric`.
- **`store.ts` is no longer generated** per domain. List state lives in the URL; a store for
  it is a second source of truth the URL immediately contradicts.
- **`FRONTEND_LLM_PROMPT.md`.** It was a third copy of the same rules, kept in step by hand.
  `CLAUDE.md` is what an AI assistant reads.

---

## [0.1.0] — 2026-05-04

### 🎉 Initial Template Release

Production-ready Next.js 15 frontend template extracted and standardized from
internal Hybrid Interactive projects.

#### Included Infrastructure
- **`lib/auth/`** — BFF auth pattern: httpOnly cookies, login/me/refresh/logout BFF route handlers, `useMe` + `useLogin` + `useLogout` hooks
- **`lib/permissions/`** — Built-in RBAC: 4 default roles (`super_admin`, `admin`, `member`, `viewer`), `usePermission()` / `useFilteredNavItems()` hooks
- **`lib/loading/`** — Centralized blocking loading system: `useBlockingMutation`, `GlobalLoadingOverlay`, token-based concurrent tracking
- **`lib/api-client.ts`** — Stateless singleton HTTP client: 401 auto-refresh with deduplication, FastAPI 422 error flattening, typed `get/post/patch/put/delete/upload`
- **`components/layout/`** — `DashboardShell`: collapsible sidebar (desktop) + Sheet-based mobile nav, user dropdown, permission-gated nav items
- **`components/shared/`** — Generic `DataTable`, `StatsCard`, `lazy.tsx` registry
- **`proxy.ts`** — Route protection + API proxy auth injection
- **`ncube.js`** — CLI scaffolding tool (mirrors `fcube.py`)

#### Base Roles
- `super_admin` — Bypasses all permission checks
- `admin` — Full operational access
- `member` — Create + edit content
- `viewer` — Read-only

#### Tech Stack
- Next.js 15 (App Router, Turbopack), React 19, TypeScript 5
- Tailwind CSS v4 (CSS-native, no config file), shadcn/ui
- TanStack Query v5, Zustand v5
- React Hook Form v7 + Zod v3, Sonner v2, Framer Motion v12

#### CLI (`ncube.js`)
- `node ncube.js startdomain <Name>` — scaffold a complete feature domain
- `node ncube.js listdomains` — list existing domains
- `node ncube.js setup` — install shadcn/ui components
- `node ncube.js create <name> --variant base|rbac|full` — bootstrap a new project
- `node ncube.js bump patch|minor|major` — bump version + add changelog entry

---

<!-- ── RELEASE TEMPLATE ──────────────────────────────────────────────────────
Copy this block for each new release. Run `node ncube.js bump <patch|minor|major>`
to have it inserted automatically.

## [X.Y.Z] — YYYY-MM-DD

### Added
-

### Changed
-

### Fixed
-

### Removed
-
─────────────────────────────────────────────────────────────────────────── -->
