import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  /**
   * A small line above the title. It is the branch chip's place ("Kochi only"),
   * so every page can say which branch it shows. A date line also fits here.
   */
  eyebrow?: ReactNode;
  /** Action buttons, rendered on the right. */
  children?: ReactNode;
  className?: string;
}

// The title is Fraunces, as every heading is. There is no icon beside it: the
// menu already shows which screen this is, and the serif carries the page.
//
// Below 768px the phone's top bar already says the page's name, so the title
// and its line hide there. Screen readers still get the title. With no eyebrow
// and no actions nothing is left on a phone, so the row gives up its space.
export function PageHeader({
  title,
  description,
  eyebrow,
  children,
  className,
}: PageHeaderProps) {
  const showsOnPhone = Boolean(eyebrow || children);
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        showsOnPhone ? "mb-6 sm:mb-8" : "md:mb-8",
        className,
      )}
    >
      <div className={cn("flex min-w-0 flex-1 flex-col gap-1.5", !eyebrow && "max-md:sr-only")}>
        {eyebrow && <div className="flex items-center gap-2 md:mb-1.5">{eyebrow}</div>}
        <h1 className="truncate font-display text-title text-foreground max-md:sr-only">{title}</h1>
        {/* Hidden on phones: the actions and the table matter more than the
            explanation on a 375px screen. One line only: when the screen is too
            narrow it ends in "…" and the full line shows on hover. */}
        {description && (
          <p title={description} className="hidden truncate text-sm text-muted-foreground md:block">
            {description}
          </p>
        )}
      </div>
      {children && <div className="flex shrink-0 items-center gap-2">{children}</div>}
    </div>
  );
}
