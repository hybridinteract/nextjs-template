import { APP_DETAIL, APP_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

interface BrandSealProps {
  /** Used for the placeholder's letter. */
  name?: string;
  /** Light on a dark ground: the sign-in's brand panel. */
  onBrand?: boolean;
  className?: string;
}

/**
 * The logo. A placeholder: the app's first letter on a lit square of the brand
 * colour. A project replaces what is inside this one function with its own
 * logo, an <svg> sized by `className`, and nothing else changes. Size it with a
 * `size-*` class. See docs/REBRAND.md.
 */
export function BrandSeal({ name = APP_NAME, onBrand, className }: BrandSealProps) {
  const letter = name.trim().charAt(0).toUpperCase() || "A";
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-9.5 shrink-0 place-items-center rounded-xl font-display text-section",
        onBrand ? "bg-on-brand text-primary" : "bg-primary bg-primary-lit text-primary-foreground shadow-button",
        className,
      )}
    >
      {letter}
    </span>
  );
}

interface BrandMarkProps {
  name?: string;
  /** The small line under the name. */
  detail?: string;
  /** Classes for the name block, e.g. the fold fade on the rail. */
  nameClassName?: string;
  /** Light words, for a dark ground. */
  onBrand?: boolean;
  className?: string;
}

/** The logo and the name beside it. */
export function BrandMark({ name = APP_NAME, detail = APP_DETAIL, nameClassName, onBrand, className }: BrandMarkProps) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <BrandSeal name={name} onBrand={onBrand} />
      <span className={cn("grid min-w-0 leading-tight whitespace-nowrap", nameClassName)}>
        <span
          className={cn(
            "truncate font-display text-base font-semibold tracking-tight transition-colors duration-320",
            onBrand ? "text-on-brand" : "text-foreground",
          )}
        >
          {name}
        </span>
        <span
          className={cn(
            "truncate text-label font-normal transition-colors duration-320",
            onBrand ? "text-on-brand-muted" : "text-muted-foreground",
          )}
        >
          {detail}
        </span>
      </span>
    </span>
  );
}
