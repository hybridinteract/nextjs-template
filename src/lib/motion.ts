/**
 * Timing values for Motion (`motion/react`).
 *
 * They mirror the CSS side in globals.css: the four durations (duration-100,
 * duration-160, duration-220, duration-320), `ease-standard` and `ease-spring`.
 * A CSS transition and a Motion animation should feel like the same app, so
 * change both together. See docs/rules/18-design-system.md.
 */

/** Seconds, because Motion takes seconds. */
export const DURATION = {
  /** Press and hover. */
  fast: 0.1,
  /** Menus, tooltips, a pill changing colour. */
  quick: 0.16,
  /** A card or a tab's content arriving. */
  base: 0.22,
  /** Large panels: the modal and the bottom sheet. A page arriving too, in CSS (`page-in`). */
  slow: 0.32,
} as const;

export const EASE_STANDARD: [number, number, number, number] = [0.2, 0.8, 0.2, 1];

/** Overshoots a little, then settles: for what you press or what lands. */
export const EASE_SPRING: [number, number, number, number] = [0.3, 1.2, 0.45, 1];

/** For something that lands and settles, like the bulk action bar. */
export const SPRING_SETTLE = { type: "spring", stiffness: 420, damping: 26 } as const;
