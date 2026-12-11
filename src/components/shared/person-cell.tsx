import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn, getInitials } from "@/lib/utils";

interface PersonCellProps {
  name: string;
  /** The line under the name: `<IdText>UH100241</IdText> · K101`, a role, a mobile. */
  detail?: ReactNode;
  /** Something on the right, usually a `<StatusBadge>`. */
  trailing?: ReactNode;
  className?: string;
}

/**
 * A person in a list or a table cell: initials, name, one line of detail.
 * Customers, leads and staff all look the same this way.
 */
export function PersonCell({ name, detail, trailing, className }: PersonCellProps) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <Avatar className="size-9">
        <AvatarFallback className="bg-primary/10 text-label font-semibold text-primary">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{name}</p>
        {detail && <div className="truncate text-small text-muted-foreground">{detail}</div>}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </div>
  );
}
