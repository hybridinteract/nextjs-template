"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp, ChevronsUpDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useFrozenOffsets } from "./use-frozen-offsets";

export interface Column<T> {
  key: keyof T | string;
  header: string;
  cell?: (row: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  /** When true, the header becomes a click-to-sort button. */
  sortable?: boolean;
  /** Backend sort field for this column. Defaults to `key` when omitted. */
  sortKey?: string;
  /**
   * On the mobile card layout (below `md`), render this column as the card's
   * title (large, no label) instead of a labelled field. Defaults to the first
   * column when no column opts in.
   */
  mobilePrimary?: boolean;
  /** Omit this column from the mobile card layout (e.g. row-action menus). */
  mobileHidden?: boolean;
  /** Override the field label shown in the mobile card (defaults to `header`). */
  mobileLabel?: string;
  /**
   * Frozen by default: it stays at the left edge while the table scrolls
   * sideways. Someone can unfreeze it, or freeze others, from DataView's
   * Columns button. Usually the record's name. Phones show cards, so it does
   * nothing there.
   */
  freeze?: boolean;
  /** False keeps the column on screen: the Columns button can't hide it. Every column with a header can be hidden otherwise. */
  hideable?: boolean;
}

export interface SortState {
  field: string | null;
  order: "asc" | "desc";
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
  loadingRows?: number;
  className?: string;
  onRowClick?: (row: T) => void;
  /** Current sort state — drives the header indicators. */
  sort?: SortState;
  /** Called with the column's sortKey when a sortable header is clicked. */
  onSortChange?: (field: string) => void;

