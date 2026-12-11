import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * The seven tones every status in the app maps onto.
 *
 * Deliberately few, and deliberately not domain names. A module maps its own
 * statuses onto these in a small helper (`roomStatusTone(status)`). That way a
 * status pill looks the same everywhere, and adding an eighth tone is a decision
 * someone has to make on purpose rather than by reflex.
 *
 * `upcoming` is the one added for this app. The room board needs five colours
 * that can't be confused, and "booked for later" is its own meaning. The house
 * mapping for the SOW's statuses is in docs/rules/18-design-system.md.
 * `danger` means something is wrong. "Cancelled" is `neutral`, not `danger`.
 */
export type StatusTone =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "upcoming"
  | "brand";

const toneClasses: Record<StatusTone, string> = {
  neutral: "bg-muted text-muted-foreground",
  success: "bg-success/10 text-success",
  warning: "bg-warning/12 text-warning",
  danger: "bg-destructive/10 text-destructive",
  info: "bg-info/10 text-info",
  upcoming: "bg-upcoming/10 text-upcoming",
  brand: "bg-primary/10 text-primary",
};

/**
 * The solid colour for each tone, for the few places that fill a shape rather
 * than tint text: the dot beside a KPI label and the bar of a `<Meter>`.
 * `warning` fills with `waiting`, the bright turmeric. `warning` itself is the
 * darker shade that is safe for text.
 */
export const TONE_FILL: Record<StatusTone, string> = {
  neutral: "bg-muted-foreground",
  success: "bg-success",
  warning: "bg-waiting",
  danger: "bg-destructive",
  info: "bg-info",
  upcoming: "bg-upcoming",
  brand: "bg-primary",
};

interface StatusBadgeProps {
  /** Sentence case: "Awaiting approval", not "AWAITING APPROVAL". */
  label: string;
  tone?: StatusTone;
  className?: string;
}

/** A soft pill with a dot. The colour sits in the dot and the text, never a solid block. */
export function StatusBadge({ label, tone = "neutral", className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 gap-1.5 border-transparent pr-2.5 pl-2 text-label font-semibold inset-ring inset-ring-current/15 transition-colors duration-160",
        toneClasses[tone],
        className,
      )}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
      {label}
    </Badge>
  );
}
