import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TONE_FILL, type StatusTone } from "@/components/ui/status-badge";
import { Meter } from "../meter";

interface StatsCardProps {
  /** Sentence case: "Occupied", "Expected daily billing". */
  title: string;
  /** Already formatted. Money goes through formatMoney first. */
  value: string | number;
  description?: string;
  /**
   * A dot beside the label, in a status tone, so the tile and the list it counts
   * agree on colour. The number itself always stays ink.
   */
  tone?: StatusTone;
  icon?: LucideIcon;
  trend?: {
    value: number;
    label?: string;
  };
  /** 0 to 100. Draws a thin bar under the number, like a target reached. */
  meter?: number;
  isLoading?: boolean;
  className?: string;
}

/** A KPI tile: a quiet label, one big number, one line under it. */
export function StatsCard({
  title,
  value,
  description,
  tone,
  icon: Icon,
  trend,
  meter,
  isLoading,
  className,
}: StatsCardProps) {
  if (isLoading) return <StatsCardSkeleton className={className} />;

  return (
    <Card className={cn("gap-2 px-5 py-4 transition-[translate,box-shadow] duration-220 ease-standard hover:-translate-y-0.5 hover:shadow-lift", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="flex min-w-0 items-center gap-2 text-label text-muted-foreground">
          {tone && <span aria-hidden className={cn("size-2 shrink-0 rounded-full", TONE_FILL[tone])} />}
          <span className="truncate">{title}</span>
        </p>
        {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" />}
      </div>
      <p className="truncate font-display text-kpi tabular-nums text-foreground">{value}</p>
      {meter !== undefined && <Meter value={meter} label={title} tone={tone ?? "brand"} />}
      {(description || trend) && (
        <p className="flex items-center gap-1 text-small text-muted-foreground">
          {trend && <TrendText value={trend.value} />}
          {description}
        </p>
      )}
    </Card>
  );
}

function TrendText({ value }: { value: number }) {
  const rising = value >= 0;
  return (
    <span className={cn("font-medium tabular-nums", rising ? "text-success" : "text-destructive")}>
      {rising ? "+" : ""}
      {value}%
    </span>
  );
}

function StatsCardSkeleton({ className }: { className?: string }) {
  return (
    <Card className={cn("gap-3 px-5 py-4", className)}>
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="h-7 w-16" />
      <Skeleton className="h-3 w-32" />
    </Card>
  );
}
