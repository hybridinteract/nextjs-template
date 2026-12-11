"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";

type Offsets = Record<string, number>;

const NO_OFFSETS: Offsets = {};

function sameOffsets(a: Offsets, b: Offsets): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

/**
 * How far from the left each frozen column sticks: the widths of the
 * selection column and the frozen columns before it, measured from their
 * header cells. Measured rather than set, so a long name widens its column
 * instead of sliding under the next one. Measured again whenever one of them
 * changes width.
 *
 * `frozenKeys` must be in the order the columns are drawn.
 */
export function useFrozenOffsets(frozenKeys: string[], selectable: boolean) {
  const heads = useRef(new Map<string, HTMLTableCellElement>());
  const selectHead = useRef<HTMLTableCellElement | null>(null);
  const [offsets, setOffsets] = useState<Offsets>({});
  const keyList = frozenKeys.join("\u0000");

  useLayoutEffect(() => {
    const keys = keyList === "" ? [] : keyList.split("\u0000");
    if (keys.length === 0) return;
    const measure = () => {
      let left = selectable ? (selectHead.current?.offsetWidth ?? 0) : 0;
      const next: Offsets = {};
      for (const key of keys) {
        next[key] = left;
        left += heads.current.get(key)?.offsetWidth ?? 0;
      }
      setOffsets((prev) => (sameOffsets(prev, next) ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const key of keys) {
      const head = heads.current.get(key);
      if (head) observer.observe(head);
    }
    if (selectable && selectHead.current) observer.observe(selectHead.current);
    return () => observer.disconnect();
  }, [keyList, selectable]);

  /** A ref callback for a column's header cell. */
  const headRef = useCallback(
    (key: string) => (node: HTMLTableCellElement | null) => {
      if (node) heads.current.set(key, node);
      else heads.current.delete(key);
    },
    [],
  );

  // With nothing frozen, old offsets from before an unpin are left over. Nothing reads them.
  return { offsets: keyList === "" ? NO_OFFSETS : offsets, headRef, selectHead };
}
