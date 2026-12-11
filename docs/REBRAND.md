# Rebranding a project

The template ships with its own look: a cool porcelain page, an indigo primary, a teal second
colour, Bricolage Grotesque headings and Geist text. It belongs to no client. A new project
changes the brand in the places below and keeps the rest of the design system as it is.

**Change the values, never the names.** Every part reads `bg-primary`, `text-brand-accent`,
`bg-brand` and so on. Keep those names and change what they hold, and every screen follows. A
new name for an old job (`bg-forest`, `text-gold`) means every part has to learn it, and the
next fix from the template won't merge.

Do it in one change, then check `/dashboard/design` in light and dark, and at phone width.
[`rules/18-design-system.md`](rules/18-design-system.md) has the rules the look follows.

---

## 1. The names

| What | Where |
|---|---|
| The app's name: sidebar, tab title, installed app, sign-in | `NEXT_PUBLIC_APP_NAME` in `.env`, or the fallback in `src/lib/brand.ts` |
| The small line under the name in the sidebar | `APP_DETAIL` in `src/lib/brand.ts` |
| The page description for search engines | `description` in `metadata`, `src/app/layout.tsx` |

## 2. The colours

All in `src/app/globals.css`, in `:root` (light) and `.dark`. **Only the lines marked
`BRAND`.** The rest is the system: status colours, tints, shadows. They usually stay.

| Token | What it is |
|---|---|
| `--background` | The page. Keep it a near-white tint of the brand hue. |
| `--primary` | Buttons, links, the picked menu item. The one strong colour. |
| `--ring`, `--sidebar-primary`, `--sidebar-ring` | Same as `--primary`. |
| `--primary-lit`, `--button-shadow` | The primary button's light from above and its rim: a step lighter and a step darker than `--primary`. |
| `--brand-accent` | The second colour, for text only: a date, money, a modal's kicker. |
| `--brand-surface` | The deep panel on the sign-in page and a dashboard's lead tile: a gradient of the brand colour, lit by itself and the accent. |
| `--on-brand`, `--brand-ring` | Text and the focus ring on that panel. |
| `--glow-1…3` | The three soft lights behind the top of the page. |
| `--rail-tint` | The sidebar glass's tint. |

Then the shadows and tints. Most of the light set's tints are one ink at a few per cent
(`oklch(0.3 0.05 270 / 5%)`, for example). Move its hue to the new brand's, so shadows and
fields aren't cool grey on a warm page.

**How to pick and check them.**

- Write colours in oklch, with the hex it came from in a comment beside it. Convert with a
  formula or a converter, never by eye.
- Every text colour must pass 4.5:1 contrast on the page, on a card and on its own tint, in
  both themes. `--primary` with white on it too, and `--on-brand` on `--brand-surface`.
- Keep the second colour's hue away from the status colours: red-orange is `destructive`,
  amber is `warning` and `waiting`, green is `success`, blue is `info`, purple is `upcoming`.
  Money in a red-ish accent reads as a loss.
- Dark mode is lifted, not inverted: a lighter `--primary` with dark text on it.

## 3. The fonts

`src/app/layout.tsx` loads three faces from `next/font/google`. Swap the faces and keep the
three variable names (`--font-sans-face`, `--font-display-face`, `--font-mono-face`), which
`globals.css` reads.

- **Text** (`sansFace`): what people read and type. Pick one with even-width digits, or money
  won't line up.
- **Headings** (`displayFace`): titles and big numbers. A serif or a grotesque both work.
- **Mono** (`monoFace`): IDs.

A heading face with heavier or lighter strokes may need the weights in the type scale moved:
`--text-title--font-weight`, `--text-greeting--font-weight` and the rest in `globals.css`. A
face with an italic can use it for emphasis in a heading. The template's has none, so emphasis
is colour.

## 4. The logo and icons

| What | Where |
|---|---|
| The logo in the sidebar and on the sign-in page | `BrandSeal` in `src/components/layout/brand-mark.tsx`. Replace what's inside that one function with an `<svg>` sized by `className`. |
| The installed app's icons | `public/icons/`, four PNGs. Replace them with the same names and sizes, and delete `scripts/generate-icons.mjs`, which draws the placeholders. |

## 5. The colours the browser uses before the page loads

These can't read the CSS, so they hold a copy of `--background`. Change them with it.

| What | Where |
|---|---|
| The browser's bar on a phone, light and dark | `themeColor` in `viewport`, `src/app/layout.tsx` |
| The installed app's splash and bar | `background_color` and `theme_color`, `src/app/manifest.ts` |

## 6. The wash

The sidebar's glass and the phone's tab bar show a slow, marbled ribbon of colour. Its colours
are in the four images in `public/wash/`: `marble-a.svg` and `marble-b.svg` for light,
`marble-a-dark.svg` and `marble-b-dark.svg` for dark. Change the `stop-color` values in each
gradient to the new brand's hues. Copy A and copy B have the same colours. Turn it up or down
with `--wash-strength` in `globals.css`.

## 7. The words on the sign-in page

`src/app/(auth)/login/page.tsx`: the heading, the line under it, the help line under the form,
and the line on the brand panel ("All your work, in one place."). Keep "Welcome back." short:
it is `text-greeting`.

## 8. Check it

```bash
npm run type-check && npm run lint && npm test && npm run build
```

Then open `/dashboard/design` and go through its pages in light, in dark and at phone
width. The colour swatches, the buttons and the cards show most of what changed.
`npm run test:e2e` checks that nothing stopped working.
