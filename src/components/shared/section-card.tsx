import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { TONE_FILL, type StatusTone } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title: string;
  description?: string;
  /**
   * Top right. Usually a link to the full list:
   * `<Button variant="link" size="sm" asChild><Link href={ROUTES.orders}>All orders <ArrowRight /></Link></Button>`
   */
  action?: ReactNode;
  /** Drops the body's padding, for a table or a list that runs edge to edge. */
  flush?: boolean;
  /** A dot of this colour before the title, for a column of one status on a board. */
  tone?: StatusTone;
  children: ReactNode;
  className?: string;
}

/**
 * A titled card: "Orders due today", "Recent activity", "Bill so far". A
 * dashboard, a record's page and the reports are built from these, so they all
 * share one header size and one padding.
 */
export function SectionCard({ title, description, action, flush, tone, children, className }: SectionCardProps) {
  return (
    <Card className={cn("gap-0 py-0", flush && "overflow-hidden", className)}>
      <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
        <div className="min-w-0">
          <h2 className={cn("font-display text-section text-foreground", tone && "flex items-center gap-2")}>
            {tone && <span aria-hidden className={cn("size-2 shrink-0 rounded-full", TONE_FILL[tone])} />}
            {title}
          </h2>
          {description && <p className="mt-0.5 text-small text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="-mr-2 shrink-0">{action}</div>}
      </header>
      <div className={cn(flush ? "border-t" : "px-5 pb-5")}>{children}</div>
    </Card>
  );
}
