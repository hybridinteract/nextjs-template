"use client";

import { useId } from "react";
import { Columns3, Pin } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Column } from "@/components/shared/data-table";
import { canHide, columnId, isAdjustable, type ColumnPrefs } from "./use-column-prefs";

interface ColumnMenuProps<T> {
  /** Every column the page gave, in its order, before any were hidden. */
  columns: Column<T>[];
  prefs: ColumnPrefs;
  changed: boolean;
  onToggleHidden: (key: string) => void;
  onToggleFrozen: (key: string) => void;
  onReset: () => void;
}

/**
 * The Columns button: a tick to show or hide each column, and a pin to freeze
 * it at the left edge. Only on a laptop: a phone shows cards, where freezing
 * means nothing, and a hidden column is already gone from them.
 */
export function ColumnMenu<T>({ columns, prefs, changed, onToggleHidden, onToggleFrozen, onReset }: ColumnMenuProps<T>) {
  const listed = columns.filter(isAdjustable);
  const hidden = new Set(prefs.hidden);
  const frozen = new Set(prefs.frozen);
  const hiddenCount = listed.filter((column) => canHide(column) && hidden.has(columnId(column))).length;
  // The last column on screen can't go too, or the table is a row of tick boxes.
  const shownCount = listed.length - hiddenCount;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="hidden md:inline-flex">
          <Columns3 className="size-4" />
          Columns
          {hiddenCount > 0 && (
            <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-micro">
              {hiddenCount} hidden
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-[70vh] w-72 overflow-y-auto p-2">
        <p className="px-2 pt-1 pb-2 text-label font-semibold text-muted-foreground">
          Show, or pin to the left
        </p>
        <ul className="grid gap-0.5">
          {listed.map((column) => {
            const key = columnId(column);
            const isShown = !(canHide(column) && hidden.has(key));
            return (
              <ColumnRow
                key={key}
                label={column.header}
                isShown={isShown}
                isFrozen={frozen.has(key)}
                canToggleShown={canHide(column) && !(isShown && shownCount === 1)}
                onToggleHidden={() => onToggleHidden(key)}
                onToggleFrozen={() => onToggleFrozen(key)}
              />
            );
          })}
        </ul>
        {changed && (
          <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={onReset}>
            Reset to the page&apos;s columns
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

interface ColumnRowProps {
  label: string;
  isShown: boolean;
  isFrozen: boolean;
  canToggleShown: boolean;
  onToggleHidden: () => void;
  onToggleFrozen: () => void;
}

function ColumnRow({ label, isShown, isFrozen, canToggleShown, onToggleHidden, onToggleFrozen }: ColumnRowProps) {
  const id = useId();
  const pinLabel = isFrozen ? `Unpin ${label}` : `Pin ${label} to the left`;
  return (
    <li className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-muted/60">
      <Checkbox id={id} checked={isShown} disabled={!canToggleShown} onCheckedChange={onToggleHidden} />
      <Label htmlFor={id} className="min-w-0 flex-1 truncate py-1 font-normal">
        {label}
      </Label>
      {/* A hidden column has nothing to pin. */}
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={onToggleFrozen}
        disabled={!isShown}
        aria-label={pinLabel}
        aria-pressed={isFrozen}
        title={pinLabel}
        className={cn(isFrozen ? "text-primary" : "text-muted-foreground")}
      >
        <Pin className={cn(isFrozen && "fill-current")} />
      </Button>
    </li>
  );
}
