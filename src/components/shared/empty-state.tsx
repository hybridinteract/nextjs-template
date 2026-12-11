import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  /** A lucide icon, or a menu item's own icon. */
  icon?: ComponentType<{ className?: string }>;
  /** What is missing, plainly: "No customers yet". */
  title: string;
  /** What will fill it, or what to do: "Customers you add show up here." */
  description?: string;
  /** Usually one `<Button size="sm">` that makes the first record. */
  action?: ReactNode;
  className?: string;
}

/**
 * The look of "nothing here yet". Pass it to `<DataView emptyState>`, or use it
 * inside any card that can be empty. A filter that matches nothing is not this.
 * DataView shows its own "no results" row for that.
 */
export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-12 text-center", className)}>
      {Icon && (
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary inset-ring inset-ring-primary/15">
          <Icon className="size-6" />
        </div>
      )}
      <div className="space-y-1">
        <p className="font-display text-section text-foreground">{title}</p>
        {description && <p className="mx-auto max-w-sm text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