  // ── row selection (optional — all no-ops when omitted) ──
  /** When true, renders a leading checkbox column for bulk selection. */
  selectable?: boolean;
  /** Ids (from {@link keyExtractor}) currently selected. */
  selectedIds?: Set<string>;
  /** Toggle a single row's selection by its key. */
  onToggleRow?: (id: string) => void;
  /** Toggle all rows on the current page. */
  onToggleAll?: () => void;
  /** All rows on the page are selected. */
  allSelected?: boolean;
  /** Some but not all rows on the page are selected (drives the header's indeterminate state). */
  someSelected?: boolean;
  /**
   * The keys of the columns to keep at the left edge while the table scrolls
   * sideways. The laptop table draws them first, in their own order, since a
   * frozen column further right would stick over the ones before it. The cards
   * keep the page's order, so a phone's card title never changes. The
   * selection column sticks with them.
   */
  frozenKeys?: Set<string>;
}

/** What a frozen cell needs: it sticks at its offset, and the last one draws the edge. See globals.css. */
function frozenCell(isFrozen: boolean, left: number | undefined, isEdge: boolean) {
  if (!isFrozen) return {};
  return {
    "data-frozen": "",
    "data-frozen-edge": isEdge ? "" : undefined,
    style: { left: left ?? 0 },
  };
}

/** Render a column's value for a row, honouring a custom `cell` renderer. */
function renderCell<T>(col: Column<T>, row: T): React.ReactNode {
  if (col.cell) return col.cell(row);
  return String((row as Record<string, unknown>)[col.key as string] ?? "—");
}

export function DataTable<T>({
  columns,
  data,
  isLoading,
  keyExtractor,
  emptyMessage = "No results found.",
  loadingRows = 5,
  className,
  onRowClick,
  sort,
  onSortChange,
  selectable,
  selectedIds,
  onToggleRow,
  onToggleAll,
  allSelected,
  someSelected,
  frozenKeys,
}: DataTableProps<T>) {
  const totalCols = columns.length + (selectable ? 1 : 0);
  const isFrozenCol = (col: Column<T>) => frozenKeys?.has(String(col.key)) ?? false;
  const tableColumns = [...columns.filter(isFrozenCol), ...columns.filter((col) => !isFrozenCol(col))];
  const frozenList = tableColumns.filter(isFrozenCol).map((col) => String(col.key));
  const { offsets, headRef, selectHead } = useFrozenOffsets(frozenList, Boolean(selectable));
  const anyFrozen = frozenList.length > 0;
  const edgeKey = frozenList.at(-1);
  const frozenAt = (key: string) => frozenCell(frozenList.includes(key), offsets[key], key === edgeKey);
  // The tick box sticks too when columns are frozen, or rows would scroll out
  // from under their own tick box.
  const selectFrozen = frozenCell(anyFrozen, 0, false);
  const stuck = (key: string) => (frozenList.includes(key) ? "sticky z-10" : undefined);

  // Rows that replace the skeleton rise in, the way a page does. Rows already cached when
  // the table mounts came with the page's own rise, so they don't rise twice. The class
  // stays once added, so a search or a new page of the list swaps rows in place.
  const [waitedForRows] = useState(Boolean(isLoading));
  const arrival = waitedForRows && !isLoading ? "animate-rise" : undefined;

  // Mobile card layout: title column, labelled fields, and (separately) any
  // header-less action columns — those are row menus/buttons, kept in a footer
  // so they stay reachable without an empty label above them.
  const primaryCol = columns.find((c) => c.mobilePrimary) ?? columns[0];
  const cardCandidates = columns.filter((c) => c !== primaryCol && !c.mobileHidden);
  const cardActions = cardCandidates.filter((c) => (c.header ?? "").trim() === "");
  const cardFields = cardCandidates.filter((c) => (c.header ?? "").trim() !== "");

  return (
    <>
      {/* ── Mobile: stacked cards (no horizontal scroll) ── */}
      <div className={cn("space-y-2 md:hidden", arrival)}>
        {isLoading ? (
          Array.from({ length: loadingRows }).map((_, i) => (
            <div key={i} className="rounded-xl border bg-card p-4 shadow-card">
              <Skeleton className="h-4 w-1/2" />
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
              </div>
            </div>
          ))
        ) : data.length === 0 ? (
          <div className="rounded-xl border bg-card py-12 text-center text-sm text-muted-foreground shadow-card">
            {emptyMessage}
          </div>
        ) : (
          data.map((row) => {
            const id = keyExtractor(row);
            const isSelected = selectedIds?.has(id) ?? false;
            return (
              <div
                key={id}
                data-state={isSelected ? "selected" : undefined}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "rounded-xl border bg-card p-4 shadow-card transition-colors duration-100",
                  onRowClick && "cursor-pointer active:bg-muted/50",
                  isSelected && "border-primary/40 bg-muted/40",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 text-sm font-semibold text-foreground">
                    {primaryCol ? renderCell(primaryCol, row) : null}
                  </div>
                  {selectable ? (
                    <div className="shrink-0 pt-0.5" onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => onToggleRow?.(id)}
                        aria-label="Select row"
                      />
                    </div>
                  ) : (
                    onRowClick && (
                      <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    )
                  )}
                </div>

                {cardFields.length > 0 && (
                  <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2">
                    {cardFields.map((col) => (
                      <div key={String(col.key)} className="min-w-0">
                        <dt className="text-label text-muted-foreground">
                          {col.mobileLabel ?? col.header}
                        </dt>
                        <dd className="mt-0.5 min-w-0 break-words text-small text-foreground">
                          {renderCell(col, row)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {cardActions.length > 0 && (
                  <div
                    className="mt-3 flex items-center justify-end gap-2 border-t border-border/60 pt-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {cardActions.map((col) => (
                      <div key={String(col.key)}>{renderCell(col, row)}</div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ── Desktop / tablet: full table ── */}
      <div className={cn("hidden overflow-hidden rounded-xl border bg-card shadow-card md:block", className)}>
        <Table>
          <TableHeader>
            <TableRow>
              {/* min-w-10: a table squeezed narrower than its columns shrinks every
                  column to its content, and this one would drop to 28px, the box
                  touching the next column. Held at 40px it also never moves the
                  frozen columns beside it, which take a frame to catch up. */}
              {selectable && (
                <TableHead ref={selectHead} className={cn("w-10 min-w-10", anyFrozen && "sticky z-10")} {...selectFrozen}>
                  <Checkbox
                    checked={allSelected ? true : someSelected ? "indeterminate" : false}
                    onCheckedChange={() => onToggleAll?.()}
                    aria-label="Select all rows"
                  />
                </TableHead>
              )}
              {tableColumns.map((col) => {
                const sortField = col.sortKey ?? String(col.key);
                const canSort = !!col.sortable && !!onSortChange;
                const isActive = sort?.field === sortField;
                return (
                  <TableHead
                    key={String(col.key)}
                    ref={headRef(String(col.key))}
                    className={cn(col.headerClassName, stuck(String(col.key)))}
                    {...frozenAt(String(col.key))}
                    aria-sort={
                      isActive
                        ? sort?.order === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    {canSort ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(sortField)}
                        className={cn(
                          "-ml-1 inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:text-foreground",
                          isActive ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {col.header}
                        {isActive ? (
                          sort?.order === "asc" ? (
                            <ChevronUp className="size-3.5" />
                          ) : (
                            <ChevronDown className="size-3.5" />
                          )
                        ) : (
                          <ChevronsUpDown className="size-3.5 opacity-50" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>

          <TableBody className={arrival}>
            {isLoading ? (
              Array.from({ length: loadingRows }).map((_, i) => (
                <TableRow key={i}>
                  {selectable && (
                    <TableCell className={cn(anyFrozen && "sticky z-10")} {...selectFrozen}>
                      <Skeleton className="size-4" />
                    </TableCell>
                  )}
                  {tableColumns.map((col) => (
                    <TableCell key={String(col.key)} className={stuck(String(col.key))} {...frozenAt(String(col.key))}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={totalCols}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              data.map((row) => {
                const id = keyExtractor(row);
                const isSelected = selectedIds?.has(id) ?? false;
                return (
                <TableRow
                  key={id}
                  data-state={isSelected ? "selected" : undefined}
                  onClick={() => onRowClick?.(row)}
                  className={cn(onRowClick && "cursor-pointer")}
                >
                  {selectable && (
                    <TableCell
                      onClick={(e) => e.stopPropagation()}
                      className={cn(anyFrozen && "sticky z-10")}
                      {...selectFrozen}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => onToggleRow?.(id)}
                        aria-label="Select row"
                      />
                    </TableCell>
                  )}
                  {tableColumns.map((col) => (
                    <TableCell
                      key={String(col.key)}
                      className={cn(col.className, stuck(String(col.key)))}
                      {...frozenAt(String(col.key))}
                    >
                      {renderCell(col, row)}
                    </TableCell>
                  ))}
                </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
