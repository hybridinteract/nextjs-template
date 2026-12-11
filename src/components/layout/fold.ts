/**
 * For anything in the sidebar with no room when the rail folds: a label, a
 * count, a chevron. It fades instead of disappearing, and the fold runs in two
 * beats so no text ever slides:
 *
 * - Folding: labels fade out in 100ms, then the rail narrows (it waits 100ms).
 * - Opening: the rail widens, then labels fade back in once it is nearly
 *   there (they wait 200ms).
 *
 * `display: none` here is what made the menu jump: every label vanished on
 * the first frame, the headings collapsed, and the icons leapt to the middle.
 * The rule that goes with it: nothing in the rail may change position when it
 * folds. Icons sit at a fixed distance from the left edge, chosen so they land
 * in the middle of the folded rail.
 */
export const FOLD_FADE =
  "transition-opacity duration-160 ease-standard delay-200 sidebar-folded:pointer-events-none sidebar-folded:opacity-0 sidebar-folded:duration-100 sidebar-folded:delay-0";

/** For what appears only when folded: the rules between groups, the counts on icons. */
export const FOLD_APPEAR =
  "opacity-0 transition-opacity duration-160 ease-standard sidebar-folded:opacity-100 sidebar-folded:delay-200";
