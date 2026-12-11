"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Column } from "@/components/shared/data-table";

/**
 * Which columns someone hid or froze on one table. Kept in this browser, not in
 * the URL: it is how one person likes to see the list, not something to share
 * by link like a filter. Only column keys are stored, never row data.
 */
export interface ColumnPrefs {
  hidden: string[];
  frozen: string[];
}

const STORAGE_PREFIX = "table-columns:";

export function columnId<T>(column: Column<T>): string {
  return String(column.key);
}

/** A column with no header is the row's actions. It is always shown and never frozen. */
export function isAdjustable<T>(column: Column<T>): boolean {
  return column.header.trim() !== "";
}

export function canHide<T>(column: Column<T>): boolean {
  return isAdjustable(column) && column.hideable !== false;
}

/** How the page set the table up: nothing hidden, and the columns marked `freeze` frozen. */
export function defaultPrefs<T>(columns: Column<T>[]): ColumnPrefs {
  const frozen = columns.filter((column) => column.freeze && isAdjustable(column)).map(columnId);
  return { hidden: [], frozen };
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/**
 * The saved choice, or null when there is none. A saved value that isn't
 * readable (edited by hand, or from an older shape) also counts as none: the
 * table shows as the page set it, and the next change writes over it. Showing
 * every column is a safe answer, and there is nobody to tell.
 */
export function parsePrefs(raw: string | null): ColumnPrefs | null {
  if (raw === null) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null) return null;
  const { hidden, frozen } = value as Record<string, unknown>;
  if (!isStringList(hidden) || !isStringList(frozen)) return null;
  return { hidden, frozen };
}

/**
 * The columns to draw, in the page's order with the hidden ones left out, and
 * which of those are frozen. A hidden column is never frozen. DataTable moves
 * the frozen ones to the left edge, on the laptop table only.
 */
export function arrangeColumns<T>(columns: Column<T>[], prefs: ColumnPrefs) {
  const hidden = new Set(prefs.hidden);
  const shown = columns.filter((column) => !(canHide(column) && hidden.has(columnId(column))));
  const frozenWanted = new Set(prefs.frozen);
  const frozen = shown.filter((column) => isAdjustable(column) && frozenWanted.has(columnId(column)));
  return { columns: shown, frozenKeys: new Set(frozen.map(columnId)) };
}

export function toggleKey(list: string[], key: string): string[] {
  return list.includes(key) ? list.filter((item) => item !== key) : [...list, key];
}

// Storage can be blocked (a private window, a locked-down office PC). Then the
// choice holds for this visit only. `thisVisit` is checked first, so a choice
// made while storage refuses still shows.
const thisVisit = new Map<string, string | null>();
const listeners = new Set<() => void>();

function readRaw(key: string): string | null {
  if (thisVisit.has(key)) return thisVisit.get(key) ?? null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, raw: string | null) {
  thisVisit.set(key, raw);
  try {
    if (raw === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, raw);
  } catch {
    // Blocked storage: kept for this visit only, see above.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * One table's hidden and frozen columns, saved per browser. `tableKey` names
 * the table: DataView passes its page's path and its namespace.
 *
 * The server and the first paint use the page's defaults, then the saved
 * choice applies. Reading storage during the first render would make the
 * server's HTML and the browser's disagree.
 */
export function useColumnPrefs<T>(tableKey: string, columns: Column<T>[]) {
  const storageKey = `${STORAGE_PREFIX}${tableKey}`;
  const raw = useSyncExternalStore(subscribe, () => readRaw(storageKey), () => null);
  const saved = useMemo(() => parsePrefs(raw), [raw]);
  const prefs = saved ?? defaultPrefs(columns);
  const save = (next: ColumnPrefs) => writeRaw(storageKey, JSON.stringify(next));

  return {
    prefs,
    /** True once someone changed it, so Reset has something to undo. */
    changed: saved !== null,
    toggleHidden: (key: string) => save({ ...prefs, hidden: toggleKey(prefs.hidden, key) }),
    toggleFrozen: (key: string) => save({ ...prefs, frozen: toggleKey(prefs.frozen, key) }),
    reset: () => writeRaw(storageKey, null),
  };
}
